import { gsap, SplitText } from './gsap';

/** Masked line-by-line rise. Re-splits itself on resize / font load. */
export function revealLines(el, { stagger = 0.08, duration = 1, start = 'top 86%', delay = 0 } = {}) {
  return SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    autoSplit: true,
    onSplit: (self) =>
      gsap.fromTo(
        self.lines,
        { yPercent: 110, y: 0 },
        {
          yPercent: 0,
          y: 0,
          duration,
          delay,
          stagger,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start, once: true },
        },
      ),
  });
}

/**
 * Scroll-linked text: words start dim and light up one after another as the
 * element travels up the viewport (scrubbed, so it reverses when scrolling back).
 */
export function scrubWords(el, { start = 'top 85%', end = 'bottom 50%', from = 0.14 } = {}) {
  return SplitText.create(el, {
    type: 'words',
    autoSplit: true,
    onSplit: (self) =>
      gsap.fromTo(
        self.words,
        { opacity: from },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.12,
          scrollTrigger: { trigger: el, start, end, scrub: 0.5 },
        },
      ),
  });
}

/** Fade + rise for any element, once, when it enters the viewport. */
export function revealUp(els, opts = {}) {
  gsap.utils.toArray(els).forEach((el) => rise(el, el, opts));
}

/**
 * Explicit fromTo fade/rise (never reads the current (possibly already hidden)
 * state as its end value, which `gsap.from` can do after a refresh or remount).
 */
export function rise(targets, trigger, { x = 0, y = 32, duration = 0.9, stagger = 0, start = 'top 88%', ease = 'power3.out' } = {}) {
  return gsap.fromTo(
    targets,
    { x, y, opacity: 0 },
    { x: 0, y: 0, opacity: 1, duration, stagger, ease, scrollTrigger: { trigger, start, once: true } },
  );
}

/**
 * "4+" -> counts 0 -> 4 then keeps the suffix. The final text comes from the
 * element's `data-count` attribute, never from the DOM text, so a remount or
 * StrictMode re-run can't read an already-zeroed value. Non-numeric values are left alone.
 */
export function countUp(el, { duration = 1.4, start = 'top 92%' } = {}) {
  const final = (el.dataset.count ?? el.textContent).trim();
  const m = final.match(/^(\d+)(.*)$/);
  if (!m) return undefined;
  const target = Number(m[1]);
  const suffix = m[2];
  const state = { v: 0 };
  el.textContent = `0${suffix}`;
  return gsap.to(state, {
    v: target,
    duration,
    ease: 'power2.out',
    onUpdate: () => { el.textContent = `${Math.round(state.v)}${suffix}`; },
    onComplete: () => { el.textContent = final; },
    scrollTrigger: {
      trigger: el,
      start,
      once: true,
      onRefresh: (self) => { if (self.progress === 1) el.textContent = final; },
    },
  });
}
