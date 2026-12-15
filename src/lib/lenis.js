import Lenis from 'lenis';
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap';

let instance = null;
let tick = null;

/** Create the single Lenis instance and bind it to the GSAP ticker. */
export function initLenis() {
  if (instance || prefersReducedMotion()) return instance;
  instance = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: true });
  instance.on('scroll', ScrollTrigger.update);
  tick = (time) => instance?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return instance;
}

export function destroyLenis() {
  if (tick) gsap.ticker.remove(tick);
  instance?.destroy();
  instance = null;
  tick = null;
}

export const getLenis = () => instance;

/**
 * Scroll to a selector, element, or pixel offset. Goes through Lenis when it is
 * running, otherwise falls back to native scrolling (reduced motion / pre-init).
 */
export function scrollToTarget(target, { offset = 0, duration = 1.2, immediate = false } = {}) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (instance) {
    instance.scrollTo(el ?? target, { offset, duration, immediate });
    return;
  }
  const behavior = immediate || prefersReducedMotion() ? 'auto' : 'smooth';
  if (el instanceof Element) {
    const top = el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior });
  } else if (typeof target === 'number') {
    window.scrollTo({ top: target + offset, behavior });
  }
}
