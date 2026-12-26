import { useRef } from 'react';
import CaseRoute from '../CaseRoute';
import '../story/story.css';
import '../story/devportal.css';
import { CaseNav, Chapter, Columns, Ending, Film, Ledger, Note, Numbered, Opening, Screen, Split } from '../story/StoryKit';
import { AllowanceModel, Call, EnvSwitch, MonitoringWall, ProjectLog, RequestPath } from './DevPortalScenes';

/* ---- Polarin Developer Portal ------------------------------------------
   The end-to-end story, in the order the work happened: the ask, the
   product, the market and the price, the flows, the frontend, the launch.
   It borrows the product's own idea - one log for everything - so the
   project opens as a request log and each chapter carries its line.

   Facts come from the product requirements document, the live portal's own
   screens and the earlier version of this study. The commercial per-call
   rate, internal dashboards and customer names are left out on purpose:
   this page is public. */

const LOG = [
  { method: 'GET', path: '/customers/asks', did: 'Listened', made: 'Three asks, two users, five gaps', status: '200 OK' },
  { method: 'POST', path: '/product', did: 'Defined', made: 'Requirements, access, scope, rules', status: '201 Created' },
  { method: 'GET', path: '/market', did: 'Compared and priced', made: 'Benchmark and pricing model', status: '200 OK' },
  { method: 'PUT', path: '/flows', did: 'Designed', made: 'Onboarding, sandbox, two journeys', status: '200 OK' },
  { method: 'POST', path: '/portal', did: 'Built', made: 'The full frontend', status: '201 Created' },
  { method: 'PATCH', path: '/live', did: 'Shipped', made: 'Handoff, change policy, launch', status: '200 OK' },
];

const ROUTE = ['The ask', 'The product', 'Market and price', 'The flows', 'The frontend', 'Going live', 'Where it stands'];

const ASKS = [
  { t: 'Pull our metrics into our NMS', p: 'Network teams already watch one screen all day. They wanted Polarin performance on it, not in another tab.' },
  { t: 'Place and change orders from code', p: 'Order a port or change a bandwidth without a person opening the portal to do it.' },
  { t: 'Everything the portal can do', p: 'Parity, not a convenient subset. A partial API just moves the dead end somewhere less obvious.' },
];

const GAPS = [
  { q: 'Is there somewhere safe to test?', a: 'No, every call was live', d: 'A developer trying the order API could place a real order on a real account.' },
  { q: 'Where do I start?', a: 'Nowhere obvious', d: 'A bare Swagger page. No guide, no worked example, no use case.' },
  { q: 'How do I get a key?', a: 'Contact us', d: 'A support ticket for something that should take two minutes.' },
  { q: 'How do I change my bandwidth?', a: 'Scroll', d: 'Hundreds of endpoints, sorted by how we built them and not by what a customer wants to do.' },
  { q: 'What if you change something?', a: 'You find out when it breaks', d: 'No versions, no notice, no migration guide.' },
];

const RULES = [
  { q: 'Who gets in?', a: 'Polarin customers only', d: 'Even if all they want is a graph in Grafana. Every API user is a known, verified customer, and the API makes the core service stickier instead of competing with it.' },
  { q: 'API only, or both surfaces?', a: 'Both, always in sync', d: 'One backend, two interfaces. Otherwise the engineer sees the truth and their colleagues see a stale screen.' },
  { q: 'Docs public or behind login?', a: 'Public', d: 'Integration code gets written while procurement runs. Keys still need a full account.' },
  { q: 'Sandbox data shared or per customer?', a: 'Shared, for phase 1', d: 'Shared demo circuits with a nightly reset answer every integration question and ship far faster.' },
];

const JOBS = [
  { t: 'Sign in and stay secure', m: 'Authentication' },
  { t: 'Order something new', m: 'Ordering' },
  { t: 'Change what I have', m: 'MACD and lifecycle', on: true },
  { t: 'Watch performance', m: 'VISTA monitoring' },
  { t: 'Pull my invoices', m: 'Billing' },
  { t: 'Check a subscription', m: 'Subscriptions' },
  { t: 'Raise a ticket', m: 'Support' },
  { t: 'Manage my team', m: 'Users and organisation' },
  { t: 'Find a location', m: 'Infrastructure' },
];

