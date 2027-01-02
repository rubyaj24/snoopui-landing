import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { Header, Footer } from '@/components/chrome';
// import { HeroDemo } from '@/components/hero-demo';
import { TryDemo, TryDemoButton } from '@/components/try-demo';
import { WoofDog } from '@/components/woof-dog';
import { DownloadCount } from '@/components/download-count';
import { getAlphaRelease, getLatestVersion } from '@/lib/releases';
import { Compare } from '@/components/compare';
import { CopyCommand } from '@/components/copy-command';
import { StyleRowIllustration } from '@/components/doc';
import { BoxModelScene, MeasureScene, SelectScene, SkeletonScene } from '@/components/step-scenes';
import { TechLogo, techNames } from '@/components/tech-logos';

const repo = 'https://github.com/rubyaj24/snoop-ui';

const steps = [
  { Scene: SelectScene, title: 'Select a component', body: 'Click an element in your running app. Snoop selects the component that renders it and shows its size, file and line.' },
  { Scene: MeasureScene, title: 'Measure the space', body: 'Click a gap to see its size. Snoop tells you when a value is close to one of your tokens.' },
  { Scene: BoxModelScene, title: 'See the box model', body: 'Turn on Box model to see margins, borders and padding, measured in the browser.' },
  { Scene: SkeletonScene, title: 'Strip it to structure', body: 'Turn on Skeleton to see the layout without styling, with each block labeled by its element.' },
];

const faq = [
  ['What does Snoop UI cost?', 'Snoop UI is free and open source. It runs on your computer, inside your own dev server.'],
  ['Does it change my code?', 'No. Snoop reads your source and measures the running app, and nothing is added to a production build. The one exception is snoop init on Next.js, which can add a dev-only script tag to your root layout, and only after you confirm.'],
  ['Do I have to write stories?', 'No. Snoop builds its component catalog from your repository. You can keep Storybook next to it if you already use it.'],
  ['Which projects work?', 'React 18 or 19 apps on Vite 6, 7 or 8, or on Next.js 15 or 16 with the App Router. Tailwind CSS 3 and 4, CSS Modules, global CSS and inline styles are all traced.'],
  ['Is a dead component really dead?', 'Not always. Usage comes from static analysis, so dynamic imports and runtime registration can hide real use. Snoop labels these results as inferred.'],
  ['Does anything leave my computer?', 'No. The CLI makes no network calls, and the dashboard talks only to your local dev server with a per-session token.'],
];

const usage: [string, [string, number][]][] = [
  ['Hubs · 5 or more', [['Button', 14], ['Card', 9], ['Stack', 7]]],
  ['Shared · 2 to 4', [['Badge', 4], ['Input', 3], ['Tabs', 2]]],
  ['Single use', [['PricingTable', 1], ['OnboardingStep', 1]]],
  ['Not rendered · inferred', [['LegacyModal', 0], ['OldBanner', 0]]],
];

