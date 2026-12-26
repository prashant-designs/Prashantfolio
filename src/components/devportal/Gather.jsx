import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import useScene from '../../story/useScene';
import { Beats, Canvas, clamp, cx, HUE, mix, wob } from './shared';

/* Chapter 1: the customer's monitoring screen with an empty panel you can
   plug Polarin into, and the three sources behind the requirements. */

const FONT = '500 11px Inter, sans-serif';
const DIM = '#8E8E93';

/* one time-series panel, scrolling like the real thing */
function series(ctx, w, h, t, { lines, area, stacked, unit }) {
  const axis = h > 70;
  const L = axis ? 34 : 0; const B = h - 18; const T = 6;
  ctx.font = FONT; ctx.fillStyle = DIM; ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    const y = mix(T + 4, B, i / 3);
    ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(w, y); ctx.stroke();
    if (axis) ctx.fillText(`${(3 - i) * unit}`, 4, y + 4);
  }
  const step = Math.max(60, w / 5);
  for (let x = w - ((t * 14) % step); x > L; x -= step) ctx.fillRect(x, B + 5, 1, 4);
  if (stacked) {
    const bw = 9; const gap = 5;
    const off = (t * 14) % (bw + gap);
    for (let i = 0, x = w - off; x > L - bw; x -= bw + gap, i += 1) {
      const n = Math.floor((t * 14) / (bw + gap)) - i;
      let y = B;
      lines.forEach((l, k) => {
        const v = (0.5 + wob(n * 0.9 + k * 7, k) * 0.45) * (B - T) * l.a;
        ctx.fillStyle = l.c; const x0 = Math.max(L, x); ctx.fillRect(x0, y - v, Math.max(0, x + bw - x0), v - 1.5); y -= v;
      });
    }
    return;
  }
  lines.forEach((l, k) => {
    const y = (x) => mix(B, T, clamp(l.m + wob((x + t * 14) * 0.017 * (l.f || 1), k * 3 + unit) * l.a));
    ctx.beginPath();
    for (let x = L; x <= w - 4; x += 3) { if (x === L) ctx.moveTo(x, y(x)); else ctx.lineTo(x, y(x)); }
    ctx.strokeStyle = l.c; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke();
    if (area) {
      ctx.lineTo(w - 4, B); ctx.lineTo(L, B); ctx.closePath();
      const g = ctx.createLinearGradient(0, T, 0, B); g.addColorStop(0, `${l.c}55`); g.addColorStop(1, `${l.c}00`);
      ctx.fillStyle = g; ctx.fill();
    }
    ctx.fillStyle = l.c; ctx.beginPath(); ctx.arc(w - 4, y(w - 4), 3, 0, 7); ctx.fill();
  });
}
function heat(ctx, w, h, t) {
  const r = 7; const c = Math.max(8, Math.floor(w / 17)); const cw = w / c; const ch = h / r;
  const shift = Math.floor(t * 1.4);
  for (let i = 0; i < c; i += 1) for (let j = 0; j < r; j += 1) {
    const v = clamp(0.42 + wob((i + shift) * 0.55 + j * 1.9, j) * 0.6);
    ctx.fillStyle = v > 0.86 ? HUE.orange : `rgba(43,107,255,${0.1 + v * 0.85})`;
    ctx.beginPath(); ctx.roundRect(i * cw + 1, j * ch + 1, cw - 2.5, ch - 2.5, 2); ctx.fill();
  }
}
function gauge(ctx, w, h, t) {
  const R = Math.min(w / 2 - 6, h * 0.62); const X = w / 2; const Y = h * 0.74;
  const v = 0.66 + wob(t * 0.35, 4) * 0.12;
  const arc = (a, b, c, lw) => { ctx.beginPath(); ctx.arc(X, Y, R, Math.PI * (0.95 + a * 1.1), Math.PI * (0.95 + b * 1.1)); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke(); };
  arc(0, 1, 'rgba(255,255,255,.1)', R * 0.24);
  arc(0, v, HUE.green, R * 0.24); if (v > 0.68) arc(0.68, v, HUE.orange, R * 0.24);
  ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(R * 0.42)}px Inter Tight, Inter, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(`${Math.round(v * 100)}%`, X, Y + 2); ctx.textAlign = 'start';
}
function hive(ctx, w, h, t) {
  const r = Math.min(w / 15, h / 9.4); let n = 0;
  for (let j = 0; j < 5; j += 1) for (let i = 0; i < 8; i += 1, n += 1) {
    const x = r + i * r * 1.86 + (j % 2) * r * 0.93; const y = r + 2 + j * r * 1.64;
    const hot = n === 21 && Math.sin(t * 2) > -0.2;
    ctx.beginPath();
    for (let k = 0; k < 6; k += 1) ctx.lineTo(x + Math.cos((k + 0.5) * Math.PI / 3) * r * 0.94, y + Math.sin((k + 0.5) * Math.PI / 3) * r * 0.94);
    ctx.closePath(); ctx.fillStyle = hot ? HUE.orange : `rgba(15,181,126,${0.55 + wob(n + t * 0.4, n) * 0.35})`; ctx.fill();
  }
}
const PANELS = [
  { k: 'a', t: 'WAN traffic, Mbps', d: (c, w, h, t) => series(c, w, h, t, { unit: 200, area: true, lines: [{ c: HUE.blue, m: 0.62, a: 0.3 }, { c: HUE.violet, m: 0.34, a: 0.24, f: 1.3 }] }) },
  { k: 'b', t: 'CPU load', d: gauge },
  { k: 'c', t: 'Site health', d: hive },
  { k: 'd', t: 'Link load by hour', d: heat },
  { k: 'e', t: 'Requests by app', d: (c, w, h, t) => series(c, w, h, t, { unit: 40, stacked: true, lines: [{ c: HUE.blue, a: 0.42 }, { c: '#FFFFFF', a: 0.2 }, { c: HUE.orange, a: 0.16 }] }) },
];
const polarin = (c, w, h, t) => series(c, w, h, t, { unit: 300, area: true, lines: [{ c: HUE.green, m: 0.58, a: 0.34 }, { c: HUE.blue, m: 0.3, a: 0.18, f: 1.6 }] });

