import { useEffect, useRef, useState } from 'react';
import useScene from '../../story/useScene';
import { cx } from './shared';

/* Chapter 3: act from the customer's own system and watch the Polarin portal
   follow, or act in the portal and watch the system follow. Every action
   lands in one record that says how it was made. */

const SPEED = ['1 Gbps', '2 Gbps', '5 Gbps', '10 Gbps'];
const START = { mbps: 0, order: null, ticket: false, log: [], news: '', id: 0 };
const ACTS = {
  change: (s) => { const mbps = (s.mbps + 1) % SPEED.length; return { mbps, did: 'Changed the bandwidth', news: `Bandwidth is now ${SPEED[mbps]}` }; },
  order: () => ({ order: 'Ordered', did: 'Ordered a connection', news: 'Order received' }),
  cancel: () => ({ order: 'Terminated', did: 'Cancelled a connection', news: 'Connection cancelled' }),
  ticket: () => ({ ticket: true, did: 'Raised a ticket', news: 'Ticket raised' }),
};
const act = (s, kind, via) => {
  const { did, ...next } = ACTS[kind](s);
  return { ...s, ...next, id: s.id + 1, log: [{ id: s.id + 1, did, via }, ...s.log].slice(0, 3) };
};

export function Echo() {
  const [s, setS] = useState(START);
  const [sent, setSent] = useState(null); /* { kind, via } while it travels */
  const [ref] = useScene({ range: 'view' });
  const wire = useRef(null);
  const first = useRef(false);

  const send = (kind, via) => { first.current = true; setSent({ kind, via }); };
  useEffect(() => {
    if (!sent) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => { setS((v) => act(v, sent.kind, sent.via)); setSent(null); }, still ? 0 : 620);
    return () => clearTimeout(t);
  }, [sent]);
  /* the first change plays by itself, so the link is seen before it is tried */
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (!first.current) send('change', 'api');
    }, { threshold: 1, rootMargin: '0px 0px -25% 0px' });
    io.observe(wire.current);
    return () => io.disconnect();
  }, []);

  const busy = Boolean(sent);
  const ordered = s.order === 'Ordered';
  const rows = [{ t: 'Mumbai to Chennai', v: SPEED[s.mbps], st: 'Live' }, ...(s.order ? [{ t: 'Pune to Hyderabad', v: '1 Gbps', st: s.order }] : [])];
  const btn = (kind, via, t, off) => <button type="button" aria-disabled={busy || off} onClick={() => { if (!busy && !off) send(kind, via); }}>{t}</button>;

  return (
    <div className="dpx-echo" ref={ref}>
      <div className="sides">
        <div className="own">
          <h4>Their own system</h4>
          <ul>{rows.map((r) => <li key={r.t} className={r.st === 'Terminated' ? 'gone' : undefined}><span>{r.t}</span><b key={r.v + r.st}>{r.st === 'Live' ? r.v : r.st}</b></li>)}</ul>
          <div className="acts">
            {btn('change', 'api', 'Change bandwidth')}
            {btn('order', 'api', 'Order a connection', ordered)}
            {btn('cancel', 'api', 'Cancel that order', !ordered)}
            {btn('ticket', 'api', 'Raise a ticket', s.ticket)}
          </div>
        </div>
        <div className={cx('wire', sent && sent.via)} ref={wire} aria-hidden="true"><i /></div>
        <div className="port">
          <div className="bar"><h4>Polarin portal</h4><span>Services</span><span>Invoices</span><span className={cx('bell', s.id > 0 && 'new')} aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4ZM10 21h4" /></svg></span></div>
          <p className="news" role="status">{s.news ? <span key={s.id}>{s.news}</span> : null}</p>
          <ul>
            {rows.map((r, i) => (
              <li key={r.t} className={cx('svc', r.st === 'Terminated' && 'gone')}>
                <b>{r.t}</b><em className={r.st.toLowerCase()} key={r.st}>{r.st}</em>
                <div className="link"><i /><strong key={r.v}>{r.v}</strong><i /></div>
                {i ? null : <div className="own-acts">{btn('change', 'portal', 'Change bandwidth')}{s.ticket ? <span>1 open ticket</span> : null}</div>}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="record">
        <h4>One record</h4>
        <ol>{s.log.length ? s.log.map((l) => <li key={l.id}><b>{l.did}</b><span className={l.via}>{l.via === 'api' ? 'Through the API, with a key' : 'In the portal, by a person'}</span></li>) : <li className="none">Nothing yet. Press any button above.</li>}</ol>
      </div>
    </div>
  );
}
