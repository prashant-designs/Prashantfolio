import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import CustomerPortalCaseStudy from '../components/CustomerPortalCaseStudy';
import InvoiceCaseStudy from '../components/InvoiceCaseStudy';
import DeveloperPortalCaseStudy from '../components/DeveloperPortalCaseStudy';
import AlertManagementCaseStudy from '../components/AlertManagementCaseStudy';
import KnowledgeBaseCaseStudy from '../components/KnowledgeBaseCaseStudy';
import CaseGate from '../components/CaseGate';
import PageLoader from '../components/PageLoader';
import { CASES, HOME_TITLE } from '../cases';
import { isUnlocked } from '../caseLock';
import IMG_SIZES from '../img-sizes.json';

/* A case study as a full page, with a back button.

   The case-study components were written for the old overlay and measure
   everything against .ovl-panel, their own scroll container (section bars,
   pinned scenes, scroll-linked reveals). So the page keeps that element: a
   fixed, full-viewport .ovl-panel under a slim bar. Every interaction inside
   the case studies works exactly as before; only the frame around them changed.

   Prev/next cycle through every case study, in the order of the home page.
   A locked one asks for its password first (see caseLock.js), and its code
   only loads after that. */

const AIAssistanceCaseStudy = lazy(() => import('../components/AIAssistanceCaseStudy'));

const COMPONENTS = {
  'ai-assistance': AIAssistanceCaseStudy,
  'customer-portal': CustomerPortalCaseStudy,
  invoice: InvoiceCaseStudy,
  'developer-portal': DeveloperPortalCaseStudy,
  'alert-management': AlertManagementCaseStudy,
  'knowledge-base': KnowledgeBaseCaseStudy,
};

export default function CaseStudyPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const panelRef = useRef(null);
  const [unlocked, setUnlocked] = useState(isUnlocked);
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
    return () => { document.title = HOME_TITLE; };
  }, [idx]);

  // Images that haven't arrived yet get their real shape (from img-sizes.json)
  // and a shimmer, so they never show as a thin line and the page doesn't jump
  // when they land. Watches the whole case study, including scenes that mount
  // their images later as you scroll.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return undefined;
    const prep = (img) => {
      if (img.dataset.ld || img.closest('.media-ld')) return;
      img.dataset.ld = '1';
      if (img.complete && img.naturalWidth) return;
      let path = '';
      try { path = decodeURI(new URL(img.src, window.location.href).pathname); } catch { /* keep empty */ }
      const size = IMG_SIZES[path];
      if (size && !img.getAttribute('width') && !img.getAttribute('height')) {
        img.setAttribute('width', size[0]);
        img.setAttribute('height', size[1]);
      }
      img.classList.add('img-wait');
      const done = () => img.classList.remove('img-wait');
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    };
    const scan = (root) => {
      if (root.tagName === 'IMG') prep(root);
      root.querySelectorAll?.('img').forEach(prep);
    };
    scan(panel);
    const mo = new MutationObserver((list) => {
      list.forEach((m) => {
        if (m.type === 'attributes') { m.target.removeAttribute('data-ld'); prep(m.target); }
        else m.addedNodes.forEach((n) => n.nodeType === 1 && scan(n));
      });
    });
    mo.observe(panel, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    return () => mo.disconnect();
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
  const prev = () => go((idx + CASES.length - 1) % CASES.length);
  const next = () => go((idx + 1) % CASES.length);
  const { name } = CASES[idx];
  const locked = CASES[idx].locked && !unlocked;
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
        {locked ? (
          <CaseGate name={name} onOpen={() => { setUnlocked(true); panelRef.current?.scrollTo(0, 0); }} />
        ) : (
          <Suspense fallback={<PageLoader />}><C key={slug} onPrev={prev} onNext={next} idx={idx} total={CASES.length} /></Suspense>
        )}
      </div>
    </div>
  );
}
