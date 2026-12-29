'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Box, ChevronDown, Copy, Layers, Monitor, MousePointer2, Play, Plus, RotateCcw, Search, X } from 'lucide-react';

/*
 * "Try it now", modelled on usegui.com: the live page shrinks into the Snoop workbench.
 * The real page becomes the App preview. Clicking an element in it selects that element and
 * the Inspector shows its real size, computed styles, box model and token findings, read from
 * the browser. An example plays first; any input from the visitor stops it.
 */

const EASE_WINDOW = 'cubic-bezier(.32,.72,0,1)';
const EASE_OUT = 'cubic-bezier(.23,1,.32,1)';
const SPACE: [string, number][] = [['--s-1', 4], ['--s-2', 8], ['--s-3', 16], ['--s-4', 24], ['--s-5', 48], ['--s-6', 96]];
const TYPE: [string, number][] = [['--t-small', 14], ['--t-body', 18], ['--t-section', 24], ['--t-title', 40]];

type Geo = { x: number; y: number; s: number; h: number };
type Pick = {
  el: Element; name: string; tag: string; classes: string; w: number; h: number; text: string;
  styles: [string, string][]; box: { m: number[]; p: number[] }; findings: { tone: 'ok' | 'warn'; text: string }[];
  attrs: [string, string][]; same: number; file: string; html: string;
};

const names: Record<string, string> = { h1: 'Heading', h2: 'Heading', h3: 'Heading', p: 'Paragraph', a: 'Link', button: 'Button', img: 'Image', li: 'List item', ol: 'List', ul: 'List', section: 'Section', header: 'Header', footer: 'Footer', figure: 'Figure', pre: 'Code block', code: 'Code', span: 'Text', dt: 'Term', dd: 'Description' };
const px = (v: string) => Math.round(parseFloat(v) || 0);

function tokenFindings(cs: CSSStyleDeclaration) {
  const out: Pick['findings'] = [];
  const check = (prop: string, value: number, scale: [string, number][]) => {
    if (!value) return;
    const exact = scale.find(([, v]) => v === value);
    if (exact) { out.push({ tone: 'ok', text: `${prop} ${value}px matches ${exact[0]}` }); return; }
    const near = scale.find(([, v]) => Math.abs(v - value) <= 2);
    if (near) out.push({ tone: 'warn', text: `${prop} ${value}px is close to ${near[0]} (${near[1]}px)` });
  };
  check('font-size', px(cs.fontSize), TYPE);
  check('padding-top', px(cs.paddingTop), SPACE);
  check('padding-left', px(cs.paddingLeft), SPACE);
  check('margin-top', px(cs.marginTop), SPACE);
  check('gap', px(cs.rowGap), SPACE);
  return out.slice(0, 4);
}

function describe(el: Element, s: number): Pick {
  const cs = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  const tag = el.tagName.toLowerCase();
  const cls = typeof (el as HTMLElement).className === 'string' ? (el as HTMLElement).className.split(/\s+/).filter((c) => c && !c.includes('[')).slice(0, 2).map((c) => `.${c}`).join('') : '';
  const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
  return {
    el, tag, classes: cls,
    name: names[tag] ?? 'Element',
    w: Math.round(r.width / s), h: Math.round(r.height / s),
    text: text.length > 42 ? `${text.slice(0, 41)}…` : text,
    styles: [
      ['display', cs.display],
      ['font-size', cs.fontSize],
      ['font-weight', cs.fontWeight],
      ['line-height', cs.lineHeight === 'normal' ? 'normal' : `${px(cs.lineHeight)}px`],
      ['color', cs.color],
      ['padding', `${px(cs.paddingTop)} ${px(cs.paddingRight)} ${px(cs.paddingBottom)} ${px(cs.paddingLeft)}`],
      ['margin', `${px(cs.marginTop)} ${px(cs.marginRight)} ${px(cs.marginBottom)} ${px(cs.marginLeft)}`],
      ['border-radius', cs.borderRadius],
    ],
    box: {
      m: [cs.marginTop, cs.marginRight, cs.marginBottom, cs.marginLeft].map(px),
      p: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(px),
    },
    findings: tokenFindings(cs),
    attrs: Array.from(el.attributes).filter((a) => !/^(class|style|data-|aria-hidden)/.test(a.name)).map((a) => [a.name, a.value.length > 48 ? a.value.slice(0, 47) + '…' : a.value] as [string, string]).slice(0, 8),
    same: sameCount(el),
    file: sourceFile(el),
    html: el.outerHTML.length > 2400 ? el.outerHTML.slice(0, 2400) + '\n…' : el.outerHTML,
  };
}

