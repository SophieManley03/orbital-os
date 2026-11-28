'use client';

import { useState, useEffect } from 'react';
import { EarthGlobe } from '../../components/earth-globe';
import { useSatellites } from '../../hooks/use-satellites';

const FLEETS = [
  { id: 'starlink',  label: 'STARLINK'  },
  { id: 'stations',  label: 'STATIONS'  },
  { id: 'gps-ops',   label: 'GPS'       },
  { id: 'galileo',   label: 'GALILEO'   },
  { id: 'oneweb',    label: 'ONEWEB'    },
] as const;

type FleetId = (typeof FLEETS)[number]['id'];

export default function HomePage() {
  const [fleet, setFleet] = useState<FleetId | null>(null);
  const { positions, loading, error } = useSatellites(fleet);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!error) return;
    setToast(error);
    const id = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(id);
  }, [error]);

  function toggle(id: FleetId) {
    setFleet(prev => (prev === id ? null : id));
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#010d18] text-cyan-100 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(104,180,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(104,180,255,0.05)_1px,transparent_1px)] bg-[size:32px_32px]" />

      {/* Globe */}
      <div
        className="relative"
        style={{ width: 'min(90vmin, 580px)', height: 'min(90vmin, 580px)' }}
      >
        <EarthGlobe satellites={positions} />
      </div>

      {/* Error toast — top right */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-start gap-3 max-w-xs px-4 py-3 border border-red-400/30 bg-[#010d18]/95 backdrop-blur-sm text-red-300/90 text-[0.65rem] tracking-widest uppercase font-mono shadow-lg">
          <span className="mt-px shrink-0 text-red-400">▲</span>
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-auto shrink-0 text-red-300/50 hover:text-red-300/90 transition-colors"
          >
            ✕
          </button>
        </div>
      )}

      {/* Fleet selector — fixed bottom bar */}
      <div className="fixed bottom-7 left-0 right-0 flex justify-center items-center gap-2.5 z-10">
        {FLEETS.map(f => {
          const active = fleet === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => toggle(f.id)}
              className={[
                'text-[0.58rem] tracking-[0.24rem] uppercase px-3 py-1.5 border transition-colors duration-150',
                active
                  ? 'border-cyan-300/55 text-cyan-100 bg-cyan-900/20'
                  : 'border-cyan-200/15 text-cyan-200/35 hover:border-cyan-200/35 hover:text-cyan-200/65',
              ].join(' ')}
            >
              {f.label}
              {active && positions.length > 0 && (
                <span className="ml-2 text-[0.5rem] text-cyan-300/55 tracking-widest">
                  {positions.length}
                </span>
              )}
              {active && loading && (
                <span className="ml-1.5 text-cyan-200/35">···</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
