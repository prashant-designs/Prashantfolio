import { useEffect, useRef } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import CustomerPortalCaseStudy from '../components/CustomerPortalCaseStudy';
import InvoiceCaseStudy from '../components/InvoiceCaseStudy';
import DeveloperPortalCaseStudy from '../components/DeveloperPortalCaseStudy';
import KnowledgeBaseCaseStudy from '../components/KnowledgeBaseCaseStudy';
import { CASES, requestAccess } from '../cases';

/* A case study as a full page, with a back button.

   The case-study components were written for the old overlay and measure
   everything against .ovl-panel, their own scroll container (section bars,
   pinned scenes, scroll-linked reveals). So the page keeps that element: a
   fixed, full-viewport .ovl-panel under a slim bar. Every interaction inside
   the case studies works exactly as before; only the frame around them changed.

   Prev/next stay within each group, as they did in the overlay: the two
   zero-to-one surfaces cycle together, and the three later ones together. */

const COMPONENTS = {
  'customer-portal': CustomerPortalCaseStudy,
  invoice: InvoiceCaseStudy,
  'developer-portal': DeveloperPortalCaseStudy,
  'knowledge-base': KnowledgeBaseCaseStudy,
};

const ZERO_TO_ONE = 2;
const groupStart = (i) => (i < ZERO_TO_ONE ? 0 : ZERO_TO_ONE);
const groupLen = (i) => (i < ZERO_TO_ONE ? ZERO_TO_ONE : CASES.length - ZERO_TO_ONE);

export default function CaseStudyPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const panelRef = useRef(null);
  const idx = CASES.findIndex((c) => c.slug === slug);

  // the window must not scroll underneath, and the page uses the light theme
  useEffect(() => {
    document.body.classList.add('ovl-lock');
    document.documentElement.classList.add('bw');
    return () => document.body.classList.remove('ovl-lock');
  }, []);

  // start each case study at the top
  useEffect(() => {
    panelRef.current?.scrollTo(0, 0);
    if (idx >= 0) document.title = `${CASES[idx].name} | Prashant Kumar`;
    return () => { document.title = 'Prashant Kumar'; };
  }, [idx]);

  // back: to the home page, where every case study is linked
  const goBack = () => navigate('/');

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') goBack(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (idx < 0) return <Navigate to="/" replace />;

  const go = (i) => navigate(`/case/${CASES[i].slug}`, { replace: true });
  const prev = () => go(groupStart(idx) + ((idx - groupStart(idx) + groupLen(idx) - 1) % groupLen(idx)));
  const next = () => go(groupStart(idx) + ((idx - groupStart(idx) + 1) % groupLen(idx)));
  const { name } = CASES[idx];
  const C = COMPONENTS[slug];

  return (
    <div className="cs-page" role="main">
      <div className="cs-bar">
        <button type="button" className="cs-back" onClick={goBack}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 2L4 7l5 5" /></svg>
          Back
        </button>
        <span className="cs-title">{name}</span>
        <a href="#/" className="bw-name" style={{ fontSize: 15 }}>Prashant Kumar</a>
      </div>
      <div className="ovl-panel" ref={panelRef}>
        {CASES[idx].locked ? (
          <section className="cs-locked">
            <svg width="40" height="44" viewBox="0 0 12 13" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true"><rect x="1" y="6" width="10" height="6.5" rx="1.5" /><path d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2" /></svg>
            <h1>{name}</h1>
            <p>This case study is shared on request. Send me a note and I&apos;ll share it with you.</p>
            <a className="cs-back" href={requestAccess(CASES[idx].name)} style={{ background: '#1D1D1F', color: '#FFFFFF', borderColor: '#1D1D1F', boxShadow: '3px 3px 0 #AEAEB2' }}>Request access</a>
          </section>
        ) : (
          <C key={slug} onPrev={prev} onNext={next} idx={idx - groupStart(idx)} total={groupLen(idx)} />
        )}
      </div>
    </div>
  );
}
