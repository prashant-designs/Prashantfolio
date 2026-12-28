import { lazy, Suspense, useRef } from 'react';
import CaseRoute from '../CaseRoute';
import '../story/story.css';
import '../story/devportal.css';
import { CaseNav } from '../story/StoryKit';
import { Requirements, WallScene } from './devportal/Gather';
import { Market, Stream } from './devportal/Market';
import { FlowScene } from './devportal/Flow';
import { DeckScene } from './devportal/Define';
import { Echo } from './devportal/Echo';
import { Channels } from './devportal/Channels';
import { Draft, EnvSwitch, ReleaseScene, ScreenTour, ScreenWall } from './devportal/Build';
import { CycleScene } from './devportal/Cycle';
import Prd from './devportal/Prd';
import Stitch from './devportal/Stitch';
import useSteps from './devportal/useSteps';

/* ---- Polarin Developer Portal ------------------------------------------
   The end-to-end story, in the order the work happened: the ask, the market
   and price, the product, the frontend, then the release with the dev team,
   UAT, production, demos and sales training. A Stitch closes each chapter:
   it says what was finished and why the next step followed.

   Black, white and grey like the other case studies. Colour appears only
   inside the graphics, to point at what is moving or what matters. The
   graphics are in ./devportal; the 3D ones load after the page.

   This page is public. Limits, prices and the welcome email are mentioned
   but never quoted, at Prashant's request. */

const NetworkWorld = lazy(() => import('./devportal/World').then((m) => ({ default: m.NetworkWorld })));

/* to: the chapter each row jumps to */
const LOG = [
  { did: 'Collected the requirement', made: 'Customers, our Swagger list, our own teams', to: 0 },
  { did: 'Studied the market', made: 'Our own domain, then outside it', to: 1 },
  { did: 'Set the pricing model', made: 'What’s free, and what’s paced', to: 1 },
  { did: 'Defined the product', made: 'Same way in, one key, nine modules', to: 2 },
  { did: 'Built the frontend', made: 'Every screen, designed and coded', to: 3 },
  { did: 'Built the rest with the dev team', made: 'Tested in UAT, then moved to production', to: 4 },
  { did: 'Demoed and trained', made: 'Customers, then the sales team', to: 4 },
];
const ROUTE = ['Requirement', 'Market and price', 'The product', 'The frontend', 'Release and demos', 'Where it stands'];

const WALL_BEATS = [
  { t: 'Network engineers watch one screen', p: 'Their own monitoring system, the NMS, 24/7. Everything they run is on it.' },
  { t: 'Everything, except us', p: 'Polarin lived in its own portal. To see a detail or make a change, they had to log in there.' },
  { t: 'Then a few asked for API access', p: 'Different jobs, same request: let us stay on our own screen.' },
  { t: 'That became the brief', p: 'Bring Polarin to the engineers’ screen. Everyone else in their company keeps the portal.' },
];
const FLOW_BEATS = [
  { t: 'Joining stays the same', p: 'Register, KYC, account live. All on Polarin, like every other customer. API access opens with the account.' },
  { t: 'The next step gets a choice', p: 'Order from the Polarin portal as before, or open the Developer Portal and connect your own system.' },
  { t: 'One key connects it', p: 'Customers create the key themselves and put it into the system they already use.' },
  { t: 'Then their system does the asking', p: 'It calls Polarin directly, day and night. Two ways in, one Polarin underneath.' },
];
const DECK_BEATS = [
  { t: 'What does the key open?', p: 'Every API call we have, 236 today. Back then everything was just stored in Swagger. Not grouped, not a product.' },
  { t: 'Nobody wants an endpoint', p: 'They want to change a bandwidth. It’s in there somewhere.' },
  { t: 'So I made nine modules', p: 'One for each job customers come to do. All of them can be used from their own system.' },
];
const SHOTS = [
  { src: '/dp/dp-welcome.jpg', at: ['52%', '78%'], zoom: 1.5, t: 'Know where to start', p: 'Three steps, in the order you’ll do them.', alt: 'The welcome page with three steps: get access, authenticate, call the APIs' },
  { src: '/dp/dp-access.jpg', at: ['30%', '45%'], zoom: 1.45, t: 'Get access without asking', p: 'From sign-up to a first call, step by step.', alt: 'The Getting Access page with numbered steps' },
  { src: '/dp/dp-auth.jpg', at: ['55%', '62%'], zoom: 1.45, t: 'One clear answer on login', p: 'Which token, when, and what to do when it expires.', alt: 'The authentication guide comparing two kinds of token' },
  { src: '/dp/dp-try.mp4', film: true, at: ['75%', '60%'], zoom: 1.35, t: 'Run it, don’t just read it', p: 'Fill it in, send it, read the real response. No code.', alt: 'Recording of a request being sent from the portal' },
  { src: '/dp/dp-alerts.jpg', at: ['58%', '40%'], zoom: 1.4, t: 'Hear about it before it breaks', p: 'Every change that needs action gets an alert that says what to do.', alt: 'The API alerts page with a critical alert and a deprecation notice' },
];
const RELEASE = [
  { t: 'Built with the dev team', p: 'I brought the requirements and the frontend. They built the layers underneath and wired it all together.' },
  { t: 'Tested in UAT', p: 'We checked it against the requirements, in the one place where nothing real could break.' },
  { t: 'Moved to production', p: 'The same portal, now talking to the real network.' },
  { t: 'Demoed to customers, taught to sales', p: 'I walked customers through it, then trained the sales team to do the same.' },
];