/* Where this element is defined in the site's source, from what contains it. */
function sourceFile(el: Element) {
  if (el.closest('header')) return 'src/components/chrome.tsx';
  if (el.closest('footer')) return 'src/components/chrome.tsx';
  if (el.closest('.woof')) return 'src/components/woof-dog.tsx';
  if (el.closest('.scene')) return 'src/components/step-scenes.tsx';
  if (el.closest('.hd2')) return 'src/components/hero-demo.tsx';
  return 'src/app/page.tsx';
}

/* Elements on the page with the same tag and classes: a stand-in for "used in N places". */
function sameCount(el: Element) {
  const cls = (el.getAttribute('class') ?? '').trim();
  const page = el.closest('[data-page]');
  if (!page) return 1;
  return Array.from(page.getElementsByTagName(el.tagName)).filter((x) => (x.getAttribute('class') ?? '').trim() === cls).length || 1;
}

function pickTarget(t: EventTarget | null, page: HTMLElement): Element | null {
  if (!(t instanceof Element)) return null;
  const el = (t.closest('svg') ?? t) as Element;
  if (!page.contains(el) || el === page || el.tagName === 'MAIN') return null;
  return el;
}

function rgbToHex(c: string) {
  const m = c.match(/\d+(\.\d+)?/g);
  if (!m || m.length < 3) return c;
  return `#${m.slice(0, 3).map((n) => Math.round(+n).toString(16).padStart(2, '0')).join('')}`;
}

export function TryDemoButton() {
  return (
    <button type="button" className="btn" onClick={(e) => window.dispatchEvent(new CustomEvent('snoop:try', { detail: e.currentTarget }))}>
      <Play size={14} fill="currentColor" strokeWidth={0} /> Try it now
    </button>
  );
}

