import TechHeading from './TechHeading';

/**
 * Editorial section opener: indexed eyebrow + a TechText heading
 * (see ui/TechHeading.jsx). The heading text is also in the DOM, visually hidden.
 */
export default function SectionTitle({ index, eyebrow, title, className = '', as = 'h2', headingClass, fontSize }) {
  return (
    <header className={`mb-10 lg:mb-14 ${className}`}>
      <p className="flex items-center gap-4 text-cyan-400 text-xs tracking-[0.3em] uppercase" data-reveal>
        <span className="font-heading tabular-nums">{index}</span>
        <span className="h-px w-10 bg-cyan-400/50" aria-hidden="true" />
        <span>{eyebrow}</span>
      </p>
      <div className="mt-2 overflow-hidden">
        <TechHeading text={title} as={as} className={headingClass} fontSize={fontSize} />
      </div>
    </header>
  );
}
