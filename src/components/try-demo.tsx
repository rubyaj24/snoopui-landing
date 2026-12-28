'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Grid3x3, Layers, MousePointer2, Play, RotateCcw, Scan, SquareDashed, X } from 'lucide-react';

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
  };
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

export function TryDemo() {
  const [state, setState] = useState<'closed' | 'opening' | 'open' | 'closing'>('closed');
  const [pick, setPick] = useState<Pick | null>(null);
  const [boxModel, setBoxModel] = useState(false);
  const [inspect, setInspect] = useState(true);
  const [skeleton, setSkeleton] = useState(false);
  const [grid, setGrid] = useState(false);
  const inspectRef = useRef(true);
  inspectRef.current = inspect;
  const [hint, setHint] = useState('An example plays first.');
  const [items, setItems] = useState<{ label: string; el: Element }[]>([]);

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
    const list: { label: string; el: Element }[] = [];
    const add = (label: string, el: Element | null) => { if (el) list.push({ label, el }); };
    add('Header', p.querySelector('header'));
    add('Headline', p.querySelector('h1'));
    add('Hero demo', p.querySelector('.hd2'));
    p.querySelectorAll('main section h2').forEach((h) => add((h.textContent ?? '').trim(), h.closest('section')));
    add('Footer', p.querySelector('footer'));
    setItems(list);
    setPick(null); setBoxModel(false); setInspect(true); setSkeleton(false); setGrid(false); setHint('An example plays first.');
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
    p.classList.toggle('td-grid', on && grid);
  }, [state, skeleton, grid]);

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
      if (!inspectRef.current) { if ((e.target as Element).closest?.('a')) e.preventDefault(); return; }
      e.preventDefault(); e.stopPropagation();
      if (state !== 'open') return;
      stopExample();
      select(pickTarget(e.target, p));
    };
    const onMove = (e: PointerEvent) => { hoverEl.current = inspectRef.current ? pickTarget(e.target, p) : null; };
    const onLeave = () => { hoverEl.current = null; };
    const onDown = () => { if (state === 'open') stopExample(); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { close(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement)?.isContentEditable) return;
      const k = e.key.toLowerCase();
      if (k === 'v') setInspect((v) => !v);
      else if (k === 'b') setBoxModel((v) => !v);
      else if (k === 's') setSkeleton((v) => !v);
      else if (k === 'g') setGrid((v) => !v);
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

  const restart = () => { setPick(null); setBoxModel(false); hoverEl.current = null; const p = page(); if (p) p.scrollTo({ top: 0 }); setTimeout(playExample, 50); };

  return (
    <>
    <div ref={rootRef} className="td" hidden role="dialog" aria-modal="true" aria-label="Snoop UI demo">
      <div className="td-desk" data-in="fade" />
      <header className="td-top" data-in="top">
        <span className="td-brand">Snoop <span className="text-[#ff49b4]">UI</span></span>
        <span className="td-path"><span className="td-live" />localhost:3000 <span>/</span> ui</span>
        <span className="td-grow" />
        <div className="td-tools" role="toolbar" aria-label="Tools">
          <button type="button" className="td-tool" aria-pressed={inspect} onClick={() => { stopExample(); setInspect((v) => !v); }} title="Inspect (V)" aria-label="Inspect"><MousePointer2 size={15} /></button>
          <button type="button" className="td-tool" aria-pressed={boxModel} onClick={() => { stopExample(); setBoxModel((v) => !v); }} title="Box model (B)" aria-label="Box model"><Scan size={15} /></button>
          <button type="button" className="td-tool" aria-pressed={skeleton} onClick={() => { stopExample(); setSkeleton((v) => !v); }} title="Skeleton (S)" aria-label="Skeleton"><SquareDashed size={15} /></button>
          <button type="button" className="td-tool" aria-pressed={grid} onClick={() => { stopExample(); setGrid((v) => !v); }} title="8px grid (G)" aria-label="Grid"><Grid3x3 size={15} /></button>
        </div>
        <span className="td-grow" />        <span className="td-status" aria-live="polite">{hint}</span>
        <button type="button" className="td-tool" onClick={restart} aria-label="Start the example again" title="Start again"><RotateCcw size={14} /></button>
        <button ref={closeRef} type="button" className="td-done" onClick={close}><X size={14} /> Close demo</button>
      </header>
      <aside className="td-explorer" data-in="left" aria-label="Explorer">
        <div className="td-label">Explorer</div>
        <div className="td-tree-root"><Layers size={14} /> This page</div>
        {items.map((it) => (
          <button key={it.label} type="button" className="td-item" aria-pressed={pick?.el === it.el} onClick={() => jump(it.el)}>
            <Box size={13} strokeWidth={1.7} /><span>{it.label}</span>
          </button>
        ))}
      </aside>
      <div ref={slotRef} className="td-slot" aria-hidden="true" />
      <aside className="td-inspector" data-in="right" aria-label="Inspector">
        <div className="td-label">Inspector</div>
        {!pick ? (
          <p className="td-empty"><MousePointer2 size={14} /> Select something in the page.</p>
        ) : (
          <div key={pick.tag + pick.w + pick.h + pick.text} className="td-fade">
            <div className="td-title">{pick.name} <span className="td-tag">&lt;{pick.tag}&gt;</span></div>
            <div className="td-sub">{pick.classes || 'no class'} · {pick.w} × {pick.h}</div>
            {pick.text && <div className="td-text">“{pick.text}”</div>}
            <div className="td-label mt-5">Computed style</div>
            <div className="td-rows">
              {pick.styles.map(([k, v]) => (
                <div key={k} className="td-row">
                  <span>{k}</span>
                  <b>{k === 'color' ? <><i className="td-swatch" style={{ background: v }} />{rgbToHex(v)}</> : v}</b>
                </div>
              ))}
            </div>
            <div className="td-label mt-5 flex items-center justify-between">Box model
              <button ref={boxBtnRef} type="button" role="switch" aria-checked={boxModel} className="td-switch" onClick={() => setBoxModel((b) => !b)} aria-label="Show box model"><span /></button>
            </div>
            <div className="td-boxdiagram">
              <div className="td-bm-m"><em>margin</em><span className="t">{pick.box.m[0]}</span><span className="r">{pick.box.m[1]}</span><span className="b">{pick.box.m[2]}</span><span className="l">{pick.box.m[3]}</span>
                <div className="td-bm-p"><em>padding</em><span className="t">{pick.box.p[0]}</span><span className="r">{pick.box.p[1]}</span><span className="b">{pick.box.p[2]}</span><span className="l">{pick.box.p[3]}</span>
                  <div className="td-bm-c">{pick.w} × {pick.h}</div>
                </div>
              </div>
            </div>
            <div className="td-label mt-5">Tokens</div>
            {pick.findings.length ? pick.findings.map((f) => <div key={f.text} className={`td-finding td-${f.tone}`}>{f.text}</div>) : <div className="td-empty">No spacing or type values to check.</div>}
          </div>
        )}
      </aside>
    </div>
    <div className="td-layer" hidden={state === 'closed'} aria-hidden="true">
      <div ref={hoverRef} className="td-hover" />
      <div ref={boxRef} className="td-boxov"><div /></div>
      <div ref={selRef} className="td-sel"><span className="td-sel-label">{pick ? `${pick.tag} ${pick.w} × ${pick.h}` : ''}</span></div>
      <div ref={cursorRef} className="td-cursor" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 3l14 7.5-6.2 1.6L10 18.5z" fill="#fff" stroke="#111" strokeWidth="1.4" strokeLinejoin="round" /></svg>
        <span className="td-ripple" />
      </div>
    </div>
    </>
  );
}
