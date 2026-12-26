import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Fan from '../ask/Fan';
import Stage from '../ask/Stage';
import useAsk from '../ask/useAsk';
import { byId } from '../ask/knowledge';
import { match, parts } from '../ask/match';
import './studio.css';
import '../ask/ask.css';

/* #/ask  Questions on the left, proof on the right. As an answer is written,
   each claim opens the screen that backs it up. #/ask?q=... asks right away. */

const START = [
  ['Has Prashant shipped an API product?', 'devportal'],
  ['Does Prashant write code?', 'kb'],
  ['How does Prashant use AI?', 'ai'],
  ['What are Prashant’s strongest skills?', 'portal'],
  ['What’s the career path so far?', null],
];
const idsIn = (a) => [...new Set(parts(a).map((x) => x.id).filter((id) => byId[id]))];

function Answer({ a, ids, active, onPick }) {
  return (
    <p className="a">
      {parts(a).map((x, i) => {
        if (x.s) return <span key={i}>{x.s}</span>;
        const n = ids.indexOf(x.id);
        return n < 0 ? null : (
          <button key={i} type="button" className={x.id === active ? 'cite on' : 'cite'} aria-label={`Show proof ${n + 1}: ${byId[x.id].title}`} onClick={() => onPick(x.id)}>{n + 1}</button>
        );
      })}
    </p>
  );
}

export default function Ask() {
  const { turns, busy, ask, clear } = useAsk();
  const { search } = useLocation();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [hint, setHint] = useState(null);
  const [picked, setPicked] = useState(null); // { turn, id }
  const feed = useRef(null);
  const input = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('st-on');
    document.title = 'Ask | Prashant Kumar';
    if (window.matchMedia('(hover: hover)').matches) input.current.focus({ preventScroll: true });
    return () => { root.classList.remove('st-on'); document.title = 'Prashant Kumar'; };
  }, []);

  // a question in the address is asked once, then taken out of it
  useEffect(() => {
    const first = new URLSearchParams(search).get('q');
    if (!first) return;
    navigate('/ask', { replace: true });
    ask(first);
  }, [search, navigate, ask]);

  // the stage follows the answer as it's written, until someone picks a proof
  const last = turns.length - 1;
  const lastIds = turns.flatMap((t) => idsIn(t.a));
  const open = picked && turns[picked.turn] ? picked : { turn: turns.findLastIndex((t) => idsIn(t.a).length), id: lastIds.at(-1) };
  const proof = byId[open.id];
  const beside = proof ? idsIn(turns[open.turn].a) : [];

  const latest = turns[last]?.a;
  // keep the end in view, but never scroll the latest question off the top
  useEffect(() => {
    const el = feed.current;
    const q1 = [...el.querySelectorAll('article')].at(-1);
    el.scrollTop = q1 ? Math.min(el.scrollHeight, q1.offsetTop - 8) : 0;
  }, [turns.length, latest, busy]);

  const send = (text) => { if (busy || !text.trim()) return; setPicked(null); setHint(null); setQ(''); ask(text); };
  const lit = q ? match(q).find((p) => p.card)?.card : hint;
  const next = !busy && last >= 0 ? (byId[idsIn(turns[last].a)[0]]?.next ?? []) : [];

  return (
    <main className={`st ask ${proof ? 'open' : ''}`}>
      <section className="ask-talk" aria-label="Conversation">
        <header>
          <Link to="/" className="home">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 2L4 7l5 5" /></svg>
            Prashant Kumar
          </Link>
          {turns.length ? <button type="button" onClick={() => { clear(); setPicked(null); }}>Start over</button> : null}
        </header>

        <div className="feed" ref={feed}>
          {turns.length ? turns.map((t, i) => (
            <article key={i}>
              <h2>{t.q}</h2>
              {t.a ? <Answer a={t.a} ids={idsIn(t.a)} active={open.turn === i ? open.id : null} onPick={(id) => setPicked({ turn: i, id })} /> : <p className="a wait"><i />Looking through the work</p>}
              {t.by && !(busy && i === last) ? <span className="by">{t.by === 'ai' ? 'Written by AI from this portfolio' : 'Prepared answer'}</span> : null}
            </article>
          )) : (
            <div className="start">
              <h1>What would you like to know?</h1>
              <ul onMouseLeave={() => setHint(null)}>
                {START.map(([s, c]) => <li key={s}><button type="button" onMouseEnter={() => setHint(c)} onFocus={() => setHint(c)} onClick={() => send(s)}>{s}</button></li>)}
              </ul>
            </div>
          )}
          {next.length ? <div className="next">{next.map((s) => <button type="button" key={s} onClick={() => send(s)}>{s}</button>)}</div> : null}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send(q); }}>
          <input ref={input} value={q} maxLength={300} onChange={(e) => setQ(e.target.value)} placeholder="Ask about skills or projects" aria-label="Your question" autoComplete="off" enterKeyHint="send" />
          <button type="submit" className="st-btn dark" disabled={busy || !q.trim()}>Ask</button>
        </form>
        <p className="ask-sr" role="status">{busy ? 'Looking through the work' : last >= 0 ? parts(turns[last].a).map((x) => x.s).join('') : ''}</p>
      </section>

      <section className="ask-stage" aria-label="Proof">
        {proof ? <Stage key={`${open.turn}-${open.id}`} p={proof} /> : <Fan lit={lit} />}
        {beside.length > 1 ? (
          <nav aria-label="Proof for this answer">
            {beside.map((id, n) => <button type="button" key={id} aria-pressed={id === open.id} onClick={() => setPicked({ turn: open.turn, id })}><b>{n + 1}</b>{byId[id].title}</button>)}
          </nav>
        ) : null}
      </section>
    </main>
  );
}
