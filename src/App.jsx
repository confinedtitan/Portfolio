import { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiArrowUp } from 'react-icons/hi';
import MagneticCursor from './components/MagneticCursor';
import AmbientBackground from './components/AmbientBackground';
import NeuralConstellation from './components/NeuralConstellation';
import MotionNotice from './components/MotionNotice';
import Preloader from './components/Preloader';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import useSmoothScroll from './utils/useSmoothScroll';
import CutButton from './components/ui/CutButton';
import { scrollToTarget } from './lib/lenis';
import { ScrollTrigger } from './lib/gsap';
import photo1 from './assets/photo1.webp';
import photo2 from './assets/photo2.webp';
import photo3 from './assets/photo3.webp';
import photo4 from './assets/photo4.webp';

const loadAbout = () => import('./components/About');
const loadExperience = () => import('./components/Experience');
const loadProjects = () => import('./components/Projects');
const loadSkills = () => import('./components/Skills');
const loadBeyond = () => import('./components/Beyond');
const loadContact = () => import('./components/Contact');
const loadFooter = () => import('./components/Footer');

const About = lazy(loadAbout);
const Experience = lazy(loadExperience);
const Projects = lazy(loadProjects);
const Skills = lazy(loadSkills);
const Beyond = lazy(loadBeyond);
const Contact = lazy(loadContact);
const Footer = lazy(loadFooter);

const LAZY_LOADERS = [
  loadAbout,
  loadExperience,
  loadProjects,
  loadSkills,
  loadBeyond,
  loadContact,
  loadFooter,
];

// Standard images to load & decode before showing the site
const CRITICAL_IMAGES = [photo1, photo2, photo4];
// Large image (~4.5 MB): start fetching early without blocking on full download
const LARGE_IMAGES = [photo3];
// Keep decoded Image objects referenced so the browser retains them in memory
const preloadedImageCache = new Map();

// ─── BackToTop ───────────────────────────────────────────────────────────────
function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let rafId = null;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        setVisible(window.scrollY > 400);
        rafId = null;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-8 right-8 z-50"
        >
          <CutButton
            variant="primary"
            size="icon-lg"
            onClick={() => scrollToTarget(0)}
            aria-label="Back to top"
          >
            <HiArrowUp size={20} />
          </CutButton>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── useLoadingProgress ───────────────────────────────────────────────────────
/**
 * Tracks real loading milestones and returns a 0–100 progress value.
 *
 * Milestones (weights add up to 100):
 *  10 – document.readyState "interactive" (DOM parsed)
 *  15 – Google Fonts loaded (document.fonts.ready)
 *  25 – Lazy-loaded section chunks fetched
 *  25 – Section images loaded & decoded (large assets non-blocking)
 *  15 – LiquidEther WebGL ready (signalled via callback)
 *  10 – window "load" event (remaining network resources)
 *
 * An 8-second hard-cap ensures one failed or stalled asset never traps the user.
 */
