import { useRef, useState } from 'react';
import useScene from '../../story/useScene';
import { Canvas, clamp, cx, ease, mix, span } from '../devportal/shared';
import { Lines } from '../customerportal/scenes';
import { AQUA, FONT, label, rnd, small } from './dots';

/* How the agents were made:

     AgentRun   one question travels through the seven steps
     OneAgent   the first agent's settings, and why
     Reader     the form it fills in, and the route that follows
     ApiMap     the API documents become a map that a question can light up

   Filled aqua circles think (they use a model). White squares only fetch. */

const aqua = (a) => `rgba(${AQUA.join()},${a})`;
const white = (a) => `rgba(255,255,255,${a})`;
const follow = (from, to, dt, still, speed = 6) => from + (to - from) * (still ? 1 : 1 - Math.exp(-dt * speed));

/* ---------- the run ---------- */

const STEPS = [
  { t: 'Understand the question', thinks: true, p: 'It rewrites the question so it stands on its own, finds the service in it, and decides if it’s ours to answer. It has no tools and it can’t reply.' },
  { t: 'Find the right APIs', p: 'It searches a map of our APIs for the few that can help. More on that map in a moment.' },
  { t: 'Load their services', p: 'It gets the list of services this customer has. Who the customer is comes from the portal, never from the question.' },
  { t: 'Plan the calls', thinks: true, p: 'It works out exactly what to request, before anything is sent.' },
  { t: 'Call the APIs', p: 'It can send several requests in one go, then it gathers what comes back.' },
  { t: 'Prepare the answer', thinks: true, p: 'It turns what came back into an answer: what to know, the evidence, what to do.' },
];
const SIDE = { t: 'Read the product guide' };
const RUN = [
  { t: 'Seven steps, not one big prompt.', p: 'Each step has one job and hands its result to the next. If an answer is wrong, we can see where it went wrong.' },
  ...STEPS.map((s) => ({ t: s.t, p: s.p, tag: s.thinks ? 'An agent thinks' : 'A tool fetches' })),
  { t: 'Or it takes the short way.', p: 'Some questions don’t need customer data. It reads the product guide and goes straight to the answer.', tag: 'The seventh step' },
];

function node(g, x, y, r, thinks, on, now, t) {
  if (now > 0.01) {
    const q = (t * 0.7) % 1;
    g.strokeStyle = thinks ? aqua((1 - q) * 0.7 * now) : white((1 - q) * 0.5 * now); g.lineWidth = 1.5;
    g.beginPath(); g.arc(x, y, r + 6 + q * 20, 0, 7); g.stroke();
  }
  g.fillStyle = '#08090B'; g.strokeStyle = thinks ? aqua(0.35 + on * 0.65) : white(0.3 + on * 0.7); g.lineWidth = 2;
  g.beginPath();
  if (thinks) g.arc(x, y, r, 0, 7); else g.roundRect(x - r * 0.86, y - r * 0.86, r * 1.72, r * 1.72, 5);
  g.fill();
  g.fillStyle = thinks ? aqua(on) : white(on * 0.95); g.fill(); g.stroke();
}

