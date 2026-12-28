'use client';
import { useState } from 'react';
import { HeroDemo } from '@/components/hero-demo';

export function CompareOverlay() {
  const [opacity, setOpacity] = useState(50);
  return (
    <section className="mt-16">
      <h2 className="h2">Overlay</h2>
      <label className="flex items-center gap-3 text-[var(--muted)]">
        Image opacity
        <input type="range" min={0} max={100} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} aria-label="Reference image opacity" />
        <span className="font-mono text-sm">{opacity}%</span>
      </label>
      <div className="relative mt-4 [&>figure]:mt-0 [&_figcaption]:hidden">
        <HeroDemo />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/inspect-components.png" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 w-full rounded-xl" style={{ opacity: opacity / 100 }} />
      </div>
    </section>
  );
}
