'use client';

import type { SatPosition } from '../hooks/use-satellites';
import { footprintRadiusKm, DEFAULT_MIN_ELEVATION_DEG } from '../lib/coverage';

interface SatellitePanelProps {
  sat: SatPosition;
  onClose: () => void;
}

function orbitClass(alt: number): string {
  if (alt < 2000) return 'LEO';
  if (alt < 35586) return 'MEO';
  if (alt < 35986) return 'GEO';
  return 'HEO';
}

function fmtLat(v: number) {
  return `${Math.abs(v).toFixed(2)}° ${v >= 0 ? 'N' : 'S'}`;
}
function fmtLon(v: number) {
  return `${Math.abs(v).toFixed(2)}° ${v >= 0 ? 'E' : 'W'}`;
}

export function SatellitePanel({ sat, onClose }: SatellitePanelProps) {
  const orbit = orbitClass(sat.alt);

  return (
    <div className="fixed left-4 top-1/2 -translate-y-1/2 z-20 w-56 border border-cyan-400/20 bg-[#010d18]/96 backdrop-blur-sm font-mono text-[0.6rem] tracking-widest uppercase select-none">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-cyan-400/15">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse shrink-0" />
          <span className="text-cyan-200/45">SAT DETAIL</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-cyan-200/30 hover:text-cyan-200/80 transition-colors leading-none"
        >
          ✕
        </button>
      </div>

      {/* Name + orbit class */}
      <div className="px-3 py-3 border-b border-cyan-400/10">
        <div className="text-cyan-100 text-[0.72rem] tracking-[0.12rem] leading-tight">{sat.name}</div>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-cyan-200/35">{orbit}</span>
          <span className="text-cyan-400/20">·</span>
          <span className="text-green-400/70">ACTIVE</span>
        </div>
      </div>

      {/* Core telemetry */}
      <div className="px-3 py-2.5 border-b border-cyan-400/10">
        <div className="text-cyan-200/35 mb-2 text-[0.55rem]">CORE TELEMETRY</div>
        <Row label="ALTITUDE"    value={`${sat.alt.toFixed(1)} KM`} />
        <Row label="VELOCITY"    value={`${sat.velocity.toFixed(2)} KM/S`} />
        <Row label="INCLINATION" value={`${sat.inclination.toFixed(2)}°`} />
        <Row label="PERIOD"      value={`${sat.period.toFixed(1)} MIN`} />
      </div>

      {/* Coverage footprint */}
      <div className="px-3 py-2.5 border-b border-cyan-400/10">
        <div className="text-cyan-200/35 mb-2 text-[0.55rem]">COVERAGE</div>
        <Row label="HORIZON R" value={`${Math.round(footprintRadiusKm(sat.alt, 0)).toLocaleString()} KM`} />
        <Row label={`LINK R ≥${DEFAULT_MIN_ELEVATION_DEG}°`} value={`${Math.round(footprintRadiusKm(sat.alt)).toLocaleString()} KM`} />
      </div>

      {/* Position */}
      <div className="px-3 py-2.5">
        <div className="text-cyan-200/35 mb-2 text-[0.55rem]">POSITION</div>
        <Row label="LAT" value={fmtLat(sat.lat)} />
        <Row label="LON" value={fmtLon(sat.lon)} />
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-baseline py-[3px]">
      <span className="text-cyan-200/30">{label}</span>
      <span className="text-green-300/85">{value}</span>
    </div>
  );
}
