import { useRef, useState } from 'react';
import useScene from '../../story/useScene';
import { Canvas, clamp, cx, ease, mix, span, wob } from '../devportal/shared';
import { Lines } from '../customerportal/scenes';

/* The drawn parts of the Alert Management story:

     WhileAway    a day on the network, and how little of it anyone sees
     Shift        monitoring you visit, next to monitoring that reaches you
     RuleLab      write a rule and see which spikes it would tell you about
     Scenarios    one feature, and what each kind of customer meets
     Message      an alert and its recovery, taken apart
     SixForFive   a 20% increase, drawn as six where there were five

   Black and white. Red is a breach, green is healthy or on Premium. */

const RED = '#FF5147';
const GREEN = '#27D3A2';
const INK_RED = '#D92D20';
const INK_GREEN = '#0B8F63';

const prefersStill = typeof window !== 'undefined'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the problem ---------- */

const AWAY = [
  { t: 'A network runs all day.', p: 'A customer opens Polarin, sees that everything is fine, and gets back to work.' },
  { t: 'Nobody sits and watches it.', p: 'They shouldn’t have to. But monitoring only helps while someone is looking.' },
  { t: 'Trouble doesn’t wait for a visit.', p: 'It lands in the hours between. The customer finds out when their own users do.' },
  { t: 'So they take a precaution.', p: 'One rule, set on a day when nothing is wrong. Then they close the tab.' },
  { t: 'Now the network comes to them.', p: 'The alert goes out while Polarin is closed, early enough to act on.' },
  { t: 'Covered, even when nobody’s looking.', p: 'That’s worth more than another chart. It became the case for VISTA Premium.' },
];

/* one day, left to right. visits: when the customer has Polarin open */
const VISITS = [[0.08, 0.17], [0.8, 0.88]];
const LEVEL = 0.5;
const spell = (u) => ease(span(u, 0.4, 0.47)) * (1 - ease(span(u, 0.6, 0.68)));

export function WhileAway() {
  const at = useRef(0);
  const [ref, step] = useScene({ steps: AWAY.length, onFrame: (p) => { at.current = p; } });
  const draw = (g, w, h, t, dt, still) => {
    const p = still ? 1 : at.current;
    /* the day plays over the first three steps, and trouble lands in the third */
    const q = p < 1 / 3 ? p * 3 * 0.4 : 0.4 + span(p, 1 / 3, 0.48) * 0.6;
    const rule = ease(span(p, 0.52, 0.6));
    const alert = ease(span(p, 0.68, 0.76));
    const clear = ease(span(p, 0.76, 0.82));
    const all = ease(span(p, 0.85, 0.95));
    const X = (u) => u * (w - 12);
    const Y = (u) => h * mix(0.68, 0.34, spell(u) + wob(u * 40, 2) * 0.08);
    const line = h * mix(0.68, 0.34, LEVEL);
    const top = h * 0.2;
    const foot = h * 0.8;
    const hand = '500 26px Caveat, cursive';
    const text = (s, x, y, color, font) => {
      g.font = font; g.fillStyle = color; g.textAlign = 'left';
      const tw = g.measureText(s).width;
      g.fillText(s, clamp(x - tw / 2, 0, w - tw), y);
    };

    VISITS.forEach(([a, b]) => {
      const on = span(q, a, b);
      if (!on) return;
      g.fillStyle = 'rgba(255,255,255,.13)';
      g.fillRect(X(a), top, (X(b) - X(a)) * on, foot - top);
      g.globalAlpha = on * (1 - (w < 560 ? alert : all)); /* narrow: make room for 'Back to normal' */
      text('Polarin open', X((a + b) / 2), foot + 32, '#A9A9B0', hand);
      g.globalAlpha = 1;
    });
    if (all) { g.fillStyle = `rgba(39,211,162,${0.13 * all})`; g.fillRect(0, top, w * all, foot - top); }

    if (rule) {
      g.setLineDash([6, 7]); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(X(0.12), line); g.lineTo(mix(X(0.12), w, rule), line); g.stroke(); g.setLineDash([]);
    }
    g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round';
    const N = 280;
    for (let i = 0; i < N * q; i += 1) {
      const a = i / N;
      const b = Math.min(q, (i + 1.4) / N);
      const seen = VISITS.some(([c, d]) => a >= c && a <= d);
      const grey = Math.round(mix(98, 255, all));
      g.strokeStyle = alert && Y(a) < line ? RED : seen ? '#FFFFFF' : `rgb(${grey},${grey},${grey})`;
      g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.stroke();
    }

    const unseen = ease(span(q, 0.55, 0.65)) * (1 - alert);
    if (unseen) { g.globalAlpha = unseen; text('nobody’s looking', X(0.535), h * 0.34 - 34, '#FFFFFF', '500 29px Caveat, cursive'); g.globalAlpha = 1; }

    [[rule, 0.12, line, 'rule set', '#FFFFFF', -1], [alert, 0.49, Y(0.49), 'Alert sent', RED, -1], [clear, 0.68, Y(0.68), 'Back to normal', GREEN, 1]].forEach(([on, u, y, label, color, side]) => {
      if (!on) return;
      const x = X(u);
      const end = y + side * 44 * on;
      g.globalAlpha = on;
      g.strokeStyle = color; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x, end); g.stroke();
      g.fillStyle = color; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
      text(label, x, side < 0 ? end - 12 : end + 24, color, color === '#FFFFFF' ? hand : "600 19px 'Inter Tight', sans-serif");
      if (color !== '#FFFFFF' && !still) {
        const r = (t * 0.8 + u) % 1;
        g.globalAlpha = on * (1 - r) * 0.6;
        g.beginPath(); g.arc(x, y, 6 + r * 26, 0, 7); g.stroke();
      }
      g.globalAlpha = 1;
    });
  };
  return (
    <section className="cpx-pin cpx-dark amx-first" ref={ref} style={{ '--len': 5 }}>
      <div className="cpx-stage">
        <Canvas draw={draw} label="One day on a network. The customer has Polarin open twice, briefly, and trouble lands in between. Once a rule is set, an alert is sent at that moment, a second message says it is back to normal, and the whole day is covered." />
        <Lines items={AWAY} step={step} />
      </div>
    </section>
  );
}

