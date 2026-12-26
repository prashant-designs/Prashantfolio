import { useId, useState } from 'react';

/* The drawings and small working models inside the Developer Portal case
   study. Each one explains a single decision: the customer's wall of
   dashboards, what a request does in each environment, how far the daily
   allowance goes, and the portal's own environment switch. Styles are in
   devportal.css under .dpx. */

/* two or three choices, one active */
function Choice({ label, options, value, onChange }) {
  return (
    <div className="dpx-choice" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.v} type="button" aria-pressed={value === o.v} onClick={() => onChange(o.v)}>{o.t}</button>
      ))}
    </div>
  );
}

/* a request line: method, path, status. Used in the opening log and above
   each chapter title. */
export function Call({ method, path, status }) {
  return (
    <span className="dpx-call">
      <b>{method}</b> <span>{path}</span> {status ? <i>{status}</i> : null}
    </span>
  );
}

/* the whole project as a request log; each row jumps to its chapter */
export function ProjectLog({ rows, onJump }) {
  return (
    <div className="dpx-log">
      <p className="dps-label">The whole project, as the portal would log it</p>
      <ol>
        {rows.map((r, i) => (
          <li key={r.path}>
            <button type="button" onClick={() => onJump(i)}>
              <Call method={r.method} path={r.path} />
              <span className="did">{r.did}</span>
              <span className="made">{r.made}</span>
              <span className="st">{r.status}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="dpx-log-by">Initiated by: Prashant, all {rows.length} rows</p>
    </div>
  );
}

const LINES = [
  'M0 30 L20 26 40 29 60 18 80 22 100 14 120 19 140 12 160 16',
  'M0 20 L20 22 40 18 60 21 80 17 100 20 120 16 140 19 160 17',
  'M0 34 L20 32 40 33 60 20 80 12 100 24 120 30 140 31 160 29',
  'M0 16 L20 24 40 14 60 26 80 15 100 25 120 13 140 24 160 18',
  'M0 28 L20 27 40 24 60 25 80 20 100 21 120 15 140 16 160 11',
];
const TILES = ['Core routers', 'Data centre', 'Branch sites', 'Firewalls', 'Cloud links'];

/* the customer's own monitoring screen, before and after Polarin is on it */
export function MonitoringWall() {
  const [on, setOn] = useState(false);
  return (
    <figure className="dpx-wall">
      <div className="dpx-bar">
        <span>The customer’s monitoring screen</span>
        <Choice label="Polarin in the monitoring screen" value={on} onChange={setOn} options={[{ v: false, t: 'Before' }, { v: true, t: 'With the API' }]} />
      </div>
      <div className="dpx-tiles">
        {TILES.map((t, i) => (
          <div className="dpx-tile" key={t}>
            <b>{t}</b>
            <svg viewBox="0 0 160 44" preserveAspectRatio="none" aria-hidden="true"><path d={LINES[i]} /></svg>
          </div>
        ))}
        <div className={`dpx-tile polarin${on ? ' on' : ''}`} aria-live="polite">
          <b>Polarin circuits</b>
          {on
            ? <svg viewBox="0 0 160 44" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 26 L20 20 40 23 60 14 80 18 100 11 120 15 140 9 160 13" /></svg>
            : <p>Not here. Log in to the Polarin portal, or call support.</p>}
        </div>
      </div>
      <figcaption>{on ? 'Traffic, latency and availability arrive next to everything else they run.' : 'Everything they run is on one screen, except us.'} <span>Illustration</span></figcaption>
    </figure>
  );
}

const SENDS = {
  good: '{ "circuit": "demo-01", "bandwidth": "500 Mbps" }',
  bad: '{ "circuit": "demo-01" }',
};

/* one bandwidth change, sent to either environment, valid or not */
export function RequestPath() {
  const [env, setEnv] = useState('uat');
  const [kind, setKind] = useState('good');
  const ok = kind === 'good';
  const uat = env === 'uat';

  let status = '400 Bad request';
  let line = 'bandwidth is required';
  let meaning = 'The same error, word for word, in both environments. Break it here and you have tested your error handling for real.';
  if (ok) {
    status = '200 OK';
    line = 'Bandwidth change accepted';
    meaning = uat
      ? 'A realistic answer, and a circuit that never moved. Nothing downstream was called.'
      : 'The circuit changes, the portal shows it and the email goes out, just as if a person had clicked.';
  }

  return (
    <figure className="dpx-path">
      <div className="dpx-bar">
        <Choice label="Environment" value={env} onChange={setEnv} options={[{ v: 'uat', t: 'UAT' }, { v: 'prod', t: 'Production' }]} />
        <Choice label="Request" value={kind} onChange={setKind} options={[{ v: 'good', t: 'Valid request' }, { v: 'bad', t: 'Broken request' }]} />
      </div>

      <div className="dpx-track">
        <div className="dpx-node on"><small>Customer’s script</small><b>Change bandwidth</b><code>{SENDS[kind]}</code></div>
        <div className={`dpx-node on${ok ? '' : ' stop'}`}><small>Gateway</small><b>Same checks</b><span>Key, format, required fields, business rules</span></div>
        <div className="dpx-fork">
          <div className={`dpx-node${ok && uat ? ' on' : ''}`}><small>UAT</small><b>Mock layer</b><span>Answers, and stops there</span></div>
          <div className={`dpx-node${ok && !uat ? ' on' : ''}`}><small>Production</small><b>Real network</b><span>Provisioning, portal, email, billing</span></div>
        </div>
      </div>

      <div className="dpx-reply" aria-live="polite">
        <code><b className={ok ? 'good' : 'bad'}>{status}</b>{line}</code>
        <p>{meaning}</p>
      </div>
      <figcaption><span>Working model. Request and response text are simplified.</span></figcaption>
    </figure>
  );
}

const TIERS = { free: { t: 'VISTA Free', perDay: 10000 }, premium: { t: 'VISTA Premium', perDay: 50000 } };
const METRICS = 5;
const EVERY = [{ v: 300, t: '5 min' }, { v: 60, t: '1 min' }, { v: 30, t: '30 sec' }, { v: 10, t: '10 sec' }];
const num = (n) => n.toLocaleString('en-US');

/* the allowance as something you can try: circuits x polling rate against
   circuits x daily limit */
export function AllowanceModel() {
  const id = useId();
  const [circuits, setCircuits] = useState(10);
  const [every, setEvery] = useState(60);
  const [tier, setTier] = useState('free');
  const pool = circuits * TIERS[tier].perDay;
  const used = circuits * METRICS * (86400 / every);
  const pct = Math.round((used / pool) * 100);
  const over = used > pool;

  let verdict = 'Fits inside the daily pool, at no extra cost.';
  if (over && tier === 'free') verdict = 'Past the free pool. This is the customer Premium exists for.';
  else if (over) verdict = 'Past even Premium. The gateway holds the line so one customer’s polling can’t choke the platform.';

  return (
    <figure className="dpx-allow">
      <div className="dpx-controls">
        <div>
          <label htmlFor={id}>Circuits <b>{circuits}</b></label>
          <input id={id} type="range" min="1" max="50" value={circuits} onChange={(e) => setCircuits(+e.target.value)} />
        </div>
        <div><span>Check {METRICS} metrics every</span><Choice label="Polling interval" value={every} onChange={setEvery} options={EVERY} /></div>
        <div><span>Plan</span><Choice label="Plan" value={tier} onChange={setTier} options={Object.entries(TIERS).map(([v, x]) => ({ v, t: x.t }))} /></div>
      </div>
      <div className="dpx-meter">
        <p className="big">{num(used)}</p>
        <p className="of">calls a day, from a shared pool of {num(pool)}</p>
        <div className={`dpx-meter-bar${over ? ' over' : ''}`} role="img" aria-label={`${pct}% of the daily pool`}><i style={{ transform: `scaleX(${Math.min(1, used / pool)})` }} /></div>
        <p className="verdict" aria-live="polite"><b>{num(pct)}% used.</b> {verdict}</p>
      </div>
    </figure>
  );
}

/* the portal's environment switch, working: same page, two screenshots */
export function EnvSwitch() {
  const [env, setEnv] = useState('uat');
  return (
    <figure className="dpx-env">
      <div className="dpx-bar">
        <Choice label="Environment shown" value={env} onChange={setEnv} options={[{ v: 'uat', t: 'UAT' }, { v: 'prod', t: 'Production' }]} />
        <span aria-live="polite">{env === 'uat' ? 'Nothing real happens' : 'Live and billable'}</span>
      </div>
      <div className="dps-screen bare">
        <img src="/dp/dp-uat.jpg" alt="An endpoint page in UAT: green badge, UAT base URL in the header, endpoint and curl example" width="2600" height="1437" loading="lazy" aria-hidden={env !== 'uat'} />
        <img className={`top${env === 'prod' ? ' on' : ''}`} src="/dp/dp-prod.jpg" alt="The same endpoint page in production: red badge, production base URL everywhere" width="2600" height="1437" loading="lazy" aria-hidden={env !== 'prod'} />
      </div>
    </figure>
  );
}
