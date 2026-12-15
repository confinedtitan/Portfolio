import { useRef } from 'react';
import { HiCode, HiCube, HiCog, HiDatabase, HiTranslate } from 'react-icons/hi';
import SectionTitle from './ui/SectionTitle';
import useGsapScope from '../lib/useGsapScope';
import { revealLines, revealUp, rise } from '../lib/reveal';
import { ScrollTrigger } from '../lib/gsap';
import { skillGroups } from '../data/portfolio';

const ICONS = {
  Languages: HiCode,
  Frameworks: HiCube,
  'Tools & DevOps': HiCog,
  Database: HiDatabase,
  'Spoken Languages': HiTranslate,
};
// Marquee carries the technical stack only; spoken languages live in the grid.
const techNames = skillGroups.filter((g) => g.title !== 'Spoken Languages').flatMap((g) => g.skills);
const rowA = techNames.filter((_, i) => i % 2 === 0);
const rowB = techNames.filter((_, i) => i % 2 === 1);
const SPANS = ['lg:col-span-2', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-3', 'lg:col-span-3'];

function MarqueeRow({ items, outline, rowRef }) {
  const list = (hidden) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((s) => (
        <li key={s} className="flex items-center">
          <span
            className={`font-heading font-bold tracking-tight whitespace-nowrap px-6 sm:px-10 text-5xl sm:text-7xl lg:text-8xl ${
              outline ? 'text-transparent [-webkit-text-stroke:1px_rgba(226,232,240,0.45)]' : 'text-white/90'
            }`}
          >
            {s}
          </span>
          <span className="h-2 w-2 rotate-45 bg-cyan-400/70" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="overflow-hidden">
      <div ref={rowRef} data-marquee-track className="flex w-max will-change-transform">
        {list(false)}
        {list(true)}
      </div>
    </div>
  );
}

export default function Skills() {
  const ref = useRef(null);

  useGsapScope(ref, ({ gsap, root }) => {
    root.querySelectorAll('[data-split]').forEach((el) => revealLines(el));
    revealUp(root.querySelectorAll('[data-reveal]'));

    // Marquee: endless drift, reversed on the second row, boosted by scroll speed,
    // and paused whenever it is off screen.
    const tracks = gsap.utils.toArray('[data-marquee-track]', root);
    const tweens = tracks.map((track, i) => {
      const dir = i % 2 === 0 ? -1 : 1;
      return gsap.fromTo(
        track,
        { xPercent: dir === -1 ? 0 : -50 },
        { xPercent: dir === -1 ? -50 : 0, duration: 38, ease: 'none', repeat: -1 },
      );
    });
    const strip = root.querySelector('[data-marquee]');
    ScrollTrigger.create({
      trigger: strip,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => tweens.forEach((t) => (self.isActive ? t.resume() : t.pause())),
      onUpdate: (self) => {
        const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 350, 5);
        tweens.forEach((t) => gsap.to(t, { timeScale: boost, duration: 0.2, overwrite: true }));
        gsap.to(tweens, { timeScale: 1, duration: 1.2, delay: 0.15, overwrite: 'auto' });
      },
    });

    gsap.utils.toArray('[data-group]', root).forEach((group) => {
      rise(group, group, { y: 40 });
      rise(group.querySelectorAll('[data-skill]'), group, { x: -16, y: 0, stagger: 0.05, duration: 0.6, start: 'top 84%', ease: 'power2.out' });
    });
  });

  return (
    <section id="skills" ref={ref} className="py-28 lg:py-36 relative overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle index="04" eyebrow="My Arsenal" title="Skills" />
      </div>

      <div data-marquee className="relative my-6 space-y-2 select-none motion-reduce:hidden" aria-hidden="true">
        <MarqueeRow items={rowA} />
        <MarqueeRow items={rowB} outline />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="grid gap-x-10 gap-y-14 lg:grid-cols-6">
          {skillGroups.map((group, i) => {
            const Icon = ICONS[group.title] ?? HiCode;
            return (
              <section key={group.title} data-group className={SPANS[i] ?? 'lg:col-span-2'} aria-label={group.title}>
                <div className="flex items-center gap-3 border-t border-cyan-400/50 pt-5">
                  <Icon size={20} className="text-cyan-400" aria-hidden="true" />
                  <h3 className="font-heading text-xl font-semibold text-white">{group.title}</h3>
                  <span className="ml-auto font-heading text-xs tabular-nums text-[#94A3B8]">
                    {String(group.skills.length).padStart(2, '0')}
                  </span>
                </div>
                <ul className="mt-4">
                  {group.skills.map((skill, j) => (
                    <li
                      key={skill}
                      data-skill
                      className="group flex items-center justify-between border-b border-white/10 py-3 text-[#CBD5E1] transition-all duration-300 hover:pl-3 hover:text-cyan-300 hover:border-cyan-400/40"
                    >
                      <span className="text-lg">{skill}</span>
                      <span className="font-heading text-[11px] tabular-nums text-white/25 transition-colors group-hover:text-cyan-400">
                        {String(j + 1).padStart(2, '0')}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}
