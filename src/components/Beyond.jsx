import { useRef } from 'react';
import { HiAcademicCap, HiUsers } from 'react-icons/hi';
import SectionTitle from './ui/SectionTitle';
import useGsapScope from '../lib/useGsapScope';
import { revealLines, revealUp, rise } from '../lib/reveal';
import { leadership, education } from '../data/portfolio';

/** Leadership + Education in one compact editorial band. Keeps both anchors. */
export default function Beyond() {
  const ref = useRef(null);

  useGsapScope(ref, ({ gsap, root }) => {
    root.querySelectorAll('[data-split]').forEach((el) => revealLines(el));
    revealUp(root.querySelectorAll('[data-reveal]'));
    gsap.utils.toArray('[data-edu]', root).forEach((row) => {
      gsap.fromTo(
        row.querySelector('[data-edu-line]'),
        { scaleX: 0, transformOrigin: 'left' },
        { scaleX: 1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 90%', once: true } },
      );
      rise(row.querySelectorAll('[data-bit]'), row, { y: 24, stagger: 0.08, duration: 0.8, start: 'top 88%' });
    });
  });

  return (
    <section id="leadership" ref={ref} className="py-28 lg:py-36 relative overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle index="05" eyebrow="Leadership & Education" title="Beyond the code" />

        <div className="grid lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* Leadership — stays in view while the education rows scroll past */}
          <article className="lg:col-span-5 lg:sticky lg:top-28" aria-labelledby="leadership-title">
            <div data-reveal className="flex items-center gap-3 text-cyan-400">
              <span className="flex h-11 w-11 items-center justify-center border border-white/10 bg-white/5">
                <HiUsers size={20} aria-hidden="true" />
              </span>
              <span className="text-xs tracking-[0.25em] uppercase">Leadership</span>
              <span className="ml-auto border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-[#94A3B8] whitespace-nowrap">
                {leadership.period}
              </span>
            </div>
            <h3 id="leadership-title" data-split className="font-heading text-3xl sm:text-4xl font-bold tracking-tight leading-[1.1] text-white mt-6">
              {leadership.title}
            </h3>
            <p data-reveal className="mt-2 text-cyan-400 font-medium">{leadership.org}</p>
            <p data-reveal className="mt-5 text-[#94A3B8] leading-relaxed">{leadership.description}</p>
            <div data-reveal className="mt-6 flex flex-wrap gap-2">
              <span className="bg-cyan-400/10 text-cyan-400 rounded-full px-3 py-1 text-sm font-medium">{leadership.tags[0]}</span>
              <span className="bg-purple-400/10 text-purple-400 rounded-full px-3 py-1 text-sm font-medium">{leadership.tags[1]}</span>
              <span className="bg-white/10 text-[#94A3B8] rounded-full px-3 py-1 text-sm font-medium">{leadership.tags[2]}</span>
            </div>
          </article>

          {/* Education */}
          <div id="education" className="lg:col-span-7">
            <p data-reveal className="flex items-center gap-3 text-purple-400 text-xs tracking-[0.25em] uppercase">
              <HiAcademicCap size={18} aria-hidden="true" /> Academic Background
            </p>
            <ol className="mt-6">
              {education.map((edu) => (
                <li key={edu.degree} data-edu className="relative py-8 sm:py-10">
                  <span data-edu-line className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-cyan-400/60 via-white/15 to-transparent" aria-hidden="true" />
                  <div className="grid sm:grid-cols-[9rem_1fr] gap-x-8 gap-y-3 items-baseline">
                    <p data-bit className="font-heading text-sm tabular-nums text-[#94A3B8]">{edu.period}</p>
                    <div data-bit>
                      <h3 className="font-heading text-2xl font-bold text-white leading-snug">{edu.degree}</h3>
                      <p className="mt-1 text-[#94A3B8]">
                        {edu.institution} <span className="text-white/30">·</span> {edu.location}
                      </p>
                      <p className={`mt-3 font-heading text-xl font-bold ${edu.current ? 'text-cyan-400' : 'text-purple-400'}`}>
                        {edu.score}
                      </p>
                      {edu.current && (
                        <span className="mt-3 inline-block bg-green-400/10 text-green-400 text-xs font-medium px-3 py-1 rounded-full">
                          Currently Enrolled
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
