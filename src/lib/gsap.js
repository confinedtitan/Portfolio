import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

// Single registration point — import gsap/ScrollTrigger from here, not from 'gsap'.
gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

/**
 * Motion opt-in for development/demo: open the site with ?motion=on to force the full
 * animated experience even when the OS asks for reduced motion (saved in localStorage);
 * ?motion=off clears it. Without it, the OS preference is respected.
 */
export const motionForced = (() => {
  if (typeof window === 'undefined') return false;
  try {
    const q = new URLSearchParams(window.location.search).get('motion');
    if (q === 'on') localStorage.setItem('forceMotion', '1');
    if (q === 'off') localStorage.removeItem('forceMotion');
    return localStorage.getItem('forceMotion') === '1';
  } catch {
    return false;
  }
})();

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !motionForced &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Breakpoints shared by every gsap.matchMedia() call. */
export const MQ = {
  desktop: '(min-width: 1024px)',
  mobile: '(max-width: 1023px)',
  reduce: motionForced ? '(max-width: 0px)' : '(prefers-reduced-motion: reduce)',
  motionOk: motionForced ? '(min-width: 0px)' : '(prefers-reduced-motion: no-preference)',
};
