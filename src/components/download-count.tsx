/*
 * npm download count for snoop-ui, fetched on the server and cached for an hour.
 * The npm range API covers at most 18 months, so the total is all-time while the package is
 * younger than that. If npm is unreachable, nothing renders.
 */

const PKG = 'snoop-ui';
const DAY = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);

async function getCounts() {
  const end = new Date();
  const start = new Date(end.getTime() - 540 * DAY);
  try {
    const [range, week] = await Promise.all([
      fetch(`https://api.npmjs.org/downloads/range/${iso(start)}:${iso(end)}/${PKG}`, { next: { revalidate: 3600 } }),
      fetch(`https://api.npmjs.org/downloads/point/last-week/${PKG}`, { next: { revalidate: 3600 } }),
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
    <p className="mt-4 [font-size:var(--t-small)] text-[var(--muted)]">
      <a className="link" href={`https://www.npmjs.com/package/${PKG}`} target="_blank" rel="noreferrer">
        <span className="tabular-nums text-[var(--ink)]">{fmt.format(counts.total)}</span> downloads on npm
      </a>
      {counts.week > 0 && <> · <span className="tabular-nums">{fmt.format(counts.week)}</span> this week</>}
    </p>
  );
}