export function TryDemo({ version }: { version?: string | null }) {
  const [state, setState] = useState<'closed' | 'opening' | 'open' | 'closing'>('closed');
  const [pick, setPick] = useState<Pick | null>(null);
  const [boxModel, setBoxModel] = useState(false);
  const [skeleton, setSkeleton] = useState(false);
  const [editorNote, setEditorNote] = useState<{ top: number; right: number } | null>(null);
  const [tab, setTab] = useState<'Preview' | 'Source'>('Preview');
  const [itab, setITab] = useState<'Props' | 'Styles' | 'Issues'>('Styles');
  const [query, setQuery] = useState('');
  const [scale, setScale] = useState(100);
  const [stats, setStats] = useState({ elements: 0, near: 0, token: '--s-3', tokenPx: 16, tokenUses: 0 });
  const [hint, setHint] = useState('An example plays first.');
  const [items, setItems] = useState<{ label: string; el: Element; issues: number }[]>([]);

  const rootRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef<HTMLDivElement>(null);
  const selRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const boxBtnRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const geo = useRef<Geo>({ x: 0, y: 0, s: 1, h: 0 });
  const scrollY = useRef(0);
  const opener = useRef<HTMLElement | null>(null);
  const run = useRef(0);
  const hoverEl = useRef<Element | null>(null);
  const pickRef = useRef<Pick | null>(null);
  const boxRefState = useRef(false);
  pickRef.current = pick;
  boxRefState.current = boxModel;

  const page = () => document.querySelector<HTMLElement>('[data-page]');
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const measure = useCallback(() => {
    const slot = slotRef.current!.getBoundingClientRect();
    const s = slot.width / window.innerWidth;
    geo.current = { x: slot.left, y: slot.top, s, h: slot.height / s };
    setScale(Math.round(s * 100));
  }, []);
  const tf = () => `translate(${geo.current.x}px, ${geo.current.y}px) scale(${geo.current.s})`;

  /* Overlays follow the page every frame while open. */
  useEffect(() => {
    if (state === 'closed') return;
    let raf = 0;
    const place = (node: HTMLDivElement | null, el: Element | null) => {
      if (!node) return;
      if (!el || !el.isConnected) { node.style.opacity = '0'; return; }
      const r = el.getBoundingClientRect();
      node.style.opacity = '1';
      node.style.transform = `translate(${r.left}px, ${r.top}px)`;
      node.style.width = `${r.width}px`;
      node.style.height = `${r.height}px`;
    };
    const tick = () => {
      const sel = pickRef.current?.el ?? null;
      place(hoverRef.current, hoverEl.current !== sel ? hoverEl.current : null);
      place(selRef.current, sel);
      const b = boxRef.current;
      if (b) {
        if (sel && boxRefState.current && pickRef.current) {
          const r = sel.getBoundingClientRect();
          const s = geo.current.s;
          const { m, p } = pickRef.current.box;
          b.style.opacity = '1';
          b.style.transform = `translate(${r.left - m[3] * s}px, ${r.top - m[0] * s}px)`;
          b.style.width = `${r.width + (m[1] + m[3]) * s}px`;
          b.style.height = `${r.height + (m[0] + m[2]) * s}px`;
          b.style.borderWidth = `${m[0] * s}px ${m[1] * s}px ${m[2] * s}px ${m[3] * s}px`;
          const inner = b.firstElementChild as HTMLElement;
          inner.style.borderWidth = `${p[0] * s}px ${p[1] * s}px ${p[2] * s}px ${p[3] * s}px`;
        } else b.style.opacity = '0';
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state]);

  const select = useCallback((el: Element | null) => {
    if (!el) return;
    setPick(describe(el, geo.current.s));
  }, []);

  const stopExample = useCallback(() => {
    run.current++;
    const c = cursorRef.current;
    if (c) { c.getAnimations().forEach((a) => a.cancel()); c.style.opacity = '0'; }
    setHint('Click anything in the page to inspect it.');
  }, []);

  /* The example: select the headline, then turn on Box model. */
  const playExample = useCallback(async () => {
    const id = ++run.current;
    const p = page();
    const c = cursorRef.current;
    if (!p || !c || reduce()) { setHint('Click anything in the page to inspect it.'); return; }
    const wait = (ms: number) => new Promise<void>((res, rej) => setTimeout(() => (id === run.current ? res() : rej(new Error('stop'))), ms));
    let at = { x: window.innerWidth * 0.6, y: window.innerHeight * 0.85 };
    const move = async (x: number, y: number, ms = 700) => {
      const a = c.animate([{ transform: `translate(${at.x}px, ${at.y}px)` }, { transform: `translate(${x}px, ${y}px)` }], { duration: ms, easing: EASE_OUT, fill: 'forwards' });
      at = { x, y };
      await a.finished.catch(() => {});
      if (id !== run.current) throw new Error('stop');
    };
    const click = async () => {
      const r = c.querySelector('.td-ripple');
      r?.animate([{ opacity: 0.7, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(2)' }], { duration: 450, easing: 'ease-out' });
      c.firstElementChild?.animate([{ transform: 'scale(1)' }, { transform: 'scale(.86)' }, { transform: 'scale(1)' }], { duration: 220 });
      await wait(160);
    };
    try {
      c.style.transform = `translate(${at.x}px, ${at.y}px)`;
      c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: 'forwards' });
      await wait(300);
      const target = p.querySelector('h1 span') ?? p.querySelector('h1');
      if (!target) return;
      if (p.scrollTop > 0) { p.scrollTo({ top: 0, behavior: 'smooth' }); await wait(650); }
      const r = target.getBoundingClientRect();
      setHint('Selecting the headline…');
      await move(r.left + r.width * 0.55, r.top + r.height * 0.6);
      hoverEl.current = target;
      await wait(250);
      await click();
      select(target);
      hoverEl.current = null;
      await wait(1300);
      const b = boxBtnRef.current?.getBoundingClientRect();
      if (b) {
        setHint('Turning on Box model…');
        await move(b.left + b.width * 0.5, b.top + b.height * 0.55);
        await wait(200);
        await click();
        setBoxModel(true);
      }
      await wait(1200);
      c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' });
      setHint('Your turn: click anything in the page to inspect it.');
    } catch { /* stopped by the visitor */ }
  }, [select]);

  const open = useCallback((from: HTMLElement | null) => {
    const p = page();
    const root = rootRef.current;
    if (!p || !root || state !== 'closed') return;
    opener.current = from;
    scrollY.current = window.scrollY;
    const list: { label: string; el: Element; issues: number }[] = [];
    const add = (label: string, el: Element | null) => { if (el) list.push({ label, el, issues: 0 }); };
    add('Header', p.querySelector('header'));
    add('Headline', p.querySelector('h1'));
    add('Hero demo', p.querySelector('.hd2'));
    p.querySelectorAll('main section h2').forEach((h) => add((h.textContent ?? '').trim(), h.closest('section')));
    add('Footer', p.querySelector('footer'));
    /* Real numbers for the chrome: scan the page once for near-token values and token use. */
    const all = Array.from(p.querySelectorAll('*')).slice(0, 2500);
    const uses = new Map<string, number>();
    let near = 0;
    for (const el of all) {
      const fs = tokenFindings(getComputedStyle(el));
      const warn = fs.filter((x) => x.tone === 'warn').length;
      near += warn;
      if (warn) list.forEach((it) => { if (it.el.contains(el)) it.issues += warn; });
      fs.forEach((x) => { const m = x.text.match(/matches (--[\w-]+)/); if (m) uses.set(m[1], (uses.get(m[1]) ?? 0) + 1); });
    }
    const top = [...uses.entries()].filter(([k]) => k.startsWith('--s-')).sort((a, b) => b[1] - a[1])[0] ?? ['--s-3', 0];
    setStats({ elements: all.length, near, token: top[0], tokenPx: SPACE.find(([k]) => k === top[0])?.[1] ?? 16, tokenUses: top[1] });
    setItems(list);
    setPick(null); setBoxModel(false); setSkeleton(false); setEditorNote(null); setTab('Preview'); setITab('Styles'); setQuery(''); setHint('An example plays first.');
    root.hidden = false;
    document.documentElement.classList.add('try-open');
    p.style.height = '';
    p.scrollTop = scrollY.current;
    measure();
    p.style.height = `${geo.current.h}px`;
    p.scrollTop = scrollY.current;
    setState('opening');
    closeRef.current?.focus({ preventScroll: true });
    const fast = reduce();
    const anims = fast
      ? [p.animate([{ opacity: 0, transform: tf() }, { opacity: 1, transform: tf() }], { duration: 200, fill: 'both' })]
      : [p.animate([{ transform: 'none', borderRadius: '0px' }, { transform: tf(), borderRadius: `${12 / geo.current.s}px` }], { duration: 760, easing: EASE_WINDOW, fill: 'both' })];
    root.querySelectorAll<HTMLElement>('[data-in]').forEach((n, i) => {
      const from = n.dataset.in === 'left' ? 'translateX(-24px)' : n.dataset.in === 'right' ? 'translateX(24px)' : n.dataset.in === 'top' ? 'translateY(-10px)' : 'none';
      anims.push(n.animate([{ opacity: 0, transform: fast ? 'none' : from }, { opacity: 1, transform: 'none' }], { duration: fast ? 200 : 520, delay: fast ? 0 : 160 + i * 60, easing: EASE_WINDOW, fill: 'both' }));
    });
    Promise.all(anims.map((a) => a.finished)).then(() => { setState('open'); playExample(); }).catch(() => {});
  }, [measure, playExample, state]);

  const close = useCallback(() => {
    const p = page();
    const root = rootRef.current;
    if (!p || !root || (state !== 'open' && state !== 'opening')) return;
    stopExample();
    setState('closing');
    const fast = reduce();
    const anims = [
      ...Array.from(root.querySelectorAll<HTMLElement>('[data-in]')).map((n) => n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fast ? 150 : 260, easing: EASE_OUT, fill: 'both' })),
    ];
    p.getAnimations().forEach((a) => a.cancel());
    const back = fast
      ? p.animate([{ opacity: 1, transform: tf() }, { opacity: 0, transform: tf() }], { duration: 150, fill: 'both' })
      : p.animate([{ transform: tf(), borderRadius: `${12 / geo.current.s}px` }, { transform: 'none', borderRadius: '0px' }], { duration: 560, easing: EASE_WINDOW, fill: 'both' });
    anims.push(back);
    Promise.all(anims.map((a) => a.finished)).then(() => {
      const y = p.scrollTop;
      p.getAnimations().forEach((a) => a.cancel());
      root.querySelectorAll<HTMLElement>('[data-in]').forEach((n) => n.getAnimations().forEach((a) => a.cancel()));
      p.style.height = '';
      document.documentElement.classList.remove('try-open');
      window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
      root.hidden = true;
      setState('closed'); setPick(null); setBoxModel(false);
      if (fast) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
      opener.current?.focus({ preventScroll: true });
    }).catch(() => {});
  }, [state, stopExample]);

  /* Page-level tools: skeleton strips styling, grid draws an 8px grid. */
  useEffect(() => {
    const p = page();
    if (!p) return;
    const on = state !== 'closed' && state !== 'closing';
    p.classList.toggle('td-skel', on && skeleton);
    p.classList.toggle('td-away', on && tab === 'Source');
  }, [state, skeleton, tab]);

  /* Open from any TryDemoButton. */
  useEffect(() => {
    const onTry = (e: Event) => open((e as CustomEvent<HTMLElement>).detail ?? null);
    window.addEventListener('snoop:try', onTry);
    return () => window.removeEventListener('snoop:try', onTry);
  }, [open]);

  /* Inspect mode on the real page while open. */
  useEffect(() => {
    const p = page();
    if (!p || state === 'closed') return;
    const onClick = (e: MouseEvent) => {
      e.preventDefault(); e.stopPropagation();
      if (state !== 'open') return;
      stopExample();
      select(pickTarget(e.target, p));
    };
    const onMove = (e: PointerEvent) => { hoverEl.current = pickTarget(e.target, p); };
    const onLeave = () => { hoverEl.current = null; };
    const onDown = () => { if (state === 'open') stopExample(); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { close(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement)?.closest?.('input, textarea, [contenteditable]')) return;
      const k = e.key.toLowerCase();
      if (k === 'b') setBoxModel((v) => !v);
      else if (k === 's') setSkeleton((v) => !v);
      else return;
      stopExample();
    };
    const onResize = () => { measure(); p.style.height = `${geo.current.h}px`; p.getAnimations().forEach((a) => a.cancel()); p.style.transform = tf(); };
    p.addEventListener('click', onClick, true);
    p.addEventListener('pointermove', onMove);
    p.addEventListener('pointerleave', onLeave);
    p.addEventListener('wheel', onDown, { passive: true });
    rootRef.current?.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    const root = rootRef.current;
    return () => {
      p.removeEventListener('click', onClick, true);
      p.removeEventListener('pointermove', onMove);
      p.removeEventListener('pointerleave', onLeave);
      p.removeEventListener('wheel', onDown);
      root?.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      if (state === 'closing') p.style.transform = '';
    };
  }, [state, close, measure, select, stopExample]);

  const jump = (el: Element) => {
    stopExample();
    const p = page();
    if (!p) return;
    const r = el.getBoundingClientRect();
    p.scrollBy({ top: (r.top - geo.current.y) / geo.current.s - 24, behavior: reduce() ? 'auto' : 'smooth' });
    select(el);
  };

  const restart = () => { setPick(null); setBoxModel(false); setSkeleton(false); setEditorNote(null); setTab('Preview'); setITab('Styles'); hoverEl.current = null; const p = page(); if (p) p.scrollTo({ top: 0 }); setTimeout(playExample, 50); };

  const issues = pick ? pick.findings.filter((x) => x.tone === 'warn') : [];
  const shown = items.filter((it) => it.label.toLowerCase().includes(query.trim().toLowerCase()));
  const copyBrief = async () => {
    if (!pick) return;
    const brief = [`${pick.name} <${pick.tag}> ${pick.classes} ${pick.w}×${pick.h} in ${pick.file}`, ...pick.findings.map((x) => `- ${x.tone === 'warn' ? 'warning' : 'ok'}: ${x.text}`)].join('\n');
    try { await navigator.clipboard.writeText(brief); setHint('Copied the findings for your coding agent.'); } catch { setHint('Copy is blocked in this browser.'); }
  };

  return (
    <>
    <div ref={rootRef} className="td" hidden role="dialog" aria-modal="true" aria-label="Snoop UI demo">
      <div className="td-desk" data-in="fade" />

      {/* Top bar, as in the workbench */}
      <header className="td-top" data-in="top">
        <span className="td-brand">Snoop <span className="text-[#ff49b4]">UI</span></span>
        <span className="td-vrule" />
        <span className="td-project">snoop-website</span>
        <span className="td-slash">/</span>
        <span className="td-mono td-soft">/ui</span>
        <span className="td-grow" />
        <span className="td-lav td-small">DEMO · THIS PAGE</span>
        <span className="td-count">{stats.elements} elements · {stats.near} issues</span>
        <button type="button" className="td-tool" onClick={restart} aria-label="Start the example again" title="Start again"><RotateCcw size={14} /></button>
        <button ref={closeRef} type="button" className="td-outline" onClick={close}><X size={14} /> Close demo</button>
      </header>

      {/* Explorer */}
      <aside className="td-explorer" data-in="left" aria-label="Explorer">
        <div className="td-panel-head"><span>Explorer</span><Plus size={15} strokeWidth={1.5} className="td-soft" /></div>
        <label className="td-search">
          <Search size={13} strokeWidth={1.8} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find component…" aria-label="Find component" />
          <kbd>⌘ K</kbd>
        </label>
        <div className="td-label mt-5">Components</div>
        <div className="td-tree-root"><ChevronDown size={12} className="td-soft" /><Layers size={15} strokeWidth={1.6} /> App</div>
        {shown.map((it) => (
          <button key={it.label} type="button" className="td-item" aria-pressed={!!pick && (pick.el === it.el || it.el.contains(pick.el))} onClick={() => jump(it.el)}>
            <Box size={15} strokeWidth={1.6} /><span className="td-item-name">{it.label}</span>
            <span className="td-item-status"><i className={it.issues ? 'td-dot-pink' : 'td-dot'} />{it.issues ? `${it.issues} issue${it.issues > 1 ? 's' : ''}` : 'Clear'}</span>
          </button>
        ))}
        {!shown.length && <p className="td-empty">No match.</p>}
        <div className="td-label mt-6">Foundations</div>
        <div className="td-card">
          <div className="td-mono td-white">{stats.token}</div>
          <div className="td-soft td-small mt-2">Used {stats.tokenUses}× · {stats.tokenPx} px</div>
          <div className="td-white td-small mt-1">{stats.near} hardcoded near-matches</div>
        </div>
        <div className="td-split td-soft td-small"><span>Colors</span><span>Typography</span></div>
        <div className="td-card td-usage">
          <div className="td-soft td-small">COMPONENT USAGE</div>
          <div className="td-white mt-1 font-medium">{pick ? `Used in ${pick.same} place${pick.same > 1 ? 's' : ''}` : 'Nothing selected'}</div>
          <div className="td-lav td-small mt-1 flex items-center gap-1">View usage map <ArrowRight size={11} /></div>
        </div>
      </aside>

      {/* Workspace */}
      <section className="td-work" data-in="fade" aria-label="Workspace">
        <div className="td-work-head">
          <div className="flex items-center gap-3">
            <span className="td-work-title">{pick ? pick.name : 'This page'}</span>
            <span className="td-pill">{pick ? `<${pick.tag}>` : 'Page'}</span>
          </div>
          <div className="td-mono td-path-line">{pick ? pick.file : 'src/app/page.tsx'}&nbsp;&nbsp;·&nbsp;&nbsp;{pick ? `Used in ${pick.same} place${pick.same > 1 ? 's' : ''}` : `${stats.elements} elements`}</div>
          <div className="td-editor">
            <button type="button" className="td-primary" aria-describedby="td-editor-note" aria-expanded={!!editorNote} onClick={(e) => { stopExample(); const r = e.currentTarget.getBoundingClientRect(); setEditorNote((v) => (v ? null : { top: r.bottom + 8, right: window.innerWidth - r.right })); }}>
              Open in editor <span className="td-demo-tag">Demo</span>
            </button>
          </div>
          <div className="td-tabs">
            {(['Preview', 'Source'] as const).map((x) => (
              <button key={x} type="button" className="td-tab" aria-pressed={tab === x} onClick={() => { stopExample(); setTab(x); }}>{x}</button>
            ))}
            <span className="td-grow" />
            <button ref={boxBtnRef} type="button" className="td-chip" aria-pressed={boxModel} onClick={() => { stopExample(); setBoxModel((v) => !v); }} title="Box model (B)"><i />Box model</button>
            <button type="button" className="td-chip" aria-pressed={skeleton} onClick={() => { stopExample(); setSkeleton((v) => !v); }} title="Skeleton (S)"><i />Skeleton</button>
            <span className="td-muted td-small flex items-center gap-1.5"><Monitor size={13} strokeWidth={1.6} /> Desktop</span>
            <span className="td-muted td-small tabular-nums">{scale}%</span>
          </div>
        </div>
        <div ref={slotRef} className="td-slot" aria-hidden="true" />
        {tab === 'Source' && (
          <pre className="td-source td-fade"><code>{pick ? pick.html : 'Select something in Preview to see its markup.'}</code></pre>
        )}
      </section>

      {/* Inspector */}
      <aside className="td-inspector" data-in="right" aria-label="Inspector">
        <div className="td-ins-title">Inspector</div>
        <div className="td-soft td-ins-sub">{pick ? `${pick.classes || 'no class'} · <${pick.tag}> · ${pick.w} × ${pick.h}` : 'Select something in the page.'}</div>
        <div className="td-seg" role="tablist">
          {(['Props', 'Styles', 'Issues'] as const).map((x) => (
            <button key={x} type="button" role="tab" aria-selected={itab === x} className="td-seg-btn" onClick={() => { stopExample(); setITab(x); }}>
              {x === 'Issues' ? `Issues · ${issues.length}` : x}
            </button>
          ))}
        </div>

        {!pick ? (
          <p className="td-empty mt-4"><MousePointer2 size={14} /> Click anything in the page.</p>
        ) : (
          <div key={itab + pick.tag + pick.w + pick.h + pick.text} className="td-fade td-ins-body">
            {itab === 'Styles' && (
              <>
                <div className="td-rows">
                  {pick.styles.map(([k, v]) => (
                    <div key={k} className="td-row">
                      <span>{k}</span>
                      <b>{k === 'color' ? <><i className="td-swatch" style={{ background: v }} />{rgbToHex(v)}</> : v}</b>
                    </div>
                  ))}
                </div>
                <div className="td-label mt-5">Box model</div>
                <div className="td-boxdiagram">
                  <div className="td-bm-m"><em>margin</em><span className="t">{pick.box.m[0]}</span><span className="r">{pick.box.m[1]}</span><span className="b">{pick.box.m[2]}</span><span className="l">{pick.box.m[3]}</span>
                    <div className="td-bm-p"><em>padding</em><span className="t">{pick.box.p[0]}</span><span className="r">{pick.box.p[1]}</span><span className="b">{pick.box.p[2]}</span><span className="l">{pick.box.p[3]}</span>
                      <div className="td-bm-c">{pick.w} × {pick.h}</div>
                    </div>
                  </div>
                </div>
              </>
            )}
            {itab === 'Props' && (
              <div className="td-rows">
                <div className="td-row"><span>tag</span><b>{pick.tag}</b></div>
                {pick.attrs.map(([k, v]) => <div key={k} className="td-row"><span>{k}</span><b>{v || '""'}</b></div>)}
                {pick.text && <div className="td-row"><span>text</span><b>{pick.text}</b></div>}
              </div>
            )}
            {itab === 'Issues' && (
              <>
                {issues.length ? issues.map((x, i) => (
                  <div key={x.text} className="td-issue-card">
                    <div className="td-white font-medium">0{i + 1} · Near token</div>
                    <div className="td-white td-small mt-1">{x.text}</div>
                    <div className="td-mono td-soft td-small mt-1">{pick.file}</div>
                  </div>
                )) : <p className="td-empty">No issues for this element.</p>}
                {pick.findings.filter((x) => x.tone === 'ok').map((x) => <div key={x.text} className="td-finding td-ok">{x.text}</div>)}
              </>
            )}
          </div>
        )}

        <button type="button" className="td-primary td-ins-cta" disabled={!pick} onClick={copyBrief}><Copy size={14} /> Copy for agent</button>
        <p className="td-soft td-small mt-3">Demo · Values are read live from this page.</p>
      </aside>

      {/* Status bar */}
      <footer className="td-status-bar" data-in="fade">
        <span className="flex items-center gap-2"><i className="td-dot" />Connected to localhost:3000</span>
        <span>React · Next.js</span>
        <span className="td-grow td-hint" aria-live="polite">{hint}</span>
        <span>Synced just now</span>
        <span>Snoop UI{version ? <>&nbsp;&nbsp;v{version}</> : null}</span>
      </footer>
    </div>
    <div className="td-layer" hidden={state === 'closed' || tab === 'Source'} aria-hidden="true">
      <div ref={hoverRef} className="td-hover" />
      <div ref={boxRef} className="td-boxov"><div /></div>
      <div ref={selRef} className="td-sel"><span className="td-sel-label">{pick ? `${pick.tag} ${pick.w} × ${pick.h}` : ''}</span></div>
      <div ref={cursorRef} className="td-cursor" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 3l14 7.5-6.2 1.6L10 18.5z" fill="#fff" stroke="#111" strokeWidth="1.4" strokeLinejoin="round" /></svg>
        <span className="td-ripple" />
      </div>
    </div>
    {editorNote && state !== 'closed' && (
      <div id="td-editor-note" role="status" className="td-pop td-fade" style={{ top: editorNote.top, right: editorNote.right }}>
        <b>This is a demo.</b> In your project, this opens{' '}
        <code>{pick ? pick.file : 'the selected component'}</code> at the right line in your editor. Set <code>editor</code> in{' '}
        <code>snoop.config.ts</code> to pick VS Code, Cursor or another editor.
        <button type="button" className="td-pop-x" onClick={() => setEditorNote(null)} aria-label="Dismiss"><X size={13} /></button>
      </div>
    )}
    </>
  );
}