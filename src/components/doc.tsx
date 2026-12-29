import type { ReactNode } from 'react';
import Link from 'next/link';

export function DocHeader({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <header>
      <div className="eyebrow mb-3">{(eyebrow.charAt(0) + eyebrow.slice(1).toLowerCase()).replace(/\bui\b/, 'UI')}</div>
      <h1 className="section-title">{title}</h1>
      <p className="lead mt-4 max-w-[40rem]">{lead}</p>
    </header>
  );
}

export function Figure({ src, alt, caption, bleed }: { src: string; alt: string; caption: string; bleed?: boolean }) {
  return (
    <figure className={`my-8 ${bleed ? 'md:-mr-24' : ''}`}>
      <div className="overflow-hidden rounded-xl border rule bg-[#111129]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="block w-full" loading="lazy" />
      </div>
      <figcaption className="caption">{caption}</figcaption>
    </figure>
  );
}

export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="my-8 rounded-xl border rule bg-[var(--soft)] p-5">
      <div className="mb-1 text-[1rem] font-medium">{title}</div>
      <div className="lead text-[.9375rem] leading-6">{children}</div>
    </div>
  );
}

/* MDX-friendly steps: <StepList><Step title="…">markdown</Step></StepList>. Numbers come from a CSS counter. */
export function StepList({ children }: { children: ReactNode }) {
  return <ol className="steps">{children}</ol>;
}

export function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className="step">
      <div className="step-title">{title}</div>
      {children}
    </li>
  );
}

export function Cards({ items }: { items: { title: string; body: string; href: string; tag?: string }[] }) {
  return (
    <div className="my-8 grid gap-3 sm:grid-cols-2">
      {items.map((c) => (
        <Link key={c.href} href={c.href} className="group rounded-xl border rule p-5 transition-colors hover:bg-[var(--soft)]">
          <div className="mb-3 text-[11px] text-[var(--faint)]">{c.tag}</div>
          <div className="text-[1.0625rem] font-medium tracking-[-.01em]">{c.title}</div>
          <p className="lead mt-1 text-[.9375rem] leading-6">{c.body}</p>
        </Link>
      ))}
    </div>
  );
}

export function Badge({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'amber' | 'purple' | 'green' | 'red' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

/* ---------- Diagrams (theme-aware via CSS classes in globals.css) ---------- */

function Box({ x, y, w, h, title, sub, accent }: { x: number; y: number; w: number; h: number; title: string; sub?: string; accent?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} className={accent ? 'dg-box dg-accent-box' : 'dg-box'} />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 4 : h / 2 + 4)} textAnchor="middle" className={accent ? 'dg-text dg-strong dg-on-accent' : 'dg-text dg-strong'}>{title}</text>
      {sub && <text x={x + w / 2} y={y + h / 2 + 14} textAnchor="middle" className={accent ? 'dg-small dg-on-accent' : 'dg-small'}>{sub}</text>}
    </g>
  );
}

function Arrow({ x1, y1, x2, y2, dashed }: { x1: number; y1: number; x2: number; y2: number; dashed?: boolean }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} className="dg-line" strokeDasharray={dashed ? '4 4' : undefined} markerEnd="url(#dg-arrow)" />;
}

function Defs() {
  return (
    <defs>
      <marker id="dg-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" className="dg-arrowhead" />
      </marker>
    </defs>
  );
}

