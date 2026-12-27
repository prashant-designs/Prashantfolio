import { useEffect, useRef, useState } from 'react';
import { DefineSheet, DesignSheet, PrototypeSheet } from './ProcessSheets';
import './process.css';

/* How I work, as an exploded view of one real screen: the Polarin dashboard.
   The same screen lies in four sheets, one per step, each drawn on the same
   coordinates. Scrolling moves the focus up through the sheets, then closes
   the stack and turns it to face you as the finished product.

   Everything follows the scroll position (eased), so it runs backwards too.
   The stack can be dragged to turn it. Under reduced motion the section is
   one still view of the open stack with all four steps listed. */

const STEPS = [
  { name: 'Define', note: 'Specs engineers build from.' },
  { name: 'Design', note: 'Most of my time. Systems, flows and interfaces.' },
  { name: 'Prototype', note: 'Working software, week one.' },
  { name: 'Build', note: 'Frontend, shipped myself.' },
];
const RATIO = 1396 / 2560;            // the screen's height over its width
const STARTS = [0, 0.2, 0.42, 0.64];  // scroll position where each step begins
const TARGETS = [0.1, 0.32, 0.53, 0.94]; // where clicking a step takes you
const TILT = 54;
const TURN = -33;

const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const ramp = (n, a, b) => { const t = clamp((n - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Process() {
  const root = useRef(null);
  const space = useRef(null);
  const stack = useRef(null);
  const drag = useRef({ on: false, x: 0, y: 0, turn: 0, tilt: 0 });
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [still] = useState(prefersStill);

  useEffect(() => {
    const el = root.current;
    const sheets = [...stack.current.children];
    let raf = 0;
    let cur = null;
    let size = {};

    const measure = () => {
      const { clientWidth: sw, clientHeight: sh } = space.current;
      const full = Math.min(sw * 0.94, (sh * 0.8) / RATIO, 1180); // facing you
      const open = Math.min(sw * 0.81, sh * 0.8);                 // lying in the stack
      size = { full, k: open / full, gap: 0.21 * full };
      stack.current.style.width = `${full}px`;
      stack.current.style.height = `${full * RATIO}px`;
    };

    const draw = (p) => {
      const d = drag.current;
      if (!d.on) { d.turn *= 0.9; d.tilt *= 0.9; }
      const intro = still ? 0 : ramp(p, 0.01, 0.08);
      const focus = ramp(p, 0.17, 0.25) + ramp(p, 0.38, 0.46) + ramp(p, 0.6, 0.68);
      const close = still ? 0 : ramp(p, 0.72, 0.9);
      const middle = mix(1.5, focus, 0.7 * intro * (1 - ramp(p, 0.6, 0.68))); // keep the current sheet near the centre
      const k = mix(size.k, 1, close);
      stack.current.style.transform = `scale(${k}) rotateX(${mix(TILT, 0, close) + d.tilt}deg) rotateZ(${mix(TURN + p * 14, 0, close)}deg) rotateY(${d.turn * close}deg) rotateZ(${d.turn * (1 - close)}deg)`;
      sheets.forEach((s, i) => {
        const above = clamp(i - focus) * intro;
        const z = (i - middle) * size.gap * (1 - close) + above * size.gap * 0.45 + i * close * 1.5;
        s.style.transform = `translateZ(${z}px)`;
        s.style.opacity = i === 3 ? 1 - above * 0.95 : (1 - above * 0.9) * (1 - ramp(close, 0.6, 1));
      });
    };

    const tick = () => {
      const r = el.getBoundingClientRect();
      const t = still ? 0 : clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      cur = cur === null || Math.abs(t - cur) < 0.0003 ? t : cur + (t - cur) * 0.12;
      draw(cur);
      setStep(STARTS.findLastIndex((s) => cur >= s));
      setDone(cur > 0.78);
      raf = requestAnimationFrame(tick);
    };

    measure();
    draw(0);
    const ro = new ResizeObserver(() => { measure(); draw(cur ?? 0); });
    ro.observe(space.current);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    }, { rootMargin: '10% 0px' });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
  }, [still]);

  const goTo = (i) => {
    const r = root.current.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + r.top + TARGETS[i] * (r.height - window.innerHeight), behavior: 'smooth' });
  };

  const down = (e) => {
    Object.assign(drag.current, { on: true, x: e.clientX - drag.current.turn * 5, y: e.clientY + drag.current.tilt * 8 });
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const d = drag.current;
    if (!d.on) return;
    d.turn = clamp((e.clientX - d.x) / 5, -70, 70);
    d.tilt = clamp((d.y - e.clientY) / 8, -30, 18);
  };
  const up = () => { drag.current.on = false; };

  return (
    <section id="skills" ref={root} className={`pr ${still ? 'still' : ''} ${done ? 'done' : ''}`} aria-label="How I work">
      <div className="pr-pin">
        <ol className="pr-list">
          {STEPS.map(({ name, note }, i) => (
            <li key={name} className={still || i === step ? 'on' : ''}>
              {still
                ? <span className="pr-name">{name}</span>
                : <button type="button" className="pr-name" aria-current={i === step ? 'step' : undefined} onClick={() => goTo(i)}>{name}</button>}
              <div className="pr-note"><p>{note}</p></div>
            </li>
          ))}
        </ol>
        <div className="pr-space" ref={space} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <div className="pr-stack" ref={stack} role="img" aria-label="The Polarin dashboard in four layers: written requirements, wireframe, clickable prototype and the shipped screen.">
            <div className={`pr-sheet pr-s-define ${step === 0 ? 'on' : ''}`}><DefineSheet /></div>
            <div className={`pr-sheet pr-s-design ${step === 1 ? 'on' : ''}`}><DesignSheet /></div>
            <div className={`pr-sheet pr-s-proto ${step === 2 ? 'on' : ''}`}><PrototypeSheet /></div>
            <div className="pr-sheet pr-s-build"><img src="/cp/cp-home.webp" alt="" draggable="false" /></div>
          </div>
        </div>
      </div>
    </section>
  );
}
