import 'server-only';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSanitize from 'rehype-sanitize';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';

/*
 * Release data from the snoop-ui repo and npm, fetched on the server and cached for an hour,
 * so the site follows new releases without a redeploy.
 */

const REPO = 'rubyaj24/snoop-ui';
const HOUR = { next: { revalidate: 3600 } };

export async function getLatestVersion(): Promise<string | null> {
  try {
    const res = await fetch('https://registry.npmjs.org/snoop-ui/latest', HOUR);
    if (!res.ok) return null;
    const data: { version?: string } = await res.json();
    return data.version ?? null;
  } catch {
    return null;
  }
}

/* The repo's CHANGELOG.md as sanitized HTML. Relative links point back to GitHub. */
export async function getChangelogHtml(): Promise<string | null> {
  try {
    const res = await fetch(`https://raw.githubusercontent.com/${REPO}/HEAD/CHANGELOG.md`, HOUR);
    if (!res.ok) return null;
    const md = (await res.text())
      .replace(/^# Changelog\s*\n/, '')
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