const ASKS = [
  { who: 'NOC lead', c: HUE.blue, t: 'Can we see your circuits in our own tool?' },
  { who: 'Automation engineer', c: HUE.orange, t: 'Can our scripts change the bandwidth?' },
  { who: 'IT manager', c: HUE.violet, t: 'Can the API do everything the portal does?' },
];

/* The lead you drag into the empty panel. The plug is a damped spring; the
   cable is a rope of points with gravity, a floor to lie on, and a fixed
   end in the Polarin box, which pays out length as you pull. */
const N = 26;
const FLOOR = 90; // below the wall
const TAIL = 58; // plug tip to where the cable starts

function rope(from, to) {
  return Array.from({ length: N }, (_, i) => { const x = mix(from.x, to.x, i / (N - 1)); const y = mix(from.y, to.y, i / (N - 1)); return { x, y, px: x, py: y }; });
}
function stepRope(s, tail, port, floor, h) {
  const { pts } = s;
  const dx = Math.abs(port.x - tail.x);
  const dy = Math.abs(port.y - tail.y);
  const want = Math.max(Math.hypot(dx, dy) * 1.05, (dx + Math.max(0, floor - tail.y)) * 0.95);
  s.len += (want - s.len) * (1 - Math.exp(-16 * h));
  const seg = s.len / (N - 1);
  const drag = Math.exp(-4.5 * h);
  const ratio = s.h ? h / s.h : 1; s.h = h;
  pts.forEach((p) => {
    const vx = (p.x - p.px) * drag * ratio; const vy = (p.y - p.py) * drag * ratio;
    p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 2400 * h * h;
  });
  const ax = -Math.sin(s.a); const ay = Math.cos(s.a);
  const hold = (p, x, y) => { p.x = x; p.y = y; };
  for (let k = 0; k < 24; k += 1) {
    // both ends leave straight out of what holds them
    hold(pts[0], tail.x, tail.y); hold(pts[1], tail.x + ax * seg, tail.y + ay * seg);
    hold(pts[N - 1], port.x, port.y); hold(pts[N - 2], port.x - seg, port.y);
    for (let gap = 2; gap > 0; gap -= 1) for (let i = 0; i + gap < N; i += 1) {
      const p = pts[i]; const q = pts[i + gap];
      const ex = q.x - p.x; const ey = q.y - p.y; const d = Math.hypot(ex, ey) || 1;
      // gap 2 is the cable's own stiffness: it resists folding, never stretching
      const rest = gap === 2 ? seg * 1.94 : seg;
      if (gap === 2 && d > rest) continue;
      const f = ((d - rest) / d) * (gap === 2 ? 0.16 : 0.5);
      p.x += ex * f; p.y += ey * f; q.x -= ex * f; q.y -= ey * f;
    }
    pts.forEach((p) => { if (p.y > floor) p.y = floor; });
  }
  pts.forEach((p) => { if (p.y >= floor - 0.5) p.px = mix(p.px, p.x, 0.25); });
}
const curve = (pts) => {
  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < N - 1; i += 1) d += `Q${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${((pts[i].x + pts[i + 1].x) / 2).toFixed(1)} ${((pts[i].y + pts[i + 1].y) / 2).toFixed(1)}`;
  return `${d}L${pts[N - 1].x.toFixed(1)} ${pts[N - 1].y.toFixed(1)}`;
};

