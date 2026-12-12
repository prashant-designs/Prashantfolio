import { useRef } from 'react';
import CaseRoute from '../CaseRoute';
import './dp-story.css';

/* ---- Polarin Developer Portal ------------------------------------------
   Written as one continuous story you read top to bottom - no pinned
   scenes. Each part pairs a heading with a short paragraph, then lets a
   big screen or a simple drawing carry the point. Handwritten notes point
   at the one thing worth seeing on each screen.

   Every fact here comes from the earlier version of this study; nothing
   is added. */

const ASKS = [
  { t: 'Pull our metrics into our NMS', p: 'Network-ops teams already watch one screen all day. They wanted Polarin performance on it, not in another tab.' },
  { t: 'Place and change orders from code', p: 'Provision a port, change a bandwidth, run a MACD, without a person opening the portal to do it.' },
  { t: 'Everything the portal can do', p: 'Parity, not a convenient subset. A partial API just moves the dead end somewhere less obvious.' },
];

const DECISIONS = [
  { t: 'Free to call', p: 'Lightstorm earns from the services, not the requests.' },
  { t: 'A ceiling, not a bill', p: 'Limits sit at the gateway, so heavy polling can’t choke the platform.' },
  { t: 'Both surfaces in sync', p: 'An API order still shows on the portal and still sends the email.' },
  { t: 'A UAT twin', p: 'Demo circuits, a mock write layer, a nightly reset. Nothing real happens.' },
];

const LEDGER = [
  { q: 'Where did the requirement come from?', a: 'Customers, not a roadmap', d: 'Teams already running an in-house NMS asked for it directly. The API existed long before; the product was the decision to sell it.' },
  { q: 'Charge per call?', a: 'No, free', d: 'Metering an ordering API puts friction in front of our own revenue. The ceiling sits at the gateway instead, so nobody models a bill before they integrate.' },
  { q: 'API only, or both surfaces?', a: 'Both, always in sync', d: 'Otherwise a customer’s team splits in two: the engineer sees the truth, their colleagues see a stale screen.' },
  { q: 'Docs public or behind login?', a: 'Public', d: 'Reference and examples are open to read, so integration code gets written while procurement runs. Keys still need full onboarding and KYC.' },
  { q: 'UAT data shared or per customer?', a: 'Shared, for phase 1', d: 'Shared demo circuits with a nightly reset answer every integration question and ship far faster. Per-customer data can come later.' },
];

const TOOLS = [
  { t: 'Figma', p: 'Structure and developer experience: navigation, page anatomy, the states an endpoint can be in.' },
  { t: 'Claude Code', p: 'The entire frontend, written by me against that structure instead of waiting for an engineering slot.' },
  { t: 'Claude', p: 'Getting-started steps, module docs and reference copy, drafted fast and then edited for accuracy.' },
  { t: 'Git', p: 'The repo handed to a developer; engineering took it from there for integration.' },
];

const ROUTE = ['How it began', 'The product', 'The portal', 'How it shipped', 'Where it stands'];

/* a handwritten note with a small drawn arrow, placed around a screen.
   x / y are positions relative to the screen; point is the way the arrow
   faces - left for notes sitting right of what they describe, right for
   notes sitting left of it. */
function Note({ x, y, point = 'left', w = 190, children }) {
  return (
    <span className="dps-note" style={{ left: x, top: y, width: w }}>
      {point === 'left' && <Arrow />}
      <span>{children}</span>
      {point === 'right' && <Arrow flip />}
    </span>
  );
}

function Arrow({ flip }) {
  return (
    <svg className={`dps-arrow${flip ? ' flip' : ''}`} viewBox="0 0 60 30" aria-hidden="true">
      <path d="M58 22C40 26 20 22 6 8" />
      <path d="M4 18L5 7l11 1" />
    </svg>
  );
}

function Screen({ src, alt, children, tilt }) {
  return (
    <figure className={`dps-screen${tilt ? ' tilt' : ''}`}>
      <div className="dps-browser">
        <i /><i /><i />
      </div>
      <img src={src} alt={alt} width="2600" height="1437" loading="lazy" />
      {children}
    </figure>
  );
}

function Split({ title, children }) {
  return (
    <div className="dps-split">
      <h3>{title}</h3>
      <div className="dps-split-body">{children}</div>
    </div>
  );
}