const KEYS = [
  { t: 'Named', p: 'One key per tool, called something a person recognises: “Grafana”, not a string of characters.' },
  { t: 'Shown once', p: 'Copied at creation, masked ever after. Only the last four characters stay visible.' },
  { t: 'Rotated with overlap', p: 'The old key keeps working for 24 hours, so replacing it never takes an integration down.' },
  { t: 'Revoked instantly', p: 'If one leaks, it dies alone. Every other tool keeps running.' },
];

const MARKET = [
  { k: 'Read the docs before you buy', v: ['Yes', 'Yes', 'Yes'], us: 'Yes, public by design' },
  { k: 'A safe place to test', v: ['Staging, reset every 24 hours', 'Sandboxes', 'Test credentials'], us: 'UAT twin, reset every night' },
];

const PRICES = [
  { k: 'Ordering', a: 'Free', d: 'We earn from the service ordered. Charging for the request adds friction in front of our own revenue.' },
  { k: 'Changes and cancellations', a: 'Free', d: 'The change is what we bill, not the call that asked for it.' },
  { k: 'Invoices, subscriptions, users', a: 'Free', d: 'Reading your own account is not a product.' },
  { k: 'Performance monitoring', a: 'Included, with a daily limit', d: 'The one place where heavy automation has a real cost and a real value. The allowance is pooled across the whole organisation.', on: true },
];

const EMAIL_LINKS = ['Developer Portal', 'Getting Started guide', 'Generate your UAT key', 'API documentation', 'Postman collection'];

const JOURNEYS = [
  {
    who: 'The network engineer', goal: 'Polarin in our Grafana dashboard',
    uat: ['Create a UAT key', 'Log in, get a token back', 'Call the traffic endpoint with a demo circuit', 'Run the full polling sequence'],
    prod: ['Switch key and base URL', 'Check Grafana against the portal', 'Set alert thresholds'],
  },
  {
    who: 'The enterprise IT team', goal: 'Circuits that manage themselves',
    uat: ['Plan it from the public docs', 'Send a bandwidth change to a demo circuit', 'Send a broken one on purpose', 'Run every script end to end'],
    prod: ['Point internal systems at production', 'Every automated action logged by key name'],
  },
];

const ACTIVITY = [
  { a: 'Bandwidth changed', c: 'API', w: 'key: traffic-autoscaler' },
  { a: 'Port ordered', c: 'Portal', w: 'a person, by name' },
  { a: 'Invoice downloaded', c: 'API', w: 'key: finance-sync' },
];

const TOOLS = [
  { t: 'Figma', p: 'Structure and developer experience: navigation, page anatomy, the states an endpoint can be in.' },
  { t: 'Claude Code', p: 'The entire frontend, written by me against that structure instead of waiting for an engineering slot.' },
  { t: 'Claude', p: 'Getting-started steps, module docs and reference copy, drafted fast and then edited for accuracy.' },
  { t: 'Git', p: 'The repo handed to a developer; engineering took it from there for integration.' },
];

const ASKED_FIRST = [
  { t: 'The mock layer', p: 'It has to intercept every write at the gateway and still answer like production. The riskiest thing I asked for, so it had to be scoped first.' },
  { t: 'Real-time sync', p: 'If an API order reaches the portal late, the promise of one system is broken. Any delay is a bug, not a detail.' },
  { t: 'Counting circuits live', p: 'The daily pool depends on how many circuits a customer has right now, so adding one has to move the limit straight away.' },
];

const PROMISES = [
  { t: '2 versions', p: 'Never more than two alive at once, so there is always one clear place to move to.' },
  { t: '180 days', p: 'Minimum notice for any change, with a migration guide showing before and after. Urgent security fixes are the only exception.' },
  { t: '410 Gone', p: 'After the date, the old endpoint says so, and the error itself points to the guide.' },
];

