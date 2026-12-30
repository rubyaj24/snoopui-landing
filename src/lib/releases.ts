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
    md = md
      .replace(/\]\((?!https?:|#|mailto:)([^)]+)\)/g, `](https://github.com/${REPO}/blob/HEAD/$1)`);
    const file = await unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkRehype)
      .use(rehypeSanitize)
      .use(rehypeSlug)
      .use(rehypeStringify)
      .process(md);
    return String(file).replace(/<a href="https:/g, '<a target="_blank" rel="noreferrer" href="https:');
  } catch {
    return null;
  }
}

export type NpmVersion = { version: string; date: string | null; deprecated: string | null; latest: boolean; prerelease: boolean };

/* Every published version, newest first, including deprecated ones and their npm message. */
export async function getVersions(): Promise<NpmVersion[] | null> {
  try {
    const res = await fetch('https://registry.npmjs.org/snoop-ui', CACHE);
    if (!res.ok) return null;
    const data: {
      'dist-tags'?: { latest?: string };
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
        prerelease: version.includes('-'),
      }))
      .sort((a, b) => b.at.localeCompare(a.at))
      .map(({ at: _at, ...v }) => v);
  } catch {
    return null;
  }
}