function Lead({ show, on, setOn, box, socket }) {
  const plug = useRef(null);
  const src = useRef(null);
  const wires = useRef([]);
  const st = useRef({ x: 0, y: 0, vx: 0, vy: 0, a: 0, len: 0, tx: 0, ty: 0, drag: false });
  const onRef = useRef(on);
  useEffect(() => { onRef.current = on; }, [on]);

  useEffect(() => {
    if (!show) return undefined;
    let raf = 0;
    let last = 0;
    const s = st.current;
    s.pts = null;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = (now) => {
      const b = box.current?.getBoundingClientRect();
      const k = socket.current?.getBoundingClientRect();
      const o = src.current;
      if (b && k && o) {
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
        last = now;
        const floor = b.height + FLOOR;
        const port = { x: o.offsetLeft, y: o.offsetTop + o.offsetHeight / 2 };
        s.port = { x: k.left - b.left + k.width / 2, y: k.top - b.top + k.height };
        const home = { x: b.width * 0.46, y: b.height + 14 };
        const to = s.drag ? { x: s.tx, y: s.ty } : onRef.current ? { x: s.port.x, y: s.port.y - 6 } : home;
        const tail = () => ({ x: s.x - Math.sin(s.a) * TAIL, y: s.y + Math.cos(s.a) * TAIL });
        const fresh = !s.pts;
        if (fresh) { Object.assign(s, to, { vx: 0, vy: 0, a: 0, h: 0 }); const t = tail(); s.len = Math.hypot(port.x - t.x, port.y - t.y) * 1.05; s.pts = rope(t, port); }
        // small equal steps, so it moves the same on any screen refresh rate
        const n = fresh || still ? 60 : Math.max(1, Math.ceil(dt / (1 / 120)));
        const h = fresh || still ? 1 / 120 : dt / n;
        for (let i = 0; i < n; i += 1) {
          if (still) { s.x = to.x; s.y = to.y; } else {
            const [kk, c] = s.drag ? [900, 46] : [390, 24];
            s.vx += ((to.x - s.x) * kk - s.vx * c) * h; s.vy += ((to.y - s.y) * kk - s.vy * c) * h;
            s.x += s.vx * h; s.y += s.vy * h;
            s.a += (clamp(s.vx * 0.0006, -0.42, 0.42) - s.a) * (1 - Math.exp(-13 * h));
          }
          stepRope(s, tail(), port, floor, h);
        }
        const d = curve(s.pts);
        wires.current.forEach((w) => w?.setAttribute('d', d));
        if (plug.current) plug.current.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, 0) rotate(${s.a}rad)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [show, box, socket]);

  const at = (e) => { const b = box.current.getBoundingClientRect(); st.current.tx = e.clientX - b.left; st.current.ty = e.clientY - b.top - 24; };
  const down = (e) => { e.currentTarget.setPointerCapture(e.pointerId); at(e); st.current.drag = true; st.current.moved = false; setOn(false); };
  const move = (e) => {
    const s = st.current; if (!s.drag) return;
    at(e); s.moved = true;
    if (s.port && Math.hypot(s.tx - s.port.x, s.ty - s.port.y) < 70) { s.drag = false; setOn(true); }
  };
  const up = () => { const s = st.current; if (s.drag && !s.moved) setOn(true); s.drag = false; };

  return (
    <div className={cx('lead', show && 'show', on && 'on')}>
      <svg aria-hidden="true">{['edge', 'w1', 'hi', 'w2'].map((c, i) => <path key={c} className={c} ref={(el) => { wires.current[i] = el; }} pathLength={c === 'w2' ? 100 : undefined} />)}</svg>
      <span className="src" ref={src}>Polarin</span>
      <button type="button" ref={plug} tabIndex={show ? 0 : -1} aria-label={on ? 'Unplug Polarin' : 'Plug Polarin into the empty panel'}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOn(!on); } }}>
        <svg viewBox="0 0 40 60" aria-hidden="true"><path d="M11 0h5v16h-5zM24 0h5v16h-5z" fill="#8E8E93" /><path d="M4 14h32v18c0 8-6 12-11 13v9H15v-9C10 44 4 40 4 32Z" fill="currentColor" stroke="#fff" strokeWidth="1.5" /><path d="M13 24h14" stroke={HUE.green} strokeWidth="3" strokeLinecap="round" /></svg>
      </button>
    </div>
  );
}

