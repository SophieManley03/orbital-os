'use client';

import { useEffect, useRef, useReducer, useCallback } from 'react';
import {
  twoline2satrec,
  propagate,
  gstime,
  eciToGeodetic,
  degreesLat,
  degreesLong,
} from 'satellite.js';
import type { SatRec } from 'satellite.js';
import {
  MAX_SATS,
  REFRESH_MS,
  STATION_RENAMES,
  STATION_PART_PATTERNS,
} from '../constants/satellites';

export interface SatPosition {
  name: string;
  lat: number;
  lon: number;
  alt: number;         // km above surface
  velocity: number;    // km/s
  inclination: number; // degrees
  period: number;      // minutes
}

type State = {
  positions: SatPosition[];
  loading: boolean;
  error: string | null;
};

type Action =
  | { type: 'RESET' }
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; positions: SatPosition[] }
  | { type: 'FETCH_ERROR'; message: string }
  | { type: 'REFRESH'; positions: SatPosition[] }
  | { type: 'CLEAR_ERROR' };

const initial: State = { positions: [], loading: false, error: null };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'RESET':       return initial;
    case 'FETCH_START': return { positions: [], loading: true, error: null };
    case 'FETCH_SUCCESS': return { positions: action.positions, loading: false, error: null };
    case 'FETCH_ERROR': return { ...state, loading: false, error: action.message };
    case 'REFRESH':     return { ...state, positions: action.positions };
    case 'CLEAR_ERROR': return { ...state, error: null };
    default:            return state;
  }
}

// Returns the display name, or null if the object is part of a station
// that is already represented by its core module.
function stationName(name: string): string | null {
  if (name in STATION_RENAMES) return STATION_RENAMES[name];
  if (STATION_PART_PATTERNS.some((re) => re.test(name))) return null;
  return name;
}

function parseTLEs(raw: string, group: string): { names: string[]; satrecs: SatRec[] } {
  const lines = raw
    .trim()
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const names: string[] = [];
  const satrecs: SatRec[] = [];

  for (let i = 0; i + 2 < lines.length; i += 3) {
    let name: string | null = lines[i].replace(/^0 /, '').trim();
    if (group === 'stations') name = stationName(name);
    if (name === null) continue;
    try {
      satrecs.push(twoline2satrec(lines[i + 1], lines[i + 2]));
      names.push(name);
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
  const step = satrecs.length > MAX_SATS ? Math.ceil(satrecs.length / MAX_SATS) : 1;

  for (let i = 0; i < satrecs.length; i += step) {
    const pv = propagate(satrecs[i], now);
    if (!pv) continue;
    const geo = eciToGeodetic(pv.position, gmst);
    const v = pv.velocity;
    const { nm, im } = pv.meanElements;
    out.push({
      name: names[i],
      lat: degreesLat(geo.latitude),
      lon: degreesLong(geo.longitude),
      alt: geo.height,
      velocity: Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z),
      inclination: im * (180 / Math.PI),
      period: (2 * Math.PI) / nm,
    });
  }
  return out;
}

export function useSatellites(group: string | null) {
  const [state, dispatch] = useReducer(reducer, initial);
  const store = useRef<{ names: string[]; satrecs: SatRec[] }>({ names: [], satrecs: [] });

  useEffect(() => {
    if (!group) {
      dispatch({ type: 'RESET' });
      store.current = { names: [], satrecs: [] };
      return;
    }

    let cancelled = false;
    dispatch({ type: 'FETCH_START' });

    fetch(`/api/tle?group=${group}`)
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load ${group.toUpperCase()} data (${r.status})`);
        return r.text();
      })
      .then((raw) => {
        if (cancelled) return;
        store.current = parseTLEs(raw, group);
        dispatch({ type: 'FETCH_SUCCESS', positions: computePositions(store.current.names, store.current.satrecs) });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        dispatch({ type: 'FETCH_ERROR', message: err instanceof Error ? err.message : `Failed to load ${group.toUpperCase()} data` });
      });

    return () => { cancelled = true; };
  }, [group]);

  // Refresh positions every 30 s without re-fetching TLEs
  useEffect(() => {
    if (!group) return;
    const id = setInterval(() => {
      dispatch({ type: 'REFRESH', positions: computePositions(store.current.names, store.current.satrecs) });
    }, REFRESH_MS);
    return () => clearInterval(id);
  }, [group]);

  const clearError = useCallback(() => dispatch({ type: 'CLEAR_ERROR' }), []);

  return { ...state, clearError };
}
