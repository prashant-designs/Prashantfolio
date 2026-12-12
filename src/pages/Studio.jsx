import { useEffect } from 'react';
import './studio.css';
import { caseHref } from '../cases';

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
      {SKILLS.map((s) => (
        <span key={s} className={`st-pill ${used.includes(s) ? 'on' : ''}`}>{s}</span>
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

// a project tile is clickable as a whole; its button stays the keyboard path
const go = (href) => (e) => {
  if (e.target.closest('a')) return;
  if (href.startsWith('http')) window.open(href, '_blank', 'noopener');
  else window.location.hash = href.slice(1);
};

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
          <Jump to="work">Work</Jump>
          <Jump to="path">Path</Jump>
          <Jump to="contact">Contact</Jump>
        </nav>

        {/* ---------- hero ---------- */}
        <div className="st-t f c4 st-hero-photo">
          <div className="halo" aria-hidden="true"></div>
          <img src="/portrait-bw.png" alt="Prashant Kumar" />
        </div>
        <section className="st-t c8 st-hero">
          <div className="st-eyebrow st-in" style={{ animationDelay: '.1s' }}>Lightstorm, Gurugram</div>
          <h1 className="st-display st-in" style={{ marginTop: 18, animationDelay: '.2s' }}>Product designer.</h1>
          <p className="st-in" style={{ marginTop: 8, fontSize: 'clamp(32px, 3.6vw, 52px)', lineHeight: 1.05, fontWeight: 600, letterSpacing: '-0.035em', color: '#AEAEB2', animationDelay: '.35s' }}>Who also specs, prototypes and ships.</p>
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
            <a href={study('Customer Portal')} className="st-btn" style={{ marginTop: 28 }}>View case study</a>
          </div>
          <div aria-hidden="true" className="st-card lift" style={{ right: -40, bottom: -30, width: 470, height: 380, overflow: 'hidden', display: 'flex' }}>
            <div style={{ width: 104, background: '#FAFAFA', borderRight: '1px solid #EEE', padding: '40px 14px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <span className="st-bar" style={{ background: '#1D1D1F', width: '70%' }}></span><span className="st-bar"></span><span className="st-bar" style={{ width: '80%' }}></span><span className="st-bar" style={{ width: '60%' }}></span><span className="st-bar" style={{ width: '75%' }}></span>
            </div>
            <div style={{ flex: 1, padding: '28px 26px' }}>
              <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: '-0.02em' }}>Ports</div>
              <div style={{ marginTop: 16, border: '1px solid #EEE', borderRadius: 10, padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><div style={{ fontSize: 13, fontWeight: 600 }}>DEL-01 to MUM-02</div><div style={{ fontSize: 12, color: '#6E6E73', marginTop: 3 }}>10 Gbps</div></div>
                <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 9px', borderRadius: 999, background: '#1D1D1F', color: '#FFF' }}>Live</span>
              </div>
              <div style={{ marginTop: 10, border: '1px solid #EEE', borderRadius: 10, padding: '14px 16px' }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>BLR-03 to AWS Mumbai</div>
                <div style={{ display: 'flex', alignItems: 'center', marginTop: 14 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#1D1D1F' }}></span><span style={{ flex: 1, height: 2, background: '#1D1D1F' }}></span>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#1D1D1F' }}></span><span style={{ flex: 1, height: 2, background: '#D2D2D7' }}></span>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', border: '2px solid #D2D2D7', boxSizing: 'border-box' }}></span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 11, color: '#6E6E73' }}><span>Ordered</span><span>Provisioning</span><span>Live</span></div>
              </div>
            </div>
          </div>
          <div aria-hidden="true" className="st-card st-float st-hide-m" style={{ right: 360, bottom: 60, width: 200, padding: 16, display: 'flex', gap: 12, alignItems: 'center', zIndex: 3 }}>
            <span style={{ width: 32, height: 32, borderRadius: '50%', background: '#1D1D1F', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Check /></span>
            <span><span style={{ display: 'block', fontSize: 13, fontWeight: 600 }}>Port is live</span><span style={{ display: 'block', fontSize: 11, color: '#6E6E73' }}>in 10 minutes</span></span>
          </div>
        </div>

        {/* Invoice */}
        <div className="st-t c5 st-proj st-hov" onClick={go(study('Invoice Design'))}>
          <div className="copy">
            <div className="st-eyebrow" style={{ fontSize: 14 }}>Live</div>
            <h3 style={{ marginTop: 6, fontSize: 40, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1 }}>Invoice Design</h3>
            <p className="st-sub" style={{ marginTop: 12 }}>Complex billing, made readable.</p>
            <Pills used={['Design']} />
            <a href={study('Invoice Design')} className="st-btn" style={{ marginTop: 28 }}>View case study</a>
          </div>
          <div aria-hidden="true" className="st-card" style={{ left: '50%', bottom: -60, marginLeft: -110, width: 250, height: 330, transform: 'rotate(7deg)', background: '#F5F5F7' }}></div>
          <div aria-hidden="true" className="st-card lift" style={{ '--r': '-4deg', left: '50%', bottom: -40, marginLeft: -150, width: 280, height: 340, transform: 'rotate(-4deg)', padding: 22, boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span className="st-bar" style={{ width: 60, background: '#1D1D1F' }}></span><span style={{ fontSize: 13, fontWeight: 700 }}>Tax Invoice</span></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 16px', marginTop: 18 }}>
              {['100%', '100%', '70%', '80%', '85%', '60%'].map((w, i) => <span key={i} className="st-bar" style={{ width: w }}></span>)}
            </div>
            <div style={{ margin: '18px -22px 0', padding: '16px 22px', background: '#1D1D1F', color: '#FFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span><span style={{ display: 'block', fontSize: 10, color: '#A1A1A6' }}>Total payable</span><span style={{ display: 'block', fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>₹2,30,887</span></span>
              <span style={{ width: 46, height: 46, borderRadius: 4, background: 'repeating-conic-gradient(#FFF 0 25%, #1D1D1F 0 50%) 0 0 / 9px 9px', outline: '3px solid #FFF' }}></span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 16 }}><span className="st-bar" style={{ width: '90%' }}></span><span className="st-bar" style={{ width: '65%' }}></span></div>
          </div>
        </div>

        {/* Developer Portal */}
        <div className="st-t c4 st-trio st-hov" onClick={go(study('Developer Portal'))}>
          <div className="art" aria-hidden="true">
            <div className="st-card lift st-mono" style={{ left: 40, right: 40, top: 56, background: '#1D1D1F', boxShadow: '0 0 0 1px #333', padding: 22, fontSize: 13, lineHeight: 1.75, color: '#F5F5F7' }}>
              <span style={{ color: '#86868B' }}>$</span> GET /v1/ports<br />
              <span style={{ display: 'inline-block', margin: '4px 0', padding: '2px 8px', borderRadius: 4, background: '#F5F5F7', color: '#1D1D1F', fontSize: 11, fontWeight: 500 }}>200 OK</span><br />
              {'{'}<br />{'  "id": "port_del_01",'}<br />{'  "speed": "10G",'}<br />{'  "status": "live"'}<br />{'}'}
            </div>
          </div>
          <div className="copy">
            <div className="st-eyebrow" style={{ fontSize: 14 }}>Live with customers</div>
            <h3 className="st-h3" style={{ marginTop: 6 }}>Developer Portal</h3>
            <p className="st-sub" style={{ marginTop: 10 }}>Our API, turned into a product.</p>
            <Pills used={['Design', 'Define', 'Build']} />
            <div className="cta"><a href={study('Developer Portal')} className="st-btn">View case study</a></div>
          </div>
        </div>

        {/* Knowledge Base */}
        <div className="st-t f c4 st-trio st-hov" onClick={go(study('Knowledge Base'))}>
          <div className="art" aria-hidden="true">
            <div className="st-card" style={{ left: '50%', top: 96, marginLeft: -120, width: 170, height: 230, transform: 'rotate(-9deg)', background: '#E8E8ED' }}></div>
            <div className="st-card" style={{ left: '50%', top: 88, marginLeft: -40, width: 170, height: 230, transform: 'rotate(8deg)', background: '#F0F0F3' }}></div>
            <div className="st-card lift" style={{ left: '50%', top: 72, marginLeft: -95, width: 190, height: 250, padding: 18, boxSizing: 'border-box' }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Create a port</div>
              <span className="st-bar" style={{ marginTop: 14 }}></span><span className="st-bar" style={{ marginTop: 6, width: '85%' }}></span><span className="st-bar" style={{ marginTop: 6, width: '70%' }}></span>
              <div style={{ marginTop: 14, height: 54, borderRadius: 8, background: '#F5F5F7' }}></div>
              <span className="st-bar" style={{ marginTop: 14, width: '90%' }}></span><span className="st-bar" style={{ marginTop: 6, width: '60%' }}></span>
            </div>
            <div className="st-card" style={{ left: '50%', top: 32, marginLeft: -130, width: 260, padding: '10px 16px', borderRadius: 999, display: 'flex', gap: 10, alignItems: 'center', fontSize: 13, color: '#6E6E73', boxSizing: 'border-box' }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#6E6E73" strokeWidth="1.6"><circle cx="6" cy="6" r="4.5" /><path d="M9.5 9.5L13 13" /></svg>Search docs
            </div>
          </div>
          <div className="copy">
            <div className="st-eyebrow" style={{ fontSize: 14 }}>Phase 1 live</div>
            <h3 className="st-h3" style={{ marginTop: 6 }}>Knowledge Base</h3>
            <p className="st-sub" style={{ marginTop: 10 }}>Docs without the engineering queue.</p>
            <Pills used={['Design', 'Build']} />
            <div className="cta"><a href={study('Knowledge Base')} className="st-btn">View case study</a></div>
          </div>
        </div>

        {/* AI Assistance */}
        <div className="st-t c4 st-trio st-hov" onClick={go(study('Polarin AI Assistance'))}>
          <div className="art" aria-hidden="true">
            <div className="st-card" style={{ right: 40, top: 44, padding: '10px 16px', borderRadius: '16px 16px 4px 16px', background: '#1D1D1F', color: '#FFF', fontSize: 13 }}>How is my network doing?</div>
            <div className="st-card lift" style={{ left: 40, right: 40, top: 104, padding: 20 }}>
              <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.01em' }}>5 of 6 ports met their SLA.</div>
              <div style={{ fontSize: 13, color: '#6E6E73', marginTop: 4 }}>Bengaluru needs attention.</div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 70, marginTop: 18 }}>
                {[92, 88, 95, 40, 90, 86].map((h, i) => (
                  <span key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 4, ...(h < 50 ? { background: 'repeating-linear-gradient(45deg, #1D1D1F 0 2px, #FFF 2px 6px)', outline: '1.5px solid #1D1D1F' } : { background: '#1D1D1F' }) }}></span>
                ))}
              </div>
              <div style={{ marginTop: 14, display: 'inline-block', padding: '6px 12px', borderRadius: 6, border: '1px solid #1D1D1F', fontSize: 12, fontWeight: 600 }}>Raise a ticket</div>
            </div>
          </div>
          <div className="copy">
            <div className="st-eyebrow" style={{ fontSize: 14 }}>In build</div>
            <h3 className="st-h3" style={{ marginTop: 6 }}>Polarin AI Assistance</h3>
            <p className="st-sub" style={{ marginTop: 10 }}>Answers with evidence, not guesses.</p>
            <Pills used={['Design', 'Define', 'Prototype']} />
            <div className="cta"><a href={study('Polarin AI Assistance')} className="st-btn">View case study</a></div>
          </div>
        </div>

        {/* ---------- Move With Design + Path ---------- */}
        <a href="https://movewithdesign.in" target="_blank" rel="noopener noreferrer" className="st-t f c6 st-hov" style={{ padding: 48, minHeight: 560, display: 'flex', flexDirection: 'column' }}>
          <div className="st-eyebrow" style={{ fontSize: 14 }}>On the side, solo</div>
          <div style={{ marginTop: 28, fontSize: 'clamp(48px, 5vw, 76px)', fontWeight: 600, letterSpacing: '-0.05em', lineHeight: 0.95 }}>Move<br />with design.</div>
          <p className="st-sub" style={{ marginTop: 18, fontSize: 17, maxWidth: '20em' }}>Brand, curriculum, platform. Built alone. Hundreds of students.</p>
          <div aria-hidden="true" className="st-card lift st-hide-m" style={{ right: 44, bottom: -24, width: 230, padding: 20, background: '#1D1D1F', boxShadow: '0 0 0 1px #333', color: '#F5F5F7' }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Your progress</div>
            {[['Typography', 80], ['UI design', 55], ['AI and design', 30]].map(([t, w]) => (
              <div key={t}>
                <div style={{ marginTop: 12, fontSize: 11, color: '#A1A1A6' }}>{t}</div>
                <div style={{ marginTop: 5, height: 6, borderRadius: 3, background: '#424245' }}><div style={{ width: `${w}%`, height: '100%', borderRadius: 3, background: '#F5F5F7' }}></div></div>
              </div>
            ))}
            <div style={{ height: 52 }}></div>
          </div>
          <span className="st-btn" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>Visit movewithdesign.in</span>
        </a>
        <div id="path" className="st-t c6" style={{ padding: '48px 56px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h2 className="st-h2" style={{ marginBottom: 24 }}>Path</h2>
          {[['2017', 'B.Des, FDDI Noida'], ['2021', 'UI/UX designer, Peepal Design'], ['2022', 'First designer, Lightstorm'], ['2026', 'Associate product manager'], ['Now', 'Design to deployment, end to end']].map(([y, t], i, a) => (
            <div key={y} className="st-path-row">
              <span style={{ fontWeight: 600, color: i === a.length - 1 ? '#1D1D1F' : '#6E6E73' }}>{y}</span>
              <span style={{ fontWeight: i === a.length - 1 ? 600 : 400 }}>{t}</span>
            </div>
          ))}
        </div>

        {/* ---------- quote + contact ---------- */}
        <div className="st-t f c4" style={{ padding: 48, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 460, gap: 32 }}>
          <svg aria-hidden="true" width="44" height="34" viewBox="0 0 36 28" fill="#C7C7CC"><path d="M0 28V16Q0 4 13 0l2 4Q7 7 7 14h7v14zm20 0V16q0-12 13-16l2 4q-8 3-8 10h7v14z" /></svg>
          <p style={{ fontSize: 28, lineHeight: 1.2, fontWeight: 600, letterSpacing: '-0.03em' }}>The interface is never the product. The decision behind it is.</p>
        </div>
        <section id="contact" className="st-t c8" style={{ padding: '64px 48px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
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
