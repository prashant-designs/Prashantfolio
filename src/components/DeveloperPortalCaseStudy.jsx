import { lazy, Suspense, useRef } from 'react';
import CaseRoute from '../CaseRoute';
import '../story/story.css';
import '../story/devportal.css';
import { CaseNav } from '../story/StoryKit';
import { Requirements, WallScene } from './devportal/Gather';
import { DecisionStack, DeckScene } from './devportal/Define';
import { JourneyScene, RequestLab, RouteMap, Stream } from './devportal/Flows';
import { Draft, EnvSwitch, ReleaseScene, ScreenTour, ScreenWall, Versions } from './devportal/Build';

/* ---- Polarin Developer Portal ------------------------------------------
   The end-to-end story, in the order the work happened: the ask, the
   product, market and price, the flows, the frontend, then the release with
   the dev team, UAT, production, demos and sales training.

   Black, white and grey like the other case studies. Colour appears only
   inside the graphics, to point at what is moving or what matters. The
   graphics are in ./devportal; the two 3D ones load after the page.

   This page is public. Limits, prices and the welcome email are mentioned
   but never quoted, at Prashant's request. */

const NetworkWorld = lazy(() => import('./devportal/World').then((m) => ({ default: m.NetworkWorld })));

/* to: the chapter each row jumps to */
const LOG = [
  { did: 'Gathered the requirement', made: 'Customers, the old API page, our own teams', to: 0 },
  { did: 'Defined the product', made: 'Requirements, access, rules', to: 1 },
  { did: 'Compared and priced it', made: 'Benchmark and pricing model', to: 2 },
  { did: 'Mapped the flows', made: 'Onboarding, sandbox, two customer routes', to: 3 },
  { did: 'Built the frontend', made: 'Every screen, designed and coded', to: 4 },
  { did: 'Built with the dev team', made: 'Gateway, sandbox, integration', to: 5 },
  { did: 'Tested, then released', made: 'UAT first, production next', to: 5 },
  { did: 'Demoed and trained', made: 'Customers, then the sales team', to: 5 },
];
const ROUTE = ['Gathered', 'Defined', 'Compared and priced', 'Mapped the flows', 'Built the frontend', 'Released and demoed', 'Where it stands'];

const WALL_BEATS = [
  { t: 'Network teams live on one screen', p: 'Their own monitoring system, the NMS. Everything they run is on it.' },
  { t: 'Everything, except us', p: 'To check a Polarin circuit they had to leave it, log in somewhere else, or call support.' },
  { t: 'Then a few asked for API access', p: 'Different jobs, same request: let us stay on our own screen.' },
  { t: 'That became the brief', p: 'Put Polarin where they already look.' },
];
const DECK_BEATS = [
  { t: 'We already had an API', p: '236 calls today. Back then they sat on a bare page, in no order a customer would recognise.' },
  { t: 'Nobody wants an endpoint', p: 'They want to change a bandwidth. It’s in there somewhere.' },
  { t: 'So I sorted it by job', p: 'Nine things customers come to do. That order shaped the portal’s navigation.' },
];
const DECISIONS = [
  { art: 'keys', was: 'A key meant a support ticket', t: 'Let customers run their own keys', p: 'One key per tool. Rotate one, or cut one off, and watch the others.' },
  { art: 'doors', was: 'Two ways in could mean two truths', t: 'Keep one record behind both doors', p: 'Order by script or by hand. The whole team sees the same thing. It’s the decision I’d defend hardest.' },
  { art: 'race', was: 'Developers had to buy before they could read', t: 'Open the docs to everyone', p: 'Then the code gets written while the contract is still being signed.' },
];
const MARKET = [
  { n: 'Megaport', t: 'Our own industry. Open docs, and a staging copy of the network to test on.' },
  { n: 'Stripe', t: 'What developers now expect from any API. Open docs, and sandboxes.' },
  { n: 'Twilio', t: 'Open docs, and test credentials that never touch a real phone.' },
];
const JOURNEY = [
  { t: 'Sign up', p: 'The same account as every Polarin customer.' },
  { t: 'Get verified', p: 'Company checks, once. API access unlocks by itself.' },
  { t: 'Open one email', p: 'It goes to the developer, not only the person who signed. Everything they need is linked inside.' },
  { t: 'Take a key', p: 'A sandbox key, straight away. Nobody to ask.' },
  { t: 'Make the first call', p: 'The goal I set: under 30 minutes from that email.' },
];
const SHOTS = [
  { src: '/dp/dp-welcome.jpg', at: ['52%', '78%'], zoom: 1.5, t: 'Know where to start', p: 'Three steps, in the order you’ll do them.', alt: 'The welcome page with three steps: get access, authenticate, call the APIs' },
  { src: '/dp/dp-access.jpg', at: ['30%', '45%'], zoom: 1.45, t: 'The onboarding flow, as a page', p: 'The same route I mapped, now something you can follow.', alt: 'The Getting Access page with numbered steps' },
  { src: '/dp/dp-auth.jpg', at: ['55%', '62%'], zoom: 1.45, t: 'The question support heard most', p: 'Which token, when, and what to do when it expires. Answered once.', alt: 'The authentication guide comparing two kinds of token' },
  { src: '/dp/dp-try.mp4', film: true, at: ['75%', '60%'], zoom: 1.35, t: 'Run it, don’t just read it', p: 'Fill it in, send it, read the real response. No code.', alt: 'Recording of a request being sent from the portal' },
  { src: '/dp/dp-alerts.jpg', at: ['58%', '40%'], zoom: 1.4, t: 'Hear about it before it breaks', p: 'Every change that needs action gets an alert that says what to do.', alt: 'The API alerts page with a critical alert and a deprecation notice' },
];
const RELEASE = [
  { t: 'Built with the dev team', p: 'I brought the requirements and the frontend. They built the layers underneath and wired it all together.' },
  { t: 'Tested in UAT', p: 'We checked it against the requirements, in the one place where nothing real could break.' },
  { t: 'Moved to production', p: 'The same portal, now talking to the real network.' },
  { t: 'Demoed to customers, taught to sales', p: 'I walked customers through it, then trained the sales team to do the same.' },
];

