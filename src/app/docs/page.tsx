import { Cards, DocHeader, PipelineDiagram } from '@/components/doc';

const pages = [
  { tag: '01 · Start here', title: 'Installation', body: 'Install snoop-ui, add the plugin, and open the dashboard in about five minutes.', href: '/docs/installation' },
  { tag: '02 · Start here', title: 'Concepts', body: 'The manifest, the scanner, diagnostics and confidence labels.', href: '/docs/concepts' },
  { tag: '03 · Start here', title: 'Try the alpha', body: 'Install the next version from its own npm tag, and see what it adds.', href: '/docs/alpha' },
  { tag: '04 · Using Snoop', title: 'The workbench', body: 'A tour of the Explorer, Workspace, Inspector and Drawer, with the interactions animated.', href: '/docs/workbench' },
  { tag: '05 · Using Snoop', title: 'Styling and provenance', body: 'How Snoop traces a computed value back to inline styles, CSS, CSS Modules or Tailwind.', href: '/docs/styling' },
  { tag: '06 · Using Snoop', title: 'Diagnostics', body: 'Every rule, its default severity, and sweeping routes to widen what gets measured.', href: '/docs/diagnostics' },
  { tag: '07 · Integrations', title: 'Vite and Next.js', body: 'Set up the dev-only adapters for either framework.', href: '/docs/vite' },
  { tag: '08 · Reference', title: 'Configuration and CLI', body: 'Every snoop.config.ts option, plus snoop init and snoop scan.', href: '/docs/configuration' },
  { tag: '09 · Reference', title: 'Packages', body: 'What snoop-ui and each @snoopui/* package does, and how they depend on each other.', href: '/docs/packages' },
  { tag: '10 · Reference', title: 'Security and privacy', body: 'What runs, what never happens, and how the local server is protected.', href: '/docs/security' },
  { tag: '11 · Reference', title: 'Troubleshooting', body: 'What to check when the dashboard is offline, empty or cannot find a source file.', href: '/docs/troubleshooting' },
];

export default function DocsHome() {
  return (
    <div className="pb-20">
      <DocHeader
        eyebrow="SNOOP UI / DOCUMENTATION"
        title="Build with a clearer view."
        lead="Snoop UI is a development-time workbench for React. It scans your repository, measures the running app, and shows where every value on screen comes from."
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/lockup.png" alt="Snoop UI, an npm plugin" className="my-10 w-full max-w-[560px] rounded-2xl border rule" />
      <div className="doc-content">
        <h2>How it fits together</h2>
        <p>
          Snoop has one data model. The scanner turns your source into a manifest, and the dashboard and CLI both read that
          manifest. A small runtime agent in your app adds what only the browser knows, such as real sizes and computed styles.
        </p>
      </div>
      <PipelineDiagram />
      <div className="doc-content">
        <h2>Pick a path</h2>
      </div>
      <Cards items={pages} />
    </div>
  );
}
