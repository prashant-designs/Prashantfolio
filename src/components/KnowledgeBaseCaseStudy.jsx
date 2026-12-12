import { useRef } from 'react';
import CaseRoute from '../CaseRoute';
import '../story/story.css';
import { Note, Screen, Split, Film, Opening, Numbered, Columns, Ending, CaseNav, Steps , Chapter } from '../story/StoryKit';

/* ---- Polarin Knowledge Base ----------------------------------------------
   Told as one continuous story, like the Developer Portal. Same facts and
   screens as the earlier pinned version; nothing new is claimed. */

const NINE = [
  { d: 'Day 0', t: 'Spotted', n: 'Support finds a wrong port speed in a guide.' },
  { d: 'Day 1', t: 'Ticketed', n: 'Raised to the dev backlog. No content owner exists.' },
  { d: 'Day 4', t: 'Queued', n: 'Waits for the next sprint, against roadmap work.' },
  { d: 'Day 7', t: 'Edited', n: 'A developer edits wording they don’t own the meaning of.' },
  { d: 'Day 9', t: 'Live', n: 'Deployed. Nobody checks whether it answered the question.' },
];

const LIMITS = [
  { t: 'Developer-gated', p: 'Publishing needed repo access, so the people who knew the answer couldn’t write it.' },
  { t: 'Flat content', p: 'Everything was a page. No how-to, no reference, no release note, so nothing could be filtered or reused.' },
  { t: 'Fixed interface', p: 'One template, one theme. No API layout, no product landing pages.' },
  { t: 'Search returns pages', p: 'People arrived with a question and left with a reading list.' },
  { t: 'No governance', p: 'No owner, no review, no freshness date. Stale instructions read as authoritative as verified ones.' },
  { t: 'Blind operation', p: 'No view of what was read, searched or not found. Content decisions were opinion.' },
];

const DISCOVERY = [
  { b: '18', k: 'Stakeholder interviews', s: 'Support, NOC, solution architects, sales engineers' },
  { b: '1.2k', k: 'Support tickets clustered', s: 'Tagged by intent, to find what the docs should have answered' },
  { b: '90d', k: 'Search logs read', s: 'Zero-result queries became the content backlog' },
  { b: '340', k: 'Pages audited', s: 'Scored for accuracy, staleness, duplication, ownership' },
];

const PRINCIPLES = [
  { t: 'Answers, not pages', p: 'Success is a resolved question, not a pageview.' },
  { t: 'Structure once, publish anywhere', p: 'Content is data. A layout reads it; it never holds it.' },
  { t: 'Authors come first', p: 'If an expert can’t publish in 15 minutes, the system failed.' },
  { t: 'Residency is non-negotiable', p: 'Telecom customers ask where their data sits. That answer comes first.' },
];

const OPTIONS = [
  { n: 'Wiki.js (current)', a: 'Yes', b: 'Flat pages', v: 'Ceiling already hit' },
  { n: 'Confluence', a: 'Cloud-first', b: 'Weak', v: 'A wiki, not a product surface' },
  { n: 'Contentful', a: 'No', b: 'Strong', v: 'Residency and cost blocked it' },
  { n: 'Sanity', a: 'No', b: 'Strong', v: 'Close second; hosting model failed' },
  { n: 'Docusaurus', a: 'Yes', b: 'Files, not data', v: 'Brings back the developer dependency' },
];

const STACK = [
  { t: 'Strapi', p: 'The components: content types and the fields inside them. A page is assembled from parts, not typed into one box.' },
  { t: 'Claude Code', p: 'The platform: routing, search, every page template and the whole frontend, written against the Figma structure.' },
  { t: 'Markdown twin', p: 'The AI surface: each page saved again as a plain file beside itself, so an assistant reads exactly what the reader sees.' },
];

const BLOCKS = ['Step + screenshot', 'Tip callout', 'On this page', 'Related articles', 'Release version', 'Product card', 'Prev / next', 'Type chip'];

const MD_FLOW = ['Written in Strapi', 'Markdown stored beside it', '/md/page.html', 'Any assistant'];

