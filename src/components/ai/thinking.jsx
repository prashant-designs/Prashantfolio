import { useRef, useState } from 'react';
import useScene from '../../story/useScene';
import { Canvas, clamp, cx, ease, mix } from '../devportal/shared';
import { Lines } from '../customerportal/scenes';
import { AQUA, FONT, GREEN, label, rnd, small } from './dots';

/* What sits between an API and an answer:

     Thinking   one raw number, taken through the six steps
     Previews   the same answer in four forms, and why one was kept

   Sample data throughout, the same six ports as the prototype. */

const TARGET = 99.7;
const LOW = 99;
/* in the order the portal lists them; rank is worst first */
const PORTS = [
  { t: 'Chennai', v: 99.99, rank: 2 },
  { t: 'Mumbai', v: 99.72, rank: 1 },
  { t: 'Delhi', v: 100, rank: 3 },
  { t: 'Bengaluru', v: 99.21, rank: 0 },
  { t: 'Hyderabad', v: 100, rank: 4 },
  { t: 'Pune', v: 100, rank: 5 },
];
/* 28 drops in two windows, eight days apart */
const DROPS = Array.from({ length: 28 }, (_, i) => ({ day: (i < 13 ? 8.4 : 16.4) + rnd(i, 2) * 2, up: i < 13 ? i : i - 13 }));

const STEPS = [
  { t: 'An API gives you a number.', p: 'It’s correct, and it doesn’t help. Is that good? Is it yours? What now?' },
  { tag: '1. Scope', t: 'Which ones do you mean?', p: '“My ports” means the six that are live. It picks a sensible period, says so, and lets you change it.' },
  { tag: '2. Benchmark', t: 'Is that good?', p: 'Every figure is held against that service’s own target. Worst comes first.' },
  { tag: '3. Pattern', t: 'Is there a shape to it?', p: 'The drops come in two bursts, eight days apart. That usually points to something physical, not to load.' },
  { tag: '4. Context', t: 'What else was going on?', p: 'It checks planned work, alerts and open tickets. Many alerts from one port are one finding, not a list.' },
  { tag: '5. Story', t: 'So, what matters?', p: 'One sentence first, then the proof, then how sure it is.' },
  { tag: '6. Next move', t: 'What can I do about it?', p: 'Every problem comes with something to do. If nothing is needed, it says that.' },
];

const rgb = (c, a) => `rgba(${c.map(Math.round).join()},${a})`;
const WHITE = [255, 255, 255];
const WARN = [255, 122, 114];

