import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { requestAccess } from '../cases';

/* The proof beside an answer: the real screen, with the part that matters
   selected the way a designer would select it. Proof without a screen is set
   as a short list. Keyed by id where it's used, so each one plays from the start. */

function Screen({ p }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const id = setTimeout(() => setOn(true), 350); return () => clearTimeout(id); }, []);
  const [l, t, w, h] = p.box;
  // zoom until the selection fills a good part of the frame, and keep the image
  // covering it. The invoice stays whole: it's a page, not a screen.
  const s = on && !p.paper ? Math.max(1, Math.min(1.7, 78 / w, 70 / h)) : 1;
  const move = (at, size) => Math.min(0, Math.max(100 - 100 * s, 50 - (at + size / 2) * s));
  const x = move(l, w); const y = move(t, h);
  const sel = on ? { left: x + l * s, top: y + t * s, width: w * s, height: h * s } : { left: 0, top: 0, width: 100, height: 100 };
  const pct = Object.fromEntries(Object.entries(sel).map(([k, v]) => [k, `${v}%`]));
  return (
    <div className={`ask-screen ${p.paper ? 'paper' : ''}`} style={{ '--ar': p.size[0] / p.size[1] }}>
      <div className="clip">
        <img src={p.src} width={p.size[0]} height={p.size[1]} alt={`${p.of}: ${p.tag}`} style={{ transform: `translate(${x}%, ${y}%) scale(${s})` }} />
      </div>
      <div className={`sel ${on ? 'on' : ''} ${sel.top + sel.height > 88 ? 'up' : ''} ${sel.left > 60 ? 'end' : ''}`} style={pct} aria-hidden="true">
        <i /><i /><i /><i /><b>{p.tag}</b>
      </div>
    </div>
  );
}

function Open({ p }) {
  const go = 'st-btn on-k';
  if (p.study) return <Link className={go} to={`/case/${p.study}?s=${p.at}&from=ask`}>Open the case study here</Link>;
  if (p.mail) return <a className={go} href={requestAccess(p.of)}>Request access</a>;
  if (p.link) return <a className={go} href={p.link} target="_blank" rel="noopener noreferrer">Visit movewithdesign.in</a>;
  if (p.id === 'contact') return <a className={go} href="mailto:prashant.kumar3058@gmail.com">Email Prashant</a>;
  return <a className={go} href="/Prashant_Resume.pdf" target="_blank" rel="noopener noreferrer">Open the résumé</a>;
}

export default function Stage({ p }) {
  return (
    <div className="ask-proof">
      <header><span>{p.of}</span><h2>{p.title}</h2></header>
      <div className="ask-body">
        {p.src ? <Screen p={p} /> : (
          <dl>{p.rows.map(([a, b], i) => <div key={a} style={{ '--k': i }}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        )}
      </div>
      <div className="foot">
        <p><b>{p.stat}</b>{p.statLabel}</p>
        <Open p={p} />
      </div>
    </div>
  );
}
