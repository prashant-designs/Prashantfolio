import { useState } from 'react';
import useScene from '../../story/useScene';
import { cx } from '../devportal/shared';

/* How the customer questions were collected:

     Rewrites    the two things the sheet asked for
     TeamSheet   all fifty rows, by the team that owns the answer

   The questions are general ones from the sheet, with service names and
   internal system names left out. */

const ASKED_FOR = [
  { t: 'Quote the customer.', not: 'Query regarding performance degradation', but: '“Why is my link slow again?”' },
  { t: 'Say what good looks like.', not: 'A clear answer', but: '30 days of availability, with a date on every drop' },
];

export function Rewrites() {
  const [ref] = useScene({ range: 'view' });
  return (
    <div className="aix-rewrites" ref={ref}>
      {ASKED_FOR.map((r, i) => (
        <div key={r.t} style={{ '--k': i }}>
          <span>{r.t}</span>
          <del>{r.not}</del>
          <b>{r.but}</b>
        </div>
      ))}
    </div>
  );
}

/* n: how many of the fifty rows belong to the team */
const TEAMS = [
  { t: 'Network operations', n: 13, q: 'What is happening with my ticket?', need: 'To know it’s moving.', good: 'Status, last action, owner and expected resolution.', from: 'Tickets.', ask: 'The ticket, or the service it affects.' },
  { t: 'Field', n: 3, q: 'When is your engineer reaching my site?', need: 'A time to plan around.', good: 'Who is coming, when, and a number to call.', from: 'Tickets and the field schedule.', ask: 'The site, and the ticket it belongs to.' },
  { t: 'Planning', n: 6, q: 'Is there capacity for me to expand on this route?', need: 'To know there’s room to grow.', good: 'What’s free, and how long it takes to add more.', from: 'Feasibility data.', ask: 'Both ends of the route, and how much to add.' },
  { t: 'Service engineering', n: 5, q: 'When will my circuit be ready?', need: 'A date they can rely on.', good: 'The stage it’s at, the date, and anything in the way.', from: 'Order records, and the delivery team.', ask: 'The order.' },
  { t: 'Solutions', n: 3, q: 'Can you design connectivity between my data centres?', need: 'A place to start.', good: 'Options, with bandwidth, backup and a rough timeline.', from: 'Feasibility data.', ask: 'The sites, the bandwidth and the timeline.' },
  { t: 'Product', n: 5, q: 'Can I pull my own data through an API?', need: 'To know if it’s possible today.', good: 'What the API offers, and how to get access.', from: 'The product guide.', ask: 'The system they want to connect.' },
  { t: 'Sales', n: 5, q: 'Who is my account manager now?', need: 'One name.', good: 'The name, how to reach them, and who comes next.', from: 'Account records.', ask: 'The account.' },
  { t: 'Billing', n: 6, q: 'Why is my bill higher this month?', need: 'To see what changed.', good: 'This month against last month, line by line.', from: 'Billing records. The first version leaves these alone.', ask: 'The invoice, or the month.' },
  { t: 'Legal', n: 3, q: 'Can you share the contract terms again?', need: 'The clause, in plain words.', good: 'The right section, with a short summary.', from: 'The contract, through the account manager.', ask: 'The agreement, and the clause.' },
  { t: 'Marketing', n: 1, q: 'I saw your new feature. Does it help me?', need: 'To know if it fits.', good: 'Whether it suits their setup, and how to get it.', from: 'The product guide.', ask: 'The announcement they saw.' },
];
const OWNER = TEAMS.flatMap((t, i) => Array(t.n).fill(i));
const ROW = [['What they really need', 'need'], ['A useful answer', 'good'], ['Where it lives', 'from'], ['If it isn’t clear, ask for', 'ask']];

export function TeamSheet() {
  const [i, setI] = useState(0);
  const [ref] = useScene({ range: 'view' });
  const t = TEAMS[i];
  return (
    <div className="aix-rows" ref={ref}>
      <div className="sheet">
        <div className="cells" aria-hidden="true">
          {OWNER.map((o, k) => <i key={k} className={o === i ? 'on' : undefined} style={{ '--k': k }} />)}
        </div>
        <div className="teams" role="group" aria-label="Which team owns the answer">
          {TEAMS.map((x, k) => <button key={x.t} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{x.t}<small>{x.n}</small></button>)}
        </div>
        <p><b>50 rows, ten teams.</b> They began as examples, not as 50 interviews.</p>
      </div>
      <div className="row" aria-live="polite">
        <div key={t.t} className={cx(i > 0 && 'swap')}>
          <h4>“{t.q}”</h4>
          <dl>{ROW.map(([k, f]) => <div key={f}><dt>{k}</dt><dd>{t[f]}</dd></div>)}</dl>
        </div>
      </div>
    </div>
  );
}
