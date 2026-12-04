import TechText from '../TechText';

export default function SectionHeading({ eyebrow, text, className = 'mb-16' }) {
  return (
    <div className={`text-center ${className}`}>
      {eyebrow && (
        <p className="text-cyan-400 font-medium tracking-widest text-sm uppercase mb-1">
          {eyebrow}
        </p>
      )}
      <h2 className="sr-only">{text}</h2>
      <div className="w-full h-[96px] sm:h-[116px] md:h-[132px] relative mx-auto">
        <TechText
          text={text}
          fontFamily="'Syne', sans-serif"
          fontWeight={700}
          fontSize={76}
          letterSpacing={-0.02}
          color="#F1F5F9"
          accentColor="#22D3EE"
          reveal="letter"
          dashLength={4}
          dashGap={2}
          specks={15}
          intro="none"
          introDuration={2}
          clickKick
          guides={false}
        />
      </div>
      <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-purple-500 mx-auto mt-1 rounded-full" />
    </div>
  );
}