export function Thinking() {
  const at = useRef(0);
  const on = useRef(Array(7).fill(0));
  const [ref, step] = useScene({ steps: STEPS.length, onFrame: (p) => { at.current = p; } });
  const draw = (g, w, h, t, dt, still) => {
    const now = still ? 4 : Math.min(6, Math.floor(at.current * 7));
    const s = on.current;
    for (let i = 0; i < 7; i += 1) s[i] += ((now >= i ? 1 : 0) - s[i]) * (still ? 1 : 1 - Math.exp(-dt * 5));
    const f = (size, weight = 600) => `${weight} ${size}px ${FONT}`;
    const end = clamp(s[5] * 1.4 - 0.2);

    /* the raw number shrinks into its own row */
    const rowH = small ? 34 : 58;
    const nameW = small ? 82 : 120;
    const valW = small ? 62 : 90;
    const X = (v) => nameW + ((v - LOW) / (100 - LOW)) * (w - nameW - valW);
    const k1 = ease(clamp(s[1]));
    const focus = ease(clamp(s[3]));
    const top = small ? 8 : mix((h - rowH * 6) / 2, h * 0.13, focus);
    const gone = 1 - end;

    PORTS.forEach((p, i) => {
      const me = p.rank === 0;
      const row = mix(i, p.rank, ease(clamp(s[2])));
      const y = top + rowH * (row + 0.5);
      const a = clamp(k1 * 1.6 - row * 0.1) * (me ? 1 : 1 - focus) * gone;
      if (a < 0.01) return;
      const bad = clamp(s[2]) * (me ? 1 : 0);
      const c = me ? WHITE.map((q, n) => mix(q, WARN[n], bad)) : WHITE.map((q, n) => mix(q, GREEN[n], clamp(s[2])));
      label(g, w, p.t, 0, y + 6, rgb(WHITE, a), f(small ? 14 : 18), 'left');
      g.fillStyle = rgb(WHITE, 0.1 * a); g.beginPath(); g.roundRect(nameW, y - 5, w - nameW - valW, 10, 5); g.fill();
      g.fillStyle = rgb(c, a); g.beginPath(); g.roundRect(nameW, y - 5, Math.max(10, (X(p.v) - nameW) * k1), 10, 5); g.fill();
      label(g, w, `${p.v.toFixed(2)}%`, w - valW + 14, y + 6, rgb(c, a), f(small ? 13 : 18), 'left');
    });
    const tl = clamp(s[2] * 2 - 1) * (1 - focus) * gone;
    if (tl > 0.01) {
      const x = X(TARGET);
      g.fillStyle = rgb(WHITE, tl * 0.9); g.fillRect(x, top, 2, rowH * 6 * clamp(s[2]));
      label(g, w, 'Target 99.70%', x, top + rowH * 6 + 24, rgb(WHITE, tl), f(small ? 13 : 16));
    }
    const big = 1 - clamp(s[1] * 1.8);
    if (big > 0.01) label(g, w, '99.21', w / 2, h * 0.52, rgb(WHITE, big), f(Math.min(w * 0.34, 230), 700));

    /* a month of one port: each dot is a drop */
    const T = clamp(s[3] * 1.5 - 0.5) * gone;
    const base = top + rowH + (small ? 128 : h * 0.34);
    const D = (d) => (d / 30) * w;
    if (T > 0.01) {
      for (let d = 0; d <= 30; d += 1) { g.fillStyle = rgb(WHITE, T * 0.3); g.fillRect(D(d) * 0.995, base, 1, d % 10 ? 5 : 11); }
      DROPS.forEach((o, i) => {
        const fall = still ? 1 : ease(clamp(s[3] * 2.4 - 0.9 - i * 0.02));
        g.fillStyle = rgb(WARN, T * fall);
        g.beginPath(); g.arc(D(o.day), mix(top + rowH, base - 9 - o.up * (small ? 6 : 10), fall) + Math.sin(t * 2 + i) * 0.8, small ? 3 : 4.5, 0, 7); g.fill();
      });
      label(g, w, '30 days', w, base + 28, rgb(WHITE, T * 0.6), f(small ? 12 : 14, 500));
      label(g, w, 'Eight days apart', D(13.4), base + 28, rgb(WHITE, T), f(small ? 13 : 16));
    }
    /* what else was happening, on the same days */
    const C = clamp(s[4] * 1.5 - 0.5) * gone;
    if (C > 0.01) {
      const gap = small ? 40 : 58;
      [['Planned work', 'None'], ['Open tickets', 'None'], ['Alerts', 'One finding']].forEach(([a, b], i) => {
        const y = base + (small ? 62 : 84) + i * gap;
        const o = clamp(C * 1.6 - i * 0.2);
        g.fillStyle = rgb(WHITE, o * 0.16); g.fillRect(0, y - (small ? 24 : 34), w, 1);
        label(g, w, a, 0, y, rgb(WHITE, o * 0.66), f(small ? 14 : 18, 500), 'left');
        label(g, w, b, w, y, rgb(i === 2 ? AQUA : WHITE, o), f(small ? 14 : 18));
      });
    }

    /* the answer */
    if (end > 0.01) {
      const W = Math.min(w, 560);
      const H = small ? 300 : 400;
      const x = (w - W) / 2;
      const y = (h - H) / 2 + (1 - end) * 40;
      const pad = small ? 22 : 36;
      const ink = (a) => `rgba(29,29,31,${a * end})`;
      g.fillStyle = `rgba(255,255,255,${end})`; g.beginPath(); g.roundRect(x, y, W, H, 22); g.fill();
      const line = (text, yy, color, font) => { g.font = font; g.fillStyle = color; g.textAlign = 'left'; g.fillText(text, x + pad, yy); };
      line('Five ports are fine.', y + pad + (small ? 22 : 34), ink(1), f(small ? 24 : 38, 700));
      line('Bengaluru needs attention.', y + pad + (small ? 50 : 76), ink(1), f(small ? 24 : 38, 700));
      const ry = y + (small ? 112 : 168);
      [['99.21%', 'Target 99.70%', '#D92D20'], ['28 drops', 'In two bursts', '#1D1D1F']].forEach(([a, b, c], i) => {
        const cxx = x + pad + i * ((W - pad * 2) / 2);
        g.globalAlpha = end; g.textAlign = 'left';
        g.font = f(small ? 22 : 30); g.fillStyle = c; g.fillText(a, cxx, ry + (small ? 16 : 20));
        g.font = f(small ? 13 : 15, 500); g.fillStyle = '#6E6E73'; g.fillText(b, cxx, ry + (small ? 36 : 46));
        g.globalAlpha = 1;
      });
      g.fillStyle = ink(0.12); g.fillRect(x + pad, ry + (small ? 56 : 74), W - pad * 2, 1);
      line('Likely physical. Not confirmed yet.', ry + (small ? 82 : 108), ink(0.66), f(small ? 14 : 17, 500));
      const act = clamp(s[6]);
      if (act > 0.01) {
        const by = y + H - pad - (small ? 42 : 52);
        const bw = small ? 148 : 176;
        const pulse = still ? 0 : (t * 0.6) % 1;
        g.strokeStyle = rgb(AQUA, (1 - pulse) * act); g.lineWidth = 2;
        g.beginPath(); g.roundRect(x + pad - pulse * 10, by - pulse * 10, bw + pulse * 20, (small ? 42 : 52) + pulse * 20, 40); g.stroke();
        g.fillStyle = ink(act); g.beginPath(); g.roundRect(x + pad, by, bw, small ? 42 : 52, 40); g.fill();
        g.font = f(small ? 15 : 17); g.fillStyle = rgb(WHITE, act);
        g.fillText('Raise a ticket', x + pad + (bw - g.measureText('Raise a ticket').width) / 2, by + (small ? 27 : 32));
      }
    }
  };
  return (
    <section className="cpx-pin cpx-dark aix-scene aix-think" ref={ref} style={{ '--len': 6.4 }}>
      <div className="cpx-stage">
        <Canvas draw={draw} label="The number 99.21 becomes one of six ports, falls below a target line, opens into a month with two bursts of drops, is checked against planned work, tickets and alerts, and ends as a short answer with a button." />
        <Lines items={STEPS} step={step} />
      </div>
    </section>
  );
}

