import { useEffect, useRef, useState } from 'react';
import useScene from '../../story/useScene';
import { Beats, Canvas, Choice, clamp, cx, HUE } from './shared';

/* Chapters 5 and 6: outline to finished screen, the portal tour, the
   release, and old and new versions side by side. */

const CODE = [
  ['export', ' function ', 'Welcome', '() {'], ['  const', ' endpoints = ', 'useEndpoints', '();'], ['  return', ' (', '', ''], ['    <', 'Shell', '>', ''],
  ['      <', 'Search', ' count={endpoints.length} />', ''], ['      <', 'Hero', ' title=', '"Welcome to the Polarin API"'], ['        <', 'Button', ' to="/access">', 'Get Access'], ['        <', 'Button', ' to="/reference">', 'Explore APIs'],
  ['      </', 'Hero', '>', ''], ['      <', 'Steps', ' items={[', ''], ['        ', 'access', ', ', 'authenticate, call'], ['      ', ']}', ' />', ''], ['      <', 'QuickLinks', ' />', ''], ['    </', 'Shell', '>', ''], ['  );', '', '', ''], ['}', '', '', ''],
];
/* drag across: outline, then code, then the real screen */
export function Draft() {
  const [v, setV] = useState(46);
  const box = useRef(null);
  const drag = useRef(false);
  const to = (e) => { const r = box.current.getBoundingClientRect(); setV(clamp(((e.clientX - r.left) / r.width) * 100, 2, 98)); };
  return (
    <div className="dpx-draft" ref={box} style={{ '--v': `${v}%` }}
      onPointerDown={(e) => { if (e.target.tagName === 'INPUT') return; drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); to(e); }}
      onPointerMove={(e) => { if (drag.current || e.pointerType === 'mouse') to(e); }} onPointerUp={() => { drag.current = false; }} onPointerCancel={() => { drag.current = false; }}>
      <img src="/dp/dp-welcome-lines.webp" alt="The welcome page as an outline" width="1800" height="995" loading="lazy" />
      <img className="real" src="/dp/dp-welcome.jpg" alt="The finished welcome page" width="2600" height="1437" loading="lazy" />
      <pre className="code" aria-hidden="true">{CODE.map((l, i) => <span key={i}>{l[0]}<b>{l[1]}</b><i>{l[2]}</i><em>{l[3]}</em>{'\n'}</span>)}</pre>
      <span className="lbl a">Built</span><span className="lbl b">Code</span><span className="lbl c">Outline</span>
      <input type="range" min="2" max="98" value={Math.round(v)} onChange={(e) => setV(+e.target.value)} aria-label="From outline to finished screen" />
    </div>
  );
}