export function WallScene({ beats }) {
  const [on, setOn] = useState(false);
  const auto = useRef(false);
  const [ref, step] = useScene({
    steps: beats.length,
    // past the end of the scene it plugs itself in, so nobody misses it
    onFrame: (p) => { if (p > 0.955 && !auto.current) { auto.current = true; setOn(true); } if (p < 0.7 && auto.current) { auto.current = false; setOn(false); } },
  });
  const box = useRef(null);
  const socket = useRef(null);
  const last = beats.length - 1;
  const lit = on && step === last;
  return (
    <div className="dpx-scene dpx-wallscene" ref={ref} style={{ '--n': beats.length }}>
      <div className="stage w">
        <Beats items={beats} step={step}>
          <p className="hint">{lit ? 'Connected. On their screen, 24/7.' : 'Drag the plug into the empty panel.'}</p>
        </Beats>
        <div className="dpx-desk" ref={box}>
          <div className={cx('dpx-wall', `s${step}`, lit && 'lit')}>
            <div className="chrome"><b>Network operations</b><span>Last 6 hours</span><span className="ok">Live</span></div>
            <div className="grid">
              {PANELS.map((p) => <div className={`pn ${p.k}`} key={p.k}><b>{p.t}</b><Canvas draw={p.d} /></div>)}
              <div className="pn polarin" ref={socket}>
                <b>Polarin circuits</b>
                {lit ? <Canvas draw={polarin} label="Polarin traffic and latency, now live in the customer's own screen" /> : <p>No data<small>Only in the Polarin portal</small></p>}
              </div>
            </div>
          </div>
          <figure className={cx('dpx-portal', step === 1 && 'show')} aria-hidden={step !== 1}>
            <img src="/services-overview.png" alt="The Polarin portal, listing a customer’s services" width="1600" height="885" loading="lazy" />
            <figcaption>The Polarin portal<small>A separate login. The rest of their company works here.</small></figcaption>
          </figure>
          <ul className={cx('dpx-asks', step === 2 && 'show')}>
            {ASKS.map((a) => <li key={a.t}><i style={{ background: a.c }}>{a.who[0]}</i><span><small>{a.who}</small>{a.t}</span></li>)}
          </ul>
          <Lead show={step === last} on={lit} setOn={setOn} box={box} socket={socket} />
        </div>
      </div>
    </div>
  );
}

/* ---------- sources, marked up, feeding the requirements ---------- */
const REQS = [
  { id: 'mon', t: 'Performance data for any monitoring tool', from: ['c1'], c: 'blue' },
  { id: 'ord', t: 'Order and change services from code', from: ['c2'], c: 'orange' },
  { id: 'par', t: 'Everything the portal can do', from: ['c3'], c: 'violet' },
  { id: 'job', t: 'Docs arranged by task', from: ['a1'], c: 'blue' },
  { id: 'uat', t: 'A sandbox that mirrors production', from: ['a2', 't1'], c: 'green' },
  { id: 'key', t: 'Self-serve keys', from: ['a3', 't2'], c: 'orange' },
  { id: 'who', t: 'Verified customers only', from: ['t3'], c: 'violet' },
];
const HUES = Object.fromEntries(REQS.flatMap((r) => r.from.map((f) => [f, HUE[r.c]])));

