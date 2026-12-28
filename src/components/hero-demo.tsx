'use client';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowRight, Box, ChevronDown, LayoutGrid, Layers, Monitor, Plus, Search } from 'lucide-react';

/*
 * A coded replica of the Snoop workbench board (public/images/inspect-components.png, 1440 × 960).
 * Every position and size is in board pixels: `u(n)` turns n board px into a length that scales
 * with the stage, so the replica lines up with the image at any width. Tabs, toggles and the tree
 * are interactive.
 */

const u = (n: number) => `calc(${n} * var(--u))`;
const at = (x: number, y: number, w?: number, h?: number): CSSProperties => ({
  position: 'absolute', left: u(x), top: u(y), ...(w !== undefined && { width: u(w) }), ...(h !== undefined && { height: u(h) }),
});
const fs = (n: number, extra: CSSProperties = {}): CSSProperties => ({ fontSize: u(n), ...extra });

type Comp = 'Badge' | 'Button' | 'Card' | 'Layout' | 'Tabs';
type ITab = 'Props' | 'Styles' | 'Issues';

const tree: { name: Comp; status: string; issues: boolean; icon: 'box' | 'grid'; y: number }[] = [
  { name: 'Badge', status: 'Clear', issues: false, icon: 'box', y: 266 },
  { name: 'Button', status: '3 issues', issues: true, icon: 'box', y: 310 },
  { name: 'Card', status: '2 issues', issues: true, icon: 'box', y: 354 },
  { name: 'Layout', status: 'Clear', issues: false, icon: 'grid', y: 432 },
  { name: 'Tabs', status: '2 issues', issues: true, icon: 'box', y: 476 },
];

const files: Record<Comp, string> = {
  Badge: 'src/components/ui/badge.tsx', Button: 'src/components/ui/button.tsx', Card: 'src/components/ui/card.tsx',
  Layout: 'src/components/ui/layout.tsx', Tabs: 'src/components/ui/tabs.tsx',
};

function Pill({ on, onClick, children, x }: { on: boolean; onClick: () => void; children: ReactNode; x: number }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className="hd2-pill" style={{ ...at(x, 112, 120, 32), ...fs(13) }}>
      <span className="hd2-pill-dot" style={{ width: u(5), height: u(5) }} />{children}
    </button>
  );
}

