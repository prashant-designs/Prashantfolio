import { useRef } from 'react';
import CaseRoute from '../CaseRoute';
import '../story/story.css';
import '../story/customerportal.css';
import '../story/aiassist.css';
import { CaseNav, Chapter, Columns, Ledger, Opening, Split } from '../story/StoryKit';
import ScreenTour from '../story/ScreenTour';
import { AgentRun, ApiMap, OneAgent, Reader } from './ai/agents';
import { Checks, TestMix } from './ai/guardrails';
import { Rewrites, TeamSheet } from './ai/questions';
import { AskMumbai, Boundary, Clip, Closing, OneQuestion, Shapes, SixSources, Stages, WhichOne } from './ai/scenes';
import { Previews, Thinking } from './ai/thinking';
import { Evening, Readers } from './ai/using';

/* ---- Polarin AI Assistance ----------------------------------------------
   One question followed all the way through: why it was hard to answer, who
   told us what customers ask, the rules, how the agents were made, the thinking
   on top of the APIs, how the answer is shown, the guardrails, what happens
   when it isn't sure, an evening of using it, and where it stands.

   This page is public. The screens in public/gax are the working prototype,
   on sample data with simulated actions. The agents chapter describes the
   working build in general terms: no addresses, API names, model names,
   prompts or system names, because those belong to Lightstorm. Test results aren't here yet: add
   them only from real numbers. */

const ROUTE = ['The problem', 'The questions', 'The rules', 'The agents', 'The thinking', 'The answer', 'The guardrails', 'When it isn’t sure', 'In use', 'Where it stands'];

const ASKED = [
  { q: 'Performance', a: '“How is my network doing?”', d: 'What’s healthy, and what needs attention.' },
  { q: 'Support', a: '“What is happening with my ticket?”', d: 'What’s wrong, and what happens next.' },
  { q: 'Visibility', a: '“Can I see everything in one view?”', d: 'Every service, without opening each one.' },
];

const CALLS = [
  { q: 'Where does it live?', a: 'Wherever the customer wants it', d: 'Split view beside their work, a half-screen overlay for a quick question, or a full page when comparing services needs room. They choose.' },
  { q: 'Can it act?', a: 'Only after a yes', d: 'It can prepare a ticket, and the customer decides. More freedom later is only a setting. Undoing a bad action on a live network is an incident.' },
  { q: 'What if data is missing?', a: 'It says so', d: 'It names what it couldn’t find and offers a way forward. It never fills the gap with a guess.' },
];

const HOOD = [
  { q: 'Framework', a: 'Microsoft’s open-source agent framework', d: 'Each step sits on a canvas, and every version is kept. Nobody has to read code to see how a question travels.' },
  { q: 'Reaching our systems', a: 'MCP tools', d: 'The agents can’t go looking around. They get a short list of tools, and those tools only read.' },
  { q: 'The model', a: 'Chosen step by step', d: 'Each agent names its own model, so we can change one without touching the others.' },
  { q: 'The screen', a: 'Separate from the agents', d: 'The two talk over an API. The design can change without rebuilding the agents, and the other way round.' },
  { q: 'The reply', a: 'Streamed', d: 'Each step is sent as it happens. That’s how the waiting screen can show real progress.' },
  { q: 'The record', a: 'Every question is logged', d: 'We can open any question and see what it called, what came back and what it said.' },
];

