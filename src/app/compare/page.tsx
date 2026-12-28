import type { Metadata } from 'next';
import { HeroDemo } from '@/components/hero-demo';
import { CompareOverlay } from './overlay';

export const metadata: Metadata = { title: 'Demo vs board', robots: { index: false, follow: false } };

/* Temporary review page: the reference board next to the coded demo, plus an overlay. */
export default function Compare() {
  return (
    <main className="container-wide py-12">
      <h1 className="h2">Demo vs board</h1>
      <p className="text-[var(--muted)]">Left: the reference image. Right: the coded demo. Below: the demo laid over the image.</p>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/inspect-components.png" alt="Reference board" className="block w-full rounded-xl border rule" />
          <figcaption className="caption">Reference: inspect-components.png</figcaption>
        </figure>
        <div className="[&>figure]:mt-0"><HeroDemo /></div>
      </div>
      <CompareOverlay />
    </main>
  );
}
