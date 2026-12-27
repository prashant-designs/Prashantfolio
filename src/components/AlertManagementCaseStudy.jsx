import { useRef } from 'react';
import CaseRoute from '../CaseRoute';
import '../story/story.css';
import '../story/customerportal.css';
import '../story/alerts.css';
import { CaseNav, Chapter, Columns, Ledger, Opening, Split } from '../story/StoryKit';
import ScreenTour from '../story/ScreenTour';
import IMG_SIZES from '../img-sizes.json';
import { Message, RuleLab, Scenarios, Shift, SixForFive, WhileAway } from './alerts/scenes';

/* ---- Alert Management, a feature on Polarin ------------------------------
   Defining to delivering: the problem, the rule, who it has to work for, the
   screens, the edges, then what it did for VISTA Premium.

   This page is public: prices and service levels are left out of the screens in
   public/am. The customer scenarios are drawn, not shown as screens. */

const ROUTE = ['The problem', 'The rule', 'Every customer', 'The screens', 'Delivery', 'Premium'];

const DECISIONS = [
  { q: 'Whose rules are they?', a: 'The customer’s', d: 'They choose what to watch and what counts as bad. We don’t decide it for them.' },
  { q: 'Is it a support ticket?', a: 'No, only a message', d: 'It tells people. It never opens a ticket or starts an incident.' },
  { q: 'Is it the SLA?', a: 'No, and the form says so', d: 'A personal alert level is easy to mistake for a contract, so the difference is stated before the first field.' },
  { q: 'How many rules?', a: 'No cap in the first release', d: 'Someone writing lots of rules is getting value. Limits are easy to add later and hard to take back.' },
  { q: 'Who gets it?', a: 'Services on VISTA Premium', d: 'Switched on service by service, so a customer can start with the one link that matters most.' },
];

const CREATE = [
  {
    t: 'Every rule in one place',
    p: 'Alerts & Reports sits in the top bar, next to the services it watches.',
    src: '/am/am-rules.webp',
    alt: 'The Manage Alert Rules page, listing two rules with their severity, services, condition and active alerts',
    items: [
      { box: { left: 16.5, top: 38.5, width: 41.5, height: 18.5 }, t: 'Read it like a sentence', p: 'A name, the services and the condition. You know what a rule does without opening it.' },
      { box: { left: 45.8, top: 43.8, width: 9, height: 2.8 }, t: 'Trouble shows in the list', p: 'Active alerts are counted under the rule that raised them.' },
      { box: { left: 86, top: 14.5, width: 12, height: 6.5 }, t: 'One way to start', p: 'Create Alert opens beside the list, so nobody loses their place.' },
    ],
  },
  {
    panel: true,
    t: 'One panel, top to bottom',
    p: 'I first wrote this as a four-step wizard. The design puts the same questions in one panel.',
    src: '/am/am-create.webp',
    alt: 'The Create Alert Rule panel with rule name, metric, severity, condition, hold for, services and notification settings',
    items: [
      { box: { left: 0, top: 6.7, width: 100, height: 7.6 }, t: 'Not your SLA', p: 'Said first, in plain words, before any number is chosen.' },
      { box: { left: 3, top: 26.6, width: 94, height: 18.4 }, t: 'Pick a level, or type one', p: 'Presets for people who want a sensible start. Custom for people who know their number.' },
      { box: { left: 3, top: 46.7, width: 60, height: 7.3 }, t: 'Hold for', p: 'The one setting that keeps alerts quiet enough to trust.' },
      { box: { left: 3, top: 55.7, width: 94, height: 8 }, t: 'Many services, one rule', p: 'Write it once and point it at everything that matters.' },
      { box: { left: 3, top: 68.3, width: 94, height: 23 }, t: 'By email, for when they’re away', p: 'No Polarin login needed to get it. The in-app alert is always on as well.' },
    ],
  },
];

