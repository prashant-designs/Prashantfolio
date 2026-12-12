import { useEffect, useRef, useState } from 'react';
import LineIcon from './LineIcon';
import CaseRoute from '../CaseRoute';
import '../story/story.css';
import { Note, Screen, Split, Opening, Columns, Ledger, Ending, CaseNav, Anatomy } from '../story/StoryKit';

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

const ORDER_ANATOMY = [
  { box: { left: 31.8, top: 1, width: 39.6, height: 5.2 }, t: 'You always know how much is left', p: 'The same four steps for every product, always visible, so nobody commits to step one without seeing what step four asks for.' },
  { box: { left: 32.1, top: 25.9, width: 65.7, height: 19.5 }, t: 'The answer sits beside the question', p: 'Available rate limit is live inventory for the exact pair of ports already chosen.' },
  { box: { left: 32.5, top: 50.3, width: 36.8, height: 15.3 }, t: 'Commitment, shown as value', p: 'Pay as you go, short term or 24 months, with the saving marked on the option itself.' },
  { box: { left: 32.5, top: 69, width: 38.9, height: 15.6 }, t: 'Finance decides this, not the form', p: 'Some buyers pay upfront for the discount, some need it monthly. The form asks how they already pay.' },
  { box: { left: 1, top: 55.8, width: 28.6, height: 37.6 }, t: 'Price never arrives as a surprise', p: 'On screen the whole time, recalculating as term and payment split change.' },
];

const TESTED = ['Lead with “connect two places”, not network terminology.', 'Show availability, location and speed at the decision point.', 'Keep price and commitment visible through the whole flow.', 'Explain exceptions inside the product, not through support.', 'Make every state actionable: what happened, what’s next, who owns it.'];

const RUN_QUESTIONS = ['Is it up right now?', 'Was it up all week?', 'Can I prove that to my boss?', 'What am I locked into?', 'What will I be billed?', 'Can I get more bandwidth today?'];

const SERVICES_ANATOMY = [
  { box: { left: 12.9, top: 9.7, width: 22.7, height: 88.5 }, t: 'Every service, and which ones need you', p: 'Seventeen connections, counted by state first. The filter leads because “which one is broken” is the first question.' },
  { box: { left: 36.8, top: 11.5, width: 30, height: 16.5 }, t: 'Identity, status, and the two ways out', p: 'Name, service ID and live state stay pinned; raise a ticket or upgrade sit beside them, not behind a menu.' },
  { box: { left: 36.8, top: 29.2, width: 30.5, height: 5 }, t: 'Four questions, four tabs', p: 'Is it up, was it healthy, what am I committed to, what will I pay.' },
  { box: { left: 37, top: 36.6, width: 60.3, height: 19.6 }, t: 'Capacity, and the way to more of it', p: 'The effective rate limit is the number customers ring up about, so it leads the tab.' },
  { box: { left: 37, top: 60.5, width: 60.3, height: 16 }, t: 'Health, with a timestamp', p: 'A health figure without a timestamp isn’t evidence of anything.' },
];

