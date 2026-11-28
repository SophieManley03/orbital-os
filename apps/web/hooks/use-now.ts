import { useSyncExternalStore } from 'react';

type Ticker = {
  subscribe: (onChange: () => void) => () => void;
  getSnapshot: () => number;
};

// One shared timer per interval, started on first subscriber, stopped on last.
const tickers = new Map<number, Ticker>();

function getTicker(intervalMs: number): Ticker {
  let ticker = tickers.get(intervalMs);
  if (ticker) return ticker;

  let now = Date.now();
  let id: ReturnType<typeof setInterval> | undefined;
  const listeners = new Set<() => void>();

  ticker = {
    subscribe(onChange) {
      listeners.add(onChange);
      if (listeners.size === 1) {
        now = Date.now(); // React re-reads the snapshot after subscribing
        id = setInterval(() => {
          now = Date.now();
          listeners.forEach((l) => l());
        }, intervalMs);
      }
      return () => {
        listeners.delete(onChange);
        if (listeners.size === 0) clearInterval(id);
      };
    },
    getSnapshot: () => now,
  };
  tickers.set(intervalMs, ticker);
  return ticker;
}

const getServerSnapshot = () => null;

/**
 * Current time in ms, refreshed every `intervalMs`.
 * Returns null during SSR/hydration so server and client markup match.
 */
export function useNow(intervalMs: number): number | null {
  const { subscribe, getSnapshot } = getTicker(intervalMs);
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
