import { useRef } from 'react';
import CaseRoute from '../CaseRoute';
import '../story/story.css';
import '../story/devportal.css';
import { CaseNav } from '../story/StoryKit';
import {
  DecisionStack, DotScene, EnvSwitch, Hero, JourneyTrack, ProjectLog, ReleaseScene, RequestLab, Requirements, RouteMap,
  ScreenTour, ScreenWall, TollLanes, VersionOverlap, WallScene,
} from './DevPortalScenes';

/* ---- Polarin Developer Portal ------------------------------------------
   The end-to-end story, in the order the work happened: the ask, the
   product, market and price, the flows, the frontend, then the release with
   the dev team, UAT, production, demos and sales training. The API
   began as plumbing, so pipes and the traffic inside them carry the page;
   the pictures do most of the talking and the words stay short.

   This page is public. Limits, prices and the welcome email are mentioned
   but never quoted, at Prashant's request. */

/* to: the chapter each row jumps to */
const LOG = [
  { method: 'GET', path: '/asks', did: 'Gathered the requirement', made: 'Customers, the old API page, our own teams', to: 0 },
  { method: 'POST', path: '/product', did: 'Defined the product', made: 'Requirements, access, rules', to: 1 },
  { method: 'GET', path: '/market', did: 'Compared and priced it', made: 'Benchmark and pricing model', to: 2 },
  { method: 'PUT', path: '/flows', did: 'Mapped the flows', made: 'Onboarding, sandbox, two customer routes', to: 3 },
  { method: 'POST', path: '/portal', did: 'Built the frontend', made: 'Every screen, designed and coded', to: 4 },
  { method: 'PATCH', path: '/platform', did: 'Built with the dev team', made: 'Gateway, sandbox, integration', to: 5 },
  { method: 'PUT', path: '/live', did: 'Tested, then released', made: 'UAT first, production next', to: 5 },
  { method: 'POST', path: '/demo', did: 'Demoed and trained', made: 'Customers, then the sales team', to: 5 },
];

const ROUTE = ['Gathered', 'Defined', 'Compared and priced', 'Mapped the flows', 'Built the frontend', 'Released and demoed', 'Where it stands'];

const WALL_BEATS = [
  { t: 'Network teams live on one screen', p: 'Their own monitoring system, the NMS. Everything they run is on it.' },
  { t: 'Everything, except us', p: 'To check a Polarin circuit they had to leave it, log in somewhere else, or call support.' },
  { t: 'Then a few asked for API access', p: 'Three asks came up. Underneath, they were all the same one: let us stay on our screen.' },
  { t: 'That became the brief', p: 'Put Polarin where they already look.' },
];

const DOT_BEATS = [
  { t: 'We already had an API', p: '236 endpoints today, one dot each. Back then they sat on a bare Swagger page, with nothing to say where to begin.' },
  { t: 'Nobody wants an endpoint', p: 'They want to change a bandwidth. Good luck finding it.' },
  { t: 'So I sorted it by job', p: 'Nine things customers come to do. That order shaped the portal’s navigation.' },
];

const DECISIONS = [
  { art: 'twin', was: 'Every test call was live', t: 'Build a twin where nothing is real', p: 'Same fields, same errors, no wires behind it. Customers can break things all day.' },
  { art: 'key', was: 'A key meant a support ticket', t: 'Let customers run their own keys', p: 'One key per tool. Try the three things that matter.' },
  { art: 'doors', was: 'Two ways in could mean two truths', t: 'Keep one system behind both doors', p: 'Whatever a script does, the rest of the team sees it too. It’s the decision I’d defend hardest.' },
  { art: 'pages', was: 'Developers had to buy before they could read', t: 'Open the docs to everyone', p: 'Integration code gets written while the contract is still being signed.' },
];

const MARKET = [
  { n: 'Megaport', t: 'Our own industry. Open docs, and a staging copy of the network to test on.' },
  { n: 'Stripe', t: 'What developers now expect from any API. Open docs, and sandboxes.' },
  { n: 'Twilio', t: 'Open docs, and test credentials that never touch a real phone.' },
];

const SHOTS = [
  { src: '/dp/dp-welcome.jpg', at: ['52%', '78%'], zoom: 1.5, t: 'Know where to start', p: 'Three steps, in the order you’ll do them.', alt: 'The welcome page with three steps: get access, authenticate, call the APIs' },
  { src: '/dp/dp-access.jpg', at: ['30%', '45%'], zoom: 1.45, t: 'The onboarding flow, as a page', p: 'The same route I mapped, now something you can follow.', alt: 'The Getting Access page with numbered steps' },
  { src: '/dp/dp-auth.jpg', at: ['55%', '62%'], zoom: 1.45, t: 'The question support heard most', p: 'Which token, when, and what to do when it expires. Answered once.', alt: 'The authentication guide comparing two kinds of token' },
  { src: '/dp/dp-try.mp4', film: true, at: ['75%', '60%'], zoom: 1.35, t: 'Run it, don’t just read it', p: 'Fill it in, send it, read the real response. No code.', alt: 'Recording of a request being sent from the portal' },
  { src: '/dp/dp-alerts.jpg', at: ['58%', '40%'], zoom: 1.4, t: 'Hear about it before it breaks', p: 'Every change that needs action gets an alert that says what to do.', alt: 'The API alerts page with a critical alert and a deprecation notice' },
];

