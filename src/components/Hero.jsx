import { useRef, useLayoutEffect, lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { staggerContainer, fadeIn } from '../utils/motion';
import { TypeAnimation } from 'react-type-animation';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import VariableProximity from './VariableProximity';
// three.js is heavy: load it in its own chunk so the hero text paints first.
const LiquidEther = lazy(() => import('./LiquidEther'));

const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
const reducedMotion = prefersReducedMotion();
import Magnetic from './Magnetic';
import CutButton from './ui/CutButton';
import { scrollToTarget } from '../lib/lenis';
import { gsap, MQ, prefersReducedMotion } from '../lib/gsap';

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } },
};

export default function Hero({ onWebGLReady }) {
  const containerRef = useRef(null);
  const wrapRef = useRef(null);
  const sectionRef = useRef(null);
  const contentRef = useRef(null);
  const etherRef = useRef(null);
  const blobsRef = useRef(null);
  const hintRef = useRef(null);
  const curtainRef = useRef(null);
  const labelRef = useRef(null);

  // Hero → About hand-off. Desktop: a short pin (~70% of one viewport of scroll)
  // with a snap, so the transition is controlled and never lingers. Mobile/tablet:
  // no pin at all — the hero just fades and drifts away as it scrolls off.
  // Reduced motion: nothing is registered, the hero simply scrolls normally.
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    const mm = gsap.matchMedia();

    mm.add(`${MQ.desktop} and ${MQ.motionOk}`, () => {
      // Sticky "pin": the wrapper adds 70vh of scroll while the hero stays stuck.
      // (Native sticky keeps every later trigger's measurements correct.)
      wrap.classList.add('hero-scrub');
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: wrap,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          // Never rest half-way through the transition.
          snap: { inertia: false, snapTo: (v, self) => (self.direction >= 0 ? (v < 0.12 ? 0 : 1) : (v > 0.88 ? 1 : 0)), duration: { min: 0.15, max: 0.4 }, delay: 0.04, ease: 'power2.out' },
        },
      });
      tl.to(hintRef.current, { opacity: 0, y: 12, duration: 0.15 }, 0)
        .to(contentRef.current, { yPercent: -14, scale: 0.94, opacity: 0, duration: 0.7 }, 0)
        .to(blobsRef.current, { opacity: 0.2, duration: 0.7 }, 0)
        .to(etherRef.current, { scale: 0.92, opacity: 0.25, duration: 0.85 }, 0)
        .fromTo(curtainRef.current, { yPercent: 100, autoAlpha: 1 }, { yPercent: 0, duration: 0.55 }, 0.45)
        .fromTo(labelRef.current, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 0.7);
      return () => wrap.classList.remove('hero-scrub');
    });

    mm.add(`${MQ.mobile} and ${MQ.motionOk}`, () => {
      gsap.to(contentRef.current, {
        y: -40,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: { trigger: wrap, start: 'top top', end: 'bottom 35%', scrub: true },
      });
      gsap.to(hintRef.current, {
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: wrap, start: 'top top', end: '+=120', scrub: true },
      });
    });

    return () => mm.revert();
  }, []);

  const scrollToSection = (id) => {
    scrollToTarget(id);
  };

  return (
    <div ref={wrapRef}>
    <section ref={sectionRef} className="relative min-h-screen flex items-center overflow-hidden">
      {/* WebGL fluid — scoped to the hero only */}
      <div ref={etherRef} className="absolute inset-0 pointer-events-none will-change-transform">
        <Suspense fallback={null}>
        <LiquidEther
          colors={['#5227FF', '#FF9FFC', '#B497CF']}
          mouseForce={15}
          cursorSize={80}
          isViscous={false}
          viscous={30}
          iterationsViscous={isMobile ? 8 : 16}
          iterationsPoisson={isMobile ? 8 : 16}
          resolution={isMobile ? 0.18 : 0.25}
          isBounce={false}
          autoDemo={!reducedMotion}
          autoSpeed={0.5}
          autoIntensity={2.2}
          takeoverDuration={0.25}
          autoResumeDelay={3000}
          autoRampDuration={0.6}
          onReady={onWebGLReady}
        />
        </Suspense>
      </div>
      {/* Seamless hand-off into the dark sections below */}
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-[#0A0A0F] pointer-events-none z-[5]" />

      {/* Animated Background Blobs */}
      <div ref={blobsRef} className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl animate-blob" />
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-blob animation-delay-2000" />
        <div className="absolute bottom-1/4 left-1/2 w-64 h-64 bg-cyan-400/8 rounded-full blur-3xl animate-blob animation-delay-4000" />
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(6,182,212,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.5) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div ref={contentRef} className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-24 pb-24 will-change-transform">
        <div className="flex flex-col items-center justify-center">
          {/* Centered Hero Content */}
          <motion.div
            ref={containerRef}
            className="w-full max-w-6xl mx-auto text-center flex flex-col items-center"
            variants={staggerContainer(0.15, 0.3)}
            initial="hidden"
            animate="show"
          >
            <motion.p
              variants={fadeIn('up')}
              className="text-cyan-400 font-medium tracking-widest text-lg uppercase mb-16"
            >
              Welcome to my portfolio
            </motion.p>

            <motion.h1
              variants={fadeIn('up')}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-bold leading-tight mb-6"
              style={{ color: 'hsl(0, 0%, 28%)' }}
            >
              <VariableProximity
                label={"Hi, I'm Shamganesh"}
                className={'variable-proximity-demo'}
                fromFontVariationSettings="'wght' 400, 'opsz' 9"
                toFontVariationSettings="'wght' 1000, 'opsz' 40"
                containerRef={containerRef}
                radius={100}
                falloff='linear'
              />
            </motion.h1>

            <motion.div variants={fadeIn('up')} className="text-2xl sm:text-3xl font-heading font-semibold mb-4 h-auto min-h-[3.5rem] sm:min-h-[3rem]">
              <TypeAnimation
                sequence={[
                  'Software Developer',
                  2000,
                  'AI Builder',
                  2000,
                  'Hackathon Winner',
                  2000,
                  'SaaS Architect',
                  2000,
                ]}
                wrapper="span"
                speed={50}
                repeat={Infinity}
                className="text-cyan-400"
              />
            </motion.div>

            <motion.p
              variants={itemVariants}
              className="text-[#94A3B8] text-base sm:text-lg max-w-2xl mx-auto mb-6 leading-relaxed"
            >
              Final year IT student at RMK Engineering College. I build scalable
              Software applications, AI systems, and mobile-ready
              products.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-4 justify-center w-full sm:w-auto mb-10"
            >
              <Magnetic className="inline-flex w-full sm:w-auto">
                <CutButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  wrapperClassName="sm:w-auto"
                  onClick={() => scrollToSection('#projects')}
                >
                  View My Work
                </CutButton>
              </Magnetic>
              <Magnetic className="inline-flex w-full sm:w-auto">
                <CutButton
                  variant="outline"
                  size="lg"
                  fullWidth
                  wrapperClassName="sm:w-auto"
                  onClick={() => scrollToSection('#contact')}
                >
                  Let's Connect
                </CutButton>
              </Magnetic>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="flex items-center gap-6 justify-center"
            >
              <Magnetic className="inline-flex">
                <a
                  href="https://github.com/confinedtitan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#94A3B8] hover:text-cyan-400 transition-colors duration-200"
                  aria-label="GitHub"
                >
                  <FaGithub size={26} />
                </a>
              </Magnetic>
              <Magnetic className="inline-flex">
                <a
                  href="https://www.linkedin.com/in/shamganesh-r-394969370"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#94A3B8] hover:text-cyan-400 transition-colors duration-200"
                  aria-label="LinkedIn"
                >
                  <FaLinkedin size={26} />
                </a>
              </Magnetic>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div ref={hintRef} className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
      <motion.div
        className="flex flex-col items-center gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.5 }}
      >
        <span className="text-[#94A3B8] text-xs tracking-widest uppercase">Scroll</span>
        <motion.div
          className="w-[1px] h-10 bg-gradient-to-b from-cyan-400 to-transparent"
          animate={{ scaleY: [1, 0.5, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      </motion.div>
      </div>

      {/* Curtain: rises over the hero as it hands off to About (desktop only) */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="invisible absolute inset-0 z-20 pointer-events-none bg-[#0A0A0F]"
      >
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent" />
        <div className="absolute inset-x-0 -top-24 h-24 bg-gradient-to-b from-transparent to-[#0A0A0F]" />
        <div ref={labelRef} className="absolute inset-0 flex flex-col items-center justify-center gap-4">
          <span className="text-cyan-400 text-xs tracking-[0.4em] uppercase">01 — Who I am</span>
          <span className="font-heading text-6xl font-bold tracking-tight text-white/90">About</span>
          <span className="block w-px h-16 bg-gradient-to-b from-cyan-400 to-transparent" />
        </div>
      </div>
    </section>
    </div>
  );
}