export function Requirements() {
  const [pick, setPick] = useState(null);
  const [paths, setPaths] = useState([]);
  const box = useRef(null);
  const [ref] = useScene({ range: 'view' });

  useLayoutEffect(() => {
    const el = box.current;
    const measure = () => {
      const b = el.getBoundingClientRect();
      if (b.width < 860) { setPaths([]); return; }
      setPaths(REQS.flatMap((r, i) => r.from.map((f) => {
        const a = el.querySelector(`[data-m="${f}"]`).getClientRects();
        const m = a[a.length - 1];
        const q = el.querySelector(`[data-r="${r.id}"]`).getBoundingClientRect();
        const x1 = m.right - b.left; const y1 = m.top + m.height / 2 - b.top; const x2 = q.left - b.left; const y2 = q.top + q.height / 2 - b.top;
        const mid = mix(x1, x2, 0.6);
        return { id: r.id, k: `${f}-${r.id}`, i, c: HUE[r.c], d: `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}` };
      })));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  const M = ({ id, children }) => {
    const r = REQS.find((q) => q.from.includes(id));
    return <mark data-m={id} className={cx(pick && pick !== r.id && 'dim')} style={{ '--c': HUES[id] }}>{children}</mark>;
  };

  return (
    <div className="dpx-req" ref={ref}>
      <div className="inner" ref={box}>
        <svg className="wires" aria-hidden="true">
          {paths.map((p) => <path key={p.k} d={p.d} pathLength="1" className={cx(pick && pick !== p.id && 'dim', pick === p.id && 'hot')} style={{ stroke: p.c, '--k': p.i }} />)}
        </svg>
        <div className="srcs">
          <section className="chat">
            <h4>Customers</h4>
            <p>Can our tool {M({ id: 'c1', children: 'read your performance data' })}?</p>
            <p>We want to {M({ id: 'c2', children: 'change bandwidth from code' })}.</p>
            <p>Can it do {M({ id: 'c3', children: 'whatever the portal does' })}?</p>
          </section>
          <section className="old">
            <h4>Swagger, where it was all stored</h4>
            {[['GET', 'blue', '/metrics/latency'], ['POST', 'green', '/orders/ports'], ['GET', 'blue', '/invoices'], ['PATCH', 'orange', '/services/bandwidth']].map(([m, c, p]) => <div className="ep" key={p}><i style={{ background: HUE[c] }}>{m}</i><span>{p}</span></div>)}
            <p className="more">Hundreds more, not grouped</p>
            <p>{M({ id: 'a1', children: 'Which one do I need?' })}</p>
            <p>{M({ id: 'a2', children: 'Is this the live network?' })}</p>
            <p>{M({ id: 'a3', children: 'Where do I get a key?' })}</p>
          </section>
          <section className="team">
            <h4>Our own teams</h4>
            <p><small>Engineering</small>{M({ id: 't1', children: 'Keep tests off the network' })}</p>
            <p><small>Customer experience</small>{M({ id: 't2', children: 'Fewer tickets for access' })}</p>
            <p><small>Product and sales</small>{M({ id: 't3', children: 'Know who is calling' })}</p>
          </section>
        </div>
        <div className="doc">
          <h4>Product requirements</h4>
          <ol onMouseLeave={() => setPick(null)}>
            {REQS.map((r, i) => (
              <li key={r.id} style={{ '--c': HUE[r.c], '--k': i }}>
                <button type="button" data-r={r.id} aria-pressed={pick === r.id} onMouseEnter={() => setPick(r.id)} onFocus={() => setPick(r.id)} onBlur={() => setPick(null)} onClick={() => setPick(r.id)}>{r.t}</button>
              </li>
            ))}
          </ol>
          <p>Point at a line to see where it came from. Quotes are paraphrased.</p>
        </div>
      </div>
    </div>
  );
}