export function PipelineDiagram() {
  return (
    <figure className="my-8">
      <div className="rounded-xl border rule p-4 sm:p-6">
        <svg viewBox="0 0 780 250" role="img" aria-label="Snoop reads your source into a manifest, and the runtime agent reports measurements from the running app to the dashboard" className="h-auto w-full">
          <Defs />
          <Box x={10} y={30} w={150} h={66} title="Your source" sub="*.tsx · *.css" />
          <Box x={215} y={30} w={150} h={66} title="Scanner" sub="components · props · renders" />
          <Box x={420} y={30} w={150} h={66} title="Manifest" sub=".snoop/manifest.json" />
          <Box x={625} y={30} w={145} h={66} title="Dashboard & CLI" sub="/ui · snoop scan" accent />
          <Arrow x1={160} y1={63} x2={213} y2={63} />
          <Arrow x1={365} y1={63} x2={418} y2={63} />
          <Arrow x1={570} y1={63} x2={623} y2={63} />
          <Box x={10} y={155} w={150} h={66} title="Vite plugin" sub="tags JSX with data-snoop-src" />
          <Box x={420} y={155} w={150} h={66} title="Your running app" sub="runtime agent inside" />
          <Arrow x1={160} y1={188} x2={418} y2={188} dashed />
          <Arrow x1={570} y1={170} x2={650} y2={98} dashed />
          <text x={300} y={180} textAnchor="middle" className="dg-small">dev server compiles tagged elements</text>
          <text x={668} y={148} textAnchor="middle" className="dg-small">geometry + computed</text>
          <text x={668} y={162} textAnchor="middle" className="dg-small">styles over WebSocket</text>
        </svg>
      </div>
      <figcaption className="caption">Static facts come from the scanner. Measured facts come from the browser through the runtime agent.</figcaption>
    </figure>
  );
}

export function LayoutDiagram() {
  return (
    <figure className="my-8">
      <div className="rounded-xl border rule p-4 sm:p-6">
        <svg viewBox="0 0 780 400" role="img" aria-label="Dashboard layout: header, explorer, workspace, inspector and drawer" className="h-auto w-full">
          <rect x={4} y={4} width={772} height={392} rx={12} className="dg-frame" />
          {/* header */}
          <rect x={4} y={4} width={772} height={42} rx={12} className="dg-box" />
          <text x={22} y={30} className="dg-text dg-strong">Header</text>
          <text x={300} y={30} className="dg-small">brand · host · capabilities · scan status · issues · Open app</text>
          {/* explorer */}
          <rect x={16} y={58} width={170} height={236} rx={8} className="dg-box" />
          <text x={30} y={82} className="dg-text dg-strong">Explorer</text>
          {['Components | Application', 'Search  ⌘K', 'Component tree', 'All · Issues · Unused'].map((t, i) => (
            <g key={t}><rect x={28} y={96 + i * 46} width={146} height={34} rx={6} className="dg-chip" /><text x={38} y={117 + i * 46} className="dg-small">{t}</text></g>
          ))}
          {/* workspace */}
          <rect x={198} y={58} width={370} height={236} rx={8} className="dg-box" />
          <text x={212} y={82} className="dg-text dg-strong">Workspace</text>
          <rect x={212} y={94} width={342} height={30} rx={6} className="dg-chip" />
          <text x={222} y={113} className="dg-small">Canvas | App · Inspect · Isolate · Back / Reload / URL</text>
          <rect x={212} y={134} width={342} height={148} rx={6} className="dg-preview" />
          <rect x={282} y={156} width={202} height={104} rx={4} className="dg-dashed" />
          <rect x={300} y={174} width={166} height={68} rx={4} className="dg-chip" />
          <text x={383} y={212} textAnchor="middle" className="dg-small">selected component</text>
          <text x={383} y={150} textAnchor="middle" className="dg-small">live preview + measurement overlay</text>
          {/* inspector */}
          <rect x={580} y={58} width={184} height={236} rx={8} className="dg-box" />
          <text x={594} y={82} className="dg-text dg-strong">Inspector</text>
          {['Properties', 'Appearance', 'Code', 'Quality'].map((t, i) => (
            <g key={t}><rect x={592} y={96 + i * 46} width={160} height={34} rx={6} className="dg-chip" /><text x={602} y={117 + i * 46} className="dg-small">{t}</text></g>
          ))}
          {/* drawer */}
          <rect x={16} y={306} width={748} height={78} rx={8} className="dg-box dg-dashed-box" />
          <text x={30} y={330} className="dg-text dg-strong">Drawer</text>
          <text x={30} y={352} className="dg-small">Opens on demand · Diagnostics (with route sweep) | Test results</text>
        </svg>
      </div>
      <figcaption className="caption">The dashboard at <code>/ui</code>. Explorer, Inspector and Drawer collapse so the Workspace can use the full width.</figcaption>
    </figure>
  );
}

