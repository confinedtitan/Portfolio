import { motionForced } from '../lib/gsap';

/**
 * Shown only when the OS asks for reduced motion. Animations stay off by default
 * (accessibility), but the visitor can opt in to the full experience here.
 * The choice is stored in localStorage and read by lib/gsap.js on load.
 */
const systemReduced =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function MotionNotice() {
  if (!systemReduced) return null;

  const toggle = () => {
    try {
      if (motionForced) localStorage.removeItem('forceMotion');
      else localStorage.setItem('forceMotion', '1');
    } catch { /* storage blocked: nothing to persist */ }
    window.location.reload();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="fixed left-4 bottom-4 z-50 max-w-[16rem] rounded-xl border border-white/15 bg-[#0A0A0F]/90 backdrop-blur px-4 py-3 text-left text-xs leading-snug text-[#CBD5E1] shadow-lg hover:border-cyan-400/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400 transition-colors"
    >
      {motionForced
        ? 'Animations are on. Click to go back to reduced motion.'
        : 'Your system has reduced motion on, so animations are off. Click to turn them on.'}
    </button>
  );
}
