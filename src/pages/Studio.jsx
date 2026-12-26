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

const Check = ({ size = 14, color = '#FFF' }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" stroke={color} strokeWidth="2" aria-hidden="true"><path d="M2 7l3.5 3.5L12 4" /></svg>
);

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

        {/* ---------- skills ---------- */}
        <div id="skills" className="st-t f c6 st-design">
          <div className="shadow" aria-hidden="true"></div>
          <div className="sheet" aria-hidden="true">
            <div className="st-sk" style={{ padding: 16 }}>
              <div className="st-k10">Button</div>
              <div style={{ position: 'relative', marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span style={{ height: 36, borderRadius: 8, background: '#1D1D1F', color: '#FFF', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Place order</span>
                <span style={{ height: 36, borderRadius: 8, border: '1.5px solid #1D1D1F', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>Save draft</span>
                <span style={{ height: 36, borderRadius: 8, color: '#6E6E73', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Cancel</span>
                <span className="st-sel"><i style={{ left: -3, top: -3 }}></i><i style={{ right: -3, top: -3 }}></i><i style={{ left: -3, bottom: -3 }}></i><i style={{ right: -3, bottom: -3 }}></i></span>
              </div>
            </div>
            <div className="st-sk" style={{ padding: 16, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div className="st-k10">Type</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span style={{ fontSize: 54, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1 }}>Aa</span>
                <span style={{ fontSize: 22, fontWeight: 500, letterSpacing: '-0.02em' }}>Aa</span>
                <span style={{ fontSize: 13 }}>Aa</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#6E6E73' }}><span>Display 56</span><span>Title 24</span><span>Body 16</span></div>
            </div>
            <div className="st-sk" style={{ padding: 16 }}>
              <div className="st-k10">Tokens</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 6, marginTop: 12 }}>
                {['#1D1D1F', '#6E6E73', '#D2D2D7', '#F5F5F7'].map((c) => (
                  <span key={c} style={{ aspectRatio: '1', borderRadius: 8, background: c, boxShadow: 'inset 0 0 0 1px #E5E5EA' }}></span>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 9, color: '#6E6E73' }}><span>ink</span><span>grey</span><span>line</span><span>fill</span></div>
            </div>
            <div className="st-sk" style={{ padding: 16 }}>
              <div className="st-k10">Port card</div>
              <div style={{ marginTop: 10, border: '1px solid #E5E5EA', borderRadius: 10, padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span><span style={{ display: 'block', fontSize: 12, fontWeight: 600 }}>DEL-01</span><span style={{ display: 'block', fontSize: 10, color: '#6E6E73' }}>10 Gbps</span></span>
                <span className="st-tog"><b></b></span>
              </div>
              <div style={{ marginTop: 8, display: 'flex', gap: 6 }}>
                <span style={{ flex: 1, height: 5, borderRadius: 3, background: '#1D1D1F' }}></span>
                <span style={{ flex: 1, height: 5, borderRadius: 3, background: '#1D1D1F' }}></span>
                <span className="st-fill" style={{ flex: 1, height: 5, borderRadius: 3, background: '#D2D2D7', overflow: 'hidden' }}><b></b></span>
              </div>
            </div>
          </div>
          <div className="label">
            <div className="st-eyebrow">Mostly</div>
            <div style={{ marginTop: 6, fontSize: 72, fontWeight: 600, letterSpacing: '-0.05em', lineHeight: 0.95 }}>Design</div>
            <div style={{ marginTop: 16, fontSize: 15, lineHeight: 1.5, color: '#6E6E73' }}>Systems, flows and interfaces.</div>
          </div>
        </div>

        <div className="st-t c2 st-skill">
          <div className="name">Define</div>
          <div className="st-sk" style={{ padding: 16 }} aria-hidden="true">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, fontWeight: 700 }}>PRD</span>
              <span style={{ fontSize: 9, fontWeight: 600, padding: '2px 7px', borderRadius: 999, background: '#F5F5F7', color: '#6E6E73' }}>v2</span>
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, marginTop: 8 }}>Live order status</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 14, fontSize: 11 }}>
              {['Problem', 'Users', 'Success metric', 'Acceptance'].map((t, i) => (
                <span key={t} className="st-ck"><b style={{ animationDelay: `${0.2 + i * 0.6}s` }}>✓</b>{t}</span>
              ))}
            </div>
          </div>
          <div className="note">Specs engineers build from.</div>
        </div>

        <div className="st-t f c2 st-skill">
          <div className="name">Prototype</div>
          <div aria-hidden="true" style={{ alignSelf: 'center', position: 'relative', width: 132, height: 236, borderRadius: 26, background: '#1D1D1F', padding: 6, boxSizing: 'border-box', boxShadow: '0 24px 40px -22px rgba(0,0,0,.5)' }}>
            <div style={{ position: 'relative', height: '100%', borderRadius: 20, background: '#FFF', overflow: 'hidden', padding: '22px 10px 10px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 7 }}>
              <span style={{ position: 'absolute', top: 6, left: '50%', marginLeft: -18, width: 36, height: 9, borderRadius: 5, background: '#1D1D1F' }}></span>
              <span style={{ fontSize: 10, fontWeight: 700 }}>New port</span>
              <span style={{ height: 26, borderRadius: 7, border: '1px solid #E5E5EA' }}></span>
              <span style={{ height: 26, borderRadius: 7, border: '1px solid #E5E5EA' }}></span>
              <span style={{ height: 26, borderRadius: 7, border: '1.5px solid #1D1D1F', fontSize: 9, display: 'flex', alignItems: 'center', padding: '0 8px' }}>10 Gbps</span>
              <span className="st-pbtn">Order port</span>
              <span className="st-pok">
                <span style={{ width: 34, height: 34, borderRadius: '50%', background: '#1D1D1F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={16} /></span>
                <span style={{ fontSize: 10, fontWeight: 700, marginTop: 8 }}>Port is live</span>
              </span>
              <span className="st-tap"></span>
            </div>
          </div>
          <div className="note">Working software, week one.</div>
        </div>

        <div className="st-t k c2 st-skill">
          <div className="name">Build</div>
          <div aria-hidden="true" style={{ background: '#1D1D1F', boxShadow: '0 0 0 1px #333', borderRadius: 12, overflow: 'hidden' }}>
            <div style={{ display: 'flex', gap: 5, padding: '10px 12px', borderBottom: '1px solid #333' }}>
              {[0, 1, 2].map((i) => <span key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: '#424245' }}></span>)}
            </div>
            <div className="st-mono" style={{ padding: '14px 12px', fontSize: 11, lineHeight: 1.8 }}>
              <span className="st-ty" style={{ animationDelay: '.2s' }}>&lt;Timeline</span><br />
              <span className="st-ty" style={{ animationDelay: '1s' }}>{'  order={o}'}</span><br />
              <span className="st-ty" style={{ animationDelay: '1.8s' }}>{'  live />'}</span><br />
              <span className="st-ty" style={{ animationDelay: '2.6s', color: '#86868B' }}>$ git push</span>
            </div>
            <div className="st-dep">✓ Deployed</div>
          </div>
          <div className="note">Frontend, shipped myself.</div>
        </div>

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

        {/* Invoice */}
        <div className="st-t c5 st-proj st-hov" onClick={go(study('Invoice Design'))}>
          <div className="copy">
            <div className="st-eyebrow" style={{ fontSize: 14 }}>Live</div>
            <h3 style={{ marginTop: 6, fontSize: 40, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1 }}>Invoice Design</h3>
            <p className="st-sub" style={{ marginTop: 12 }}>Complex billing, made readable.</p>
            <Pills used={['Design']} />
            <a href={study('Invoice Design')} className="st-btn" style={{ marginTop: 32 }}>View case study</a>
          </div>
          <Scene wide shape="sun" paper src="/thumbs/invoice.webp" alt="Polarin tax invoice" />
        </div>

        {/* Developer Portal */}
        <div className="st-t c4 st-trio st-hov" onClick={go(study('Developer Portal'))}>
          <div className="copy">
            <div className="st-eyebrow" style={{ fontSize: 14 }}>Live with customers</div>
            <h3 className="st-h3" style={{ marginTop: 6, fontSize: 40, letterSpacing: '-0.04em', lineHeight: 1 }}>Developer Portal</h3>
            <p className="st-sub" style={{ marginTop: 12 }}>Our API, turned into a product.</p>
            <Pills used={['Design', 'Define', 'Build']} />
            <div className="cta"><a href={study('Developer Portal')} className="st-btn">View case study</a></div>
          </div>
          <Scene shape="arcs" src="/thumbs/devportal.webp" alt="Polarin API developer portal" />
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