function Head({ n, title, children }) {
  return (
    <header className="dps-ch dpx-head w">
      {n ? <span className="dps-ch-n">{n}</span> : null}
      <h2>{title}</h2>
      <p>{children}</p>
    </header>
  );
}

export default function DeveloperPortalCaseStudy({ onPrev, onNext, idx, total }) {
  const secs = useRef([]);
  const at = (i) => (el) => { secs.current[i] = el; };
  const jump = (i) => secs.current[i]?.scrollIntoView({ block: 'start', behavior: 'auto' });

  return (
    <div className="dps dpx">
      <CaseRoute refs={secs} labels={ROUTE} />

      <header className="dpx-hero">
        <Suspense fallback={null}><NetworkWorld /></Suspense>
        <div className="w">
          <img className="cp-logo dps-logo" src="/polarin-logo.png" alt="Polarin, by Lightstorm" />
          <p className="dps-kicker">Developer Portal</p>
          <h1 className="dps-title">The API was plumbing. We made it a product.</h1>
          <p className="dps-intro">A few customers asked if their systems could talk to ours. I took it from that question to a live product: requirements, pricing, flows and frontend, then UAT, launch, demos and sales training.</p>
        </div>
      </header>

      <div className="w dpx-index">
        <p className="dps-label">What I did, start to finish</p>
        <ol>
          {LOG.map((r) => <li key={r.did}><button type="button" onClick={() => jump(r.to)}><b>{r.did}</b><span>{r.made}</span></button></li>)}
        </ol>
      </div>

      <section ref={at(0)}>
        <Head n="01" title="Gathering the requirement">It started with a few customers and one question.</Head>
        <WallScene beats={WALL_BEATS} />
        <Head title="Three sources, one document">A request isn’t a requirement yet. I marked up everything we’d heard, and wrote the document everyone could build from.</Head>
        <div className="w"><Requirements /></div>
      </section>

      <section ref={at(1)}>
        <Head n="02" title="Defining the product">First the shape, then the rules.</Head>
        <DeckScene beats={DECK_BEATS} />
        <Head title="Every gap became a decision">These three are working models. Try them.</Head>
        <DecisionStack items={DECISIONS} />
      </section>

      <section ref={at(2)}>
        <Head n="03" title="Market and price">One direct competitor, and two companies developers already love.</Head>
        <ul className="dpx-market w">
          {MARKET.map((m) => <li key={m.n}><b>{m.n}</b><p>{m.t}</p></li>)}
          <li className="us"><b>Polarin</b><p>Open docs, a sandbox that resets every night, and one record for people and scripts.</p></li>
        </ul>
        <Head title="Charge for the network, not for asking">We earn from the service, so calling us is free. Only round-the-clock monitoring is paced.</Head>
        <div className="w"><Stream /></div>
      </section>

      <section ref={at(3)}>
        <Head n="04" title="Mapping the flows">From sign-up to a first call, with nobody to ask.</Head>
        <JourneyScene beats={JOURNEY} />
        <Head title="A second city, where nothing is real">On our API, a stray test could order a real circuit. So I asked for a twin of the whole network, made of nothing. Send something to each.</Head>
        <div className="w"><RequestLab /></div>
        <Head title="Two customers, one route">Both do the hard part in the sandbox, so going live is the easy part.</Head>
        <div className="w"><RouteMap /></div>
      </section>

      <section ref={at(4)}>
        <Head n="05" title="Building the frontend">Structure in Figma, frontend written with Claude Code, docs drafted with Claude and edited by hand. It never waited for an engineering slot.</Head>
        <div className="w"><Draft /></div>
        <ScreenTour shots={SHOTS} />
        <Head title="One switch, every address">Flip it. The badge, the addresses and every example change together, so a test can’t hit production by accident.</Head>
        <div className="w"><EnvSwitch /></div>
      </section>

      <section ref={at(5)}>
        <Head n="06" title="Releasing it, together">Dev team, UAT, production, then the people who’d use it and sell it.</Head>
        <ReleaseScene beats={RELEASE} />
        <Head title="A silent change is an outage">Once customers automate against you, your release can be their incident. So old and new versions overlap. Drag through it.</Head>
        <div className="w"><Versions /></div>
      </section>

      <section ref={at(6)} className="dpx-end w">
        <h2>From a customer’s question to a product we sell.</h2>
        <p>It’s live and already upselling into existing accounts. It opened up customers who run their own network tools, and every integration makes Polarin harder to leave.</p>
        <ScreenWall names={['welcome', 'ref', 'access', 'uat', 'auth', 'alerts', 'prod', 'welcome', 'access']} />
        <CaseNav onPrev={onPrev} onNext={onNext} idx={idx} total={total} />
      </section>
    </div>
  );
}
