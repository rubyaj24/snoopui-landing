'use client';
import { useEffect, useRef, type ReactNode } from 'react';

/*
 * Coded "How it works" scenes, built like the stages on usegui.com: small HTML mock UI that
 * scales with its container (cqi units) and loops a CSS animation. Animations pause while a
 * scene is off screen, and reduced motion shows each scene's end state without movement.
 */

function Scene({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute('data-playing', e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="scene" role="img" aria-label={label}>
      <div className="sc-inner">{children}</div>
    </div>
  );
}

function Cursor({ className }: { className: string }) {
  return (
    <span className={`sc-cursor ${className}`} data-rm="hide" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M5 3l14 7.5-6.2 1.6L10 18.5z" fill="#fff" stroke="#111" strokeWidth="1.4" strokeLinejoin="round" /></svg>
      <span className="sc-ripple" />
    </span>
  );
}

function Card({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <div className={`sc-card ${className}`}>
      <div className="sc-kicker">Built to compose</div>
      <div className="sc-title">Build something great.</div>
      <div className="sc-text">A flexible surface for your content.</div>
      <div className="sc-actions"><span className="sc-btn sc-btn-primary">Get started</span><span className="sc-btn">Docs</span></div>
      {children}
    </div>
  );
}

function Toggle({ label, anim }: { label: string; anim: string }) {
  return (
    <div className="sc-toggle">
      <span className={`sc-switch ${anim}`} data-rm="on"><span className="sc-knob" /></span>
      {label}
    </div>
  );
}

export function SelectScene() {
  return (
    <Scene label="A card is clicked, outlined, and its size and source file appear">
      <div className="sc-target">
        <Card />
        <span className="sc-outline a-select-outline" data-rm="show"><span className="sc-tag">Card <b>320 × 180</b></span></span>
      </div>
      <span className="sc-chip a-select-chip" data-rm="show">src/components/card.tsx<b>:12</b></span>
      <Cursor className="a-select-cursor" />
    </Scene>
  );
}

export function MeasureScene() {
  return (
    <Scene label="The gap between two buttons is measured and flagged as close to a token">
      <div className="sc-row">
        <span className="sc-btn sc-btn-primary sc-btn-lg">Get started</span>
        <span className="sc-gap a-gap" data-rm="show"><span className="sc-tag sc-tag-warm">gap <b>14px</b></span></span>
        <span className="sc-btn sc-btn-lg">Documentation</span>
      </div>
      <span className="sc-chip sc-chip-warn a-gap-chip" data-rm="show">token/near-match · 14px ≈ --space-4 <b>(16px)</b></span>
      <Cursor className="a-gap-cursor" />
    </Scene>
  );
}

export function BoxModelScene() {
  return (
    <Scene label="Box model is turned on and margin, padding and content are drawn over a card">
      <Toggle label="Box model" anim="a-toggle" />
      <div className="sc-target">
        <span className="sc-margin a-margin" data-rm="show"><span className="sc-tag sc-tag-warm">margin <b>24</b></span></span>
        <Card>
          <span className="sc-padding a-padding" data-rm="show"><span className="sc-tag sc-tag-green">padding <b>32</b></span></span>
        </Card>
      </div>
      <Cursor className="a-toggle-cursor" />
    </Scene>
  );
}

export function SkeletonScene() {
  return (
    <Scene label="Skeleton is turned on and the card turns into labeled structure blocks">
      <Toggle label="Skeleton" anim="a-toggle" />
      <div className="sc-target">
        <Card className="a-real" />
        <div className="sc-card sc-skel a-skel" data-rm="show" aria-hidden="true">
          <span className="sc-bar w-[38%]"><i>label</i></span>
          <span className="sc-bar sc-bar-lg w-[80%]"><i>h3</i></span>
          <span className="sc-bar w-[64%]"><i>p</i></span>
          <span className="sc-actions"><span className="sc-bar sc-bar-btn"><i>button</i></span><span className="sc-bar sc-bar-btn"><i>button</i></span></span>
        </div>
      </div>
      <Cursor className="a-toggle-cursor" />
    </Scene>
  );
}
