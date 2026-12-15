import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FaGithub, FaExternalLinkAlt } from 'react-icons/fa';
import Magnetic from './Magnetic';
import { CornerPluses } from './ui/CornerPluses';
import CutButton from './ui/CutButton';
import { gsap, ScrollTrigger, MQ } from '../lib/gsap';
import { scrollToTarget } from '../lib/lenis';
import useMediaQuery from '../lib/useMediaQuery';
import TechHeading from './ui/TechHeading';
import { projects } from '../data/portfolio';

const ACCENTS = {
  cyan: { hex: '#06b6d4', badge: 'bg-cyan-400/10 text-cyan-400' },
  purple: { hex: '#8b5cf6', badge: 'bg-purple-400/10 text-purple-400' },
  teal: { hex: '#10b981', badge: 'bg-emerald-400/10 text-emerald-400' },
  orange: { hex: '#f97316', badge: 'bg-orange-400/10 text-orange-400' },
  rose: { hex: '#f43f5e', badge: 'bg-rose-400/10 text-rose-400' },
};
const accentOf = (p) => ACCENTS[p.color] ?? ACCENTS.cyan;
const pad = (n) => String(n + 1).padStart(2, '0');
const shortName = (p) => p.title.split(' — ')[0];
const N = projects.length;

/** Pinned, scroll-driven chapters only on roomy desktops that allow motion. */
const PINNED_QUERY = `${MQ.desktop} and (min-height: 600px) and ${MQ.motionOk}`;

function ProjectLinks({ project, accent }) {
  return (
    <div className="flex flex-wrap gap-3">
      {project.live && (
        <Magnetic className="inline-flex">
          <CutButton
            href={project.live}
            target="_blank"
            rel="noopener noreferrer"
            variant="outline"
            size="md"
            cut="7px"
          >
            <FaExternalLinkAlt size={13} />
            Live Demo
          </CutButton>
        </Magnetic>
      )}
      <Magnetic className="inline-flex">
        <CutButton
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          variant="subtle"
          size="md"
          cut="7px"
          style={{ '--accent': accent }}
        >
          <FaGithub size={15} />
          GitHub
        </CutButton>
      </Magnetic>
    </div>
  );
}

function Trophy({ project }) {
  if (!project.trophy) return null;
  return (
    <span className="text-xs font-medium tracking-wider uppercase px-2.5 py-1 rounded-full bg-amber-400/10 text-amber-400">
      {project.trophy.trim()}
    </span>
  );
}

/* ───────────────────────── Desktop: pinned chapters ───────────────────────── */