function useLoadingProgress() {
  const [progress, setProgress] = useState(0);
  const achievedRef = useRef(0);
  const doneRef = useRef(false);

  const advance = useCallback((amount) => {
    if (doneRef.current) return;
    achievedRef.current = Math.min(100, achievedRef.current + amount);
    const rounded = achievedRef.current >= 99.99 ? 100 : Math.round(achievedRef.current);
    setProgress(rounded);
    if (rounded >= 100) doneRef.current = true;
  }, []);

  // Hard cap: reach 100 after 8 s no matter what
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!doneRef.current) {
        achievedRef.current = 100;
        setProgress(100);
        doneRef.current = true;
      }
    }, 8000);
    return () => clearTimeout(timer);
  }, []);

  // Milestone 1 — DOM interactive (10 pts)
  useEffect(() => {
    if (
      document.readyState === 'interactive' ||
      document.readyState === 'complete'
    ) {
      advance(10);
    } else {
      const handler = () => {
        if (
          document.readyState === 'interactive' ||
          document.readyState === 'complete'
        ) {
          advance(10);
          document.removeEventListener('readystatechange', handler);
        }
      };
      document.addEventListener('readystatechange', handler);
      return () => document.removeEventListener('readystatechange', handler);
    }
  }, [advance]);

  // Milestone 2 — Fonts ready (15 pts)
  useEffect(() => {
    let cancelled = false;
    const finish = () => { if (!cancelled) advance(15); };
    if (document.fonts?.ready) {
      document.fonts.ready.then(finish, finish);
    } else {
      finish();
    }
    return () => { cancelled = true; };
  }, [advance]);

  // Milestone 3 — Lazy-loaded section chunks (25 pts)
  useEffect(() => {
    let cancelled = false;
    const perChunk = 25 / LAZY_LOADERS.length;
    Promise.allSettled(
      LAZY_LOADERS.map((load) =>
        load().finally(() => {
          if (!cancelled) advance(perChunk);
        })
      )
    );
    return () => { cancelled = true; };
  }, [advance]);

  // Milestone 4 — Section images loaded & decoded (25 pts)
  useEffect(() => {
    let cancelled = false;
    const totalImages = CRITICAL_IMAGES.length + LARGE_IMAGES.length;
    const perImage = 25 / totalImages;

    const preloadAndDecode = (src) =>
      new Promise((resolve) => {
        const img = new Image();
        img.src = src;
        preloadedImageCache.set(src, img);
        if (typeof img.decode === 'function') {
          img.decode().then(resolve, resolve);
        } else {
          img.onload = resolve;
          img.onerror = resolve;
        }
      }).finally(() => {
        if (!cancelled) advance(perImage);
      });

    // Kick off large images in background without waiting for full download
    const preloadLargeNonBlocking = (src) => {
      const img = new Image();
      img.src = src;
      preloadedImageCache.set(src, img);
      if (!cancelled) advance(perImage);
    };

    Promise.allSettled(CRITICAL_IMAGES.map(preloadAndDecode));
    LARGE_IMAGES.forEach(preloadLargeNonBlocking);

    return () => { cancelled = true; };
  }, [advance]);

  // Milestone 5 — WebGL animation ready (15 pts)
  const webglSignalledRef = useRef(false);
  const signalWebGLReady = useCallback(() => {
    if (webglSignalledRef.current) return;
    webglSignalledRef.current = true;
    advance(15);
  }, [advance]);

  // Milestone 6 — window "load" (all remaining network resources) (10 pts)
  useEffect(() => {
    if (document.readyState === 'complete') {
      advance(10);
    } else {
      const handler = () => advance(10);
      window.addEventListener('load', handler, { once: true });
      return () => window.removeEventListener('load', handler);
    }
  }, [advance]);

  return { progress, signalWebGLReady };
}

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [splashDone, setSplashDone] = useState(false);

  const { progress, signalWebGLReady } = useLoadingProgress();
  const [preloaderGone, setPreloaderGone] = useState(false);
  const reveal = useCallback(() => setSplashDone(true), []);
  const gone = useCallback(() => setPreloaderGone(true), []);
  useSmoothScroll();

  // Section chunks, fonts and images change page height after first paint, so
  // ScrollTrigger must re-measure once the splash is gone and again on late loads.
  useEffect(() => {
    if (!splashDone) return undefined;
    const refresh = () => ScrollTrigger.refresh();
    const t = setTimeout(refresh, 150);
    Promise.allSettled(LAZY_LOADERS.map((load) => load())).then(refresh);
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh, { once: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener('load', refresh);
    };
  }, [splashDone]);

  return (
    <div className="bg-[#0A0A0F] min-h-screen relative z-0">
      <MagneticCursor />
      <AmbientBackground />
      <NeuralConstellation />
      {splashDone && <MotionNotice />}

      {/* Counter preloader driven by real loading progress */}
      {!preloaderGone && <Preloader progress={progress} onReveal={reveal} onDone={gone} />}

      {/* Main content — rendered immediately but invisible until splashDone */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: splashDone ? 1 : 0 }}
        transition={{ duration: 0.5 }}
        aria-hidden={!splashDone}
      >
        <Navbar />
        <main>
          <Hero onWebGLReady={signalWebGLReady} />
          <Suspense fallback={<div className="h-32 flex items-center justify-center text-cyan-500/50">Loading...</div>}>
            <About />
            <Experience />
            <Projects />
            <Skills />
            <Beyond />
            <Contact />
          </Suspense>
        </main>
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
        <BackToTop />
      </motion.div>
    </div>
  );
}