const SHOTS = [
  { src: 'https://framerusercontent.com/images/iNQgdhiTrGehsbW3uNIK6gccao.gif', t: '3D globe', p: 'Global connections, regions and performance alerts at a glance.' },
  { src: 'https://framerusercontent.com/images/N28toXGNVp0F6zjQVyvnzOtfPp4.gif', t: '2D map', p: 'Service locations, active connections and alerts, flat.' },
  { src: 'https://framerusercontent.com/images/fI6NHQWcKIbiG4ZvJjYJfmjLPYY.gif', t: 'Order flow', p: 'Pick both endpoints and check committed availability before committing.' },
  { src: 'https://framerusercontent.com/images/qOOUZKo67cDJ1Gv7BzoImGUWtkU.gif', t: 'All services', p: 'The full portfolio, with use cases, to choose the right service.' },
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

const ROUTE = ['The problem', 'Research', 'Structure', 'Ordering', 'Running it', 'The system', 'Impact'];

function Sketch({ v, children, win }) {
  return (
    <figure className={`dps-sketch${win ? ' win' : ''}`}>
      <svg viewBox="0 0 150 170" aria-hidden="true">{children}</svg>
      <figcaption>{v}</figcaption>
    </figure>
  );
}

export default function CustomerPortalCaseStudy({ onPrev, onNext, idx, total }) {
  const secs = useRef([]);
  const at = (i) => (el) => { secs.current[i] = el; };

  return (
    <div className="dps cp-story">
      <CaseRoute refs={secs} labels={ROUTE} />

      <Opening
        name="Customer Portal"
        intro="Polarin was a name on a whiteboard in 2022. I was Lightstorm’s first designer, with no telecom background and no template to copy. Four years later it’s live, trusted, and I’ve gone from designing it to running it."
        title="Ordering connectivity, without picking up the phone."
        chips={['Research', 'Information architecture', 'Interaction design', 'Design system']}
        facts={[['My role', 'First designer, now Product Manager'], ['Team', '1 designer, 3 PMs, 12 devs'], ['Devices', 'Desktop and mobile']]}
      />

      <div className="dps-hero-shot">
        <Screen src="/journey/jr-portal.jpg" alt="The Polarin services page with a DCI Layer 2 connection, its rate limit and 24-hour performance" tilt />
      </div>

      {/* ---------- the problem: the one scroll scene ---------- */}
      <section ref={at(0)} className="dps-sec dps-scenes">
        <div className="cp-legacy">
          <AlexJourney />
          <TheBetScene />
        </div>
      </section>

      {/* ---------- research ---------- */}
      <section ref={at(1)} className="dps-sec">
        <Split title="No template to copy" tag="The gap" tone="problem">
          <p>The brief: make ordering connectivity self-serve, where nobody had. None of the global platforms ran end to end in India, so the understanding had to come from somewhere else.</p>
        </Split>
        <Columns items={INPUTS} />
        <p className="dps-pull">The first thing I made wasn’t a screen. It was the document.</p>

        <Split title="Four global platforms, feature by feature" tag="Research">
          <p>Every gap became a requirement. The person approving ₹50L couldn’t order without help.</p>
        </Split>
        <div className="dps-table" role="table">
          <div className="dps-tr dps-th" role="row"><span>Platform</span><span>Self-serve</span><span>Onboarding</span><span>India</span></div>
          {AUDIT.map((o) => (
            <div className="dps-tr" role="row" key={o.n}><span>{o.n}</span><span>{o.a}</span><span>{o.b}</span><span>{o.v}</span></div>
          ))}
          <div className="dps-tr on" role="row"><span>Polarin</span><span>Full</span><span>15 minutes</span><span>Native</span></div>
        </div>
        <div className="dps-showcase dps-wide-shot">
          <Screen src="/Poalrin on Map.png" alt="A world map placing global NaaS players against Polarin in India" chrome={false} />
        </div>
        <Ledger label="Six gaps, six things built" rows={GAPS} />
      </section>

      {/* ---------- structure ---------- */}
      <section ref={at(2)} className="dps-sec">
        <Split title="Grouped by intent, not by transport" tag="Structure">
          <p>Engineering sees transport. A buyer sees a rack here and a cloud there. So the catalogue is organised around what people want to connect.</p>
        </Split>
        <div className="dps-ia">
          <div className="dps-ia-shell">{['Dashboard', 'Services', 'Settings', 'Invoices', 'Help'].map((n) => <span key={n}>{n}</span>)}</div>
          <div className="dps-ia-groups">
            {CATALOGUE.map((g) => (
              <div key={g.group}>
                <b>{g.group}</b>
                <ul>{g.items.map((i) => <li key={i}>{i}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
        <Split title="Seven modules, one designer" tag="Priorities">
          <p>Cheap and unskippable shipped first. Everything else waited until it could be done properly.</p>
        </Split>
        <Ledger rows={MODULES} />
      </section>

      {/* ---------- ordering ---------- */}
      <section ref={at(3)} className="dps-sec">
        <Split title="Connectivity is complex. The experience shouldn’t be." tag="The problem" tone="problem">
          <p>“I know what I need to connect. I shouldn’t need to understand the entire network behind it.” The goal: from intent to live network in minutes, in four guided steps.</p>
        </Split>
        <div className="dps-questions">
          <p className="dps-label">They arrive with six questions</p>
          <ul>{ORDER_QUESTIONS.map((q) => <li key={q}>{q}</li>)}</ul>
        </div>

        <Split title="Three teams answered back" tag="Validation">
          <p>The customer never mentions KYC, a lead time or a rate limit. Every one of them still has to be on the form, or somebody downstream can’t do their job.</p>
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

        <Split title="Argued out on paper first" tag="Exploration">
          <p>Cheap to draw, cheap to throw away. The version that survived was the one where nothing important could be missed by not clicking on it.</p>
        </Split>
        <div className="dps-sketches">
          <Sketch v="v1: one long form. Too much at once.">
            <path d="M9 8 L141 10 L140 161 L10 159 Z" />
            <path d="M20 26 L96 27M20 40 L128 41M20 54 L128 55M20 68 L128 69M20 82 L128 83M20 96 L128 97M20 110 L128 111M20 124 L128 125M20 138 L104 139" />
            <path className="x" d="M26 22 L126 146M126 22 L26 146" />
          </Sketch>
          <Sketch v="v2: tabs. People missed the ones they hadn’t opened.">
            <path d="M9 9 L141 8 L141 160 L9 161 Z" />
            <path d="M10 34 L140 33" />
            <path d="M22 20 L48 21M62 20 L88 21M102 20 L128 21" />
            <path d="M22 50 L128 51M22 66 L128 67M22 82 L96 83" />
            <path d="M22 104 L128 105M22 120 L128 121M22 136 L96 137" />
          </Sketch>
          <Sketch v="v3: four steps, price always on screen. This one held up." win>
            <path d="M9 8 L141 9 L140 160 L10 161 Z" />
            <circle cx="28" cy="26" r="6" /><circle cx="58" cy="27" r="6" /><circle cx="88" cy="26" r="6" /><circle cx="118" cy="27" r="6" />
            <path d="M34 26 L52 27M64 27 L82 26M94 26 L112 27" />
            <path d="M22 48 L92 49M22 64 L92 65M22 80 L92 81M22 96 L74 97" />
            <path d="M102 44 L132 45 L131 122 L101 121 Z" />
            <path d="M108 58 L126 59M108 70 L124 71M108 84 L126 85" />
            <path d="M22 130 L58 131M96 130 L132 131" />
          </Sketch>
        </div>

        <Split title="Then said in the plainest words" tag="Simplify">
          <p>A real vendor, a real location and a live availability count, not a port ID. It still collects everything the API needs, without asking the buyer to speak network first.</p>
        </Split>
        <div className="dps-showcase">
          <Screen src="/dci-form-simple.png" alt="Port selection showing a real vendor, location and live availability for both ends">
            <Note x="101%" y="22%" point="left" w={160}>advanced options off by default</Note>
            <Note x="-22%" y="50%" point="right" w={160}>one decision at a time</Note>
          </Screen>
        </div>

        <Split title="One shape, reused" tag="The solution" tone="win">
          <p>The same four steps and the same live price panel, whichever product is being ordered. A new product needs one step’s fields, not a new form.</p>
        </Split>
        <Anatomy src="/dci-form-steps.png" alt="The Configure Connection step with the running price summary" items={ORDER_ANATOMY} />

        <div className="dps-questions dps-taught">
          <p className="dps-label">What testing taught us</p>
          <ol>{TESTED.map((q) => <li key={q}>{q}</li>)}</ol>
        </div>

        <div className="dps-centered">
          <h3 className="dps-h-center">A guided path from port to live</h3>
          <p>Each screen answers one decision, while a step indicator and a live price summary keep the user oriented.</p>
          <figure className="dps-screen dps-video">
            <div className="dps-browser"><i /><i /><i /></div>
            <video src="/dci-l2-order-flow.mp4" poster="/dci-l2-order-flow-poster.png" width="1600" height="881" autoPlay muted loop playsInline preload="metadata" />
          </figure>
        </div>
      </section>

      {/* ---------- running it ---------- */}
      <section ref={at(4)} className="dps-sec">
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
        <Anatomy src="/services-overview.png" alt="The Services page Overview tab with the connection list, status, rate limit and 24-hour performance" items={SERVICES_ANATOMY} />

        <div className="dps-trio">
          <figure>
            <Screen src="/services-performance.png" alt="The Performance tab, traffic in and out over a selectable range" />
            <figcaption><b>Proof, not reassurance.</b> Their time range, as a chart or table, exportable.</figcaption>
          </figure>
          <figure>
            <Screen src="/services-subscription.png" alt="The Subscription tab with term, dates, billing profile and add-ons" />
            <figcaption><b>What was agreed, still visible.</b> Term, dates, billing profile and add-ons.</figcaption>
          </figure>
          <figure>
            <Screen src="/services-invoices.png" alt="The Invoices tab with total monthly charge and the next invoice date" />
            <figcaption><b>The bill, before the bill.</b> Amount, split and the date it lands.</figcaption>
          </figure>
        </div>
      </section>

      {/* ---------- the system ---------- */}
      <section ref={at(5)} className="dps-sec">
        <Split title="One system, every product" tag="Design system">
          <p>A growing product line and one designer only works if a new product is an assembly job. A new product doesn’t get a new design; it gets one step’s worth of fields.</p>
        </Split>
        <div className="dps-showcase">
          <Screen src="/journey/jr-ds.jpg" alt="Polarin design system foundations and components: colour, type, inputs, network nodes and time range" chrome={false} />
        </div>

        <Split title="Scroll through the product" tag="Screens">
          <p>The screens customers live in, moving.</p>
        </Split>
        <div className="dps-gifs">
          {SHOTS.map((s) => (
            <figure key={s.t}>
              <div className="dps-screen"><div className="dps-browser"><i /><i /><i /></div><img src={s.src} alt={`Polarin ${s.t}`} loading="lazy" /></div>
              <figcaption><b>{s.t}</b> {s.p}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ---------- impact ---------- */}
      <section ref={at(6)} className="dps-sec">
        <Split title="What moved" tag="Impact" tone="win">
          <p>India’s first self-serve NaaS platform. Ordering that took around 90 days now takes 10 minutes.</p>
        </Split>
        <div className="dps-stats">
          {IMPACT.map((d) => (
            <div key={d.k}><b>{d.b}</b><span>{d.k}</span><small>{d.s}</small></div>
          ))}
        </div>
        <Split title="Three things I know for sure" tag="Learnings">
          <p>Four years in, these hold.</p>
        </Split>
        <Columns items={LEARNED} />
      </section>

      <section className="dps-sec dps-end">
        <Ending
          line="Still building."
          result="New modules ship every quarter, and the system built in month one is what lets one designer keep pace with them."
          screens={['/journey/jr-portal.jpg', '/dci-form-steps.png', '/services-performance.png', '/dci-form-simple.png', '/services-overview.png', '/services-subscription.png', '/services-invoices.png', '/journey/jr-portal.jpg', '/dci-form-steps.png']}
        />
      </section>

      <CaseNav onPrev={onPrev} onNext={onNext} idx={idx} total={total} />
    </div>
  );
}
