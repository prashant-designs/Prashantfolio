/* Everything the ask page knows. One list, used twice:
   - api/ask.js puts `facts` in the AI's instructions, so it can only answer
     from what is written here
   - the page uses the rest: the proof it opens beside an answer, and `say`,
     the prepared answer shown when the AI is off or over its limit

   Everything here is already public on the site or in the résumé. Keep it that
   way: no API limits, prices or email wording from the Developer Portal, and
   nothing from the AI Assistance case study beyond its tile on the home page.

   study/at  the case study, and which of its sections the proof opens
   src/box   a real screen, and the part of it to select (percent of the image)
   rows      proof that reads better as words than as a screen
   card      which thumbnail stands for it in the fan
   keys      words that point here when there is no AI; a trailing * matches
             any ending, two words joined by + must both be asked */

const PORTAL = { study: 'customer-portal', of: 'Customer Portal', card: 'portal' };
const INVOICE = { study: 'invoice', of: 'Invoice Design', card: 'invoice' };
const DEV = { study: 'developer-portal', of: 'Developer Portal', card: 'devportal' };
const KB = { study: 'knowledge-base', of: 'Knowledge Base', card: 'kb' };

export const PROOF = [
  {
    id: 'portal', ...PORTAL, at: 0, title: 'The self-serve front door', stat: '90 days to 10 minutes', statLabel: 'to order a connection',
    src: '/journey/jr-portal.jpg', size: [1600, 885], box: [36.8, 11.5, 30, 16.5], tag: 'Live since 2023',
    keys: 'customer+portal polarin platform naas 0-to-1 zero scratch lightstorm telecom network* enterprise b2b saas biggest best proud*',
    say: 'Prashant was Lightstorm’s first designer and took Polarin, its network platform, from a name on a whiteboard to a live product. Ordering a connection used to take about 90 days. It now takes about 10 minutes. [[portal]]',
    facts: 'Polarin is Lightstorm’s Network-as-a-Service platform, live since 2023. Prashant was the first and only designer, started in 2022 with no telecom background, and designed every customer portal module from 0 to 1. Team: 1 designer, 3 PMs, 12 developers. Before it, one datacenter-to-cloud connection took about 90 days, 5+ vendors, and paper forms with a 34% error rate. Now it takes about 10 minutes, self-serve.',
    next: ['How was the ordering flow designed?', 'What changed after launch?'],
  },
  {
    id: 'research', ...PORTAL, at: 1, title: 'Four platforms, audited', stat: '4 months', statLabel: 'embedded with network architects',
    rows: [['Megaport', 'Not in India'], ['Console Connect', 'Not in India'], ['PacketFabric', 'Not in India'], ['Equinix Fabric', 'Limited in India'], ['Polarin', 'Native, fully self-serve']],
    keys: 'research* discover* interview* audit* competitor* user+research learn+domain stakeholder*',
    say: 'With no template to copy, Prashant spent four months with the network architects, interviewed sales and operations, and audited four global platforms feature by feature. Every gap became a requirement. [[research]]',
    facts: 'Research for the customer portal: 4 months embedded with network architects, interviews with sales and ops, public filings and pricing pages, and a feature-by-feature audit of Megaport, Console Connect, PacketFabric and Equinix Fabric. Gaps found became features: live monitoring, plan upgrades without a ticket, flexible payment terms, GST-ready multi-location billing, an API sandbox and assisted ordering for sales.',
    next: ['How was the ordering flow designed?', 'How did research shape the docs?'],
  },
  {
    id: 'ordering', ...PORTAL, at: 3, title: 'Six questions, one guided path', stat: '4 steps', statLabel: 'the same for every product',
    src: '/dci-form-steps.png', size: [1400, 771], box: [32.1, 25.9, 65.7, 19.5], tag: 'The answer sits beside the question',
    keys: 'order* flow* journey* ux interaction* form* checkout complex* simplif* usability test*',
    say: 'Prashant turned a network order into the same four guided steps for every product, with live availability and the price always in view. Customers answer in plain words, and engineering still gets everything it needs. [[ordering]]',
    facts: 'Ordering flow: buyers arrive with six questions (location, bandwidth, term, cost, billing, payment). Network engineering, delivery and sales each need technical, legal and lead-time data too. The solution is one four-step form reused for every product, with live inventory beside the bandwidth field and a price summary on screen the whole time. User testing led to plain language, visible price and actionable states.',
    next: ['What changed after launch?', 'Is there a design system behind it?'],
  },
  {
    id: 'running', ...PORTAL, at: 4, title: 'One list, one service, four tabs', stat: '17 services', statLabel: 'and which ones need you',
    src: '/services-overview.png', size: [1600, 885], box: [37, 60.5, 60.3, 16], tag: 'Health, with a timestamp',
    keys: 'dashboard* monitor* data+heavy operat* performance table* status',
    say: 'Once a connection is live, the question becomes “which one is down?”. Prashant designed one list with four tabs: overview, performance, subscription and invoices, so the answer is never more than a click away. [[running]]',
    facts: 'Service management screens: a persistent list of services counted by state, and four tabs per service (overview, performance, subscription, invoices and payments). Health figures carry a timestamp; traffic can be charted and exported so an IT manager can prove uptime.',
    next: ['How was the ordering flow designed?', 'How do customers read their bill?'],
  },
  {
    id: 'system', ...PORTAL, at: 5, title: 'The Polarin design system', stat: '40% less', statLabel: 'design-to-development handoff effort',
    src: '/journey/jr-ds.jpg', size: [1600, 937], box: [7.5, 4, 28, 28], tag: 'Tokens, components, patterns',
    keys: 'design+system* token* component* figma visual ui library consisten* scale* handoff*',
    say: 'Yes. Prashant built the Polarin design system in month one: tokens, components and patterns used on every surface. It cut design-to-development handoff effort by 40%, and it’s how one designer kept up with the whole platform. [[system]]',
    facts: 'Prashant created the Polarin design system (tokens, components, patterns) in month one. Used across every product surface; cut design-to-development handoff effort by 40%. A new product needs one step’s fields, not a new design.',
    next: ['Does Prashant write code?', 'What changed after launch?'],
  },
  {
    id: 'impact', ...PORTAL, at: 6, title: 'What moved', stat: '9.1 CSAT', statLabel: 'up from 6.2',
    rows: [['Onboarding', '95% faster, days to 15 minutes'], ['Self-serve adoption', '3× growth'], ['Handoff effort', '40% less'], ['Customer satisfaction', '6.2 to 9.1'], ['Vendor dependency', 'About 50% less']],
    keys: 'impact* result* metric* outcome* number* kpi* business change* launch* measur* growth success* achiev* accomplish* csat satisfaction',
    say: 'On Polarin, onboarding got 95% faster, self-serve adoption grew 3×, and customer satisfaction rose from 6.2 to 9.1. Prashant shipping frontend changes directly also cut vendor dependency by about half. [[impact]]',
    facts: 'Results at Lightstorm: onboarding from 5–7 days to 15 minutes (95% faster); 3× growth in self-serve adoption; 40% less handoff effort; CSAT from 6.2 to 9.1; ~50% less outsourced vendor dependency. Earlier, at Peepal Design: +28% task completion and 35% lower drop-off. No launch numbers are published for the Developer Portal.',
    next: ['Which project shows product thinking?', 'What’s the career path so far?'],
  },
  {
    id: 'invoice', ...INVOICE, at: 2, title: 'One invoice, two readers', stat: '3 pages', statLabel: 'one job each',
    src: '/invoice/page1.png', size: [2960, 2444], box: [0.5, 48, 69.5, 18], tag: 'What do I owe?', paper: true,
    keys: 'invoice* bill* finance* gst tax payment* pdf print information+design',
    say: 'Finance couldn’t approve the old bill without cross-checking, and customers couldn’t tell why it changed. Prashant split it into three pages, one job each: what you owe, what for, and why it changed. It’s live on every bill. [[invoice]]',
    facts: 'Invoice redesign, live on every Polarin bill, shipped by the BRM team. Page 1: what do I owe and where do I pay. Page 2: what am I being charged for. Page 3, an annexure: why did my charges change. It had to hold every product, contract length, billing rhythm, payment split, mid-month change, currency and Indian GST variant.',
    next: ['Which project was the most complex?', 'What changed after launch?'],
  },
  {
    id: 'requirements', ...DEV, at: 0, title: 'From a request to a requirement', stat: '3 sources', statLabel: 'one product document',
    rows: [['Customers', '“Can our tool read your data?”'], ['Swagger', 'Hundreds of calls, not grouped'], ['Our own teams', 'Keep tests off the network'], ['The result', 'One document to build from']],
    keys: 'requirement* prd* spec* discovery stakeholder* user+stor* acceptance define* defin*',
    say: 'A few customers asked for API access. Prashant marked up what customers, the existing Swagger list and internal teams were saying, and turned it into one product document everyone could build from. [[requirements]]',
    facts: 'Developer Portal requirement: network engineers watch one monitoring screen 24/7 and Polarin was not on it, so a few customers asked for API access. Prashant combined three sources (customers, the existing Swagger list, internal engineering, customer experience and sales teams) into one PRD. Prashant owns PRDs, user stories, acceptance criteria and sprint and release planning.',
    next: ['How was it priced?', 'Has Prashant shipped an API product?'],
  },
  {
    id: 'market', ...DEV, at: 1, title: 'Benchmarks, then the price', stat: 'Free to call', statLabel: 'charge for the network, not for asking',
    rows: [['Megaport', 'A copy of the network to test on'], ['Stripe', 'Docs anyone can read first'], ['Twilio', 'Test keys that act like real ones']],
    keys: 'pric* market* strateg* competit* benchmark* commercial business+model monetis* monetiz*',
    say: 'Prashant looked at Megaport in the same domain, then Stripe and Twilio outside it, and took one idea from each. The pricing followed: charge for the network, not for asking, so API calls are free and only constant monitoring is paced. [[market]]',
    facts: 'Developer Portal market and pricing: benchmarked Megaport (resettable copy of the network), Stripe (open docs) and Twilio (test credentials). Pricing principle: charge for the network, not for API calls; round-the-clock monitoring has a fair-use allowance. Exact limits and prices are not public.',
    next: ['Has Prashant shipped an API product?', 'Who else worked on it?'],
  },
  {
    id: 'api', ...DEV, at: 2, title: 'The API, turned into a product', stat: '236 calls', statLabel: 'grouped into nine modules',
    src: '/dp/dp-ref.jpg', size: [2600, 1437], box: [60, 28.5, 34.6, 70], tag: 'Run it, don’t just read it',
    keys: 'api* developer* technical integrat* product+think* product+manag* own* roadmap* complex+project pm apm tpm platform',
    say: 'Yes. The Polarin Developer Portal is live with customers. Prashant took it from a customer’s question to a product: requirements, market, pricing and frontend, then UAT, launch, demos and sales training. It groups 236 API calls into nine modules. [[api]]',
    facts: 'Polarin Developer Portal, live with customers. Prashant took it end to end: requirements, market, pricing, product definition, frontend, UAT, production, customer demos, sales training. 236 API calls that sat ungrouped in Swagger became nine modules by job: sign in, order, change, monitor, invoices, subscriptions, support, team, locations. Onboarding and KYC stay on Polarin; customers create one key themselves and put it in their own system; API actions show up in the portal. It is upselling into existing accounts.',
    next: ['Who built the frontend?', 'How was it priced?'],
  },
  {
    id: 'frontend', ...DEV, at: 3, title: 'Designed and coded by Prashant', stat: 'Every screen', statLabel: 'from Figma to frontend',
    src: '/dp/dp-welcome.jpg', size: [2600, 1437], box: [18.7, 10.5, 79.2, 41.5], tag: 'Built with Claude Code',
    keys: 'code* coding frontend front-end build* built engineer* develop* react ship* claude cursor vibe git* vercel program*',
    say: 'Yes, frontend. Prashant structured the Developer Portal in Figma, then built every screen with Claude Code, without waiting for an engineering slot. Prashant also ships frontend changes to production at Lightstorm. The dev team built the layers underneath. [[frontend]]',
    facts: 'Prashant builds frontends with Claude Code, VS Code, GitHub and Vercel. Built the Developer Portal frontend and the Knowledge Base portal, and deploys frontend changes to production at Lightstorm, cutting vendor dependency by ~50%. This portfolio site is on GitHub. Backend, gateway and sandbox work was done by the dev team; no backend experience is claimed.',
    next: ['How does Prashant use AI?', 'Who else worked on it?'],
  },
  {
    id: 'release', ...DEV, at: 4, title: 'Released together', stat: 'UAT to sales', statLabel: 'and every step between',
    src: '/dp/dp-prod.jpg', size: [2600, 1437], box: [88.8, 2.4, 9.8, 4], tag: 'Live in production',
    keys: 'team* collaborat* cross-functional work+with uat release* demo* sales train* lead* leadership stakeholder* else+worked manage*',
    say: 'Prashant brought the requirements and the frontend, and the dev team wired it to the real platform. They tested it in UAT and moved it to production. Then Prashant demoed it to customers and trained the sales team. [[release]]',
    facts: 'Developer Portal release: Prashant brought requirements and frontend; the dev team built the gateway, sandbox and platform layers. Tested in UAT, moved to production, demoed to customers by Prashant, who then trained the sales team. At Lightstorm Prashant leads sprint and release planning with engineering and aligns product, engineering, operations and leadership. People management of a team is not stated anywhere.',
    next: ['What’s the career path so far?', 'What changed after launch?'],
  },
  {
    id: 'docs', ...KB, at: 3, title: 'Docs without the engineering queue', stat: '9 days to 15 min', statLabel: 'to publish a correction',
    src: '/kb/kb-article.jpg', size: [2600, 1437], box: [17.3, 71, 66, 6], tag: 'A block the old wiki couldn’t hold',
    keys: 'knowledge+base docs documentation content* wiki* strapi cms information+architecture migrat* shape+docs',
    say: 'Fixing one word in the Polarin docs used to take nine days. After interviews, 1.2k support tickets and a 340-page audit, Prashant gave the content a structure, rebuilt it on Strapi and coded the portal. Now it takes 15 minutes. [[docs]]',
    facts: 'Knowledge Base, phase 1 live. A one-word fix took nine days because publishing needed a developer. Discovery: 18 stakeholder interviews, 1.2k support tickets clustered, 90 days of search logs, 340 pages audited. Moved from Wiki.js to self-hosted Strapi (data residency ruled out Contentful and Sanity). Prashant did the structure, design and build. Experts now publish in 15 minutes.',
    next: ['How does Prashant use AI?', 'Does Prashant write code?'],
  },
  {
    id: 'ai-docs', ...KB, at: 4, title: 'Every page, readable by any assistant', stat: 'No chatbot', statLabel: 'the reader brings their own',
    src: '/kb/kb-menu.jpg', size: [2600, 1437], box: [24.2, 13, 15.2, 44], tag: 'Every route out of the page',
    keys: 'ai artificial llm* gpt chatgpt claude prompt* assistant* automat* genai machine',
    say: 'In two ways. Prashant builds with it, writing production frontends with Claude Code. And Prashant designs for it: every Polarin docs page also exists as plain markdown, so readers can open it in whichever assistant they trust. [[ai-docs]] A separate project, Polarin AI Assistance, is in build. [[ai-assist]]',
    facts: 'AI in Prashant’s work: builds prototypes and production frontends with Claude Code; in the Knowledge Base, chose not to build a chatbot, and gave every page a markdown twin with a Copy page menu for ChatGPT, Claude, Gemini and Perplexity. Release notes generated from Jira with human approval are designed, not yet built.',
    next: ['What is Polarin AI Assistance?', 'Who built the frontend?'],
  },
  {
    id: 'ai-assist', of: 'Polarin AI Assistance', card: 'ai', mail: true, title: 'Answers with evidence, not guesses', stat: 'In build', statLabel: 'shared on request',
    src: '/thumbs/ai.webp', size: [1800, 972], box: [25.5, 4, 53, 28], tag: 'The answer, then the evidence',
    keys: 'ai+assistance polarin+ai conversational copilot agent* chatbot*',
    say: 'Polarin AI Assistance answers questions about a customer’s network with evidence, not guesses. It’s still in build, and Prashant shares the case study on request. [[ai-assist]]',
    facts: 'Polarin AI Assistance: in build; Prashant works on design, definition and prototype. It answers network questions, such as whether ports met their SLA, with evidence. The case study is private and shared on request by email. Nothing more is public.',
    next: ['How does Prashant use AI?', 'How can I contact Prashant?'],
  },
  {
    id: 'mwd', of: 'Move With Design', card: 'mwd', link: 'https://movewithdesign.in', title: 'Built solo, on the side', stat: 'Hundreds', statLabel: 'of students',
    src: '/thumbs/mwd.webp', size: [1800, 1125], box: [29.5, 30, 41, 32], tag: 'Brand, curriculum, platform',
    keys: 'side+project* move+with+design teach* mentor* student* course* brand* founder* solo learning education+platform own+product entrepreneur*',
    say: 'Move With Design is Prashant’s own learning platform, built solo: the brand, the curriculum and the platform itself. Hundreds of students have learned with it. [[mwd]]',
    facts: 'Move With Design (movewithdesign.in): a side project built solo by Prashant, covering brand, curriculum and platform, with hundreds of students.',
    next: ['Does Prashant write code?', 'What’s the career path so far?'],
  },
  {
    id: 'path', of: 'Path', card: null, home: 'path', title: 'Designer to product owner', stat: '2 promotions', statLabel: 'in about three years at Lightstorm',
    rows: [['2026, now', 'Associate Product Manager'], ['2025', 'Senior Executive UI/UX Designer'], ['2022 to 2024', 'Executive UI/UX Designer'], ['2021 to 2022', 'UI/UX Designer, Peepal Design'], ['2017 to 2021', 'Bachelor of Design, FDDI Noida']],
    keys: 'career* path experience* year* job* role* background history promot* company compan* resume résumé cv peepal senior* education degree study studied college certif* who+is about+prashant yourself currently current',
    say: 'Prashant is an Associate Product Manager at Lightstorm with 5+ years in enterprise B2B. They joined in 2022 as the first designer and were promoted twice. Before that came Peepal Design and a Bachelor of Design from FDDI Noida. [[path]]',
    facts: 'Career: Bachelor of Design, FDDI Noida (2017–2021). UI/UX Designer, Peepal Design, Bangalore (Sep 2021–Oct 2022): redesigned three enterprise B2B products for Portico, G+D and PT Vision. Lightstorm, Gurugram (Oct 2022–present): Executive UI/UX Designer, then Senior Executive UI/UX Designer (Jan 2025), then Associate Product Manager (Jan 2026–now), owning the developer and customer portal roadmap. 5+ years of experience. Certification: UX-PM Level 1 and 2 (UXPA-aligned).',
    next: ['What are Prashant’s strongest skills?', 'What changed after launch?'],
  },
  {
    id: 'skills', of: 'What I do', card: null, home: 'skills', title: 'Design, define, prototype, build', stat: 'All four', statLabel: 'on the same product',
    rows: [['Design', 'Systems, flows, interfaces'], ['Define', 'Strategy, roadmaps, PRDs'], ['Prototype', 'Working software, early'], ['Build', 'Frontend, shipped to production'], ['Tools', 'Figma, Claude, VS Code, Jira']],
    keys: 'skill* strength* strong* good+at tool* stack software what+can what+does capab* expert* hire why',
    say: 'Prashant designs, defines, prototypes and builds, often on the same product. That means design systems and flows, roadmaps and PRDs, and frontend shipped to production. [[skills]] The Developer Portal shows all of it in one place. [[api]]',
    facts: 'Skills. Product: strategy, roadmaps, PRDs, user stories, acceptance criteria, OKRs, customer discovery, sprint and release planning, stakeholder management, analytics. Build: 0-to-1 development, AI-assisted prototyping, frontend deployment. Design: UX strategy, design systems, user flows, interaction design, usability. Tools: Claude, Cursor, Lovable, VS Code, GitHub, Vercel, AWS, Jira, Confluence, Productboard, Figma, Figma Make, Spline, After Effects, LottieFiles.',
    next: ['Has Prashant shipped an API product?', 'Is there a design system?'],
  },
  {
    id: 'contact', of: 'Contact', card: null, home: 'contact', title: 'Talk to Prashant', stat: 'Email', statLabel: 'is the best way',
    rows: [['Email', 'prashant.kumar3058@gmail.com'], ['LinkedIn', 'in/prashant-kumar100'], ['Based in', 'Gurugram / New Delhi, India']],
    keys: 'contact* email mail reach talk connect linkedin location based where+based live call meet',
    say: 'Email is the best way: prashant.kumar3058@gmail.com. Prashant is based in Gurugram / New Delhi, India, and is on LinkedIn too. [[contact]]',
    facts: 'Contact: prashant.kumar3058@gmail.com, LinkedIn in/prashant-kumar100, GitHub prashant-designs, Behance NAYA_DESIGN. Based in Gurugram / New Delhi, India. Salary, notice period, availability, relocation and visa status are not on this site: suggest emailing.',
    next: ['What are Prashant’s strongest skills?', 'What’s the career path so far?'],
  },
];

export const byId = Object.fromEntries(PROOF.map((p) => [p.id, p]));