export function ConfidenceCards() {
  return (
    <div className="my-8 grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl border rule p-5">
        <Badge tone="green">EXTRACTED</Badge>
        <p className="lead mt-3 text-[13px] leading-6">Snoop read the fact directly from your source or from the browser. A JSX call site, a measured box and a CSSOM declaration are all extracted.</p>
        <div className="mt-4 rounded-md bg-[var(--soft)] px-3 py-2 font-mono text-[11px]">padding: 32px · inline · Card.tsx:12</div>
      </div>
      <div className="rounded-xl border rule p-5">
        <Badge tone="amber">INFERRED</Badge>
        <p className="lead mt-3 text-[13px] leading-6">Snoop matched the fact indirectly, for example a value that is near a token, or a source line that could not be mapped to one place.</p>
        <div className="mt-4 rounded-md bg-[var(--soft)] px-3 py-2 font-mono text-[11px]">14px ≈ --space-4 (16px) · near match</div>
      </div>
    </div>
  );
}

export function StyleRowIllustration() {
  const rows: [string, string, ReactNode, ReactNode, string][] = [
    ['padding', '32px', <Badge key="a" tone="amber">inline</Badge>, <Badge key="b" tone="green">exact</Badge>, 'Card.tsx:12:4'],
    ['color', '#111129', <Badge key="c">css</Badge>, <Badge key="d" tone="amber">inferred</Badge>, 'globals.css:45'],
    ['gap', '16px', <Badge key="e" tone="purple">module</Badge>, <Badge key="f" tone="green">exact</Badge>, 'card.module.css:16'],
    ['font-size', '16px', <Badge key="g" tone="green">tailwind</Badge>, <Badge key="h" tone="green">exact</Badge>, 'text-base'],
    ['box-shadow', 'var(--s-2)', <Badge key="i" tone="red">unknown</Badge>, <Badge key="j" tone="amber">inferred</Badge>, '—'],
  ];
  return (
    <figure className="my-8">
      <div className="overflow-x-auto rounded-xl border rule">
        <div className="grid min-w-[560px] grid-cols-[110px_110px_100px_90px_1fr] gap-3 border-b rule px-4 py-2.5 text-[11px] text-[var(--faint)]">
          <span>Property</span><span>Value</span><span>Source</span><span>Confidence</span><span>Location</span>
        </div>
        {rows.map(([p, v, s, c, l]) => (
          <div key={p} className="grid min-w-[560px] grid-cols-[110px_110px_100px_90px_1fr] items-center gap-3 border-b rule px-4 py-3 text-[12px] last:border-b-0">
            <span className="font-mono">{p}</span><span className="font-mono">{v}</span><span>{s}</span><span>{c}</span><span className="font-mono text-[11px] text-[var(--faint)]">{l}</span>
          </div>
        ))}
      </div>
      <figcaption className="caption">The Computed style table in the Inspector. Each winning value carries a source kind, a confidence label and a location.</figcaption>
    </figure>
  );
}

export function DiagnosticIllustration() {
  return (
    <figure className="my-8">
      <div className="rounded-xl border rule p-5">
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="font-mono font-semibold">token/near-match</span>
          <Badge tone="amber">warning</Badge>
          <Badge tone="amber">INFERRED</Badge>
        </div>
        <p className="mt-3 text-[14px]">padding: 14px is close to --space-4 (16px).</p>
        <div className="mt-1 font-mono text-[11px] text-[var(--faint)]">card.module.css:16:3-16:17</div>
        <div className="mt-4 rounded-md border rule bg-[var(--soft)] px-3 py-2 font-mono text-[12px]">
          Suggested fix: <span className="text-[var(--accent)]">var(--space-4)</span>
        </div>
      </div>
      <figcaption className="caption">Each diagnostic has a rule code, severity, confidence, a source range and, when Snoop can offer one, a suggested fix.</figcaption>
    </figure>
  );
}

