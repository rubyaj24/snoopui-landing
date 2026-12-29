'use client';
import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';

/*
 * "How it compares": what Snoop adds next to the tools React developers already use.
 * Hover, focus or tap a mark for the detail behind it. Snoop's "since" versions come from its
 * release notes and npm publish dates. Details for other tools describe their built-in features.
 */

type Level = 'yes' | 'partial' | 'no' | 'na';
const tools = ['Snoop UI', 'Storybook', 'React DevTools', 'Browser DevTools', 'Onlook'] as const;
type Tool = (typeof tools)[number];

type Cell = { level: Level; detail: string; since?: { version: string; date: string } };
type Row = { label: string; note?: string; cells: [Cell, Cell, Cell, Cell, Cell] };

const v010 = { version: '0.1.0', date: '2026-11-15' };
const v040 = { version: '0.4.0', date: '2026-12-13' };
const off = (tool: string): Cell => ({ level: 'na', detail: `${tool} is built for something else, so it does not cover this.` });

const rows: Row[] = [
  {
    label: 'Component catalog from your repo', note: 'No stories or setup per component',
    cells: [
      { level: 'yes', detail: 'The scanner lists every exported component, with its props and where it lives, straight from your source.', since: v010 },
      { level: 'no', detail: 'Each component needs a story before it shows up.' },
      { level: 'partial', detail: 'Shows the component tree of the running app, so a component that is not on screen is missing.' },
      { level: 'no', detail: 'Works on the DOM. It does not know your components.' },
      off('Onlook'),
    ],
  },
  {
    label: 'Where each style comes from', note: 'File and line, across CSS, CSS Modules and Tailwind',
    cells: [
      { level: 'yes', detail: 'Every winning value shows its source (inline, CSS, CSS Module or Tailwind), a confidence label, and the file and line.', since: v010 },
      { level: 'no', detail: 'Shows how a component renders, not where its values were set.' },
      { level: 'no', detail: 'Shows props and state, not styles.' },
      { level: 'partial', detail: 'The Styles pane names the rule and its stylesheet line. It does not map back to your component, or to a Tailwind utility source.' },
      off('Onlook'),
    ],
  },
  {
    label: 'Measured size and spacing of real renders',
    cells: [
      { level: 'yes', detail: 'Reads each element’s real box in your running app and draws margin, border and padding over it.', since: v010 },
      { level: 'partial', detail: 'The Measure tool outlines the box model of an element in a story. It does not report numbers per component.' },
      { level: 'no', detail: 'Does not measure layout.' },
      { level: 'yes', detail: 'The box model and computed styles show exact sizes for any element.' },
      off('Onlook'),
    ],
  },
  {
    label: 'Unused components and exports',
    cells: [
      { level: 'yes', detail: 'The usage map groups components by how often they render and lists dead components and unused exports. Results are labeled inferred.', since: v040 },
      { level: 'no', detail: 'Does not track which components are used in your app.' },
      { level: 'no', detail: 'Only shows what is rendered right now.' },
      { level: 'no', detail: 'Coverage reports unused CSS and JavaScript bytes, not unused components.' },
      off('Onlook'),
    ],
  },
  {
    label: 'Design token checks', note: 'Hardcoded values and near-matches',
    cells: [
      { level: 'yes', detail: 'Flags a hardcoded value that matches a token, a value close to one, and a var() that points at nothing.', since: v010 },
      { level: 'no', detail: 'Does not check values against your tokens.' },
      { level: 'no', detail: 'Does not check styles.' },
      { level: 'no', detail: 'Shows values, but does not compare them to a token set.' },
      off('Onlook'),
    ],
  },
  {
    label: 'Render a component in isolation',
    cells: [
      { level: 'yes', detail: 'Canvas mode mounts the selected component alone, with placeholder props filled in from its props table. Vite only; Next.js uses App mode.' },
      { level: 'yes', detail: 'Its core job: every story renders a component on its own.' },
      { level: 'no', detail: 'Inspects the app as it runs. It cannot mount a component by itself.' },
      { level: 'no', detail: 'Inspects the page as it runs.' },
      off('Onlook'),
    ],
  },
  {
    label: 'Authored stories and component docs',
    cells: [
      { level: 'no', detail: 'Snoop builds its catalog from your repo, so there are no stories to write. Keep Storybook if you want authored docs.' },
      { level: 'yes', detail: 'Stories, controls and docs pages are what it is built around.' },
      { level: 'no', detail: 'Not a documentation tool.' },
      { level: 'no', detail: 'Not a documentation tool.' },
      off('Onlook'),
    ],
  },
  {
    label: 'Edit visually and write back to code',
    cells: [
      { level: 'no', detail: 'Read-only by design. Applying a fix to source is planned for v1, and nothing is written to your files today.' },
      { level: 'no', detail: 'Controls change what a story shows, not your source.' },
      { level: 'no', detail: 'You can edit props and state live, but nothing is saved to your code.' },
      { level: 'partial', detail: 'Workspaces can save CSS edits back to disk. It edits styles, not component code.' },
      { level: 'yes', detail: 'A visual editor for React codebases: you change the UI and it updates the source.' },
    ],
  },
  {
    label: 'Performance profiling',
    cells: [
      { level: 'no', detail: 'Not a profiler. Use React DevTools or the browser for that.' },
      { level: 'no', detail: 'Not a profiler.' },
      { level: 'yes', detail: 'The Profiler records renders and shows why and how long each component took.' },
      { level: 'yes', detail: 'The Performance panel records CPU, layout and paint.' },
      off('Onlook'),
    ],
  },
];

const labels: Record<Level, string> = { yes: 'Built in', partial: 'Partly', no: 'Not available', na: 'Not its focus' };

