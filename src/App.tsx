import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Box,
  Download,
  Moon,
  Sparkles,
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

  // Smooth Equal-Duration (3.5s) macOS/iPhone Loading Bar Transition between 3D View <-> Simple View
  // Both directions use the exact same timing AND mount the incoming view at full viewport size behind
  // the veil at 400ms so WebGL / Simple View is 100% rendered the exact instant the veil melts away!
  const [viewTransition, setViewTransition] = useState<{
    active: boolean;
    targetReader: boolean;
  }>({ active: false, targetReader: false });
  const transitionTimersRef = useRef<number[]>([]);
  const loadRafRef = useRef<number | null>(null);
  const loadBarFillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (viewTransition.active) {
      root.classList.add('view-transition-lock');
    } else {
      root.classList.remove('view-transition-lock');
    }
    return () => {
      root.classList.remove('view-transition-lock');
    };
  }, [viewTransition.active]);

  useEffect(() => {
    return () => {
      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (loadRafRef.current !== null) cancelAnimationFrame(loadRafRef.current);
      document.documentElement.classList.remove('view-transition-lock');
    };
  }, []);

  const switchViewMode = useCallback(
    (nextReader: boolean) => {
      if (nextReader === readerMode && !viewTransition.active) return;
      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
      transitionTimersRef.current = [];
      if (loadRafRef.current !== null) {
        cancelAnimationFrame(loadRafRef.current);
        loadRafRef.current = null;
      }

      // Immediately lock scrollbars before the first transition frame paints (zero scrollbar flash!)
      document.documentElement.classList.add('view-transition-lock');

      if (nextReader) {
        iuMusicPlayer.stop();
      }
      setViewTransition({ active: true, targetReader: nextReader });

      // Smooth 60fps zero-rerender Apple-style progress bar fill over 2950ms (identical in both directions!)
      const BAR_DURATION_MS = 2950;
      const SWAP_DELAY_MS = 400;
      const REVEAL_AT_MS = 3150;
      const startTime = performance.now();

      if (loadBarFillRef.current) {
        loadBarFillRef.current.style.transform = 'scaleX(0.02)';
      }

      const animateBar = (now: number) => {
        const raw = Math.min(1, (now - startTime) / BAR_DURATION_MS);
        const eased =
          raw < 0.35
            ? 0.42 * (1 - Math.pow(1 - raw / 0.35, 2.2))
            : raw < 0.85
              ? 0.42 + 0.44 * ((raw - 0.35) / 0.5)
              : 0.86 + 0.14 * (1 - Math.pow(1 - (raw - 0.85) / 0.15, 2.5));
        if (loadBarFillRef.current) {
          loadBarFillRef.current.style.transform = `scaleX(${Math.max(0.02, Math.min(1, eased))})`;
        }
        if (raw < 1) {
          loadRafRef.current = requestAnimationFrame(animateBar);
        } else {
          loadRafRef.current = null;
        }
      };
      loadRafRef.current = requestAnimationFrame(animateBar);

      // At 400ms (veil is 100% opaque): mount incoming view at FULL viewport size & opacity: 1
      // so Three.js WebGL compiles shaders & renders live frames for 2.75s behind the veil!
      const tSwap = window.setTimeout(() => {
        setScrolledSimple(false);
        setReaderMode(nextReader);
        if (nextReader) {
          window.scrollTo({ top: 0, behavior: 'auto' });
        } else {
          setFocusedZone(null);
        }
      }, SWAP_DELAY_MS);

      // At 3150ms (progress bar = 100%): smoothly fade veil out over 380ms -> total ~3.5s in BOTH directions!
      const tReveal = window.setTimeout(() => {
        setViewTransition({ active: false, targetReader: nextReader });
      }, REVEAL_AT_MS);

      transitionTimersRef.current.push(tSwap, tReveal);
    },
    [readerMode, viewTransition.active],
  );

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
  // Also guarantee IU 3D-room music immediately stops & native scrollbar stays hidden in Simple View!
  useEffect(() => {
    const root = document.documentElement;
    if (!readerMode) {
      root.classList.remove('simple-custom-scroll');
      setScrolledSimple(false);
      return;
    }
    root.classList.add('simple-custom-scroll');
    iuMusicPlayer.stop();
    const onScroll = () => setScrolledSimple(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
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

  const veilVisible = viewTransition.active;

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-hidden bg-[var(--bg)] text-[var(--ink)] transition-colors duration-[1400ms] ease-out ${
        veilVisible ? 'h-screen overflow-hidden' : ''
      }`}
    >
      {/* Top Bar — Floating minimal pills in 3D View; iPhone-style translucent glass bar when scrolling in Simple View (zero border flash!) */}
      <header
        className={`ios-glass-header fixed inset-x-0 top-0 z-30 ${
          readerMode
            ? scrolledSimple
              ? 'is-scrolled py-2.5 px-3 sm:px-4'
              : 'py-3 px-3 sm:p-4'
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

            {/* 3D Studio vs Simple Scroll Page Toggle (triggers silky portal transition!) */}
            <button
              type="button"
              onClick={() => switchViewMode(!readerMode)}
              className="cinema-glass inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] cursor-pointer"
            >
              {readerMode ? (
                <>
                  <Box className="h-3.5 w-3.5 text-[var(--accent-ink)]" />
                  <span>3D View</span>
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

      {/* Main Experience — always mounted at full viewport size (no transformed wrapper) so WebGL renders at full resolution behind the loading veil! */}
      {readerMode ? (
        <SimpleReaderView
          theme={theme}
          onOpenProject={(p) => setModalProject(p)}
          onSwitchTo3D={() => switchViewMode(false)}
        />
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

      {/* Floating macOS + iPhone scrollbar — only shown in settled Simple View (never on the transition page!) */}
      {readerMode && !veilVisible && <MacIosScrollbar active />}

      {/* Apple macOS / iPhone-style Equal-Duration (3.5s) Loading Bar Transition Veil */}
      <div
        aria-hidden="true"
        className={`view-transition-veil fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-[380ms] ease-out ${
          veilVisible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div
          className={`flex w-72 flex-col items-center gap-5 px-6 text-center transition-all duration-[380ms] ease-out sm:w-80 ${
            veilVisible ? 'scale-100 translate-y-0 opacity-100' : 'scale-95 translate-y-3 opacity-0'
          }`}
        >
          {/* Minimalist Apple-style Brand Squircle Monogram */}
          <div className="cinema-glass flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg">
            <span className="font-mono text-lg font-bold tracking-tight text-[var(--accent-ink)]">
              SB
            </span>
          </div>

          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 font-[var(--font-display)] text-sm font-semibold tracking-tight text-[var(--ink)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-ink)]" />
              <span>
                {viewTransition.targetReader ? 'Opening Simple View' : 'Entering 3D Studio'}
              </span>
            </p>
            <p className="font-mono text-[11px] text-[var(--ink-muted)]">
              {viewTransition.targetReader
                ? 'Preparing portfolio layout & projects…'
                : 'Loading 3D room, models & lighting…'}
            </p>
          </div>

          {/* Sleek macOS / iPhone Capsule Progress Bar */}
          <div className="apple-load-track h-1.5 w-full rounded-full">
            <div
              ref={loadBarFillRef}
              className="apple-load-fill"
              style={{ transform: 'scaleX(0.02)' }}
            />
          </div>
        </div>
      </div>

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
