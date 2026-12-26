import { useEffect, useRef, useState } from 'react';
import useScene from '../../story/useScene';
import { Beats, Canvas, Choice, clamp, cx, ease, HUE, mix, span, wob } from './shared';

/* Chapter 2: hundreds of calls sorted into nine jobs, then three decisions
   you can operate. */

const JOBS = [
  { t: 'Sign in', d: 'Log in, refresh a token, manage two-step sign-in.', p: ['/login', '/token/refresh', '/mfa/verify'] },
  { t: 'Order', d: 'Check what’s possible, get a price, place the order.', p: ['/orders/ports', '/orders/connections', '/orders/routers'] },
  { t: 'Change', d: 'Change a bandwidth, upgrade, renew or end a service.', p: ['/services/bandwidth', '/services/renew', '/services/upgrade'] },
  { t: 'Monitor', d: 'Traffic, latency, packet loss and availability.', p: ['/metrics/traffic', '/metrics/latency', '/metrics/uptime'] },
  { t: 'Invoices', d: 'Find an invoice, a receipt or a billing profile.', p: ['/invoices', '/billing/profiles', '/receipts'] },
  { t: 'Subscriptions', d: 'See what you pay for, and when it renews.', p: ['/subscriptions', '/usage', '/renewals'] },
  { t: 'Support', d: 'Raise a ticket, follow it, schedule a report.', p: ['/tickets', '/reports', '/notifications'] },
  { t: 'Team', d: 'Invite people and decide what they can do.', p: ['/users/invite', '/users/roles', '/organisation'] },
  { t: 'Locations', d: 'Find a data centre and check its capacity.', p: ['/address/country', '/locations', '/capacity'] },
];
const COL = [HUE.violet, HUE.orange, HUE.blue, HUE.green, HUE.violet, HUE.orange, HUE.blue, HUE.green, HUE.violet];
const VERB = ['GET', 'POST', 'GET', 'PATCH', 'GET', 'DELETE'];
const VC = { GET: HUE.blue, POST: HUE.green, PATCH: HUE.orange, DELETE: HUE.violet };
const COUNT = 236;
const PICK = 2 + 9 * 11;
const CALLS = Array.from({ length: COUNT }, (_, i) => {
  const g = i % 9; const k = Math.floor(i / 9);
  const v = i === PICK ? 'PATCH' : VERB[(i * 7 + k) % 6];
  return { g, k, v, p: i === PICK ? '/services/bandwidth' : JOBS[g].p[k % 3] + (k > 2 ? `/${['list', 'id', 'status', 'history', 'export', 'preview', 'types', 'options'][(k * 3 + g) % 8]}` : ''), slot: (i * 97) % COUNT, lag: ((i * 31) % 100) / 100 };
});