/* the line from the requirements that a screen answers */
function Req({ children }) {
  return <p className="dpx-req"><span>Requirement</span>{children}</p>;
}

export default function DeveloperPortalCaseStudy({ onPrev, onNext, idx, total }) {
  const secs = useRef([]);
  const at = (i) => (el) => { secs.current[i] = el; };
  const jump = (i) => secs.current[i]?.scrollIntoView({ block: 'start', behavior: 'auto' });
  const line = (i) => <Call method={LOG[i].method} path={LOG[i].path} status={LOG[i].status} />;

  return (
    <div className="dps dpx">
      <CaseRoute refs={secs} labels={ROUTE} />

      <Opening
        name="Developer Portal"
        intro="A few customers asked if their systems could talk to ours. I took that from a question to a live product: the requirements, the pricing, the flows and the frontend."
        title="The API was plumbing. We made it a product."
        chips={['Requirements', 'Product definition', 'Pricing', 'Flows', 'Frontend']}
        facts={[['Endpoints', '236'], ['Status', 'Live, already upselling'], ['My part', 'End to end, first ask to frontend']]}
      />

      <div className="dps-hero-shot">
        <Screen src="/dp/dp-welcome.jpg" alt="The Polarin developer portal welcome page with a search for 236 endpoints and a three-step how it works" tilt />
      </div>

      <ProjectLog rows={LOG} onJump={jump} />

      {/* ---------- 1. requirements ---------- */}
      <Chapter innerRef={at(0)} n="01" eyebrow={line(0)} title="The ask" lede="It started with a few customers and the same question.">
        <Split title="“Can we get API access?”">
          <p>
            We had built an API to run our own platform. Nobody planned to sell it. Then customers who already ran their own
            network management system, the NMS, started asking to reach Polarin from inside it.
          </p>
          <p>They weren’t really asking for an API. They were asking to stop leaving the screen they already watch.</p>
        </Split>
        <MonitoringWall />

        <Numbered label="What they asked for" items={ASKS} />

        <Split title="What a new developer found">
          <p>
            An API did exist, behind a basic Swagger page. A new developer arrives with five questions. It had a good answer
            for none of them.
          </p>
        </Split>
        <Ledger rows={GAPS} />

        <p className="dps-pull">The endpoints were there. The product wasn’t.</p>
      </Chapter>

      {/* ---------- 2. definition ---------- */}
      <Chapter innerRef={at(1)} n="02" eyebrow={line(1)} title="The product" lede="I wrote the requirements before I drew a single screen.">
        <Split title="A key to the back door">
          <p>
            That was the one-line version for sales: give customers a key, so their systems can work with ours without a
            person in the middle. Then came the harder part, which was agreeing on the rules with product, engineering,
            customer experience and sales.
          </p>
        </Split>
        <Ledger label="Arguments, settled one by one" rows={RULES} />

        <Split title="Sorted by job, not by endpoint">
          <p>
            Nobody arrives looking for an endpoint. They arrive wanting to change a bandwidth. I regrouped the whole API into
            nine jobs, and those shaped the portal’s navigation.
          </p>
        </Split>
        <ul className="dpx-jobs">
          {JOBS.map((j) => <li key={j.t} className={j.on ? 'on' : undefined}><b>{j.t}</b><span>{j.m}</span></li>)}
        </ul>

        <Split title="Four rules for a key">
          <p>A key is the smallest thing in the product and the easiest to get wrong, so it got its own rules.</p>
        </Split>
        <Columns items={KEYS} />
      </Chapter>

      {/* ---------- 3. market and price ---------- */}
      <Chapter innerRef={at(2)} n="03" eyebrow={line(2)} title="Market and price" lede="What good looks like, and what to charge for it.">
        <Split title="Three companies set the bar">
          <p>
            Megaport sells what we sell. Stripe and Twilio don’t, but they taught developers what to expect. All three let you
            read everything before you sign anything.
          </p>
        </Split>
        <div className="dpx-market" role="table" aria-label="Polarin compared with Megaport, Stripe and Twilio">
          <div className="row head" role="row">
            <span role="columnheader">What a developer expects</span>
            {['Megaport', 'Stripe', 'Twilio', 'Polarin'].map((h) => <span role="columnheader" key={h}>{h}</span>)}
          </div>
          {MARKET.map((m) => (
            <div className="row" role="row" key={m.k}>
              <b role="rowheader">{m.k}</b>
              {m.v.map((v, i) => <span role="cell" key={i} data-h={['Megaport', 'Stripe', 'Twilio'][i]}>{v}</span>)}
              <span role="cell" className="us" data-h="Polarin">{m.us}</span>
            </div>
          ))}
        </div>

        <Split title="Charge for the network, not for asking">
          <p>
            An ordering API that costs money to use is a toll booth in front of our own shop. So I made almost everything
            free, and wrote down why for each part.
          </p>
        </Split>
        <div className="dpx-prices">
          {PRICES.map((p) => (
            <div key={p.k} className={p.on ? 'on' : undefined}><span>{p.k}</span><b>{p.a}</b><p>{p.d}</p></div>
          ))}
        </div>

        <Split title="A ceiling, not a bill">
          <p>
            Monitoring gets a daily allowance for each circuit, shared across the organisation. At the limit, calls pause and
            the response says when they resume. Try it with a network of your own.
          </p>
        </Split>
        <AllowanceModel />
      </Chapter>

      {/* ---------- 4. flows ---------- */}
      <Chapter innerRef={at(3)} n="04" eyebrow={line(3)} title="The flows" lede="From a welcome email to a working integration, with nobody to call.">
        <Split title="The first screen is an email">
          <p>
            The person who signs the contract is rarely the one who writes the code. So the moment an account is verified, the
            technical contact gets one email with five direct links. The target I set: first working call in under 30 minutes.
          </p>
        </Split>
        <div className="dpx-onboard">
          <ol className="dpx-before">
            <li><b>Register</b><span>Same sign-up as any customer</span></li>
            <li><b>Verify</b><span>Company checks and billing</span></li>
            <li><b>Activate</b><span>API access unlocks by itself</span></li>
          </ol>
          <div className="dpx-mail">
            <small>Subject</small>
            <b>Your Polarin account is active — start building</b>
            <ul>{EMAIL_LINKS.map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
          <div className="dpx-clock"><b>30</b><span>minutes at most to the first call, starting here</span></div>
        </div>

        <Split title="A twin where nothing is real">
          <p>
            On a payments API, a stray test costs a refund. On ours it could order a circuit. So I asked for a second Polarin,
            identical from the outside: same fields, same errors, demo circuits, and no wires behind it. Send something.
          </p>
        </Split>
        <RequestPath />

        <Split title="Two people, one path">
          <p>
            I wrote both journeys out step by step, from first key to live integration. Both do most of their work in the
            sandbox, so production holds no surprises.
          </p>
        </Split>
        <div className="dpx-journeys">
          {JOURNEYS.map((j) => (
            <article key={j.who}>
              <span className="who">{j.who}</span>
              <h4>{j.goal}</h4>
              <div className="env uat"><small>UAT</small><ol>{j.uat.map((s) => <li key={s}>{s}</li>)}</ol></div>
              <div className="env prod"><small>Production</small><ol start={j.uat.length + 1}>{j.prod.map((s) => <li key={s}>{s}</li>)}</ol></div>
            </article>
          ))}
        </div>

        <Split title="The decision I’d defend hardest">
          <p>
            An order placed by a script still appears on the portal and still lands in the inbox. And one log records both,
            because sooner or later somebody asks which script changed this circuit on Tuesday.
          </p>
        </Split>
        <div className="dpx-activity" role="table" aria-label="Example activity log">
          <div className="row head" role="row"><span role="columnheader">Action</span><span role="columnheader">Channel</span><span role="columnheader">Initiated by</span></div>
          {ACTIVITY.map((r) => (
            <div className="row" role="row" key={r.a}><b role="cell">{r.a}</b><span role="cell"><i className={r.c === 'API' ? 'api' : undefined}>{r.c}</i></span><code role="cell">{r.w}</code></div>
          ))}
          <p>Example rows</p>
        </div>
      </Chapter>

      {/* ---------- 5. frontend ---------- */}
      <Chapter innerRef={at(4)} n="05" eyebrow={line(4)} title="The frontend" lede="I designed it, then built it. Every screen answers a line I had already written.">
        <Split title="Four tools, one pair of hands">
          <p>The frontend never waited for an engineering slot. Their time went to integration, which is where it was needed.</p>
        </Split>
        <Columns items={TOOLS} />

        <div className="dps-showcase">
          <Req>A developer landing here should know where to start.</Req>
          <Screen src="/dp/dp-welcome.jpg" alt="The welcome page: get access, authenticate, call the APIs">
            <Note x="101%" y="1%" point="left" w={170}>the search counts what it covers, so you can size the job</Note>
            <Note x="101%" y="52%" point="left" w={170}>three steps, in the order you’ll do them</Note>
          </Screen>
        </div>

        <div className="dps-showcase">
          <Req>First call in under 30 minutes, without contacting support.</Req>
          <Screen src="/dp/dp-access.jpg" alt="Getting Access: five numbered steps ending in a first API call in under thirty minutes">
            <Note x="101%" y="20%" point="left" w={170}>the onboarding flow, now a page</Note>
            <Note x="101%" y="70%" point="left" w={170}>the promise, in writing</Note>
          </Screen>
        </div>

        <div className="dps-showcase">
          <Req>Does my authentication work?</Req>
          <Screen src="/dp/dp-auth.jpg" alt="The authentication guide with access and refresh tokens side by side">
            <Note x="101%" y="44%" point="left" w={180}>the question support answered most, answered once</Note>
          </Screen>
        </div>

        <div className="dps-centered">
          <Req>Try any call from the browser, with no code.</Req>
          <h3 className="dps-h-center">Executable, not just readable</h3>
          <p>Fill the parameters, send, read the real response. This is what the sandbox bought.</p>
          <Film src="/dp/dp-try.mp4" />
        </div>

        <div className="dps-centered">
          <Req>Nobody runs a test script against production by accident.</Req>
          <h3 className="dps-h-center">One switch, every URL</h3>
          <p>The badge changes colour, and every base URL and curl example on the page changes with it. Flip it.</p>
          <EnvSwitch />
        </div>
      </Chapter>

      {/* ---------- 6. launch ---------- */}
      <Chapter innerRef={at(5)} n="06" eyebrow={line(5)} title="Going live" lede="Handing it over, and promising not to break it.">
        <Split title="What I asked engineering to settle first">
          <p>Three things needed an answer before launch, and none of them would ever show up in a design file.</p>
        </Split>
        <Numbered items={ASKED_FIRST} />

        <Split title="A silent change is an outage">
          <p>Once a customer automates against you, your release is their incident. So the product came with a promise about change.</p>
        </Split>
        <Numbered items={PROMISES} />

        <div className="dps-showcase">
          <Req>Customers hear about a change before their integration does.</Req>
          <Screen src="/dp/dp-alerts.jpg" alt="API alerts with a suspended endpoint and a deprecation notice, each with a required action and deadline">
            <Note x="101%" y="50%" point="left" w={170}>every alert says what to do about it</Note>
          </Screen>
        </div>
      </Chapter>

      {/* ---------- where it stands ---------- */}
      <section ref={at(6)} className="dps-sec dps-end">
        <Ending
          line="From a customer’s question to a product we sell."
          result="Already upselling into existing accounts. It opened a segment that runs its own NMS tooling, and every integration makes the service stickier the moment it goes live. Set aside for later: a sandbox that mirrors each customer’s own circuits, and the activity log through the API itself."
          screens={['welcome', 'ref', 'access', 'uat', 'auth', 'alerts', 'prod', 'welcome', 'access'].map((n) => `/dp/dp-${n}.jpg`)}
        />
      </section>

      <CaseNav onPrev={onPrev} onNext={onNext} idx={idx} total={total} />
    </div>
  );
}
