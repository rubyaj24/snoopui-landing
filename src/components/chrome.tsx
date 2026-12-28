import Link from 'next/link';
import { ThemeToggle } from './theme-toggle';
import { SnoopIcon } from './snoop-icon';
import { getLatestVersion } from '@/lib/releases';

const repo = 'https://github.com/rubyaj24/snoop-ui';

/* The brand row, as on usegui.com: mark, wordmark, links, and a status pill. `intro` plays the mascot entrance on the home page. */
export async function Header({ intro = false }: { intro?: boolean }) {
  const version = await getLatestVersion();
  return (
    <header className="container-wide pt-12 sm:pt-16">
      <div className={`flex items-center gap-4 ${intro ? 'intro' : ''}`}>
        <Link href="/" aria-label="Snoop UI home" className="inline-flex items-center gap-3">
          <SnoopIcon size={34} className="mascot" />
          <span className="wordmark whitespace-nowrap text-[1.625rem] sm:text-[2rem]">Snoop <span className="text-[#ff49b4]">UI</span></span>
        </Link>
        <nav className="ml-auto flex items-center gap-5 [font-size:var(--t-small)] text-[var(--muted)]">
          <Link className="text-link hidden sm:inline" href="/docs">Docs</Link>
          <a className="text-link hidden sm:inline" href={repo} target="_blank" rel="noreferrer">GitHub</a>
          <Link href="/changelog" className="pill text-link whitespace-nowrap" title="Changelog">{version ? `v${version}` : 'Changelog'}<span className="hidden sm:inline">&nbsp;· Changelog</span></Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="container-wide mt-24 pb-16">
      <p className="caption max-w-none">
        Snoop UI is <a className="link" href={repo} target="_blank" rel="noreferrer">open source</a>. ·{' '}
        <Link className="link" href="/docs">Documentation</Link> ·{' '}
        <Link className="link" href="/changelog">Changelog</Link> ·{' '}
        <a className="link" href={`${repo}/issues`} target="_blank" rel="noreferrer">Report an issue</a>
      </p>
    </footer>
  );
}
