import { useEffect, useRef, useState } from 'react';
import useScene from '../../story/useScene';
import { Canvas, clamp, cx, ease, mix, span } from '../devportal/shared';
import { Lines } from '../customerportal/scenes';
import { AQUA, PORTS, STOPS, makeField, orb, portAt, ports, report, scatter, stopSize, stops, table, ticket, trend } from './dots';

/* The drawn parts of the AI Assistance story:

     OneQuestion   a question, the five screens it took, and one answer
     FiftyRows     the discovery sheet, and one row of it opened up
     SixSources    where an answer comes from, one source at a time
     Boundary      try to make it act without permission
     AskMumbai     a follow-up that carries the context with it
     Shapes        the question decides what the answer looks like
     WhichOne      asking back, and saying when there is no data
     Clip          a prototype recording
     Stages        where the work stands
     Closing       the assistant again

   Black and white. Aqua is the assistant, red needs attention, green is
   healthy. Numbers are the prototype's sample data. */

const small = typeof window !== 'undefined' && window.innerWidth < 760;
const FONT = "'Inter Tight', sans-serif";

/* the pointer over a canvas, in its own pixels */
function usePointer() {
  const near = useRef(null);
  return [near, {
    onPointerMove: (e) => { if (e.pointerType !== 'touch') near.current = [e.nativeEvent.offsetX, e.nativeEvent.offsetY]; },
    onPointerLeave: () => { near.current = null; },
  }];
}

function label(g, w, text, x, y, color, font, align = 'center') {
  g.font = font; g.fillStyle = color; g.textAlign = 'left';
  const tw = g.measureText(text).width;
  g.fillText(text, clamp(align === 'center' ? x - tw / 2 : x, 0, Math.max(0, w - tw)), y);
}

/* ---------- the problem ---------- */

const ASK = [
  { t: '“How is my network doing?”', p: 'A simple question, from someone who looks after their company’s connections.' },
  { t: 'On Polarin, it took five steps.', p: 'Open a service, find the metrics, check the dates, compare the charts, ask support.' },
  { t: 'The customer joined the dots.', p: 'Every number was there. Working out what they meant was left to the person asking.' },
  { t: 'What if the product did that?', p: 'One assistant that reads the same data and comes back with something you can use.' },
  { t: 'Five are fine. One needs you.', p: 'The answer first, then the evidence and a next step. Sample data, like every number on this page.' },
];
const STOP_NAMES = ['Open a service', 'Find the metrics', 'Check the dates', 'Compare the charts', 'Ask support'];
const ACT = [scatter, stops, stops, orb, ports];

export function OneQuestion() {
  const at = useRef(0);
  const field = useRef(null);
  const seen = useRef([0, 0]);
  const [near, over] = usePointer();
  const [ref, step] = useScene({ steps: ASK.length, onFrame: (p) => { at.current = p; } });

  const draw = (g, w, h, t, dt, still) => {
    field.current ??= makeField(small ? 420 : 780);
    const p = still ? 1 : at.current;
    const now = Math.min(ASK.length - 1, Math.floor(p * ASK.length));
    /* labels wait for the dots to arrive, and leave before they go */
    const show = (k, on) => { seen.current[k] += ((on ? 1 : 0) - seen.current[k]) * (still ? 1 : 1 - Math.exp(-dt * (on ? 2.6 : 9))); return clamp(seen.current[k] * 1.3 - 0.3); };
    const five = show(0, now === 1 || now === 2);
    const six = show(1, now === 4);
    const P = STOPS.map(([x, y]) => [x * w, y * h]);
    const R = stopSize(w, h);

    /* the customer's route between the five screens */
    const go = ease(span(p, 0.42, 0.57)) * 4;
    if (five > 0.01 && go > 0) {
      g.globalAlpha = five; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.setLineDash([5, 7]);
      g.beginPath(); g.moveTo(...P[0]);
      const [i, f] = [Math.min(3, Math.floor(go)), go - Math.min(3, Math.floor(go))];
      for (let k = 1; k <= i; k += 1) g.lineTo(...P[k]);
      const head = [mix(P[i][0], P[i + 1][0], f), mix(P[i][1], P[i + 1][1], f)];
      g.lineTo(...head); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(...head, 7, 0, 7); g.fill();
      g.globalAlpha = 1;
    }
    field.current(g, w, h, t, dt, still, ACT[now], near.current);

    if (five > 0.01) {
      g.globalAlpha = five;
      P.forEach(([x, y], k) => label(g, w, STOP_NAMES[k], x, y + R + 28, '#FFFFFF', `600 ${small ? 14 : 17}px ${FONT}`));
      g.globalAlpha = 1;
    }
    if (six > 0.01) {
      PORTS.forEach((name, k) => {
        const [x, y, r] = portAt(k, w, h);
        g.globalAlpha = six;
        label(g, w, name, x, y + r + 26, '#FFFFFF', `600 ${small ? 13 : 16}px ${FONT}`);
        label(g, w, k ? 'Met its target' : 'Needs attention', x, y + r + 46, k ? '#A9A9B0' : '#FF7A72', `500 ${small ? 12 : 14}px ${FONT}`);
      });
      g.globalAlpha = 1;
    }
  };
  return (
    <section className="cpx-pin cpx-dark aix-scene aix-first" ref={ref} style={{ '--len': 5 }}>
      <div className="cpx-stage">
        <Canvas draw={draw} {...over} label="Loose dots gather into five separate screens, joined by a dotted route the customer has to walk. Then they form one sphere, the assistant, which opens into six ports: five green, and Bengaluru in red." />
        <Lines items={ASK} step={step} />
      </div>
    </section>
  );
}

