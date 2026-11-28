'use client';

import { useNow } from '../hooks/use-now';

const dateFmt = new Intl.DateTimeFormat(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
const timeFmt = new Intl.DateTimeFormat(undefined, {
  hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZoneName: 'short',
});

export function LiveClock({ className = '' }: { className?: string }) {
  const now = useNow(1000);

  return (
    <div className={`font-mono tabular-nums ${className}`}>
      {now !== null ? `${dateFmt.format(now)} · ${timeFmt.format(now)}` : ' '}
    </div>
  );
}
