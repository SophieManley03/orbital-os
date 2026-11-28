'use client';

import { useState, useEffect, useRef } from 'react';
import {
  twoline2satrec,
  propagate,
  gstime,
  eciToGeodetic,
  degreesLat,
  degreesLong,
} from 'satellite.js';
import type { SatRec } from 'satellite.js';

export interface SatPosition {
  name: string;
  lat: number;
  lon: number;
}

// Cap render count per fleet to keep SVG responsive
const MAX_SATS = 1200;
const REFRESH_MS = 30_000;

function parseTLEs(raw: string): { names: string[]; satrecs: SatRec[] } {
  const lines = raw
    .trim()
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const names: string[] = [];
  const satrecs: SatRec[] = [];

  for (let i = 0; i + 2 < lines.length; i += 3) {
    try {
      satrecs.push(twoline2satrec(lines[i + 1], lines[i + 2]));
      names.push(lines[i].replace(/^0 /, '').trim());
    } catch {
      // skip malformed TLE blocks
    }
  }
  return { names, satrecs };
}

function computePositions(names: string[], satrecs: SatRec[]): SatPosition[] {
  const now = new Date();
  const gmst = gstime(now);
  const out: SatPosition[] = [];
  const step =
    satrecs.length > MAX_SATS ? Math.ceil(satrecs.length / MAX_SATS) : 1;

  for (let i = 0; i < satrecs.length; i += step) {
    const pv = propagate(satrecs[i], now);
    if (!pv) continue;
    const geo = eciToGeodetic(pv.position, gmst);
    out.push({
      name: names[i],
      lat: degreesLat(geo.latitude),
      lon: degreesLong(geo.longitude),
    });
  }
  return out;
}

export function useSatellites(group: string | null) {
  const [positions, setPositions] = useState<SatPosition[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const store = useRef<{ names: string[]; satrecs: SatRec[] }>({
    names: [],
    satrecs: [],
  });

  useEffect(() => {
    if (!group) {
      setPositions([]);
      setError(null);
      store.current = { names: [], satrecs: [] };
      return;
    }

    let cancelled = false;
    setLoading(true);
    setPositions([]);
    setError(null);

    fetch(`/api/tle?group=${group}`)
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load ${group.toUpperCase()} data (${r.status})`);
        return r.text();
      })
      .then((raw) => {
        if (cancelled) return;
        store.current = parseTLEs(raw);
        setPositions(
          computePositions(store.current.names, store.current.satrecs),
        );
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : `Failed to load ${group.toUpperCase()} data`);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [group]);

  // Refresh positions every 30 s without re-fetching TLEs
  useEffect(() => {
    if (!group) return;
    const id = setInterval(() => {
      setPositions(
        computePositions(store.current.names, store.current.satrecs),
      );
    }, REFRESH_MS);
    return () => clearInterval(id);
  }, [group]);

  return { positions, loading, error };
}
