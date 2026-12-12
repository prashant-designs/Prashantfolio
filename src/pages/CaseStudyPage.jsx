import { useEffect, useRef } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import CustomerPortalCaseStudy from '../components/CustomerPortalCaseStudy';
import InvoiceCaseStudy from '../components/InvoiceCaseStudy';
import DeveloperPortalCaseStudy from '../components/DeveloperPortalCaseStudy';
import KnowledgeBaseCaseStudy from '../components/KnowledgeBaseCaseStudy';
import GenAICaseStudy from '../components/GenAICaseStudy';
import { CASES } from '../cases';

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
  'ai-assistance': GenAICaseStudy,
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

  // back: return to the page the case study was opened from, or to Work
  const goBack = () => {
    let last = null;
    try { last = sessionStorage.getItem('pk-last-page'); } catch { /* storage off */ }
    navigate(last || '/current');
  };

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') goBack(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (idx < 0) return <Navigate to="/current" replace />;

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
        <C key={slug} onPrev={prev} onNext={next} idx={idx - groupStart(idx)} total={groupLen(idx)} />
      </div>
    </div>
  );
}