/* ---------- how to show it ---------- */

const RANKED = [...PORTS].sort((a, b) => a.rank - b.rank);
const tone = (v) => (v < TARGET ? 'bad' : v < 99.9 ? 'watch' : 'good');

function Words() {
  return (
    <p className="words">
      Over the last 30 days your six live ports had a mean availability of 99.82%. Chennai was at 99.99%, Mumbai was at 99.72%, and Delhi, Hyderabad and Pune were at 100%. The highest latency was 3.4 µs against a threshold of 5 µs. There were 31 connection drops in total, <mark>of which 28 were on Bengaluru, where availability was 99.21% against a target of 99.70%</mark>. The other ports stayed within their targets for the period.
    </p>
  );
}

function Grid() {
  return (
    <table>
      <thead><tr><th>Port</th><th>Availability</th><th>Target</th></tr></thead>
      <tbody>{PORTS.map((p) => <tr key={p.t}><td>{p.t}</td><td>{p.v.toFixed(2)}%</td><td>99.70%</td></tr>)}</tbody>
    </table>
  );
}

/* six ports over a month, drawn as the usual tangle of lines */
const line = (i) => Array.from({ length: 61 }, (_, k) => {
  const d = k / 2;
  const dip = i === 3 ? 74 * Math.exp(-(((d - 9.4) / 0.8) ** 2)) + 92 * Math.exp(-(((d - 17.4) / 0.9) ** 2)) : i === 1 ? 26 * Math.exp(-(((d - 22) / 2.4) ** 2)) : 0;
  return `${k ? 'L' : 'M'}${(k / 60) * 600} ${(34 + i * 9 + Math.sin(k * 0.7 + i * 2) * 5 + dip * 1.5).toFixed(1)}`;
}).join('');
function Graph() {
  return (
    <svg viewBox="0 0 600 260" role="img" aria-label="Six lines over thirty days. One of them dips twice.">
      {[60, 120, 180, 240].map((y) => <path key={y} className="rule" d={`M0 ${y}H600`} />)}
      {PORTS.map((p, i) => <path key={p.t} d={line(i)} style={{ stroke: ['#2B6BFF', '#B7791F', '#8A5BFF', '#FF7A1A', '#0FB57E', '#6E6E73'][i] }} />)}
    </svg>
  );
}

function First() {
  return (
    <div className="first">
      <h4>Five of your six ports met their target. Bengaluru needs attention.</h4>
      <ul>
        {RANKED.map((p) => (
          <li key={p.t} className={tone(p.v)}>
            <span>{p.t}</span>
            <i aria-hidden="true"><b style={{ width: `${((p.v - LOW) / (100 - LOW)) * 100}%` }} /></i>
            <em>{p.v.toFixed(2)}%</em>
          </li>
        ))}
      </ul>
      <p><b>Why:</b> 28 drops, in two bursts. Likely physical, not confirmed.</p>
      <span className="act" aria-hidden="true">Raise a ticket</span>
    </div>
  );
}

const FORMS = [
  { t: 'In words', C: Words, h: 'Correct, and nobody finishes it.', p: 'The one thing that matters is buried in the middle. It became a rule: more than three numbers never go out as words alone.' },
  { t: 'As a table', C: Grid, h: 'All the numbers. All the work, too.', p: 'Every row looks the same, so the reader has to find the problem. It stays as a view you can switch to.' },
  { t: 'As a chart', C: Graph, h: 'Something dipped. So what?', p: 'Good for when it happened. It doesn’t say which port needs you, or what to do next.' },
  { t: 'Answer first', C: First, h: 'This is the one we kept.', p: 'What to know, then the proof with the worst on top, then why, then what to do. The chart and the table open from here.' },
];

export function Previews() {
  const [i, setI] = useState(0);
  const { C, h, p } = FORMS[i];
  return (
    <div className="aix-prev">
      <div className="tabs" role="group" aria-label="Show the answer">
        {FORMS.map((f, k) => <button key={f.t} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{f.t}</button>)}
      </div>
      <div className="pane"><div key={i}><C /></div></div>
      <div className={cx('says', i === 3 && 'kept')} aria-live="polite"><h4>{h}</h4><p>{p}</p></div>
      <p className="fine">Redrawn for this page, on sample data.</p>
    </div>
  );
}
