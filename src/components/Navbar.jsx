import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiMenu, HiX } from 'react-icons/hi';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import Magnetic from './Magnetic';
import CutButton from './ui/CutButton';
import { scrollToTarget, getLenis } from '../lib/lenis';
import { navLinks, profile, socials } from '../data/portfolio';

// Sections the scroll-spy tracks, in page order. `leadership` has no nav link,
// so it simply clears the highlight while you are inside it.
const SPY_IDS = ['about', 'experience', 'projects', 'skills', 'leadership', 'contact'];
const NAV_IDS = new Set(navLinks.map((l) => l.href.slice(1)));

const menuVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.3, when: 'beforeChildren', staggerChildren: 0.07 } },
  exit: { opacity: 0, transition: { duration: 0.25 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef(null);
  const menuOpenRef = useRef(false);
  const lastNavClick = useRef(0);

  useEffect(() => {
    menuOpenRef.current = menuOpen;
  }, [menuOpen]);

  // Scroll progress, scroll-spy and hide-on-scroll-down — one rAF-throttled handler,
  // progress is written straight to the DOM so scrolling never re-renders React.
  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      }

      let current = null;
      for (const id of SPY_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= vh * 0.4) current = id;
      }
      setActive(current && NAV_IDS.has(current) ? current : null);

      setScrolled(y > 20);
      const delta = y - lastY;
      if (Math.abs(delta) > 6) {
        const justClicked = performance.now() - lastNavClick.current < 1400;
        setHidden(y > 400 && delta > 0 && !menuOpenRef.current && !justClicked);
        lastY = y;
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Mobile menu: lock page scroll (Lenis + native) and close on Escape.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const lenis = getLenis();
    lenis?.stop();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = prev;
      lenis?.start();
    };
  }, [menuOpen]);

  const go = useCallback((href) => {
    lastNavClick.current = performance.now();
    setHidden(false);
    setMenuOpen(false);
    // Let the menu's scroll lock release before travelling.
    setTimeout(() => scrollToTarget(href), 60);
  }, []);

  const goTop = (e) => {
    e.preventDefault();
    lastNavClick.current = performance.now();
    setMenuOpen(false);
    scrollToTarget(0);
  };

  const barVisible = !hidden || menuOpen;

  return (
    <>
      <motion.nav
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        aria-label="Primary"
        className="fixed top-0 left-0 right-0 z-50"
      >
        <div
          className={`transition-all duration-300 ${barVisible ? 'translate-y-0' : '-translate-y-full'} ${
            scrolled || menuOpen
              ? 'bg-[#0A0A0F]/70 backdrop-blur-md border-b border-white/10 shadow-lg'
              : 'bg-transparent border-b border-transparent'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Magnetic className="inline-flex">
                <motion.a
                  href="#"
                  onClick={goTop}
                  aria-label="Back to top"
                  className="font-heading text-2xl font-bold gradient-text cursor-pointer select-none"
                  whileHover={{ scale: 1.05 }}
                >
                  {profile.monogram}
                </motion.a>
              </Magnetic>

              <ul className="hidden md:flex items-center gap-1">
                {navLinks.map((link) => {
                  const isActive = active === link.href.slice(1);
                  return (
                    <li key={link.label}>
                      <Magnetic className="inline-flex">
                        <button
                          type="button"
                          onClick={() => go(link.href)}
                          aria-current={isActive ? 'location' : undefined}
                          className={`relative px-4 py-1.5 text-sm font-medium tracking-wide rounded-full transition-colors duration-200 ${
                            isActive ? 'text-cyan-300' : 'text-[#94A3B8] hover:text-white'
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="nav-pill"
                              className="absolute inset-0 rounded-full bg-cyan-400/10 border border-cyan-400/30"
                              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            />
                          )}
                          <span className="relative">{link.label}</span>
                        </button>
                      </Magnetic>
                    </li>
                  );
                })}
              </ul>

              <div className="hidden md:flex items-center">
                <Magnetic className="inline-flex">
                  <CutButton href={profile.resume} target="_blank" rel="noopener noreferrer" variant="outline" size="md">
                    Resume
                  </CutButton>
                </Magnetic>
              </div>

              <CutButton
                variant="subtle"
                size="icon"
                cut="6px"
                wrapperClassName="md:hidden"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
              >
                {menuOpen ? <HiX size={20} /> : <HiMenu size={20} />}
              </CutButton>
            </div>
          </div>

          {/* Scroll progress */}
          <span
            ref={progressRef}
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[2px] w-full origin-left bg-gradient-to-r from-cyan-400 to-purple-500"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </motion.nav>

      {/* Full-screen mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            key="menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            variants={menuVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            className="md:hidden fixed inset-0 z-40 bg-[#0A0A0F]/95 backdrop-blur-xl flex flex-col px-6 pt-24 pb-8 overflow-y-auto"
          >
            <ul className="flex-1 flex flex-col justify-center gap-1">
              {navLinks.map((link, i) => {
                const isActive = active === link.href.slice(1);
                return (
                  <motion.li key={link.label} variants={itemVariants}>
                    <button
                      type="button"
                      onClick={() => go(link.href)}
                      className={`group flex w-full items-baseline gap-4 py-3 text-left font-heading text-5xl font-bold tracking-tight transition-colors ${
                        isActive ? 'text-cyan-400' : 'text-white hover:text-cyan-300'
                      }`}
                    >
                      <span className="text-xs font-medium tabular-nums tracking-widest text-[#94A3B8]">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {link.label}
                    </button>
                  </motion.li>
                );
              })}
            </ul>

            <motion.div variants={itemVariants} className="space-y-6">
              <CutButton href={profile.resume} target="_blank" rel="noopener noreferrer" variant="outline" size="lg" fullWidth>
                Resume
              </CutButton>
              <div className="flex items-center justify-between text-[#94A3B8]">
                <a href={`mailto:${profile.email}`} className="text-sm hover:text-cyan-400 transition-colors">
                  {profile.email}
                </a>
                <div className="flex items-center gap-5">
                  <a href={socials.github.href} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="hover:text-cyan-400 transition-colors">
                    <FaGithub size={22} />
                  </a>
                  <a href={socials.linkedin.href} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-cyan-400 transition-colors">
                    <FaLinkedin size={22} />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
