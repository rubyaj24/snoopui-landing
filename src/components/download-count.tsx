import { CACHE } from '@/lib/releases';

/*
 * npm download count, fetched on the server and cached with the rest of the release data.
 *
 * It counts @snoopui/core, which every install of snoop-ui pulls in, so it is the number of
 * installs that reached a machine. snoop-ui itself shows a lower count because the scoped
 * packages are also downloaded again by reinstalls and CI. The npm range API covers at most
 * 18 months, so the total is all-time while the package is younger than that. If npm is
 * unreachable, nothing renders.
 */

const PKG = '@snoopui/core';
const PAGE = 'https://www.npmjs.com/package/snoop-ui';
const DAY = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);

async function getCounts() {
  const end = new Date();
  const start = new Date(end.getTime() - 540 * DAY);
  try {
    const [range, week] = await Promise.all([
      fetch(`https://api.npmjs.org/downloads/range/${iso(start)}:${iso(end)}/${PKG}`, CACHE),
      fetch(`https://api.npmjs.org/downloads/point/last-week/${PKG}`, CACHE),
    ]);
    if (!range.ok || !week.ok) return null;
    const r: { downloads?: { downloads: number }[] } = await range.json();
    const w: { downloads?: number } = await week.json();
    const total = (r.downloads ?? []).reduce((sum, d) => sum + d.downloads, 0);
    return { total, week: w.downloads ?? 0 };
  } catch {
    return null;
  }
}

const fmt = new Intl.NumberFormat('en-US');

export async function DownloadCount() {
  const counts = await getCounts();
  if (!counts || counts.total === 0) return null;
  return (
    <p className="mt-5 flex flex-wrap items-baseline gap-x-2 text-[var(--muted)]" title="Counts @snoopui/core, which every install of Snoop UI downloads.">
      <a className="link flex items-baseline gap-2" href={PAGE} target="_blank" rel="noreferrer">
        <span className="text-[1.75rem] font-normal leading-none tracking-[-.03em] tabular-nums text-[var(--ink)]">{fmt.format(counts.total)}</span>
        <span>downloads on npm</span>
      </a>
      {counts.week > 0 && (
        <span className="[font-size:var(--t-small)]">
          · <span className="tabular-nums">{fmt.format(counts.week)}</span> this week
        </span>
      )}
    </p>
  );
}
