import TechText from '../TechText';

/**
 * Section heading drawn by React Bits' TechText: solid letters that turn into dotted
 * outlines under the pointer (and on their own, slowly, when nobody is hovering).
 * Real text for assistive tech and search lives in a visually hidden element.
 * The canvas is shifted left by the component's 5% inner margin so the ink lines up
 * with the eyebrow row above it.
 */
const PROPS = {
  fontFamily: "'Syne', sans-serif",
  fontWeight: 700,
  letterSpacing: -0.02,
  color: '#F1F5F9',
  accentColor: '#22D3EE',
  align: 'left',
  reveal: 'letter',
  dashLength: 4,
  dashGap: 2,
  specks: 12,
  intro: 'type',
  introDuration: 1.3,
  clickKick: true,
  guides: false,
};

export default function TechHeading({ text, as: Tag = 'h2', fontSize = 92, className, children }) {
  const box = className ?? 'h-[88px] sm:h-[112px] lg:h-[132px]';
  return (
    <>
      <Tag className="sr-only">{text}</Tag>
      <div aria-hidden="true" className={`relative ${box}`} style={{ width: '105.3%', marginLeft: '-5%' }}>
        <TechText text={text} fontSize={fontSize} {...PROPS} />
      </div>
      {children}
    </>
  );
}
