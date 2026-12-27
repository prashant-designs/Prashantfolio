import { useLayoutEffect, useRef } from 'react';
import useSequence, { useTilt } from './useSequence';
import './process.css';

/* What I do, in four tiles: mostly Design, then Define, Prototype and Build.
   Each tile is a small scene that loops while it is on screen. The steps live
   here (useSequence); process.css moves between them with transitions. */

const cx = (...c) => c.filter(Boolean).join(' ');

const Tick = ({ className }) => (
  <svg className={cx('pz-tick', className)} viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.4l3 3 6-6.6" pathLength="1" /></svg>
);

/* ---------- Design: one cursor works through a small design system. Changing
   the ink token recolours every component that uses it. ---------- */
const BOARD = [900, 750, 170, 1500, 750, 1100, 750, 1500, 800, 2600, 800, 1000];
/* per step: what is selected, and where on it the cursor points (0-1) */
const AIM = [
  ['type', 0.86, 0.62], ['button', 0.72, 0.62], ['button', 0.72, 0.62], ['button', 0.72, 0.62],
  ['slider', 0.2, 0.5], ['slider', 0.8, 0.5], ['ink', 0.55, 0.6], ['ink', 0.55, 0.6],
  ['toggle', 0.6, 0.6], ['toggle', 0.6, 0.6], ['ink', 0.55, 0.6], ['ink', 0.55, 0.6],
];
const FRAME = { slider: 'type', toggle: 'port' };