/* what changes, for the customer and for the business */
const SHIFT = [
  { t: 'Monitoring you visit', rows: [['When it helps', 'While someone is looking'], ['Who moves first', 'The customer'], ['At checkout', 'Nice to have, easy to skip']] },
  { t: 'Monitoring that reaches you', on: true, rows: [['When it helps', 'All day'], ['Who moves first', 'The network'], ['At checkout', 'Protection, a reason to pay']] },
];

export function Shift() {
  const [ref] = useScene({ range: 'view' });
  return (
    <div className="amx-shift" ref={ref}>
      {SHIFT.map((s) => (
        <div key={s.t} className={s.on ? 'on' : undefined}>
          <h4>{s.t}</h4>
          <div className="day" aria-hidden="true">
            {s.on ? <i style={{ left: 0, width: '100%' }} /> : VISITS.map(([a, b]) => <i key={a} style={{ left: `${a * 100}%`, width: `${(b - a) * 100}%` }} />)}
          </div>
          <dl>{s.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
      ))}
    </div>
  );
}

/* ---------- the rule ---------- */

/* one sample every five minutes, eight hours. spikes: centre, half width,
   height. Invented data: it only has to behave like a network */
const COUNT = 97;
const METRICS = [
  { t: 'Latency', unit: 'ms', from: 10, to: 60, dp: 0, seed: 1, spikes: [[13, 1.6, 0.62], [33, 3.4, 0.5], [59, 9.5, 0.58], [86, 1.8, 0.52]] },
  { t: 'Packet loss', unit: '%', from: 0, to: 2, dp: 1, seed: 5, spikes: [[21, 6, 0.55], [44, 1.6, 0.66], [55, 1.8, 0.48], [78, 3.6, 0.52]] },
  { t: 'Traffic', unit: '% of the link', from: 0, to: 100, dp: 0, seed: 9, spikes: [[17, 3, 0.4], [48, 13, 0.56], [83, 5, 0.42]] },
].map((m) => ({
  ...m,
  data: Array.from({ length: COUNT }, (_, i) => clamp(m.spikes.reduce((v, [c, hw, up]) => v + up * Math.exp(-(((i - c) / hw) ** 4)), 0.2 + wob(i * 0.55, m.seed) * 0.05), 0.02, 0.98)),
}));
const HOLDS = [15, 30, 45, 60];

/* stretches above the level, as [from, to] in samples */
function runsOver(data, level) {
  const out = [];
  let from = -1;
  data.forEach((v, i) => {
    if (v > level && from < 0) from = i;
    if ((v <= level || i === data.length - 1) && from >= 0) { out.push([from, i]); from = -1; }
  });
  return out;
}

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export function RuleLab() {
  const [m, setM] = useState(0);
  const [hold, setHold] = useState(30);
  const [level, setLevel] = useState(45);
  const metric = METRICS[m];
  const lv = level / 100;
  const runs = runsOver(metric.data, lv);
  const told = runs.filter(([a, b]) => (b - a) * 5 >= hold);
  const value = mix(metric.from, metric.to, lv).toFixed(metric.dp);
  const ignored = runs.length - told.length;

  const draw = (g, w, h, t, dt, still) => {
    const top = 34;
    const X = (i) => (i / (COUNT - 1)) * w;
    const Y = (v) => mix(h - 30, top, v);
    const at = (i) => { const a = Math.floor(i); return mix(metric.data[a], metric.data[Math.min(COUNT - 1, a + 1)], i - a); };
    const ly = Y(lv);
    runs.forEach(([a, b]) => {
      const yes = (b - a) * 5 >= hold;
      g.save();
      g.beginPath(); g.rect(X(a - 1), 0, X(b - a + 1), ly); g.clip();
      g.beginPath(); g.moveTo(X(a - 1), ly);
      for (let i = Math.max(0, a - 1); i <= b; i += 1) g.lineTo(X(i), Y(metric.data[i]));
      g.lineTo(X(b), ly);
      g.fillStyle = yes ? 'rgba(217,45,32,.14)' : '#ECECF0'; g.fill();
      g.restore();
    });
    g.lineWidth = 2.5; g.lineJoin = 'round'; g.strokeStyle = '#1D1D1F';
    g.beginPath(); metric.data.forEach((v, i) => g.lineTo(X(i), Y(v))); g.stroke();
    g.setLineDash([6, 6]); g.lineWidth = 1.5; g.strokeStyle = '#86868B';
    g.beginPath(); g.moveTo(0, ly); g.lineTo(w, ly); g.stroke(); g.setLineDash([]);

    told.forEach(([a, b]) => {
      const s = a + hold / 5;
      [[s, INK_RED], [b, INK_GREEN]].forEach(([i, c], k) => {
        const x = X(i);
        const y = k ? Y(at(i)) : ly;
        if (!still) {
          const r = (t * 0.7 + k * 0.5) % 1;
          g.globalAlpha = (1 - r) * 0.5; g.strokeStyle = c; g.lineWidth = 1.5;
          g.beginPath(); g.arc(x, y, 6 + r * 18, 0, 7); g.stroke(); g.globalAlpha = 1;
        }
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
        g.fillStyle = c; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
      });
      /* the wait before it speaks */
      g.strokeStyle = INK_RED; g.lineWidth = 3;
      g.beginPath(); g.moveTo(X(a), ly); g.lineTo(X(s) - 9, ly); g.stroke();
    });
  };

  return (
    <div className="amx-lab">
      <p className="rule">
        Tell me when <b>{metric.t.toLowerCase()}</b> stays above <b>{value}{metric.unit === 'ms' ? '\u00a0ms' : metric.unit}</b> for <b>{hold} minutes</b>.
      </p>
      <div className="knobs">
        <div role="group" aria-label="Metric">
          <span>Metric</span>
          {METRICS.map((x, i) => <button key={x.t} type="button" aria-pressed={i === m} onClick={() => setM(i)}>{x.t}</button>)}
        </div>
        <label>
          <span>Level</span>
          <input type="range" min="26" max="85" value={level} onChange={(e) => setLevel(Number(e.target.value))} aria-valuetext={`${value} ${metric.unit}`} />
        </label>
        <div role="group" aria-label="Hold for">
          <span>Hold for</span>
          {HOLDS.map((x) => <button key={x} type="button" aria-pressed={x === hold} onClick={() => setHold(x)}>{x} min</button>)}
        </div>
      </div>
      <Canvas draw={draw} label={`Eight sample hours of ${metric.t.toLowerCase()}, with the alert level drawn across`} />
      <p className="out" aria-live="polite">
        <span className="red">{count(told.length, 'alert', 'alerts')}</span>
        <span className="green">{count(told.length, 'all-clear', 'all-clears')}</span>
        <span>{count(ignored, 'blip', 'blips')} ignored</span>
      </p>
    </div>
  );
}

/* ---------- every kind of customer ---------- */

const LINKS = ['Mumbai to Singapore', 'Chennai to Frankfurt', 'Delhi to AWS'];
/* rows: [state, what the row says]. state is on, off, paused or none */
const CASES = [
  { t: 'New customer', p: 'Ordering a first service. VISTA is one step in that order, with a free plan and Premium side by side.', rows: [['on', 'Premium, in the order'], ['none'], ['none']], out: 'Alerts are ready to set up from the first day.' },
  { t: 'Existing, no Premium', p: 'The alerts page explains itself: what alerts do, and what they need.', rows: [['off', 'Needs Premium'], ['off', 'Needs Premium'], ['off', 'Needs Premium']], out: 'One button to upgrade, or a talk with their account manager.' },
  { t: 'Existing, Premium on some', p: 'Premium belongs to a service, not an account. So the list shows everything, and only some of it can be picked.', rows: [['on', 'Can be watched'], ['off', 'Upgrade'], ['off', 'Upgrade']], out: '“Select all” takes the Premium ones, and says how many it skipped.' },
  { t: 'Existing, Premium on all', p: 'No gate and no pitch. The page opens on writing the first rule.', rows: [['on', 'Watched'], ['on', 'Watched'], ['on', 'Watched']], out: 'One rule can cover every service.' },
  { t: 'Premium runs out', p: 'On one service, Premium ends. The rule on it stops, and the customer is told why.', rows: [['on', 'Watched'], ['on', 'Watched'], ['paused', 'Rule paused']], out: 'Paused, never deleted. Turn Premium back on and carry on.' },
  { t: 'Can look, not change', p: 'Admins write the rules. Everyone else who can see services sees the alerts.', rows: [['on', 'View only'], ['on', 'View only'], ['on', 'View only']], out: 'Nobody switches off an alert by accident.' },
  { t: 'Not on Polarin yet', p: 'A teammate is added as a recipient. They get an invite along with it.', rows: [['on', 'Emails them too'], ['none'], ['none']], out: 'The right person hears about it, and the account gains a user.' },
];

function Board({ c }) {
  return (
    <div className="board">
      {LINKS.map((l, i) => {
        const [state, says] = c.rows[i];
        return (
          <div key={l} className={cx('svc', state)} aria-hidden={state === 'none' || undefined}>
            <b>{l}</b>
            <svg viewBox="0 0 240 40" preserveAspectRatio="none" aria-hidden="true">
              <path d={state !== 'on' ? 'M0 20H240' : `M0 20${Array.from({ length: 48 }, (_, k) => `L${(k + 1) * 5} ${(20 + wob(k * 0.7, i * 4 + 1) * 15).toFixed(1)}`).join('')}`} />
            </svg>
            <span>{says || ''}</span>
          </div>
        );
      })}
      <p>{c.out}</p>
    </div>
  );
}

export function Scenarios() {
  const [ref, step] = useScene({ steps: CASES.length });
  if (prefersStill) {
    return (
      <div className="amx-cases still">
        {CASES.map((c) => <div key={c.t}><h4>{c.t}</h4><p>{c.p}</p><Board c={c} /></div>)}
      </div>
    );
  }
  const jump = (i) => {
    const el = ref.current;
    const panel = el.closest('.ovl-panel');
    const top = el.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop;
    panel.scrollTo({ top: top + ((i + 0.5) / CASES.length) * (el.offsetHeight - panel.clientHeight), behavior: 'smooth' });
  };
  return (
    <div className="amx-cases" ref={ref} style={{ '--n': CASES.length }}>
      <div className="stage">
        <ol>
          {CASES.map((c, i) => (
            <li key={c.t} className={i === step ? 'on' : undefined}>
              <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => jump(i)}>{c.t}</button>
              <div><p>{c.p}</p></div>
            </li>
          ))}
        </ol>
        <Board c={CASES[step]} />
      </div>
    </div>
  );
}

