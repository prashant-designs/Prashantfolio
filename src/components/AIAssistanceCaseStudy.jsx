import { useRef } from 'react';
import CaseRoute from '../CaseRoute';
import '../story/story.css';
import '../story/customerportal.css';
import '../story/aiassist.css';
import { CaseNav, Chapter, Columns, Ledger, Opening, Split } from '../story/StoryKit';
import ScreenTour from '../story/ScreenTour';
import { AskMumbai, Boundary, Clip, Closing, FiftyRows, OneQuestion, Shapes, SixSources, Stages, WhichOne } from './ai/scenes';

/* ---- Polarin AI Assistance ----------------------------------------------
   One question followed all the way through: why it was hard to answer, what
   a good answer is, where it comes from, what it looks like, what happens
   when it isn't sure, and where the work stands.

   This page is public. The screens in public/gax are the working prototype,
   on sample data with simulated actions. Test results aren't here yet: add
   them only from real numbers. */

const ROUTE = ['The problem', 'A good answer', 'The sources', 'The answer', 'When it isn’t sure', 'Where it stands'];

const ASKED = [
  { q: 'Performance', a: '“How is my network doing?”', d: 'What’s healthy, and what needs attention.' },
  { q: 'Support', a: '“What is happening with my ticket?”', d: 'What’s wrong, and what happens next.' },
  { q: 'Visibility', a: '“Can I see everything in one view?”', d: 'Every service, without opening each one.' },
];

const CALLS = [
  { q: 'Where does it live?', a: 'A full page, not a chat bubble', d: 'Comparing services needs room, and so do the history and the context behind an answer.' },
  { q: 'Can it act?', a: 'Only after a yes', d: 'It can prepare a ticket, and the customer decides. An assistant that can change the network is a different kind of risk.' },
  { q: 'What if data is missing?', a: 'It says so', d: 'It names what it couldn’t find and offers a way forward. It never fills the gap with a guess.' },
];

const ANSWER = [
  {
    t: 'While it works',
    p: 'Waiting should look like progress, not a spinner.',
    src: '/gax/gax-thinking.jpg',
    alt: 'The assistant listing its steps while it prepares an answer about last month’s port performance',
    items: [
      { box: { left: 52, top: 11.5, width: 26.8, height: 9.5 }, t: 'Asked in plain words', p: 'No filters to set and no report to find.' },
      { box: { left: 34.8, top: 42.5, width: 22, height: 17.5 }, t: 'Every step, named', p: 'It finds the services, reads the data, then compares it with the target.' },
    ],
  },
  {
    t: 'The answer',
    p: 'Always in the same order: what to know, the evidence, what it means, what to do.',
    src: '/gax/gax-answer.jpg',
    alt: 'The answer: five of six ports met their target and Bengaluru needs attention, followed by four figures and a table of ports',
    items: [
      { box: { left: 25, top: 4, width: 44, height: 11 }, t: 'What should I know?', p: 'One sentence. Someone in a hurry can stop here.' },
      { box: { left: 25, top: 17.5, width: 54, height: 18 }, t: 'What’s the evidence?', p: 'Four numbers, each with something to judge it against.' },
      { box: { left: 25.5, top: 39, width: 53.5, height: 34 }, t: 'Where do I look?', p: 'Worst first. The port that needs you is always the top row.' },
    ],
  },
];

const UNSURE = [
  {
    t: 'It asks back',
    p: 'A vague question gets likely choices, not an empty “please clarify”.',
    src: '/gax/gax-narrow.jpg',
    alt: 'The assistant replying Let’s narrow that down, with three suggested questions',
    items: [{ box: { left: 25.5, top: 49.5, width: 53.5, height: 6 }, t: 'Three ways to go on', p: 'One tap each, so nobody has to guess the right words.' }],
  },
  {
    t: 'It says how sure it is',
    p: 'A likely cause is useful. A likely cause dressed up as a fact is not.',
    src: '/gax/gax-diagnose.jpg',
    alt: 'A likely cause for the drops, marked confidence medium and not confirmed, with its sources underneath',
    items: [
      { box: { left: 64.8, top: 27.8, width: 14.2, height: 4 }, t: 'Medium, not confirmed', p: 'The confidence sits right beside the claim.' },
      { box: { left: 25.5, top: 57, width: 32, height: 8.5 }, t: 'Where it came from', p: 'The sources, the period and the time the data was taken.' },
    ],
  },
  {
    t: 'It hands over',
    p: 'When a person should take it, the network operations team gets the whole story.',
    src: '/gax/gax-handoff.jpg',
    alt: 'A handoff prepared for the network operations centre, with the conversation, diagnostics and checks included',
    items: [
      { box: { left: 25.5, top: 21.5, width: 53.5, height: 33 }, t: 'Nobody starts over', p: 'The conversation, the diagnostics and the checks already done all go with it.' },
      { box: { left: 25.5, top: 11, width: 53.5, height: 7 }, t: 'Honest about itself', p: 'This is a prototype, so it says that nothing was really sent.' },
    ],
  },
];

