import { useEffect, useLayoutEffect, useRef } from 'react';
import { HiBriefcase, HiLightningBolt } from 'react-icons/hi';
import SectionTitle from './ui/SectionTitle';
import useGsapScope from '../lib/useGsapScope';
import useMediaQuery from '../lib/useMediaQuery';
import { gsap, ScrollTrigger, MQ } from '../lib/gsap';
import { revealLines, revealUp, rise } from '../lib/reveal';
import { experiences } from '../data/portfolio';

const ICONS = { edainfront: HiBriefcase, hackathons: HiLightningBolt };
const TONES = {
  cyan: { text: 'text-cyan-400', dot: 'bg-cyan-400', ring: 'border-cyan-400', glow: 'rgba(6,182,212,0.55)', hex: '#06b6d4' },
  purple: { text: 'text-purple-400', dot: 'bg-purple-400', ring: 'border-purple-400', glow: 'rgba(139,92,246,0.55)', hex: '#8b5cf6' },
};
const toneOf = (e) => TONES[e.color] ?? TONES.cyan;
const N = experiences.length;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeOut = (t) => 1 - (1 - t) ** 3;

const DRAWN_QUERY = `${MQ.desktop} and (min-height: 640px) and ${MQ.motionOk}`;

/* One S-curve leg per role, joined end to start, in a 600 x 720 box. */
const LEGS = [
  'M300 50 C 560 110, 560 290, 300 360',
  'M300 360 C 40 430, 40 610, 300 670',
];
const NODES = [[300, 50], [300, 360], [300, 670]];

