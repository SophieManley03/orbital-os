'use client';

import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#021421] text-cyan-100 selection:bg-cyan-300/30">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(104,180,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(104,180,255,0.12)_1px,transparent_1px)] bg-[size:32px_32px]" />

      <div className="relative w-full max-w-[420px] rounded-md border border-cyan-200/10 bg-[#0d1d2d]/80 px-6 py-10 shadow-[0_0_26px_rgba(36,182,255,0.15)] backdrop-blur-sm flex flex-col items-center gap-8">
        <div className="flex items-center justify-center gap-3">
          <span className="animate-pulse inline-block h-2.5 w-2.5 rounded-full bg-green-300 shadow-[0_0_12px_rgba(48,239,122,0.9)]" />
          <h1 className="text-[1.75rem] font-normal tracking-[0.28rem] text-cyan-100">
            ORBITAL_OS
            <span className="ml-3 text-[0.7rem] tracking-[0.2rem] text-cyan-200/80">
              v2.1
            </span>
          </h1>
        </div>

        <button
          type="button"
          onClick={() => router.push('/home')}
          className="text-[0.65rem] tracking-[0.3rem] uppercase text-cyan-200/70 border border-cyan-200/20 px-8 py-2 hover:border-cyan-200/50 hover:text-cyan-100 transition-colors"
        >
          enter
        </button>
      </div>
    </div>
  );
}
