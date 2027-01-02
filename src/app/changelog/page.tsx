import type { Metadata } from 'next';
import { Footer, Header } from '@/components/chrome';
import Link from 'next/link';
import { getAlphaRelease, getChangelogHtml, getLatestVersion, getVersions } from '@/lib/releases';

export const metadata: Metadata = { title: 'Changelog · Snoop UI', description: 'What changed in each Snoop UI release.' };

const repo = 'https://github.com/rubyaj24/snoop-ui';

export default async function Changelog() {
  const [html, version, versions, alpha] = await Promise.all([getChangelogHtml(), getLatestVersion(), getVersions(), getAlphaRelease()]);
  return (
    <>
      <Header />
      <main className="container-wide mt-16">
        <div className="max-w-[760px]">
          <h1 className="section-title">Changelog</h1>
          <p className="lead mt-4 max-w-[40rem]">
            What changed in each release of <code className="font-mono text-[.9em]">snoop-ui</code>.
            {version && <> The latest version on npm is <span className="text-[var(--ink)]">{version}</span>.</>}
          </p>
          <p className="caption">
            <a className="link" href={`${repo}/releases`} target="_blank" rel="noreferrer">GitHub releases</a> ·{' '}
            <a className="link" href="https://www.npmjs.com/package/snoop-ui?activeTab=versions" target="_blank" rel="noreferrer">npm versions</a>
          </p>
          {alpha && (
            <div className="mt-8 rounded-xl border rule bg-[var(--soft)] p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge badge-purple">alpha</span>
                <span className="font-medium text-[var(--ink)]">{alpha.version}</span>
                {alpha.date && <span className="[font-size:var(--t-small)] text-[var(--faint)]">{alpha.date}</span>}
              </div>
              <p className="mt-2 text-[var(--muted)]">
                A preview of the next release, published under the <code className="font-mono text-[.9em]">alpha</code> tag. Installing{' '}
                <code className="font-mono text-[.9em]">snoop-ui</code> still gives you the stable {version ?? 'release'}.
              </p>
              <p className="mt-3 [font-size:var(--t-small)]">
                <Link className="link" href="/docs/alpha">See what is in the alpha and how to try it</Link>
              </p>
            </div>
          )}          {html ? (
            <div className="doc-content changelog mt-10 pb-20" dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <p className="mt-10 pb-20 text-[var(--muted)]">
              The changelog could not be loaded right now. Read it on <a className="link" href={`${repo}/blob/HEAD/CHANGELOG.md`} target="_blank" rel="noreferrer">GitHub</a>.
            </p>
          )}
          {versions && versions.length > 0 && (
            <section className="doc-content pb-20" aria-labelledby="all-versions">
              <h2 id="all-versions">All versions on npm</h2>
              <p>
                Every published version, including pre-releases and deprecated ones. Deprecated versions still install, but npm prints the
                warning shown here.
              </p>
              <div className="overflow-x-auto">
                <table>
                  <thead><tr><th>Version</th><th>Published</th><th>Status</th></tr></thead>
                  <tbody>
                    {versions.map((v) => (
                      <tr key={v.version} className={v.deprecated ? 'is-deprecated' : undefined}>
                        <td><code>{v.version}</code></td>
                        <td className="tabular-nums">{v.date ?? '—'}</td>
                        <td>
                          {v.latest && <span className="badge badge-green">latest</span>}
                          {v.alpha && !v.deprecated && <span className="badge badge-purple">alpha</span>}
                          {v.deprecated && <><span className="badge badge-red">deprecated</span> <span className="ml-1">{v.deprecated}</span></>}
                          {!v.latest && !v.alpha && !v.deprecated && v.prerelease && <span className="badge badge-amber">pre-release</span>}
                          {!v.latest && !v.alpha && !v.deprecated && !v.prerelease && <span className="badge">release</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