const FIRES = [
  {
    t: 'And when they are on Polarin',
    p: 'The same alert waits at the bell, on the dashboard and on the service page.',
    src: '/cp/cp-home.webp',
    alt: 'The Polarin dashboard with a notification dot on the bell',
    items: [{ box: { left: 83.4, top: 1, width: 5, height: 7 }, t: 'A dot, on every page', p: 'Wherever they are in the portal, something new shows up here.' }],
  },
  {
    panel: true,
    t: 'Opens where you are',
    p: 'No new page. The panel slides over whatever they were doing.',
    src: '/am/am-panel.webp',
    alt: 'The Alerts and Notifications panel listing critical alerts by day',
    items: [
      { box: { left: 3, top: 8.6, width: 94, height: 12 }, t: 'Alerts apart from the rest', p: 'A network problem never sits under a billing notice.' },
      { box: { left: 3, top: 25.5, width: 94, height: 24 }, t: 'Severity, service, how long', p: 'Enough to decide whether to act, and a link straight to the detail.' },
    ],
  },
];

const HISTORY = [
  {
    t: 'Alert history',
    p: 'Every rule keeps its own record of what happened, in order.',
    src: '/am/am-history.webp',
    alt: 'The Alert History tab with two active alerts and three that returned to normal',
    items: [
      { box: { left: 3, top: 37.5, width: 94, height: 11.5 }, t: 'Still going', p: 'The clock keeps counting, so “how long has this been?” has an answer.' },
      { box: { left: 3, top: 61.5, width: 94, height: 11.7 }, t: 'Started, cleared, lasted', p: 'Proof for a customer who has to explain it to somebody else.' },
    ],
  },
];

const EDGES = [
  {
    t: 'The last service',
    p: 'A customer clears out a rule, one service at a time.',
    src: '/am/am-last.webp',
    alt: 'A rule with one service left. The remove button is off, and a tooltip explains why',
    items: [{ box: { left: 64, top: 46, width: 35, height: 16 }, t: 'Say why, and what instead', p: 'A rule needs something to watch. The button is off, and the tooltip points to deleting the rule.' }],
  },
  {
    t: 'Deleting a rule',
    p: 'Gone for good, so it asks once.',
    src: '/am/am-delete.webp',
    alt: 'A dialog asking to confirm deleting an alert rule, with a warning that it can’t be undone',
    items: [{ box: { left: 27.5, top: 36, width: 46, height: 28 }, t: 'What you’ll lose, and the softer way', p: 'The history goes with it. If they only meant to drop one service, the dialog says so.' }],
  },
];

const HANDED = [
  { t: 'Ten metrics', p: 'From latency and packet loss to optical power.' },
  { t: 'Two messages each', p: 'One for the alert, one for the recovery, both written out in full.' },
  { t: 'Every role', p: 'Who writes rules, who only sees alerts.' },
  { t: 'Every state', p: 'Active, back to normal, paused, blocked, empty.' },
];

const WATCH = [
  { t: 'Do they come back?', p: 'An alert should bring people in at the right moment, not leave them to check.' },
  { t: 'Did an alert bring them?', p: 'Every alert links into Polarin, so those visits can be counted.' },
  { t: 'Did they bring others?', p: 'New recipients become new users.' },
];

function Door({ src, alt }) {
  const [w, h] = IMG_SIZES[src];
  return <figure className="amx-door" style={{ margin: 0 }}><img src={src} alt={alt} width={w} height={h} loading="lazy" /></figure>;
}