export function SweepIllustration() {
  const routes: [string, string][] = [['/', 'measured'], ['/pricing', 'measured'], ['/docs', 'measured'], ['/login', 'skipped']];
  return (
    <figure className="my-8">
      <div className="rounded-xl border rule p-5">
        <div className="mb-3 flex items-center justify-between text-[12px]"><span className="font-semibold">Sweep routes</span><span className="text-[var(--faint)]">maxRoutes 20 · settleMs 800</span></div>
        <div className="grid gap-2">
          {routes.map(([r, s]) => (
            <div key={r} className="flex items-center justify-between rounded-md bg-[var(--soft)] px-3 py-2 font-mono text-[12px]">
              <span>{r}</span><Badge tone={s === 'skipped' ? 'red' : 'green'}>{s}</Badge>
            </div>
          ))}
        </div>
      </div>
      <figcaption className="caption">The sweep visits routes one at a time in the preview iframe. A route that reports nothing within 10 seconds is listed as skipped.</figcaption>
    </figure>
  );
}

/* ---------- Package graph ---------- */
type Pkg = { name: string; role: string; href: string; tone?: 'accent' | 'internal' };
function PkgCard({ p }: { p: Pkg }) {
  return (
    <a href={p.href} className={`pkg-card${p.tone === 'accent' ? ' pkg-accent' : ''}`}>
      <span className="pkg-name">{p.name}</span>
      <span className="pkg-role">{p.tone === 'internal' && <span className="pkg-tag">internal</span>}{p.role}</span>
    </a>
  );
}

export function PackageGraph() {
  const top: Pkg = { name: 'snoop-ui', role: 'What you install · snoop-ui/vite · snoop-ui/next · snoop', href: '#snoop-ui', tone: 'accent' };
  const mid: Pkg[] = [
    { name: '@snoopui/adapter-vite', role: 'Vite plugin, /ui dashboard, dev-server API', href: '#snoopuiadapter-vite' },
    { name: '@snoopui/adapter-next', role: 'Next.js App Router integration', href: '#snoopuiadapter-next', tone: 'internal' },
    { name: '@snoopui/cli', role: 'snoop init · snoop scan', href: '#snoopuicli' },
  ];
  const leaf: Pkg[] = [
    { name: '@snoopui/unplugin', role: 'Tags JSX with data-snoop-src', href: '#snoopuiunplugin' },
    { name: '@snoopui/runtime', role: 'Agent that measures your app', href: '#snoopuiruntime' },
  ];
  const core: Pkg = { name: '@snoopui/core', role: 'Scanner, styles, rules, schemas, server. Used by every package.', href: '#snoopuicore' };
  return (
    <figure className="my-8">
      <div className="pkg-graph" role="img" aria-label="snoop-ui depends on adapter-vite, adapter-next and cli. adapter-vite uses unplugin and runtime. adapter-next uses adapter-vite. Every package uses core.">
        <div className="pkg-row"><PkgCard p={top} /></div>
        <div className="pkg-link" aria-hidden="true"><span>depends on</span></div>
        <div className="pkg-row pkg-row-3">{mid.map((p) => <PkgCard key={p.name} p={p} />)}</div>
        <div className="pkg-link pkg-link-left" aria-hidden="true"><span>adapter-vite uses</span></div>
        <div className="pkg-row pkg-row-leaf">{leaf.map((p) => <PkgCard key={p.name} p={p} />)}</div>
        <div className="pkg-link" aria-hidden="true"><span>all of the above use</span></div>
        <div className="pkg-row"><PkgCard p={core} /></div>
      </div>
      <figcaption className="caption">Arrows point from a package to what it depends on. adapter-next also builds on adapter-vite. Click a package to jump to it.</figcaption>
    </figure>
  );
}
/* A figure that wraps a coded scene instead of an image. */
export function SceneFigure({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="my-8">
      {children}
      <figcaption className="caption">{caption}</figcaption>
    </figure>
  );
}