const WHY = [
  { t: 'Nothing to keep in sync', p: 'The markdown is the page. It can’t drift from what the reader is looking at.' },
  { t: 'Nothing to host', p: 'No model, no index, no monthly bill that grows with questions asked.' },
  { t: 'They use what they trust', p: 'The reader brings their own assistant. We just make the page legible to it.' },
];

const PHASES = [
  { p: 'Phase 1 · weeks 1–5', t: 'Model and prove', n: 'Content model cut from fourteen types to nine, structure validated by tree testing, highest-traffic pages migrated and hand-checked.' },
  { p: 'Phase 2 · weeks 6–11', t: 'Hand it over', n: 'Editor experience built in Strapi with owner and verify-by as required fields, experts trained, old wiki set read-only with one-to-one redirects.' },
  { p: 'Phase 3 · weeks 12–16', t: 'Make it portable', n: 'Portal built with Claude Code, a markdown twin generated for every page, and the Copy page control shipped.' },
  { p: 'Next · designed', t: 'Release notes from Jira', n: 'Notes generated from the tickets in a shipped version, approved by a person before they publish.', soon: true },
];

const JIRA_FLOW = ['Jira', 'Validation', 'AI draft', 'Approval', 'Strapi', 'Knowledge base'];

const JIRA_RULES = [
  { t: 'Only what shipped', p: 'Tickets inside a released version. Internal chores, reverts and spikes never reach the draft.' },
  { t: 'Rewritten, not copied', p: 'The engineer’s sentence becomes the customer’s. The model drafts language; it doesn’t decide what’s worth saying.' },
  { t: 'Sorted into three groups', p: 'Feature, improvement, fix: the shape the release-notes type already has.' },
  { t: 'A person approves it', p: 'The owner edits or rejects before anything publishes. Nothing goes live unread.' },
];

const ROUTE = ['The problem', 'Discovery', 'The decision', 'The build', 'Portable', 'What’s next'];

const CHAPTERS = [
  { t: 'The problem', l: 'A one-word fix took nine days.' },
  { t: 'Discovery', l: 'Finding the question behind the ticket.' },
  { t: 'The decision', l: 'Self-hosting came before cost or features.' },
  { t: 'The build', l: 'Pages got types, and types got parts.' },
  { t: 'Portable', l: 'Every page, readable by any assistant.' },
  { t: 'What’s next', l: 'Structure first, authors second, automation last.' },
];

