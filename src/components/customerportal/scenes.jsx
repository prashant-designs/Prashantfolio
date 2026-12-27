import { lazy, Suspense, useRef } from 'react';
import useScene from '../../story/useScene';
import { Canvas, clamp, cx, ease, mix, span, wob } from '../devportal/shared';
import { MAP } from './dots';

/* The drawn parts of the Customer Portal story. Each one is a single idea,
   driven by the scroll, and each replaces a still picture or a list:

     OpeningGlobe  one connection, on a whole earth of them
     MapGap        the global platforms go around India
     Sorting       network jargon falls into four plain groups
     ModulesToMenu every module, sorted by how often it's needed, into the menu
     OnePath       six questions join into one guided order
     Signals       the same dots as traffic, then a term, then a bill
     NinetyDays    ninety days become one dot
     ClosingGlobe  the first scene again, connected

   Black and white, with one green for "connected". */

const Globe = lazy(() => import('./Globe'));
const GREEN = '#27D3A2';
const INK_GREEN = '#0FB57E';

/* repeatable scatter */
const noise = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

export function Lines({ items, step }) {
  return (
    <div className="cpx-lines">
      {items.map((b, i) => (
        <div key={b.t} className={cx('line', i === step && 'on', i < step && 'past')}>
          {b.tag ? <span className="tag">{b.tag}</span> : null}
          <h3>{b.t}</h3>
          {b.p ? <p>{b.p}</p> : null}
        </div>
      ))}
    </div>
  );
}

const OPENING = [
  { t: 'Somewhere on this map, a company needs to reach its cloud.' },
  { t: 'This one is in Mumbai.' },
  { t: 'In 2022, that one connection took about 90 days.' },
];

export function OpeningGlobe() {
  const progress = useRef(0);
  const [ref, step] = useScene({ steps: 3, onFrame: (p) => { progress.current = p; } });
  return (
    <section className="cpx-pin cpx-dark cpx-open" ref={ref} style={{ '--len': 3 }}>
      <div className="cpx-stage">
        <Suspense fallback={null}><Globe progress={progress} /></Suspense>
        <Lines items={OPENING} step={step} />
      </div>
    </section>
  );
}

export function ClosingGlobe({ line, result }) {
  const progress = useRef(0);
  const [ref] = useScene({ range: 'view', onFrame: (p) => { progress.current = p; } });
  return (
    <section className="cpx-dark cpx-close" ref={ref}>
      <Suspense fallback={null}><Globe progress={progress} closing /></Suspense>
      <div className="words"><p className="dps-script">{line}</p><p className="dps-result">{result}</p></div>
    </section>
  );
}

/* ---------- research: the map with a hole in it ---------- */

const ROUTES = [[-74, 40.7, -0.1, 51.5], [-0.1, 51.5, 8.7, 50.1], [8.7, 50.1, 55.3, 25.2], [55.3, 25.2, 103.8, 1.35], [8.7, 50.1, 139.7, 35.7], [103.8, 1.35, 114.2, 22.3], [114.2, 22.3, 139.7, 35.7], [103.8, 1.35, 151.2, -33.9], [-122, 37.4, -74, 40.7], [-0.1, 51.5, -46.6, -23.5]];
const CELLS = MAP.flatMap((row, y) => [...row].flatMap((c, x) => (c === ' ' ? [] : [{ x, y, home: c === 'i', d: Math.hypot(x - 113, y - 28) }])));
const COLS = Math.max(...MAP.map((r) => r.length));

