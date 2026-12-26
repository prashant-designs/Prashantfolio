import useScene from '../../story/useScene';
import { Beats, cx, HUE } from './shared';

/* The whole product cycle: nine stations on a loop, each adding what it made
   to the pile in the middle, and a last turn back to the first. */

const shot = (n, tag, c) => <><img src={`/dp/dp-${n}.jpg`} alt="" loading="lazy" width="2600" height="1437" />{tag ? <span className="tagged" style={{ '--c': c }}>{tag}</span> : null}</>;
const STOPS = [
  { s: 'Ask', t: 'A customer asks', p: 'A few wanted Polarin inside the system they already watch.', who: 'Customers, our own teams', out: 'The requirement', art: <p className="ask"><span>We watch one screen.</span><span>Can Polarin be on it?</span></p> },
  { s: 'Market', t: 'Look around, set the price', p: 'Who offers this in our domain, who does it best outside, what to charge for.', who: 'Commercial team', out: 'A benchmark and a pricing model', art: <p className="mkt">{['Megaport', 'Stripe', 'Twilio'].map((n) => <b key={n}>{n}</b>)}<i>Polarin</i></p> },
  { s: 'Define', t: 'Define the product', p: 'Same way in, one key, nine modules, a channel for every step.', who: 'Product, engineering', out: 'The product document', art: <p className="def">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</p> },
  { s: 'Frontend', t: 'Build the frontend', p: 'Structured in Figma, coded with Claude Code. Real screens, not a mock-up.', who: 'Me', out: 'Working screens', art: shot('welcome') },
  { s: 'Build', t: 'Wire it up', p: 'The gateway, the sandbox and the real platform go in behind the screens.', who: 'Dev team, me', out: 'A build to test', art: <svg viewBox="0 0 360 200"><path d="M0 40H120Q150 40 150 70V100M0 100H150M0 160H120Q150 160 150 130V100M210 100H360M210 100V70Q210 40 240 40H360M210 100V130Q210 160 240 160H360" /><rect x="136" y="62" width="88" height="76" rx="14" /></svg> },
  { s: 'UAT', t: 'Test it in UAT', p: 'Checked against the requirement, where nothing real can break.', who: 'Dev team, me', out: 'A build we trust', art: shot('uat', 'Checked', HUE.green) },
  { s: 'Production', t: 'Go to production', p: 'Same portal, real network.', who: 'Dev team, me', out: 'A live product', art: shot('prod', 'Live', HUE.blue) },
  { s: 'Demo', t: 'Demo it to customers', p: 'I took them through it on the real thing.', who: 'Customers, me', out: 'Customers who’ve seen it work', art: shot('ref', 'A customer', HUE.orange) },
  { s: 'Train', t: 'Train the sales team', p: 'So the next demo doesn’t need me.', who: 'Sales team, me', out: 'A team that can sell it', art: shot('access', 'Sales, presenting', HUE.violet) },
  { s: null, t: 'Then it goes round again', p: 'Tickets, change requests and new questions become the next requirement. What changes is announced before it lands.', who: 'Support, sales, customers', out: 'The next requirement', art: <p className="next">What’s next?</p> },
];
const N = 9;
const at = (i, r) => { const a = (i / N) * Math.PI * 2 - Math.PI / 2; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]; };

export function CycleScene() {
  const [ref, step] = useScene({ steps: STOPS.length });
  const go = (i) => {
    const el = ref.current; const panel = el.closest('.ovl-panel');
    const top = el.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop;
    panel.scrollTo({ top: top + ((i + 0.5) / STOPS.length) * (el.offsetHeight - panel.clientHeight), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const beats = STOPS.map((s) => ({ t: s.t, p: <>{s.p}<span className="hand-off"><span><b>With</b>{s.who}</span><span><b>Hands on</b>{s.out}</span></span></> }));
  return (
    <div className="dpx-scene dpx-cycle" ref={ref} style={{ '--n': 5.4 }}>
      <div className="stage w">
        <Beats items={beats} step={step} />
        <div className="ring">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle className="bed" cx="50" cy="50" r="41" />
            <circle className="arc" cx="50" cy="50" r="41" pathLength="1" transform="rotate(-90 50 50)" />
          </svg>
          <i className="dot" aria-hidden="true" />
          <div className="pile" aria-hidden="true">{STOPS.map((s, i) => <div key={s.t} className={cx('card', `c${i}`, i <= step && 'in')} style={{ '--k': i, '--r': `${((i * 37) % 13) - 6}deg`, '--under': Math.max(0, step - i) }}>{s.art}</div>)}</div>
          {STOPS.slice(0, N).map((s, i) => { const [x, y] = at(i, 41); return <button type="button" key={s.s} className={cx(i < step && 'done', i === step && 'now', step === N && i === 0 && 'now again')} aria-label={s.t} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)} style={{ left: `${x}%`, top: `${y}%` }}>{s.s}</button>; })}
        </div>
      </div>
    </div>
  );
}
