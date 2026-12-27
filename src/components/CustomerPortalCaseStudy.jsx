import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import LineIcon from './LineIcon';
import CaseRoute from '../CaseRoute';
import '../story/story.css';
import '../story/customerportal.css';
import { Split, Opening, Columns, Ledger, CaseNav, Chapter } from '../story/StoryKit';
import ScreenTour from '../story/ScreenTour';
import { ClosingGlobe, MapGap, ModulesToMenu, NinetyDays, OnePath, OpeningGlobe, Signals, Sorting } from './customerportal/scenes';

const Cord = lazy(() => import('./customerportal/Cord'));

/* ---- Polarin Customer Portal ---------------------------------------------
   Told as one continuous story, like the Developer Portal. The one part
   that stays a scroll scene is the opening problem: Ananya's 90-day order,
   then what happens when she opens Polarin instead (AlexJourney and
   TheBetScene below, unchanged). Everything after is the editorial layout.
   Same facts and screens as the earlier version. */

const prefersReducedMotion = typeof window !== 'undefined'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const CJ_STEPS = [
  { d: 0, i: 'megaphone', t: 'the need', x: 'Ananya needs to connect her new Mumbai datacenter to AWS ap-south-1.', w: '' },
  { d: 3, i: 'search', t: 'research vendors', x: 'Googling begins. Every pricing page says "Contact Sales."', w: 'no way to compare options, pricing or availability in one place' },
  { d: 10, i: 'phone', t: 'call vendor #1', x: 'Transferred 3 times. Finally a rep - who asks for a Letter of Authorization and a site survey.', w: '47-minute average hold time, no self-serve, no portal' },
  { d: 14, i: 'phone', t: 'call vendor #2', x: 'A backup quote from another carrier. Different process, different forms, different timelines.', w: 'every vendor has its own workflow - nothing is standardised' },
  { d: 16, i: 'form', t: 'fill out forms', x: 'PDF order forms over email. Circuit IDs, cross-connects, billing codes - typed by hand.', w: '~34% error rate in manual forms, one typo = weeks of delay' },
  { d: 21, i: 'money', t: 'negotiate pricing', x: 'A quote arrives. Ananya asks for a discount - forwarded to "the commercial team." Email chains.', w: 'pricing is opaque, no benchmarks, no market visibility' },
  { d: 66, i: 'wait', t: 'wait', x: 'Order placed. ETA? "4–6 weeks." Then… silence.', w: 'zero real-time visibility, status updates by email, if at all' },
  { d: 80, i: 'wrench', t: 'installation day', x: 'A technician arrives - but the form had a typo in the rack ID. The technician leaves.', w: 'a new ticket is raised, back in the queue' },
  { d: 90, i: 'repeat', t: 'start over', x: 'Three months in. The circuit still is not live. Ananya picks up the phone again.', w: 'the entire cycle repeats - for every single connection' },
];

function useScrollBeat(ref, beats) {
  const [beat, setBeat] = useState(prefersReducedMotion ? beats - 1 : 0);

  useEffect(() => {
    const panel = document.querySelector('.ovl-panel');
    const el = ref.current;
    if (!panel || !el) return undefined;
    let raf = null;

    const update = () => {
      const stage = el.firstElementChild;
      if (!stage) return;
      const top = el.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop;
      const span = el.offsetHeight - stage.offsetHeight;
      if (span <= 0) return;
      const p = Math.min(1, Math.max(0, (panel.scrollTop - top) / span));
      setBeat(Math.min(beats - 1, Math.floor(p * beats)));
    };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = null; update(); });
    };
    panel.addEventListener('scroll', onScroll);
    update();
    return () => panel.removeEventListener('scroll', onScroll);
  }, [ref, beats]);

  const jump = (b) => {
    const panel = document.querySelector('.ovl-panel');
    const el = ref.current;
    if (!panel || !el) return;
    const stage = el.firstElementChild;
    const top = el.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop;
    const span = el.offsetHeight - stage.offsetHeight;
    panel.scrollTo({ top: top + ((b + 0.5) / beats) * span, behavior: 'smooth' });
  };

  return [beat, jump];
}

/* the top route line - the same "where am I" mechanism the site's own nav
   uses on every page (App.jsx's #routeLine: a gradient fill, a caret with a
   running head, ruler-mark ticks), reused here rather than the standalone
   right-corner list this replaced, so the one case study long enough to
   need an index (11 sections, several of them their own pinned scroll-
   scenes) still looks like part of the same site instead of a bespoke
   widget. the
   site's version drives off window.scrollY and document.documentElement;
   this one can't reuse it directly because the case study scrolls inside
   .ovl-panel, its own scroll container, not the window - so it's the same
   math (fill % from scrollTop/scrollable range, tick left% from each
   section's real offset within that range), rerun against the panel.

   position is measured off .ovl-panel's own rect rather than expressed in
   CSS, because .ovl-panel is centred with a max-width (1320px) - past that
   width a CSS clamp() keyed to the viewport edge drifts away from the
   panel's real edge, exactly where every desktop viewport this site is
   actually tested at (1512px and up) sits. re-measured on resize. the bar
   sits flush at the panel's own top edge, sharing .ovl-close's row rather
   than dropping below it - its width stops short of the close button's own
   left edge (read live off the button's rect, since the button's own
   right-inset is a clamp() that moves with viewport width) instead.

   "active" is a scrollspy read - the LAST section whose heading has scrolled
   up past a fixed line near the panel's top - PLUS an explicit pin set by
   jump() itself. the plain scrollspy rule alone can't tell "Learnings" and
   "Still building" (the last two stops) apart: both sit close enough to the
   very end of the document that clicking either one clamps the panel to the
   exact same maximum scrollTop (there's only .ovl-nav after "Still
   building", and only "Still building" after "Learnings" - neither leaves
   enough room below to drag its own heading up to the line). two different
   clicks producing an IDENTICAL final scroll position means no amount of
   reading that position can recover which one was actually clicked - the
   geometry alone has already lost the information by the time update() runs.
   so jump() records which index it sent the panel to and the scrollTop that
   landed at; update() defers to that pin as long as the panel is still
   sitting at the position the jump left it at, and only falls back to
   reading heading positions once the user's own scrolling has actually moved
   it somewhere else. an area-based read (compare intersectionRatio, take the
   largest) was tried instead and reverted for a different reason: a short
   section (e.g. "Design system", just a stats card) can lose the area
   contest to a taller neighbour the instant it's scrolled to the top, even
   though it's unambiguously the one just navigated to - comparing heading
   position rather than area avoids that, since a short section wins outright
   the moment its own heading crosses the line regardless of how little of
   the panel it fills.

   tick left% is a separate measurement from the active-line check above,
   despite both reading section positions - active-detection only needs
   ordering (which section's heading has passed a fixed line), but a tick's
   left% needs each section's actual offset as a fraction of the whole
   scrollable range, the same thing the site's own placeTicks() computes
   against document height. it only needs recomputing on resize (layout),
   not on every scroll tick like progress/active do. */

