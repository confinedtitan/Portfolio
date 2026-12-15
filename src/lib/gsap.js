import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

// Single registration point — import gsap/ScrollTrigger from here, not from 'gsap'.
gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

/**
 * Animations are ON by default. A visitor can opt out (stored in localStorage) with the
 * button in components/MotionNotice.jsx, or with ?motion=off in the address
 * (?motion=on turns them back on). The OS "reduce motion" setting is not used as the default.
 */
export const motionOptOut = (() => {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.removeItem('forceMotion'); // old opt-in key
    const q = new URLSearchParams(window.location.search).get('motion');
    if (q === 'off') localStorage.setItem('motionPref', 'off');
    if (q === 'on') localStorage.removeItem('motionPref');
    return localStorage.getItem('motionPref') === 'off';
  } catch {
    return false;
  }
})();

if (typeof document !== 'undefined') document.documentElement.classList.toggle('motion-off', motionOptOut);

export const prefersReducedMotion = () => motionOptOut;

/** Breakpoints shared by every gsap.matchMedia() call. */
export const MQ = {
  desktop: '(min-width: 1024px)',
  mobile: '(max-width: 1023px)',
  reduce: motionOptOut ? '(min-width: 0px)' : '(max-width: 0px)',
  motionOk: motionOptOut ? '(max-width: 0px)' : '(min-width: 0px)',
};
