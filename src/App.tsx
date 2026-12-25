import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Box,
  Download,
  Moon,
  Sun,
} from 'lucide-react';
import { isSignInWithEmailLink } from 'firebase/auth';
import { CINEMA_REELS, type ThemeMode } from '@/config/scene';
import { type ProjectItem, type TheaterZoneId } from '@/data/portfolio';
import { PortfolioProvider, usePortfolio } from '@/context/PortfolioContext';
import { auth } from '@/lib/firebase';
import { iuMusicPlayer } from '@/lib/iuMusicPlayer';
import { CinemaScene } from '@/components/three/CinemaScene';
import { SceneErrorBoundary } from '@/components/three/SceneErrorBoundary';
import { ProjectDetailModal } from '@/components/hud/ProjectDetailModal';
import { SimpleReaderView } from '@/components/hud/SimpleReaderView';
import { MacIosScrollbar } from '@/components/hud/MacIosScrollbar';
import { AdminAuthGate } from '@/components/admin/AdminAuthGate';
import { AdminPortalModal } from '@/components/admin/AdminPortalModal';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  const saved = localStorage.getItem('cinema_theme');
  return saved === 'light' ? 'light' : 'dark';
}

function PortfolioAppShell() {
  const { data: portfolio, isAdmin, downloadActiveCv } = usePortfolio();

  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [activeZone, setActiveZone] = useState<TheaterZoneId>('lobby');
  const [focusedZone, setFocusedZone] = useState<TheaterZoneId | null>(null);
  const [resetNonce, setResetNonce] = useState(0);
  const [projectIndex, setProjectIndex] = useState(0);
  const [modalProject, setModalProject] = useState<ProjectItem | null>(null);
  const [adminOpen, setAdminOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return isSignInWithEmailLink(auth, window.location.href);
  });
  const [scrolledSimple, setScrolledSimple] = useState(false);

  // Mobile opens in Simple View first; PC/desktop opens directly in 3D Studio View
  const [readerMode, setReaderMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });

  const safeProjectIndex =
    portfolio.projects.length > 0 ? projectIndex % portfolio.projects.length : 0;
  const activeProject = portfolio.projects[safeProjectIndex] || portfolio.projects[0];

  // Sync Dark / Light mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    localStorage.setItem('cinema_theme', theme);
  }, [theme]);

  // Track scroll depth in Simple View for iPhone-style translucent glassy header bar
  // Also guarantee IU 3D-room music immediately stops when switching to Simple View!
  useEffect(() => {
    if (!readerMode) {
      setScrolledSimple(false);
      return;
    }
    iuMusicPlayer.stop();
    const onScroll = () => setScrolledSimple(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [readerMode]);

  const stepReel = useCallback((direction: 1 | -1) => {
    setActiveZone((prev) => {
      const idx = CINEMA_REELS.findIndex((r) => r.id === prev);
      const nextIdx = (idx + direction + CINEMA_REELS.length) % CINEMA_REELS.length;
      const nextZone = CINEMA_REELS[nextIdx].id;
      setFocusedZone(nextZone);
      return nextZone;
    });
  }, []);

  // Keyboard shortcuts: Escape (back to full room / close modals), Arrows / 1-6 (focus 3D objects)
  useEffect(() => {
    if (readerMode || modalProject || adminOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key === 'Escape') {
        setFocusedZone(null);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        stepReel(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        stepReel(-1);
      } else if (e.key >= '1' && e.key <= '6') {
        const chosen = CINEMA_REELS[Number(e.key) - 1];
        if (chosen) {
          setActiveZone(chosen.id);
          setFocusedZone(chosen.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [readerMode, modalProject, adminOpen, stepReel]);

  const handleSelectRoomObject = useCallback((zone: TheaterZoneId | null) => {
    setFocusedZone(zone);
    if (zone) {
      setActiveZone(zone);
    }
  }, []);

  // Clicking top-left SB + Sandip Bhandari smoothly resets camera back to default room view (or scrolls smoothly to top in Simple View) without browser refresh!
  const handleBrandReset = useCallback(() => {
    setModalProject(null);
    if (readerMode) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setFocusedZone(null);
      setActiveZone('lobby');
      setResetNonce((n) => n + 1);
    }
  }, [readerMode]);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[var(--bg)] text-[var(--ink)] transition-colors duration-[1400ms] ease-out">
      {/* Top Bar — Floating minimal pills in 3D View; iPhone-style subtle translucent glass bar when scrolling in Simple View */}
      <header
        className={`fixed inset-x-0 top-0 z-30 ${
          readerMode
            ? scrolledSimple
              ? 'ios-glass-header is-scrolled py-2.5 px-3 sm:px-4'
              : 'ios-glass-header py-3 px-3 sm:p-4'
            : 'pointer-events-none p-3 sm:p-4'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          {/* Brand Pill — SB + Sandip Bhandari only; smoothly resets view without reloading page */}
          <button
            type="button"
            onClick={handleBrandReset}
            title={readerMode ? 'Smoothly scroll to top' : 'Smoothly reset back to default room view'}
            className="cinema-glass pointer-events-auto flex min-w-0 items-center gap-2 rounded-xl px-2.5 py-1.5 text-left transition-colors hover:border-[var(--accent)] cursor-pointer sm:gap-2.5 sm:px-3.5 sm:py-2"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] font-mono text-xs font-bold text-[var(--accent-ink)]">
              SB
            </span>
            <p className="truncate font-[var(--font-display)] text-xs font-bold text-[var(--ink)] sm:text-sm">
              {portfolio.profile.name}
            </p>
          </button>

          {/* Clean Futuristic Toggles (Admin Portal is accessible ONLY inside the 3D Studio View!) */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title={
                theme === 'dark'
                  ? 'Switch to Light Mode (Open Curtains & Turn Off Lamp)'
                  : 'Switch to Dark Mode (Close Curtains & Turn On Lamp)'
              }
              aria-label="Toggle dark and light mode"
              className="cinema-glass inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span className="hidden lg:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-slate-700" />
                  <span className="hidden lg:inline">Dark</span>
                </>
              )}
            </button>

            {/* 3D Studio vs Simple Scroll Page Toggle */}
            <button
              type="button"
              onClick={() => setReaderMode((v) => !v)}
              className="cinema-glass inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] cursor-pointer"
            >
              {readerMode ? (
                <>
                  <Box className="h-3.5 w-3.5 text-[var(--accent-ink)]" />
                  <span>3D Seat</span>
                </>
              ) : (
                <>
                  <BookOpen className="h-3.5 w-3.5 text-[var(--accent-ink)]" />
                  <span className="hidden md:inline">Simple View</span>
                </>
              )}
            </button>

            {/* Active CV Download Button (always downloads the Active CV set in Admin Portal!) */}
            <button
              type="button"
              onClick={() => downloadActiveCv()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--amber-bg)] px-3.5 text-xs font-semibold text-white dark:text-slate-950 shadow-sm transition-opacity hover:opacity-90 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>CV</span>
              <span className="hidden sm:inline">PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Experience */}
      {readerMode ? (
        <>
          <SimpleReaderView
            theme={theme}
            onOpenProject={(p) => setModalProject(p)}
            onSwitchTo3D={() => setReaderMode(false)}
          />
          <MacIosScrollbar active={readerMode} />
        </>
      ) : (
        <SceneErrorBoundary
          fallback={
            <SimpleReaderView
              theme={theme}
              onOpenProject={(p) => setModalProject(p)}
              onSwitchTo3D={() => window.location.reload()}
            />
          }
        >
          <CinemaScene
            activeZone={activeZone}
            focusedZone={focusedZone}
            activeProject={activeProject}
            activeProjectIndex={safeProjectIndex}
            resetNonce={resetNonce}
            theme={theme}
            onSelectObject={handleSelectRoomObject}
            onSelectProjectIndex={setProjectIndex}
            onOpenProjectModal={(p) => setModalProject(p)}
            onOpenAdmin={() => setAdminOpen(true)}
          />
        </SceneErrorBoundary>
      )}

      {/* Rich Project Details Modal */}
      <ProjectDetailModal
        project={modalProject}
        theme={theme}
        onClose={() => setModalProject(null)}
      />

      {/* Firebase-Protected Admin Security Gate / Admin Dashboard (launched from the 3D Admin Portal object!) */}
      {adminOpen &&
        (isAdmin ? (
          <AdminPortalModal onClose={() => setAdminOpen(false)} />
        ) : (
          <AdminAuthGate onClose={() => setAdminOpen(false)} />
        ))}
    </div>
  );
}

export function App() {
  return (
    <PortfolioProvider>
      <PortfolioAppShell />
    </PortfolioProvider>
  );
}

export default App;
