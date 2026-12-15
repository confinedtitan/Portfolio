import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const MIN_MS = 1500; // never a flash of counter
const pad = (n) => String(Math.round(n)).padStart(3, '0');

/**
 * Counter preloader: a large tabular 000 → 100 counter follows the real loading
 * progress, a hairline bar fills along the bottom, then the counter lifts away
 * and the curtain wipes up. `onReveal` fires while the curtain is still leaving so
 * the hero starts under it; `onDone` fires once it has gone.
 */
export default function Preloader({ progress, onReveal, onDone }) {
  const rootRef = useRef(null);
  const countRef = useRef(null);
  const barRef = useRef(null);
  const state = useRef({ v: 0 });
  const startRef = useRef(0);
  const exitingRef = useRef(false);
  const cbRef = useRef({ onReveal, onDone });

  useEffect(() => { cbRef.current = { onReveal, onDone }; });
  useEffect(() => { startRef.current = performance.now(); }, []);

  // Follow real progress (below 100) with a smoothed counter.
  useEffect(() => {
    if (prefersReducedMotion() || progress >= 100) return undefined;
    const render = () => {
      if (countRef.current) countRef.current.textContent = pad(state.current.v);
    };
    const t = gsap.to(state.current, {
      v: progress,
      duration: 0.7,
      ease: 'power2.out',
      overwrite: true,
      onUpdate: render,
    });
    const b = gsap.to(barRef.current, {
      scaleX: progress / 100,
      duration: 0.7,
      ease: 'power2.out',
      overwrite: true,
    });
    return () => { t.kill(); b.kill(); };
  }, [progress]);

  // 100%: land on 100, hold a beat, lift the counter, wipe the curtain.
  useEffect(() => {
    if (progress < 100 || exitingRef.current) return undefined;
    exitingRef.current = true;
    const el = rootRef.current;

    if (prefersReducedMotion() || !el) {
      cbRef.current.onReveal();
      cbRef.current.onDone();
      return undefined;
    }

    const render = () => {
      if (countRef.current) countRef.current.textContent = pad(state.current.v);
    };
    const wait = Math.max(0, MIN_MS - (performance.now() - startRef.current)) / 1000;

    const tl = gsap.timeline({ delay: wait, onComplete: () => cbRef.current.onDone() });
    tl.to(state.current, { v: 100, duration: 0.45, ease: 'power1.out', overwrite: true, onUpdate: render })
      .to(barRef.current, { scaleX: 1, duration: 0.45, ease: 'power1.out' }, '<')
      .to('[data-pl-out]', { yPercent: -110, opacity: 0, duration: 0.5, ease: 'power3.in', stagger: 0.05 }, '+=0.15')
      .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.95, ease: 'expo.inOut' }, '-=0.15')
      .add(() => cbRef.current.onReveal(), '-=0.6');

    return () => tl.kill();
  }, [progress]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[2000] flex flex-col justify-between bg-[#0A0A0F] px-6 py-6 text-slate-100 sm:px-10 sm:py-9"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
    >
      <div className="flex items-start justify-between overflow-hidden text-xs sm:text-sm">
        <span data-pl-out className="font-heading font-semibold tracking-tight">
          R Shamganesh
        </span>
        <span data-pl-out className="text-slate-400">
          Software Developer
        </span>
      </div>

      <div className="flex items-end justify-between overflow-hidden">
        <span data-pl-out className="pb-2 text-xs text-slate-400 sm:pb-4 sm:text-sm">
          Loading portfolio
        </span>
        <span
          ref={countRef}
          data-pl-out
          className="font-heading font-bold leading-[0.8] tracking-[-0.05em] text-slate-100"
          style={{ fontSize: 'clamp(5rem, 22vw, 18rem)', fontVariantNumeric: 'tabular-nums' }}
        >
          000
        </span>
      </div>

      <span
        ref={barRef}
        className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-cyan-400"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}