const RELEASE_BEATS = [
  { t: 'Built with the dev team', p: 'I brought the requirements and the frontend. They built the layers underneath and wired it all together.' },
  { t: 'Tested in UAT', p: 'We checked it against the requirements, in the one place where nothing real could break.' },
  { t: 'Moved to production', p: 'The same portal, now talking to the real network.' },
  { t: 'Demoed to customers, taught to sales', p: 'I walked customers through it, then trained the sales team to do the same.' },
];

const TOOLS = [
  { t: 'Figma', p: 'Structure and page anatomy' },
  { t: 'Claude Code', p: 'The whole frontend, built by me' },
  { t: 'Claude', p: 'Docs drafted, then edited by hand' },
  { t: 'Git', p: 'Handed to engineering to integrate' },
];

function Head({ title, children }) {
  return <div className="dpx-head w"><h2>{title}</h2><p>{children}</p></div>;
}

export default function DeveloperPortalCaseStudy({ onPrev, onNext, idx, total }) {
  const secs = useRef([]);
  const at = (i) => (el) => { secs.current[i] = el; };
  const jump = (i) => secs.current[i]?.scrollIntoView({ block: 'start', behavior: 'auto' });

  return (
    <div className="dps dpx">
      <CaseRoute refs={secs} labels={ROUTE} />

      <Hero>
        <p className="name">Polarin Developer Portal</p>
        <h1>The API was plumbing. We made it a product.</h1>
        <p className="intro">A few customers asked if their systems could talk to ours. I took it from that question to a live product: requirements, pricing, flows and frontend, then UAT, launch, demos and sales training.</p>
      </Hero>

      <div className="w dpx-index">
        <p>What I did, start to finish</p>
        <ProjectLog rows={LOG} onJump={jump} />
      </div>

      <section ref={at(0)}>
        <WallScene beats={WALL_BEATS} />
        <Head title="How I gathered it">A request isn’t a requirement yet. I pulled three sources together and wrote one document everyone could build from.</Head>
        <div className="w"><Requirements /></div>
      </section>

      <section ref={at(1)}>
        <DotScene beats={DOT_BEATS} />
        <Head title="Four gaps, four decisions">
          Each problem in the old API became a rule for the new one. These four shaped everything after.
        </Head>
        <DecisionStack items={DECISIONS} />
      </section>

      <section ref={at(2)}>
        <Head title="What good looks like">I looked at one direct competitor, and at two companies developers already love.</Head>
        <ul className="dpx-market w">
          {MARKET.map((m) => <li key={m.n}><b>{m.n}</b><p>{m.t}</p></li>)}
          <li className="us"><b>Polarin</b><p>Open docs, a sandbox that resets every night, and one history for people and scripts.</p></li>
        </ul>
        <Head title="No toll on our own road">
          We earn from the network, not from the request. So almost everything is free to call, and only round-the-clock monitoring is paced.
        </Head>
        <div className="w"><TollLanes /></div>
      </section>

      <section ref={at(3)}>
        <JourneyTrack title="From sign-up to a first call, with nobody to ask" />
        <div className="dpx-dark">
          <Head title="Send one yourself">On our API, a stray test could order a real circuit. This is how the sandbox stops that.</Head>
          <div className="w"><RequestLab /></div>
        </div>
        <Head title="Two customers, one route">Both do the hard part in the sandbox, so going live is the easy part.</Head>
        <div className="w"><RouteMap /></div>
      </section>

      <section ref={at(4)}>
        <Head title="Then I built it">I designed the portal and wrote its frontend, so it never waited for an engineering slot.</Head>
        <ol className="dpx-tools w">{TOOLS.map((t) => <li key={t.t}><b>{t.t}</b><p>{t.p}</p></li>)}</ol>
        <ScreenTour shots={SHOTS} />
        <Head title="One switch, every address">Flip it. The badge, the addresses and every example change together, so a test can’t hit production by accident.</Head>
        <div className="w"><EnvSwitch /></div>
      </section>

      <section ref={at(5)} className="dpx-gap">
        <ReleaseScene beats={RELEASE_BEATS} />
        <Head title="A silent change is an outage">
          Once customers automate against you, your release can be their incident. So old and new versions overlap, with long notice and a guide for moving across.
        </Head>
        <div className="w"><VersionOverlap /></div>
      </section>

      <section ref={at(6)} className="dpx-end">
        <div className="w">
          <h2>From a customer’s question to a product we sell.</h2>
          <p>It’s live and already upselling into existing accounts. It opened up customers who run their own network tools, and every integration makes Polarin harder to leave.</p>
        </div>
        <ScreenWall rows={[['welcome', 'uat', 'auth', 'alerts'], ['prod', 'access', 'welcome', 'auth']]} />
        <div className="w"><CaseNav onPrev={onPrev} onNext={onNext} idx={idx} total={total} /></div>
      </section>
    </div>
  );
}