type Tip = { cell: Cell; tool: Tool; label: string; x: number; y: number; below: boolean; pinned: boolean; anchor: HTMLElement };

function Mark({ level }: { level: Level }) {
  return (
    <span className={`cmp-mark cmp-${level}`}>
      <span aria-hidden="true" className="cmp-dot" />
    </span>
  );
}

const pairings: [string, string][] = [
  ['Storybook', 'Keep it for authored stories, docs and story-based tests. Snoop covers the components that never got a story.'],
  ['React DevTools', 'Keep it for props, state and profiling. Snoop adds the source side: where a component is used and where its styles come from.'],
  ['Browser DevTools', 'Keep it for deep browser debugging. Snoop ties what you measure back to the component and the line that set it.'],
  ['Onlook', 'Use it to change UI visually. Snoop is for understanding what is already there, and does not edit your code.'],
];

export function Compare() {
  const [tip, setTip] = useState<Tip | null>(null);
  const id = useId();
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = (el: HTMLElement, cell: Cell, tool: Tool, label: string, pinned: boolean) => {
    clearTimeout(closeTimer.current);
    const r = el.getBoundingClientRect();
    const below = r.top < 190;
    setTip({ cell, tool, label, x: r.left + r.width / 2, y: below ? r.bottom + 10 : r.top - 10, below, pinned, anchor: el });
  };
  const hide = () => { closeTimer.current = setTimeout(() => setTip(null), 80); };

  useEffect(() => {
    if (!tip) return;
    const close = () => setTip(null);
    /* Keep the popover on its mark while the page scrolls; close it if the mark leaves the screen. */
    const follow = () => {
      const r = tip.anchor.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) { close(); return; }
      const below = r.top < 190;
      setTip((cur) => (cur ? { ...cur, x: r.left + r.width / 2, y: below ? r.bottom + 10 : r.top - 10, below } : cur));
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const onDoc = (e: MouseEvent) => { if (tip.pinned && !(e.target as Element).closest?.('.cmp-btn, .cmp-tip')) close(); };
    document.addEventListener('click', onDoc);
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('scroll', follow); window.removeEventListener('keydown', onKey); document.removeEventListener('click', onDoc); };
  }, [tip?.anchor, tip?.pinned]);

  const width = 300;
  const left = tip ? Math.min(Math.max(tip.x - width / 2, 12), (typeof window === 'undefined' ? 1200 : window.innerWidth) - width - 12) : 0;

  return (
    <>
      <figure className="mt-8">
        <div className="cmp-wrap">
          <table className="cmp">
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">Capability</span></th>
                {tools.map((t, i) => <th key={t} scope="col" className={i === 0 ? 'cmp-us' : undefined}>{t}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">
                    <span className="cmp-label">{r.label}</span>
                    {r.note && <span className="cmp-note">{r.note}</span>}
                  </th>
                  {r.cells.map((cell, i) => (
                    <td key={tools[i]} className={i === 0 ? 'cmp-us' : undefined}>
                      <button
                        type="button"
                        className="cmp-btn"
                        aria-label={`${tools[i]}: ${labels[cell.level]}. ${r.label}.`}
                        aria-describedby={tip && tip.cell === cell ? id : undefined}
                        onPointerEnter={(e) => { if (e.pointerType !== 'touch') show(e.currentTarget, cell, tools[i], r.label, false); }}
                        onPointerLeave={(e) => { if (e.pointerType !== 'touch') hide(); }}
                        onFocus={(e) => show(e.currentTarget, cell, tools[i], r.label, false)}
                        onBlur={hide}
                        onClick={(e) => { if (tip && tip.cell === cell && tip.pinned) setTip(null); else show(e.currentTarget, cell, tools[i], r.label, true); }}
                      >
                        <Mark level={cell.level} />
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <figcaption className="caption flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5"><Mark level="yes" /> Built in</span>
          <span className="inline-flex items-center gap-1.5"><Mark level="partial" /> Partly</span>
          <span className="inline-flex items-center gap-1.5"><Mark level="no" /> Not available</span>
          <span className="inline-flex items-center gap-1.5"><Mark level="na" /> Not its focus</span>
          <span>Hover or tap a mark for details. Built-in features only; add-ons and plugins can change this.</span>
        </figcaption>
      </figure>

      {tip && (
        <div
          id={id}
          role="tooltip"
          className="cmp-tip"
          data-below={tip.below || undefined}
          style={{ left, ...(tip.below ? { top: tip.y } : { bottom: window.innerHeight - tip.y }), width, pointerEvents: tip.pinned ? 'auto' : 'none', ['--arrow' as string]: `${tip.x - left}px` }}
          onPointerEnter={() => clearTimeout(closeTimer.current)}
          onPointerLeave={hide}
        >
          <div className="cmp-tip-head">
            <b>{tip.tool}</b>
            <span className={`cmp-tip-status cmp-tip-${tip.cell.level}`}>{labels[tip.cell.level]}</span>
          </div>
          <div className="cmp-tip-row">{tip.label}</div>
          <p>{tip.cell.detail}</p>
          {tip.cell.since && (
            <div className="cmp-tip-since">
              Since <Link href="/changelog" className="link">v{tip.cell.since.version}</Link> · {tip.cell.since.date}
            </div>
          )}
        </div>
      )}

      <div className="mt-12 grid gap-x-6 gap-y-6 sm:grid-cols-2">
        {pairings.map(([tool, body]) => (
          <div key={tool}>
            <h3 className="font-normal">With {tool}</h3>
            <p className="mt-1 max-w-[30rem] text-[var(--muted)]">{body}</p>
          </div>
        ))}
      </div>
    </>
  );
}