const HOOK_BEATS = 4;

function AlexJourney() {
  const ref = useRef(null);
  const [beat, jump] = useScrollBeat(ref, CJ_STEPS.length + HOOK_BEATS);
  const stepIdx = beat - HOOK_BEATS; // < 0 = hook screen, hook beat = beat itself
  const [displayDay, setDisplayDay] = useState(0);
  const prevDay = useRef(0);
  const [flashKey, setFlashKey] = useState(0);

  useEffect(() => {
    if (stepIdx < 0) { setDisplayDay(0); prevDay.current = 0; return undefined; }
    const target = CJ_STEPS[stepIdx].d;
    const from = prevDay.current;
    const t0 = performance.now();
    const dur = 550;
    let raf;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - (1 - p) ** 3;
      setDisplayDay(Math.round(from + (target - from) * eased));
      if (p < 1) raf = requestAnimationFrame(step);
      else prevDay.current = target;
    };
    raf = requestAnimationFrame(step);
    setFlashKey((k) => k + 1);
    return () => cancelAnimationFrame(raf);
  }, [stepIdx]);

  const heat = stepIdx >= 7 ? '2' : stepIdx >= 4 ? '1' : '0';
  const current = stepIdx >= 0 ? CJ_STEPS[stepIdx] : null;

  if (prefersReducedMotion) {
    return (
      <div className="cj-timeline">
        {CJ_STEPS.map((s) => (
          <div className="cj" key={s.t}>
            <div className="cj-top"><div className="cj-day">day <b>{s.d}</b></div></div>
            <div className="cj-body">
              <span className="cj-ico"><LineIcon name={s.i} /></span>
              <div>
                <b className="cj-t">{s.t}</b>
                <p className="cj-x">{s.x}</p>
                {s.w ? <p className="cj-w">{s.w}</p> : null}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="cjx" ref={ref} style={{ '--beats': CJ_STEPS.length + HOOK_BEATS }}>
      <div className="cjx-stage" data-heat={heat}>
        {!current ? (
          <div className="cjx-hook" key={beat}>
            {beat === 0 && (
              <p className="cjx-flash">Now, let&apos;s go back to 2022…</p>
            )}
            {beat === 1 && (
              <>
                <svg className="cjx-hook-ico" viewBox="0 0 96 96" aria-hidden="true">
                  <defs>
                    <radialGradient id="cpLensGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#1D1D1F" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#1D1D1F" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="cpLensStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#1D1D1F" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#1D1D1F" stopOpacity="0.4" />
                    </linearGradient>
                  </defs>
                  {/* red, not --mute like the rest of the hook's icons - this
                      is the one beat naming the problem itself, and the lens
                      glowing the same colour as the word makes that the
                      icon's whole point instead of a generic magnifier. */}
                  <circle cx="40" cy="40" r="32" fill="url(#cpLensGlow)" />
                  <circle cx="40" cy="40" r="25" fill="none" stroke="url(#cpLensStroke)" strokeWidth="3" />
                  <circle cx="40" cy="40" r="17" fill="none" stroke="url(#cpLensStroke)" strokeWidth="1" opacity="0.45" />
                  <circle cx="40" cy="40" r="7" fill="#1D1D1F" opacity="0.9" />
                  <line x1="59" y1="59" x2="82" y2="82" stroke="url(#cpLensStroke)" strokeWidth="3.6" strokeLinecap="round" />
                </svg>
                <p className="cjx-q">A persona will walk us<br />through <em className="cp-problem">the problem</em>.</p>
              </>
            )}
            {beat === 2 && (
              <>
                <img className="ana-portrait" src="/Ananya.png" alt="Ananya" />
                <p className="cjx-name">Ananya</p>
                <p className="cjx-q">VP of Infrastructure<br />at a Mumbai fintech.</p>
              </>
            )}
            {beat === 3 && (
              <p className="cjx-q">Needs <em>one</em> connection:<br />datacenter → AWS ap-south-1.</p>
            )}
            <span className="cjx-cue">scroll to watch the days pile up →</span>
          </div>
        ) : (
          <div className="cjx-step flash" key={flashKey}>
            <div className="cj-top">
              <div className="cj-day">day <b>{displayDay}</b></div>
              <div className="cj-dots">
                {CJ_STEPS.map((s, i) => (
                  <i key={s.t} className={i <= stepIdx ? 'on' : ''} onClick={() => jump(i + HOOK_BEATS)} />
                ))}
              </div>
            </div>
            <div className="cj-body">
              <span className="cj-ico"><LineIcon name={current.i} /></span>
              <div>
                <b className="cj-t">{current.t}</b>
                <p className="cj-x">{current.x}</p>
                {current.w ? <p className="cj-w">{current.w}</p> : null}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TheBetScene() {
  const ref = useRef(null);
  const [beat] = useScrollBeat(ref, 7);
  const on = (b) => `obeat ${beat >= b ? 'on' : ''}`;

  return (
    <div className="oscn bet-oscn" ref={ref} style={{ '--beats': 7 }}>
      <div className="oscn-stage bet-stage" key={beat < 2 ? beat : beat === 7 ? 'map' : 'combo'}>
        {beat === 0 && (
          <>
            <div className="cj-result obeat on">
              <span><b>~90</b> days to provision</span>
              <span><b>5+</b> vendors contacted</span>
              <span><b>34%</b> form error rate</span>
              <span><b>0</b> visibility into status</span>
            </div>
            <p className="dv-p dim obeat on">this was the standard. for decades.</p>
          </>
        )}

        {beat === 1 && (
          <>
            <div className="inv-step-tag obeat on"><i></i>Solution</div>
            <h3 className="plain obeat on">What happens instead</h3>
            <p className="dv-p obeat on">A Network-as-a-Service platform, pre-connected everywhere Ananya needs. Keep scrolling:</p>
          </>
        )}

        {/* Ananya opens Polarin → the swaps: builds up as one combined scene,
            each piece staying visible as the next fades in - not a replace. */}
        {beat >= 2 && (beat < 7 || prefersReducedMotion) && (
          <>
            <p className={`bet-l1 ${on(2)}`}>Ananya doesn&apos;t call anyone.</p>
            <p className={`bet-l2 ${on(3)}`}>She opens <em>Polarin.</em></p>
            <div className={`dv-pipe bet-pipe ${on(4)}`}>
              <span className="dvp"><b>discover</b></span><em>→</em>
              <span className="dvp"><b>compare</b></span><em>→</em>
              <span className="dvp"><b>order</b></span><em>→</em>
              <span className="dvp"><b>provision</b></span><em>→</em>
              <span className="dvp last"><b>manage</b><i>live</i></span>
            </div>
            <p className={`bet-90 ${on(5)}`}><s className="from">~90 days</s><span className="arr">→</span><b className="to">10 minutes.</b></p>
            <div className={`bet-swaps ${on(6)}`}>
              <span><s>5+ vendor calls</s><b>1 platform</b></span>
              <span><s>PDF order forms</s><b>self-serve</b></span>
              <span><s>zero visibility</s><b>real-time tracking</b></span>
            </div>
          </>
        )}

      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   the editorial story
   --------------------------------------------------------------------------- */

const AUDIT = [
  { n: 'Megaport', a: 'Strong', b: 'Complex', v: 'Not in India' },
  { n: 'Console Connect', a: 'Partial', b: 'Developers only', v: 'Not in India' },
  { n: 'PacketFabric', a: 'API-first', b: 'Developers only', v: 'Not in India' },
  { n: 'Equinix Fabric', a: 'Partial', b: 'Moderate', v: 'Limited' },
];

const GAPS = [
  { q: 'Network monitoring', a: 'No live visibility', d: 'Per-circuit health: availability, loss, jitter, latency.' },
  { q: 'Plan flexibility', a: 'Locked to what you ordered', d: 'Upgrade or downgrade without a ticket.' },
  { q: 'Payment terms', a: 'One rigid model', d: 'Flexible terms at checkout.' },
  { q: 'Multi-location billing', a: 'No GST input-credit rollup', d: 'Billing that rolls up the way Indian tax filing needs.' },
  { q: 'API sandbox', a: 'Nothing to test first', d: 'A live sandbox: try before you buy.' },
  { q: 'Assisted ordering', a: 'Reps had no tool', d: 'Sales places and manages orders for a customer.' },
];

const INPUTS = [
  { t: '4 months', p: 'Embedded with the network architects.' },
  { t: 'Interviews', p: 'Sales and ops: what gets asked, what gets stuck.' },
  { t: 'Public record', p: 'Filings, pricing pages, NaaS docs. Everything.' },
];

const CATALOGUE = [
  { group: 'Cloud Connect', items: ['Cloud-to-Cloud', 'DC to Cloud'] },
  { group: 'Global DCI', items: ['DCI Wave', 'DCI Layer 2'] },
  { group: 'Internet', items: ['Internet Exchange'] },
  { group: 'Core Products', items: ['Port', 'Virtual Router'] },
];

const MODULES = [
  { q: 'KYC / org verification', a: '2–3 weeks · first release', d: 'No KYC, no contract. It gates every order.' },
  { q: 'User management', a: '3–4 weeks · first release', d: 'A team shares an account without sharing a password.' },
  { q: 'Order journey', a: '7–8 weeks · first release', d: 'The product itself: 90 days down to 10 minutes.' },
  { q: 'Service details', a: '4 weeks · first release', d: 'Answers “is it up?” without a support call.' },
  { q: 'Activity logs', a: '2 weeks · first release', d: 'The audit trail procurement asks for.' },
  { q: 'Billing & invoicing', a: '10 weeks · later', d: 'GST input credit, or finance won’t sign.' },
  { q: 'Health monitoring', a: '12 weeks · later', d: 'Evidence for the customer’s own SLA review.' },
];

const ORDER_QUESTIONS = ['Are you even in my DC?', 'Can I get this bandwidth?', 'For how long?', 'What does it cost?', 'Where does it get billed?', 'How do I want to pay?'];

const TEAMS = [
  { who: 'Network engineering', q: 'Can the platform actually provision this?', got: ['A-end and Z-end, exactly', 'MACSec, tagging, rate limit', 'What the router config needs'] },
  { who: 'Delivery', q: 'Can we actually deliver what was ordered?', got: ['Which DC, which rack', 'Realistic lead times to promise', 'Who signs off at each end'] },
  { who: 'Sales', q: 'Is this organisation allowed to order?', got: ['KYC on the organisation', 'The legal entity being billed', 'Credit terms before checkout'] },
];

const ORDER_PATH = ['Data centres', 'Configure', 'Add-ons', 'Checkout', 'Live'];

/* screens from the Figma file. Marker boxes are percentages of the image. */
const HOME_ANATOMY = [
    { box: { left: 66.1, top: 11.5, width: 33.0, height: 72.7 }, t: 'Search the way people describe places', p: 'Data centre, city, state, country or provider. Nobody has to know a site code to find out whether we’re there.' },
    { box: { left: 3.5, top: 30.3, width: 22.2, height: 30.6 }, t: 'Three steps to a first service', p: 'Pick a data centre, choose a service, go live. Close the card once you know the way.' },
    { box: { left: 4.6, top: 63.1, width: 21.2, height: 12.9 }, t: 'One main action', p: 'Adding a service is the strongest thing on the page, whatever else is on it.' },
    { box: { left: 4.6, top: 75.4, width: 21.2, height: 12.9 }, t: 'Bring the team', p: 'Networks are bought and run by several people, so inviting them sits beside ordering, not deep in settings.' },
    { box: { left: 54.9, top: 89.6, width: 15.4, height: 8.2 }, t: 'The map is a way in', p: 'Every marker is a Polarin location. The numbers group nearby sites, so coverage reads at a glance.' },
];

/* every module, and what brings somebody to it. Names come from the Nav frames
   on the Changes page in Figma. beat is how quickly its dot blinks in the
   scene, in seconds: an illustration of often and seldom, not a measurement */
const PORTAL_MODULES = [
  { t: 'Dashboard', why: 'Is everything up?', beat: 0.8, top: true },
  { t: 'Our Products', why: 'What can I connect next?', beat: 1.5, top: true },
  { t: 'Vista (Service Insights)', why: 'How is it performing?', beat: 1, top: true },
  { t: 'Alerts & Reports', why: 'What needs me now?', beat: 0.9, top: true },
  { t: 'Help', why: 'I’m stuck.', beat: 1.8, top: true },
  { t: 'Organisation Details', why: 'Set up once', beat: 9, group: 'Organisation' },
  { t: 'User Management', why: 'When the team changes', beat: 6, group: 'Organisation' },
  { t: 'Activity Logs', why: 'When someone asks who did what', beat: 6, group: 'Organisation' },
  { t: 'Billing Profile', why: 'Set up once', beat: 9, group: 'Billing' },
  { t: 'Invoices', why: 'When a bill is due', beat: 5, group: 'Billing' },
  { t: 'Profile', why: 'Hardly ever', beat: 9, group: 'Personal' },
  { t: 'Developer Portal', why: 'When systems get connected', beat: 7, group: 'Integration' },
];

const CATALOGUE_STEPS = [
  {
    t: 'Our Products opens the whole catalogue',
    p: 'One entry in the top bar, and every product is a click away.',
    src: '/cp/cp-services-menu.webp',
    alt: 'The products menu open full screen, with products grouped by use case and a short list of groups on the left',
    items: [
      { box: { left: 26, top: 16, width: 71.5, height: 62 }, t: 'Chosen by use case', p: 'Cloud to cloud, data centre to cloud. Each card says what it connects before it says what it is.' },
      { box: { left: 1.5, top: 37.5, width: 17, height: 24 }, t: 'Jump to a group', p: 'The same groups sit on the left, for people who already know which one they came for.' },
      { box: { left: 1.5, top: 14, width: 11, height: 7 }, t: 'Easy to leave', p: 'The menu takes the full screen, so the way back is always in the same corner.' },
    ],
  },
];

const NAV_STEPS = [
  {
    t: 'Alerts & Reports moved up',
    p: 'It used to sit inside Settings. People running a live network need it often, so it earned a place in the top bar.',
    src: '/cp/cp-alerts.webp',
    alt: 'Alerts & Reports selected in the top bar, with a short side menu for alerts and reports beside the alert rules',
    items: [
      { box: { left: 53.8, top: 1.5, width: 11.4, height: 6.8 }, t: 'One click, from any page', p: 'When something is wrong, nobody should have to go looking through Settings.' },
      { box: { left: 1, top: 10, width: 12.5, height: 31.5 }, t: 'A menu of its own', p: 'Alert rules first, then reports by service: ports, virtual connections and DCI Wave.' },
    ],
  },
  {
    t: 'Invoices moved into Settings',
    p: 'Paying a bill isn’t everyday work. Invoices left the top bar, and now sit next to the billing profile they belong to.',
    src: '/cp/cp-settings.webp',
    alt: 'Settings open on Invoices, with a side menu grouped into Organisation, Billing, Personal and Integration. Invoice details are blanked out',
    items: [
      { box: { left: 1, top: 32.5, width: 12.5, height: 14 }, t: 'Billing, in one group', p: 'Who gets billed and what they were billed, side by side.' },
      { box: { left: 1, top: 10, width: 12.5, height: 57.5 }, t: 'Set up once, checked now and then', p: 'The organisation, its people, its bills and its developer access, in four short groups.' },
      { box: { left: 24, top: 1.5, width: 52.5, height: 6.8 }, t: 'The top bar stays put', p: 'Being deep in Settings doesn’t move anything else. The way back to daily work is always in view.' },
    ],
  },
];

const CLOUD_STEPS = [
  {
    step: 'Clouds',
    t: 'Say which two clouds',
    p: 'Two clouds, and where each one is picked up. The router and the connections come later.',
    src: '/cp/cp-clouds.webp',
    alt: 'The cloud selection step with Google Cloud chosen at both ends, an interconnect location and a pairing key',
    items: [
      { box: { left: 31.5, top: 10.4, width: 43.2, height: 16.1 }, t: 'Choose by logo', p: 'Google Cloud, AWS, Azure or Oracle: the names buyers already use.' },
      { box: { left: 31.5, top: 25.6, width: 66.9, height: 22.3 }, t: 'Only what that cloud needs', p: 'Choose Google and its location and pairing key open right below. Another cloud asks for its own details.' },
      { box: { left: 31.5, top: 49.8, width: 66.9, height: 37.5 }, t: 'The far end works the same way', p: 'A-End and Z-End are the same question asked twice, so the second takes no learning.' },
      { box: { left: 1.6, top: 36.1, width: 26.4, height: 21.3 }, t: 'The order draws itself', p: 'Each choice lands in the diagram, so a mistake looks wrong before it’s ordered.' },
    ],
  },
  {
    step: 'Router',
    t: 'Something has to sit in the middle',
    p: 'On Polarin, two clouds meet at a virtual router. The step explains that by drawing it between them.',
    src: '/cp/cp-router.webp',
    alt: 'The virtual router step with a searchable list of live routers',
    items: [
      { box: { left: 31.6, top: 18.1, width: 66.8, height: 12.2 }, t: 'Use what you already run', p: 'A router you own is one click. Name, state and data centre are enough to recognise it.' },
      { box: { left: 32.8, top: 30.8, width: 64.5, height: 8.3 }, t: 'Search by name', p: 'The list can get long, so search comes before scrolling.' },
      { box: { left: 83.4, top: 13.0, width: 15.2, height: 5.1 }, t: 'Or make one here', p: 'Creating a router doesn’t mean leaving the order and starting again.' },
      { box: { left: 2.8, top: 37.0, width: 24.0, height: 35.4 }, t: 'The missing piece, filled in', p: 'The router drops between the clouds and the line connects.' },
    ],
  },
  {
    step: 'Configure',
    t: 'Speed, term and payment together',
    p: 'They change each other’s price, so they share one screen.',
    src: '/cp/cp-configure.webp',
    alt: 'The configure step with rate limit, subscription term, payment options and price summary',
    items: [
      { box: { left: 33.5, top: 26.0, width: 63.1, height: 15.7 }, t: 'The limit is stated up front', p: 'What’s available on this route is shown before you choose, not as an error after.' },
      { box: { left: 33.5, top: 44.8, width: 60.5, height: 24.4 }, t: 'Every term, side by side', p: 'From pay as you go to 60 months, with the rate and the saving on each option.' },
      { box: { left: 33.5, top: 70.4, width: 52.3, height: 14.9 }, t: 'How you pay is a choice too', p: 'Paying more upfront saves more. The form shows the trade and leaves the decision to finance.' },
      { box: { left: 1.5, top: 48.7, width: 26.8, height: 29.0 }, t: 'The total keeps up', p: 'The summary splits what’s due with the first invoice from what repeats monthly.' },
    ],
  },
  {
    step: 'Add-ons',
    t: 'One extra, explained',
    p: 'VISTA is Polarin’s network monitoring. It’s offered once, here, with a free option.',
    src: '/cp/cp-addons.webp',
    alt: 'The add-ons step offering VISTA Basic and Premium',
    items: [
      { box: { left: 33.5, top: 22.5, width: 28.1, height: 11.8 }, t: 'Free is a real option', p: 'Basic sits beside Premium at the same size, and it costs nothing.' },
      { box: { left: 33.5, top: 33.5, width: 59.9, height: 5.5 }, t: 'What you get, in four phrases', p: 'Short enough to read, and it folds away for people who already know.' },
      { box: { left: 1.5, top: 58.4, width: 26.8, height: 34.3 }, t: 'Price stays in view', p: 'The summary is in the same place on every step after the connection is set.' },
    ],
  },
  {
    step: 'Checkout',
    t: 'Built for the person who pays',
    p: 'The engineer picked the connection. This last screen is for finance.',
    src: '/cp/cp-checkout.webp',
    alt: 'The checkout step with billing type, cycle, purchase order and an order summary',
    items: [
      { box: { left: 31.6, top: 7.7, width: 31.1, height: 24.5 }, t: 'Billing in plain words', p: 'Arrear is “pay after usage”. Advance is “pay before usage”. The accounting term and its meaning sit together.' },
      { box: { left: 31.6, top: 32.9, width: 66.4, height: 7.7 }, t: 'Purchase order, only if you need one', p: 'It’s off by default, and the page says whether your organisation requires it.' },
      { box: { left: 33.5, top: 49.0, width: 31.1, height: 30.3 }, t: 'Everything in the order, listed', p: 'A multi-cloud order is really a router and two connections. Here they appear as separate lines.' },
      { box: { left: 65.4, top: 49.0, width: 31.1, height: 37.4 }, t: 'A billing profile for each line', p: 'Different parts can be billed to different offices. That’s the GST gap from the research, closed.' },
    ],
  },
];

const LONG_TERM_ANATOMY = [
    { box: { left: 2.5, top: 11.3, width: 95.2, height: 11.3 }, t: 'Start from what you have', p: 'The current term stays at the top, so the change is always read against it.' },
    { box: { left: 2.5, top: 22.8, width: 95.2, height: 20.0 }, t: 'New dates, before you agree', p: 'Pick a term and the new start and end dates appear underneath.' },
    { box: { left: 2.5, top: 42.9, width: 95.2, height: 16.0 }, t: 'The same payment choice as ordering', p: 'No upfront, partial or all, with the saving marked on the option. Nothing new to learn.' },
    { box: { left: 2.5, top: 58.9, width: 95.2, height: 14.0 }, t: 'Add-ons come along', p: 'Active extras renew on the same term, and the panel says so.' },
    { box: { left: 2.5, top: 74.7, width: 95.2, height: 16.6 }, t: 'The price, then the button', p: 'What it costs and what it saves sit right above the action.' },
];

const LONG_TERM_STEPS = [
  {
    t: 'A pay-as-you-go service',
    p: 'Live and working, with no commitment yet.',
    src: '/cp/cp-service.webp',
    alt: 'A live pay-as-you-go service with a Switch to Long Term button',
    items: [{ box: { left: 53.9, top: 14.5, width: 15.7, height: 5.6 }, t: 'The offer sits on the service', p: 'Pay as you go shows a “Better savings” label on the button, next to Raise a Ticket. It’s there when you want it.' }],
  },
  { panel: true, t: 'Switch to Long Term', p: 'The service stays in view behind the panel.', src: '/cp/cp-longterm.webp', alt: 'The Switch to Long Term panel with current subscription, new term, payment options, add-ons and price', items: LONG_TERM_ANATOMY },
];

const TESTED = ['Lead with “connect two places”, not network terminology.', 'Show availability, location and speed at the decision point.', 'Keep price and commitment visible through the whole flow.', 'Explain exceptions inside the product, not through support.', 'Make every state actionable: what happened, what’s next, who owns it.'];

const RUN_QUESTIONS = ['Is it up right now?', 'Was it up all week?', 'Can I prove that to my boss?', 'What am I locked into?', 'What will I be billed?', 'Can I get more bandwidth today?'];

const SERVICES_ANATOMY = [
    { box: { left: 13.1, top: 8.5, width: 28.3, height: 17.0 }, t: 'Every service, and which ones need you', p: 'Connections are counted by state before they’re listed. The filter leads because “which one is broken” is the first question.' },
    { box: { left: 41.7, top: 8.3, width: 37.0, height: 12.8 }, t: 'Identity, status, and the ways out', p: 'Name, service ID and live state stay pinned. Raising a ticket or changing the term sits beside them, not behind a menu.' },
    { box: { left: 41.7, top: 21.0, width: 37.5, height: 6.1 }, t: 'Four questions, four tabs', p: 'Is it up, was it healthy, what am I committed to, what will I pay.' },
    { box: { left: 41.7, top: 27.2, width: 56.4, height: 18.3 }, t: 'Capacity, and the way to more of it', p: 'The effective rate limit is the number customers ring up about, so it leads the tab, with Upgrade next to it.' },
    { box: { left: 41.7, top: 45.6, width: 56.4, height: 15.5 }, t: 'Health, with a timestamp', p: 'Flaps, latency and availability for the last 24 hours. Without a time beside it, a health figure isn’t evidence of anything.' },
    { box: { left: 41.7, top: 61.1, width: 56.6, height: 12.8 }, t: 'Both ends, always', p: 'A connection is two places. The port at either end opens from here, without leaving the service.' },
];

const SHOTS = [
  { src: 'https://framerusercontent.com/images/iNQgdhiTrGehsbW3uNIK6gccao.gif', t: '3D globe', p: 'Global connections, regions and performance alerts at a glance.' },
  { src: 'https://framerusercontent.com/images/N28toXGNVp0F6zjQVyvnzOtfPp4.gif', t: '2D map', p: 'Service locations, active connections and alerts, flat.' },
  { src: 'https://framerusercontent.com/images/fI6NHQWcKIbiG4ZvJjYJfmjLPYY.gif', t: 'Order flow', p: 'Pick both endpoints and check committed availability before committing.' },
  { src: 'https://framerusercontent.com/images/qOOUZKo67cDJ1Gv7BzoImGUWtkU.gif', t: 'All services', p: 'The full portfolio, with use cases, to choose the right service.' },
];

const RUN_ANSWERS = [
  { tag: 'Performance', t: 'Proof, not reassurance.', p: 'Traffic in and out over whatever window the question needs. An IT manager asked about last Tuesday answers with a chart, not with what support said.' },
  { tag: 'Subscription', t: 'What was agreed, still visible.', p: 'Term, dates, billing profile and add-ons: the ordering decisions, now as live state.' },
  { tag: 'Invoices & payments', t: 'The bill, before the bill.', p: 'Base and add-ons split, and the date the next invoice generates. Nothing arrives as a surprise.' },
];

const IMPACT = [
  { b: '95%', k: 'Faster onboarding', s: '5–7 days to 15 minutes' },
  { b: '3×', k: 'Self-serve', s: 'Non-technical users order and manage on their own' },
  { b: '40%', k: 'Less handoff time', s: 'Design to development, cut by the system' },
  { b: '9.1', k: 'CSAT, up from 6.2', s: 'How enterprise customers rate the experience' },
];

const LEARNED = [
  { t: 'Simplicity is a decision', p: 'Complexity doesn’t simplify itself. Someone does that work, and it’s invisible to the person who benefits.' },
  { t: 'Visibility is a feature', p: 'When enterprises can watch their network work in real time, they relax.' },
  { t: 'Systems are the product', p: 'Screens age; the system built in month one is what made four years of solo delivery possible.' },
];

const ROUTE = ['The problem', 'Research', 'Modules', 'Catalogue', 'Order flow', 'Detail page', 'Dashboard', 'The system', 'Impact'];


const CHAPTERS = [
  { t: 'The problem', l: 'Ordering one connection used to take about 90 days.' },
  { t: 'Research', l: 'No template to copy, so the understanding had to be built first.' },
  { t: 'The modules', l: 'Everything the portal has to do, before deciding where any of it goes.' },
  { t: 'The catalogue', l: 'Somebody opens Our Products. What they see is organised around what they want to connect.' },
  { t: 'The order flow', l: 'Six questions in, one guided path out.' },
  { t: 'The detail page', l: 'Once a connection is live, the questions change.' },
  { t: 'The dashboard', l: 'Every module, order and live service comes back to one screen.' },
  { t: 'The system', l: 'Built in month one, reused for every product since.' },
  { t: 'Impact', l: 'What moved, and what I took from it.' },
];

/* the live design-system showcase (public/design-system), animated as it
   always was. It reports its height so the frame never scrolls inside. */
function DesignSystemLive() {
  const [h, setH] = useState(1800);
  useEffect(() => {
    const onMsg = (e) => {
      if (e.data && e.data.type === 'ds-resize' && typeof e.data.height === 'number') setH(Math.max(1200, e.data.height));
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);
  return (
    <div className="dps-ds">
      <iframe
        title="Polarin design system"
        src="/design-system/index.html"
        style={{ width: '100%', height: `${h}px`, border: 'none', display: 'block', background: 'transparent' }}
        sandbox="allow-scripts allow-same-origin allow-forms"
      />
    </div>
  );
}

export default function CustomerPortalCaseStudy({ onPrev, onNext, idx, total }) {
  const secs = useRef([]);
  const at = (i) => (el) => { secs.current[i] = el; };

  return (
    <div className="cp-wrap"><div className="dps cp-story">
      <CaseRoute refs={secs} labels={ROUTE} />

      <Opening
        logo={false}
        name="Customer Portal"
        intro="Polarin was a name on a whiteboard in 2022. I was Lightstorm’s first designer, with no telecom background and no template to copy. Four years later it’s live, trusted, and I’ve gone from designing it to running it."
        title="Ordering connectivity, without picking up the phone."
        chips={['Research', 'Information architecture', 'Interaction design', 'Design system']}
        facts={[['My role', 'First designer, now Product Manager'], ['Team', '1 designer, 3 PMs, 12 devs'], ['Devices', 'Desktop and mobile']]}
      />

      <OpeningGlobe />

      {/* ---------- the problem: the one scroll scene ---------- */}
      <Chapter innerRef={at(0)} n="01" title={CHAPTERS[0].t} lede={CHAPTERS[0].l} className="dps-scenes">
        <div className="cp-legacy cpx-call">
          <Suspense fallback={null}><Cord /></Suspense>
          <AlexJourney />
          <TheBetScene />
        </div>
      </Chapter>

      {/* ---------- research ---------- */}
      <Chapter innerRef={at(1)} n="02" title={CHAPTERS[1].t} lede={CHAPTERS[1].l}>
        <Split title="No template to copy" tag="The gap" tone="problem">
          <p>The brief: make ordering connectivity self-serve, where nobody had. None of the global platforms ran end to end in India, so the understanding had to come from somewhere else.</p>
        </Split>
        <MapGap />
        <Columns items={INPUTS} />
        <p className="dps-pull">The first thing I made wasn’t a screen. It was the document.</p>

        <Split title="Four global platforms, feature by feature">
          <p>Every gap became a requirement. The person approving ₹50L couldn’t order without help.</p>
        </Split>
        <div className="dps-table" role="table">
          <div className="dps-tr dps-th" role="row"><span>Platform</span><span>Self-serve</span><span>Onboarding</span><span>India</span></div>
          {AUDIT.map((o) => (
            <div className="dps-tr" role="row" key={o.n}><span>{o.n}</span><span>{o.a}</span><span>{o.b}</span><span>{o.v}</span></div>
          ))}
          <div className="dps-tr on" role="row"><span>Polarin</span><span>Full</span><span>15 minutes</span><span>Native</span></div>
        </div>
        <Ledger label="Six gaps, six things built" rows={GAPS} />
      </Chapter>

      {/* ---------- the modules, arranged into the navigation ---------- */}
      <Chapter innerRef={at(2)} n="03" title={CHAPTERS[2].t} lede={CHAPTERS[2].l}>
        <Split title="First the list, then the menu">
          <p>The design started with a plain list of modules, not a screen. Then one question sorted it: how often does somebody need this? What’s needed often went up front, in the top bar. The rest went into Settings.</p>
        </Split>
        <ModulesToMenu modules={PORTAL_MODULES} />
        <Split title="Two modules swapped places">
          <p>The rule also settled the arguments. One module had been buried too deep, and one was taking a space it didn’t need.</p>
        </Split>
        <ScreenTour label="The navigation, on real screens" steps={NAV_STEPS} />
      </Chapter>

      {/* ---------- the catalogue ---------- */}
      <Chapter innerRef={at(3)} n="04" title={CHAPTERS[3].t} lede={CHAPTERS[3].l}>
        <Split title="Grouped by intent, not by transport">
          <p>Engineering sees transport. A buyer sees a rack here and a cloud there. So the catalogue is organised around what people want to connect.</p>
        </Split>
        <Sorting groups={CATALOGUE} />
        <ScreenTour label="The catalogue" steps={CATALOGUE_STEPS} />
      </Chapter>

      {/* ---------- the order flow ---------- */}
      <Chapter innerRef={at(4)} n="05" title={CHAPTERS[4].t} lede={CHAPTERS[4].l}>
        <Split title="Connectivity is complex. The experience shouldn’t be." tag="The problem" tone="problem">
          <p>“I know what I need to connect. I shouldn’t need to understand the entire network behind it.” The goal: from intent to live network in minutes, in four guided steps.</p>
        </Split>
        <OnePath questions={ORDER_QUESTIONS} steps={ORDER_PATH} />

        <Split title="Three teams answered back">
          <p>The customer never mentions KYC, a lead time or a rate limit. Every one of them still has to be on the form, or somebody downstream can’t do their job. So it asks in the plainest words: a real vendor, a real location and a live availability count, not a port ID.</p>
        </Split>
        <div className="dps-teams">
          {TEAMS.map((t) => (
            <div key={t.who}>
              <span className="who">{t.who}</span>
              <b>{t.q}</b>
              <ul>{t.got.map((g) => <li key={g}>{g}</li>)}</ul>
            </div>
          ))}
        </div>

        <Split title="One shape, reused" tag="The solution" tone="win">
          <p>The same four steps and the same live price panel, whichever product is being ordered. A new product needs one step’s fields, not a new form.</p>
        </Split>
        <Split title="The hardest order, step by step">
          <p>Connecting one cloud to another is really three purchases: a router and two connections. The buyer sees one order: the usual four steps, plus one for the router. Keep scrolling to place the order.</p>
        </Split>
        <ScreenTour tabs label="Cloud to cloud order, step by step" steps={CLOUD_STEPS} />

        <div className="dps-questions dps-taught">
          <p className="dps-label">What testing taught us</p>
          <ol>{TESTED.map((q) => <li key={q}>{q}</li>)}</ol>
        </div>

        <div className="dps-centered">
          <h3 className="dps-h-center">A guided path from port to live</h3>
          <p>Each screen answers one decision, while a step indicator and a live price summary keep the user oriented.</p>
          <figure className="dps-screen dps-video">
            <video src="/dci-l2-order-flow.mp4" poster="/dci-l2-order-flow-poster.png" width="1600" height="881" autoPlay muted loop playsInline preload="metadata" />
          </figure>
        </div>
      </Chapter>

      {/* ---------- the detail page ---------- */}
      <Chapter innerRef={at(5)} n="06" title={CHAPTERS[5].t} lede={CHAPTERS[5].l}>
        <Split title="Ordering happens once. Running it never stops." tag="The problem" tone="problem">
          <p>“The order was the easy part. Now I have seventeen of these, and no idea which one is down.” Before this, the answer lived in an email thread or a call to the NOC.</p>
        </Split>
        <div className="dps-questions">
          <p className="dps-label">A different six questions</p>
          <ul>{RUN_QUESTIONS.map((q) => <li key={q}>{q}</li>)}</ul>
        </div>

        <Split title="One list, one service, four tabs" tag="The solution" tone="win">
          <p>The list never goes away. Whichever tab is open, the next service is one click sideways, because troubleshooting is rarely about one circuit.</p>
        </Split>
        <ScreenTour label="A live service" steps={[{ t: 'One live service', p: 'The list on the left, everything about one connection on the right.', src: '/cp/cp-service.webp', alt: 'The Services page Overview tab with the connection list, status, rate limit, 24-hour performance and both ports', items: SERVICES_ANATOMY }]} />

        <Signals items={RUN_ANSWERS} />

        <Split title="Changing your mind is part of the product">
          <p>Pay as you go lets a customer try a connection before committing to it. When it has proved itself, “Switch to Long Term” sits on the service itself, and opens a panel beside it. No new order, no call.</p>
        </Split>
        <ScreenTour label="Switching to a long term" steps={LONG_TERM_STEPS} />
      </Chapter>

      {/* ---------- the dashboard ---------- */}
      <Chapter innerRef={at(6)} n="07" title={CHAPTERS[6].t} lede={CHAPTERS[6].l}>
        <Split title="The first screen is a map">
          <p>Before anyone asks about speed or price, they ask “are you in my data centre?” So the dashboard answers that first, and a new account opens on a way in rather than an empty table.</p>
        </Split>
        <ScreenTour label="The dashboard" steps={[{ t: 'The dashboard', p: 'Where a customer lands, on day one and every day after.', src: '/cp/cp-home.webp', alt: 'The Polarin dashboard with a globe of locations, data centre search and quick setup', items: HOME_ANATOMY }]} />
      </Chapter>

      {/* ---------- the system ---------- */}
      <Chapter innerRef={at(7)} n="08" title={CHAPTERS[7].t} lede={CHAPTERS[7].l}>
        <Split title="One system, every product">
          <p>A growing product line and one designer only works if a new product is an assembly job. A new product doesn’t get a new design; it gets one step’s worth of fields.</p>
        </Split>
        <DesignSystemLive />

        <Split title="Built in order of need, by one designer">
          <p>Cheap and unskippable shipped first. Everything else waited until it could be done properly.</p>
        </Split>
        <Ledger rows={MODULES} />

        <Split title="Scroll through the product">
          <p>The screens customers live in, moving.</p>
        </Split>
        <div className="dps-gifs">
          {SHOTS.map((s) => (
            <figure key={s.t}>
              <div className="dps-screen"><img src={s.src} alt={`Polarin ${s.t}`} loading="lazy" /></div>
              <figcaption><b>{s.t}</b> {s.p}</figcaption>
            </figure>
          ))}
        </div>
      </Chapter>

      {/* ---------- impact ---------- */}
      <Chapter innerRef={at(8)} n="09" title={CHAPTERS[8].t} lede={CHAPTERS[8].l}>
        <NinetyDays />
        <div className="dps-stats">
          {IMPACT.map((d) => (
            <div key={d.k}><b>{d.b}</b><span>{d.k}</span><small>{d.s}</small></div>
          ))}
        </div>
        <Split title="Three things I know for sure">
          <p>Four years in, these hold.</p>
        </Split>
        <Columns items={LEARNED} />
      </Chapter>

      <ClosingGlobe line="Still building." result="New modules ship every quarter, and the system built in month one is what lets one designer keep pace with them." />

      <CaseNav onPrev={onPrev} onNext={onNext} idx={idx} total={total} />
    </div></div>
  );
}
