import Process from './Process';
import RoleCycler from './RoleCycler';
import { useEffect, useId } from 'react';
import './studio.css';
import AskTile from '../ask/AskTile';
import { caseHref, requestAccess } from '../cases';

/* The black-and-white home page (redesign, Dec 2026).
   One page, built as a mosaic of tiles. It renders on its own, without the
   older pages' header, route line and footer (see App.jsx). Case-study buttons
   open the existing case-study overlays on the Current Project page through
   #/case/<slug>. */

const SKILLS = ['Design', 'Define', 'Prototype', 'Build'];
const study = caseHref;

function Pills({ used }) {
  return (
    <div className="st-pills">
      {SKILLS.filter((s) => used.includes(s)).map((s) => (
        <span key={s} className="st-pill on">{s}</span>
      ))}
    </div>
  );
}

function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

/* in-page jumps are buttons, not #anchors: the site uses hash routing, so
   "#work" would be read as a route. */
function Jump({ to, className, children }) {
  return <button type="button" className={className} onClick={() => scrollToId(to)}>{children}</button>;
}


/* ---------- project scenes: one real screen over an abstract backdrop ---------- */
function Shape({ kind }) {
  const id = useId().replace(/:/g, '');
  const ring = (cx, cy, from, to, step) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => (
    <circle key={i} cx={cx} cy={cy} r={from + i * step} />
  ));
  return (
    <svg className="st-shape" viewBox="0 0 600 400" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <defs>
        <radialGradient id={`g${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="var(--glow)" stopOpacity="1" />
          <stop offset="1" stopColor="var(--glow)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`f${id}`} cx="0.55" cy="0.55" r="0.62">
          <stop offset="0.35" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`m${id}`}><rect width="600" height="400" fill={`url(#f${id})`} /></mask>
        <filter id={`n${id}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.07 0" /></filter>
      </defs>
      <ellipse cx="380" cy="260" rx="300" ry="220" fill={`url(#g${id})`} />
      <g fill="none" stroke="var(--line)" strokeWidth="1">
        {kind === 'rings' && <>{ring(420, 260, 40, 420, 22)}<circle cx="420" cy="260" r="10" fill="var(--line)" /></>}
        {kind === 'sun' && <>{ring(300, 230, 150, 420, 16)}<circle cx="300" cy="230" r="150" fill="var(--disc)" stroke="none" /></>}
        {kind === 'arcs' && Array.from({ length: 18 }, (_, i) => (
          <path key={i} d={`M-20 ${120 + i * 18} C 140 ${60 + i * 18}, 300 ${200 + i * 16}, 620 ${90 + i * 20}`} />
        ))}
        {kind === 'squares' && <>{Array.from({ length: 16 }, (_, i) => <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="400" />)}{Array.from({ length: 11 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 40} x2="600" y2={i * 40} />)}<rect x="360" y="80" width="160" height="160" rx="4" fill="var(--disc)" stroke="none" /></>}
        {kind === 'dots' && Array.from({ length: 21 * 14 }, (_, i) => {
          const x = 15 + (i % 21) * 29; const y = 12 + Math.floor(i / 21) * 29;
          const d = Math.hypot(x - 380, y - 230);
          return <circle key={i} cx={x} cy={y} r={Math.max(1, 5 - d / 70)} fill="var(--line)" stroke="none" />;
        })}
        {kind === 'orbit' && <>{[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx="320" cy="240" rx={120 + i * 46} ry={50 + i * 20} transform="rotate(-14 320 240)" />)}<circle cx="536" cy="168" r="12" fill="var(--line)" stroke="none" /><circle cx="150" cy="300" r="6" fill="var(--line)" stroke="none" /></>}
      </g>
      <rect width="600" height="400" filter={`url(#n${id})`} />
    </svg>
  );
}

function Scene({ src, alt, shape, wide, paper }) {
  return (
    <>
    <Shape kind={shape} />
    <div className={`st-scene ${wide ? 'wide' : ''} ${paper ? 'paper' : ''}`}>
      {paper ? (
        <img className="st-paper" src={src} alt={alt} loading="lazy" />
      ) : (
        <div className="st-browser">
          <div className="st-browser-bar" aria-hidden="true"><i></i><i></i><i></i></div>
          <img src={src} alt={alt} loading="lazy" />
        </div>
      )}
    </div>
    </>
  );
}

// a project tile is clickable as a whole; its button stays the keyboard path
const go = (href) => (e) => {
  if (e.target.closest('a')) return;
  if (href.startsWith('mailto:')) window.location.href = href;
  else if (href.startsWith('http')) window.open(href, '_blank', 'noopener');
  else window.location.hash = href.slice(1);
};

/* career, from the résumé (public/Prashant_Resume.pdf). Each step sits
   higher than the last, so the climb reads before any of the words do. */
const PATH = [
  { when: '2017 – 2021', role: 'Bachelor of Design', org: 'FDDI Noida', note: 'Four years of design school.' },
  { when: '2021 – 2022', role: 'UI/UX Designer', org: 'Peepal Design, Bangalore', note: 'Redesigned three enterprise B2B products for Portico, G+D and PT Vision.', stat: '+28%', statLabel: 'task completion' },
  { when: '2022 – 2024', role: 'Executive UI/UX Designer', org: 'Lightstorm', note: 'First and only designer. Took every Polarin module from 0 to 1 and built its design system.', stat: '40%', statLabel: 'less handoff effort' },
  { when: '2025', role: 'Senior Executive UI/UX Designer', org: 'Lightstorm', note: 'Turned support and customer feedback into requirements; designed the self-serve journeys.', stat: '3×', statLabel: 'self-serve adoption' },
  { when: '2026 – now', role: 'Associate Product Manager', org: 'Lightstorm', note: 'Own the customer and developer portal roadmap, and ship frontend changes myself.', stat: '~50%', statLabel: 'less vendor dependency' },
];

export default function Studio() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('st-on');
    window.scrollTo(0, 0);
    return () => root.classList.remove('st-on');
  }, []);

  return (
    <div className="st">
      <div className="st-g">

        <a href="#/" className="st-t c3" style={{ padding: '28px 40px', fontSize: 19, fontWeight: 600, letterSpacing: '-0.01em' }}>Prashant Kumar</a>
        <nav aria-label="Main" className="st-t c9 st-nav st-hide-m">
          <Jump to="skills">What I do</Jump>
          <Jump to="ask">Ask</Jump>
          <Jump to="work">Work</Jump>
          <Jump to="path">Path</Jump>
          <Jump to="contact">Contact</Jump>
        </nav>

        {/* ---------- hero ---------- */}
        <div className="st-t f c4 st-hero-photo">
          <figure className="st-quote">
            <span className="qm" aria-hidden="true">&ldquo;</span>
            <figcaption className="st-quote-label">Something I hold on to</figcaption>
            <blockquote className="st-quote-text">The interface is never the product. The decision behind it is.</blockquote>
            <span className="qm" aria-hidden="true">&rdquo;</span>
          </figure>
          <div className="halo" aria-hidden="true"></div>
          <img src="/portrait-bw.png" alt="Prashant Kumar" />
        </div>
        <section className="st-t c8 st-hero">
          <div className="st-eyebrow st-in" style={{ animationDelay: '.1s' }}>Lightstorm, Gurugram</div>
          <h1 className="st-display st-in" style={{ marginTop: 18, animationDelay: '.2s' }}>I build for customers.</h1>
          <RoleCycler as="div" className="st-in rc-sub" style={{ marginTop: 4, animationDelay: '.28s' }} />
          <p className="st-in" style={{ marginTop: 8, fontSize: 'clamp(32px, 3.6vw, 52px)', lineHeight: 1.05, fontWeight: 600, letterSpacing: '-0.035em', color: '#AEAEB2', animationDelay: '.35s' }}>All three, every day, at Lightstorm.</p>
          <p className="st-in" style={{ marginTop: 36, fontSize: 19, lineHeight: 1.5, color: '#6E6E73', maxWidth: '28em', animationDelay: '.5s' }}>Four years on Polarin, from its first screen to its roadmap.</p>
          <div className="st-in" style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginTop: 40, animationDelay: '.65s' }}>
            <Jump to="work" className="st-btn dark">See the work</Jump>
            <a href="/Prashant_Resume.pdf" target="_blank" rel="noopener noreferrer" className="st-btn">Download résumé</a>
          </div>
        </section>

        {/* ---------- how I work ---------- */}
        <Process />

        <AskTile />

        {/* ---------- Polarin ---------- */}
        <div id="work" className="st-t c12" style={{ padding: '88px clamp(28px, 6vw, 104px)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '40px 64px' }}>
          <div>
            <h2 className="st-display" style={{ letterSpacing: '-0.05em', lineHeight: 0.95 }}>Polarin.</h2>
            <p style={{ marginTop: 16, fontSize: 21, color: '#6E6E73' }}>One platform. Four years. First screen to roadmap.</p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 56 }}>
            {[['90d→10m', 'Time to provision'], ['3×', 'Self-serve adoption'], ['−40%', 'Dev handoffs']].map(([n, l]) => (
              <div key={l}><div className="st-stat">{n}</div><div style={{ marginTop: 8, fontSize: 14, color: '#6E6E73' }}>{l}</div></div>
            ))}
          </div>
        </div>

        {/* Customer Portal */}
        <div className="st-t f c7 st-proj st-hov" onClick={go(study('Customer Portal'))}>
          <div className="copy">
            <div className="st-eyebrow" style={{ fontSize: 14 }}>Live since 2023</div>
            <h3 style={{ marginTop: 6, fontSize: 40, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1 }}>Customer Portal</h3>
            <p className="st-sub" style={{ marginTop: 12 }}>The self-serve front door.</p>
            <Pills used={['Design', 'Define', 'Build']} />
            <a href={study('Customer Portal')} className="st-btn" style={{ marginTop: 32 }}>View case study</a>
          </div>
          <Scene wide shape="rings" src="/thumbs/portal.webp" alt="Polarin customer portal, connection details" />
        </div>

        {/* Developer Portal */}
        <div className="st-t c5 st-proj st-hov" onClick={go(study('Developer Portal'))}>
          <div className="copy">
            <div className="st-eyebrow" style={{ fontSize: 14 }}>Live with customers</div>
            <h3 style={{ marginTop: 6, fontSize: 40, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1 }}>Developer Portal</h3>
            <p className="st-sub" style={{ marginTop: 12 }}>Our API, turned into a product.</p>
            <Pills used={['Design', 'Define', 'Build']} />
            <a href={study('Developer Portal')} className="st-btn" style={{ marginTop: 32 }}>View case study</a>
          </div>
          <Scene wide shape="arcs" src="/thumbs/devportal.webp" alt="Polarin API developer portal" />
        </div>

        {/* Alert Management */}
        <div className="st-t f c12 st-proj st-hov st-mwd" onClick={go(study('Alert Management'))}>
          <div className="copy">
            <div className="st-eyebrow" style={{ fontSize: 14 }}>A feature on Polarin</div>
            <h3 style={{ marginTop: 6, fontSize: 40, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1 }}>Alert Management</h3>
            <p className="st-sub" style={{ marginTop: 12 }}>For the hours nobody’s looking. 20% increase in VISTA add‑on selection.</p>
            <Pills used={['Design', 'Define']} />
            <a href={study('Alert Management')} className="st-btn" style={{ marginTop: 28 }}>View case study</a>
          </div>
          <Scene wide shape="sun" src="/thumbs/alerts.webp" alt="Polarin alert rules and the create alert panel" />
        </div>

        {/* Invoice */}
        <div className="st-t c4 st-trio st-hov" onClick={go(study('Invoice Design'))}>
          <div className="copy">
            <div className="st-eyebrow" style={{ fontSize: 14 }}>Live</div>
            <h3 className="st-h3" style={{ marginTop: 6, fontSize: 40, letterSpacing: '-0.04em', lineHeight: 1 }}>Invoice Design</h3>
            <p className="st-sub" style={{ marginTop: 12 }}>Complex billing, made readable.</p>
            <Pills used={['Design']} />
            <div className="cta"><a href={study('Invoice Design')} className="st-btn">View case study</a></div>
          </div>
          <Scene shape="sun" paper src="/thumbs/invoice.webp" alt="Polarin tax invoice" />
        </div>

        {/* Knowledge Base */}
        <div className="st-t f c4 st-trio st-hov" onClick={go(study('Knowledge Base'))}>
          <div className="copy">
            <div className="st-eyebrow" style={{ fontSize: 14 }}>Phase 1 live</div>
            <h3 className="st-h3" style={{ marginTop: 6, fontSize: 40, letterSpacing: '-0.04em', lineHeight: 1 }}>Knowledge Base</h3>
            <p className="st-sub" style={{ marginTop: 12 }}>Docs without the engineering queue.</p>
            <Pills used={['Design', 'Build']} />
            <div className="cta"><a href={study('Knowledge Base')} className="st-btn">View case study</a></div>
          </div>
          <Scene shape="squares" src="/thumbs/kb.webp" alt="Polarin knowledge base" />
        </div>

        {/* AI Assistance */}
        <div className="st-t c4 st-trio st-hov" onClick={go(requestAccess('Polarin AI Assistance'))}>
          <div className="copy">
            <div className="st-eyebrow" style={{ fontSize: 14 }}>In build</div>
            <h3 className="st-h3" style={{ marginTop: 6, fontSize: 40, letterSpacing: '-0.04em', lineHeight: 1 }}>Polarin AI Assistance</h3>
            <p className="st-sub" style={{ marginTop: 12 }}>Answers with evidence, not guesses.</p>
            <Pills used={['Design', 'Define', 'Prototype']} />
            <div className="cta"><a href={requestAccess('Polarin AI Assistance')} className="st-btn"><svg width="12" height="13" viewBox="0 0 12 13" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" style={{ marginRight: 8, verticalAlign: -1 }}><rect x="1" y="6" width="10" height="6.5" rx="1.5" /><path d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2" /></svg>Request access</a></div>
          </div>
          <Scene shape="dots" src="/thumbs/ai.webp" alt="Polarin AI assistant answering an SLA question" />
        </div>

        {/* ---------- Move With Design + Path ---------- */}
        <a href="https://movewithdesign.in" target="_blank" rel="noopener noreferrer" className="st-t f c12 st-proj st-hov st-mwd">
          <div className="copy">
            <div className="st-eyebrow" style={{ fontSize: 14 }}>On the side, built solo</div>
            <h3 style={{ marginTop: 6, fontSize: 40, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1 }}>Move With Design</h3>
            <p className="st-sub" style={{ marginTop: 12 }}>Brand, curriculum, platform. Hundreds of students.</p>
            <Pills used={['Design', 'Define', 'Prototype', 'Build']} />
            <span className="st-btn" style={{ marginTop: 28 }}>Visit movewithdesign.in</span>
          </div>
          <Scene wide shape="orbit" src="/thumbs/mwd.webp" alt="Move With Design home page" />
        </a>
        <section id="path" className="st-t c12 st-path">
          <div className="st-path-head">
            <h2 className="st-h2">Path</h2>
            <p>Designer to product owner. Promoted twice at Lightstorm in three years.</p>
            <a href="/Prashant_Resume.pdf" target="_blank" rel="noopener noreferrer" className="st-btn">Download résumé</a>
          </div>
          <ol className="st-stairs">
            {PATH.map((s, i) => (
              <li key={s.role} className={i === PATH.length - 1 ? 'now' : undefined} style={{ '--step': i }}>
                <div className="st-step-text">
                  <span className="st-step-when">{s.when}</span>
                  <b>{s.role}</b>
                  <span className="st-step-org">{s.org}</span>
                  <p>{s.note}</p>
                </div>
                <div className="st-step-bar">
                  {s.stat ? <span className="st-step-stat"><b>{s.stat}</b>{s.statLabel}</span> : null}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- contact ---------- */}
        <section id="contact" className="st-t c12" style={{ padding: '64px 48px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <svg aria-hidden="true" width="56" height="50" viewBox="0 0 56 50" fill="none" stroke="#1D1D1F" strokeWidth="2.5" strokeLinejoin="round"><path d="M4 4h48v32H24l-10 10v-10H4z" /><path d="M14 16h28M14 24h18" /></svg>
          <h2 style={{ marginTop: 20, fontSize: 'clamp(44px, 5vw, 72px)', fontWeight: 600, letterSpacing: '-0.05em', lineHeight: 1 }}>Let's talk.</h2>
          <p style={{ marginTop: 18, fontSize: 18, lineHeight: 1.55, color: '#6E6E73', maxWidth: '26em' }}>Building something where design, product and shipping should be one job? I'd like to hear about it.</p>
          <a href="mailto:prashant.kumar3058@gmail.com" className="st-btn dark" style={{ marginTop: 32 }}>Email me</a>
          <div style={{ marginTop: 20, fontSize: 15, color: '#6E6E73' }}>prashant.kumar3058@gmail.com</div>
        </section>

        <a href="https://www.linkedin.com/in/prashant-kumar100/" target="_blank" rel="noopener noreferrer" className="st-t c4 st-social">LinkedIn</a>
        <a href="https://github.com/prashant-designs" target="_blank" rel="noopener noreferrer" className="st-t c4 st-social">GitHub</a>
        <a href="https://www.behance.net/NAYA_DESIGN" target="_blank" rel="noopener noreferrer" className="st-t c4 st-social">Behance</a>
        <div className="st-t f c12" style={{ padding: 24, textAlign: 'center', fontSize: 14, color: '#6E6E73' }}>© 2026 Prashant Kumar</div>

      </div>
    </div>
  );
}
