import { useLayoutEffect, useRef, useState } from 'react';
import useScene from '../../story/useScene';
import { HUE } from './shared';

/* Chapter 3: which channel speaks at each step of the customer's path. One
   line runs down the page and changes lane whenever the channel changes. */

const LANES = [['Polarin portal', HUE.blue], ['Email', HUE.orange], ['Developer Portal', HUE.violet], ['API response', HUE.green], ['Our people', '#1D1D1F']];
/* on: the lane that speaks first, then any other */
const STEPS = [
  { t: 'Register', on: [0], p: 'The same sign-up as every Polarin customer.' },
  { t: 'KYC', on: [0], p: 'Checked on Polarin, and nowhere else. No second form for API access.' },
  { t: 'Account goes live', on: [1], p: 'A welcome email to the owner and the technical contacts, with links straight to the start.' },
  { t: 'Key and first call', on: [2], p: 'The getting-started guide, the docs, and calls ready to run.' },
  { t: 'A call fails', on: [3], p: 'The reply says what went wrong and how to fix it.' },
  { t: 'An order or a change', on: [0], p: 'The same notifications, whether a person or a system did it.' },
  { t: 'Usage gets high', on: [1], p: 'A warning before the allowance runs out, not after.' },
  { t: 'The API changes', on: [2, 1], p: 'Release notes and a guide for moving over, plus an email to everyone using it.' },
  { t: 'They need a person', on: [4], p: 'Support for a problem. The account manager for a bigger plan.' },
];

export function Channels() {
  const [ref] = useScene({ range: 'view' });
  const list = useRef(null);
  const [d, setD] = useState('');
  useLayoutEffect(() => {
    const measure = () => {
      const o = list.current.getBoundingClientRect();
      const pts = [...list.current.querySelectorAll('.node.main')].map((n) => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top]; });
      setD(pts.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = pts[i - 1]; const m = (b + y) / 2; return `C${a} ${m} ${x} ${m} ${x} ${y}`; }).join(''));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="dpx-chan" ref={ref} style={{ '--n': STEPS.length }}>
      <div className="lanes" aria-hidden="true">{LANES.map(([t, c]) => <b key={t} style={{ '--c': c }}>{t}</b>)}</div>
      <ol ref={list}>
        <svg aria-hidden="true"><path className="bed" d={d} /><path className="ink" d={d} pathLength="1" /></svg>
        {STEPS.map((s, i) => (
          <li key={s.t} style={{ '--k': i }}>
            <div className="grid" aria-hidden="true">
              {LANES.map(([t], l) => <i key={t} style={{ '--l': l }} />)}
              {s.on.length > 1 ? <u style={{ '--l': Math.min(...s.on), '--m': Math.max(...s.on) }} /> : null}
              {s.on.map((l, j) => <span key={l} className={j ? 'node' : 'node main'} style={{ '--l': l, '--c': LANES[l][1] }} />)}
            </div>
            <div className="say">
              <h4>{s.t}</h4>
              <p><span className="by">{s.on.map((l) => <em key={l} style={{ '--c': LANES[l][1] }}>{LANES[l][0]}</em>)}</span>{s.p}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
