import { useRef } from 'react';
import useScene from '../../story/useScene';
import { Beats, Canvas, cx, ease, HUE, mix, span, wob } from './shared';

/* Chapter 3, the product in one drawing: joining Polarin is unchanged, then
   the path splits into the portal a person uses and the key a system uses.
   Both end on the same Polarin. The camera moves over a 1000 x 1230 world. */

const W = 1000;
const H = 1230;
/* scroll progress, then the part of the world to frame: x, y, width, height */
const CAM = [
  [0, 0, 0, 400, 380], [0.04, 0, 0, 400, 380], [0.09, 300, 0, 400, 380], [0.13, 300, 0, 400, 380], [0.18, 600, 0, 400, 380], [0.22, 600, 0, 400, 380],
  [0.31, 0, 250, 1000, 760], [0.45, 0, 250, 1000, 760], [0.55, 500, 380, 500, 660], [0.7, 500, 380, 500, 660], [0.82, 0, 0, W, H], [1, 0, 0, W, H],
];
const camera = (p) => {
  const i = Math.max(1, CAM.findIndex((c) => c[0] >= p));
  const [a, b] = [CAM[i - 1], CAM[i]];
  const t = ease(span(p, a[0], b[0]));
  return [1, 2, 3, 4].map((k) => mix(a[k], b[k], t));
};

const GATES = [
  { t: 'Register', art: <><circle cx="50" cy="36" r="15" /><path d="M22 78c4-18 14-25 28-25s24 7 28 25" /></> },
  { t: 'KYC', art: <><path d="M28 16h32l14 14v54H28Z" /><path d="M38 42h26M38 54h26M38 66h15" /><path className="scan" d="M18 50h64" /></> },
  { t: 'Account live', art: <><rect x="16" y="32" width="68" height="36" rx="18" /><circle className="knob" cx="34" cy="50" r="11" /></> },
];
const LEFT = 'M500 340V368Q500 392 476 392H264Q240 392 240 416V1090';
const RIGHT = 'M500 340V368Q500 392 524 392H736Q760 392 760 416V1090';

export function FlowScene({ beats }) {
  const field = useRef(null);
  const world = useRef(null);
  const [ref, step] = useScene({
    steps: beats.length,
    onFrame: (p) => {
      const w = field.current.clientWidth; const h = field.current.clientHeight;
      const [x, y, rw, rh] = camera(p);
      const s = Math.min(w / rw, h / rh);
      world.current.style.transform = `translate(${w / 2 - (x + rw / 2) * s}px, ${h / 2 - (y + rh / 2) * s}px) scale(${s})`;
      const set = (k, v) => world.current.style.setProperty(k, v.toFixed(3));
      set('--a', span(p, 0.03, 0.18)); set('--b', span(p, 0.22, 0.34)); set('--c', span(p, 0.52, 0.68)); set('--d', span(p, 0.72, 0.84));
    },
  });
  const chart = (ctx, w, h, t) => {
    [[HUE.green, 0, 0.42], [HUE.blue, 4, 0.68]].forEach(([c, s, y]) => {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) ctx.lineTo(x, h * (y + wob(x / 46 + t * 0.7, s) * 0.2));
      ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.stroke();
    });
  };

  return (
    <div className="dpx-scene dpx-flow" ref={ref} style={{ '--n': beats.length }}>
      <div className="stage w">
        <Beats items={beats} step={step} />
        <div className="field" ref={field} role="img" aria-label="Register, KYC and account activation happen on Polarin. From there a customer can use the Polarin portal, or take a key from the Developer Portal into their own system. Both reach the same Polarin.">
          <div className={cx('world', `s${step}`)} ref={world} aria-hidden="true">
            <svg className="lines" viewBox={`0 0 ${W} ${H}`}>
              {[LEFT, RIGHT].map((d) => <path key={d} className="rail" d={d} pathLength="1" />)}
              <path className="go up" d={LEFT} pathLength="1000" /><path className="go sys" d={RIGHT} pathLength="1000" />
            </svg>

            <div className="slab join">
              <svg viewBox="0 0 940 340"><path className="belt" d="M150 135H790" /><path className="belt on" d="M150 135H790" pathLength="1" /></svg>
              {GATES.map((g, i) => (
                <div className="gate" key={g.t} style={{ '--k': i }}>
                  <svg viewBox="0 0 100 100">{g.art}</svg><i />
                  <b>{g.t}</b>
                </div>
              ))}
            </div>

            <div className="pane portal">
              <b>Polarin portal</b>
              <img src="/services-overview.png" alt="" loading="lazy" width="1600" height="885" />
              <span className="hand"><svg viewBox="0 0 20 22"><path d="M2 2l15 8-7 2-3 7Z" /></svg>A person</span>
            </div>

            <div className="pane dev">
              <b>Developer Portal</b>
              <img src="/dp/dp-welcome.jpg" alt="" loading="lazy" width="2600" height="1437" />
            </div>
            <svg className="key" viewBox="0 0 420 150">
              <path className="blank" d="M150 48H396L412 66V84H150Z" />
              <path className="teeth" d="M150 80H412V84L398 100 382 84 366 112 348 92 332 118 312 90 296 106 278 86 262 114 244 92 226 108 210 88H150Z" />
              <path className="blank" fillRule="evenodd" d="M82 8a67 67 0 1 0 .1 0ZM52 53a22 22 0 1 1-.1 0Z" />
              <text x="176" y="73">Your key</text>
            </svg>
            <div className="pane sys">
              <b>Their own system</b>
              <Canvas draw={chart} />
            </div>

            <div className="slab base"><b>One Polarin</b><span>Same services, same record</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
