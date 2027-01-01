import { useEffect, useRef, useState } from 'react';
import { cx } from '../devportal/shared';

/* The assistant in someone's hands:

     Evening   one problem, followed through the three layouts
     Readers   the same facts for two kinds of reader

   An example story, with the same six ports as the recorded screens. */

const BARS = [['Bengaluru', 21, 'bad'], ['Mumbai', 72, 'watch'], ['Chennai', 99, 'good'], ['Delhi', 100, 'good'], ['Hyderabad', 100, 'good'], ['Pune', 100, 'good']];

const DAY = [
  { at: '11:04 pm', mode: 'over', t: 'Something feels wrong.', p: 'They’re already in the portal, so the assistant opens over half the screen. The page stays where it was.', name: 'Half-screen overlay', ask: 'Is anything wrong right now?', say: 'One port is dropping: Bengaluru DC1. There’s no planned work on it.' },
  { at: '11:05 pm', mode: 'split', t: 'They check it against the page.', p: 'In split view the port’s own page stays open beside the answer, so they can look at both.', name: 'Split view', ask: 'What’s the pattern?', say: '28 drops, in two bursts. Likely physical. I can’t confirm that yet.' },
  { at: '11:07 pm', mode: 'full', t: 'They need the whole picture.', p: 'Six ports side by side need room, so it opens to a full page. The conversation comes along.', name: 'Full page', ask: 'And the rest of my ports?', say: 'The other five met their target.', extra: 'bars' },
  { at: '11:08 pm', mode: 'split', t: 'They say yes once.', p: 'The ticket is already written, with the times and the evidence in it. Nothing is sent before they agree.', name: 'Split view', ask: 'Raise it.', say: 'Here’s the draft. Shall I send it?', extra: 'ticket' },
  { at: 'Next morning', mode: 'full', t: 'They pass it on.', p: 'The answer downloads as a report. The period, the services and the source stay on it, so it holds up in a meeting.', name: 'Full page', ask: 'Make this a report for my team.', say: 'Ready. It covers the last 30 days and six ports.', extra: 'report' },
  { at: 'A month later', mode: 'over', t: 'They pick it up again.', p: 'Old answers don’t quietly change. Each one keeps its date, and can be run again on today’s data.', name: 'Half-screen overlay', ask: 'How is Bengaluru now?', say: 'Your last answer is a month old. Here’s today’s.' },
];

function Extra({ kind }) {
  if (kind === 'bars') return <ul className="bars">{BARS.map(([t, v, c]) => <li key={t} className={c}><span>{t}</span><i><b style={{ width: `${v}%` }} /></i></li>)}</ul>;
  if (kind === 'ticket') return <div className="slip"><b>Bengaluru DC1 keeps dropping</b><span>28 drops, with times</span><span>No planned work</span><em>Yes, send it</em></div>;
  if (kind === 'report') return <div className="slip page"><b>Port performance</b><i /><i /><i /><span>Last 30 days. Six ports.</span></div>;
  return null;
}

export function Evening() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(false);
  const box = useRef(null);
  /* it plays through once when it comes into view, until someone takes over */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setAuto(true); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!auto || i === DAY.length - 1) return undefined;
    const id = setTimeout(() => setI(i + 1), 4200);
    return () => clearTimeout(id);
  }, [auto, i]);
  const d = DAY[i];
  return (
    <div className="aix-day">
      <div className="stage" ref={box}>
        <div className={cx('win', d.mode)} aria-hidden="true">
          <div className="site"><span className="nav"><i /><i /><i /><i /></span><span className="h" /><span className="cards"><i /><i /></span><span className="plot"><svg viewBox="0 0 300 90" preserveAspectRatio="none"><path d="M0 24H70L80 78L90 24H168L178 84L188 24H300" /></svg></span><span className="rows"><i /><i /><i /></span></div>
          <div className="chat">
            <div key={i} className="talk">
              <p className="ask">{d.ask}</p>
              <p className="say">{d.say}</p>
              <Extra kind={d.extra} />
            </div>
            <span className="box" />
          </div>
        </div>
        <p className="name">{d.name}</p>
      </div>
      <ol>
        {DAY.map((x, k) => (
          <li key={x.at} className={k === i ? 'on' : undefined}>
            <button type="button" aria-expanded={k === i} onClick={() => { setAuto(false); setI(k); }}><small>{x.at}</small><b>{x.t}</b></button>
            <div className="more" inert={k !== i}><p>{x.p}</p></div>
          </li>
        ))}
      </ol>
    </div>
  );
}

const WHO = [
  { t: 'A network engineer', big: '28 drops in two bursts, eight days apart.', p: 'Bengaluru DC1 was at 99.21% against a 99.70% target. Power at the near end is normal, which points to the path and away from the optics.' },
  { t: 'Someone who runs the business', big: 'One of your six sites had an unstable month.', p: 'The other five met their commitment. Bengaluru didn’t. The next step is a ticket, and the evidence is ready to go with it.' },
];

export function Readers() {
  const [i, setI] = useState(0);
  return (
    <div className="aix-who">
      <div className="tabs" role="group" aria-label="Who is asking">
        {WHO.map((w, k) => <button key={w.t} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{w.t}</button>)}
      </div>
      <div key={i} className="swap" aria-live="polite"><h4>{WHO[i].big}</h4><p>{WHO[i].p}</p></div>
    </div>
  );
}