/* the portal, screen by screen, moving in on what matters */
export function ScreenTour({ shots }) {
  const [ref, step] = useScene({ steps: shots.length });
  const film = useRef(null);
  const onFilm = shots[step].film;
  useEffect(() => {
    if (!film.current) return;
    if (onFilm) film.current.play().catch(() => {}); else film.current.pause();
  }, [onFilm]);
  return (
    <div className="dpx-scene dpx-tour" ref={ref} style={{ '--n': shots.length }}>
      <div className="stage">
        <Beats items={shots} step={step} />
        <div className="scr">
          {shots.map((s, i) => (
            <div key={s.src} className={cx('sh', i === step && 'on')} style={{ '--i': i, '--ox': s.at[0], '--oy': s.at[1], '--z': s.zoom }}>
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
      <div className="scr">
        <img src="/dp/dp-uat.jpg" alt="An endpoint page in UAT, with a green badge and sandbox addresses" width="2600" height="1437" loading="lazy" />
        <img className="over" src="/dp/dp-prod.jpg" alt="The same page in production, with a red badge and production addresses" width="2600" height="1437" loading="lazy" aria-hidden={env !== 'prod'} />
      </div>
    </div>
  );
}

/* ---------- build, UAT, production, demo: one screen the whole way ---------- */
const CHECKS = ['Login works', 'Fields match', 'Errors match', 'Nothing real moved'];
const dots = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const PLATES = [
  { t: 'Polarin platform', art: dots(60, (i) => <rect key={i} x={30 + (i % 12) * 78} y={40 + Math.floor(i / 12) * 84} width="54" height="54" rx="8" className={(i * 7) % 11 === 0 ? 'hot b' : undefined} />) },
  { t: 'Gateway', art: <>{dots(9, (i) => <path key={i} d={`M0 ${50 + i * 52}H${360 + (i % 3) * 70}Q${420 + (i % 3) * 70} ${50 + i * 52} ${430 + (i % 3) * 70} 270H1000`} className={i % 4 === 1 ? 'hot o' : undefined} />)}<circle cx="560" cy="270" r="70" /></> },
  { t: 'Sandbox', art: dots(28, (i) => <path key={i} d={`M${70 + (i % 7) * 130} ${70 + Math.floor(i / 7) * 120}h70v${40 + ((i * 13) % 40)}h-70z`} className={(i * 5) % 9 === 0 ? 'hot g' : undefined} />) },
];
const PEOPLE = [['A customer', HUE.blue, 30, 40], ['Network team', HUE.green, 62, 62], ['Sales', HUE.orange, 74, 30], ['Sales', HUE.violet, 44, 74]];
export function ReleaseScene({ beats }) {
  const [ref, step] = useScene({ steps: beats.length });
  return (
    <div className="dpx-scene dpx-release" ref={ref} style={{ '--n': beats.length }}>
      <div className="stage w">
        <Beats items={beats} step={step} />
        <div className={cx('rel', `s${step}`)}>
          <div className="solid" aria-hidden="true">
            {PLATES.map((p, i) => <div className={`plate p${i}`} key={p.t} style={{ '--k': i }}><svg viewBox="0 0 1000 552">{p.art}</svg><b>{p.t}</b></div>)}
            {[[12, 16, HUE.blue], [86, 22, HUE.orange], [80, 82, HUE.green], [22, 80, HUE.violet]].map(([x, y, c]) => <i className="post" key={c} style={{ left: `${x}%`, top: `${y}%`, '--c': c }} />)}
            <div className="plate skin" style={{ '--k': 3 }}>
              <img src="/dp/dp-uat.jpg" alt="" width="2600" height="1437" loading="lazy" />
              <img className="live-img" src="/dp/dp-prod.jpg" alt="" width="2600" height="1437" loading="lazy" />
            </div>
          </div>
          <p className="who me"><i />Frontend: me</p>
          <p className="who them"><i />Everything below: dev team</p>
          <ul className="checks">{CHECKS.map((c) => <li key={c}>{c}</li>)}</ul>
          <div className="curs" aria-hidden="true">
            {PEOPLE.map(([n, c, x, y], i) => <span key={i} style={{ left: `${x}%`, top: `${y}%`, '--c': c, animationDelay: `${i * -2.1}s` }}><svg viewBox="0 0 20 22"><path d="M2 2l15 8-7 2-3 7Z" /></svg><b>{n}</b></span>)}
          </div>
          <div className="call" aria-hidden="true"><span className="me">Prashant, presenting</span>{PEOPLE.map(([n, c], i) => <span key={i} style={{ '--c': c }}><i />{n}</span>)}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- old version, new version, and the overlap ---------- */
export function Versions() {
  const [v, setV] = useState(50);
  const val = useRef(50);
  const say = v < 32 ? ['Before', 'Everyone is on version 1.'] : v < 72 ? ['Notice period', 'Both versions work. Customers move when it suits them.'] : ['After', 'Version 1 is retired, and its error points to the guide.'];
  const draw = (ctx, w, h, t, dt, still) => {
    val.current += (v - val.current) * (still ? 1 : 0.14);
    const at = (val.current / 100) * w; const mid = h * 0.52;
    const one = (x) => { const k = clamp((x / w - 0.32) / 0.4); return 1 - k * k * (3 - 2 * k); };
    const band = (f, up, c, solid) => {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) { const a = f(x) * h * 0.4 * (1 + 0.05 * Math.sin(x * 0.03 - t * 2)); const y = mid - up * (4 + a); if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.lineTo(w, mid - up * 4); ctx.lineTo(0, mid - up * 4); ctx.closePath();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#E8E8ED'; ctx.fillRect(0, 0, w, h); ctx.beginPath(); ctx.rect(0, 0, at, h); ctx.clip(); ctx.fillStyle = solid; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = c;
      for (let i = 0; i < 150; i += 1) { const x = ((i * 67.3 + t * 46 * (0.7 + (i % 5) * 0.12)) % (w + 40)) - 20; const a = f(x) * h * 0.4; const y = mid - up * (10 + ((i * 0.618) % 1) * Math.max(0, a - 14)); if (a > 16) { ctx.beginPath(); ctx.roundRect(x, y - 1.5, 14, 3, 1.5); ctx.fill(); } }
      ctx.restore();
    };
    band(one, 1, '#fff', '#1D1D1F'); band((x) => 1 - one(x), -1, '#fff', HUE.blue);
    ctx.fillStyle = '#1D1D1F'; ctx.fillRect(at - 1.5, 0, 3, h);
    ctx.beginPath(); ctx.arc(at, mid, 17, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1D1D1F'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(at - 3, mid - 5); ctx.lineTo(at - 8, mid); ctx.lineTo(at - 3, mid + 5); ctx.moveTo(at + 3, mid - 5); ctx.lineTo(at + 8, mid); ctx.lineTo(at + 3, mid + 5); ctx.lineWidth = 2; ctx.stroke();
    ctx.font = '600 17px "Inter Tight", Inter, sans-serif'; ctx.textBaseline = 'middle';
    [['Version 1', 20, mid - h * 0.2], ['Version 2', w - 116, mid + h * 0.2]].forEach(([name, x, y]) => {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(x, y - 17, 96, 34, 9); ctx.fill();
      ctx.fillStyle = '#1D1D1F'; ctx.fillText(name, x + 13, y + 1);
    });
  };
  return (
    <div className="dpx-ver">
      <div className="cv"><Canvas draw={draw} /><input type="range" min="2" max="98" value={v} onChange={(e) => setV(+e.target.value)} aria-label="Time, from before the new version to after the old one retires" aria-valuetext={say[0]} /></div>
      <p aria-live="polite"><b>{say[0]}</b>{say[1]}</p>
    </div>
  );
}

export function ScreenWall({ names }) {
  const [ref] = useScene({ range: 'view' });
  return (
    <div className="dps-mosaic dpx-mosaic" ref={ref} aria-hidden="true">
      <div className="dps-mosaic-grid">{names.map((n, i) => <img key={i} src={`/dp/dp-${n}.jpg`} alt="" loading="lazy" style={{ '--c': (i % 3) - 1 }} />)}</div>
    </div>
  );
}

