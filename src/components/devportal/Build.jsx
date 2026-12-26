import { useEffect, useRef, useState } from 'react';
import useScene from '../../story/useScene';
import { Beats, Choice, clamp, cx, HUE } from './shared';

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

export function ScreenWall({ names }) {
  const [ref] = useScene({ range: 'view' });
  return (
    <div className="dps-mosaic dpx-mosaic" ref={ref} aria-hidden="true">
      <div className="dps-mosaic-grid">{names.map((n, i) => <img key={i} src={`/dp/dp-${n}.jpg`} alt="" loading="lazy" style={{ '--c': (i % 3) - 1 }} />)}</div>
    </div>
  );
}

