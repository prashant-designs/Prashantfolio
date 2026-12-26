import { useEffect, useRef, useState } from 'react';

/* Scroll position of one section as a smooth 0-1 number.

   The value is eased towards the real scroll position every frame, so a
   wheel notch glides instead of stepping. It is written to the element as
   --p for CSS to use, handed to onFrame for canvas drawing, and turned into
   a whole-number step for anything that switches rather than moves.

     pin   0 when the section's top reaches the top of the view, 1 when its
           bottom reaches the bottom (a tall section with a sticky stage)
     exit  0 at rest at the top, 1 once scrolled fully past
     view  0 as it enters from below, 1 as it leaves above

   The loop only runs while the section is near the view. Under reduced
   motion the easing is off and the value follows the scroll exactly. */

const clamp = (n) => Math.min(1, Math.max(0, n));

const RANGE = {
  pin: (r, top, h) => (top - r.top) / Math.max(1, r.height - h),
  exit: (r, top) => (top - r.top) / r.height,
  view: (r, top, h) => (top + h - r.top) / (r.height + h),
};

export default function useScene({ steps = 1, range = 'pin', onFrame } = {}) {
  const ref = useRef(null);
  const frame = useRef(onFrame);
  const [step, setStep] = useState(0);
  useEffect(() => { frame.current = onFrame; });

  useEffect(() => {
    const el = ref.current;
    const panel = el?.closest('.ovl-panel');
    if (!panel) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let cur = null;

    const tick = (now) => {
      const p = panel.getBoundingClientRect();
      const t = clamp(RANGE[range](el.getBoundingClientRect(), p.top, panel.clientHeight));
      if (cur === null || still.matches || Math.abs(t - cur) < 0.0004) cur = t;
      else cur += (t - cur) * 0.13;
      el.style.setProperty('--p', cur.toFixed(4));
      frame.current?.(cur, now, still.matches);
      setStep(Math.min(steps - 1, Math.floor(cur * steps)));
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      el.classList.toggle('live', e.isIntersecting);
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    }, { root: panel, rootMargin: '10% 0px' });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [steps, range]);

  return [ref, step];
}
