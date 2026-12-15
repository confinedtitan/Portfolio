import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/gsap';

/**
 * Slow drifting mesh-gradient light on a tiny WebGL buffer, softened by a CSS blur.
 * Pools of cyan, violet and blue over a near-black base, plus film grain.
 * Draws only while on screen; with reduced motion it paints one still frame.
 */
const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uT;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 pool(vec2 uv, vec2 c, float r, vec3 col){
  float d = length((uv - c) * vec2(uRes.x / uRes.y, 1.0));
  return col * smoothstep(r, 0.0, d);
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float t = uT * 0.12;
  vec3 col = vec3(0.027, 0.03, 0.06);
  col += pool(uv, vec2(0.25 + 0.14 * sin(t * 1.1), 0.78 + 0.10 * cos(t * 0.9)), 0.75, vec3(0.02, 0.62, 0.78));
  col += pool(uv, vec2(0.78 + 0.12 * cos(t * 0.8), 0.62 + 0.14 * sin(t * 1.3)), 0.7, vec3(0.45, 0.28, 0.95));
  col += pool(uv, vec2(0.55 + 0.18 * sin(t * 0.7 + 2.0), 0.18 + 0.10 * cos(t * 1.2)), 0.8, vec3(0.10, 0.22, 0.75));
  col += pool(uv, vec2(0.40 + 0.10 * cos(t * 1.4), 0.55 + 0.08 * sin(t)), 0.28, vec3(0.62, 0.86, 1.0)) * 0.55;
  col += (hash(gl_FragCoord.xy + floor(uT * 12.0)) - 0.5) * 0.035;
  gl_FragColor = vec4(col * 0.72, 1.0);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
}

export default function MeshGradient({ className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
    if (!gl) return undefined;
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return undefined;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return undefined;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uT = gl.getUniformLocation(prog, 'uT');

    const still = prefersReducedMotion();
    let visible = false;
    let raf = 0;
    const t0 = performance.now();

    const size = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.max(2, Math.round(w / 5));
      canvas.height = Math.max(2, Math.round(h / 5));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    const draw = () => {
      gl.uniform1f(uT, still ? 6 : (performance.now() - t0) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = () => {
      if (!visible) return;
      draw();
      if (!still) raf = requestAnimationFrame(loop);
    };

    size();
    draw();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) loop();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(() => { size(); draw(); });
    ro.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  /* Overhang the panel on every side so the blur never pulls a dark fringe in from the edge. */
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`absolute pointer-events-none ${className}`}
      style={{ inset: -48, width: 'calc(100% + 96px)', height: 'calc(100% + 96px)', filter: 'blur(26px)' }}
    />
  );
}