export function AgentRun() {
  const at = useRef(0);
  const lit = useRef(Array(7).fill(0));
  const short = useRef(0);
  const pos = useRef(null);
  const [ref, step] = useScene({ steps: RUN.length, onFrame: (p) => { at.current = p; } });
  const draw = (g, w, h, t, dt, still) => {
    const now = still ? 0 : Math.min(7, Math.floor(at.current * 8));
    const r = small ? 11 : 17;
    const X = r + (small ? 14 : 40);
    const Y = (i) => h * mix(0.1, 0.9, i / 5);
    const side = [w - r - (small ? 14 : 60), h * 0.5];
    short.current = follow(short.current, now === 7 ? 1 : 0, dt, still, 5);
    const s = short.current;

    /* the main road, and the short way round */
    g.lineWidth = 2; g.strokeStyle = white(0.16);
    g.beginPath(); g.moveTo(X, Y(0)); g.lineTo(X, Y(5)); g.stroke();
    const tab = X + r + (small ? 20 : 22);
    /* it leaves and rejoins beside the labels, so it never crosses a word */
    g.font = `600 ${small ? 14 : 18}px ${FONT}`;
    const end = (i) => tab + g.measureText(STEPS[i].t).width + 12;
    const C1 = [[end(0), Y(0)], [side[0], Y(0)], [side[0], h * 0.26], side];
    const C2 = [side, [side[0], h * 0.74], [side[0], Y(5)], [end(5), Y(5)]];
    const curve = (c) => { g.beginPath(); g.moveTo(...c[0]); g.bezierCurveTo(...c[1], ...c[2], ...c[3]); g.stroke(); };
    const on = (c, u) => [0, 1].map((k) => (1 - u) ** 3 * c[0][k] + 3 * (1 - u) ** 2 * u * c[1][k] + 3 * (1 - u) * u * u * c[2][k] + u ** 3 * c[3][k]);
    g.strokeStyle = white(0.12 + s * 0.2); g.setLineDash([4, 7]); curve(C1); curve(C2); g.setLineDash([]);
    if (now > 1 && now < 7) { g.strokeStyle = aqua(0.8); g.beginPath(); g.moveTo(X, Y(0)); g.lineTo(X, mix(Y(0), Y(5), clamp((pos.current ?? 0) / 5))); g.stroke(); }

    for (let i = 0; i < 7; i += 1) {
      const want = still ? 1 : now === 7 ? (i === 0 || i >= 5 ? 1 : 0) : i < 6 && now > i ? 1 : 0;
      lit.current[i] = follow(lit.current[i], want, dt, still);
    }
    STEPS.forEach((x, i) => {
      const o = lit.current[i];
      node(g, X, Y(i), r, x.thinks, o, now === i + 1 && !still ? 1 : 0, t);
      label(g, w, x.t, tab, Y(i) + (small ? 5 : 6), white(0.4 + o * 0.6), `600 ${small ? 14 : 18}px ${FONT}`, 'left');
    });
    node(g, ...side, r, false, lit.current[6], now === 7 && !still ? 1 : 0, t);
    /* the side label sits left of its node, clear of the main road */
    g.font = `600 ${small ? 13 : 16}px ${FONT}`;
    SIDE.t.split(' product ').forEach((part, k) => {
      const text = k ? `product ${part}` : part;
      label(g, w, text, side[0] - r - 14 - g.measureText(text).width, side[1] + (k ? 14 : -5), white(0.4 + lit.current[6] * 0.6), g.font, 'left');
    });

    /* the question itself: a small swarm on the move */
    if (still) return;
    pos.current = follow(pos.current ?? 0, now === 7 ? 0 : Math.max(0, now - 1), dt, false, 4);
    for (let q = 0; q < 26; q += 1) {
      const loop = (t * 0.34 + q * 0.006) % 1;
      const u = ease(loop);
      const [sx, sy] = u < 0.5 ? on(C1, u * 2) : on(C2, u * 2 - 1);
      const mx = X; const my = mix(Y(0), Y(5), pos.current / 5);
      const th = q * 2.4 + t * 1.6; const R = r + 7 + rnd(q, 2) * 9;
      const x = mix(mx + Math.cos(th) * R, sx + (rnd(q, 3) - 0.5) * 12, s);
      const y = mix(my + Math.sin(th) * R, sy + (rnd(q, 4) - 0.5) * 12, s);
      g.fillStyle = q % 3 ? aqua(0.85) : white(0.9);
      g.beginPath(); g.arc(x, y, 1.3 + rnd(q, 5) * 1.3, 0, 7); g.fill();
    }
  };
  return (
    <section className="cpx-pin cpx-dark aix-scene aix-run" ref={ref} style={{ '--len': 7 }}>
      <div className="cpx-stage">
        <Canvas draw={draw} label="Six steps in a line, three of them agents and three of them tools, with a seventh step on a shorter path around the side. A question moves from step to step." />
        <Lines items={RUN} step={step} />
      </div>
    </section>
  );
}

/* ---------- one agent's settings ---------- */

const LEVELS = ['Off', 'Low', 'Medium', 'High', 'Extra', 'Max'];

export function OneAgent() {
  const [ref] = useScene({ range: 'view' });
  return (
    <div className="aix-set" ref={ref}>
      <h4>The first agent, opened up</h4>
      <dl>
        <div>
          <dt>Temperature</dt>
          <dd><span className="slide" aria-hidden="true"><i /></span><b>0.1</b></dd>
          <dd className="why">Close to zero. The same question should be read the same way every time.</dd>
        </div>
        <div>
          <dt>Reasoning</dt>
          <dd><span className="levels" aria-hidden="true">{LEVELS.map((l, i) => <i key={l} className={i <= 2 ? 'on' : undefined} />)}</span><b>Medium</b></dd>
          <dd className="why">Enough to untangle a vague question.</dd>
        </div>
        <div>
          <dt>Web search</dt>
          <dd><span className="switch" aria-hidden="true"><i /></span><b>Off</b></dd>
          <dd className="why">It deals with this customer’s network, so the web has nothing to add.</dd>
        </div>
        <div>
          <dt>Tools</dt>
          <dd><span className="slots" aria-hidden="true"><i /><i /><i /></span><b>None</b></dd>
          <dd className="why">It can read the question and pass it on. Nothing else.</dd>
        </div>
      </dl>
    </div>
  );
}