/* ---------- the message ---------- */

const PARTS = ['What happened', 'Which service', 'What to do'];
const MESSAGES = [
  { tab: 'When it goes wrong', tag: 'Critical', says: ['Latency has gone above your alert level.', 'Mumbai to Singapore', 'This may slow down applications on this path. We’re monitoring it. No action needed from you.'] },
  { tab: 'When it’s over', tag: 'Returned to normal', ok: true, says: ['Latency is back within your alert level.', 'Mumbai to Singapore', 'No action needed. This alert is now closed.'], times: [['Started', '14:02'], ['Cleared', '14:37'], ['Lasted', '35 min']] },
];

export function Message() {
  const [i, setI] = useState(0);
  const m = MESSAGES[i];
  return (
    <div className="amx-msg">
      <div className="tabs" role="group" aria-label="Which message">
        {MESSAGES.map((x, k) => <button key={x.tab} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{x.tab}</button>)}
      </div>
      <div className={cx('note', m.ok && 'ok')} key={i}>
        <span className="tag">{m.tag}</span>
        <dl>{PARTS.map((q, k) => <div key={q} style={{ '--k': k }}><dt>{q}</dt><dd>{m.says[k]}</dd></div>)}</dl>
        {m.times ? <ul>{m.times.map(([k, v]) => <li key={k}><span>{k}</span><b>{v}</b></li>)}</ul> : null}
      </div>
    </div>
  );
}

