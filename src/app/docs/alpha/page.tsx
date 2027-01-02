import type { Metadata } from 'next';
import Link from 'next/link';
import { Callout, DocHeader } from '@/components/doc';
import { getAlphaRelease, getLatestVersion } from '@/lib/releases';

export const metadata: Metadata = { title: 'Try the alpha · Snoop UI docs' };

const repo = 'https://github.com/rubyaj24/snoop-ui';

/* A short summary for the alpha these highlights were written for. Other alphas show their notes only. */
const HIGHLIGHTS_FOR = '0.7.0-alpha.0';
const highlights: { title: string; body: string }[] = [
  { title: 'Baselines are applied', body: 'snoop scan --update-baseline records today\'s findings in .snoop/baseline.json. Known findings are then hidden, and the header shows how many.' },
  { title: 'Isolated canvas on Next.js', body: 'snoop init offers a dev-only canvas route, so the Canvas tab renders a component on its own in a Next.js app too.' },
  { title: 'Providers and fixtures', body: 'Wrap isolated components in your theme or data providers and feed them fixtures, configured under isolation in snoop.config.ts.' },
  { title: 'The dashboard on your app\'s origin', body: 'In next dev it opens at http://localhost:3000/ui. The old 127.0.0.1:4123 address keeps working.' },
  { title: 'Props and variants', body: 'A control for each declared prop and a variant switcher. Changes re-render the canvas, and your source stays unchanged.' },
  { title: 'States, comparisons and saved scenarios', body: 'List a component\'s loading, disabled, error and empty states, compare up to four side by side, and save scenarios under .snoop/scenarios.' },
  { title: 'Your Storybook stories, without Storybook', body: 'Snoop reads existing stories as text and renders them in the canvas. It never runs Storybook.' },
];

export default async function AlphaPage() {
  const [alpha, stable] = await Promise.all([getAlphaRelease(), getLatestVersion()]);

  return (
    <div className="pb-20">
      <DocHeader
        eyebrow="START HERE / 03"
        title="Try the alpha"
        lead="Alpha releases are previews of the next version of Snoop UI. They are published under their own npm tag, so a normal install never picks one up."
      />

      <div className="doc-content">
        {alpha ? (
          <>
            <h2>Install {alpha.version}</h2>
            <p>
              The current alpha is <code>{alpha.version}</code>{alpha.date ? `, published ${alpha.date}` : ''}. Install it with the <code>alpha</code> tag:
            </p>
            <pre><code>{'npm i -D snoop-ui@alpha'}</code></pre>
            <p>
              To go back to the stable release{stable ? ` (${stable})` : ''}, install the <code>latest</code> tag:
            </p>
            <pre><code>{'npm i -D snoop-ui@latest'}</code></pre>
          </>
        ) : (
          <>
            <h2>No alpha right now</h2>
            <p>
              There is no alpha newer than the stable release at the moment. When one is published, its install command and notes show up here. Until
              then, <code>npm i -D snoop-ui</code> installs the stable release{stable ? ` (${stable})` : ''}.
            </p>
          </>
        )}

        <Callout title="What alpha means">
          Features in an alpha can change or be removed before the stable release, and there may be rough edges. Use it to try what is coming and to
          report problems. For a project you rely on, stay on the stable release.
        </Callout>

        {alpha && (
          <>
            <h2>What is in {alpha.version}</h2>
            {alpha.version === HIGHLIGHTS_FOR && (
              <ul>
                {highlights.map((h) => (
                  <li key={h.title}>
                    <strong>{h.title}.</strong> {h.body}
                  </li>
                ))}
              </ul>
            )}            {alpha.notesHtml ? (
              <details className="alpha-details" open={alpha.version !== HIGHLIGHTS_FOR}>
                <summary>{alpha.version === HIGHLIGHTS_FOR ? 'Full release notes' : 'Release notes'}</summary>
                <div className="changelog" dangerouslySetInnerHTML={{ __html: alpha.notesHtml }} />
              </details>
            ) : (
              <p>
                The notes could not be loaded right now. Read them in the{' '}
                <a className="link" href={`${repo}/blob/next/packages/snoop-ui/CHANGELOG.md`} target="_blank" rel="noreferrer">alpha changelog</a> on GitHub.
              </p>
            )}
            <p>
              The alpha notes come from the <code>next</code> branch of the repository, where the alpha is developed. Released versions are in the{' '}
              <Link className="link" href="/changelog">changelog</Link>.
            </p>
          </>
        )}

        <h2>Report a problem</h2>
        <p>
          Open an issue on{' '}
          <a className="link" href={`${repo}/issues`} target="_blank" rel="noreferrer">GitHub</a> and say which alpha you installed. The version is shown
          in the dashboard header and by <code>npm ls snoop-ui</code>.
        </p>
      </div>
    </div>
  );
}