function PinnedProjects() {
  const sectionRef = useRef(null);
  const triggerRef = useRef(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray('[data-panel]');
      const fill = section.querySelector('[data-rail-fill]');
      gsap.set(panels.slice(1), { autoAlpha: 0 });

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
          snap: { snapTo: 1 / (N - 1), inertia: false, duration: { min: 0.2, max: 0.5 }, delay: 0.08, ease: 'power1.inOut' },
          onUpdate: (self) => {
            const idx = Math.round(self.progress * (N - 1));
            if (idx !== activeRef.current) {
              activeRef.current = idx;
              setActive(idx);
            }
          },
        },
      });
      triggerRef.current = tl.scrollTrigger;

      tl.to(fill, { scaleY: 1, duration: N - 1 }, 0);
      for (let i = 0; i < N - 1; i += 1) {
        const out = panels[i];
        const next = panels[i + 1];
        tl.to(out, { autoAlpha: 0, y: -48, duration: 0.3 }, i + 0.55);
        tl.fromTo(next, { autoAlpha: 0, y: 48 }, { autoAlpha: 1, y: 0, duration: 0.3 }, i + 0.7);
        tl.fromTo(
          next.querySelectorAll('[data-item]'),
          { y: 36, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.03, duration: 0.25 },
          i + 0.72,
        );
      }
    }, section);

    return () => {
      triggerRef.current = null;
      ctx.revert();
    };
  }, []);

  const jumpTo = (i) => {
    const st = triggerRef.current;
    if (!st) return;
    scrollToTarget(st.start + ((st.end - st.start) * i) / (N - 1), { duration: 1 });
  };

  const accent = accentOf(projects[active]).hex;

  return (
    <div ref={sectionRef} style={{ height: `${100 + (N - 1) * 80}vh` }}>
    <div className="sticky top-0 h-screen overflow-hidden">
      {/* Ambient glow, one layer per project so the colour cross-fades */}
      {projects.map((p, i) => (
        <div
          key={p.id}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none transition-opacity duration-700"
          style={{
            opacity: active === i ? 1 : 0,
            background: `radial-gradient(55% 45% at 78% 38%, ${accentOf(p).hex}26, transparent 70%)`,
          }}
        />
      ))}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.035] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="relative max-w-7xl mx-auto h-full px-8 xl:px-10 pt-24 pb-10 grid grid-cols-[210px_1fr] xl:grid-cols-[250px_1fr] gap-8 xl:gap-12">
        {/* Rail */}
        <aside className="flex flex-col min-h-0">
          <p className="text-xs tracking-[0.3em] uppercase transition-colors duration-500" style={{ color: accent }}>
            What I've Built
          </p>
          <div className="mt-1 -mb-1"><TechHeading text="Projects" fontSize={64} className="h-[72px] xl:h-[84px]" /></div>
          <p className="font-heading tabular-nums text-sm text-[#94A3B8] mt-4">
            <span className="text-white text-lg">{pad(active)}</span> / {pad(N - 1)}
          </p>

          <nav aria-label="Projects" className="relative mt-6 pl-5 flex-1 min-h-0">
            <span className="absolute left-0 top-1 bottom-1 w-px bg-white/10" aria-hidden="true" />
            <span
              data-rail-fill
              aria-hidden="true"
              className="absolute left-0 top-1 bottom-1 w-px origin-top scale-y-0 transition-colors duration-500"
              style={{ backgroundColor: accent }}
            />
            <ul className="flex flex-col justify-between h-full max-h-[22rem]">
              {projects.map((p, i) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => jumpTo(i)}
                    aria-current={active === i ? 'true' : undefined}
                    className={`group text-left w-full transition-colors duration-300 ${
                      active === i ? 'text-white' : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <span className="block font-heading text-[11px] tabular-nums tracking-widest" style={{ color: active === i ? accent : undefined }}>
                      {pad(i)} · {p.category}
                    </span>
                    <span className="block text-sm leading-snug">{shortName(p)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Stage */}
        <div className="relative min-h-0">
          {projects.map((p, i) => {
            const a = accentOf(p);
            return (
              <article
                key={p.id}
                data-panel
                aria-label={p.title}
                className="absolute inset-0 flex items-center"
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-4 right-0 font-heading font-extrabold leading-none text-transparent select-none"
                  style={{ fontSize: 'clamp(9rem, 22vh, 17rem)', WebkitTextStroke: `1px ${a.hex}33` }}
                >
                  {pad(i)}
                </span>

                <div className="relative grid grid-cols-5 gap-8 xl:gap-12 w-full">
                  <div className="col-span-3 flex flex-col">
                    <div data-item className="flex flex-wrap gap-2 mb-4">
                      <span className={`text-xs font-medium tracking-wider uppercase px-2.5 py-1 rounded-full ${a.badge}`}>
                        {p.badge}
                      </span>
                      <Trophy project={p} />
                    </div>
                    <h3
                      data-item
                      className="font-heading font-bold text-white tracking-tight leading-[1.03] text-4xl xl:text-5xl 2xl:text-6xl"
                    >
                      {p.title}
                    </h3>
                    <p data-item className="text-[#94A3B8] leading-relaxed mt-5 text-sm xl:text-base max-w-2xl">
                      {p.description}
                    </p>
                    <div data-item className="flex flex-wrap gap-2 mt-5">
                      {p.stack.map((s) => (
                        <span key={s} className="bg-white/10 text-[#CBD5E1] rounded-md px-2.5 py-1 text-xs font-medium">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-2 flex flex-col justify-center">
                    <ul className="space-y-3 border-l pl-5" style={{ borderColor: `${a.hex}66` }}>
                      {p.bullets.map((b) => (
                        <li key={b} data-item className="text-sm leading-relaxed text-[#94A3B8]">
                          {b}
                        </li>
                      ))}
                    </ul>
                    <div data-item className="mt-6">
                      <ProjectLinks project={p} accent={a.hex} />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
    </div>
  );
}

/* ──────────────────── Mobile / tablet: stacked cards, no pinning ──────────────────── */

function StackedProjects() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const mm = gsap.matchMedia();
    mm.add(MQ.motionOk, () => {
      gsap.utils.toArray('[data-card]', section).forEach((card) => {
        gsap.fromTo(
          card,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: { trigger: card, start: 'top 90%', once: true },
          },
        );
      });
    }, section);
    return () => mm.revert();
  }, []);

  // With an odd count the last card spans the full row (and lays itself out in two columns).
  const lastIsWide = projects.length % 2 === 1;

  return (
    <div ref={sectionRef} className="relative py-20 md:py-28 overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-cyan-400 text-xs tracking-[0.3em] uppercase">What I've Built</p>
        <div className="mt-2 mb-8 lg:mb-12 overflow-hidden"><TechHeading text="Projects" /></div>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          {projects.map((p, i) => {
            const a = accentOf(p);
            const wide = lastIsWide && i === projects.length - 1;
            return (
              <article
                key={p.id}
                data-card
                className={`plus-card p-5 sm:p-7 lg:p-8 flex flex-col ${wide ? 'md:col-span-2' : ''}`}
                style={{ borderTop: `2px solid ${a.hex}99` }}
              >
                <CornerPluses />
                <div className={`flex-1 ${wide ? 'md:grid md:grid-cols-2 md:gap-x-12' : 'flex flex-col'}`}>
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-heading text-3xl font-extrabold tabular-nums" style={{ color: a.hex }}>
                        {pad(i)}
                      </span>
                      <div className="flex flex-wrap gap-2 justify-end">
                        <span className={`text-[11px] font-medium tracking-wider uppercase px-2.5 py-1 rounded-full ${a.badge}`}>
                          {p.badge}
                        </span>
                        <Trophy project={p} />
                      </div>
                    </div>
                    <h3 className="font-heading text-2xl font-bold text-white leading-tight">{p.title}</h3>
                    <p className="text-[#94A3B8] text-sm leading-relaxed mt-3">{p.description}</p>
                    <div className="flex flex-wrap gap-2 mt-4">
                      {p.stack.map((s) => (
                        <span key={s} className="bg-white/10 text-[#CBD5E1] rounded-md px-2.5 py-1 text-xs font-medium">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <ul className={`space-y-2 mb-6 ${wide ? 'mt-5 md:mt-0 md:self-center' : 'mt-5'}`}>
                    {p.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2 text-sm text-[#94A3B8]">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: a.hex }} />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-4 border-t border-white/10 mt-auto">
                  <ProjectLinks project={p} accent={a.hex} />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const pinned = useMediaQuery(PINNED_QUERY);

  // Keep ScrollTrigger measurements honest when the layout flips on resize.
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 50);
    return () => clearTimeout(t);
  }, [pinned]);

  return (
    <section id="projects" aria-label="Projects" className="relative">
      {pinned ? <PinnedProjects key="pinned" /> : <StackedProjects key="stacked" />}
    </section>
  );
}