const GUARDS = [
  { q: 'Where does a limit live?', a: 'In the system, not in the wording', d: 'If it mustn’t do something, it doesn’t get the tool for it. A rule that only exists in a prompt isn’t a guardrail.' },
  { q: 'What about competitors?', a: 'A label of their own', d: 'They aren’t lumped in with random questions. The first agent marks them, so they can be handled on their own terms.' },
  { q: 'What about follow-ups?', a: 'They keep the label', d: '“And which one is cheaper?” is still about a competitor, even though it doesn’t say so.' },
  { q: 'What goes straight to a person?', a: 'Legal, security, or anyone who asks', d: 'It doesn’t try to solve these first. It hands them over, with the conversation attached.' },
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

const WORKS = [
  { q: 'Made-up numbers', a: 'Target: zero', d: 'Every figure has to trace back to a call. One that doesn’t is a failure, however small.' },
  { q: 'Tickets support can use', a: 'Target: 8 in 10', d: 'Accepted without going back to the customer for the basics.' },
  { q: 'Length of a chat', a: 'Shorter is better', d: 'In a work tool, a long chat usually means they didn’t get what they came for. We’d read a rise as a warning.' },
  { q: 'Coming back', a: 'The real signal', d: 'People choosing it over an email to their account manager. Only live use can show that, so we didn’t claim it early.' },
];

const PARTS = [
  { t: 'What I did', p: 'The questions, the shape of an answer, the sources, the limits, the screens and the frontend spec.' },
  { t: 'Customer-facing teams', p: 'What customers ask, what they mean by it, and what to ask back.' },
  { t: 'The AI team', p: 'The framework, the agents and the working build, from that definition.' },
  { t: 'Our developers', p: 'They took the working system over, and carry it into the real portal.' },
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

      <Chapter innerRef={at(1)} n="02" title="The questions" lede="I started with the people who hear them every day.">
        <Split title="A sheet, not a workshop">
          <p>I asked the teams who talk to customers what they get asked. Each sheet came with 50 examples to change, cut or add to, because a full page is easier to fix than an empty one.</p>
        </Split>
        <Rewrites />
        <Split title="Every question has an owner">
          <p>Each row says what the person really needs, what a good answer holds and what to ask back. Then we added one more column: where the answer lives. Some had no clear source yet. Better to learn that from a sheet than from a customer. The rows then became the question types the first agent chooses from.</p>
        </Split>
        <TeamSheet />
      </Chapter>

      <Chapter innerRef={at(2)} n="03" title="The rules" lede="Before defining a feature, I defined what a good answer is.">
        <Split title="Three calls I made early">
          <p>Each one leaves the customer in charge.</p>
        </Split>
        <Ledger rows={CALLS} />
        <Split title="Where it may look">
          <p>An answer is only as good as the places it comes from.</p>
        </Split>
        <SixSources />
      </Chapter>

      <Chapter innerRef={at(3)} n="04" title="The agents" lede="One question goes in. Three agents and four tools work on it.">
        <AgentRun />
        <Split title="Three think. Four only fetch.">
          <p>Only the steps that need judgement use a model. The rest are plain tool calls. That keeps the guessing small, and easy to find.</p>
        </Split>
        <OneAgent />
        <Split title="It fills in a form">
          <p>The first agent doesn’t write a reply. It fills in the same form every time, and the form decides the route. Pick a question.</p>
        </Split>
        <Reader />
        <ApiMap />
        <Split title="Under the hood">
          <p>The parts an engineer would ask about, and why each one matters to the product.</p>
        </Split>
        <Ledger rows={HOOD} />
      </Chapter>

      <Chapter innerRef={at(4)} n="05" title="The thinking" lede="Connecting the APIs was the start. They return data, not answers.">
        <Thinking />
        <Split title="It may explain a number. It may never make one.">
          <p>The model reads, compares and explains. Every figure has to come from a live call. One invented number would put every other number in doubt.</p>
        </Split>
      </Chapter>

      <Chapter innerRef={at(5)} n="06" title="The answer" lede="The order is the product. Say it, prove it, then help.">
        <Split title="We tried it different ways">
          <p>The facts stay the same in all of these. What changes is how long it takes to see the one that matters.</p>
        </Split>
        <Previews />
        <Split title="Then we built it">
          <p>The last one became the prototype, from the question to the answer.</p>
        </Split>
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
        <Split title="Same facts, two readers">
          <p>An engineer wants the detail. Someone who runs the business wants to know if it’s a problem. It goes by the words they use, and how they respond.</p>
        </Split>
        <Readers />
      </Chapter>

      <Chapter innerRef={at(6)} n="07" title="The guardrails" lede="A good assistant knows what isn’t its to answer.">
        <Split title="Three checks before an answer">
          <p>Is it ours? Is it allowed? Can it be proved? Ask it something and see which one stops it.</p>
        </Split>
        <Checks />
        <Split title="How we designed them">
          <p>I wrote the limits down before the build started, next to the features and with the same weight.</p>
        </Split>
        <Ledger rows={GUARDS} />
        <Split title="It can explain. It can’t act on its own.">
          <p>It was never given the tools to change your bill or your network, so there’s nothing to talk it into. Go on, try it.</p>
        </Split>
        <Boundary />
      </Chapter>

      <Chapter innerRef={at(7)} n="08" title="When it isn’t sure" lede="No evidence, no invented answer.">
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

      <Chapter innerRef={at(8)} n="09" title="In use" lede="Late evening, one worried person, one question.">
        <Split title="It fits around what they’re doing">
          <p>A quick check, a closer look and a full review need different amounts of room. They choose, and the conversation follows them. This evening is made up, on sample data, with the ticket simulated.</p>
        </Split>
        <Evening />
      </Chapter>

      <Chapter innerRef={at(9)} n="10" title="Where it stands" lede="The bar was set before the proof of concept ran.">
        <Columns items={BAR} />
        <Split title="The test set was meant to be unfair">
          <p>It was written to be shared at the start, not at the end. The target for the hostile quarter was every single one. One miss there, and the answer is no. These are the targets we set, not results.</p>
        </Split>
        <TestMix />
        <Split title="What would count as working">
          <p>I picked these so that a good demo couldn’t pass for a good product.</p>
        </Split>
        <Ledger rows={WORKS} />
        <Split title="What it won’t fix">
          <p>It doesn’t make the network faster, and it doesn’t replace the account manager or the operations team. It changes how soon a customer understands where they stand, and how clear a problem is when it reaches us.</p>
        </Split>
        <Split title="Who did what">
          <p>I decided what it should say and what it must never do. It took three other teams to make that real.</p>
        </Split>
        <Columns items={PARTS} />
        <Stages />
        <Closing />
      </Chapter>

      <div className="aix-nav"><CaseNav onPrev={onPrev} onNext={onNext} idx={idx} total={total} /></div>
    </div></div>
  );
}
