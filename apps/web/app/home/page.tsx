'use client';

import { useState, useEffect, useRef } from 'react';
import { EarthGlobe } from '../../components/earth-globe';
import { useSatellites } from '../../hooks/use-satellites';
import { SatellitePanel } from '../../components/satellite-panel';
import { LiveClock } from '../../components/live-clock';
import { Toggle } from '../../components/toggle';
import type { SatPosition } from '../../hooks/use-satellites';
import { FLEETS, type FleetId } from '../../constants/fleet';

export default function HomePage() {
  const [fleet, setFleet] = useState<FleetId | null>(null);
  const { positions, loading, error, clearError } = useSatellites(fleet);
  const [selected, setSelected] = useState<SatPosition | null>(null);
  const [centerOn, setCenterOn] = useState<[number, number] | undefined>();
  const [autoRotate, setAutoRotate] = useState(false);
  const centeredForFleet = useRef<string | null>(null);

  // `selected` is a click-time snapshot; follow the live position as it refreshes.
  const selectedLive = selected
    ? positions.find((p) => p.name === selected.name) ?? selected
    : null;

  useEffect(() => {
    if (fleet && positions.length > 0 && centeredForFleet.current !== fleet) {
      centeredForFleet.current = fleet;
      setCenterOn([positions[0].lon, positions[0].lat]);
    }
    if (!fleet) centeredForFleet.current = null;
  }, [fleet, positions]);

  useEffect(() => {
    if (!error) return;
    const id = setTimeout(clearError, 5000);
    return () => clearTimeout(id);
  }, [error, clearError]);

  function toggle(id: FleetId) {
    setFleet((prev) => (prev === id ? null : id));
    setSelected(null);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#010d18] text-cyan-100 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(104,180,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(104,180,255,0.05)_1px,transparent_1px)] bg-[size:32px_32px]" />

      {/* Globe */}
      <div
        className="relative"
        style={{ width: 'min(90vmin, 580px)', height: 'min(90vmin, 580px)' }}
      >
        <EarthGlobe
          satellites={positions}
          onSatClick={setSelected}
          centerOn={centerOn}
          autoRotate={autoRotate}
          footprints={selectedLive ? [selectedLive] : []}
        />
      </div>

      {/* Auto-rotate toggle — top left */}
      <Toggle
        label="Rotate"
        checked={autoRotate}
        onChange={setAutoRotate}
        className="fixed top-4 left-4 z-10"
      />

      {/* Satellite detail panel */}
      {selectedLive && (
        <SatellitePanel sat={selectedLive} onClose={() => setSelected(null)} />
      )}

      {/* Error toast — top right */}
      {error && (
        <div className="fixed top-4 right-4 z-50 flex items-start gap-3 max-w-xs px-4 py-3 border border-red-400/30 bg-[#010d18]/95 backdrop-blur-sm text-red-300/90 text-[0.65rem] tracking-widest uppercase font-mono shadow-lg">
          <span className="mt-px shrink-0 text-red-400">▲</span>
          <span>{error}</span>
          <button
            type="button"
            onClick={clearError}
            className="ml-auto shrink-0 text-red-300/50 hover:text-red-300/90 transition-colors"
          >
            ✕
          </button>
        </div>
      )}

      {/* Fleet selector + clock — fixed bottom bar */}
      <div className="fixed bottom-5 left-0 right-0 flex flex-col items-center gap-2.5 z-10">
        <div className="flex justify-center items-center gap-2.5">
          {FLEETS.map((f) => {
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
        <LiveClock className="text-[0.55rem] tracking-[0.2rem] uppercase text-cyan-200/40" />
      </div>
    </div>
  );
}
