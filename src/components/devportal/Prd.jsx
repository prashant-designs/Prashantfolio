/* The PRD on one page, trimmed from the full document. Limits, prices, the
   welcome email and later phases are left out on purpose. */

const USERS = [
  { t: 'Network operations teams', p: 'Want Polarin performance data inside their own monitoring tools.' },
  { t: 'Enterprise IT teams', p: 'Want to order, change and check services from their own systems.' },
];
const IN = ['One place to get started, read the docs and try a call', 'Every API call, grouped by the job it does', 'A test environment that behaves like production', 'Keys that customers create themselves', 'API actions that show up in the Polarin portal'];
const OUT = ['API access without a Polarin account', 'A separate API product to sell', 'A second onboarding or KYC'];
const ACCEPT = [
  'A test call never changes a real service.',
  'A test key only works in test, a production key only in production.',
  'The page always shows which environment is active.',
  'A bad request fails in test the same way it fails in production.',
  'Anything done by API shows in the portal straight away.',
  'A customer can create a key without contacting us.',
];

export default function Prd() {
  return (
    <article className="dpx-prd">
      <header>
        <h3>Polarin Developer Portal</h3>
        <p>Product requirements, trimmed to one page</p>
      </header>
      <section>
        <h4>Problem</h4>
        <p className="big">Customers who wanted to automate had to log in to the portal or call support. Our APIs existed, but with no safe place to test, no guide to start from and no self-serve keys.</p>
      </section>
      <section>
        <h4>Users</h4>
        <div className="two">{USERS.map((u) => <div key={u.t}><b>{u.t}</b><p>{u.p}</p></div>)}</div>
      </section>
      <section>
        <h4>Success metric</h4>
        <div>
          <p className="goal"><span>Target</span>First API call in under 30 minutes</p>
          <p>From the account going live, without contacting support. This is the goal we set, not a measured result.</p>
        </div>
      </section>
      <section>
        <h4>Scope</h4>
        <div className="two">
          <div><b>In</b><ul>{IN.map((x) => <li key={x}>{x}</li>)}</ul></div>
          <div className="out"><b>Out</b><ul>{OUT.map((x) => <li key={x}>{x}</li>)}</ul></div>
        </div>
      </section>
      <section>
        <h4>Acceptance criteria</h4>
        <ol>{ACCEPT.map((x) => <li key={x}>{x}</li>)}</ol>
      </section>
    </article>
  );
}
