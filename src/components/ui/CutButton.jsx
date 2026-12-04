const VARIANT_STYLES = {
  primary: {
    outer: 'bg-cyan-400 hover:bg-cyan-300',
    inner: 'bg-cyan-500 hover:bg-cyan-400 text-[#0A0A0F] font-semibold',
  },
  outline: {
    outer: 'bg-cyan-500/60 hover:bg-cyan-400',
    inner: 'bg-[#0A0A0F] hover:bg-cyan-500/10 text-cyan-400 font-semibold',
  },
  subtle: {
    outer: 'bg-white/15 hover:bg-cyan-400/60',
    inner: 'bg-[#0A0A0F] hover:bg-white/10 text-[#CBD5E1] hover:text-cyan-400 font-medium',
  },
};

const SIZE_STYLES = {
  sm: { outer: 'h-9', inner: 'px-4 text-xs' },
  md: { outer: 'h-10', inner: 'px-5 text-sm' },
  lg: { outer: 'h-12', inner: 'px-6 text-sm' },
  icon: { outer: 'h-10 w-10', inner: 'px-0' },
  'icon-lg': { outer: 'h-12 w-12', inner: 'px-0' },
};

export default function CutButton({
  children,
  variant = 'outline',
  size = 'md',
  cut = '9px',
  fullWidth = false,
  href,
  type = 'button',
  className = '',
  wrapperClassName = '',
  style,
  ...props
}) {
  const v = VARIANT_STYLES[variant] ?? VARIANT_STYLES.outline;
  const s = SIZE_STYLES[size] ?? SIZE_STYLES.md;
  const cutStyle = { '--cut': cut, ...style };
  const widthClass = fullWidth ? 'w-full' : '';

  const innerClasses = `inline-flex items-center justify-center gap-2 tracking-wide transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 h-full w-full cut-clip disabled:opacity-60 disabled:cursor-not-allowed ${s.inner} ${className}`;

  return (
    <span
      style={cutStyle}
      className={`inline-flex p-px cut-clip transition-colors duration-200 ${s.outer} ${v.outer} ${widthClass} ${wrapperClassName}`}
    >
      {href ? (
        <a href={href} style={cutStyle} className={innerClasses} {...props}>
          {children}
        </a>
      ) : (
        <button type={type} style={cutStyle} className={innerClasses} {...props}>
          {children}
        </button>
      )}
    </span>
  );
}
