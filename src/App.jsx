import { useEffect, lazy, Suspense } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import PageLoader from './components/PageLoader';
import { caseSlug } from './cases';
import './bw.css';
import './bw-colors.css';

/* The site is one page, the ask page and the case studies:
     #/             the home page (src/pages/Studio.jsx)
     #/ask          ask about the work (src/pages/Ask.jsx)
     #/case/<slug>  a case study as a full page (src/pages/CaseStudyPage.jsx)
   Every older address (Work, About, Side project, Journey, Other) goes to the
   home page; the old #/current?study=<name> links go to that case study. */

const Studio = lazy(() => import('./pages/Studio'));
const Ask = lazy(() => import('./pages/Ask'));
const CaseStudyPage = lazy(() => import('./pages/CaseStudyPage'));

function OldLinks() {
  const location = useLocation();
  const study = new URLSearchParams(location.search).get('study');
  const slug = study && caseSlug(study);
  return <Navigate to={slug ? `/case/${slug}` : '/'} replace />;
}

function AppContent() {
  const location = useLocation();

  // case studies wear the black-and-white theme tokens (bw.css); the home
  // page styles itself
  useEffect(() => {
    document.documentElement.classList.toggle('bw', location.pathname.startsWith('/case/'));
  }, [location.pathname]);

  return (
    <ErrorBoundary key={location.pathname}>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Studio />} />
          <Route path="/ask" element={<Ask />} />
          <Route path="/case/:slug" element={<CaseStudyPage />} />
          <Route path="*" element={<OldLinks />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
}
