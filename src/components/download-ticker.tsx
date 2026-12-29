'use client';
import { useEffect, useState } from 'react';

export type PackageCount = { name: string; total: number; week: number };

const fmt = new Intl.NumberFormat('en-US');
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/* One column of digits that slides to the current one, like an odometer wheel. */
function Digit({ d }: { d: number }) {
  return (
    <span className="odo-d">
      <span className="odo-col" style={{ transform: `translateY(${-d * 1.3}em)` }}>
        {DIGITS.map((n) => <span key={n}>{n}</span>)}
      </span>
    </span>
  );
}

/* Columns are keyed from the right, so a wheel keeps its place when the number changes length. */
function Odometer({ value }: { value: number }) {
  const chars = fmt.format(value).split('');
  return (
    <span className="odo">
      {/* The real number as text, so copying or searching the page finds "4,129" and not every wheel digit. */}
      <span className="sr-only">{fmt.format(value)}</span>
      {chars.map((ch, i) => (/\d/.test(ch) ? <Digit key={chars.length - i} d={Number(ch)} /> : <span key={chars.length - i} className="odo-sep">{ch}</span>))}
    </span>
  );
}

/*
 * Shows one package's npm downloads at a time, starting with @snoopui/core, and rolls to the
 * next package every few seconds. Hovering or focusing it pauses the roll, and a visitor who
 * prefers reduced motion sees the first package only.
 */
export function DownloadTicker({ items, interval = 3600 }: { items: PackageCount[]; interval?: number }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (items.length < 2 || paused || still) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % items.length), interval);
    return () => clearInterval(id);
  }, [items.length, paused, still, interval]);

  const cur = items[index] ?? items[0];
  return (
    <p
      className="mt-5 flex flex-wrap items-baseline gap-x-2 [font-size:var(--t-small)] text-[var(--muted)]"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <a
        className="link inline-flex items-baseline gap-1.5"
        href={`https://www.npmjs.com/package/${cur.name}`}
        target="_blank"
        rel="noreferrer"
        aria-label={`${cur.name}: ${fmt.format(cur.total)} downloads on npm, ${fmt.format(cur.week)} this week`}
      >
        <span className="text-[var(--ink)]"><Odometer value={cur.total} /></span>
        <span aria-hidden="true">downloads of</span>
        <span key={cur.name} className="odo-name font-mono text-[.9em]" aria-hidden="true">{cur.name}</span>
      </a>
      {cur.week > 0 && (
        <span aria-hidden="true">
          · <Odometer value={cur.week} /> this week
        </span>
      )}
    </p>
  );
}
