import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Fan from './Fan';
import { byId } from './knowledge';
import { match } from './match';
import './ask.css';

/* The way in from the home page. The field types out example questions until
   someone uses it; the matching card rises for those and for what they type. */
const EXAMPLES = [
  ['Has Prashant shipped an API product?', 'api'],
  ['Does Prashant write code?', 'frontend'],
  ['How does Prashant use AI?', 'ai-assist'],
  ['Is there a design system?', 'system'],
  ['How do customers read their bill?', 'invoice'],
];

export default function AskTile() {
  const navigate = useNavigate();
  const box = useRef(null);
  const [q, setQ] = useState('');
  const [held, setHeld] = useState(false);
  const [demo, setDemo] = useState({ i: 0, n: 0 });
  const resting = held || q !== '';

  useEffect(() => {
    if (resting) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setDemo({ i: 0, n: 99 }); return undefined; }
    let id; let seen = false;
    const tick = () => {
      if (seen) setDemo((d) => (d.n > EXAMPLES[d.i][0].length + 45 ? { i: (d.i + 1) % EXAMPLES.length, n: 0 } : { ...d, n: d.n + 1 }));
      id = setTimeout(tick, 50);
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(box.current);
    tick();
    return () => { clearTimeout(id); io.disconnect(); };
  }, [resting]);

  const [text, id] = EXAMPLES[demo.i];
  const lit = q ? match(q).find((p) => p.card)?.card : !resting && demo.n > text.length * 0.6 ? byId[id].card : null;
  const go = (e) => {
    e.preventDefault();
    navigate(`/ask?q=${encodeURIComponent(q.trim() || text)}`);
  };

  return (
    <section id="ask" ref={box} className="st-t k c12 ask-tile">
      <div className="ask-tile-copy">
        <h2 className="st-display">Ask about my work.</h2>
        <p>Get a short answer, with the proof beside it.</p>
        <form onSubmit={go}>
          <label className="ask-line">
            <span className="ask-sr">Your question</span>
            <input value={q} maxLength={300} onChange={(e) => setQ(e.target.value)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)} placeholder={held ? 'Type a question' : ''} autoComplete="off" />
            {resting ? null : <span className="ask-demo" aria-hidden="true">{text.slice(0, demo.n)}<i /></span>}
          </label>
          <button type="submit" className="st-btn on-k">Ask</button>
        </form>
      </div>
      <Fan lit={lit} />
    </section>
  );
}
