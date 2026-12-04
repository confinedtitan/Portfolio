const CORNER_POSITIONS = [
  { key: 'topLeft', className: 'left-0 top-0 -translate-x-1/2 -translate-y-1/2' },
  { key: 'topRight', className: 'right-0 top-0 translate-x-1/2 -translate-y-1/2' },
  { key: 'bottomLeft', className: 'left-0 bottom-0 -translate-x-1/2 translate-y-1/2' },
  { key: 'bottomRight', className: 'right-0 bottom-0 translate-x-1/2 translate-y-1/2' },
];

const EDGE_POSITIONS = [
  { key: 'topMid', className: 'left-1/2 top-0 -translate-x-1/2 -translate-y-1/2' },
  { key: 'bottomMid', className: 'left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2' },
  { key: 'leftMid', className: 'left-0 top-1/2 -translate-x-1/2 -translate-y-1/2' },
  { key: 'rightMid', className: 'right-0 top-1/2 translate-x-1/2 -translate-y-1/2' },
];

export function PlusMark({ className = '', colorClass = 'text-cyan-400' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`pointer-events-none absolute z-20 h-3.5 w-3.5 ${colorClass} ${className}`}
    >
      <path
        d="M12 4v16M4 12h16"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CornerPluses({
  topLeft = true,
  topRight = true,
  bottomLeft = true,
  bottomRight = true,
  edges = false,
  topMid = false,
  bottomMid = false,
  leftMid = false,
  rightMid = false,
  colorClass = 'text-cyan-400',
}) {
  const cornerEnabled = { topLeft, topRight, bottomLeft, bottomRight };
  const edgeEnabled = {
    topMid: edges || topMid,
    bottomMid: edges || bottomMid,
    leftMid: edges || leftMid,
    rightMid: edges || rightMid,
  };

  return (
    <>
      {CORNER_POSITIONS.filter((pos) => cornerEnabled[pos.key]).map((pos) => (
        <PlusMark key={pos.key} className={pos.className} colorClass={colorClass} />
      ))}
      {EDGE_POSITIONS.filter((pos) => edgeEnabled[pos.key]).map((pos) => (
        <PlusMark key={pos.key} className={pos.className} colorClass={colorClass} />
      ))}
    </>
  );
}

export function EdgePluses({ position = 'top', colorClass = 'text-cyan-400' }) {
  const yClass = position === 'bottom' ? 'bottom-0 translate-y-1/2' : 'top-0 -translate-y-1/2';
  return (
    <>
      <PlusMark className={`left-0 -translate-x-1/2 ${yClass}`} colorClass={colorClass} />
      <PlusMark className={`right-0 translate-x-1/2 ${yClass}`} colorClass={colorClass} />
    </>
  );
}
