import { useEffect } from 'react';
import { HashRouter, Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import LessonPage from './pages/LessonPage';
import Sandbox from './pages/Sandbox';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
            <Link to="/" className="flex items-center gap-2.5">
              <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden>
                <circle cx="16" cy="16" r="13" stroke="#3b4ed8" strokeWidth="2.2" />
                <ellipse
                  cx="16"
                  cy="16"
                  rx="13"
                  ry="5.5"
                  stroke="#c4622d"
                  strokeWidth="1.8"
                  transform="rotate(-30 16 16)"
                />
              </svg>
              <span className="font-display text-xl">Geometry Atlas</span>
            </Link>
            <nav className="flex items-center gap-6 font-mono text-xs">
              <NavLink to="/" className={({ isActive }) => (isActive ? 'text-accent' : 'text-soft hover:text-ink')}>
                Tracks
              </NavLink>
              <NavLink
                to="/sandbox"
                className={({ isActive }) => (isActive ? 'text-accent' : 'text-soft hover:text-ink')}
              >
                Sandbox
              </NavLink>
            </nav>
          </div>
        </header>
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/lesson/:id" element={<LessonPage />} />
            <Route path="/sandbox" element={<Sandbox />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-5 py-6 text-xs leading-5 text-soft">
            <span>Built for mathematics majors. Every scene is interactive.</span>
            <span>
              3D scenes powered by{' '}
              <a href="https://www.geogebra.org" target="_blank" rel="noreferrer" className="text-accent">
                GeoGebra
              </a>{' '}
              (free for non-commercial use) · WebGL by Three.js · Math typeset by KaTeX
            </span>
          </div>
        </footer>
      </div>
    </HashRouter>
  );
}