export default function AlertManagementCaseStudy({ onPrev, onNext, idx, total }) {
  const secs = useRef([]);
  const at = (i) => (el) => { secs.current[i] = el; };

  return (
    <div className="cp-wrap"><div className="dps cp-story">
      <CaseRoute refs={secs} labels={ROUTE} />

      <Opening
        logo={false}
        name="Alert Management"
        intro="Customers aren’t on Polarin all day. With alerts, they set a rule once as a precaution, and the network tells them when it needs them. I took the feature from defining to delivering, inside VISTA Premium, our paid monitoring add-on."
        title="For the hours nobody’s looking."
        chips={['Proactive alerts', 'Product definition', 'Interaction design', 'Delivery']}
        facts={[['My role', 'Product and design, end to end'], ['Built into', 'VISTA Premium'], ['Result', '20% increase in VISTA add-on selection']]}
      />

      <Chapter innerRef={at(0)} n="01" title="The problem" lede="We could show a customer their network. Only while they had Polarin open.">
        <WhileAway />
        <Split title="From something you check to something that covers you">
          <p>Alerts are like a smoke alarm. Nobody buys one to look at it. The value is in all the time you don’t have to think about it, and that changes what Premium is worth.</p>
        </Split>
        <Shift />
      </Chapter>

      <Chapter innerRef={at(1)} n="02" title="The rule" lede="A precaution is only set if it’s easy. So the whole feature had to fit in one sentence.">
        <Split title="Quiet enough to trust">
          <p>If alerts are going to follow someone out of the portal, each one has to be worth it. So a rule waits: the problem has to last before anyone hears about it. Try it on eight sample hours.</p>
        </Split>
        <RuleLab />
        <Split title="Five decisions that shaped it">
          <p>Each one would have been expensive to change after the build.</p>
        </Split>
        <Ledger rows={DECISIONS} />
      </Chapter>

      <Chapter innerRef={at(2)} n="03" title="Every customer" lede="Because Premium is per service, two customers can open the same page and need different things from it.">
        <Scenarios />
      </Chapter>

      <Chapter innerRef={at(3)} n="04" title="The screens" lede="Set it, leave, get told, look back.">
        <ScreenTour label="Writing a rule" steps={CREATE} />
        <Split title="It has to make sense away from Polarin">
          <p>It may be read on a phone, between two meetings, by someone who isn’t a network engineer. So every message answers the same three questions, and says when it’s over.</p>
        </Split>
        <Message />
        <ScreenTour label="When they are on Polarin" steps={FIRES} />
        <ScreenTour label="Looking back" steps={HISTORY} />
      </Chapter>

      <Chapter innerRef={at(4)} n="05" title="Delivery" lede="Most of what I handed over wasn’t the happy path.">
        <Columns items={HANDED} />
        <Split title="The moments that go wrong quietly">
          <p>Small dead ends, designed before anyone could run into them.</p>
        </Split>
        <ScreenTour label="Edge cases" steps={EDGES} />
      </Chapter>

      <Chapter innerRef={at(5)} n="06" title="Premium" lede="A chart is easy to skip at checkout. Cover for the hours you’re away is easier to say yes to.">
        <Split title="While they’re ordering">
          <p>New customers meet VISTA as a step in the order, when they’re already thinking about what could go wrong. The free plan stays a real option beside it.</p>
        </Split>
        <Door src="/am/am-vista.webp" alt="The VISTA add-on in the order flow, with Standard and Premium side by side" />
        <Split title="On a service they already run">
          <p>Existing customers see what Premium would show them, in the place they’d look for it.</p>
        </Split>
        <Door src="/am/am-locked.webp" alt="Performance tiles on a live service. Outage, flaps, switchovers and latency are locked and marked as a Premium feature" />
        <Split title="At the moment they need an alert">
          <p>Picking services for a rule is where a customer says which links matter. The ones without Premium stay in the list with an upgrade beside them.</p>
        </Split>
        <SixForFive />
        <Split title="Why I think it worked">
          <p>Premium used to be worth something when a customer looked at it. Alerts made it worth something the rest of the day too. The customer gets time to act, and Polarin earns from a service they don’t have to remember to use.</p>
        </Split>
        <Split title="What I’d watch next">
          <p>Selection is the first sign. These say whether alerts keep earning their place.</p>
        </Split>
        <Columns items={WATCH} />
      </Chapter>

      <div style={{ marginTop: 'var(--chapter)' }}><CaseNav onPrev={onPrev} onNext={onNext} idx={idx} total={total} /></div>
    </div></div>
  );
}
