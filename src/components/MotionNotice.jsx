import { motionOptOut } from '../lib/gsap';

/**
 * Animations are on by default. When the OS asks for reduced motion (or the visitor already
 * opted out) this small button lets them switch off the animations (or back on).
 * The choice is stored in localStorage and read by lib/gsap.js on load.
 */
const systemReduced =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function MotionNotice() {
  if (!systemReduced && !motionOptOut) return null;

  const toggle = () => {
    try {
      if (motionOptOut) localStorage.removeItem('motionPref');
      else localStorage.setItem('motionPref', 'off');
    } catch { /* storage blocked: nothing to persist */ }
    window.location.reload();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="fixed left-4 bottom-4 z-50 max-w-[16rem] rounded-xl border border-white/15 bg-[#0A0A0F]/90 backdrop-blur px-4 py-3 text-left text-xs leading-snug text-[#CBD5E1] shadow-lg hover:border-cyan-400/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400 transition-colors"
    >
      {motionOptOut
        ? 'Animations are off. Click to turn them on.'
        : 'Animations are on. Your system prefers reduced motion: click to turn them off.'}
    </button>
  );
}
