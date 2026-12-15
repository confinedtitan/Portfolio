import { useLayoutEffect } from 'react';
import { gsap, MQ } from './gsap';

/**
 * Runs `setup({ gsap, root, desktop })` inside a scoped gsap.matchMedia().
 * `setup` only runs when motion is allowed, so reduced-motion users get the
 * plain, fully visible layout. Everything is reverted on unmount/resize-flip.
 */
export default function useGsapScope(ref, setup) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const mm = gsap.matchMedia(root);
    mm.add({ motion: MQ.motionOk, desktop: MQ.desktop }, (ctx) => {
      // GSAP runs this callback when ANY condition matches, so gate on motion explicitly:
      // reduced-motion users must get the plain, fully visible page.
      if (!ctx.conditions.motion) return undefined;
      return setup({ gsap, root, desktop: !!ctx.conditions.desktop });
    });
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
