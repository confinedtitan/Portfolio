import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { getLenis } from '../lib/lenis';

/**
 * Scroll-driven neural network behind the content (the hero keeps Etherfluid to itself:
 * this fades in as you leave it).
 *  - nodes drift on their own and parallax with scroll depth
 *  - scroll speed pulls nodes toward the active section's focus point and fires more signals
 *  - each section lights a different cluster in its own accent colour
 * One 2D canvas, drawn only while visible, DPR capped, node count scaled to the screen.
 */
const THEMES = {
  hero: { c: [6, 182, 212], f: [0.5, 0.5] },
  about: { c: [6, 182, 212], f: [0.22, 0.5] },
  experience: { c: [139, 92, 246], f: [0.74, 0.5] },
  projects: { c: [244, 63, 94], f: [0.5, 0.42] },
  skills: { c: [6, 182, 212], f: [0.3, 0.55] },
  leadership: { c: [16, 185, 129], f: [0.7, 0.5] },
  contact: { c: [139, 92, 246], f: [0.5, 0.6] },
};

const rand = (a, b) => a + Math.random() * (b - a);

export default function NeuralConstellation() {
  const ref = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return undefined;

    const mobile = window.innerWidth < 768;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let nodes = [];
    const pulses = [];
    const color = [6, 182, 212];
    const focus = [0.5, 0.5];
    let theme = THEMES.hero;
    let lastY = window.scrollY;
    let boost = 0;
    let fade = -1;
    let last = performance.now();
    let visible = !document.hidden;
    const onVis = () => { visible = !document.hidden; };
    document.addEventListener('visibilitychange', onVis);

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const count = Math.round(Math.min(110, Math.max(26, (W * H) / (mobile ? 11000 : 13000))));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random(),
        y: Math.random(),
        z: rand(0.35, 1),
        vx: rand(-0.004, 0.004),
        vy: rand(-0.004, 0.004),
        ph: Math.random() * 6.28,
      }));
    };
    build();
    window.addEventListener('resize', build);

    const link = mobile ? 130 : 190;

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const y = window.scrollY;
      const vh = window.innerHeight || 1;

      // Fade in after the hero.
      const f = Math.min(1, Math.max(0, (y / vh - 0.35) / 0.65));
      const op = f * f * (3 - 2 * f);
      if (Math.abs(op - fade) > 0.002) {
        canvas.style.opacity = String(op);
        fade = op;
      }
      if (op < 0.01 || !visible) return;

      const lenis = getLenis();
      const vel = lenis ? lenis.velocity : (y - lastY) / Math.max(dt, 0.001) / 60;
      lastY = y;
      boost += (Math.min(Math.abs(vel) / 30, 1) - boost) * 0.08;

      const key = document.querySelector('.ambient')?.dataset.theme;
      theme = THEMES[key] ?? theme;
      for (let i = 0; i < 3; i++) color[i] += (theme.c[i] - color[i]) * 0.04;
      focus[0] += (theme.f[0] - focus[0]) * 0.03;
      focus[1] += (theme.f[1] - focus[1]) * 0.03;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const fx = focus[0] * W;
      const fy = focus[1] * H;
      const R = Math.max(W, H) * 0.42;
      const pts = nodes.map((n) => {
        n.x += n.vx * dt * (1 + boost * 3);
        n.y += n.vy * dt * (1 + boost * 3);
        if (n.x < -0.05 || n.x > 1.05) n.vx *= -1;
        if (n.y < -0.05 || n.y > 1.05) n.vy *= -1;
        let px = n.x * W;
        // Parallax with scroll depth, wrapped so the field never runs out.
        let py = (((n.y * H - y * 0.28 * n.z) % (H + 80)) + (H + 80)) % (H + 80) - 40;
        // Fast scrolling draws nodes toward the section's focus point.
        const dx = fx - px;
        const dy = fy - py;
        px += dx * boost * 0.09 * n.z;
        py += dy * boost * 0.09 * n.z;
        const d = Math.hypot(dx, dy);
        const glow = Math.max(0, 1 - d / R);
        return { px, py, z: n.z, glow, ph: n.ph };
      });

      const [r, g, b] = color.map(Math.round);
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].px - pts[j].px;
          const dy = pts[i].py - pts[j].py;
          const d2 = dx * dx + dy * dy;
          if (d2 > link * link) continue;
          const t = 1 - Math.sqrt(d2) / link;
          const lit = (pts[i].glow + pts[j].glow) / 2;
          const a = t * (0.2 + lit * 0.55) * Math.min(1, pts[i].z + 0.25);
          ctx.strokeStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(pts[i].px, pts[i].py);
          ctx.lineTo(pts[j].px, pts[j].py);
          ctx.stroke();
        }
      }

      for (const p of pts) {
        const tw = 0.75 + 0.25 * Math.sin(now / 900 + p.ph);
        const a = (0.4 + p.glow * 0.6) * Math.min(1, p.z + 0.2) * tw;
        ctx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.px, p.py, (1.4 + p.glow * 2.4) * (0.7 + p.z * 0.6), 0, 6.283);
        ctx.fill();
        if (p.glow > 0.55) {
          ctx.fillStyle = `rgba(${r},${g},${b},${(a * 0.12).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.px, p.py, 9 + p.glow * 8, 0, 6.283);
          ctx.fill();
        }
      }

      // Signals travelling along links; more of them while scrolling.
      if (pulses.length < 14 && Math.random() < 0.03 + boost * 0.25) {
        const a = Math.floor(Math.random() * pts.length);
        let best = -1;
        let bd = link * link;
        for (let j = 0; j < pts.length; j++) {
          if (j === a) continue;
          const d2 = (pts[a].px - pts[j].px) ** 2 + (pts[a].py - pts[j].py) ** 2;
          if (d2 < bd && Math.random() < 0.5) { bd = d2; best = j; }
        }
        if (best >= 0) pulses.push({ a, b: best, t: 0, s: rand(0.5, 1.1) });
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += dt * p.s;
        const A = pts[p.a];
        const B = pts[p.b];
        if (!A || !B || p.t >= 1) { pulses.splice(i, 1); continue; }
        const x = A.px + (B.px - A.px) * p.t;
        const yy = A.py + (B.py - A.py) * p.t;
        ctx.fillStyle = `rgba(255,255,255,${(0.85 * Math.sin(p.t * Math.PI)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, yy, 1.8, 0, 6.283);
        ctx.fill();
      }
    };

    const tick = () => frame(performance.now());
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('resize', build);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="fixed inset-0 h-full w-full pointer-events-none"
      style={{ zIndex: -1, opacity: 0 }}
    />
  );
}