function CardCanvas({ box, skeleton }: { box: boolean; skeleton: boolean }) {
  return (
    <>
      <div className="hd2-mono hd2-purple" style={{ ...at(172, 259), ...fs(14) }}>Card / Default</div>
      <div className="hd2-issues-pill" style={{ ...at(572, 256, 80, 24), ...fs(12) }}>2 issues</div>
      <div className={`hd2-grey hd2-fx${box ? ' on' : ''}`} style={{ ...at(572, 280), ...fs(12) }}>margin 24</div>

      <div className={`hd2-margin hd2-fx${box ? ' on' : ''}`} style={{ ...at(149, 305, 526, 306), borderRadius: u(14) }} />
      <div className={box ? 'hd2-card hd2-card-box' : 'hd2-card'} style={{ ...at(171, 327, 482, 261), borderRadius: u(16) }}>
        <div className={`hd2-grey hd2-fx${box ? ' on' : ''}`} style={{ ...at(0, 8, 480), textAlign: 'center', ...fs(12) }}>padding 32</div>
        <div className="hd2-card-content" style={at(32, 32, 416, 196)}>
          <div className="hd2-purple flex items-center" style={{ ...at(0, 4), ...fs(12.5), gap: u(10), fontWeight: 500 }}>
            <Box style={{ width: u(15), height: u(15) }} strokeWidth={1.8} />BUILT TO COMPOSE
          </div>
          <div className="hd2-ink" style={{ ...at(0, 42), ...fs(25), fontWeight: 600, letterSpacing: '-.005em' }}>Build something great.</div>
          <div className="hd2-muted" style={{ ...at(0, 88, 416), ...fs(16.5), lineHeight: u(26) }}>A flexible surface for your content. Start with a solid foundation and make it your own.</div>
          <div className={`hd2-pink hd2-fx${box ? ' on' : ''}`} style={{ ...at(177, 136), ...fs(12) }}>gap 14</div>
          <div className="hd2-btn hd2-btn-primary" style={{ ...at(0, 156, 188, 40), ...fs(14.5), borderRadius: u(8) }}>Get started</div>
          <div className={`hd2-gap hd2-fx${box ? ' on' : ''}`} style={at(188, 156, 14, 40)} />
          <div className="hd2-btn hd2-btn-ghost" style={{ ...at(202, 156, 188, 40), ...fs(14.5), borderRadius: u(8) }}>Documentation</div>
        </div>
      </div>

      <div className="hd2-issue" style={{ ...at(60, 624, 704, 64), borderRadius: u(10) }}>
        <div className="hd2-red" style={{ ...at(16, 13), ...fs(14.5), fontWeight: 500 }}>01&nbsp;&nbsp;Hardcoded spacing on .card footer</div>
        <div className="hd2-muted" style={{ ...at(16, 37), ...fs(13) }}>14 px → --space-4 (16 px) · card.module.css:16 · Affects 6 places</div>
      </div>

      {(
        <div className={`hd2-skel hd2-fx${skeleton ? ' on' : ''}`} style={{ ...at(24, 712, 776, 120), borderRadius: u(12) }}>
          <div className="hd2-ink" style={{ ...at(16, 26), ...fs(19), fontWeight: 500 }}>Skeleton</div>
          <div className="hd2-muted" style={{ ...at(16, 60, 220), ...fs(12.5), lineHeight: u(18) }}>Structure without styling.<br />.card · 4 child elements</div>
          <div className="hd2-skel-list" style={{ ...at(244, 16, 516, 88), borderRadius: u(8), padding: u(6), gap: u(4) }}>
            {[['header · label', false], ['h3 · title  +  p · description', false], ['footer · 2 buttons · gap 14', true]].map(([t, warn]) => (
              <div key={t as string} className={warn ? 'hd2-skel-row hd2-red' : 'hd2-skel-row hd2-muted'} style={{ ...fs(12.5), height: u(21), paddingLeft: u(10) }}>{t}</div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function SimpleCanvas({ comp }: { comp: Comp }) {
  const clear = !tree.find((t) => t.name === comp)?.issues;
  return (
    <>
      <div className="hd2-mono hd2-purple" style={{ ...at(172, 266), ...fs(14) }}>{comp} / Default</div>
      <div className="hd2-card hd2-card-box grid place-items-center" style={{ ...at(171, 327, 482, 200), borderRadius: u(16) }}>
        {comp === 'Button' && <div className="hd2-btn hd2-btn-primary" style={{ position: 'static', width: u(188), height: u(40), ...fs(14.5), borderRadius: u(8) }}>Get started</div>}
        {comp === 'Badge' && <div className="hd2-pill-static" style={{ ...fs(13), padding: `${u(4)} ${u(12)}` }}>Synced</div>}
        {comp === 'Layout' && <div className="grid grid-cols-3" style={{ gap: u(10), width: u(300) }}>{[0, 1, 2].map((i) => <div key={i} className="hd2-skel-row" style={{ height: u(60), borderRadius: u(8) }} />)}</div>}
        {comp === 'Tabs' && <div className="hd2-seg-light flex" style={{ ...fs(13), borderRadius: u(10), padding: u(4) }}>{['Inspect', 'Components', 'Export'].map((t, i) => <span key={t} className={i === 0 ? 'hd2-seg-on' : ''} style={{ padding: `${u(8)} ${u(22)}`, borderRadius: u(7) }}>{t}</span>)}</div>}
      </div>
      <div className={clear ? 'hd2-ok' : 'hd2-issue'} style={{ ...at(60, 560, 704, 52), borderRadius: u(10) }}>
        <div className={clear ? 'hd2-green' : 'hd2-red'} style={{ ...at(16, 16), ...fs(14), fontWeight: 500 }}>{clear ? 'No issues in this component' : `Issues found in ${comp} · open the Issues tab`}</div>
      </div>
    </>
  );
}

function SourceView() {
  const lines: [number, string][] = [[10, '.card {'], [11, '  display: flex;'], [12, '  padding: var(--space-8);'], [13, '  flex-direction: column;'], [14, '  border-radius: 16px;'], [15, '}'], [16, '.card footer { gap: 14px; }']];
  return (
    <div className="hd2-code" style={{ ...at(24, 24, 776, 300), borderRadius: u(12) }}>
      <div className="hd2-mono hd2-ink" style={{ ...fs(14), padding: `${u(14)} ${u(16)}`, borderBottom: '1px solid #e4dff2' }}>src/components/ui/card.module.css</div>
      {lines.map(([n, l]) => (
        <div key={n} className={`hd2-mono flex ${n === 14 || n === 16 ? 'hd2-code-warn' : ''}`} style={{ ...fs(14), height: u(30), alignItems: 'center' }}>
          <span className="hd2-grey" style={{ width: u(48), paddingLeft: u(16), ...fs(12) }}>{n}</span>{l}
        </div>
      ))}
    </div>
  );
}

function StyleCard({ y, h, title, value, lines, active, onClick }: { y: number; h: number; title: string; value: string; lines: [string, string][]; active?: boolean; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className={active ? 'hd2-scard hd2-scard-on' : 'hd2-scard'} style={{ ...at(24, y, 336, h), borderRadius: u(12) }}>
      <span className="hd2-white" style={{ ...at(12, 15), ...fs(14), fontWeight: 500 }}>{title}</span>
      <span className="hd2-mono hd2-white" style={{ ...at(282, 15), ...fs(14), width: u(42), textAlign: 'right' }}>{value}</span>
      {lines.map(([cls, t], i) => (
        <span key={t} className={cls} style={{ ...at(12, 43 + i * (cls.includes('mono') ? 25 : 25) + (i > 1 ? 1 : 0)), ...fs(cls.includes('mono') ? 14 : 12) }}>{t}</span>
      ))}
    </button>
  );
}

function useWorkbenchState() {
  const [comp, setComp] = useState<Comp>('Card');
  const [tab, setTab] = useState<'Preview' | 'Source'>('Preview');
  const [box, setBox] = useState(true);
  const [skeleton, setSkeleton] = useState(true);
  const [itab, setITab] = useState<ITab>('Styles');
  const [picked, setPicked] = useState<'gap' | 'padding' | 'radius'>('gap');
  return { comp, setComp, tab, setTab, box, setBox, skeleton, setSkeleton, itab, setITab, picked, setPicked };
}
type WorkbenchState = ReturnType<typeof useWorkbenchState>;

function Workbench({ st, children, onUser }: { st: WorkbenchState; children?: ReactNode; onUser?: () => void }) {
  const { comp, setComp, tab, setTab, box, setBox, skeleton, setSkeleton, itab, setITab, picked, setPicked } = st;
  const isCard = comp === 'Card';
  return (
      <div className="hero-stage hd2" style={{ aspectRatio: '3 / 2' }} onPointerDown={onUser}>
        {/* Top bar */}
        <div className="hd2-top" style={at(0, 0, 1440, 72)}>
          <span className="hd2-brand" style={{ ...at(24, 20), ...fs(25) }}>Snoop <span className="text-[#ff49b4]">UI</span></span>
          <span className="hd2-vrule" style={at(152, 22, 1, 28)} />
          <span className="hd2-white" style={{ ...at(177, 26), ...fs(14.5), fontWeight: 500 }}>Snoop demo</span>
          <span className="hd2-soft" style={{ ...at(286, 25), ...fs(16) }}>/</span>
          <span className="hd2-mono hd2-soft" style={{ ...at(318, 26), ...fs(14.5) }}>/ui</span>
          <span className="hd2-lav" style={{ ...at(967, 28), ...fs(12) }}>MVP · PREVIEW ONLY</span>
          <span className="hd2-white" style={{ ...at(1109, 26), ...fs(14.5), fontWeight: 500 }}>128 components · 7 issues</span>
          <span className="hd2-open" style={{ ...at(1304, 16, 112, 40), ...fs(14.5), borderRadius: u(10) }}>Open app</span>
        </div>

        {/* Explorer */}
        <aside className="hd2-panel" style={at(0, 72, 232, 856)}>
          <span className="hd2-white" style={{ ...at(16, 20), ...fs(14), fontWeight: 500 }}>Explorer</span>
          <Plus className="hd2-soft" style={{ ...at(199, 20, 16, 16) }} strokeWidth={1.5} />
          <div className="hd2-search" style={{ ...at(16, 64, 200, 40), borderRadius: u(8) }}>
            <Search style={{ ...at(14, 13, 13, 13) }} strokeWidth={1.8} />
            <span style={{ ...at(37, 12), ...fs(12) }}>Find component...&nbsp;&nbsp;⌘ K</span>
          </div>
          <span className="hd2-soft" style={{ ...at(16, 130), ...fs(12.5) }}>COMPONENTS</span>
          <ChevronDown className="hd2-soft" style={at(17, 165, 12, 12)} />
          <Layers className="hd2-white" style={at(38, 162, 18, 18)} strokeWidth={1.6} />
          <span className="hd2-white" style={{ ...at(64, 161), ...fs(14.5), fontWeight: 500 }}>App</span>
          <span className="hd2-sel" style={{ ...at(16, (tree.find((t) => t.name === comp)?.y ?? 354) - 72, 200, 40), borderRadius: u(8) }} />
          {tree.map((t) => {
            const on = t.name === comp;
            const Icon = t.icon === 'grid' ? LayoutGrid : Box;
            return (
              <button key={t.name} type="button" aria-pressed={on} onClick={() => { setComp(t.name); setTab('Preview'); }} className="hd2-row" style={{ ...at(16, t.y - 72, 200, 40), borderRadius: u(8) }}>
                <Icon style={at(13, 12, 16, 16)} strokeWidth={1.6} />
                <span style={{ ...at(42, 10), ...fs(14.5) }}>{t.name}</span>
                <span className="hd2-status" style={{ ...at(t.issues ? 123 : 140, 12), ...fs(12), gap: u(10) }}>
                  <i className={t.issues ? 'hd2-dot-pink' : 'hd2-dot-white'} style={{ width: u(5), height: u(5) }} />{t.status}
                </span>
              </button>
            );
          })}
          {isCard && <span key="default" className="hd2-lav hd2-pop flex items-center" style={{ ...at(64, 333), ...fs(12.5), gap: u(10) }}><i className="hd2-dot-lav" style={{ width: u(4), height: u(4) }} />Default</span>}
          <span className="hd2-soft" style={{ ...at(16, 470), ...fs(12.5) }}>FOUNDATIONS</span>
          <div className="hd2-fcard" style={{ ...at(16, 494, 200, 98), borderRadius: u(12) }}>
            <span className="hd2-mono hd2-white" style={{ ...at(12, 14), ...fs(14) }}>--space-4</span>
            <span className="hd2-soft" style={{ ...at(12, 44), ...fs(12) }}>Used 41× · 16 px</span>
            <span className="hd2-white" style={{ ...at(12, 69), ...fs(12) }}>12 hardcoded near-matches</span>
          </div>
          <span className="hd2-soft" style={{ ...at(16, 607), ...fs(12) }}>Colors</span>
          <span className="hd2-soft" style={{ ...at(147, 607), ...fs(12) }}>Typography</span>
          <div className="hd2-fcard" style={{ ...at(16, 744, 200, 96), borderRadius: u(12) }}>
            <span className="hd2-soft" style={{ ...at(12, 13), ...fs(12) }}>COMPONENT USAGE</span>
            <span className="hd2-white" style={{ ...at(12, 39), ...fs(14), fontWeight: 500 }}>Used in 6 places</span>
            <span className="hd2-lav flex items-center" style={{ ...at(12, 66), ...fs(12), gap: u(4) }}>View usage map <ArrowRight style={{ width: u(11), height: u(11) }} /></span>
          </div>
        </aside>

        {/* Workspace */}
        <main className="hd2-work" style={at(232, 72, 823, 856)}>
          <span className="hd2-ink" style={{ ...at(24, 22), ...fs(24), fontWeight: 500 }}>{comp}</span>
          <span className="hd2-comp-pill" style={{ ...at(comp.length * 13 + 44, 25, 106, 24), ...fs(14), borderRadius: u(12) }}>Component</span>
          <span className="hd2-mono hd2-muted" style={{ ...at(24, 64), ...fs(14) }}>{files[comp]}</span><span className="hd2-mono hd2-muted" style={{ ...at(260, 64), ...fs(14) }}>·</span><span className="hd2-mono hd2-muted" style={{ ...at(284, 64), ...fs(14) }}>Used in 6 places</span>
          <span className="hd2-btn hd2-btn-primary" style={{ ...at(632, 32, 168, 40), ...fs(14.5), borderRadius: u(10) }}>Open in editor</span>
          {(['Preview', 'Source'] as const).map((t, i) => (
            <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)} className="hd2-tab" style={{ ...at(i ? 112 : 24, 116, i ? 60 : 64, 36), ...fs(14.5) }}>{t}</button>
          ))}
          <span className="hd2-tabbar" style={at(tab === 'Preview' ? 24 : 112, 150, tab === 'Preview' ? 64 : 60, 2)} />
          <Pill x={380} on={box} onClick={() => setBox((b) => !b)}>Box model</Pill>
          <Pill x={516} on={skeleton} onClick={() => setSkeleton((s) => !s)}>Skeleton</Pill>
          <Monitor className="hd2-muted" style={at(645, 194 - 72, 14, 14)} strokeWidth={1.6} />
          <span className="hd2-muted" style={{ ...at(668, 120), ...fs(12.5) }}>Desktop</span>
          <span className="hd2-muted" style={{ ...at(768, 120), ...fs(12.5) }}>100%</span>
          <div className="hd2-hrule" style={at(0, 152, 823, 1)} />
          <div className="hd2-canvas" style={at(0, 153, 823, 703)}>
            <div className="relative h-full w-full" style={{ marginTop: u(-153) }}>
              <div key={comp + tab} className="hd2-enter">{tab === 'Source' ? <div style={{ position: 'absolute', inset: 0, top: u(153) }}><SourceView /></div> : isCard ? <CardCanvas box={box} skeleton={skeleton} /> : <SimpleCanvas comp={comp} />}</div>
            </div>
          </div>
        </main>

        {/* Inspector */}
        <aside className="hd2-panel hd2-inspector" style={at(1056, 72, 384, 856)}>
          <span className="hd2-white" style={{ ...at(24, 26), ...fs(19), fontWeight: 500 }}>Inspector</span>
          <span className="hd2-soft" style={{ ...at(24, 56), ...fs(14) }}>.{comp.toLowerCase()} · CSS module · Used in 6 places</span>
          <div className="hd2-seg" style={{ ...at(24, 92, 336, 40), borderRadius: u(8) }}>
            <span className="hd2-seg-pill" style={{ ...at([4, 96, 192][['Props', 'Styles', 'Issues'].indexOf(itab)], 4, [88, 92, 140][['Props', 'Styles', 'Issues'].indexOf(itab)], 32), borderRadius: u(6) }} />
            {(['Props', 'Styles', 'Issues'] as ITab[]).map((t, i) => (
              <button key={t} type="button" aria-pressed={itab === t} onClick={() => setITab(t)} className="hd2-seg-btn" style={{ ...at([4, 96, 192][i], 4, [88, 92, 140][i], 32), ...fs(14.5), borderRadius: u(6) }}>
                {t === 'Issues' ? 'Issues · 2' : t}
              </button>
            ))}
          </div>
          <div key={comp + itab} className="hd2-stagger">
          {itab === 'Styles' && (
            <>
              <StyleCard y={148} h={150} title="Padding" value="32 px" active={picked === 'padding'} onClick={() => setPicked('padding')}
                lines={[['hd2-lav', 'Token · --space-8'], ['hd2-soft', 'from .card in'], ['hd2-mono hd2-white', 'card.module.css:12'], ['hd2-soft', 'affects 6 places']]} />
              <StyleCard y={310} h={176} title="01 · Gap" value="14 px" active={picked === 'gap'} onClick={() => setPicked('gap')}
                lines={[['hd2-white', 'Hardcoded · expected --space-4 (16 px)'], ['hd2-soft', 'from .card footer in'], ['hd2-mono hd2-white', 'card.module.css:16'], ['hd2-soft', 'affects 6 places'], ['hd2-white', 'Near-match: 2 px away from the spacing token.']]} />
              <StyleCard y={498} h={150} title="02 · Radius" value="16 px" active={picked === 'radius'} onClick={() => setPicked('radius')}
                lines={[['hd2-lav', 'Hardcoded · matches --radius-lg'], ['hd2-soft', 'from .card in'], ['hd2-mono hd2-white', 'card.module.css:14'], ['hd2-soft', 'affects 6 places']]} />
            </>
          )}
          {itab === 'Props' && (
            <div style={at(24, 148, 336)}>
              {[['title', 'string', 'Build something great.'], ['description', 'string', 'A flexible surface…'], ['variant', "'default' | 'outlined'", 'default'], ['showFooter', 'boolean', 'true']].map(([n, t, v], i) => (
                <div key={n} className="hd2-fcard" style={{ position: 'relative', height: u(64), marginBottom: u(10), borderRadius: u(10) }}>
                  <span className="hd2-mono hd2-white" style={{ ...at(12, 12), ...fs(14) }}>{n}</span>
                  <span className="hd2-soft" style={{ ...at(12, 38), ...fs(12) }}>{t}</span>
                  <span className="hd2-lav" style={{ ...at(150, 38), ...fs(12), width: u(174), textAlign: 'right', whiteSpace: 'nowrap', overflow: 'hidden' }} data-i={i}>{v}</span>
                </div>
              ))}
            </div>
          )}
          {itab === 'Issues' && (
            <div style={at(24, 148, 336)}>
              {[['01 · token/near-match', 'gap: 14px is close to --space-4 (16px).', 'card.module.css:16'], ['02 · token/hardcoded-match', 'border-radius: 16px matches --radius-lg.', 'card.module.css:14']].map(([t, m, l]) => (
                <div key={t} className="hd2-fcard" style={{ position: 'relative', height: u(96), marginBottom: u(12), borderRadius: u(12) }}>
                  <span className="hd2-white" style={{ ...at(12, 14), ...fs(14), fontWeight: 500 }}>{t}</span>
                  <span className="hd2-soft" style={{ ...at(12, 42), ...fs(12) }}>{m}</span>
                  <span className="hd2-mono hd2-lav" style={{ ...at(12, 66), ...fs(12.5) }}>{l}</span>
                </div>
              ))}
            </div>
          )}
          </div>
          <span className="hd2-btn hd2-btn-primary" style={{ ...at(24, 664, 336, 40), ...fs(14.5), borderRadius: u(10) }}>Preview token fix</span>
          <span className="hd2-soft" style={{ ...at(24, 722), ...fs(12) }}>MVP · Changes stay in this preview.</span>
          <span className="hd2-lav" style={{ ...at(24, 744), ...fs(12) }}>Apply to source is planned for v1.</span>
          <span className="hd2-soft" style={{ ...at(24, 766), ...fs(12) }}>Figma inspection · Later</span>
        </aside>

        {/* Status bar */}
        <div className="hd2-status-bar" style={at(0, 928, 1440, 32)}>
          <span className="flex items-center" style={{ ...at(24, 8), ...fs(12), gap: u(10) }}><i className="hd2-dot-white" style={{ width: u(5), height: u(5) }} />Connected to localhost:3000</span>
          <span style={{ ...at(230, 8), ...fs(12) }}>React · TypeScript</span>
          <span style={{ ...at(1206, 8), ...fs(12) }}>Synced just now</span>
          <span style={{ ...at(1325, 8), ...fs(12) }}>Snoop UI&nbsp;&nbsp;v0.1.0</span>
        </div>
        {children}
      </div>
  );
}

/*
 * The replica sits inline and is interactive in place. While it is on screen and untouched,
 * a cursor tours it: picks components, toggles Box model and Skeleton, and switches tabs.
 * The first pointer press from the visitor ends the tour. Reduced motion skips it.
 */
export function HeroDemo() {
  const st = useWorkbenchState();
  const ref = useRef<HTMLDivElement>(null);
  const [auto, setAuto] = useState(true);
  const [cur, setCur] = useState({ x: 1180, y: 840, click: 0, show: false });

  useEffect(() => {
    if (!auto || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    if (!el) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.5 });
    io.observe(el);
    const steps: [number, number, () => void][] = [
      [100, 330, () => { st.setComp('Button'); st.setTab('Preview'); }],
      [100, 374, () => st.setComp('Card')],
      [672, 200, () => st.setBox(false)],
      [672, 200, () => st.setBox(true)],
      [808, 200, () => st.setSkeleton(false)],
      [808, 200, () => st.setSkeleton(true)],
      [1342, 184, () => st.setITab('Issues')],
      [1222, 184, () => st.setITab('Styles')],
      [374, 200, () => st.setTab('Source')],
      [288, 200, () => st.setTab('Preview')],
    ];
    let i = 0;
    let move: ReturnType<typeof setTimeout>;
    let act: ReturnType<typeof setTimeout>;
    const tick = () => {
      if (visible) {
        const [x, y, run] = steps[i % steps.length];
        setCur((c) => ({ ...c, x, y, show: true }));
        act = setTimeout(() => { setCur((c) => ({ ...c, click: c.click + 1 })); run(); }, 800);
        i++;
      }
      move = setTimeout(tick, 2000);
    };
    move = setTimeout(tick, 900);
    return () => { io.disconnect(); clearTimeout(move); clearTimeout(act); };
    // The setters from useState are stable, so the tour only depends on `auto`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto]);

  const takeOver = () => { if (auto) { setAuto(false); setCur((c) => ({ ...c, show: false })); } };

  return (
    <figure className="mt-12" ref={ref}>
      <div className="hd2-scroll">
        <Workbench st={st} onUser={takeOver}>
          <span className={`hd2-cursor${cur.show ? ' on' : ''}`} style={{ transform: `translate(${u(cur.x)}, ${u(cur.y)})` }} aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M5 3l14 7.5-6.2 1.6L10 18.5z" fill="#fff" stroke="#111129" strokeWidth="1.4" strokeLinejoin="round" /></svg>
            {cur.click > 0 && <span key={cur.click} className="hd2-ripple" />}
          </span>
        </Workbench>
      </div>
      <figcaption className="caption">An interactive replica of the workbench. It plays on its own until you click: then pick a component, switch tabs, or toggle Box model and Skeleton.</figcaption>
    </figure>
  );
}