import { useEffect, useRef } from 'react';

/* Bits every scene in the Developer Portal case study uses. */

export const cx = (...a) => a.filter(Boolean).join(' ');
export const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
export const span = (p, a, b) => clamp((p - a) / (b - a));
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);
export const mix = (a, b, t) => a + (b - a) * t;

/* the only colours on the page, and only ever as a highlight */
export const HUE = { blue: '#2B6BFF', green: '#0FB57E', orange: '#FF7A1A', violet: '#8A5BFF' };

export function Choice({ label, options, value, onChange }) {
  return (
    <div className="dpx-choice" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.v)} type="button" aria-pressed={value === o.v} onClick={() => onChange(o.v)}>{o.t}</button>
      ))}
    </div>
  );
}

/* the words of a pinned scene: one block per step, the current one shown */
export function Beats({ items, step, children }) {
  return (
    <div className="dpx-beats">
      {items.map((b, i) => (
        <div key={b.t} className={cx('beat', i === step && 'on', i < step && 'past')} inert={i !== step}>
          <h3>{b.t}</h3>
          {b.p ? <p>{b.p}</p> : null}
          {i === items.length - 1 ? children : null}
        </div>
      ))}
    </div>
  );
}

/* A canvas that sizes itself, stays sharp, and only draws while it is on
   screen. draw(ctx, w, h, seconds, dt, still) - still is true under reduced
   motion, where one frame is drawn and nothing moves. */
export function Canvas({ draw, className, label, ...rest }) {
  const ref = useRef(null);
  const fn = useRef(draw);
  useEffect(() => { fn.current = draw; });
  useEffect(() => {
    const c = ref.current;
    const ctx = c.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let w = 0;
    let h = 0;
    let last = 0;
    const size = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      w = c.clientWidth; h = c.clientHeight;
      c.width = Math.round(w * d); c.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const tick = (now) => {
      const t = now / 1000;
      const dt = Math.min(0.05, t - last || 0);
      last = t;
      if (w && h) { ctx.clearRect(0, 0, w, h); fn.current(ctx, w, h, still.matches ? 10 : t, still.matches ? 0 : dt, still.matches); }
      raf = requestAnimationFrame(tick);
    };
    const ro = new ResizeObserver(size);
    ro.observe(c);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    }, { rootMargin: '80px' });
    io.observe(c);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return <canvas ref={ref} className={className} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })} {...rest} />;
}

/* smooth, repeatable wobble for live-looking data */
export const wob = (x, s = 0) => Math.sin(x * 1.1 + s) * 0.5 + Math.sin(x * 2.3 + s * 1.7) * 0.28 + Math.sin(x * 5.1 + s * 0.6) * 0.14 + Math.sin(x * 11.3 + s * 2.9) * 0.08;
