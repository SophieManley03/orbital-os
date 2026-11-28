'use client';

import { useState, useRef, useCallback, useEffect, useLayoutEffect } from 'react';
import { geoOrthographic, geoPath, geoGraticule, geoDistance } from 'd3-geo';
import { feature } from 'topojson-client';
import type { FeatureCollection, Geometry } from 'geojson';
import type { SatPosition } from '../hooks/use-satellites';

const SIZE = 500;
const RADIUS = 220;
const CX = SIZE / 2;
const CY = SIZE / 2;
const SENSITIVITY = 0.38;
const HALF_PI = Math.PI / 2;
const LABEL_THRESHOLD = 50;
const AUTO_ROTATE_DEG_PER_MS = 0.005;

type Rotation = [number, number];

interface EarthGlobeProps {
  satellites?: SatPosition[];
}

export function EarthGlobe({ satellites = [] }: EarthGlobeProps) {
  const [rotation, setRotation] = useState<Rotation>([-10, -20]);
  const [land, setLand] = useState<FeatureCollection<Geometry> | null>(null);
  const rotRef = useRef<Rotation>([-10, -20]);
  const dragRef = useRef<{ x: number; y: number; rot: Rotation } | null>(null);

  rotRef.current = rotation;

  useEffect(() => {
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then((r) => r.json())
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .then((data: any) => {
        setLand(feature(data, data.objects.land) as unknown as FeatureCollection<Geometry>);
      })
      .catch(console.error);
  }, []);

  const projection = geoOrthographic()
    .scale(RADIUS).translate([CX, CY]).rotate(rotation).clipAngle(90);

  const pathGen = geoPath(projection);
  const graticule = geoGraticule()();

  const onPointerDown = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY, rot: [...rotRef.current] as Rotation };
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setRotation([
      dragRef.current.rot[0] + dx * SENSITIVITY,
      Math.max(-85, Math.min(85, dragRef.current.rot[1] - dy * SENSITIVITY)),
    ]);
  }, []);

  const onPointerUp = useCallback(() => { dragRef.current = null; }, []);

  useLayoutEffect(() => {
    let rafId: number;
    let last: number | null = null;
    function tick(now: number) {
      if (last !== null && !dragRef.current) {
        const delta = now - last;
        setRotation(r => [r[0] + AUTO_ROTATE_DEG_PER_MS * delta, r[1]]);
      }
      last = now;
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const landPath = land ? pathGen(land) : null;
  const gratPath = pathGen(graticule);

  const showLabels = satellites.length > 0 && satellites.length <= LABEL_THRESHOLD;
  const center: [number, number] = [-rotation[0], -rotation[1]];

  // Large constellations: single efficient path (no labels)
  const satPath = satellites.length > LABEL_THRESHOLD
    ? geoPath(projection).pointRadius(2)({
        type: 'MultiPoint' as const,
        coordinates: satellites.map(s => [s.lon, s.lat] as [number, number]),
      })
    : null;

  return (
    <svg
      viewBox={`-40 -40 ${SIZE + 80} ${SIZE + 80}`}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none touch-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <defs>
        <radialGradient id="oceanGrad" cx="38%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#0f3454" />
          <stop offset="55%" stopColor="#071e35" />
          <stop offset="100%" stopColor="#020a14" />
        </radialGradient>
        <radialGradient id="atmoGrad" cx="50%" cy="50%" r="50%">
          <stop offset="78%" stopColor="rgba(0,0,0,0)" />
          <stop offset="93%" stopColor="rgba(0,180,255,0.28)" />
          <stop offset="100%" stopColor="rgba(0,100,200,0.08)" />
        </radialGradient>
        <filter id="halo" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <filter id="landGlow" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="rimGlow" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="sphereClip">
          <circle cx={CX} cy={CY} r={RADIUS} />
        </clipPath>
      </defs>

      {/* Atmosphere halo */}
      <circle cx={CX} cy={CY} r={RADIUS + 30} fill="rgba(0,140,255,0.14)" filter="url(#halo)" />
      <circle cx={CX} cy={CY} r={RADIUS + 18} fill="rgba(0,210,255,0.07)" filter="url(#halo)" />

      {/* Ocean — opaque, covers everything behind it */}
      <circle cx={CX} cy={CY} r={RADIUS} fill="url(#oceanGrad)" />

      {/* Graticule */}
      {gratPath && (
        <path d={gratPath} fill="none" stroke="rgba(0,160,255,0.11)" strokeWidth="0.5" clipPath="url(#sphereClip)" />
      )}

      {/* Land */}
      {landPath && (
        <g clipPath="url(#sphereClip)" filter="url(#landGlow)">
          <path d={landPath} fill="rgba(24,82,145,0.95)" stroke="rgba(0,228,255,0.6)" strokeWidth="0.55" />
        </g>
      )}

      {/* Loading text */}
      {!land && (
        <text x={CX} y={CY} textAnchor="middle" dominantBaseline="middle"
          fill="rgba(0,180,255,0.4)" fontSize="11" fontFamily="monospace" letterSpacing="4">
          LOADING
        </text>
      )}

      {/* Satellites — large fleets: single fast path; small fleets: dots + labels */}
      {satPath && <path d={satPath} fill="rgba(0,240,150,0.88)" />}
      {showLabels && (() => {
        // Group satellites at the same projected pixel (within 1px)
        type Cluster = { px: number; py: number; names: string[] };
        const clusters: Cluster[] = [];
        for (const sat of satellites) {
          if (geoDistance([sat.lon, sat.lat], center) >= HALF_PI) continue;
          const p = projection([sat.lon, sat.lat]);
          if (!p) continue;
          const existing = clusters.find(c => Math.abs(c.px - p[0]) < 1 && Math.abs(c.py - p[1]) < 1);
          if (existing) {
            existing.names.push(sat.name);
          } else {
            clusters.push({ px: p[0], py: p[1], names: [sat.name] });
          }
        }
        return (
          <g clipPath="url(#sphereClip)">
            {clusters.map((c, i) => (
              <g key={i}>
                <circle cx={c.px} cy={c.py} r={2.5} fill="rgba(0,240,150,0.9)" />
                {c.names.map((name, j) => (
                  <text
                    key={j}
                    x={c.px + 5}
                    y={c.py + j * 8}
                    fontSize="7"
                    fill="rgba(0,240,150,0.7)"
                    fontFamily="monospace"
                    dominantBaseline="middle"
                    letterSpacing="0.4"
                  >
                    {name}
                  </text>
                ))}
              </g>
            ))}
          </g>
        );
      })()}

      {/* Atmosphere rim overlay */}
      <circle cx={CX} cy={CY} r={RADIUS} fill="url(#atmoGrad)" />

      {/* Bright rim */}
      <circle cx={CX} cy={CY} r={RADIUS} fill="none"
        stroke="rgba(0,215,255,0.55)" strokeWidth="1.5" filter="url(#rimGlow)" />

      {/* Orbit rings */}
      <ellipse cx={CX} cy={CY} rx={RADIUS + 70} ry={70}
        fill="none" stroke="rgba(0,180,255,0.18)" strokeWidth="1"
        strokeDasharray="5 10" transform={`rotate(-22 ${CX} ${CY})`} />
      <ellipse cx={CX} cy={CY} rx={RADIUS + 50} ry={52}
        fill="none" stroke="rgba(0,180,255,0.1)" strokeWidth="0.8"
        transform={`rotate(14 ${CX} ${CY})`} />
    </svg>
  );
}
