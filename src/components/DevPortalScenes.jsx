import { useEffect, useRef, useState } from 'react';
import useScene from '../story/useScene';

/* The scenes inside the Developer Portal case study. Scroll drives the
   pinned ones (see useScene); the rest answer a click. Styles are in
   devportal.css. */

const cx = (...a) => a.filter(Boolean).join(' ');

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
function Beats({ items, step }) {
  return (
    <div className="dpx-beats">
      {items.map((b, i) => (
        <div key={b.t} className={cx('beat', i === step && 'on', i < step && 'past')}>
          <h3>{b.t}</h3>
          {b.p ? <p>{b.p}</p> : null}
        </div>
      ))}
    </div>
  );
}

/* ---------- opening: the customers' tools, piped into the portal ---------- */
const PIPES = [
  { t: 'Monitoring', x: 60, d: 'M60 40V200Q60 240 100 240H180Q220 240 220 280V560' },
  { t: 'Automation', x: 185, d: 'M185 40V120Q185 160 225 160H240Q280 160 280 200V560' },
  { t: 'Finance', x: 310, d: 'M310 40V560' },
  { t: 'Ticketing', x: 435, d: 'M435 40V280Q435 320 395 320H380Q340 320 340 360V560' },
];
export function Hero({ children }) {
  const [ref] = useScene({ range: 'exit' });
  return (
    <header className="dpx-hero" ref={ref}>
      <div className="w dpx-hero-top">
        <div>{children}</div>
        <svg className="dpx-pipes" viewBox="0 0 500 560" aria-hidden="true">
          {PIPES.map((p, i) => (
            <g key={p.t}>
              <path className="tube" d={p.d} />
              <path className="flow" d={p.d} pathLength="100" style={{ animationDelay: `${i * -0.9}s` }} />
              <rect x={p.x - 56} y="8" width="112" height="40" rx="10" />
              <text x={p.x} y="33" textAnchor="middle">{p.t}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="w dpx-hero-screen">
        <img src="/dp/dp-welcome.jpg" width="2600" height="1437" alt="The Polarin developer portal welcome page, with a search across 236 endpoints" />
      </div>
    </header>
  );
}

/* ---------- the whole project as a request log ---------- */
export function ProjectLog({ rows, onJump }) {
  return (
    <ol className="dpx-log">
      {rows.map((r) => (
        <li key={r.path}>
          <button type="button" onClick={() => onJump(r.to)}>
            <code>{r.method} {r.path}</code>
            <b>{r.did}</b>
            <span>{r.made}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

/* ---------- the customer's wall of dashboards ---------- */
const WALL = [
  { t: 'Core routers', k: 'line' }, { t: 'Traffic', k: 'bars' }, { t: 'Firewalls', k: 'ring' }, { t: 'Branch sites', k: 'heat' },
  { t: 'Data centre', k: 'heat' }, { t: 'Cloud links', k: 'line' }, { t: 'Wi-Fi', k: 'ring' }, { t: 'Servers', k: 'bars' },
];
const WAVE = 'M0 30C15 30 20 12 35 14S55 38 70 34 90 8 105 12 125 32 140 30s20-18 35-16 20 24 35 20 20-26 35-22 20 20 35 18';

function Chart({ kind }) {
  if (kind === 'bars') return <div className="bars" aria-hidden="true">{[5, 8, 6, 9, 4, 7, 10, 6].map((h, i) => <i key={i} style={{ height: `${h * 10}%`, animationDelay: `${i * -0.37}s` }} />)}</div>;
  if (kind === 'heat') return <div className="heat" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ animationDelay: `${((i * 7) % 24) * -0.3}s` }} />)}</div>;
  if (kind === 'ring') return <svg className="ring" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="22" /><circle className="v" cx="30" cy="30" r="22" pathLength="100" /></svg>;
  return <svg className="wave" viewBox="0 0 140 48" preserveAspectRatio="none" aria-hidden="true"><path d={WAVE} /></svg>;
}

export function WallScene({ beats }) {
  const [ref, step] = useScene({ steps: beats.length });
  return (
    <div className="dpx-scene dpx-wallscene" ref={ref} style={{ '--n': beats.length }}>
      <div className="stage w">
        <Beats items={beats} step={step} />
        <div className={cx('dpx-wall', `s${step}`)} aria-hidden="true">
          {WALL.map((t) => <div className="tile" key={t.t}><b>{t.t}</b><Chart kind={t.k} /></div>)}
          <div className="tile polarin">
            <b>Polarin</b>
            <p>Not on this screen</p>
            <svg viewBox="0 0 280 90" preserveAspectRatio="none">
              <path className="fill" d="M0 60C30 60 35 30 65 34S105 70 135 58 175 14 205 22 250 44 280 26V90H0Z" />
              <path className="ln" d="M0 60C30 60 35 30 65 34S105 70 135 58 175 14 205 22 250 44 280 26" />
            </svg>
          </div>
          <ul className="asks"><li>Metrics in our own tool</li><li>Orders from our own code</li><li>Everything the portal does</li></ul>
        </div>
      </div>
    </div>
  );
}

/* ---------- three sources, one requirements document ---------- */
const SOURCES = [
  { t: 'Customers', p: 'What they wanted to do from their own tools' },
  { t: 'The old API page', p: 'Where a new developer would get stuck' },
  { t: 'Our own teams', p: 'Product, engineering, customer experience, sales' },
];
const SECTIONS = ['Who gets in', 'What each API is for', 'Sandbox and production', 'Keys', 'Pricing', 'Customer journeys', 'Versions and changes'];
export function Requirements() {
  const [ref] = useScene({ range: 'view' });
  return (
    <div className="dpx-req" ref={ref}>
      <ul>{SOURCES.map((s) => <li key={s.t}><b>{s.t}</b><p>{s.p}</p></li>)}</ul>
      <svg viewBox="0 0 300 480" preserveAspectRatio="none" aria-hidden="true">
        {['M0 80H90Q150 80 150 140V180Q150 240 210 240H300', 'M0 240H300', 'M0 400H90Q150 400 150 340V300Q150 240 210 240H300'].map((d, i) => (
          <g key={d}><path className="tube" d={d} /><path className="flow" d={d} pathLength="100" style={{ animationDelay: `${i * -1.1}s` }} /></g>
        ))}
      </svg>
      <div className="doc">
        <b>Product requirements</b>
        <ol>{SECTIONS.map((s, i) => <li key={s} style={{ '--k': i }}><span>{s}</span></li>)}</ol>
      </div>
    </div>
  );
}

/* ---------- 236 endpoints, sorted into nine jobs ---------- */
const COUNT = 236;
const JOBS = ['Sign in', 'Order', 'Change', 'Monitor', 'Invoices', 'Subscriptions', 'Support', 'Team', 'Locations'];
const HERO_DOT = 20; // sits in the middle of "Change"
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);
const span = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const DOTS = (() => {
  let s = 7;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  return Array.from({ length: COUNT }, (_, i) => {
    const k = Math.floor(i / 9);
    return { g: i % 9, k, x: rnd(), y: rnd(), ph: rnd() * 6.28, lag: rnd() * 0.12 };
  });
})();

export function DotScene({ beats }) {
  const canvas = useRef(null);
  const box = useRef({ w: 0, h: 0 });

  useEffect(() => {
    const c = canvas.current;
    const ro = new ResizeObserver(() => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      box.current = { w: c.clientWidth, h: c.clientHeight };
      c.width = c.clientWidth * d;
      c.height = c.clientHeight * d;
      c.getContext('2d').setTransform(d, 0, 0, d, 0, 0);
    });
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  const draw = (p, now, still) => {
    const { w, h } = box.current;
    const ctx = canvas.current?.getContext('2d');
    if (!ctx || !w) return;
    ctx.clearRect(0, 0, w, h);
    const cell = Math.min(w / 3, h / 3);
    const r = cell * 0.036;
    const focus = span(p, 0.26, 0.38) * (1 - span(p, 0.5, 0.62));
    const t = still ? 0 : now / 1600;
    DOTS.forEach((d, i) => {
      const m = ease(span(p, 0.5 + d.lag, 0.76 + d.lag));
      const a = d.k * 2.39996;
      const rad = cell * 0.058 * Math.sqrt(d.k);
      const cxp = ((d.g % 3) + 0.5) * (w / 3) + Math.cos(a) * rad;
      const cyp = (Math.floor(d.g / 3) + 0.42) * (h / 3) + Math.sin(a) * rad;
      const drift = (1 - m) * 6;
      const sx = r * 2 + d.x * (w - r * 4) + Math.sin(t + d.ph) * drift;
      const sy = r * 2 + d.y * (h - r * 4) + Math.cos(t * 0.8 + d.ph) * drift;
      const x = sx + (cxp - sx) * m;
      const y = sy + (cyp - sy) * m;
      const me = i === HERO_DOT;
      const lit = me ? span(p, 0.26, 0.34) : 0;
      ctx.globalAlpha = me ? 1 : 1 - focus * 0.78;
      ctx.fillStyle = lit > 0.5 || (d.g === 2 && m > 0.95) ? '#17806F' : '#123F5C';
      ctx.beginPath();
      ctx.arc(x, y, r * (1 + lit * (1 - m) * 1.6), 0, 6.2832);
      ctx.fill();
      if (me && focus > 0.01) {
        ctx.globalAlpha = focus;
        ctx.strokeStyle = '#17806F';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, r * (4.4 + (still ? 0 : Math.sin(now / 320) * 0.5)), 0, 6.2832);
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;
  };

  const [ref, step] = useScene({ steps: beats.length, onFrame: draw });
  return (
    <div className="dpx-scene dpx-dotscene" ref={ref} style={{ '--n': beats.length }}>
      <div className="stage w">
        <Beats items={beats} step={step} />
        <div className="field">
          <canvas ref={canvas} role="img" aria-label="236 dots, one per endpoint, moving from a scattered field into nine labelled groups" />
          <ul className={step === beats.length - 1 ? 'on' : undefined}>{JOBS.map((j) => <li key={j}>{j}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}

/* ---------- four decisions, as a stack of cards ---------- */
function Twin() {
  const rows = [70, 92, 54, 80];
  return (
    <div className="ill-twin" aria-hidden="true">
      {['Production', 'UAT'].map((n) => (
        <div key={n} className={n === 'UAT' ? 'copy' : undefined}>
          <b>{n}</b>{rows.map((r) => <i key={r} style={{ width: `${r}%` }} />)}
          <span className="lead" /><em>{n === 'UAT' ? 'Demo circuits' : 'Real circuits'}</em>
        </div>
      ))}
    </div>
  );
}

const KEY_STATES = [
  { v: 'new', t: 'Create', n: 'Shown once, then hidden for good.' },
  { v: 'rot', t: 'Rotate', n: 'Old and new overlap, so nothing goes down.' },
  { v: 'rev', t: 'Revoke', n: 'Dead in a second. Other keys carry on.' },
];
const KEY_PATH = 'M70 30a40 40 0 1 0 37 55h73v26h26V85h22v18h24V59H107A40 40 0 0 0 70 30Zm0 26a14 14 0 1 1 0 28 14 14 0 0 1 0-28Z';
function Keys() {
  const [v, setV] = useState('new');
  return (
    <div className={cx('ill-key', v)}>
      <svg viewBox="0 0 290 210" aria-hidden="true">
        <path className="old" d={KEY_PATH} />
        <path className="fresh" d={KEY_PATH} />
      </svg>
      <p aria-live="polite">{KEY_STATES.find((k) => k.v === v).n}</p>
      <Choice label="What to do with the key" value={v} onChange={setV} options={KEY_STATES} />
    </div>
  );
}

function Doors() {
  return (
    <svg className="ill-doors" viewBox="0 0 460 340" aria-hidden="true">
      <path className="tube" d="M105 90V150Q105 180 135 180H200" />
      <path className="tube" d="M355 90V150Q355 180 325 180H260" />
      <path className="tube" d="M230 210V290" />
      <path className="flow" pathLength="100" d="M105 90V150Q105 180 135 180H230V290" />
      <path className="flow b" pathLength="100" d="M355 90V150Q355 180 325 180H230V290" />
      <rect x="30" y="30" width="150" height="62" rx="14" /><text x="105" y="67">A script</text>
      <rect x="280" y="30" width="150" height="62" rx="14" /><text x="355" y="67">A person</text>
      <circle cx="230" cy="180" r="44" /><text className="inv" x="230" y="186">Polarin</text>
      <rect x="130" y="270" width="200" height="54" rx="14" /><text x="230" y="303">One shared history</text>
    </svg>
  );
}

function Pages() {
  return (
    <div className="ill-pages" aria-hidden="true">
      {['alerts', 'auth', 'uat'].map((n) => <img key={n} src={`/dp/dp-${n}.jpg`} alt="" width="2600" height="1437" loading="lazy" />)}
    </div>
  );
}

const ART = { twin: Twin, key: Keys, doors: Doors, pages: Pages };
export function DecisionStack({ items }) {
  const [ref] = useScene();
  return (
    <div className="dpx-stack w" ref={ref}>
      {items.map((d, i) => {
        const Art = ART[d.art];
        return (
          <article key={d.t} className={`c-${d.art}`} style={{ '--i': i, '--n': items.length }}>
            <div className="txt"><p className="was">{d.was}</p><h3>{d.t}</h3><p>{d.p}</p></div>
            <div className="art"><Art /></div>
          </article>
        );
      })}
    </div>
  );
}

/* ---------- pricing as four toll lanes ---------- */
const LANES = [
  { t: 'Order something', s: 'Free' }, { t: 'Change something', s: 'Free' }, { t: 'Read your account', s: 'Free' },
  { t: 'Monitor, all day long', s: 'Part of the monitoring plan, with fair use', paced: true },
];
export function TollLanes() {
  const [ref] = useScene({ range: 'view' });
  return (
    <div className="dpx-toll" ref={ref}>
      {LANES.map((l, i) => (
        <div className={cx('lane', l.paced && 'paced')} key={l.t}>
          <b>{l.t}</b>
          <div className="road" aria-hidden="true">
            <span className="cars in">{Array.from({ length: 7 }, (_, k) => <i key={k} style={{ animationDelay: `${k * -0.857}s` }} />)}</span>
            <span className="cars out">{Array.from({ length: l.paced ? 4 : 7 }, (_, k) => <i key={k} style={{ animationDelay: `${k * (l.paced ? -1.5 : -0.857)}s` }} />)}</span>
            <span className="gate" style={{ transitionDelay: `${i * 0.12}s` }}><i /></span>
          </div>
          <span className="cost">{l.s}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- onboarding: a pipe you travel along ---------- */
const STOPS = [
  { t: 'Sign up', p: 'The same account as every Polarin customer.', a: <><rect x="50" y="20" width="160" height="150" rx="16" /><path className="l" d="M74 56h70M74 84h112M74 112h112" /><rect className="f" x="74" y="132" width="60" height="20" rx="6" /></> },
  { t: 'Get verified', p: 'Company checks, once. API access unlocks by itself.', a: <><path d="M130 14l70 26v50c0 44-30 72-70 88-40-16-70-44-70-88V40Z" /><path className="k" d="M100 94l22 22 42-46" /></> },
  { t: 'One email', p: 'Sent to the developer, not only the person who signed. Everything they need is linked inside.', a: <><path d="M36 70l94-54 94 54v96a12 12 0 0 1-12 12H48a12 12 0 0 1-12-12Z" /><g className="letter"><rect className="f" x="62" y="26" width="136" height="110" rx="8" /><path className="n" d="M82 52h60M82 72h96M82 92h80" /></g><path className="env" d="M36 72l94 62 94-62v94a12 12 0 0 1-12 12H48a12 12 0 0 1-12-12Z" /></> },
  { t: 'Take a key', p: 'A sandbox key, straight away. Nobody to ask.', a: <g transform="translate(-14 6) rotate(-12 130 90)"><path className="f" fillRule="evenodd" d={KEY_PATH} /></g> },
  { t: 'First call', p: 'The goal I set: under 30 minutes from that email.', a: <><rect className="f" x="26" y="24" width="208" height="140" rx="16" /><path className="n" d="M50 62l18 16-18 16M82 96h44" /><text x="130" y="142" textAnchor="middle">200 OK</text></> },
];
export function JourneyTrack({ title }) {
  const [ref, step] = useScene({ steps: STOPS.length });
  return (
    <div className="dpx-scene dpx-track" ref={ref} style={{ '--n': STOPS.length }}>
      <div className="stage">
        <h3 className="w">{title}</h3>
        <div className="clip">
          <ol>
            {STOPS.map((s, i) => (
              <li key={s.t} className={i <= step ? 'on' : undefined}>
                <svg viewBox="0 0 260 190" aria-hidden="true">{s.a}</svg>
                <span className="stop" />
                <b>{s.t}</b><p>{s.p}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

/* ---------- send a request and watch where it goes ---------- */
const WIDE = {
  box: '0 0 1080 420', nw: 190, nh: 84,
  at: { script: [105, 210], gate: [370, 210], mock: [650, 100], net: [650, 320], portal: [975, 230], inbox: [975, 310], log: [975, 390] },
};
const TALL = {
  box: '0 0 360 640', nw: 156, nh: 74,
  at: { script: [180, 45], gate: [180, 185], mock: [88, 330], net: [272, 330], portal: [272, 460], inbox: [272, 530], log: [272, 600] },
};
const NODES = [
  { k: 'script', t: 'Their script', s: 'Change bandwidth' }, { k: 'gate', t: 'Gateway', s: 'Checks everything' },
  { k: 'mock', t: 'Sandbox', s: 'Answers, stops here' }, { k: 'net', t: 'Real network', s: 'Makes the change' },
];
const OUTS = [{ k: 'portal', t: 'Portal' }, { k: 'inbox', t: 'Inbox' }, { k: 'log', t: 'Activity log' }];

function curve(L, a, b, tall) {
  const [x1, y1] = L.at[a];
  const [x2, y2] = L.at[b];
  if (tall) { const m = (y1 + y2) / 2; return `M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}`; }
  const m = (x1 + x2) / 2;
  return `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;
}

export function RequestLab() {
  const [env, setEnv] = useState('uat');
  const [bad, setBad] = useState(false);
  const [lit, setLit] = useState([]);
  const [state, setState] = useState('idle');
  const [tall, setTall] = useState(() => window.matchMedia('(max-width: 760px)').matches);
  const svg = useRef(null);
  const run = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)');
    const on = () => setTall(mq.matches);
    mq.addEventListener('change', on);
    return () => { mq.removeEventListener('change', on); run.current += 1; };
  }, []);

  const reset = () => { run.current += 1; setLit([]); setState('idle'); };
  const L = tall ? TALL : WIDE;
  const branch = env === 'uat' ? 'mock' : 'net';
  const edges = [['script', 'gate'], ['gate', 'mock'], ['gate', 'net'], ...OUTS.map((o) => ['net', o.k])];

  const travel = (keys, id) => Promise.all(keys.map((key) => new Promise((done) => {
    const path = svg.current?.querySelector(`[data-e="${key}"]`);
    const dot = svg.current?.querySelector(`[data-d="${key}"]`);
    if (!path || !dot || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { done(); return; }
    const len = path.getTotalLength();
    const t0 = performance.now();
    dot.style.opacity = 1;
    const go = (now) => {
      if (run.current !== id) { dot.style.opacity = 0; return; }
      const t = Math.min(1, (now - t0) / 620);
      const q = path.getPointAtLength(ease(t) * len);
      dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y);
      if (t < 1) requestAnimationFrame(go);
      else { dot.style.opacity = 0; done(); }
    };
    requestAnimationFrame(go);
  })));

  const send = async () => {
    run.current += 1;
    const id = run.current;
    const live = (fn) => { if (run.current === id) fn(); };
    setState('busy'); setLit(['script']);
    await travel(['script-gate'], id);
    live(() => setLit(['script', 'gate']));
    if (bad) { live(() => setState('bad')); return; }
    await travel([`gate-${branch}`], id);
    live(() => setLit(['script', 'gate', branch]));
    if (branch === 'net') {
      await travel(OUTS.map((o) => `net-${o.k}`), id);
      live(() => setLit(['script', 'gate', 'net', ...OUTS.map((o) => o.k)]));
    }
    live(() => setState('ok'));
  };

  const said = {
    idle: 'Pick an environment, then send the request.',
    busy: 'Sending…',
    bad: 'Stopped at the gateway. The sandbox gives the same error production would, so mistakes are free.',
    ok: env === 'uat' ? 'Accepted. A realistic answer, and not one real circuit moved.' : 'Accepted. The network changes, and the portal, inbox and log all know at once.',
  }[state];

  return (
    <div className="dpx-lab">
      <div className="bar">
        <Choice label="Environment" value={env} onChange={(v) => { setEnv(v); reset(); }} options={[{ v: 'uat', t: 'Sandbox' }, { v: 'prod', t: 'Production' }]} />
        <Choice label="Request" value={bad} onChange={(v) => { setBad(v); reset(); }} options={[{ v: false, t: 'Good request' }, { v: true, t: 'Broken request' }]} />
        <button type="button" className="send" onClick={send} disabled={state === 'busy'}>Send request</button>
      </div>
      <svg ref={svg} viewBox={L.box} role="img" aria-label="A request travels from a customer's script through the gateway to the sandbox or the real network">
        {edges.map(([a, b]) => {
          const off = (b === 'mock' && env !== 'uat') || ((b === 'net' || a === 'net') && env === 'uat');
          const k = `${a}-${b}`;
          return <path key={k} data-e={k} className={cx('edge', off && 'off', lit.includes(b) && 'lit')} d={curve(L, a, b, tall)} />;
        })}
        {edges.map(([a, b]) => <circle key={`${a}-${b}`} data-d={`${a}-${b}`} className="pkt" r="9" />)}
        {NODES.map((n) => {
          const [x, y] = L.at[n.k];
          const off = (n.k === 'mock' && env !== 'uat') || (n.k === 'net' && env === 'uat');
          return (
            <g key={n.k} className={cx('node', off && 'off', lit.includes(n.k) && 'lit', n.k === 'gate' && state === 'bad' && 'stop')} transform={`translate(${x - L.nw / 2} ${y - L.nh / 2})`}>
              <rect width={L.nw} height={L.nh} rx="16" />
              <text x="18" y={L.nh / 2 - 5}>{n.t}</text><text className="s" x="18" y={L.nh / 2 + 18}>{n.s}</text>
            </g>
          );
        })}
        {OUTS.map((o) => {
          const [x, y] = L.at[o.k];
          return (
            <g key={o.k} className={cx('node out', env === 'uat' && 'off', lit.includes(o.k) && 'lit')} transform={`translate(${x - 75} ${y - 26})`}>
              <rect width="150" height="52" rx="14" /><text x="75" y="32" textAnchor="middle">{o.t}</text>
            </g>
          );
        })}
      </svg>
      <p className={cx('said', state)} aria-live="polite">{said}</p>
    </div>
  );
}

/* ---------- two customers, one route ---------- */
const LINES = [
  { who: 'Network engineer', s: ['Get a key', 'Log in', 'Read demo metrics', 'Test it all', 'Switch over', 'Live in Grafana'] },
  { who: 'IT team', s: ['Read the docs', 'Change a demo circuit', 'Break it on purpose', 'Test it all', 'Switch over', 'Network runs itself'] },
];
export function RouteMap() {
  const [ref] = useScene({ range: 'view' });
  return (
    <div className="dpx-routes" ref={ref}>
      <div className="zones" aria-hidden="true"><span>Sandbox</span><span>Production</span></div>
      {LINES.map((l) => (
        <div className="line" key={l.who}>
          <b>{l.who}</b>
          <ol>{l.s.map((s) => <li key={s}><i />{s}</li>)}</ol>
        </div>
      ))}
    </div>
  );
}

/* ---------- the portal, screen by screen, moving in on what matters ---------- */
export function ScreenTour({ shots }) {
  const [ref, step] = useScene({ steps: shots.length });
  const film = useRef(null);
  const onFilm = shots[step].film;
  useEffect(() => {
    if (!film.current) return;
    if (onFilm) film.current.play().catch(() => {});
    else film.current.pause();
  }, [onFilm]);
  return (
    <div className="dpx-scene dpx-tour" ref={ref} style={{ '--n': shots.length }}>
      <div className="stage">
        <Beats items={shots} step={step} />
        <div className="frame">
          {shots.map((s, i) => (
            <div key={s.src} className={cx('shot', i === step && 'on')} style={{ '--i': i, '--ox': s.at[0], '--oy': s.at[1], '--z': s.zoom }}>
              {s.film
                ? <video ref={film} src={s.src} poster={s.src.replace('.mp4', '-poster.webp')} width="1920" height="1060" muted loop playsInline preload="metadata" aria-label={s.alt} />
                : <img src={s.src} alt={s.alt} loading="lazy" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* the portal's environment switch: production spreads from the badge */
export function EnvSwitch() {
  const [env, setEnv] = useState('uat');
  return (
    <div className={cx('dpx-env', env)}>
      <Choice label="Environment shown" value={env} onChange={setEnv} options={[{ v: 'uat', t: 'UAT' }, { v: 'prod', t: 'Production' }]} />
      <div className="frame">
        <img src="/dp/dp-uat.jpg" alt="An endpoint page in UAT, with a green badge and sandbox addresses" width="2600" height="1437" loading="lazy" />
        <img className="over" src="/dp/dp-prod.jpg" alt="The same page in production, with a red badge and production addresses" width="2600" height="1437" loading="lazy" aria-hidden={env !== 'prod'} />
      </div>
    </div>
  );
}

/* ---------- build, UAT, production, demo: one screen the whole way ----------
   The layers start pulled apart and close as you scroll (--e in the CSS);
   the finished screen then goes through UAT, production and the demo. */
const CHECKS = ['Login works', 'Fields match', 'Errors match', 'Nothing real moved'];
const PLATES = [{ t: 'Polarin platform' }, { t: 'Gateway' }, { t: 'Sandbox' }];
export function ReleaseScene({ beats }) {
  const [ref, step] = useScene({ steps: beats.length });
  return (
    <div className="dpx-scene dpx-release" ref={ref} style={{ '--n': beats.length }}>
      <div className="stage w">
        <Beats items={beats} step={step} />
        <div className={cx('rel', `s${step}`)}>
          <div className="solid" aria-hidden="true">
            {PLATES.map((p, i) => <div className="plate" key={p.t} style={{ '--k': i }}><b>{p.t}</b></div>)}
            <div className="plate skin" style={{ '--k': 3 }}>
              <img src="/dp/dp-uat.jpg" alt="" width="2600" height="1437" loading="lazy" />
              <img className="live-img" src="/dp/dp-prod.jpg" alt="" width="2600" height="1437" loading="lazy" />
            </div>
          </div>
          <p className="who me">Frontend: me</p>
          <p className="who them">Everything below: dev team</p>
          <ul className="checks">{CHECKS.map((c) => <li key={c}>{c}</li>)}</ul>
          <div className="crowd">
            {['Customers', 'Sales team'].map((c) => (
              <div key={c}><span aria-hidden="true">{[0, 1, 2, 3].map((n) => <i key={n} />)}</span><b>{c}</b></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- old version, new version, and the overlap ---------- */
export function VersionOverlap() {
  const [ref] = useScene({ range: 'view' });
  return (
    <div className="dpx-ver" ref={ref}>
      <div className="v1"><b>Version 1</b><span>Notice period: both work</span></div>
      <div className="v2"><b>Version 2</b></div>
      <p>Announced</p><p>Old version retires</p>
    </div>
  );
}

/* ---------- closing wall of screens ---------- */
export function ScreenWall({ rows }) {
  const [ref] = useScene({ range: 'view' });
  return (
    <div className="dpx-end-wall" ref={ref} aria-hidden="true">
      {rows.map((r, i) => (
        <div key={i}>{r.map((n, k) => <span key={k}><img src={`/dp/dp-${n}.jpg`} alt="" loading="lazy" /></span>)}</div>
      ))}
    </div>
  );
}
