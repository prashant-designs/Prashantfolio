import { useEffect, useRef, useState } from 'react';

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Steps through a looping scene: beats[i] is how long step i holds, in ms.
   CSS transitions do the moving, so every change starts from wherever things
   are. It waits while the element is off screen. Under reduced motion it
   stays on the rest step. */
export default function useSequence(beats, rest) {
  const ref = useRef(null);
  const [step, setStep] = useState(() => (still() ? rest : 0));

  useEffect(() => {
    if (still()) return undefined;
    let timer = 0;
    let i = 0;
    const next = () => {
      timer = setTimeout(() => { i = (i + 1) % beats.length; setStep(i); next(); }, beats[i]);
    };
    const io = new IntersectionObserver(([e]) => {
      clearTimeout(timer);
      if (e.isIntersecting) next();
    }, { threshold: 0.35 });
    io.observe(ref.current);
    return () => { io.disconnect(); clearTimeout(timer); };
  }, [beats]);

  return [ref, step];
}

/* Leans an object towards the pointer with a little spring. Give the returned
   ref to the object; its closest [data-tilt] ancestor is the hit area. */
export function useTilt(max = 9) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const area = el.closest('[data-tilt]');
    if (still() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const s = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
    let raf = 0;
    const run = () => {
      s.vx = (s.vx + (s.tx - s.x) * 0.06) * 0.82;
      s.vy = (s.vy + (s.ty - s.y) * 0.06) * 0.82;
      s.x += s.vx; s.y += s.vy;
      el.style.setProperty('--tx', `${s.x.toFixed(2)}deg`);
      el.style.setProperty('--ty', `${s.y.toFixed(2)}deg`);
      const moving = Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) > 0.02;
      raf = moving ? requestAnimationFrame(run) : 0;
    };
    const aim = (x, y) => { s.tx = x; s.ty = y; if (!raf) raf = requestAnimationFrame(run); };
    const move = (e) => {
      const r = area.getBoundingClientRect();
      aim(-((e.clientY - r.top) / r.height - 0.5) * 2 * max, ((e.clientX - r.left) / r.width - 0.5) * 2 * max);
    };
    const leave = () => aim(0, 0);
    area.addEventListener('pointermove', move);
    area.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); area.removeEventListener('pointermove', move); area.removeEventListener('pointerleave', leave); };
  }, [max]);
  return ref;
}
