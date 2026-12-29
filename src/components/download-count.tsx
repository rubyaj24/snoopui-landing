import { CACHE } from '@/lib/releases';
import { DownloadTicker, type PackageCount } from './download-ticker';

/*
 * npm download counts for every Snoop package, fetched on the server and cached with the rest
 * of the release data. @snoopui/core comes first because every install of snoop-ui pulls it in.
 * The npm range API covers at most 18 months, so totals are all-time while the packages are
 * younger than that. A package that fails to load is skipped; if all fail, nothing renders.
 */

const PACKAGES = ['@snoopui/core', 'snoop-ui', '@snoopui/runtime', '@snoopui/cli', '@snoopui/adapter-vite', '@snoopui/adapter-next', '@snoopui/unplugin'];
const DAY = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);

async function getCount(name: string): Promise<PackageCount | null> {
  const end = new Date();
  const start = new Date(end.getTime() - 540 * DAY);
  try {
    const [range, week] = await Promise.all([
      fetch(`https://api.npmjs.org/downloads/range/${iso(start)}:${iso(end)}/${name}`, CACHE),
      fetch(`https://api.npmjs.org/downloads/point/last-week/${name}`, CACHE),
    ]);
    if (!range.ok || !week.ok) return null;
    const r: { downloads?: { downloads: number }[] } = await range.json();
    const w: { downloads?: number } = await week.json();
    const total = (r.downloads ?? []).reduce((sum, d) => sum + d.downloads, 0);
    return total > 0 ? { name, total, week: w.downloads ?? 0 } : null;
  } catch {
    return null;
  }
}

export async function DownloadCount() {
  const counts = (await Promise.all(PACKAGES.map(getCount))).filter((c): c is PackageCount => c !== null);
  if (counts.length === 0) return null;
  return <DownloadTicker items={counts} />;
}
