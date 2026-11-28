'use client';

import { cn } from '../lib/utils';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  className?: string;
}

export function Toggle({ checked, onChange, label, className }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'flex items-center gap-2.5 text-[0.58rem] tracking-[0.24rem] uppercase px-3 py-1.5 border transition-colors duration-150',
        checked
          ? 'border-cyan-300/55 text-cyan-100 bg-cyan-900/20'
          : 'border-cyan-200/15 text-cyan-200/35 hover:border-cyan-200/35 hover:text-cyan-200/65',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'relative inline-block h-2.5 w-5 border transition-colors duration-150',
          checked ? 'border-cyan-300/70' : 'border-cyan-200/30',
        )}
      >
        <span
          className={cn(
            'absolute top-1/2 h-1.5 w-1.5 -translate-y-1/2 transition-all duration-150',
            checked
              ? 'left-[calc(100%-(0.125rem-1px))] -translate-x-full bg-cyan-200'
              : 'left-[calc(0.125rem-1px)] translate-x-0 bg-cyan-200/35',
          )}
        />
      </span>
      {label}
    </button>
  );
}
