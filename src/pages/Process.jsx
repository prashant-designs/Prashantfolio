import { useEffect, useRef, useState } from 'react';
import './process.css';

/* How I work, told with one button. The same button crosses four tiles:
   a sentence from a customer, a drawing, something you can press, and the
   real thing. The four play once, left to right, when the row comes into
   view; pointing at a tile plays that one again. Without motion each tile
   rests on its finished state. */
const STEPS = [
  { key: 'define', name: 'Define', note: 'Specs engineers build from.' },
  { key: 'design', name: 'Design', note: 'Most of my time. Systems, flows and interfaces.' },
  { key: 'proto', name: 'Prototype', note: 'Working software, week one.' },
  { key: 'build', name: 'Build', note: 'Frontend, shipped myself.' },
];

function Stage({ kind }) {
  if (kind === 'define') return <span className="pr-said"><span>I need a port</span></span>;
  if (kind === 'design') {
    return (
      <span className="pr-btn pr-drawn">
        Order a port
        <span className="pr-frame"><i /><i /><i /><i /></span>
      </span>
    );
  }
  if (kind === 'proto') {
    return (
      <span className="pr-btn pr-press">
        Order a port
        <svg className="pr-cursor" viewBox="0 0 24 24" width="28" height="28"><path d="M5 2.5v17l4.6-4.3 2.9 6.6 3-1.3-2.9-6.5h6.3z" fill="#1D1D1F" stroke="#FFF" strokeWidth="1.6" strokeLinejoin="round" /></svg>
      </span>
    );
  }
  return <span className="pr-btn pr-live"><span className="pr-dot" />Port is live</span>;
}

export default function Process() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const [replay, setReplay] = useState({});

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setSeen(true);
      io.disconnect();
    }, { threshold: 0.5 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <ol id="skills" ref={ref} className={`pr ${seen ? 'on' : ''}`} aria-label="How I work">
      {STEPS.map(({ key, name, note }) => (
        <li
          key={key}
          className={`pr-step pr-${key} ${replay[key] ? 'again' : ''}`}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse' && seen) setReplay((r) => ({ ...r, [key]: (r[key] || 0) + 1 }));
          }}
        >
          <div className="pr-stage" aria-hidden="true" key={replay[key] || 0}><Stage kind={key} /></div>
          <h2 className="pr-name">{name}</h2>
          <p className="pr-note">{note}</p>
        </li>
      ))}
    </ol>
  );
}
