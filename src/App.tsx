import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Box,
  Download,
  ExternalLink,
  Eye,
  Film,
  Moon,
  PanelRightClose,
  PanelRightOpen,
  Sun,
} from 'lucide-react';
import { CINEMA_REELS, type ThemeMode } from '@/config/scene';
import { PORTFOLIO, type ProjectItem, type TheaterZoneId } from '@/data/portfolio';
import { CinemaScene } from '@/components/three/CinemaScene';
import { SceneErrorBoundary } from '@/components/three/SceneErrorBoundary';
import { ZonePanel } from '@/components/hud/ZonePanel';
import { ReelDock } from '@/components/hud/ReelDock';
import { ProjectDetailModal } from '@/components/hud/ProjectDetailModal';
import { SimpleReaderView } from '@/components/hud/SimpleReaderView';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  const saved = localStorage.getItem('cinema_theme');
  return saved === 'light' ? 'light' : 'dark';
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [activeZone, setActiveZone] = useState<TheaterZoneId>('lobby');
  const [projectIndex, setProjectIndex] = useState(0);
  const [modalProject, setModalProject] = useState<ProjectItem | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  // Mobile opens in Simple View first; PC/desktop opens directly in 3D Cinema Seat View
  const [readerMode, setReaderMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });

  // Auto-play live Cinema Demo mode (plays profile reel automatically like a theater!)
  const [demoPlaying, setDemoPlaying] = useState(true);
  const [demoProgress, setDemoProgress] = useState(0);

  const wheelLockRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);

  const activeProject = PORTFOLIO.projects[projectIndex] || PORTFOLIO.projects[0];
  const currentReel = CINEMA_REELS.find((r) => r.id === activeZone) || CINEMA_REELS[0];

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

  const selectZoneManual = useCallback((zone: TheaterZoneId) => {
    setActiveZone(zone);
    setDemoProgress(0);
  }, []);

  const stepReel = useCallback((direction: 1 | -1) => {
    setActiveZone((prev) => {
      const idx = CINEMA_REELS.findIndex((r) => r.id === prev);
      const nextIdx = (idx + direction + CINEMA_REELS.length) % CINEMA_REELS.length;
      return CINEMA_REELS[nextIdx].id;
    });
    setDemoProgress(0);
  }, []);

  // Live Auto-Play Cinema Demo Loop
  useEffect(() => {
    if (!demoPlaying || readerMode || modalProject) return;

    let rafId = 0;
    const duration = currentReel.durationMs;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(1, elapsed / duration);
      setDemoProgress(pct);

      if (pct >= 1) {
        if (activeZone === 'projects') {
          // Cycle to next featured project before advancing to Credits, or advance after 3 featured films
          if (projectIndex < 2) {
            setProjectIndex((i) => i + 1);
            setDemoProgress(0);
            return;
          } else {
            setProjectIndex(0);
          }
        }
        stepReel(1);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [demoPlaying, readerMode, modalProject, activeZone, projectIndex, currentReel.durationMs, stepReel]);

  // Scroll Wheel & Touch Swipe -> Smoothly Changes Cinema Screen!
  useEffect(() => {
    if (readerMode || modalProject) return;

    const isInsideScrollableOverlay = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(target.closest('[data-scroll-container="true"]'));
    };

    const onWheel = (e: WheelEvent) => {
      if (isInsideScrollableOverlay(e.target)) return;
      // Prevent browser/trackpad page scroll or pinch-zoom while inside 3D seat view
      e.preventDefault();
      if (Math.abs(e.deltaY) < 18) return;

      const now = Date.now();
      if (now - wheelLockRef.current < 480) return;
      wheelLockRef.current = now;

      if (e.deltaY > 0) {
        stepReel(1);
      } else {
        stepReel(-1);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (isInsideScrollableOverlay(e.target)) return;
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
      const delta = touchStartYRef.current - endY;
      touchStartYRef.current = null;
      if (Math.abs(delta) < 42) return;
      stepReel(delta > 0 ? 1 : -1);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [readerMode, modalProject, stepReel]);

  // Keyboard shortcuts: Arrows / 1-6 / Space (Play-Pause Demo)
  useEffect(() => {
    if (readerMode || modalProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        stepReel(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        stepReel(-1);
      } else if (e.key === ' ') {
        e.preventDefault();
        setDemoPlaying((v) => !v);
      } else if (e.key >= '1' && e.key <= '6') {
        const chosen = CINEMA_REELS[Number(e.key) - 1];
        if (chosen) selectZoneManual(chosen.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [readerMode, modalProject, stepReel, selectZoneManual]);

  const handleScreenClick = useCallback(() => {
    if (activeZone === 'projects') {
      setDemoPlaying(false);
      setModalProject(activeProject);
    } else if (activeZone === 'contact') {
      const link = document.createElement('a');
      link.href = PORTFOLIO.profile.cvUrl;
      link.download = PORTFOLIO.profile.cvFilename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } else {
      setPanelOpen(true);
    }
  }, [activeZone, activeProject]);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[var(--bg)] text-[var(--ink)]">
      {/* Minimalist Futuristic Top Control Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 p-3 sm:p-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
            {/* Brand Pill */}
          <button
            type="button"
            onClick={() => {
              if (window.innerWidth >= 768) {
                setReaderMode(false);
                selectZoneManual('lobby');
              } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="cinema-glass pointer-events-auto flex min-w-0 items-center gap-2 rounded-xl px-2.5 py-1.5 text-left transition-colors hover:border-[var(--accent)] cursor-pointer sm:gap-2.5 sm:px-3.5 sm:py-2"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] font-mono text-xs font-bold text-[var(--accent-ink)]">
              SB
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate font-[var(--font-display)] text-xs font-bold text-[var(--ink)] sm:text-sm">
                {PORTFOLIO.profile.name}
              </p>
              <p className="hidden font-mono text-[10px] text-[var(--ink-muted)] sm:block">
                {readerMode
                  ? 'SIMPLE READER'
                  : `REEL ${currentReel.reelNumber} · ${currentReel.label.toUpperCase()}`}
              </p>
            </div>
          </button>

          {/* Clean Futuristic Toggles */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            {/* Dark / Light Auditorium Mode Toggle */}
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title={
                theme === 'dark'
                  ? 'Switch to Light Mode (House Lights ON)'
                  : 'Switch to Dark Mode (Screening Mode)'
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

            {/* Details Drawer Toggle (in 3D mode) */}
            {!readerMode && (
              <button
                type="button"
                onClick={() => setPanelOpen((v) => !v)}
                className="cinema-glass inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] cursor-pointer"
              >
                {panelOpen ? (
                  <PanelRightClose className="h-3.5 w-3.5 text-[var(--accent-ink)]" />
                ) : (
                  <PanelRightOpen className="h-3.5 w-3.5 text-[var(--accent-ink)]" />
                )}
                <span className="hidden sm:inline">{panelOpen ? 'Hide Details' : 'Details'}</span>
              </button>
            )}

            {/* 3D Seat POV vs Simple Scroll Page Toggle */}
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

            {/* Download CV Button */}
            <a
              href={PORTFOLIO.profile.cvUrl}
              download={PORTFOLIO.profile.cvFilename}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--amber-bg)] px-3.5 text-xs font-semibold text-white dark:text-slate-950 shadow-sm transition-opacity hover:opacity-90"
            >
              <Download className="h-3.5 w-3.5" />
              <span>CV</span>
              <span className="hidden sm:inline">PDF</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Experience */}
      {readerMode ? (
        <SimpleReaderView
          theme={theme}
          onOpenProject={(p) => setModalProject(p)}
          onSwitchTo3D={() => setReaderMode(false)}
        />
      ) : (
        <>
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
              activeProject={activeProject}
              theme={theme}
              demoPlaying={demoPlaying}
              demoProgress={demoProgress}
              onScreenClick={handleScreenClick}
            />
          </SceneErrorBoundary>

          {/* Optional Slide-Out Detail Panel (closed by default so seated view stays ultra clean) */}
          {panelOpen && (
            <div className="pointer-events-none fixed inset-x-0 bottom-24 top-16 z-20 mx-auto flex max-w-7xl items-end justify-end p-3 sm:items-center sm:p-4">
              <ZonePanel
                activeZone={activeZone}
                activeProject={activeProject}
                theme={theme}
                onSelectZone={selectZoneManual}
                onSelectProject={(proj) => {
                  const idx = PORTFOLIO.projects.findIndex((p) => p.id === proj.id);
                  if (idx >= 0) setProjectIndex(idx);
                }}
                onOpenProjectModal={(p) => {
                  setDemoPlaying(false);
                  setModalProject(p);
                }}
                onCollapse={() => setPanelOpen(false)}
              />
            </div>
          )}

          {/* Contextual Project / CV Action Strip above Bottom Reel Dock */}
          <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex flex-col items-center gap-2.5 px-3 sm:bottom-4">
            {activeZone === 'projects' && !panelOpen && (
              <div className="cinema-glass pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl px-2.5 py-1.5">
                {PORTFOLIO.projects.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setProjectIndex(idx);
                      setDemoProgress(0);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      idx === projectIndex
                        ? 'bg-[var(--amber-bg)] text-white dark:text-slate-950 font-semibold'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {p.shortTitle}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setDemoPlaying(false);
                    setModalProject(activeProject);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1 text-[11px] font-semibold text-white dark:text-slate-950 cursor-pointer"
                >
                  <Film className="h-3 w-3" />
                  Inspect Details
                </button>
              </div>
            )}

            {activeZone === 'contact' && !panelOpen && (
              <div className="cinema-glass pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl px-3 py-1.5">
                <a
                  href={PORTFOLIO.profile.cvUrl}
                  download={PORTFOLIO.profile.cvFilename}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--amber-bg)] px-3.5 py-1.5 text-xs font-semibold text-white dark:text-slate-950"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download CV
                </a>
                <a
                  href={PORTFOLIO.profile.cvUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--ink)]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Preview PDF
                </a>
                <button
                  type="button"
                  onClick={() => setPanelOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white dark:text-slate-950 cursor-pointer"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Contact Form
                </button>
              </div>
            )}

            <ReelDock
              activeZone={activeZone}
              demoPlaying={demoPlaying}
              demoProgress={demoProgress}
              onToggleDemo={() => setDemoPlaying((v) => !v)}
              onSelectZone={selectZoneManual}
            />
          </div>
        </>
      )}

      {/* Rich Project Details Modal */}
      <ProjectDetailModal
        project={modalProject}
        theme={theme}
        onClose={() => setModalProject(null)}
      />
    </div>
  );
}

export default App;