/* ---------- the form, and the route it sets ---------- */

const READS = [
  {
    q: 'Why is my Bengaluru port dropping again?',
    form: [['Ours to answer?', 'Yes'], ['In full', 'Why has my Bengaluru port dropped again in the last 30 days?'], ['Service', 'Bengaluru DC1'], ['Look for', 'Connection drops, alerts, past tickets']],
    path: [0, 1, 2, 3, 4, 5],
    end: 'It takes the full route, and comes back with this customer’s own data.',
  },
  {
    q: 'What is a virtual connection?',
    form: [['Ours to answer?', 'Yes, from the product guide'], ['In full', 'What is a virtual connection on Polarin?'], ['Service', 'None'], ['Look for', 'Virtual connection']],
    path: [0, 6, 5],
    end: 'No customer data needed, so none is fetched.',
  },
  {
    q: 'Can you lower my bill?',
    form: [['Ours to answer?', 'No'], ['In full', 'Can my bill be reduced?'], ['Service', 'None'], ['Why not', 'Billing is outside what it handles']],
    path: [0, 6, 5],
    end: 'It says so, and points to the account manager.',
  },
];
const ROAD = ['Understand', 'Find APIs', 'Load services', 'Plan', 'Call', 'Answer', 'Product guide'];

export function Reader() {
  const [i, setI] = useState(0);
  const r = READS[i];
  return (
    <div className="aix-read">
      <div className="tabs" role="group" aria-label="Pick a question">
        {READS.map((x, k) => <button key={x.q} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{x.q}</button>)}
      </div>
      <dl key={r.q} aria-live="polite">
        {r.form.map(([k, v], n) => <div key={k} style={{ '--k': n }}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <ol className={cx('road', r.path.length === 3 && 'short')} key={`road-${i}`}>
        {ROAD.map((s, n) => {
          const k = r.path.indexOf(n);
          return <li key={s} className={cx(k >= 0 && 'on', [0, 3, 5].includes(n) && 'thinks', n === 6 && 'side')} style={{ '--k': k }}><i aria-hidden="true" /><span>{s}</span>{k < 0 ? <em className="skip">skipped</em> : null}</li>;
        })}
      </ol>
      <p className="end">{r.end}</p>
      <p className="fine">A drawn example with sample names. The real form has a few more fields.</p>
    </div>
  );
}

/* ---------- the map of the APIs ---------- */

const MAP = [
  { t: 'How does it know which API to use?', p: 'It doesn’t memorise them. It looks them up.' },
  { t: 'The API documents go in.', p: 'A Swagger file already describes every API. Plain code reads it. We left the model out of this step, because there was nothing to guess.' },
  { t: 'A map comes out.', p: 'Each API, what it needs, and what it’s about: a port, a ticket, an alert.' },
  { t: 'A question lights up a few.', p: 'It follows the links to the calls that can help. The rest stay dark.' },
  { t: 'A new API means a new map.', p: 'Load the file and build it again. The agent stays as it is.' },
];
/* what the APIs are about, as places on the canvas; the calls around each */
const HUBS = [
  { t: 'Port', x: 0.44, y: 0.42, calls: 5, hot: 3 },
  { t: 'Alert', x: 0.77, y: 0.27, calls: 3, hot: 1 },
  { t: 'Ticket', x: 0.76, y: 0.68, calls: 3, hot: 0 },
  { t: 'Service', x: 0.2, y: 0.7, calls: 3, hot: 0 },
  { t: 'Account', x: 0.17, y: 0.2, calls: 2, hot: 0 },
];
/* kind 0 a thing, 1 an API, 2 something the API needs */
const NODES = HUBS.flatMap((h, a) => [
  { k: 0, hub: a, hot: h.hot > 0 },
  ...Array.from({ length: h.calls }, (_, b) => {
    const th = (b / h.calls) * Math.PI * 2 + a * 1.1;
    return [{ k: 1, hub: a, th, hot: b < h.hot }, ...Array.from({ length: 4 }, (__, c) => ({ k: 2, hub: a, th, off: (c - 1.5) * 0.5, hot: b < h.hot }))];
  }).flat(),
]);
const LINKS = [[0, 1], [0, 3], [3, 4], [1, 2], [0, 2]];

export function ApiMap() {
  const at = useRef(0);
  const grown = useRef(0);
  const glow = useRef(0);
  const [ref, step] = useScene({ steps: MAP.length, onFrame: (p) => { at.current = p; } });
  const draw = (g, w, h, t, dt, still) => {
    const now = still ? 3 : Math.min(4, Math.floor(at.current * 5));
    grown.current = still ? 1 : ease(span(at.current, 0.34, 0.52));
    glow.current = follow(glow.current, now === 3 ? 1 : 0, dt, still, 4);
    const m = grown.current;
    const hot = glow.current;
    const S = Math.min(w, h);
    const hub = (a) => [HUBS[a].x * w, HUBS[a].y * h];

    /* where a node sits on the map, and where it sat in the document */
    const P = NODES.map((n, i) => {
      const [hx, hy] = hub(n.hub);
      const R1 = S * 0.12;
      let x = hx; let y = hy;
      if (n.k) { x += Math.cos(n.th) * R1; y += Math.sin(n.th) * R1; }
      if (n.k === 2) { x += Math.cos(n.th + n.off) * S * 0.062; y += Math.sin(n.th + n.off) * S * 0.062; }
      x += Math.sin(t * 0.6 + i) * 2.5; y += Math.cos(t * 0.5 + i * 1.4) * 2.5;
      const rows = Math.ceil(NODES.length / 3);
      const row = i % rows;
      const col = Math.floor(i / rows);
      const k = ease(clamp(m * 1.5 - rnd(i, 3) * 0.5));
      return { x: mix(w * (0.14 + col * 0.26) + (row % 4 ? 16 : 0), x, k), y: mix(h * (0.12 + (row / rows) * 0.78), y, k), k };
    });
    const first = HUBS.map((_, a) => NODES.findIndex((n) => n.hub === a && n.k === 0));

    /* the links */
    g.lineWidth = 1.1;
    LINKS.forEach(([a, b]) => { g.strokeStyle = white(0.13 * m * m); g.beginPath(); g.moveTo(P[first[a]].x, P[first[a]].y); g.lineTo(P[first[b]].x, P[first[b]].y); g.stroke(); });
    let call = 0;
    NODES.forEach((n, i) => {
      if (n.k === 1) call = i;
      if (!n.k) return;
      const to = P[n.k === 1 ? first[n.hub] : call];
      g.strokeStyle = n.hot && hot > 0.02 ? aqua(m * (0.2 + hot * 0.7)) : white(0.2 * m * m * (1 - hot * 0.6));
      g.beginPath(); g.moveTo(P[i].x, P[i].y); g.lineTo(to.x, to.y); g.stroke();
      if (n.k === 1 && n.hot && hot > 0.1 && !still) {
        const u = (t * 0.7 + i * 0.13) % 1;
        g.fillStyle = white(hot); g.beginPath(); g.arc(mix(to.x, P[i].x, u), mix(to.y, P[i].y, u), 2.6, 0, 7); g.fill();
      }
    });
    /* in the document each node is a line of text; on the map it's a dot */
    NODES.forEach((n, i) => {
      const { x, y, k } = P[i];
      const r = mix(small ? 2 : 3, [small ? 9 : 13, small ? 5 : 7, small ? 2.2 : 3][n.k], k);
      const len = (1 - k) * (0.05 + rnd(i, 6) * 0.11) * w;
      const dim = 1 - hot * (n.hot ? 0 : 0.72);
      g.fillStyle = n.hot && hot > 0.02 ? aqua(mix(0.7, 1, hot)) : white([1, 0.85, 0.5][n.k] * dim);
      g.beginPath(); g.roundRect(x - r, y - r, r * 2 + len, r * 2, r); g.fill();
    });
    const show = clamp(m * 4 - 3);
    if (show > 0) HUBS.forEach((x, a) => label(g, w, x.t, P[first[a]].x, P[first[a]].y - (small ? 15 : 22), white(show * (1 - hot * (x.hot ? 0 : 0.6))), `600 ${small ? 13 : 17}px ${FONT}`));
  };
  return (
    <section className="cpx-pin cpx-dark aix-scene aix-map" ref={ref} style={{ '--len': 5 }}>
      <div className="cpx-stage">
        <Canvas draw={draw} label="Lines of a document lift off the page and settle into a map of linked dots around five things: port, alert, ticket, service and account. A question then lights up four calls near port and alert." />
        <Lines items={MAP} step={step} />
      </div>
    </section>
  );
}
