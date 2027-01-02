import 'server-only';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSanitize from 'rehype-sanitize';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';

/*
 * Release data from the snoop-ui repo and npm, fetched on the server and cached for 30 minutes,
 * so the site follows new releases without a redeploy.
 */

const REPO = 'rubyaj24/snoop-ui';
/* How long fetched release data is cached. New releases show up on the site within this time. */
/* The tag lets /api/revalidate refresh all release data at once when a new version ships. */
export const RELEASES_TAG = 'releases';
export const CACHE = { next: { revalidate: 1800, tags: [RELEASES_TAG] } };

export async function getLatestVersion(): Promise<string | null> {
  try {
    const res = await fetch('https://registry.npmjs.org/snoop-ui/latest', CACHE);
    if (!res.ok) return null;
    const data: { version?: string } = await res.json();
    return data.version ?? null;
  } catch {
    return null;
  }
}

/* Latest version on npm with its publish date (YYYY-MM-DD). */
export async function getLatestRelease(): Promise<{ version: string; date: string | null } | null> {
  try {
    const res = await fetch('https://registry.npmjs.org/snoop-ui', CACHE);
    if (!res.ok) return null;
    const data: { 'dist-tags'?: { latest?: string }; time?: Record<string, string> } = await res.json();
    const version = data['dist-tags']?.latest;
    if (!version) return null;
    const when = data.time?.[version];
    return { version, date: when ? when.slice(0, 10) : null };
  } catch {
    return null;
  }
}

/* Markdown to sanitized HTML. Relative links point back to the repo on GitHub, and external links open in a new tab. */
async function markdownToHtml(md: string, branch = 'HEAD'): Promise<string> {
  const linked = md.replace(/\]\((?!https?:|#|mailto:)([^)]+)\)/g, `](https://github.com/${REPO}/blob/${branch}/$1)`);
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSanitize)
    .use(rehypeSlug)
    .use(rehypeStringify)
    .process(linked);
  return String(file).replace(/<a href="https:/g, '<a target="_blank" rel="noreferrer" href="https:');
}

/* The repo's CHANGELOG.md as sanitized HTML. Relative links point back to GitHub. */
export async function getChangelogHtml(): Promise<string | null> {
  try {
    const res = await fetch(`https://raw.githubusercontent.com/${REPO}/HEAD/CHANGELOG.md`, CACHE);
    if (!res.ok) return null;
    let md = (await res.text()).replace(/^# Changelog\s*\n/, '');
    /* The repo changelog can lag npm: if the latest published version has no heading yet,
       its notes are the "Unreleased" section, so title that section with the version. */
    const latest = await getLatestRelease();
    if (latest && !new RegExp(`^## ${latest.version.replace(/\./g, '\\.')}\\b`, 'm').test(md)) {
      md = md.replace(/^## Unreleased\s*$/m, `## ${latest.version}${latest.date ? ` (${latest.date})` : ''}`);
    }
    return await markdownToHtml(md);
  } catch {
    return null;
  }
}

export type NpmVersion = { version: string; date: string | null; deprecated: string | null; latest: boolean; alpha: boolean; prerelease: boolean };

/* Every published version, newest first, including deprecated ones and their npm message. */
export async function getVersions(): Promise<NpmVersion[] | null> {
  try {
    const res = await fetch('https://registry.npmjs.org/snoop-ui', CACHE);
    if (!res.ok) return null;
    const data: {
      'dist-tags'?: { latest?: string; alpha?: string };
      time?: Record<string, string>;
      versions?: Record<string, { deprecated?: string }>;
    } = await res.json();
    const latest = data['dist-tags']?.latest;
    return Object.entries(data.versions ?? {})
      .map(([version, meta]) => ({
        version,
        at: data.time?.[version] ?? '',
        date: data.time?.[version]?.slice(0, 10) ?? null,
        deprecated: meta.deprecated ?? null,
        latest: version === latest,
        alpha: version === data['dist-tags']?.alpha,
        prerelease: version.includes('-'),
      }))
      .sort((a, b) => b.at.localeCompare(a.at))
      .map(({ at: _at, ...v }) => v);
  } catch {
    return null;
  }
}

/* ---------- Alpha channel ---------- */

export type AlphaRelease = { version: string; date: string | null; notesHtml: string | null };

const triple = (v: string) => (v.split('-')[0].split('.').map(Number) as [number, number, number]);
function newerBase(a: string, b: string) {
  const [x, y] = [triple(a), triple(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}

/* Release notes for one version from a package changelog written by Changesets. Commit hashes and
   the "Updated dependencies" noise are dropped, and the two Changesets headings get plain names. */
function cleanChangesets(section: string): string {
  return section
    .replace(/^## .*\n+/, '')
    .replace(/^### Minor Changes\s*$/m, '### New in this alpha')
    .replace(/^### Patch Changes\s*$/m, '### Fixes and smaller changes')
    .replace(/^- [0-9a-f]{7}: /gm, '- ')
    .replace(/^- Updated dependencies[^\n]*\n(?:\s+- [^\n]*\n?)*/gm, '')
    .replace(/^- Updated dependencies[^\n]*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/*
 * The alpha published under the npm `alpha` tag, when it is newer than the stable release.
 * Its notes come from the `next` branch, where the alpha is developed. Null when there is no alpha.
 */
export async function getAlphaRelease(): Promise<AlphaRelease | null> {
  try {
    const res = await fetch('https://registry.npmjs.org/snoop-ui', CACHE);
    if (!res.ok) return null;
    const data: { 'dist-tags'?: { latest?: string; alpha?: string }; time?: Record<string, string> } = await res.json();
    const version = data['dist-tags']?.alpha;
    const latest = data['dist-tags']?.latest;
    if (!version || (latest && !newerBase(version, latest))) return null;
    const date = data.time?.[version]?.slice(0, 10) ?? null;

    let notesHtml: string | null = null;
    try {
      const log = await fetch(`https://raw.githubusercontent.com/${REPO}/next/packages/snoop-ui/CHANGELOG.md`, CACHE);
      if (log.ok) {
        const text = await log.text();
        const start = text.indexOf(`## ${version}`);
        if (start >= 0) {
          const next = text.indexOf('\n## ', start + 5);
          const md = cleanChangesets(text.slice(start, next < 0 ? undefined : next));
          if (md) notesHtml = await markdownToHtml(md, 'next');
        }
      }
    } catch {
      /* the version is still worth showing without notes */
    }
    return { version, date, notesHtml };
  } catch {
    return null;
  }
}