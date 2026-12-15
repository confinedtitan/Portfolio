import { useRef } from 'react';
import Stack from './Stack';
import SectionTitle from './ui/SectionTitle';
import useGsapScope from '../lib/useGsapScope';
import { revealLines, scrubWords, countUp, rise } from '../lib/reveal';
import { about } from '../data/portfolio';
import photo1 from '../assets/photo1.webp';
import photo2 from '../assets/photo2.webp';
import photo3 from '../assets/photo3.webp';
import photo4 from '../assets/photo4.webp';

const stackImages = [photo1, photo2, photo3, photo4];
const { headline, paragraphs, stats } = about;

export default function About() {
  const ref = useRef(null);

  useGsapScope(ref, ({ gsap, root, desktop }) => {
    // Section title keeps its one-time line reveal; the About copy is scroll-linked.
    root.querySelectorAll('[data-split]:not([data-scrub])').forEach((el) => revealLines(el));
    root.querySelectorAll('[data-scrub]').forEach((el, i) => scrubWords(el, i === 0 ? { start: 'top 88%', end: 'bottom 62%' } : {}));
    gsap.fromTo(
      root.querySelector('[data-photo-inner]'),
      { scale: 0.82, rotate: -5, opacity: 0.3 },
      {
        scale: 1,
        rotate: 0,
        opacity: 1,
        ease: 'none',
        scrollTrigger: { trigger: root.querySelector('[data-photos]'), start: 'top 92%', end: 'top 35%', scrub: 0.6 },
      },
    );
    root.querySelectorAll('[data-count]').forEach((el) => countUp(el));
    rise(root.querySelectorAll('[data-stat]'), root.querySelector('[data-stats]'), { y: 24, stagger: 0.1, duration: 0.8, start: 'top 92%' });
    gsap.fromTo(
      root.querySelector('[data-rule]'),
      { scaleX: 0, transformOrigin: 'left' },
      { scaleX: 1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: root.querySelector('[data-stats]'), start: 'top 94%', once: true } },
    );
    if (desktop) {
      gsap.fromTo(
        root.querySelector('[data-photos]'),
        { yPercent: 6 },
        { yPercent: -6, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    }
  });

  return (
    <section id="about" ref={ref} className="py-28 lg:py-36 relative overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle index="01" eyebrow="Who I Am" title="About Me" />

        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div data-photos className="lg:col-span-5 flex justify-center will-change-transform">
            <div data-photo-inner className="w-[300px] h-[360px] sm:w-[440px] sm:h-[420px]" style={{ perspective: 1000 }}>
              <Stack
                randomRotation={false}
                sensitivity={180}
                sendToBackOnClick={true}
                cards={stackImages.map((src, i) => (
                  <div
                    key={i}
                    className="w-full h-full p-[2px] bg-gradient-to-br from-cyan-400 to-purple-500 rounded-2xl"
                    style={{ boxShadow: '0 0 30px rgba(6,182,212,0.25)' }}
                  >
                    <div className="w-full h-full rounded-[14px] overflow-hidden bg-black">
                      <img src={src} alt={`Activity ${i + 1}`} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                    </div>
                  </div>
                ))}
                autoplay
                autoplayDelay={3500}
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <h3 data-split data-scrub className="font-heading text-3xl sm:text-4xl xl:text-5xl font-bold leading-[1.08] tracking-tight text-white">
              {headline}
            </h3>
            <div className="mt-8 space-y-5 max-w-2xl">
              {paragraphs.map((p) => (
                <p key={p.slice(0, 24)} data-scrub className="text-[#94A3B8] text-base sm:text-lg leading-relaxed">
                  {p}
                </p>
              ))}
            </div>

            <div data-stats className="relative mt-12">
              <span data-rule className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-cyan-400/60 via-white/15 to-transparent" aria-hidden="true" />
              <dl className="grid grid-cols-2 gap-x-6 gap-y-8 pt-8">
                {stats.map((s) => (
                  <div key={s.label} data-stat>
                    <dt className="sr-only">{s.label}</dt>
                    <dd>
                      <span data-count={s.number} className="block font-heading text-5xl sm:text-6xl font-bold text-white tabular-nums leading-none">
                        {s.number}
                      </span>
                      <span className="block mt-2 text-sm text-[#94A3B8] max-w-[16rem]">{s.label}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
