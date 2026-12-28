'use client';
import { useEffect, useRef, useState } from 'react';
import { SnoopIcon } from './snoop-icon';

/*
 * The Snoop dog in the hero. Each woof: the head jerks up, sound ripples spread from the nose,
 * and "Woof!" is chalked on letter by letter. It woofs once silently on load; hover woofs again,
 * and a click also plays a short synthesized bark (Web Audio, no file). Reduced motion keeps a
 * simple fade of the word.
 */

let ctx: AudioContext | null = null;

function bark() {
  try {
    ctx ??= new AudioContext();
    const t0 = ctx.currentTime;
    [0, 0.16].forEach((offset, i) => {
      const t = t0 + offset;
      const osc = ctx!.createOscillator();
      const filter = ctx!.createBiquadFilter();
      const gain = ctx!.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(i ? 460 : 540, t);
      osc.frequency.exponentialRampToValueAtTime(150, t + 0.13);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, t);
      filter.Q.value = 6;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.18, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(filter).connect(gain).connect(ctx!.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  } catch { /* audio unavailable */ }
}

const WORD = 'Woof!';

export function WoofDog() {
  const [woofs, setWoofs] = useState(0);
  const last = useRef(0);

  const woof = (sound: boolean) => {
    const now = Date.now();
    if (now - last.current < 900) return;
    last.current = now;
    setWoofs((n) => n + 1);
    if (sound) bark();
  };

  useEffect(() => {
    const id = setTimeout(() => setWoofs((n) => n + 1), 1100);
    return () => clearTimeout(id);
  }, []);

  return (
    <button
      type="button"
      className="woof"
      aria-label="Woof! Make the Snoop dog bark"
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') woof(false); }}
      onClick={() => { last.current = 0; woof(true); }}
    >
      {/* Chalk texture: rough edges from a displacement filter, grain from a noise mask. */}
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <filter id="woof-chalk" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="3" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -0.7 1.15" result="grainA" />
          <feComposite in="rough" in2="grainA" operator="in" />
        </filter>
      </svg>

      <span key={`dog-${woofs}`} className={woofs ? 'woof-dog is-barking' : 'woof-dog'}>
        <SnoopIcon size={128} />
      </span>

      {woofs > 0 && (
        <span key={`fx-${woofs}`} className="woof-fx" aria-hidden="true">
          <svg className="woof-waves" viewBox="0 0 60 80" width="72" height="96">
            {[0, 1, 2].map((i) => (
              <path key={i} className="woof-wave" style={{ animationDelay: `${i * 110}ms` }} d={`M${10 + i * 14} ${22 - i * 8} Q${24 + i * 17} 40 ${10 + i * 14} ${58 + i * 8}`} />
            ))}
          </svg>
          <span className="woof-word">
            {WORD.split('').map((ch, i) => (
              <span key={i} className="woof-letter" style={{ animationDelay: `${220 + i * 85}ms`, ['--r' as string]: `${[-6, 4, -3, 5, -8][i]}deg` }}>{ch}</span>
            ))}
            <span className="woof-underline" />
          </span>
        </span>
      )}
    </button>
  );
}
