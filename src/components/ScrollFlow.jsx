import { useEffect, useRef } from 'react';
import { gsap, MQ } from '../lib/gsap';
import { getLenis } from '../lib/lenis';

/**
 * Scroll-driven fluid: a domain-warped noise field (the same family of look as the
 * hero's Etherfluid) whose flow is moved by the scrollbar instead of the cursor.
 *  - position along the page advances the flow
 *  - scroll speed pushes extra turbulence in, then it relaxes
 *  - it fades in as you leave the hero, so Etherfluid stays the hero's own effect
 * Raw WebGL (no three.js), rendered at a fraction of screen size, and it only draws
 * on frames where the scroll actually changed — zero cost while the page is still.
 */
const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uFlow;
uniform float uWarp;
uniform float uSwirl;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 4; i++){ s += a * noise(p); p = p * 2.02 + vec2(17.1, 9.7); a *= 0.5; }
  return s;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 2.4;
  float c = cos(uSwirl), s = sin(uSwirl);
  p = mat2(c, -s, s, c) * p;
  float t = uFlow;
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - vec2(t * 0.7, 0.0)));
  vec2 r = vec2(fbm(p + uWarp * q + vec2(1.7, 9.2) + 0.6 * t),
                fbm(p + uWarp * q + vec2(8.3, 2.8) - 0.4 * t));
  float f = fbm(p + uWarp * r);
  vec3 cyan = vec3(0.024, 0.714, 0.831);
  vec3 violet = vec3(0.545, 0.361, 0.965);
  vec3 col = mix(cyan, violet, clamp(r.x * 1.5, 0.0, 1.0));
  float glow = pow(clamp(f, 0.0, 1.0), 3.2) * 1.5;
  gl_FragColor = vec4(col * glow, 1.0);
}`;

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
}

export default function ScrollFlow() {
  const canvasRef = useRef(null);

  useEffect(() => {
    // Reduced motion: keep the calm CSS ambient layer only.
    if (!window.matchMedia(MQ.motionOk).matches) return undefined;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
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

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uFlow = gl.getUniformLocation(prog, 'uFlow');
    const uWarp = gl.getUniformLocation(prog, 'uWarp');
    const uSwirl = gl.getUniformLocation(prog, 'uSwirl');

    const scale = window.innerWidth < 768 ? 0.22 : 0.3;
    const resize = () => {
      canvas.width = Math.max(2, Math.round(window.innerWidth * scale));
      canvas.height = Math.max(2, Math.round(window.innerHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      dirty = true;
    };

    let dirty = true;
    let flow = window.scrollY;
    let warp = 3.0;
    let lastY = window.scrollY;
    let fade = -1;

    const tick = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const lenis = getLenis();
      const vel = lenis ? lenis.velocity : y - lastY;
      lastY = y;

      // Fade in after the hero so Etherfluid owns the first screen.
      const f = Math.min(1, Math.max(0, (y / vh - 0.35) / 0.65));
      const op = f * f * (3 - 2 * f) * 0.6;
      if (Math.abs(op - fade) > 0.002) {
        canvas.style.opacity = String(op);
        fade = op;
      }
      if (op < 0.01) return; // hero on screen: draw nothing

      const targetWarp = 3.0 + Math.min(Math.abs(vel) / 45, 1) * 1.8;
      const nextFlow = flow + (y - flow) * 0.08;
      const nextWarp = warp + (targetWarp - warp) * 0.06;
      if (Math.abs(nextFlow - flow) > 0.05 || Math.abs(nextWarp - warp) > 0.002 || dirty) {
        flow = nextFlow;
        warp = nextWarp;
        dirty = false;
        gl.uniform1f(uFlow, (flow / vh) * 0.32);
        gl.uniform1f(uWarp, warp);
        gl.uniform1f(uSwirl, (flow / vh) * 0.05);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    gsap.ticker.add(tick);
    return () => {
      window.removeEventListener('resize', resize);
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 h-full w-full pointer-events-none"
      style={{ zIndex: -1, opacity: 0, mixBlendMode: 'screen' }}
    />
  );
}