export default function DeveloperPortalCaseStudy({ onPrev, onNext, idx, total }) {
  const secs = useRef([]);
  const at = (i) => (el) => { secs.current[i] = el; };

  return (
    <div className="dps">
      <CaseRoute refs={secs} labels={ROUTE} />

      {/* ---------- opening ---------- */}
      <header className="dps-open">
        <img className="cp-logo dps-logo" src="/polarin-logo.png" alt="Polarin, by Lightstorm" />
        <p className="dps-kicker">Developer Portal</p>
        <p className="dps-intro">
          Polarin built an API because the platform needed one. This is the story of how it became something we sell,
          and why I ended up defining it, designing it and building its frontend.
        </p>
        <div className="dps-title-wrap">
          <svg className="dps-loop" viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true">
            <path d="M-20 330C140 300 250 360 330 300 420 230 360 40 250 60 150 80 170 250 300 300 470 365 600 160 760 170 900 180 960 300 1040 340" />
          </svg>
          <h2 className="dps-title">The API was plumbing. We made it a product.</h2>
        </div>
        <ul className="dps-chips">
          <li>Product definition</li>
          <li>Developer experience</li>
          <li>Frontend build</li>
        </ul>
        <dl className="dps-facts">
          <div><dt>Endpoints</dt><dd>236</dd></div>
          <div><dt>Status</dt><dd>Live, already upselling</dd></div>
          <div><dt>My part</dt><dd>Definition, design, frontend</dd></div>
        </dl>
      </header>

      <div className="dps-hero-shot">
        <Screen src="/dp/dp-welcome.jpg" alt="The Polarin developer portal welcome page with a search for 236 endpoints and a three-step how it works" tilt />
      </div>

      {/* ---------- how it began ---------- */}
      <section ref={at(0)} className="dps-sec">
        <Split title="How it all began">
          <p>
            We built an API to run our own platform. Nobody planned to sell it. Then customers who already ran their own
            network management systems started asking to drive Polarin from inside their tooling.
          </p>
          <p>
            They weren’t asking for an API. They were asking to stop leaving the screen they already watch.
          </p>
        </Split>

        <div className="dps-insights">
          <p className="dps-label">What they asked for</p>
          <ol>
            {ASKS.map((a, i) => (
              <li key={a.t}>
                <span className="dps-num">{i + 1}.</span>
                <b>{a.t}</b>
                <p>{a.p}</p>
              </li>
            ))}
          </ol>
        </div>

        <p className="dps-pull">So we stopped treating it as plumbing, and made it a new way to sell what we already had.</p>
      </section>

      {/* ---------- the product ---------- */}
      <section ref={at(1)} className="dps-sec">
        <Split title="Deciding what the product was">
          <p>
            Before any screen, the product needed a shape. Four calls set it, and every page of the portal follows from them.
          </p>
        </Split>

        <div className="dps-cycle" role="list">
          <div className="dps-cycle-core"><b>Developer Portal</b><span>four calls that set its shape</span></div>
          {DECISIONS.map((d, i) => (
            <div className={`dps-cycle-node n${i}`} role="listitem" key={d.t}>
              <b>{d.t}</b>
              <p>{d.p}</p>
            </div>
          ))}
        </div>

        <Split title="The decision I’d defend hardest">
          <p>
            An order placed through the API still appears on the portal, and still lands in the inbox. The engineer who
            automates it is rarely the only person who needs to see it, so adoption spreads past the one person who wrote
            the integration.
          </p>
        </Split>

        <div className="dps-flow" aria-label="An order placed by API appears on the portal and in the inbox">
          <span className="dps-flow-box">Order placed by API</span>
          <svg viewBox="0 0 120 120" className="dps-flow-fork" aria-hidden="true">
            <path d="M0 60H40C70 60 70 18 120 18" /><path d="M40 60C70 60 70 102 120 102" />
          </svg>
          <span className="dps-flow-stack">
            <span className="dps-flow-box on">Shows on the portal</span>
            <span className="dps-flow-box on">Lands in their inbox</span>
          </span>
          <Note x="calc(100% + 8px)" y="34%" point="left" w={190}>so the whole team sees it, not just the engineer</Note>
        </div>

        <div className="dps-ledger">
          <p className="dps-label">Arguments, settled one by one</p>
          {LEDGER.map((l) => (
            <div className="dps-ledger-row" key={l.q}>
              <span className="q">{l.q}</span>
              <b>{l.a}</b>
              <p>{l.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- the portal ---------- */}
      <section ref={at(2)} className="dps-sec">
        <Split title="Designing the front door">
          <p>
            Then I designed the experience and built the frontend myself. One front door, 236 endpoints behind it, and a
            path from sign-up to a first working call that reads like a page, not a conversation.
          </p>
        </Split>

        <div className="dps-showcase">
          <Screen src="/dp/dp-welcome.jpg" alt="The welcome page: get access, authenticate, call the APIs">
            <Note x="101%" y="1%" point="left" w={170}>the search counts what it covers, so you can size the job</Note>
            <Note x="-22%" y="52%" point="right" w={170}>three steps, in the order you’ll do them</Note>
          </Screen>
        </div>

        <div className="dps-showcase">
          <Screen src="/dp/dp-access.jpg" alt="Getting Access: five numbered steps ending in a first API call in under thirty minutes">
            <Note x="-22%" y="70%" point="right" w={170}>zero to first call in under 30 minutes</Note>
            <Note x="101%" y="20%" point="left" w={170}>register, KYC, activation, email, UAT</Note>
          </Screen>
          <p className="dps-caption">The faster someone reaches a working call, the less likely the integration stalls in procurement.</p>
        </div>

        <div className="dps-showcase">
          <Screen src="/dp/dp-auth.jpg" alt="The authentication guide with access and refresh tokens side by side">
            <Note x="101%" y="44%" point="left" w={180}>the question support answered most, answered once</Note>
          </Screen>
          <p className="dps-caption">Short-lived access token, long-lived refresh token, and the whole lifecycle including the 401 retry, on a page instead of in a ticket.</p>
        </div>

        <div className="dps-centered">
          <h3 className="dps-h-center">Executable, not just readable</h3>
          <p>
            Every endpoint runs against the sandbox. Fill the parameters, send, read the real response. The UAT twin was the
            riskiest thing I asked engineering for, and this is what it bought.
          </p>
          <figure className="dps-screen dps-video">
            <div className="dps-browser"><i /><i /><i /></div>
            <video src="/dp/dp-try.mp4" poster="/dp/dp-try-poster.webp" width="1920" height="1060" autoPlay muted loop playsInline preload="metadata" />
          </figure>
        </div>

        <Split title="The same page, two environments">
          <p>
            One switch rewrites every base URL and every curl example on the page, so a sandbox call can never be copied
            and fired at production by accident.
          </p>
        </Split>
        <div className="dps-pair">
          <figure>
            <Screen src="/dp/dp-uat.jpg" alt="An endpoint page in UAT, with a UAT badge and the uat-api base URL" />
            <figcaption><b>UAT</b> nothing real happens</figcaption>
          </figure>
          <figure>
            <Screen src="/dp/dp-prod.jpg" alt="The same endpoint page in production, with the production base URL" />
            <figcaption><b>Production</b> live and billable</figcaption>
          </figure>
        </div>

        <div className="dps-showcase">
          <Screen src="/dp/dp-alerts.jpg" alt="API alerts with a suspended endpoint and a deprecation notice, each with a required action and deadline">
            <Note x="-22%" y="62%" point="right" w={170}>every alert says what to do, and by when</Note>
          </Screen>
          <p className="dps-caption">Once a customer automates against you, a silent change is an outage in their tooling. Breaking changes get their own page.</p>
        </div>
      </section>

      {/* ---------- how it shipped ---------- */}
      <section ref={at(3)} className="dps-sec">
        <Split title="Four tools, one pair of hands">
          <p>
            The frontend never waited for an engineering slot. Their time went to integration, which is where it was needed.
          </p>
        </Split>
        <div className="dps-tools">
          {TOOLS.map((t) => (
            <div key={t.t}><b>{t.t}</b><p>{t.p}</p></div>
          ))}
        </div>
      </section>

      {/* ---------- where it stands ---------- */}
      <section ref={at(4)} className="dps-sec dps-end">
        <p className="dps-script">From a customer request to a sellable product.</p>
        <p className="dps-result">
          Already upselling into existing accounts. It opened a segment that runs its own NMS tooling, and every
          integration makes the service sticky the moment it goes live.
        </p>
        <div className="dps-mosaic" aria-hidden="true">
          <div className="dps-mosaic-grid">
            {['welcome', 'ref', 'access', 'uat', 'auth', 'alerts', 'prod', 'welcome', 'access'].map((n, i) => (
              <img key={i} src={`/dp/dp-${n}.jpg`} alt="" width="2600" height="1437" loading="lazy" />
            ))}
          </div>
        </div>
      </section>

      <div className="ovl-nav">
        <button type="button" onClick={onPrev}>← Prev</button>
        <span className="ovl-count"><b>{idx + 1}</b> / {total} surfaces</span>
        <button type="button" onClick={onNext}>Next</button>
      </div>
    </div>
  );
}