export function MapGap() {
  const at = useRef(0);
  const [ref] = useScene({ range: 'view', onFrame: (p) => { at.current = p; } });
  const draw = (g, w, h, t, dt, still) => {
    const p = still ? 0.7 : at.current;
    /* a phone sees the eastern half, or the dots would be dust */
    const narrow = w < 700;
    const from = narrow ? 66 : 0;
    const c = w / ((narrow ? 158 : COLS) - from);
    const X = (lon) => ((lon + 130) / 1.8 - from + 0.5) * c;
    const Y = (lat) => ((72 - lat) / 1.8 + 0.5) * c;
    const lit = ease(span(p, 0.5, 0.68)) * 9;
    CELLS.forEach((d) => {
      const x = (d.x - from + 0.5) * c;
      if (x < 0) return;
      const y = (d.y + 0.5) * c;
      const on = d.home ? clamp(lit - d.d) : 0;
      g.beginPath();
      g.arc(x, y, c * mix(0.27, 0.42, on), 0, 7);
      g.fillStyle = d.home ? (on > 0 ? INK_GREEN : '#FFFFFF') : '#CFCFD4';
      g.fill();
      if (d.home && on < 1) { g.strokeStyle = `rgba(29,29,31,${0.55 * (1 - on)})`; g.lineWidth = 1; g.stroke(); }
    });
    ROUTES.forEach(([a, b, e, f], i) => {
      const go = ease(span(p, 0.2 + i * 0.012, 0.42 + i * 0.012));
      if (!go) return;
      const [x1, y1, x2, y2] = [X(a), Y(b), X(e), Y(f)];
      const len = Math.hypot(x2 - x1, y2 - y1);
      const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2 - len * 0.26];
      const pt = (u) => [(1 - u) ** 2 * x1 + 2 * u * (1 - u) * mx + u * u * x2, (1 - u) ** 2 * y1 + 2 * u * (1 - u) * my + u * u * y2];
      g.beginPath();
      for (let u = 0; u <= 32; u += 1) g.lineTo(...pt((u / 32) * go));
      g.strokeStyle = '#1D1D1F'; g.lineWidth = 1.25; g.stroke();
      [[x1, y1, 1], [x2, y2, go]].forEach(([x, y, s]) => { if (s < 0.98) return; g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fillStyle = '#1D1D1F'; g.fill(); });
      if (!still && go === 1) { const [x, y] = pt((t * 0.16 + i * 0.31) % 1); g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fillStyle = '#1D1D1F'; g.fill(); }
    });
  };
  return (
    <figure className="cpx-map" ref={ref}>
      <Canvas draw={draw} label="A dotted world map. Routes link New York, London, Frankfurt, Dubai, Singapore, Hong Kong, Tokyo and Sydney, and India is an empty outline until it fills in green." />
      <figcaption>The network went around India. <b>That gap was the brief.</b></figcaption>
    </figure>
  );
}

/* ---------- structure: jargon into groups ---------- */

const JARGON = ['802.1Q', 'BGP peering', 'NNI', 'VLAN tag', 'EVPL', 'DWDM', 'QinQ', 'ASN', 'MTU 9000', 'LAG'];