const BAR = [
  { t: 'Can every number be trusted?', p: 'It has to trace back to its source.' },
  { t: 'Is the ticket ready for support?', p: 'The evidence they need is already in it.' },
  { t: 'Does the handoff keep the story?', p: 'The customer never explains it twice.' },
];

const PARTS = [
  { t: 'What I defined', p: 'The questions, the shape of an answer, the sources, the limits, the handover and the frontend spec.' },
  { t: 'What the AI team built', p: 'The proof of concept, from that definition.' },
  { t: 'What we held it to', p: 'Three checks, written down before it ran.' },
];

export default function AIAssistanceCaseStudy({ onPrev, onNext, idx, total }) {
  const secs = useRef([]);
  const at = (i) => (el) => { secs.current[i] = el; };

  return (
    <div className="cp-wrap"><div className="dps cp-story">
      <CaseRoute refs={secs} labels={ROUTE} />

      <Opening
        logo={false}
        name="Polarin AI Assistance"
        intro="An assistant for people who manage business network connections. They ask in plain words, and it answers with evidence. I defined what it should say, where it may look and what it must never do."
        title="The data was there. The answer wasn’t."
        chips={['Product definition', 'Answer design', 'Trust and limits', 'Prototype']}
        facts={[['My role', 'Product definition to frontend spec'], ['Built with', 'A specialist AI delivery team'], ['Status', 'Proof of concept done, full build underway']]}
      />
      <div className="aix-film"><Clip src="/gax/gax-launch.mp4" size={[1920, 1080]} sound caption="The launch film, 45 seconds, on sample data." /></div>

      <Chapter innerRef={at(0)} n="01" title="The problem" lede="One question. Five screens to answer it.">
        <OneQuestion />
        <Split title="Three questions, in customers’ words">
          <p>None of them is about a feature. They want to know where they stand.</p>
        </Split>
        <Ledger rows={ASKED} />
      </Chapter>

      <Chapter innerRef={at(1)} n="02" title="A good answer" lede="Before defining a feature, I defined what a good answer is.">
        <Split title="One row for every question">
          <p>Each row says what the person needs, what would help, who owns the data and what to do when it isn’t clear. Here’s one of them.</p>
        </Split>
        <FiftyRows />
        <Split title="Three calls I made early">
          <p>Each one is about trust, and each one rules something out.</p>
        </Split>
        <Ledger rows={CALLS} />
      </Chapter>

      <Chapter innerRef={at(2)} n="03" title="The sources" lede="An answer is only as good as the places it’s allowed to look.">
        <SixSources />
        <Split title="It can explain. It can’t act on its own.">
          <p>These limits are enforced where it connects to our systems. We don’t rely on asking the model to behave. Go on, try it.</p>
        </Split>
        <Boundary />
      </Chapter>

      <Chapter innerRef={at(3)} n="04" title="The answer" lede="The order is the product. Say it, prove it, then help.">
        <ScreenTour label="From question to answer" steps={ANSWER} />
        <Split title="Every number opens">
          <p>If someone doubts a figure, they can look underneath it without leaving the conversation.</p>
        </Split>
        <Clip src="/gax/gax-evidence.mp4" size={[1920, 1038]} caption="All six ports, the target and the verdict. Open a row for more." />
        <Split title="“What about Mumbai?”">
          <p>People don’t repeat themselves, so the assistant remembers. Change the port and the rest of the question stays.</p>
        </Split>
        <AskMumbai />
        <Split title="The question picks the shape">
          <p>One set of blocks covers every answer, so a new question doesn’t need a new screen.</p>
        </Split>
        <Shapes />
      </Chapter>

      <Chapter innerRef={at(4)} n="05" title="When it isn’t sure" lede="No evidence, no invented answer.">
        <Split title="It reads the clues, then checks">
          <p>A place, a symptom, even the word “again” all count as clues. If they still point to two services, it asks.</p>
        </Split>
        <WhichOne />
        <ScreenTour label="Three ways to be honest" steps={UNSURE} />
        <Split title="From a doubt to a ticket">
          <p>Type “raise a ticket” and the evidence comes along, with an owner named.</p>
        </Split>
        <Clip src="/gax/gax-ticket.mp4" size={[1920, 1038]} caption="A simulated ticket. No real one is created." />
      </Chapter>

      <Chapter innerRef={at(5)} n="06" title="Where it stands" lede="The bar was set before the proof of concept ran.">
        <Columns items={BAR} />
        <Split title="Who did what">
          <p>I decided what it should say and what it must never do. A specialist team built it from there.</p>
        </Split>
        <Columns items={PARTS} />
        <Stages />
        <Closing />
      </Chapter>

      <div className="aix-nav"><CaseNav onPrev={onPrev} onNext={onNext} idx={idx} total={total} /></div>
    </div></div>
  );
}
