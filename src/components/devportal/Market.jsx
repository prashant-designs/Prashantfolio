import { useRef, useState } from 'react';
import useScene from '../../story/useScene';
import { Canvas, clamp, ease, HUE, mix, span } from './shared';

/* Chapter 2: how the market offers this, inside our domain and outside it,
   what we took from each, and what we charge for. */

const INK = '#1D1D1F';
const loop = (t, s, still) => (still ? 0.45 : (t % s) / s);

/* a live network and its copy; the copy fills with tests, then wipes clean */
function staging(ctx, w, h, t, dt, still) {
  const p = loop(t, 6, still); const wipe = span(p, 0.84, 0.96); const pw = w * 0.45;
  const NODES = [[0.14, 0.24], [0.52, 0.12], [0.88, 0.3], [0.3, 0.56], [0.7, 0.6], [0.14, 0.88], [0.54, 0.9], [0.9, 0.86]];
  const LINKS = [[0, 1], [1, 2], [0, 3], [1, 3], [1, 4], [2, 4], [3, 5], [3, 6], [4, 6], [4, 7]];
  [0, w - pw].forEach((x0, side) => {
    const P = NODES.map(([a, b]) => [x0 + 12 + a * (pw - 24), 12 + b * (h - 24)]);
    ctx.setLineDash(side ? [4, 4] : []); ctx.lineWidth = side ? 1.5 : 2; ctx.strokeStyle = side ? '#8E8E93' : INK;
    LINKS.forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(...P[a]); ctx.lineTo(...P[b]); ctx.stroke(); });
    ctx.setLineDash([]);
    if (side) LINKS.forEach(([a, b], i) => {
      const k = ease(span(p, i * 0.07, i * 0.07 + 0.14)); if (!k) return;
      ctx.globalAlpha = 1 - wipe; ctx.strokeStyle = HUE.blue; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...P[a]); ctx.lineTo(mix(P[a][0], P[b][0], k), mix(P[a][1], P[b][1], k)); ctx.stroke(); ctx.globalAlpha = 1;
    });
    P.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fillStyle = side ? '#F5F5F7' : INK; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = side ? '#8E8E93' : INK; ctx.stroke(); });
  });
  if (wipe > 0 && wipe < 1) { ctx.fillStyle = HUE.blue; ctx.fillRect(mix(w - pw, w, wipe), 0, 2, h); }
}

/* a docs page anyone can scroll, next to the code it explains */
function docs(ctx, w, h, t, dt, still) {
  const y0 = still ? 0 : (t * 16) % 132; const split = w * 0.52;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(0, 0, split - 5, h, 10); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(split + 5, 0, w - split - 5, h, 10); ctx.fill();
  const bar = (x, y, l, c, th = 5) => { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x, y, l, th, th / 2); ctx.fill(); };
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, w, h, 10); ctx.clip();
  for (let k = -1; k < 3; k += 1) {
    const y = 16 + k * 132 - y0; const a = split - 45;
    bar(18, y, a * 0.6, INK, 8); [0.96, 0.8, 0.9, 0.5].forEach((l, i) => bar(18, y + 22 + i * 13, a * l, '#D2D2D7')); bar(18, y + 80, 58, HUE.violet, 16);
    const b = w - split - 40;
    [[0, 0.5, '#8E8E93'], [0.1, 0.7, HUE.violet], [0.1, 0.45, '#D1D1D6'], [0.2, 0.6, HUE.violet], [0.1, 0.3, '#D1D1D6'], [0, 0.2, '#8E8E93']].forEach(([x, l, c], i) => bar(split + 22 + x * b, y + 2 + i * 15, l * b, c));
  }
  ctx.restore();
}

/* the test message is answered, and never reaches the phone */
function testKey(ctx, w, h, t, dt, still) {
  const p = loop(t, 4.2, still); const y = h / 2; const wall = w * 0.56; const px = w - 62;
  ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(px, 6, 56, h - 12, 12); ctx.fill(); ctx.fillStyle = '#48484A'; ctx.beginPath(); ctx.roundRect(px + 19, 13, 18, 4, 2); ctx.fill();
  ctx.fillStyle = '#2C2C2E'; ctx.beginPath(); ctx.roundRect(px + 5, 24, 46, h - 48, 5); ctx.fill();
  ctx.setLineDash([3, 7]); ctx.lineCap = 'round'; ctx.lineWidth = 2; ctx.strokeStyle = '#C7C7CC'; ctx.beginPath(); ctx.moveTo(wall + 14, y); ctx.lineTo(px - 12, y); ctx.stroke(); ctx.setLineDash([]);
  const out = ease(span(p, 0.04, 0.4)); const back = ease(span(p, 0.5, 0.86)); const hit = span(p, 0.36, 0.42) * (1 - span(p, 0.44, 0.7));
  ctx.fillStyle = hit ? HUE.orange : '#C7C7CC'; ctx.beginPath(); ctx.roundRect(wall - 3 - hit * 2, 12, 6 + hit * 4, h - 24, 3); ctx.fill();
  const x = mix(mix(4, wall - 82, out), 4, back); const ok = p > 0.42;
  ctx.fillStyle = ok ? HUE.green : HUE.orange; ctx.beginPath(); ctx.roundRect(x, y - 19, 74, 38, [12, 12, 12, 3]); ctx.fill();
  ctx.fillStyle = '#fff';
  if (ok) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x + 28, y); ctx.lineTo(x + 35, y + 7); ctx.lineTo(x + 48, y - 7); ctx.stroke(); } else { ctx.beginPath(); ctx.roundRect(x + 14, y - 8, 46, 5, 2.5); ctx.roundRect(x + 14, y + 3, 30, 5, 2.5); ctx.fill(); }
}

const FIELD = [
  { n: 'Megaport', c: 'blue', art: staging, t: 'Sells networks the way we do. Its developers get open docs, and a copy of the network that resets every day.', took: 'A copy of the network to test on, wiped every night' },
  { n: 'Stripe', c: 'violet', art: docs, t: 'Sells payments. Anyone can read the docs, and try things in a sandbox, before talking to a salesperson.', took: 'Docs anyone can read before they buy' },
  { n: 'Twilio', c: 'orange', art: testKey, t: 'Sells messaging. Its test credentials give a real answer without reaching a real phone.', took: 'Test keys that behave like real ones' },
];

export function Market() {
  const [ref] = useScene({ range: 'view' });
  return (
    <div className="dpx-field" ref={ref}>
      <p className="grp a">In our own domain</p>
      <p className="grp b">Outside it</p>
      {FIELD.map((m, i) => (
        <article key={m.n} style={{ '--c': HUE[m.c], '--k': i }}>
          <h3>{m.n}</h3>
          <p>{m.t}</p>
          <div className="pic"><Canvas draw={m.art} /></div>
          <i className="drop" aria-hidden="true" />
        </article>
      ))}
      <div className="us">
        <h3>What Polarin took from each</h3>
        <ul>{FIELD.map((m, i) => <li key={m.n} style={{ '--c': HUE[m.c], '--k': i }}>{m.took}</li>)}</ul>
      </div>
    </div>
  );
}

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