function place(board, name) {
  const el = board.querySelector(`[data-part="${name}"]`);
  let x = 0; let y = 0;
  for (let n = el; n && n !== board; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function DesignBoard() {
  const [ref, s] = useSequence(BOARD, 9);
  const cursor = useRef(null);
  const frame = useRef(null);

  useLayoutEffect(() => {
    const board = ref.current;
    const put = () => {
      const [name, fx, fy] = AIM[s];
      const p = place(board, name);
      cursor.current.style.transform = `translate(${p.x + p.w * fx}px, ${p.y + p.h * fy}px)`;
      const f = place(board, FRAME[name] || name);
      Object.assign(frame.current.style, { transform: `translate(${f.x - 5}px, ${f.y - 5}px)`, width: `${f.w + 10}px`, height: `${f.h + 10}px` });
    };
    put();
    const ro = new ResizeObserver(put);
    ro.observe(board);
    return () => ro.disconnect();
  }, [ref, s]);

  const press = s === 2 || s === 5;
  const sky = s >= 7 && s < 11;
  const live = s >= 9;
  return (
    <div ref={ref} className={cx('pz-board', sky && 'sky', live && 'live')} aria-hidden="true">
      <div className="pz-card">
        <div className="pz-k">Button</div>
        <div className="pz-btns">
          <span data-part="button" className={cx('pz-btn main', s === 2 && 'down', s >= 3 && s < 11 && 'placed')}>
            <span>Place order</span>
            <span><Tick className={s >= 3 && s < 11 && 'on'} />Order placed</span>
          </span>
          <span className="pz-btn line">Save draft</span>
          <span className="pz-btn text">Cancel</span>
        </div>
      </div>
      <div className="pz-card pz-type">
        <div className="pz-k">Type</div>
        <div className="pz-aa" data-part="type">
          <span className={cx('big', s >= 5 && s < 11 && 'bold')}>Aa</span><span className="mid">Aa</span><span className="low">Aa</span>
        </div>
        <div className="pz-slider" data-part="slider"><i className={cx(s >= 5 && s < 11 && 'up')} /></div>
        <div className="pz-sizes"><span>Display 56</span><span>Title 24</span><span>Body 16</span></div>
      </div>
      <div className="pz-card">
        <div className="pz-k">Tokens</div>
        <div className="pz-tokens">
          <span><i data-part="ink" className={cx('ink', (s === 7 || s === 11) && 'hit')} />{sky ? 'sky' : 'ink'}</span>
          <span><i style={{ background: '#6E6E73' }} />grey</span>
          <span><i style={{ background: '#D2D2D7' }} />line</span>
          <span><i style={{ background: '#F5F5F7' }} />fill</span>
        </div>
      </div>
      <div className="pz-card" data-part="port">
        <div className="pz-k">Port card</div>
        <div className="pz-port">
          <span><b>DEL-01</b>{live ? '10 Gbps' : 'Offline'}</span>
          <span className="pz-toggle" data-part="toggle"><i /></span>
        </div>
        <svg className="pz-graph" viewBox="0 0 160 40" preserveAspectRatio="none">
          <path className="base" d="M0 38H160" />
          <g><path className="area" d="M0 34C12 34 14 22 26 22S42 29 52 27 66 10 78 12 94 24 106 20 122 5 134 8 150 14 160 7V40H0Z" /><path className="curve" d="M0 34C12 34 14 22 26 22S42 29 52 27 66 10 78 12 94 24 106 20 122 5 134 8 150 14 160 7" /></g>
        </svg>
      </div>
      <span ref={frame} className="pz-frame"><i /><i /><i /><i /></span>
      <span ref={cursor} className={cx('pz-cursor', (press || s === 7 || s === 9 || s === 11) && 'down', (s === 8 || s === 9) && 'flip')}>
        <svg viewBox="0 0 20 22" width="20" height="22"><path d="M2 1.5l15 8.2-6.6 1.9-3.2 6.2z" /></svg>
        <b>Prashant</b>
      </span>
    </div>
  );
}

/* ---------- Define: the PRD is written, checked and signed off ---------- */
const PRD = [800, 750, 750, 750, 900, 3000];
const ASKS = [['Problem', 88], ['Users', 64], ['Success metric', 78], ['Acceptance', 52]];

function Spec() {
  const [ref, s] = useSequence(PRD, 5);
  const tilt = useTilt();
  return (
    <div ref={ref} className="pz-stage" aria-hidden="true">
      <div ref={tilt} className={cx('pz-papers', s === 5 && 'done')}>
        <span className="back two" /><span className="back one" />
        <div className="pz-paper">
          <div className="pz-top"><b>PRD</b><span className="pz-ver"><i>v1</i><i>v2</i></span></div>
          <div className="pz-title">Live order status</div>
          <ul>
            {ASKS.map(([t, w], i) => (
              <li key={t} className={cx(s > i && 'on', s === i + 1 && 'now')}><span className="box"><Tick className={s > i && 'on'} /></span><span>{t}<i style={{ width: `${w}%` }} /></span></li>
            ))}
          </ul>
          <span className="pz-signed"><Tick className={s === 5 && 'on'} />Ready to build</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Prototype: a port ordered on a phone ---------- */
const PHONE = [900, 500, 600, 1100, 650, 170, 1200, 3200];

function Phone() {
  const [ref, s] = useSequence(PHONE, 7);
  const tilt = useTilt(12);
  return (
    <div ref={ref} className="pz-stage" aria-hidden="true">
      <div ref={tilt} className={cx('pz-phone', `p${s}`, s === 7 && 'live')}>
        <span className="keys" />
        <div className="glass">
          <div className="island"><span><i />DEL-01 is live</span></div>
          <div className="pz-form">
            <b>New port</b>
            <small>Location</small>
            <span className={cx('field', s === 1 && 'focus', s >= 2 && 'full')}><span>Delhi, DEL-01</span></span>
            <small>Speed, Gbps</small>
            <span className={cx('speeds', s >= 3 && 'ten')}><i /><span>1</span><span>10</span><span>100</span></span>
          </div>
          <div className="won">
            <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" pathLength="1" /><path d="M20 33l8.5 8.5L45 24" pathLength="1" /></svg>
            <b>Port is live</b><small>10 Gbps in Delhi</small>
          </div>
          <span className={cx('order', s === 5 && 'down', s === 6 && 'busy')}><span>Order port</span><i /></span>
          <span className={cx('touch', (s === 1 || s === 3 || s === 5) && 'down')} />
        </div>
      </div>
    </div>
  );
}

/* ---------- Build: code goes in, a working component comes out ---------- */
const CODE = [600, 650, 650, 650, 800, 1300, 800, 900, 3000];

function Editor() {
  const [ref, s] = useSequence(CODE, 8);
  const tilt = useTilt();
  const lines = [
    <><em>&lt;Timeline</em></>,
    <>{'  order='}<u>{'{o}'}</u></>,
    <>{'  live '}<em>/&gt;</em></>,
    <span key="g" className="dim">$ git push</span>,
  ];
  return (
    <div ref={ref} className="pz-stage" aria-hidden="true">
      <div ref={tilt} className="pz-dev">
        <div className="pz-editor">
          <div className="pz-bar"><i /><i /><i /></div>
          <pre>{lines.map((l, i) => <span key={i} className={cx('ln', s > i && 'on', s === i + 1 && 'now')}><s>{i < 3 ? i + 1 : ''}</s><span>{l}</span></span>)}</pre>
          <div className={cx('ship', s >= 5 && 'go', s >= 6 && 'ok')}><i /></div>
        </div>
        <div className={cx('pz-out', s >= 6 && 'on')}>
          <div className="pz-head"><b>DEL-01</b><span>✓ Deployed</span></div>
          <ol className={cx(s >= 7 && 'a', s >= 8 && 'b')}><li>Placed</li><li>Building</li><li>Live</li></ol>
        </div>
      </div>
    </div>
  );
}

export default function Process() {
  return (
    <>
      <div id="skills" className="st-t f pz pz-design">
        <DesignBoard />
        <div className="pz-label">
          <div className="st-eyebrow">Mostly</div>
          <div className="pz-big">Design</div>
          <div className="pz-note">Systems, flows and interfaces.</div>
        </div>
      </div>
      <div className="st-t pz pz-skill" data-tilt>
        <div className="pz-name">Define</div><Spec /><div className="pz-note">Specs engineers build from.</div>
      </div>
      <div className="st-t f pz pz-skill" data-tilt>
        <div className="pz-name">Prototype</div><Phone /><div className="pz-note">Working software, week one.</div>
      </div>
      <div className="st-t k pz pz-skill" data-tilt>
        <div className="pz-name">Build</div><Editor /><div className="pz-note">Frontend, shipped myself.</div>
      </div>
    </>
  );
}
