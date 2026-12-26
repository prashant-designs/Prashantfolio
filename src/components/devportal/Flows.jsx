import { lazy, Suspense, useRef, useState } from 'react';
import useScene from '../../story/useScene';
import { Beats, Canvas, Choice, clamp, cx, HUE, mix } from './shared';

/* Chapters 3 and 4: what's free and what's paced, the onboarding windows,
   and the request you send to one of two cities. */

const TwinWorld = lazy(() => import('./World').then((m) => ({ default: m.TwinWorld })));

/* ---------- pricing as traffic ----------
   Three streams run straight through. The fourth has a pool: each call
   takes a drop, the pool refills at a steady rate, and past it calls wait. */
const LANES = [['Order', HUE.orange], ['Change', HUE.violet], ['Read your account', HUE.blue], ['Monitor', HUE.green]];
export function Stream() {
  const [pace, setPace] = useState(3);
  const [paused, setPaused] = useState(false);
  const st = useRef({ ps: [], acc: [0, 0, 0, 0], pool: 1, queue: 0, flag: false });

  const draw = (ctx, w, h, t, dt, still) => {
    const s = st.current;
    const lh = h / 4; const gate = w * 0.5;
    const small = w < 600;
    const scale = clamp(w / 1000, 0.45, 1);
    if (!s.ps.length) for (let i = 0; i < 260 * scale; i += 1) s.ps.push({ l: i % 4, x: Math.random() * w, o: Math.random() + Math.random() - 1, v: 0.75 + Math.random() * 0.5, g: true });
    s.pool = still ? clamp(1 - pace / 8) : clamp(s.pool + dt * 0.36);
    LANES.forEach((_, l) => {
      s.acc[l] += dt * scale * (l === 3 ? 6 + pace * 13 : 34);
      while (s.acc[l] > 1) { s.acc[l] -= 1; s.ps.push({ l, x: -8, o: (Math.random() + Math.random() - 1), v: 0.75 + Math.random() * 0.5, g: false }); }
    });
    let q = 0;
    s.ps = s.ps.filter((p) => {
      if (p.x > w + 10) return false;
      if (p.l === 3 && !p.g && (p.wait || p.x > gate - 26 - Math.floor(q / 9) * 7)) {
        if (s.pool > 0.02) { p.g = true; s.pool -= 0.0052 / scale; }
        else { p.qx = gate - 24 - Math.floor(q / 9) * 7; p.qy = ((q % 9) - 4) / 4.4; q += 1; p.x += (p.qx - p.x) * 0.2; p.o += (p.qy - p.o) * 0.16; p.wait = true; return q < 130; }
      }
      p.wait = false; p.x += dt * w * 0.17 * p.v; return true;
    });
    s.queue = q;
    // two thresholds, so the message doesn't flicker at the edge
    const flag = s.pool < (s.flag ? 0.14 : 0.04);
    if (flag !== s.flag) { s.flag = flag; setPaused(flag); }

    LANES.forEach(([name, c], l) => {
      const y = lh * (l + 0.5);
      ctx.fillStyle = '#F5F5F7'; ctx.beginPath(); ctx.roundRect(0, y - lh * 0.36, w, lh * 0.72, 14); ctx.fill();
      if (l < 3) { ctx.fillStyle = '#fff'; ctx.fillRect(gate - 2, y - lh * 0.36, 4, lh * 0.72); }
      ctx.fillStyle = c;
      s.ps.forEach((p) => {
        if (p.l !== l) return;
        const near = Math.exp(-(((p.x - gate) / (w * 0.09)) ** 2));
        const py = y + p.o * lh * 0.27 * (1 - near * (p.wait ? 0 : 0.55));
        ctx.fillStyle = p.wait ? HUE.orange : c;
        ctx.globalAlpha = p.wait ? 1 : 0.9;
        if (p.wait) { ctx.beginPath(); ctx.arc(p.x, py, 2.8, 0, 7); ctx.fill(); }
        else { const len = 7 + p.v * 7; const g = clamp(p.x / 40); ctx.globalAlpha = 0.9 * g; ctx.beginPath(); ctx.roundRect(p.x - len, py - 1.5, len, 3, 1.5); ctx.fill(); }
      });
      ctx.globalAlpha = 1;
      ctx.font = `600 ${small ? 14 : 18}px "Inter Tight", Inter, sans-serif`; ctx.textBaseline = 'middle';
      const tw = ctx.measureText(name).width;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(14, y - 17, tw + 26, 34, 9); ctx.fill();
      ctx.fillStyle = '#1D1D1F'; ctx.fillText(name, 27, y + 1);
      const tag = l < 3 ? 'Free' : small ? 'Fair use' : 'In the plan, fair use'; const fw = ctx.measureText(tag).width;
      ctx.fillStyle = '#1D1D1F'; ctx.beginPath(); ctx.roundRect(w - fw - 40, y - 17, fw + 26, 34, 9); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(tag, w - fw - 27, y + 1);
    });
    // the pool
    const y = lh * 3.5; const R = lh * 0.44;
    ctx.beginPath(); ctx.arc(gate, y, R, 0, 7); ctx.fillStyle = '#1D1D1F'; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(gate, y, R - 5, 0, 7); ctx.clip();
    const top = mix(y + R, y - R, s.pool);
    ctx.fillStyle = s.pool < 0.12 ? HUE.orange : HUE.green; ctx.beginPath(); ctx.moveTo(gate - R, y + R);
    for (let x = -R; x <= R; x += 3) ctx.lineTo(gate + x, top + Math.sin(x * 0.09 + t * 4) * 2.6);
    ctx.lineTo(gate + R, y + R); ctx.fill(); ctx.restore();
  };

  return (
    <div className="dpx-stream">
      <Canvas draw={draw} label="Four streams of API calls. Three pass freely; monitoring draws from a pool that refills" />
      <div className="ctl">
        <label htmlFor="dpx-pace">How often does their tool check in?</label>
        <input id="dpx-pace" type="range" min="1" max="10" value={pace} onChange={(e) => setPace(+e.target.value)} />
        <p aria-live="polite" className={paused ? 'wait' : undefined}>{paused ? 'Pool empty. Calls wait for it to refill, and nobody gets a surprise bill.' : 'Inside fair use. The pool refills faster than it drains.'}</p>
      </div>
    </div>
  );
}