export default async function Home() {
  const [version, alpha] = await Promise.all([getLatestVersion(), getAlphaRelease()]);
  return (
    <>
      <div data-page>
      <Header intro />
      <main className="container-wide">
        <section className="relative mt-12">
          <WoofDog />
          <h1 className="lede">
            Understand your <span className="text-[var(--accent-text)]">real UI</span>.<br /> Not just your code.
          </h1>
          <p className="mt-4 max-w-[40rem] text-[var(--muted)]">
            Snoop UI is a workbench for React that runs in your dev server. Select a component, see where every style comes from, and find what is
            unused. No stories to write.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <TryDemoButton />
            <CopyCommand command="npm i -D snoop-ui" />
            <Link href="/docs/installation" className="btn"><BookOpen size={16} /> Read the docs</Link>
          </div>
          <DownloadCount />
          <p className="mt-2 [font-size:var(--t-small)] text-[var(--muted)]">
            Works with React, Vite and Next.js. Snoop UI is <a className="link" href={repo} target="_blank" rel="noreferrer">open source</a>.
          </p>
          {alpha && (
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 [font-size:var(--t-small)] text-[var(--muted)]">
              <span className="badge badge-purple">alpha</span>
              <span>
                <code className="font-mono text-[.9em] text-[var(--ink)]">{alpha.version}</code> is out.{' '}
                <Link className="link" href="/docs/alpha">See what is new and how to try it</Link>
              </span>
            </p>
          )}          {/* Hero workbench replica, hidden for now. Restore by uncommenting. */}
          {/* <HeroDemo /> */}
        </section>

        <section id="features" className="mt-24">
          <h2 className="h2">How it works</h2>
          <ol className="mt-6 grid list-none gap-x-6 gap-y-12 p-0 sm:grid-cols-2">
            {steps.map((s) => (
              <li key={s.title}>
                <s.Scene />
                <h3 className="mt-4 font-normal">{s.title}</h3>
                <p className="mt-1 max-w-[30rem] text-[var(--muted)]">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-24">
          <h2 className="h2">Every value, traced to its source</h2>
          <p className="max-w-[40rem] text-[var(--muted)]">
            For the element you select, Snoop shows the value the browser used and the line that set it. Inline styles, global CSS, CSS Modules and
            Tailwind are all traced. When Snoop cannot be sure, it says so.
          </p>
        </section>
        <StyleRowIllustration />

        <section className="mt-24">
          <h2 className="h2">Find what is unused</h2>
          <p className="max-w-[40rem] text-[var(--muted)]">
            The usage map groups components by how often they are rendered: hubs, shared, single use and not rendered. Expand a row to see every call
            site as file and line.
          </p>
          <figure className="mt-12">
            <div className="stage bg-[var(--raised)] p-4 sm:p-6">
              {usage.map(([group, items]) => (
                <div key={group} className="border-b rule py-3 last:border-b-0">
                  <div className="mb-2 [font-size:var(--t-small)] text-[var(--muted)]">{group}</div>
                  <div className="flex flex-wrap gap-2">
                    {items.map(([name, n]) => (
                      <span key={name} className="inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[.8125rem] shadow-[inset_0_0_0_1px_var(--line)]">
                        {name}<span className="text-[var(--faint)]">{n}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <figcaption className="caption">The usage map at <code>/ui/usage</code>. Counts are the components that render each one directly.</figcaption>
          </figure>
        </section>

        <section id="compare" className="mt-24">
          <h2 className="h2">How it compares</h2>
          <p className="max-w-[40rem] text-[var(--muted)]">
            Other tools show you a component, a story or the DOM. Snoop starts from your repository, so it can say what exists, where it is used,
            what is unused, and which line set each value on screen. It works alongside them, not instead of them.
          </p>
          <Compare />
        </section>
        <section className="mt-24">
          <h2 className="h2">Works with your stack</h2>
          <p className="max-w-[40rem] text-[var(--muted)]">Snoop runs the project&apos;s own Vitest or Jest tests for the selected component.</p>
          <ul className="mt-6 flex list-none flex-wrap gap-2 p-0">
            {techNames.map((x) => (
              <li key={x} className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[.9375rem] shadow-[inset_0_0_0_1px_var(--line)]">
                <TechLogo name={x} />{x}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-24">
          <h2 className="h2">Questions</h2>
          <dl className="faq mt-6">
            {faq.map(([q, a]) => (
              <div key={q}><dt>{q}</dt><dd>{a}</dd></div>
            ))}
          </dl>
        </section>

        <section className="mt-24">
          <h2 className="h2">Tell us what to fix</h2>
          <p className="max-w-[40rem] text-[var(--muted)]">
            Snoop UI is early. Tell us what is wrong or missing: <a className="link" href={`${repo}/issues`} target="_blank" rel="noreferrer">open an issue on GitHub</a>.
          </p>
        </section>
      </main>
      <Footer />
      </div>
      <TryDemo version={version} />
    </>
  );
}
