import { useEffect, useRef, useState } from 'react';

/**
 * Giant two-line word drawn as SVG text, fitted to its box (xMinYMax meet) so it fills
 * whatever height is left. The whole word is a mailto link. Pointer over it opens an
 * "inspect" view: a soft circle swaps the filled letters for dotted outlines, with guide
 * lines and a coordinate readout following the pointer.
 */
const LINES = ['Say', 'hello.'];
const FS = 200;
const LEAD = 0.92;

export default function HelloWord({ href, label }) {
  const svgRef = useRef(null);
  const textRef = useRef(null);
  const holeRef = useRef(null);
  const ringRef = useRef(null);
  const guideH = useRef(null);
  const guideV = useRef(null);
  const readout = useRef(null);
  const [box, setBox] = useState({ w: 640, h: 400 });

  useEffect(() => {
    let off = false;
    const measure = () => {
      if (off || !textRef.current) return;
      const b = textRef.current.getBBox();
      setBox({ w: Math.ceil(b.x + b.width), h: Math.ceil(b.y + b.height) });
    };
    (document.fonts?.ready ?? Promise.resolve()).then(measure);
    return () => { off = true; };
  }, []);

  const R = box.w * 0.2;
  const set = (el, attrs) => el && Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));

  const move = (e) => {
    const svg = svgRef.current;
    const m = svg.getScreenCTM();
    if (!m) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    set(holeRef.current, { cx: pt.x, cy: pt.y, r: R });
    set(ringRef.current, { cx: pt.x, cy: pt.y, r: R });
    set(guideH.current, { y1: pt.y, y2: pt.y, x1: 0, x2: box.w });
    set(guideV.current, { x1: pt.x, x2: pt.x, y1: 0, y2: box.h });
    if (readout.current) {
      readout.current.setAttribute('x', pt.x + R * 0.75);
      readout.current.setAttribute('y', pt.y - R * 0.75);
      readout.current.textContent = `${Math.round(pt.x)}, ${Math.round(pt.y)}`;
    }
  };
  const toggle = (on) => {
    const display = on ? 'inline' : 'none';
    [ringRef, guideH, guideV, readout].forEach((r) => r.current && (r.current.style.display = display));
    if (!on) set(holeRef.current, { r: 0 });
  };

  return (
    <a
      href={href}
      aria-label={label}
      className="block w-full h-full min-h-[180px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300 rounded-lg"
      onPointerMove={move}
      onPointerEnter={() => toggle(true)}
      onPointerLeave={() => toggle(false)}
    >
      <svg ref={svgRef} viewBox={`0 0 ${box.w} ${box.h}`} preserveAspectRatio="xMinYMax meet" className="w-full h-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="hello-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.55" />
          </linearGradient>
          <mask id="hello-hole" maskUnits="userSpaceOnUse" x="-200" y="-200" width={box.w + 400} height={box.h + 400}>
            <rect x="-200" y="-200" width={box.w + 400} height={box.h + 400} fill="#fff" />
            <circle ref={holeRef} r="0" cx="0" cy="0" fill="#000" />
          </mask>
          <clipPath id="hello-clip">
            <circle ref={ringRef} r={R} cx="0" cy="0" style={{ display: 'none' }} />
          </clipPath>
        </defs>

        {/* Filled letters, with a hole under the pointer */}
        <g mask="url(#hello-hole)" fill="url(#hello-fill)" fontFamily="Syne, sans-serif" fontWeight="800" fontSize={FS} letterSpacing="-6">
          <text ref={textRef}>
            {LINES.map((l, i) => <tspan key={l} x="0" y={FS * 0.8 + i * FS * LEAD}>{l}</tspan>)}
          </text>
        </g>

        {/* Dotted outlines, only inside the circle */}
        <g clipPath="url(#hello-clip)" fill="none" stroke="#7dd3fc" strokeWidth="1.6" strokeDasharray="2 5" strokeLinecap="round" fontFamily="Syne, sans-serif" fontWeight="800" fontSize={FS} letterSpacing="-6">
          <text>
            {LINES.map((l, i) => <tspan key={l} x="0" y={FS * 0.8 + i * FS * LEAD}>{l}</tspan>)}
          </text>
        </g>

        <g stroke="#7dd3fc" strokeOpacity="0.35" strokeWidth="1">
          <line ref={guideH} style={{ display: 'none' }} />
          <line ref={guideV} style={{ display: 'none' }} />
        </g>
        <text ref={readout} fill="#7dd3fc" fontFamily="ui-monospace, monospace" fontSize="14" style={{ display: 'none' }} />
      </svg>
    </a>
  );
}