/* ---------- Desktop + motion: the path inks itself as you scroll ---------- */
function DrawnPath() {
  const outerRef = useRef(null);

  useLayoutEffect(() => {
    const outer = outerRef.current;
    const legs = [...outer.querySelectorAll('[data-leg]')];
    const nodes = [...outer.querySelectorAll('[data-node]')];
    const texts = [...outer.querySelectorAll('[data-step]')];
    const bars = [...outer.querySelectorAll('[data-bar]')];
    const rider = outer.querySelector('[data-rider]');
    const lengths = legs.map((l) => l.getTotalLength());
    legs.forEach((l, i) => gsap.set(l, { strokeDasharray: lengths[i], strokeDashoffset: lengths[i] }));
    gsap.set(texts, { opacity: 0, y: 24 });

    const paint = (p) => {
      const u = clamp01((p - 0.05) / 0.9) * N; // 0..N across the whole stage
      const active = Math.min(N - 1, Math.floor(u));
      legs.forEach((leg, i) => {
        const k = easeOut(clamp01(u - i));
        leg.style.strokeDashoffset = String(lengths[i] * (1 - k));
        if (i === active) {
          const pt = leg.getPointAtLength(lengths[i] * k);
          rider.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
        }
      });
      nodes.forEach((n, i) => {
        const lit = u >= i - 0.001 && (i === 0 ? p > 0.02 : true);
        n.style.opacity = lit ? '1' : '0.25';
        n.style.transform = lit ? 'scale(1)' : 'scale(0.7)';
      });
      texts.forEach((t, i) => {
        const local = u - i; // 0..1 while this role's leg draws
        const inn = clamp01(local / 0.22);
        const out = i === N - 1 ? 0 : clamp01((local - 0.82) / 0.18);
        const o = Math.min(inn, 1 - out);
        t.style.opacity = String(o);
        t.style.transform = `translateY(${(1 - inn) * 24 - out * 18}px)`;
        t.style.pointerEvents = o > 0.5 ? 'auto' : 'none';
      });
      bars.forEach((b, i) => { b.style.transform = `scaleX(${clamp01(u - i)})`; });
    };
    paint(0);

    const st = ScrollTrigger.create({
      trigger: outer,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => paint(self.progress),
      onRefresh: (self) => paint(self.progress),
    });
    return () => st.kill();
  }, []);

  return (
    <div ref={outerRef} style={{ height: `${100 + N * 85}vh` }} className="relative">
      <div className="sticky top-0 h-screen flex flex-col justify-center pt-20 pb-6 overflow-hidden">
        {/* Title lives inside the pinned stage so it stays on screen with the content (like Projects). */}
        <div className="relative w-full max-w-6xl mx-auto px-8">
          <SectionTitle index="02" eyebrow="Where I've Worked" title="Experience" className="!mb-2" headingClass="h-[76px] xl:h-[92px]" fontSize={76} />
        </div>
        <div className="relative w-full max-w-6xl mx-auto px-8 grid grid-cols-12 gap-10 items-center flex-1 min-h-0">
          {/* Role copy, one at a time */}
          <div className="col-span-6 relative h-full max-h-[28rem]">
            {experiences.map((exp) => {
              const t = toneOf(exp);
              return (
                <article key={exp.id} data-step className="absolute inset-0 flex flex-col justify-center">
                  <p className="font-heading text-xl text-white">{exp.date}</p>
                  <p className={`mt-1 text-xs tracking-[0.25em] uppercase ${t.text}`}>{exp.type}</p>
                  <h3 className="mt-6 font-heading text-4xl xl:text-5xl font-bold tracking-tight text-white leading-[1.05]">{exp.title}</h3>
                  <p className={`mt-3 text-lg font-medium ${t.text}`}>{exp.company}</p>
                  <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
                    {exp.bullets.map((b) => (
                      <li key={b} className="flex gap-4 py-3.5 text-[#94A3B8] leading-relaxed">
                        <span className={`mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full ${t.dot}`} aria-hidden="true" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>

          {/* The path */}
          <div className="col-span-6 flex flex-col items-center">
            <svg viewBox="0 0 600 720" className="w-full max-h-[52vh]" role="img" aria-label="A route that connects my internship and hackathon roles.">
              <g fill="none" stroke="#fff" strokeOpacity="0.1" strokeWidth="1.5" strokeDasharray="3 7">
                {LEGS.map((d) => <path key={d} d={d} />)}
              </g>
              <g fill="none" strokeWidth="3" strokeLinecap="round">
                {LEGS.map((d, i) => (
                  <path key={d} data-leg d={d} stroke={toneOf(experiences[i]).hex} style={{ filter: `drop-shadow(0 0 8px ${toneOf(experiences[i]).glow})` }} />
                ))}
              </g>
              {NODES.map(([x, y], i) => {
                const exp = experiences[Math.min(i, N - 1)];
                return (
                  <g key={i} data-node style={{ transformOrigin: `${x}px ${y}px`, transformBox: 'view-box', transition: 'opacity .4s, transform .4s' }}>
                    <circle cx={x} cy={y} r="14" fill="#0A0A0F" stroke={toneOf(exp).hex} strokeWidth="2.5" />
                    <circle cx={x} cy={y} r="5" fill={toneOf(exp).hex} />
                  </g>
                );
              })}
              <g data-rider>
                <circle r="16" fill="#fff" opacity="0.14" />
                <circle r="6" fill="#fff" />
              </g>
            </svg>
            <div className="mt-2 flex gap-2" aria-hidden="true">
              {experiences.map((e) => (
                <span key={e.id} className="h-1 w-14 bg-white/10 overflow-hidden">
                  <span data-bar className="block h-full origin-left" style={{ background: toneOf(e).hex, transform: 'scaleX(0)' }} />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Mobile / tablet / reduced motion: the readable timeline ---------- */
function TimelineList() {
  const ref = useRef(null);

  useGsapScope(ref, ({ gsap: g, root }) => {
    const timeline = root.querySelector('[data-timeline]');
    g.fromTo(
      root.querySelector('[data-spine-fill]'),
      { scaleY: 0 },
      { scaleY: 1, ease: 'none', scrollTrigger: { trigger: timeline, start: 'top 65%', end: 'bottom 70%', scrub: 0.4 } },
    );
    root.querySelectorAll('[data-entry]').forEach((entry) => {
      const dot = entry.querySelector('[data-dot]');
      g.set(dot, { scale: 0.6, opacity: 0.35 });
      g.to(dot, {
        scale: 1,
        opacity: 1,
        duration: 0.5,
        ease: 'back.out(2)',
        scrollTrigger: { trigger: entry, start: 'top 65%', toggleActions: 'play none none reverse' },
      });
      rise(entry.querySelectorAll('[data-bit]'), entry, { y: 28, duration: 0.8, stagger: 0.09, start: 'top 82%' });
    });
  });

  return (
    <div ref={ref} className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div data-timeline className="relative">
        <span className="absolute left-[19px] lg:left-[calc(240px+19px)] top-2 bottom-2 w-px bg-white/10" aria-hidden="true" />
        <span
          data-spine-fill
          className="absolute left-[19px] lg:left-[calc(240px+19px)] top-2 bottom-2 w-px origin-top bg-gradient-to-b from-cyan-400 via-purple-400 to-purple-400/20"
          aria-hidden="true"
        />
        <ol className="space-y-16 lg:space-y-24">
          {experiences.map((exp) => {
            const Icon = ICONS[exp.id];
            const t = toneOf(exp);
            return (
              <li key={exp.id} data-entry className="relative grid lg:grid-cols-[240px_1fr] gap-x-12 pl-14 lg:pl-0">
                <div data-bit className="lg:text-right lg:pr-14 mb-4 lg:mb-0 lg:sticky lg:top-28 lg:self-start">
                  <p className="font-heading text-2xl text-white leading-tight">{exp.date}</p>
                  <p className={`mt-2 text-xs tracking-[0.25em] uppercase ${t.text}`}>{exp.type}</p>
                </div>
                <span
                  data-dot
                  className={`absolute left-0 lg:left-[240px] top-0.5 flex h-10 w-10 items-center justify-center rounded-full border-2 bg-[#0A0A0F] ${t.ring} ${t.text}`}
                  style={{ boxShadow: `0 0 22px ${t.glow}` }}
                  aria-hidden="true"
                >
                  <Icon size={16} />
                </span>
                <div className="lg:pl-14">
                  <h3 data-bit className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">{exp.title}</h3>
                  <p data-bit className={`mt-2 text-lg font-medium ${t.text}`}>{exp.company}</p>
                  <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
                    {exp.bullets.map((b) => (
                      <li key={b} data-bit className="flex gap-4 py-4 text-[#94A3B8] leading-relaxed">
                        <span className={`mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full ${t.dot}`} aria-hidden="true" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export default function Experience() {
  const ref = useRef(null);
  const drawn = useMediaQuery(DRAWN_QUERY);

  useGsapScope(ref, ({ root }) => {
    root.querySelectorAll('[data-split]').forEach((el) => revealLines(el));
    revealUp(root.querySelectorAll('[data-reveal]'));
  });

  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 50);
    return () => clearTimeout(t);
  }, [drawn]);

  return (
    <section id="experience" aria-label="Experience" className="relative">
      {!drawn && (
        <div ref={ref} className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 lg:pt-36">
          <SectionTitle index="02" eyebrow="Where I've Worked" title="Experience" />
        </div>
      )}
      <div className={drawn ? '' : 'pb-28 lg:pb-36'}>
        {drawn ? <DrawnPath key="drawn" /> : <TimelineList key="list" />}
      </div>
    </section>
  );
}