/* ---------- onboarding, window by window ---------- */
const RESP = ['{', '  "success": true,', '  "data": [', '    { "name": "India" },', '    { "name": "Singapore" }', '  ]', '}'];
function Win({ title, children, dark }) { return <div className={cx('win', dark && 'dark')}><div className="dots"><i /><i /><i /><span>{title}</span></div><div className="in">{children}</div></div>; }
const WINDOWS = [
  <Win key="0" title="Create your account">{['Work email', 'Company', 'What you want to connect'].map((f, i) => <div className="fld" key={f} style={{ '--k': i }}><small>{f}</small><span><i /></span></div>)}<div className="cta">Create account</div></Win>,
  <Win key="1" title="Company check"><div className="scan"><div className="paper">{[90, 70, 82, 40, 76, 60].map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}<em /></div><ul>{['Business registered', 'Address confirmed', 'Billing ready'].map((c, i) => <li key={c} style={{ '--k': i }}>{c}</li>)}</ul></div></Win>,
  <Win key="2" title="Inbox"><div className="mail"><div className="lst">{[0, 1, 2, 3].map((i) => <span key={i} className={i === 0 ? 'new' : undefined}><i /><b /></span>)}</div><div className="msg"><b /><i /><i style={{ width: '70%' }} /><div>{[['Start here', HUE.blue], ['Get a key', HUE.green], ['Read the docs', HUE.violet]].map(([t, c], i) => <span key={t} style={{ '--k': i, background: c }}>{t}</span>)}</div></div></div></Win>,
  <Win key="3" title="API keys"><div className="mint"><small>Sandbox key</small><p>{'7c1e90b44f2a'.split('').map((c, i) => <span key={i} style={{ '--k': i }}>{c}</span>)}</p><em>Copy it now. It won’t be shown again.</em></div></Win>,
  <Win key="4" title="Terminal" dark><pre><span style={{ '--k': 0 }}><b>$</b> curl /address/country</span>{RESP.map((r, i) => <span key={i} style={{ '--k': i + 4 }}>{r}</span>)}</pre><div className="ok">200 OK</div></Win>,
];
export function JourneyScene({ beats }) {
  const [ref, step] = useScene({ steps: beats.length });
  return (
    <div className="dpx-scene dpx-journey" ref={ref} style={{ '--n': beats.length }}>
      <div className="stage">
        <Beats items={beats} step={step} />
        <div className="flow3d" aria-hidden="true">
          {WINDOWS.map((w, i) => <div className={cx('card3', i <= step && 'on', i === step && 'now')} key={i} style={{ '--i': i }}>{w}</div>)}
        </div>
        <ol className="prog" aria-hidden="true">{beats.map((b, i) => <li key={b.t} className={i <= step ? 'on' : undefined} />)}</ol>
      </div>
    </div>
  );
}