export function DeckScene({ beats }) {
  const prog = useRef(0);
  const hover = useRef(-1);
  const [job, setJob] = useState(2);
  const lift = useRef(Array(9).fill(0));
  const [ref, step] = useScene({ steps: beats.length, onFrame: (p) => { prog.current = p; } });
  const last = step === beats.length - 1;

  const draw = (ctx, w, h, t, dt, still) => {
    const p = prog.current;
    const cols = w < 520 ? 3 : 5;
    const cw = w / cols; const rh = w < 520 ? 25 : 28;
    const rows = Math.ceil(COUNT / cols); const full = rows * rh;
    const search = span(p, 0.27, 0.4);
    const sort = span(p, 0.52, 0.9);
    const gx = w / 3; const gy = h / 3;
    const DW = Math.min(gx * 0.72, 176); const DH = Math.min(gy * 0.5, 96);
    lift.current = lift.current.map((v, i) => v + ((hover.current === i || (last && job === i) ? 1 : 0) - v) * (still ? 1 : 0.16));
    ctx.textBaseline = 'middle';
    CALLS.forEach((c, i) => {
      const me = i === PICK;
      const col = c.slot % cols; const row = Math.floor(c.slot / cols);
      const speed = (col % 2 ? -1 : 1) * 16;
      let y = (row * rh + t * speed * (1 - search * 0.9)) % full; if (y < 0) y += full;
      y -= (full - h) / 2;
      const x = col * cw;
      const m = ease(clamp(sort * 1.5 - c.lag * 0.5));
      if (m === 0 && (y < -rh || y > h + rh) && !me) return;
      const up = lift.current[c.g];
      const fan = up * (c.k - 13);
      const X = mix(x + 4, ((c.g % 3) + 0.5) * gx - DW / 2 + fan * 0.9, m);
      const Y = mix(y, (Math.floor(c.g / 3) + 0.55) * gy - DH / 2 - c.k * 1.25 + 16 - up * c.k * 0.45, m);
      let W = mix(cw - 10, DW, m); let H = mix(rh - 6, DH, m);
      let bx = X; let by = Y;
      if (me && m < 1) {
        const f = search * (1 - m); const bw = Math.min(w * 0.72, 380);
        bx = mix(X, (w - bw) / 2, f); by = mix(Y, h / 2 - 34, f); W = mix(W, bw, f); H = mix(H, 68, f);
      }
      ctx.globalAlpha = me ? 1 : 1 - search * 0.82 * (1 - m);
      ctx.beginPath(); ctx.roundRect(bx, by, W, H, mix(5, 10, m));
      ctx.fillStyle = '#fff'; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = me && search > 0.3 && m < 0.6 ? HUE.blue : m > 0.5 ? '#D2D2D7' : '#E5E5EA'; if (me && search > 0.3 && m < 0.6) ctx.lineWidth = 3; ctx.stroke();
      const topmost = c.k === (c.g < COUNT % 9 ? 26 : 25);
      if (m < 0.55) {
        const big = me ? search * (1 - m) : 0; const fs = mix(w < 520 ? 9.5 : 10.5, w < 520 ? 14 : 18, big);
        ctx.globalAlpha *= 1 - m * 1.8 > 0 ? 1 - m * 1.8 : 0;
        ctx.font = `700 ${fs}px "Geist Mono", monospace`; ctx.fillStyle = VC[c.v]; ctx.fillText(c.v, bx + mix(8, 20, big), by + H / 2);
        const vw = ctx.measureText(c.v).width;
        ctx.font = `400 ${fs}px "Geist Mono", monospace`; ctx.fillStyle = '#3A3A3C';
        ctx.save(); ctx.beginPath(); ctx.rect(bx, by, W - 6, H); ctx.clip(); ctx.fillText(c.p, bx + mix(8, 20, big) + vw + 7, by + H / 2); ctx.restore();
      } else {
        ctx.fillStyle = COL[c.g]; ctx.globalAlpha = 1;
        if (topmost) {
          const a = span(m, 0.7, 1); ctx.globalAlpha = a;
          ctx.beginPath(); ctx.roundRect(bx, by, W, H, 10); ctx.fillStyle = up > 0.5 ? '#1D1D1F' : '#fff'; ctx.fill(); ctx.strokeStyle = '#1D1D1F'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = COL[c.g]; ctx.beginPath(); ctx.arc(bx + 18, by + 18, 5, 0, 7); ctx.fill();
          ctx.fillStyle = up > 0.5 ? '#fff' : '#1D1D1F'; ctx.font = `600 ${w < 520 ? 12 : 19}px "Inter Tight", Inter, sans-serif`; ctx.fillText(JOBS[c.g].t, bx + 13, by + H - (w < 520 ? 15 : 22), W - 18);
        } else { ctx.fillRect(bx + W - 14, by + 1, 6, 3); }
      }
      ctx.globalAlpha = 1;
    });
    if (sort < 0.05) {
      [[0, 0], [1, h]].forEach(([b]) => {
        const g = ctx.createLinearGradient(0, b ? h - 90 : 0, 0, b ? h : 90);
        g.addColorStop(b ? 1 : 0, '#fff'); g.addColorStop(b ? 0 : 1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, b ? h - 90 : 0, w, 90);
      });
    }
  };

  return (
    <div className="dpx-scene dpx-decks" ref={ref} style={{ '--n': beats.length }}>
      <div className="stage w">
        <Beats items={beats} step={step}>
          <p className="picked" aria-live="polite"><b>{JOBS[job].t}</b>{JOBS[job].d}</p>
        </Beats>
        <div className="field">
          <Canvas draw={draw} label="236 API calls streaming past, then stacking into nine decks, one per job" />
          <div className={cx('hits', last && 'on')} inert={!last}>
            {JOBS.map((j, i) => <button type="button" key={j.t} aria-label={j.t} aria-pressed={job === i} onClick={() => setJob(i)} onMouseEnter={() => { hover.current = i; setJob(i); }} onMouseLeave={() => { hover.current = -1; }} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- decision 1: keys ---------- */
const HEX = '0123456789abcdef';
function Secret({ fresh, tail }) {
  const [s, setS] = useState(() => (fresh ? '' : `••••••••${tail}`));
  useEffect(() => {
    if (!fresh) return undefined;
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      if (n < 20) setS(Array.from({ length: 12 }, (_, i) => (i < n - 7 ? `7c1e90b4${tail}`[i] : HEX[Math.floor(Math.random() * 16)])).join(''));
      else if (n > 58) { setS(`••••••••${tail}`); clearInterval(id); }
    }, 55);
    return () => clearInterval(id);
  }, [fresh, tail]);
  return <code>{s}</code>;
}
function Pulse({ state, color, seed }) {
  const lvl = useRef(state === 'new' ? 0 : 1);
  return (
    <Canvas className="pulse" draw={(ctx, w, h, t, dt, still) => {
      const goal = state === 'dead' ? 0 : 1;
      lvl.current += (goal - lvl.current) * (still ? 1 : 0.05);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const v = Math.max(0, wob((x + t * 34) * 0.06, seed)) ** 1.6 * lvl.current * (state === 'dead' ? span(w - x, w * (1 - lvl.current), w) : 1);
        const y = h - 4 - v * (h - 8); if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = state === 'dead' ? '#C7C7CC' : color; ctx.lineWidth = 2; ctx.stroke();
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fillStyle = state === 'dead' ? 'transparent' : `${color}1f`; ctx.fill();
    }} />
  );
}
const START = [
  { id: 1, n: 'Grafana', c: HUE.blue, tail: '4f2a', s: 'ok' },
  { id: 2, n: 'Finance sync', c: HUE.violet, tail: '91be', s: 'ok' },
  { id: 3, n: 'Bandwidth script', c: HUE.green, tail: 'd07c', s: 'ok' },
];
function KeyDesk() {
  const [keys, setKeys] = useState(START);
  const [note, setNote] = useState('Three tools, three keys, each with its own traffic.');
  const next = useRef(4);
  const timers = useRef([]);
  useEffect(() => { const list = timers.current; return () => list.forEach(clearTimeout); }, []);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  const rotate = (k) => {
    const id = next.current; next.current += 1;
    setNote(`Both ${k.n} keys work while the tool moves across. Traffic never drops.`);
    setKeys((a) => a.flatMap((x) => (x.id === k.id ? [{ ...x, s: 'old' }, { ...x, id, tail: `${HEX[id % 16]}8e${HEX[(id * 5) % 16]}`, s: 'new' }] : [x])));
    later(() => { setKeys((a) => a.filter((x) => x.id !== k.id).map((x) => (x.id === id ? { ...x, s: 'ok' } : x))); }, 5200);
  };
  const revoke = (k) => { setNote(`${k.n} is cut off at once. Nothing else notices.`); setKeys((a) => a.map((x) => (x.id === k.id ? { ...x, s: 'dead' } : x))); };
  const reset = () => { timers.current.forEach(clearTimeout); timers.current.length = 0; setKeys(START); setNote('Three tools, three keys, each with its own traffic.'); };
  const touched = keys.some((k) => k.s !== 'ok') || keys.some((k) => k.id > 3);
  return (
    <div className="ill-keys">
      <ul>
        {keys.map((k) => (
          <li key={k.id} className={k.s}>
            <span className="nm"><i style={{ background: k.s === 'dead' ? '#C7C7CC' : k.c }} />{k.n}</span>
            <Secret fresh={k.s === 'new' || (k.id > 3 && k.s === 'ok')} tail={k.tail} key={k.tail} />
            <Pulse state={k.s} color={k.c} seed={k.c.charCodeAt(2)} />
            <span className="act">
              {k.s === 'ok' ? <><button type="button" onClick={() => rotate(k)}>Rotate</button><button type="button" onClick={() => revoke(k)}>Revoke</button></> : <em>{{ old: 'Still works', new: 'New', dead: 'Revoked' }[k.s]}</em>}
            </span>
            {k.s === 'old' ? <span className="fuse" style={{ background: k.c }} /> : null}
          </li>
        ))}
      </ul>
      <p aria-live="polite">{note}{touched ? <button type="button" onClick={reset}>Reset</button> : null}</p>
    </div>
  );
}

/* ---------- decision 2: two ways in, one record ---------- */
const CMD = ['curl -X POST /orders/ports \\', '  -H "access-token: ••••••" \\', '  -d \'{ "city": "Mumbai" }\''];
const PLACES = ['Mumbai', 'Chennai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Pune'];
function TwoDoors() {
  const [rows, setRows] = useState([{ id: 1, by: 'person', city: 'Delhi' }, { id: 0, by: 'script', city: 'Chennai' }]);
  const [beam, setBeam] = useState(null);
  const n = useRef(2);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const go = (by) => {
    const id = n.current; n.current += 1;
    setBeam({ by, id });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setRows((r) => [{ id, by, city: PLACES[id % PLACES.length] }, ...r].slice(0, 4)), 420);
  };
  return (
    <div className="ill-two">
      <div className={cx('pane term', beam?.by === 'script' && 'hot')} key={`s${beam?.by === 'script' ? beam.id : ''}`}>
        <div className="dots"><i /><i /><i /></div>
        <pre>{CMD.map((c, i) => <span key={c} style={{ '--k': i }}>{c.replace('Mumbai', PLACES[n.current % 6] || 'Mumbai')}</span>)}</pre>
        <button type="button" onClick={() => go('script')}>Run script</button>
      </div>
      <div className={cx('pane ui', beam?.by === 'person' && 'hot')} key={`p${beam?.by === 'person' ? beam.id : ''}`}>
        <div className="dots"><i /><i /><i /></div>
        <p>New port<small>{PLACES[n.current % 6]}</small></p>
        <span className="spd"><i>1G</i><i className="on">10G</i><i>100G</i></span>
        <button type="button" onClick={() => go('person')}>Place order</button>
      </div>
      <svg className="beams" viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M150 0C150 40 300 20 300 60" /><path d="M450 0C450 40 300 20 300 60" />
        {beam ? <path key={beam.id} className="run" pathLength="100" style={{ stroke: beam.by === 'script' ? HUE.orange : HUE.blue }} d={beam.by === 'script' ? 'M150 0C150 40 300 20 300 60' : 'M450 0C450 40 300 20 300 60'} /> : null}
      </svg>
      <div className="pane rec">
        <b>What everyone sees</b>
        <ul aria-live="polite">{rows.map((r) => <li key={r.id}><i style={{ background: r.by === 'script' ? HUE.orange : HUE.blue }} />Port ordered, {r.city}<small>{r.by === 'script' ? 'by a script' : 'by a person'}</small></li>)}</ul>
      </div>
    </div>
  );
}

/* ---------- decision 3: open docs ---------- */
function DocsRace() {
  const [open, setOpen] = useState(false);
  const bars = open
    ? [['Contract', 0, 46, '#8E8E93'], ['Read the docs', 0, 16, HUE.blue], ['Write the code', 16, 34, HUE.violet], ['Test in the sandbox', 50, 14, HUE.green]]
    : [['Contract', 0, 46, '#8E8E93'], ['Read the docs', 46, 16, HUE.blue], ['Write the code', 62, 24, HUE.violet], ['Test in the sandbox', 86, 14, HUE.green]];
  return (
    <div className={cx('ill-race', open && 'open')}>
      <Choice label="Documentation" value={open} onChange={setOpen} options={[{ v: false, t: 'Docs behind login' }, { v: true, t: 'Open docs' }]} />
      <ol>
        {bars.map(([t, l, w, c], i) => (
          <li key={t}><span>{t}</span><div><i style={{ left: `${l}%`, width: `${open && i === 2 ? 30 : w}%`, background: c }} /></div></li>
        ))}
      </ol>
      <div className="fin"><i style={{ left: open ? '64%' : '100%' }}><b>Live</b></i><span className="gain">Time won back</span></div>
    </div>
  );
}

const ART = { keys: KeyDesk, doors: TwoDoors, race: DocsRace };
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