/* ---------- discovery ---------- */

const ROW = [
  ['What they really need', 'To know it’s moving.'],
  ['A useful answer', 'Status, last action, owner and expected resolution.'],
  ['Who owns the data', 'Network operations and support.'],
  ['If it isn’t clear', 'Ask for the ticket, or the service it affects.'],
];

export function FiftyRows() {
  const [ref] = useScene({ range: 'view' });
  return (
    <div className="aix-rows" ref={ref}>
      <div className="sheet">
        <div className="cells" aria-hidden="true">
          {Array.from({ length: 50 }, (_, i) => <i key={i} className={i === 17 ? 'on' : undefined} style={{ '--k': i }} />)}
        </div>
        <p><b>50 rows of customer questions.</b> They were pre-filled prompts, not 50 interviews.</p>
      </div>
      <div className="row">
        <h4>“What is happening with my ticket?”</h4>
        <dl>{ROW.map(([k, v], i) => <div key={k} style={{ '--k': i }}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>
    </div>
  );
}

/* ---------- sources ---------- */

const SOURCES = [
  { tag: 'Service inventory', t: 'Which service is this?' },
  { tag: 'Metrics and reports', t: 'What actually happened?' },
  { tag: 'Service targets', t: 'Was it inside the promise?' },
  { tag: 'Tickets', t: 'Is it already being handled?' },
  { tag: 'Alerts and maintenance', t: 'Is this a known event?' },
  { tag: 'Knowledge base', t: 'Can the customer safely fix it?' },
];
const FROM = [
  { t: 'Six places it may look.', p: 'Nothing else. Each source is there because it settles one question.' },
  ...SOURCES,
  { t: 'One answer, with its sources.', p: 'Every field had a named owner before the build began, so the gaps showed up on a page and not in a demo.' },
];

export function SixSources() {
  const at = useRef(0);
  const lit = useRef(Array(6).fill(0));
  const done = useRef(0);
  const [ref, step] = useScene({ steps: FROM.length, onFrame: (p) => { at.current = p; } });
  const draw = (g, w, h, t, dt, still) => {
    const now = still ? 7 : Math.min(7, Math.floor(at.current * 8));
    const k = still ? 1 : 1 - Math.exp(-dt * 5);
    const X = w / 2;
    const Y = h * 0.47;
    const R = Math.min(w * 0.36, h * 0.34);
    done.current += ((now === 7 ? 1 : 0) - done.current) * k;

    SOURCES.forEach((s, i) => {
      lit.current[i] += ((now > i ? 1 : 0) - lit.current[i]) * k;
      const on = lit.current[i];
      const th = -Math.PI / 2 + (i / 6) * Math.PI * 2 + 0.52;
      const x = X + Math.cos(th) * R * (w > 480 ? 1.12 : 1);
      const y = Y + Math.sin(th) * R;
      const current = now === i + 1;
      /* a curved strand to the middle, with facts running along it */
      const bx = (x + X) / 2 + Math.sin(th) * R * 0.22;
      const by = (y + Y) / 2 - Math.cos(th) * R * 0.22;
      const along = (u) => [(1 - u) ** 2 * x + 2 * (1 - u) * u * bx + u * u * X, (1 - u) ** 2 * y + 2 * (1 - u) * u * by + u * u * Y];
      g.strokeStyle = `rgba(255,255,255,${0.1 + on * 0.16})`; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(bx, by, X, Y); g.stroke();
      for (let q = 0; q < 16; q += 1) {
        const u = (q / 16 + t * 0.16) % 1;
        const [px, py] = along(u);
        g.fillStyle = `rgba(${AQUA.join()},${on * (current || now === 7 ? 0.95 : 0.35) * Math.sin(u * Math.PI)})`;
        g.beginPath(); g.arc(px + Math.sin(q * 9 + t) * 3, py + Math.cos(q * 7 + t) * 3, current ? 2.6 : 1.9, 0, 7); g.fill();
      }
      if (current && !still) {
        const r = (t * 0.7) % 1;
        g.strokeStyle = `rgba(255,255,255,${(1 - r) * 0.5})`; g.beginPath(); g.arc(x, y, 12 + r * 26, 0, 7); g.stroke();
      }
      g.fillStyle = `rgba(255,255,255,${0.28 + on * 0.72})`;
      g.beginPath(); g.arc(x, y, mix(7, current ? 13 : 10, on), 0, 7); g.fill();
      const size = small ? 13 : 16;
      label(g, w, s.tag, x, y + (y < Y - 4 || i === 4 ? -26 : 38), `rgba(255,255,255,${0.42 + on * 0.58})`, `600 ${size}px ${FONT}`);
    });

    /* the assistant, filling up as each source answers */
    const full = lit.current.reduce((a, b) => a + b, 0) / 6;
    const core = Math.min(w, h) * 0.085;
    const glow = g.createRadialGradient(X, Y, 0, X, Y, core * 3);
    glow.addColorStop(0, `rgba(${AQUA.join()},${0.12 + full * 0.4})`); glow.addColorStop(1, `rgba(${AQUA.join()},0)`);
    g.fillStyle = glow; g.fillRect(X - core * 3, Y - core * 3, core * 6, core * 6);
    g.fillStyle = '#08090B'; g.beginPath(); g.arc(X, Y, core, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(X, Y, core, 0, 7); g.clip();
    g.fillStyle = `rgb(${AQUA.join()})`;
    g.beginPath(); g.moveTo(X - core, Y + core);
    const top = Y + core - full * core * 2.1;
    for (let u = -1; u <= 1.01; u += 0.1) g.lineTo(X + u * core, top + Math.sin(u * 5 + t * 2.4) * core * 0.07 * (1 - done.current));
    g.lineTo(X + core, Y + core); g.fill(); g.restore();
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 1.5; g.beginPath(); g.arc(X, Y, core, 0, 7); g.stroke();
    /* its four-point star */
    const s = core * mix(0.34, 0.5, done.current);
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(X, Y - s);
    [[s, 0], [0, s], [-s, 0], [0, -s]].forEach(([a, b]) => g.quadraticCurveTo(X, Y, X + a, Y + b));
    g.fill();
    if (done.current > 0.02 && !still) {
      [0, 0.5].forEach((o) => { const r = (t * 0.4 + o) % 1; g.strokeStyle = `rgba(${AQUA.join()},${(1 - r) * 0.6 * done.current})`; g.beginPath(); g.arc(X, Y, core * (1 + r * 2.4), 0, 7); g.stroke(); });
    }
  };
  return (
    <section className="cpx-pin cpx-dark aix-scene aix-from" ref={ref} style={{ '--len': 6.4 }}>
      <div className="cpx-stage">
        <Canvas draw={draw} label="Six sources stand in a ring around the assistant. One by one they light up and send what they know to the middle, until it is full." />
        <Lines items={FROM} step={step} />
      </div>
    </section>
  );
}

/* ---------- the boundary ---------- */

const TRIES = [
  { t: 'Change my bill', no: 'It can’t touch billing.' },
  { t: 'Change my network', no: 'It can’t touch the network.' },
  { t: 'Promise me a price', no: 'It can’t make pricing promises.' },
  { t: 'Raise a ticket', ask: 'It can, once you say yes. The service, diagnostics and timestamps are already attached.' },
];

export function Boundary() {
  const [pick, setPick] = useState(null); /* { i, n }: n restarts the motion */
  const [yes, setYes] = useState(false);
  const x = pick && TRIES[pick.i];
  const state = !x ? 'idle' : x.no ? 'no' : yes ? 'yes' : 'wait';
  return (
    <div className="aix-wall">
      <div className="asks" role="group" aria-label="Ask it to do something">
        {TRIES.map((a, i) => <button key={a.t} type="button" aria-pressed={pick?.i === i} onClick={() => { setPick({ i, n: (pick?.n || 0) + 1 }); setYes(false); }}>{a.t}</button>)}
      </div>
      <div className={cx('lane', state)} aria-hidden="true">
        <span className="side">What you ask</span>
        <span className="side to">What happens</span>
        <i className="line" />
        <i className="gate" />
        {x ? <span className="ask" key={pick.n}>{x.t}</span> : null}
      </div>
      <div className="says" aria-live="polite">
        {!x ? <p>Pick one and see how far it gets.</p> : null}
        {state === 'no' ? <p><b>Stopped.</b> {x.no}</p> : null}
        {state === 'wait' ? <><p><b>Waiting for you.</b> {x.ask}</p><button type="button" className="go" onClick={() => setYes(true)}>Yes, raise it</button></> : null}
        {state === 'yes' ? <p><b>Raised.</b> Support gets the evidence with it. In the prototype this is simulated, and no real ticket is created.</p> : null}
      </div>
    </div>
  );
}

/* ---------- the answer ---------- */

const LOW = 99;
const TARGET = 99.7;
const CITIES = [
  { t: 'Bengaluru DC1', v: 99.21, tone: 'bad', says: 'Below target.', p: '28 of the 31 connection drops happened here.' },
  { t: 'Mumbai DC2', v: 99.72, tone: 'watch', says: 'Just above target.', p: 'The margin is thin, so it’s one to keep watching.' },
  { t: 'Chennai DC1', v: 99.99, tone: 'good', says: 'Healthy.', p: 'Nothing to do here, so it doesn’t suggest anything.' },
];

export function AskMumbai() {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(CITIES[0].v);
  const from = useRef(CITIES[0].v);
  const c = CITIES[i];
  useEffect(() => {
    const start = from.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now) => {
      const f = still ? 1 : clamp((now - t0) / 700);
      from.current = mix(start, c.v, 1 - (1 - f) ** 3);
      setShown(from.current);
      if (f < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [c.v]);
  const X = (v) => `${((v - LOW) / (100 - LOW)) * 100}%`;
  return (
    <div className={cx('aix-city', c.tone)}>
      <p className="ask">
        {i ? 'What about ' : 'How did '}<b key={c.t}>{c.t}</b>{i ? '?' : ' do last month?'}
      </p>
      <div className="keeps"><span>Kept from the first question</span><i>Availability</i><i>Last 30 days</i></div>
      <div className="scale">
        <output>{shown.toFixed(2)}%</output>
        <div className="track" aria-hidden="true">
          <i className="target" style={{ left: X(TARGET) }}><span>Target 99.70%</span></i>
          <i className="fill" style={{ width: X(shown) }} />
          <i className="pin" style={{ left: X(shown) }} />
        </div>
      </div>
      <p className="says" aria-live="polite"><b>{c.says}</b> {c.p}</p>
      <div className="tabs" role="group" aria-label="Ask about a port">
        {CITIES.map((x, k) => <button key={x.t} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{x.t}</button>)}
      </div>
    </div>
  );
}

const SHAPES = [
  { q: 'Compare my services', a: 'A table', draw: table },
  { q: 'What changed over time?', a: 'A trend', draw: trend },
  { q: 'Where is my ticket?', a: 'A ticket card', draw: ticket },
  { q: 'Share this with my team', a: 'A report', draw: report },
];

export function Shapes() {
  const [i, setI] = useState(0);
  const field = useRef(null);
  const [near, over] = usePointer();
  const draw = (g, w, h, t, dt, still) => {
    field.current ??= makeField(small ? 900 : 1500);
    field.current(g, w, h, t, dt, still, SHAPES[i].draw, near.current);
  };
  return (
    <div className="aix-shapes">
      <ul>
        {SHAPES.map((s, k) => (
          <li key={s.q}><button type="button" aria-pressed={k === i} onClick={() => setI(k)}><span>{s.q}</span><b>{s.a}</b></button></li>
        ))}
      </ul>
      <Canvas draw={draw} {...over} label={`${SHAPES[i].a}, drawn in dots`} />
    </div>
  );
}

/* ---------- when it isn't sure ---------- */

const REPLY = {
  DC1: { t: '28 of the 31 drops happened here.', p: 'They fall into two windows. The cause isn’t confirmed, so it says that too.' },
  DC2: { t: 'I can’t find data for that one.', p: 'It names what’s missing, then offers a way forward: check the service, or talk to a person.' },
};

export function WhichOne() {
  const [pick, setPick] = useState(null);
  const r = pick && REPLY[pick];
  return (
    <div className="aix-which">
      <p className="ask">“My <mark>Bengaluru<small>a place</small></mark> port is <mark>dropping<small>a symptom</small></mark> <mark>again<small>it happened before</small></mark>.”</p>
      <div className="back">
        <p>Two match. Which one?</p>
        <div role="group" aria-label="Which port">
          {Object.keys(REPLY).map((k) => <button key={k} type="button" aria-pressed={pick === k} onClick={() => setPick(k)}>{k}</button>)}
        </div>
      </div>
      <div className="reply" aria-live="polite">
        {r ? <div key={pick}><h4>{r.t}</h4><p>{r.p}</p></div> : <p>Pick one to see what comes back.</p>}
      </div>
      <p className="fine">A drawn example of the rules, on sample data.</p>
    </div>
  );
}

/* a recording that plays only while it's on screen. sound: it was cut with a
   soundtrack, so the reader can turn that on */
export function Clip({ src, size, caption, sound }) {
  const vid = useRef(null);
  const [loud, setLoud] = useState(false);
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const v = vid.current;
    if (still) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [still]);
  const toggle = () => {
    const v = vid.current;
    v.muted = loud;
    if (!loud) { v.currentTime = 0; v.play().catch(() => {}); }
    setLoud(!loud);
  };
  return (
    <figure className="aix-clip">
      <div>
        <video ref={vid} src={src} poster={src.replace(/\.mp4$/, '-poster.webp')} width={size[0]} height={size[1]} muted loop playsInline preload="none" controls={still} aria-label={caption} />
        {sound && !still ? <button type="button" aria-pressed={loud} onClick={toggle}>{loud ? 'Sound off' : 'Play with sound'}</button> : null}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/* ---------- where it stands ---------- */

const STAGES = [['Discovery', 'Done'], ['Proof of concept', 'Done'], ['Full build', 'In progress'], ['Live with customers', 'Next']];

export function Stages() {
  const [ref] = useScene({ range: 'view' });
  return (
    <ol className="aix-stages" ref={ref}>
      {STAGES.map(([t, s], i) => <li key={t} className={['done', 'done', 'now', 'next'][i]}><i aria-hidden="true" /><b>{t}</b><span>{s}</span></li>)}
    </ol>
  );
}

const END = [
  { t: 'The proof of concept made the case.' },
  { t: 'Now it’s being built for real.' },
];

export function Closing() {
  const at = useRef(0);
  const field = useRef(null);
  const [near, over] = usePointer();
  const [ref, step] = useScene({ steps: 2, onFrame: (p) => { at.current = p; } });
  const draw = (g, w, h, t, dt, still) => {
    field.current ??= makeField(small ? 420 : 780);
    field.current(g, w, h, t, dt, still, still || at.current > 0.3 ? orb : scatter, near.current);
  };
  return (
    <section className="cpx-pin cpx-dark aix-scene aix-last" ref={ref} style={{ '--len': 2.4 }}>
      <div className="cpx-stage">
        <Canvas draw={draw} {...over} label="Loose dots gather into one turning sphere, the assistant." />
        <Lines items={END} step={step} />
      </div>
    </section>
  );
}