/* ---------- send a request ---------- */
export function RequestLab() {
  const [env, setEnv] = useState('uat');
  const [bad, setBad] = useState(false);
  const [run, setRun] = useState(null);
  const [at, setAt] = useState('idle');
  const id = useRef(0);
  const reset = () => { setRun(null); setAt('idle'); };
  const send = () => { id.current += 1; setAt('sent'); setRun({ id: id.current, env, bad }); };
  const said = {
    idle: 'Two cities, one gateway. Choose where to send a bandwidth change.',
    sent: 'On its way.',
    gate: 'The gateway checks the key, the format and the rules.',
    stop: env === 'uat' ? 'Turned back, with the same error production would give. A mistake here is free.' : 'Turned back at the gateway. The live network never felt it.',
    done: env === 'uat' ? 'Accepted. The sandbox answers, then settles. Nothing real moved.' : 'Accepted. A real circuit grows, and the portal, inbox and log all know.',
  }[at];
  return (
    <div className="dpx-lab">
      <Suspense fallback={<div className="dpx-gl" />}><TwinWorld env={env} run={run} onStage={setAt} /></Suspense>
      <div className="deck">
        <p className={cx('said', at)} aria-live="polite">{said}</p>
        <div className="bar">
          <Choice label="Environment" value={env} onChange={(v) => { setEnv(v); reset(); }} options={[{ v: 'uat', t: 'Sandbox' }, { v: 'prod', t: 'Production' }]} />
          <Choice label="Request" value={bad} onChange={(v) => { setBad(v); reset(); }} options={[{ v: false, t: 'Good request' }, { v: true, t: 'Broken request' }]} />
          <button type="button" className="send" onClick={send}>Send request</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- two customers, one route ---------- */
const LINES = [
  { who: 'Network engineer', c: HUE.blue, s: ['Get a key', 'Log in', 'Read demo metrics', 'Test it all', 'Switch over', 'Live in Grafana'] },
  { who: 'IT team', c: HUE.orange, s: ['Read the docs', 'Change a demo circuit', 'Break it on purpose', 'Test it all', 'Switch over', 'Network runs itself'] },
];
export function RouteMap() {
  const [ref] = useScene({ range: 'view' });
  return (
    <div className="dpx-routes" ref={ref}>
      <div className="zones" aria-hidden="true"><span>Sandbox</span><span>Production</span></div>
      {LINES.map((l, i) => (
        <div className="line" key={l.who} style={{ '--c': l.c, '--lag': i * 0.07 }}>
          <b>{l.who}</b>
          <ol>{l.s.map((s, k) => <li key={s} style={{ '--k': k }}><i />{s}</li>)}</ol>
        </div>
      ))}
    </div>
  );
}