export default function KnowledgeBaseCaseStudy({ onPrev, onNext, idx, total }) {
  const secs = useRef([]);
  const at = (i) => (el) => { secs.current[i] = el; };

  return (
    <div className="dps">
      <CaseRoute refs={secs} labels={ROUTE} />

      <Opening
        name="Knowledge Base"
        intro="Our docs lived in WikiJS, where every correction queued behind a developer, a review and a deploy. I rebuilt them on Strapi, wrote the portal in Claude Code, and made every page as readable to an assistant as it is to a person."
        title="A one-word fix took nine days."
        chips={['Research', 'Content structure', 'Design', 'Frontend build']}
        facts={[['Built with', 'Claude Code, Strapi'], ['Status', 'Phase 1 live, automation designed'], ['My part', 'Structure, design, the build']]}
      />

      <div className="dps-hero-shot">
        <Screen src="/kb/kb-home.jpg" alt="Polarin Docs home page, with a search bar and six Choose Your Path cards" tilt />
      </div>

      {/* ---------- the problem ---------- */}
      <Chapter innerRef={at(0)} n="01" title={CHAPTERS[0].t} lede={CHAPTERS[0].l}>
        <Split title="Not because it was hard">
          <p>
            Support spotted a wrong port speed in a guide. Fixing one word took nine days, and not one step of it was
            difficult. Content was code, and code needs a developer, a review, a merge and a deploy window.
          </p>
        </Split>

        <ol className="dps-days">
          {NINE.map((x) => (
            <li key={x.d}>
              <span className="d">{x.d}</span>
              <b>{x.t}</b>
              <p>{x.n}</p>
            </li>
          ))}
        </ol>

        <Numbered label="Six structural limits, not six bugs" items={LIMITS} />

        <p className="dps-pull">The wiki wasn’t slow. The dependency was.</p>
      </Chapter>

      {/* ---------- discovery ---------- */}
      <Chapter innerRef={at(1)} n="02" title={CHAPTERS[1].t} lede={CHAPTERS[1].l}>
        <Split title="Looking for the question behind the ticket">
          <p>
            Before choosing anything, I went to the people who live with the docs, and to the evidence of what they
            couldn’t find.
          </p>
        </Split>
        <div className="dps-stats">
          {DISCOVERY.map((d) => (
            <div key={d.k}>
              <b>{d.b}</b>
              <span>{d.k}</span>
              <small>{d.s}</small>
            </div>
          ))}
        </div>

        <Split title="Four commitments, before any tool">
          <p>These came first, and every later decision was checked against them.</p>
        </Split>
        <Columns items={PRINCIPLES} />
      </Chapter>

      {/* ---------- the decision ---------- */}
      <Chapter innerRef={at(2)} n="03" title={CHAPTERS[2].t} lede={CHAPTERS[2].l}>
        <Split title="Residency ruled out most of the field">
          <p>
            Telecom customers ask where their data sits, so self-hosting came before cost or features were even
            discussed. Most options fell at that first question.
          </p>
        </Split>
        <div className="dps-table" role="table">
          <div className="dps-tr dps-th" role="row"><span>Option</span><span>Self-host</span><span>Content model</span><span>Verdict</span></div>
          {OPTIONS.map((o) => (
            <div className="dps-tr" role="row" key={o.n}><span>{o.n}</span><span>{o.a}</span><span>{o.b}</span><span>{o.v}</span></div>
          ))}
          <div className="dps-tr on" role="row"><span>Strapi</span><span>Our AWS, our VPC</span><span>Fully custom</span><span>Chosen</span></div>
        </div>
      </Chapter>

      {/* ---------- the build ---------- */}
      <Chapter innerRef={at(3)} n="04" title={CHAPTERS[3].t} lede={CHAPTERS[3].l}>
        <Split title="The content model was the real design work">
          <p>
            Discovery said people arrive with a job to do, not a product tree to browse. So pages got types, and types got
            parts. The screens are where that structure shows through.
          </p>
        </Split>

        <div className="dps-showcase">
          <Screen src="/kb/kb-home.jpg" alt="Polarin Docs home with six Choose Your Path cards">
            <Note x="101%" y="46%" point="left" w={170}>six paths, by the job you came to do</Note>
          </Screen>
          <p className="dps-caption">New to Polarin, configure a service, monitor it, find a location, handle billing, or get help.</p>
        </div>

        <div className="dps-showcase">
          <Screen src="/kb/kb-article.jpg" alt="An article page with read time, a type chip, an on-this-page rail and a tip callout">
            <Note x="-22%" y="4%" point="right" w={160}>read time and a type chip</Note>
            <Note x="101%" y="6%" point="left" w={160}>on this page</Note>
            <Note x="-22%" y="70%" point="right" w={160}>a tip callout the old wiki couldn’t hold</Note>
          </Screen>
          <p className="dps-caption">Because a page knows what type it is, it can be filtered, cross-linked and reused, not just read.</p>
        </div>

        <div className="dps-showcase">
          <Screen src="/kb/kb-ticket.jpg" alt="A how-to with numbered steps and an embedded screenshot of the ticket form">
            <Note x="101%" y="30%" point="left" w={170}>each step carries its own screen</Note>
          </Screen>
          <p className="dps-caption">The reader can check what they’re seeing against what they should be seeing.</p>
        </div>

        <div className="dps-showcase">
          <Screen src="/kb/kb-release.jpg" alt="Release notes filtered by year and month, grouped into new features, improvements and fixes">
            <Note x="-22%" y="4%" point="right" w={160}>filter by year and month</Note>
            <Note x="101%" y="44%" point="left" w={170}>features, improvements, fixes, each counted</Note>
          </Screen>
          <p className="dps-caption">Release notes became a type, not a page. The Jira work later writes into this exact shape.</p>
        </div>

        <p className="dps-pull">Nine days became fifteen minutes.</p>

        <Split title="Three tools, three jobs">
          <p>No developer sits between an expert and a published page. The last one needed was the one who built the thing they publish into.</p>
        </Split>
        <Columns items={STACK} />

        <div className="dps-blocks">
          <p className="dps-label">A page is assembled, not written</p>
          <ul>{BLOCKS.map((b) => <li key={b}>{b}</li>)}</ul>
          <p className="dps-caption">Each block is a Strapi component with its own fields and rules, so a page written by someone who has never opened Figma still looks like the rest of the docs.</p>
        </div>
      </Chapter>

      {/* ---------- portable ---------- */}
      <Chapter innerRef={at(4)} n="05" title={CHAPTERS[4].t} lede={CHAPTERS[4].l}>
        <Split title="Everyone said: add a chatbot. We didn’t build one.">
          <p>
            Instead, every page is also a plain markdown file, and one control hands it to whichever assistant the reader
            already trusts. We host no model and index nothing.
          </p>
        </Split>

        <div className="dps-showcase">
          <Screen src="/kb/kb-menu.jpg" alt="The Copy page menu: copy as markdown, view as markdown, download PDF, open in ChatGPT, Claude, Gemini or Perplexity">
            <Note x="-22%" y="14%" point="right" w={160}>every route out of the page, in one menu</Note>
          </Screen>
        </div>

        <Steps items={MD_FLOW} />

        <div className="dps-quote-card">
          <p className="dps-label">What “Copy page” hands you</p>
          <p>
            Could you pull up this Polarin Docs page and get familiar with it? I’ll have questions once you’ve had a look:{' '}
            <em>https://polarin-docs.vercel.app/md/release-notes.html</em>
          </p>
        </div>

        <div className="dps-centered">
          <h3 className="dps-h-center">A page it had never seen, answered in one turn</h3>
          <p>
            Open in Claude, it fetches the markdown twin, reads it, and answers out of it. No training, no embedding, no
            sync job. The link is the context.
          </p>
          <Film src="/kb/kb-llm.mp4" />
        </div>

        <Split title="Why that beats the chatbot">
          <p>Three consequences, not three features.</p>
        </Split>
        <Columns items={WHY} />
      </Chapter>

      {/* ---------- what's next ---------- */}
      <Chapter innerRef={at(5)} n="06" title={CHAPTERS[5].t} lede={CHAPTERS[5].l}>
        <Split title="Sequencing was the decision">
          <p>Structure first, authors second. Making the docs portable only mattered once there was content worth handing to anything.</p>
        </Split>
        <ol className="dps-phases">
          {PHASES.map((ph) => (
            <li key={ph.p} className={ph.soon ? 'soon' : undefined}>
              <span className="p">{ph.p}</span>
              <b>{ph.t}</b>
              <p>{ph.n}</p>
            </li>
          ))}
        </ol>

        <Split title="Designed next: release notes from Jira">
          <p>Engineers already write down what they built. We ask one more question while they still remember.</p>
        </Split>
        <Steps items={JIRA_FLOW} />
        <div className="dps-rewrite">
          <p><span>An engineer types</span>Added centralized alert visibility across all customer services.</p>
          <p className="to"><span>A customer reads</span>Alerts for every service now sit on one screen, and here is where to find it.</p>
        </div>
        <Numbered label="Four rules that keep a generated note honest" items={JIRA_RULES} />
      </Chapter>

      <section className="dps-sec dps-end">
        <Ending
          line="No AI can write an honest article out of an empty field."
          result="So the structure came first: types, owners and verify-by dates. Everything portable or automated is built on top of that."
          screens={['/kb/kb-home.jpg', '/kb/kb-article.jpg', '/kb/kb-release.jpg', '/kb/kb-ticket.jpg', '/kb/kb-menu.jpg', '/kb/kb-home.jpg', '/kb/kb-article.jpg', '/kb/kb-release.jpg', '/kb/kb-ticket.jpg']}
        />
      </section>

      <CaseNav onPrev={onPrev} onNext={onNext} idx={idx} total={total} />
    </div>
  );
}