export function Sorting({ groups }) {
  const stage = useRef(null);
  const [ref, step] = useScene({
    steps: 2,
    onFrame: (p, now, still) => {
      const el = stage.current;
      if (!el) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      const q = still ? 1 : p;
      const chips = el.querySelectorAll('.chip');
      chips.forEach((c, i) => {
        const go = ease(span(q, 0.2 + i * 0.045, 0.52 + i * 0.045));
        const tx = mix(0.06, 0.8, noise(i, 3)) * w;
        const ty = (0.14 + ((i * 0.37) % 1) * 0.62) * h;
        const drift = still ? 0 : Math.sin(now / 1400 + i * 2) * 8;
        const [dx, dy] = [(tx - c.offsetLeft) * (1 - go), (ty - c.offsetTop + drift) * (1 - go)];
        c.style.transform = `translate(${dx}px, ${dy}px) rotate(${(noise(i, 5) - 0.5) * 34 * (1 - go)}deg)`;
      });
      el.querySelectorAll('.noise span').forEach((n, i) => {
        const out = ease(span(q, 0.12 + i * 0.02, 0.42 + i * 0.02));
        const drift = still ? 0 : Math.sin(now / 1700 + i * 1.7) * 10;
        n.style.opacity = 1 - out;
        n.style.transform = `translate(${mix(0.02, 0.84, noise(i, 11)) * w}px, ${(0.08 + ((i * 0.29) % 1) * 0.78) * h + drift + out * 60}px) rotate(${(noise(i, 13) - 0.5) * 26}deg)`;
      });
      el.style.setProperty('--sorted', ease(span(q, 0.5, 0.82)));
    },
  });
  return (
    <section className="cpx-pin cpx-sort" ref={ref} style={{ '--len': 2.4 }}>
      <div className="cpx-stage">
        <Lines step={step} items={[{ t: 'How the network team says it' }, { t: 'How a buyer says it' }]} />
        <div className="field" ref={stage}>
          <div className="noise" aria-hidden="true">{JARGON.map((j) => <span key={j}>{j}</span>)}</div>
          {groups.map((g) => (
            <div className="group" key={g.group}>
              <b>{g.group}</b>
              <ul>{g.items.map((i) => <li className="chip" key={i}>{i}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- modules: a list, a question, a menu ---------- */

/* Every module name is one element that travels between three layouts: the
   list, the two sides of the question, and the finished menu. The layouts are
   real CSS, drawn underneath with their own details; each holds an invisible
   slot per module and the names are placed on those slots. */
export function ModulesToMenu({ modules }) {
  const field = useRef(null);
  const up = modules.filter((m) => m.top);
  const down = modules.filter((m) => !m.top);
  const groups = [...new Set(down.map((m) => m.group))];
  const slot = (m) => <span className="slot" data-m={m.t}>{m.t}</span>;

  const [ref, step] = useScene({
    steps: 3,
    onFrame: (p, now, still) => {
      const el = field.current;
      if (!el) return;
      /* the question holds the reasons, so that is the one to show still */
      const q = still ? 0.5 : p;
      const o = el.getBoundingClientRect();
      const layouts = [...el.querySelectorAll('.lay')].map((l) => Object.fromEntries([...l.querySelectorAll('.slot')].map((n) => {
        const r = n.getBoundingClientRect();
        return [n.dataset.m, [r.left - o.left, r.top - o.top]];
      })));
      el.querySelectorAll('.mod').forEach((n, i) => {
        const [a, b, c] = layouts.map((l) => l[n.dataset.m]);
        const one = ease(span(q, 0.2 + i * 0.008, 0.33 + i * 0.008));
        const two = ease(span(q, 0.6 + i * 0.007, 0.72 + i * 0.007));
        const x = mix(mix(a[0], b[0], one), c[0], two);
        const y = mix(mix(a[1], b[1], one), c[1], two);
        n.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
      });
      el.style.setProperty('--list', 1 - ease(span(q, 0.2, 0.3)));
      el.style.setProperty('--ask', Math.min(ease(span(q, 0.32, 0.42)), 1 - ease(span(q, 0.57, 0.62))));
      el.style.setProperty('--menu', ease(span(q, 0.74, 0.84)));
    },
  });

  const side = (title, list) => (
    <div>
      <b>{title}</b>
      <ul>{list.map((m) => <li key={m.t}><i style={{ '--beat': `${m.beat}s` }} />{slot(m)}<em>{m.why}</em></li>)}</ul>
    </div>
  );

  return (
    <section className="cpx-pin cpx-dark cpx-mods" ref={ref} style={{ '--len': 4.4 }}>
      <div className="cpx-stage">
        <Lines step={step} items={[{ t: 'Twelve modules. One top bar.' }, { t: 'How often is it needed?' }, { t: 'The answers became the menu.' }]} />
        <div className="field" ref={field}>
          <div className="lay list" aria-hidden="true">{modules.map((m) => <div key={m.t}>{slot(m)}</div>)}</div>
          <div className="lay ask">{side('Often', up)}{side('Now and then', down)}</div>
          <div className="lay menu" aria-hidden="true">
            <div className="bar">{up.map((m) => <span key={m.t}>{slot(m)}</span>)}<span className="set">Settings</span></div>
            <div className="rest">
              {groups.map((g) => <div key={g}><b>{g}</b><ul>{down.filter((m) => m.group === g).map((m) => <li key={m.t}>{slot(m)}</li>)}</ul></div>)}
            </div>
          </div>
          <div>{modules.map((m) => <span className="mod" key={m.t} data-m={m.t}>{m.t}</span>)}</div>
        </div>
      </div>
    </section>
  );
}

/* ---------- ordering: six questions, one path ---------- */

export function OnePath({ questions, steps }) {
  const at = useRef(0);
  const box = useRef(null);
  const [ref, step] = useScene({
    steps: 2,
    onFrame: (p, now, still) => {
      at.current = still ? 1 : p;
      const el = box.current;
      if (!el) return;
      el.querySelectorAll('.stop').forEach((n, i, all) => n.classList.toggle('on', at.current >= 0.58 + (i / (all.length - 1)) * 0.3));
      el.querySelectorAll('.ask').forEach((n, i) => n.classList.toggle('on', at.current >= i * 0.045));
    },
  });
  const draw = (g, w, h, t, dt, still) => {
    const el = box.current;
    if (!el) return;
    const p = at.current;
    const o = el.getBoundingClientRect();
    const spot = (n, side) => { const r = n.getBoundingClientRect(); return [side === 'right' ? r.right - o.left + 12 : r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]; };
    const asks = [...el.querySelectorAll('.ask')].map((n) => spot(n, 'right'));
    const stops = [...el.querySelectorAll('.stop i')].map((n) => spot(n));
    const [sx, sy] = stops[0];
    const last = stops[stops.length - 1];
    const down = Math.abs(last[1] - sy) > Math.abs(last[0] - sx);
    const curve = ([x, y], u) => {
      const [c1x, c1y, c2x, c2y] = down ? [w * 0.96, y, sx, sy - (sy - y) * 0.5] : [mix(x, sx, 0.55), y, mix(x, sx, 0.55), sy];
      const v = 1 - u;
      return [v ** 3 * x + 3 * v * v * u * c1x + 3 * v * u * u * c2x + u ** 3 * sx, v ** 3 * y + 3 * v * v * u * c1y + 3 * v * u * u * c2y + u ** 3 * sy];
    };
    g.lineCap = 'round';
    asks.forEach((a, i) => {
      const go = ease(span(p, 0.14 + i * 0.045, 0.4 + i * 0.04));
      if (!go) return;
      g.beginPath();
      for (let k = 0; k <= 40; k += 1) g.lineTo(...curve(a, (k / 40) * go));
      g.strokeStyle = `rgba(255,255,255,${mix(0.5, 0.26, span(p, 0.55, 0.7))})`; g.lineWidth = 1.4; g.stroke();
      const u = go < 1 ? go : (t * 0.3 + i * 0.17) % 1;
      if (still && go === 1) return;
      const [x, y] = curve(a, u);
      g.beginPath(); g.arc(x, y, 2.8, 0, 7); g.fillStyle = '#fff'; g.fill();
    });
    const run = ease(span(p, 0.56, 0.9));
    if (!run) return;
    const [ex, ey] = [mix(sx, last[0], run), mix(sy, last[1], run)];
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey);
    g.strokeStyle = GREEN; g.lineWidth = 3; g.shadowColor = GREEN; g.shadowBlur = 22; g.stroke(); g.shadowBlur = 0;
    if (!still) {
      const u = run < 1 ? 1 : (t * 0.4) % 1;
      g.beginPath(); g.arc(mix(sx, ex, u), mix(sy, ey, u), 4.5, 0, 7); g.fillStyle = '#fff'; g.shadowColor = GREEN; g.shadowBlur = 24; g.fill(); g.shadowBlur = 0;
    }
  };
  return (
    <section className="cpx-pin cpx-dark cpx-path" ref={ref} style={{ '--len': 2.8 }}>
      <div className="cpx-stage">
        <Lines step={step} items={[{ t: 'They arrive with six questions.' }, { t: 'They leave on one path.' }]} />
        <div className="field" ref={box}>
          <Canvas draw={draw} />
          <ul className="asks">{questions.map((q) => <li key={q}><span className="ask">{q}</span></li>)}</ul>
          <ol className="stops">{steps.map((s) => <li className="stop" key={s}><i /><span>{s}</span></li>)}</ol>
        </div>
      </div>
    </section>
  );
}

/* ---------- running it: one field of dots, three answers ---------- */

const TOTAL = 1200;
/* every dot's place in each picture, on a 0-1 square; hot dots are green */
const PICTURES = [
  (i, t) => {
    const col = i % 80;
    const row = Math.floor(i / 80);
    const load = 0.5 + wob(col * 0.075 + t * 0.35, 2) * 0.42;
    const top = Math.max(1.5, load * 14);
    return [col / 79, 0.88 - row * 0.056, row < top ? mix(0.35, 1, row / top) : 0, row > top - 1.6 && row < top];
  },
  (i) => {
    const m = Math.floor(i / 100);
    const k = i % 100;
    return [((m % 4) + 0.08 + ((k % 10) / 9) * 0.74) / 4, 0.1 + (Math.floor(m / 4) + 0.06 + (Math.floor(k / 10) / 9) * 0.72) * 0.27, m < 5 ? 1 : 0.3, m === 4];
  },
  (i) => {
    const bar = Math.floor(i / 200);
    const k = i % 200;
    const row = Math.floor(k / 10);
    return [(bar + 0.12 + ((k % 10) / 9) * 0.7) / 6, 0.92 - row * 0.043, bar === 5 ? 0.4 : row > 15 ? 1 : 0.75, row > 15];
  },
];

export function Signals({ items }) {
  const at = useRef(0);
  const [ref, step] = useScene({ steps: items.length, onFrame: (p) => { at.current = p; } });
  const draw = (g, w, h, t, dt, still) => {
    const p = still ? 0.1 : at.current;
    const side = Math.min(w, h * 1.35);
    const tall = side / 1.35;
    const [ox, oy] = [(w - side) / 2, (h - tall) / 2];
    const first = span(p, 0.27, 0.41);
    const second = span(p, 0.61, 0.75);
    const [from, to, go] = second > 0 ? [1, 2, second] : [0, 1, first];
    const r = side / 270;
    for (let i = 0; i < TOTAL; i += 1) {
      const a = PICTURES[from](i, still ? 0 : t);
      const b = go > 0 ? PICTURES[to](i, t) : a;
      const f = ease(span(go, noise(i) * 0.4, noise(i) * 0.4 + 0.6));
      const alpha = mix(a[2], b[2], f);
      if (alpha > 0.02) {
        const arc = Math.sin(Math.PI * f) * (noise(i, 7) - 0.5) * 0.16;
        g.globalAlpha = alpha;
        g.fillStyle = (f > 0.5 ? b[3] : a[3]) ? GREEN : '#fff';
        g.beginPath();
        g.arc(ox + (mix(a[0], b[0], f) + arc) * side, oy + (mix(a[1], b[1], f) + arc) * tall, r, 0, 7);
        g.fill();
      }
    }
    g.globalAlpha = 1;
  };
  return (
    <section className="cpx-pin cpx-dark cpx-signals" ref={ref} style={{ '--len': 3.4 }}>
      <div className="cpx-stage">
        <Lines items={items} step={step} />
        <Canvas draw={draw} />
      </div>
    </section>
  );
}

/* ---------- impact: ninety days, then one dot ---------- */

export function NinetyDays() {
  const at = useRef(0);
  const [ref, step] = useScene({ steps: 2, onFrame: (p) => { at.current = p; } });
  const draw = (g, w, h, t, dt, still) => {
    const p = still ? 1 : at.current;
    const narrow = w < 480;
    const cols = narrow ? 9 : 10;
    const rows = 90 / cols;
    const gap = Math.min(w / cols, (h * (narrow ? 0.62 : 0.8)) / rows);
    const [cx0, cy0] = [narrow ? w / 2 : w - (cols * gap) / 2, narrow ? h * 0.66 : h / 2];
    const r = gap * 0.31;
    const all = ease(span(p, 0.14, 0.6));
    for (let i = 0; i < 90; i += 1) {
      const [x, y] = [cx0 + ((i % cols) - (cols - 1) / 2) * gap, cy0 + (Math.floor(i / cols) - (rows - 1) / 2) * gap];
      const far = Math.hypot(x - cx0, y - cy0) / (cols * gap);
      const f = ease(span(p, 0.1 + (0.6 - far) * 0.26, 0.38 + (0.6 - far) * 0.26));
      const spin = f * 2.4;
      const [dx, dy] = [(x - cx0) * (1 - f), (y - cy0) * (1 - f)];
      g.beginPath();
      g.arc(cx0 + dx * Math.cos(spin) - dy * Math.sin(spin), cy0 + dx * Math.sin(spin) + dy * Math.cos(spin), r * (1 - f * 0.4), 0, 7);
      g.fillStyle = '#1D1D1F'; g.fill();
    }
    const live = ease(span(p, 0.52, 0.64));
    if (all > 0.6) {
      const pulse = still ? 0.3 : (t * 0.5) % 1;
      g.beginPath(); g.arc(cx0, cy0, r * (1 + pulse * 5) * live, 0, 7); g.fillStyle = `rgba(15,181,126,${(1 - pulse) * 0.22 * live})`; g.fill();
      g.beginPath(); g.arc(cx0, cy0, r * mix(0.6, 1.25, live), 0, 7); g.fillStyle = live > 0 ? INK_GREEN : '#1D1D1F'; g.fill();
    }
  };
  return (
    <section className="cpx-pin cpx-days" ref={ref} style={{ '--len': 2.4 }}>
      <div className="cpx-stage">
        <Canvas draw={draw} />
        <Lines step={step} items={[{ t: '90 days', p: 'to order one connection. Each dot is a day.' }, { t: '10 minutes', p: 'on India’s first self-serve NaaS platform.' }]} />
      </div>
    </section>
  );
}