/* ---------- the result ---------- */

const RESULT = [
  { t: 'For every five VISTA picks before…' },
  { t: '…there are six now.', p: 'A 20% increase in VISTA add-on selection, after this release.' },
];

export function SixForFive() {
  const at = useRef(0);
  const [ref, step] = useScene({ steps: 2, onFrame: (p) => { at.current = p; } });
  const draw = (g, w, h, t, dt, still) => {
    const p = still ? 1 : at.current;
    const six = ease(span(p, 0.46, 0.72));
    const gap = w / 6;
    const amp = Math.min(gap * 0.2, 34);
    for (let i = 0; i < 6; i += 1) {
      const last = i === 5;
      const on = last ? six : ease(span(p, i * 0.05, 0.12 + i * 0.05));
      /* the row stays centred: five wide, then six */
      const x = gap * (i + 0.5) + (gap / 2) * (1 - six);
      const tall = h * 0.56 * on;
      const y0 = h * 0.8;
      g.beginPath();
      for (let k = 0; k <= 60; k += 1) {
        const u = k / 60;
        g.lineTo(x + Math.sin(u * 7 - (still ? 0 : t * 1.4) + i * 1.1) * amp * Math.sin(u * Math.PI) * on, y0 - u * tall);
      }
      g.strokeStyle = last ? GREEN : '#FFFFFF';
      g.globalAlpha = last ? six : mix(0.15, 1, on);
      g.lineWidth = Math.max(4, Math.min(11, w / 90)); g.lineCap = 'round'; g.stroke();
      g.fillStyle = g.strokeStyle;
      g.beginPath(); g.arc(x, y0 - tall, Math.max(8, Math.min(18, w / 52)), 0, 7); g.fill();
      g.globalAlpha = 1;
    }
  };
  return (
    <section className="cpx-pin cpx-dark amx-six" ref={ref} style={{ '--len': 2.6 }}>
      <div className="cpx-stage">
        <Canvas draw={draw} label="Five white signal lines stand in a row, and a sixth one grows beside them in green." />
        <Lines items={RESULT} step={step} />
      </div>
    </section>
  );
}
