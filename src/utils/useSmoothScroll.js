import { useEffect } from 'react';
import { initLenis, destroyLenis } from '../lib/lenis';

/**
 * Inertial smooth scrolling (Lenis) kept in lockstep with GSAP ScrollTrigger.
 * Skipped for users who prefer reduced motion. See src/lib/lenis.js.
 */
export default function useSmoothScroll() {
  useEffect(() => {
    initLenis();
    return destroyLenis;
  }, []);
}