/* linked: a Stitch above it already leads in */
function Head({ n, title, linked, children }) {
  return (
    <header className={`dps-ch dpx-head w${linked ? ' linked' : ''}`}>
      {n ? <span className="dps-ch-n">{n}</span> : null}
      <h2>{title}</h2>
      <p>{children}</p>
    </header>
  );
}

export default function DeveloperPortalCaseStudy({ onPrev, onNext, idx, total }) {
  const secs = useRef([]);
  const page = useRef(null);
  useSteps(page);
  const at = (i) => (el) => { secs.current[i] = el; };
  const jump = (i) => secs.current[i]?.scrollIntoView({ block: 'start', behavior: 'auto' });

  return (
    <div className="dps dpx" ref={page}>
      <CaseRoute refs={secs} labels={ROUTE} />

      <header className="dpx-hero">
        <Suspense fallback={null}><NetworkWorld /></Suspense>
        <div className="w">
          <img className="cp-logo dps-logo" src="/polarin-logo.png" alt="Polarin, by Lightstorm" />
          <p className="dps-kicker">Developer Portal</p>
          <h1 className="dps-title">The API was plumbing. We made it a product.</h1>
          <p className="dps-intro">A few customers asked if their systems could talk to ours. I took it from that question to a live product: requirements, market, pricing and frontend, then UAT, launch, demos and sales training.</p>
        </div>
      </header>

      <div className="w dpx-index">
        <p className="dps-label">What I did, start to finish</p>
        <p className="keys">Step through it with <kbd>←</kbd> <kbd>→</kbd></p>
        <ol>
          {LOG.map((r) => <li key={r.did}><button type="button" onClick={() => jump(r.to)}><b>{r.did}</b><span>{r.made}</span></button></li>)}
        </ol>
      </div>

      <section ref={at(0)}>
        <Head n="01" title="Collecting the requirement">It started with a few customers and one question.</Head>
        <WallScene beats={WALL_BEATS} />
        <Head title="Three sources, one document">A request isn’t a requirement yet. I marked up everything we’d heard, and wrote the document everyone could build from.</Head>
        <div className="w"><Requirements /></div>
        <Stitch>Now I knew what customers needed. Before deciding how to offer it, I looked at how others already did.</Stitch>
      </section>

      <section ref={at(1)}>
        <Head n="02" title="Market and price" linked>First our own domain, then companies outside it that developers already use every day.</Head>
        <div className="w"><Market /></div>
        <Head title="Charge for the network, not for asking">That settled what to offer. Next was what to charge for. We earn from the service, so calling us is free. Only round-the-clock monitoring is paced.</Head>
        <div className="w"><Stream /></div>
        <Stitch>I had the need, the benchmark and the price. What I didn’t have yet was a product.</Stitch>
      </section>

      <section ref={at(2)}>
        <Head n="03" title="Defining the product" linked>Polarin already had a way in that worked. I kept it, and defined what comes after.</Head>
        <FlowScene beats={FLOW_BEATS} />
        <DeckScene beats={DECK_BEATS} />
        <Head title="Done by API, seen in the portal">The team in the portal never loses track. Whatever a system does shows up there straight away. Press something and watch the other side.</Head>
        <div className="w"><Echo /></div>
        <Head title="Every step has a channel">I also defined how we talk to the customer: what they hear at each step, and where they hear it.</Head>
        <div className="w"><Channels /></div>
        <Head title="The PRD, on one page">Behind all of this sat one requirements document. This is the short version.</Head>
        <div className="w"><Prd /></div>
        <Stitch>The flow, the modules and the messages were defined. Now they needed screens, so I built them.</Stitch>
      </section>

      <section ref={at(3)}>
        <Head n="04" title="Building the frontend" linked>Structure in Figma, frontend written with Claude Code, docs drafted with Claude and edited by hand. It never waited for an engineering slot.</Head>
        <div className="w"><Draft /></div>
        <ScreenTour shots={SHOTS} />
        <Head title="One switch, every address">Flip it. The badge, the addresses and every example change together, so a test can’t hit production by accident.</Head>
        <div className="w"><EnvSwitch /></div>
        <Stitch>The screens were ready, but a portal is only as real as the network behind it. That part I built with the dev team.</Stitch>
      </section>

      <section ref={at(4)}>
        <Head n="05" title="Releasing it, together" linked>Dev team, UAT, production, then the people who’d use it and sell it.</Head>
        <ReleaseScene beats={RELEASE} />
        <Head title="How it ships, start to finish">Every step hands something to the next one. The last step hands it back to the first.</Head>
        <CycleScene />
      </section>

      <section ref={at(5)} className="dpx-end w">
        <h2>From a customer’s question to a product we sell.</h2>
        <p>The engineers who asked can now keep Polarin on their own screen. It’s live and already upselling into existing accounts. It opened up customers who run their own network tools, and every integration makes Polarin harder to leave.</p>
        <ScreenWall names={['welcome', 'ref', 'access', 'uat', 'auth', 'alerts', 'prod', 'welcome', 'access']} />
        <CaseNav onPrev={onPrev} onNext={onNext} idx={idx} total={total} />
      </section>
    </div>
  );
}
