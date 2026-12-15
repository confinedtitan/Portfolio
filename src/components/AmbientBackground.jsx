import { useEffect, useRef } from 'react';

const IDS = ['about', 'experience', 'projects', 'skills', 'leadership', 'contact'];

/**
 * One fixed, CSS-only ambient layer for the whole page (replaces the eight
 * per-section canvases). It costs nothing per frame: an IntersectionObserver
 * only flips `data-theme`, and the colour cross-fade is a CSS transition.
 */
export default function AmbientBackground() {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    let io;
    let tries = 0;
    let timer;

    const attach = () => {
      const els = IDS.map((id) => document.getElementById(id)).filter(Boolean);
      // Sections are lazy: wait (briefly) until they have all mounted.
      if (els.length < IDS.length && tries++ < 30) {
        timer = setTimeout(attach, 200);
        return;
      }
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) root.dataset.theme = e.target.id;
          });
        },
        { rootMargin: '-45% 0px -45% 0px' },
      );
      els.forEach((el) => io.observe(el));
    };
    attach();

    return () => {
      clearTimeout(timer);
      io?.disconnect();
    };
  }, []);

  return <div ref={ref} className="ambient" data-theme="hero" aria-hidden="true" />;
}
