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
import { type PlayConsoleApp, type ProjectItem, type TheaterZoneId } from '@/data/portfolio';
import { PortfolioProvider, usePortfolio } from '@/context/PortfolioContext';
import { auth } from '@/lib/firebase';
import { iuMusicPlayer } from '@/lib/iuMusicPlayer';
import { isMobilePhone } from '@/utils/mobilePerf';
import { CinemaScene } from '@/components/three/CinemaScene';
import { SceneErrorBoundary } from '@/components/three/SceneErrorBoundary';
import { ProjectDetailModal } from '@/components/hud/ProjectDetailModal';
import { SimpleReaderView } from '@/components/hud/SimpleReaderView';
import { MacIosScrollbar } from '@/components/hud/MacIosScrollbar';
import { AdminAuthGate } from '@/components/admin/AdminAuthGate';
import { AdminPortalModal } from '@/components/admin/AdminPortalModal';
import { PlayConsolePage } from '@/components/playconsole/PlayConsolePage';
import { PlayAppDetailPage } from '@/components/playconsole/PlayAppDetailPage';
import { PrivacyPolicyPage } from '@/components/playconsole/PrivacyPolicyPage';

type AppRoute =
  | { page: 'portfolio' }
  | { page: 'play-console' }
  | { page: 'play-app'; slug: string }
  | { page: 'play-privacy' };

function parseHashRoute(): AppRoute {
  if (typeof window === 'undefined') return { page: 'portfolio' };
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { page: 'portfolio' };
  const parts = raw.split('/').filter(Boolean);
  if (parts[0] === 'play-console') {
    if (parts[1] === 'app' && parts[2]) {
      return { page: 'play-app', slug: decodeURIComponent(parts[2]) };
    }
    if (parts[1] === 'privacy') {
      return { page: 'play-privacy' };
    }
    return { page: 'play-console' };
  }
  if (parts[0] === 'privacy-policy' || parts[0] === 'play-privacy') {
    return { page: 'play-privacy' };
  }
  return { page: 'portfolio' };
}

function routeToHash(route: AppRoute): string {
  if (route.page === 'play-console') return '#/play-console';
  if (route.page === 'play-app') return `#/play-console/app/${encodeURIComponent(route.slug)}`;
  if (route.page === 'play-privacy') return '#/play-console/privacy';
  return '';
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = localStorage.getItem('cinema_theme');
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function PortfolioAppShell() {
  const {
    data: portfolio,
    playConsoleProfile,
    playConsoleApps,
    isAdmin,
    downloadActiveCv,
  } = usePortfolio();

  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());
  const [appLaunchVeil, setAppLaunchVeil] = useState<{
    active: boolean;
    label: string;
    subtitle: string;
  }>({ active: false, label: '', subtitle: '' });
  const appLaunchTimersRef = useRef<number[]>([]);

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

  // Refs for Simple View smooth SB pill expansion + Sandip Bhandari Hero <-> Topbar glide
  const simpleHeroNameRef = useRef<HTMLSpanElement | null>(null);
  const simpleSbBadgeRef = useRef<HTMLSpanElement | null>(null);
  const simpleDockWrapRef = useRef<HTMLSpanElement | null>(null);
  const simpleDockNameRef = useRef<HTMLSpanElement | null>(null);
  const simpleFlyerNameRef = useRef<HTMLDivElement | null>(null);

  // Physical mobile phones & narrow screens open in Simple View first; PC/desktop opens in 3D Studio View
  const [readerMode, setReaderMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768 || isMobilePhone();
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
    const onHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (viewTransition.active || appLaunchVeil.active) {
      root.classList.add('view-transition-lock');
    } else {
      root.classList.remove('view-transition-lock');
    }
    return () => {
      root.classList.remove('view-transition-lock');
    };
  }, [viewTransition.active, appLaunchVeil.active]);

  useEffect(() => {
    return () => {
      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
      appLaunchTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (loadRafRef.current !== null) cancelAnimationFrame(loadRafRef.current);
      document.documentElement.classList.remove('view-transition-lock');
    };
  }, []);

  // Fancy Mobile-App-Launch Portal Transition for opening/closing SampadyaX Google Play Console pages!
  const navigatePlayRoute = useCallback(
    (next: AppRoute, options?: { animated?: boolean; label?: string; subtitle?: string }) => {
      appLaunchTimersRef.current.forEach((id) => window.clearTimeout(id));
      appLaunchTimersRef.current = [];

      const applyRoute = () => {
        const nextHash = routeToHash(next);
        if (nextHash) {
          if (window.location.hash !== nextHash) {
            window.history.pushState(null, '', nextHash);
          }
        } else if (window.location.hash) {
          window.history.pushState(null, '', `${window.location.pathname}${window.location.search}`);
        }
        setRoute(next);
        window.scrollTo({ top: 0, behavior: 'auto' });
      };

      if (!options?.animated) {
        if (next.page !== 'portfolio') iuMusicPlayer.stop();
        applyRoute();
        return;
      }

      document.documentElement.classList.add('view-transition-lock');
      iuMusicPlayer.stop();
      setAppLaunchVeil({
        active: true,
        label:
          options.label ||
          (next.page === 'portfolio'
            ? 'Returning to Portfolio'
            : `Launching ${playConsoleProfile.developerName}`),
        subtitle:
          options.subtitle ||
          (next.page === 'portfolio'
            ? 'Restoring your studio view…'
            : 'Opening Google Play Console Studio…'),
      });

      const swapDelay = 340;
      const revealDelay = next.page === 'portfolio' && !readerMode ? 1450 : 860;

      const tSwap = window.setTimeout(() => {
        applyRoute();
      }, swapDelay);

      const tReveal = window.setTimeout(() => {
        setAppLaunchVeil((prev) => ({ ...prev, active: false }));
      }, revealDelay);

      appLaunchTimersRef.current.push(tSwap, tReveal);
    },
    [playConsoleProfile.developerName, readerMode],
  );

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
    try {
      localStorage.setItem('cinema_theme', theme);
    } catch {
      // Ignore private-mode storage restrictions on mobile browsers
    }
  }, [theme]);

  // Track scroll depth in Simple View for iPhone-style translucent glassy header bar
  // Also guarantee IU 3D-room music immediately stops & native scrollbar stays hidden across Simple View & Play Console routes!
  useEffect(() => {
    const root = document.documentElement;
    const isScrollPage =
      route.page === 'play-console' ||
      route.page === 'play-app' ||
      route.page === 'play-privacy' ||
      (route.page === 'portfolio' && readerMode);
    if (!isScrollPage) {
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
  }, [readerMode, route.page]);

  // Smooth scroll-driven flight in Simple View:
  // Initial topbar shows ONLY the compact [SB] glass box. As you scroll down,
  // the outer [SB] box smoothly widens while "Sandip Bhandari" glides slowly up
  // from the Hero into the box — and smoothly glides back down as the box shrinks on scroll up!
  useEffect(() => {
    if (!readerMode || route.page !== 'portfolio') return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const flightDist = 260;
    const damping = 3.5;

    let rafId = 0;
    let lastTime = performance.now();

    const computeTarget = () => {
      const heroEl = simpleHeroNameRef.current;
      const scrollY = window.scrollY;
      if (!heroEl) return clamp01(scrollY / flightDist);
      const heroTop0 = heroEl.getBoundingClientRect().top + scrollY;
      const startScrollY = Math.max(0, heroTop0 - flightDist);
      return clamp01((scrollY - startScrollY) / flightDist);
    };

    let currentP = computeTarget();
    let targetP = currentP;

    const applyFrame = (p: number) => {
      const heroEl = simpleHeroNameRef.current;
      const sbEl = simpleSbBadgeRef.current;
      const wrapEl = simpleDockWrapRef.current;
      const dockEl = simpleDockNameRef.current;
      const flyerEl = simpleFlyerNameRef.current;
      if (!heroEl || !sbEl || !wrapEl || !dockEl || !flyerEl) return;

      const scrollY = window.scrollY;
      const heroRect = heroEl.getBoundingClientRect();
      const sbRect = sbEl.getBoundingClientRect();
      const w1 = dockEl.offsetWidth || dockEl.scrollWidth;
      const h1 = dockEl.offsetHeight;

      if (heroRect.width < 1 || heroRect.height < 1 || w1 < 1 || h1 < 1) return;

      const isSm = window.innerWidth >= 640;
      const targetGap = isSm ? 10 : 8;
      const targetPadR = isSm ? 6 : 4;

      // Smoothly expand/contract the outer SB glass box in sync with scroll progress
      const pBox = clamp01(p * 1.08);
      const eBox = pBox * pBox * (3 - 2 * pBox);
      wrapEl.style.width = `${(w1 + targetPadR) * eBox}px`;
      wrapEl.style.marginLeft = `${targetGap * eBox}px`;
      wrapEl.style.paddingRight = `${targetPadR * eBox}px`;

      if (p <= 0.002) {
        heroEl.style.opacity = '1';
        heroEl.style.visibility = 'visible';
        dockEl.style.opacity = '0';
        flyerEl.style.visibility = 'hidden';
        flyerEl.style.opacity = '0';
        return;
      }

      if (p >= 0.998) {
        heroEl.style.opacity = '0';
        heroEl.style.visibility = 'hidden';
        dockEl.style.opacity = '1';
        flyerEl.style.visibility = 'hidden';
        flyerEl.style.opacity = '0';
        return;
      }

      const heroTop0 = heroRect.top + scrollY;
      const startScrollY = Math.max(0, heroTop0 - flightDist);

      const smoothstep = p * p * (3 - 2 * p);
      const eFly = 0.2 * p + 0.8 * smoothstep;

      const cx0 = heroRect.left + heroRect.width / 2;
      const cy0 = heroTop0 - startScrollY + heroRect.height / 2;

      const cx1 = sbRect.right + targetGap + w1 / 2;
      const cy1 = sbRect.top + sbRect.height / 2;

      const arcY = -Math.sin(Math.PI * eFly) * 12;
      const cx = cx0 + (cx1 - cx0) * eFly;
      const cy = cy0 + (cy1 - cy0) * eFly + arcY;

      const fw = flyerEl.offsetWidth || heroRect.width;
      const fh = flyerEl.offsetHeight || heroRect.height;
      const targetScale = Math.min(w1 / Math.max(1, fw), h1 / Math.max(1, fh));
      const scale = 1 + (targetScale - 1) * eFly;

      const dockBlend = p > 0.9 ? (p - 0.9) / 0.098 : 0;

      heroEl.style.opacity = '0';
      heroEl.style.visibility = 'hidden';
      dockEl.style.opacity = String(dockBlend);
      flyerEl.style.visibility = 'visible';
      flyerEl.style.opacity = String(1 - dockBlend);
      flyerEl.style.transform = `translate3d(${cx - fw / 2}px, ${cy - fh / 2}px, 0) scale(${scale})`;
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (reducedMotion) {
        currentP = targetP;
      } else {
        const alpha = 1 - Math.exp(-damping * dt);
        currentP += (targetP - currentP) * alpha;
        if (Math.abs(targetP - currentP) < 0.0005) {
          currentP = targetP;
        }
      }

      applyFrame(currentP);

      if (Math.abs(targetP - currentP) >= 0.0005) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      targetP = computeTarget();
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleResize = () => {
      targetP = computeTarget();
      applyFrame(currentP);
      if (Math.abs(targetP - currentP) >= 0.0005 && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    applyFrame(currentP);
    const t1 = window.setTimeout(handleResize, 140);
    const t2 = window.setTimeout(handleResize, 550);
    document.fonts?.ready?.then(handleResize).catch(() => {});

    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleTick);
      window.removeEventListener('resize', handleResize);
      if (simpleHeroNameRef.current) {
        simpleHeroNameRef.current.style.opacity = '';
        simpleHeroNameRef.current.style.visibility = '';
      }
      if (simpleFlyerNameRef.current) {
        simpleFlyerNameRef.current.style.visibility = 'hidden';
        simpleFlyerNameRef.current.style.opacity = '0';
      }
    };
  }, [readerMode, route.page, portfolio.profile.name]);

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
    if (route.page !== 'portfolio' || readerMode || modalProject || adminOpen) return;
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
  const anyOverlayActive = veilVisible || appLaunchVeil.active;

  const toggleTheme = useCallback(
    () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    [],
  );

  const openPlayConsoleAnimated = useCallback(
    () =>
      navigatePlayRoute(
        { page: 'play-console' },
        {
          animated: true,
          label: `Launching ${playConsoleProfile.developerName}`,
          subtitle: 'Opening Google Play Console Studio…',
        },
      ),
    [navigatePlayRoute, playConsoleProfile.developerName],
  );

  const openPlayAppAnimated = useCallback(
    (app: PlayConsoleApp) =>
      navigatePlayRoute(
        { page: 'play-app', slug: app.slug },
        {
          animated: true,
          label: app.title,
          subtitle: `Loading ${playConsoleProfile.developerName} App Showcase…`,
        },
      ),
    [navigatePlayRoute, playConsoleProfile.developerName],
  );

  const activePlayApp =
    route.page === 'play-app'
      ? playConsoleApps.find((a) => a.slug === route.slug || a.id === route.slug) || null
      : null;

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-hidden bg-[var(--bg)] text-[var(--ink)] transition-colors duration-[1400ms] ease-out ${
        anyOverlayActive ? 'h-screen overflow-hidden' : ''
      }`}
    >
      {/* ═══ ROUTE A: SAMPADYAX GOOGLE PLAY CONSOLE DEVELOPER WEBSITE ═══ */}
      {route.page === 'play-console' && (
        <PlayConsolePage
          theme={theme}
          onToggleTheme={toggleTheme}
          onBackToPortfolio={() =>
            navigatePlayRoute({ page: 'portfolio' }, { animated: true })
          }
          onOpenAppDetail={(app) =>
            navigatePlayRoute({ page: 'play-app', slug: app.slug })
          }
          onOpenPrivacyPolicy={() =>
            navigatePlayRoute({ page: 'play-privacy' })
          }
        />
      )}

      {/* ═══ ROUTE B: FULL APP DETAILS SHOWCASE PAGE ═══ */}
      {route.page === 'play-app' &&
        (activePlayApp ? (
          <PlayAppDetailPage
            app={activePlayApp}
            theme={theme}
            onBackToConsole={() => navigatePlayRoute({ page: 'play-console' })}
          />
        ) : (
          <PlayConsolePage
            theme={theme}
            onToggleTheme={toggleTheme}
            onBackToPortfolio={() =>
              navigatePlayRoute({ page: 'portfolio' }, { animated: true })
            }
            onOpenAppDetail={(app) =>
              navigatePlayRoute({ page: 'play-app', slug: app.slug })
            }
            onOpenPrivacyPolicy={() =>
              navigatePlayRoute({ page: 'play-privacy' })
            }
          />
        ))}

      {/* ═══ ROUTE C: OFFICIAL FAMILY-FRIENDLY PRIVACY POLICY PAGE ═══ */}
      {route.page === 'play-privacy' && (
        <PrivacyPolicyPage
          theme={theme}
          onToggleTheme={toggleTheme}
          onBackToConsole={() => navigatePlayRoute({ page: 'play-console' })}
        />
      )}

      {/* ═══ ROUTE D: MAIN PORTFOLIO (3D STUDIO & SIMPLE VIEW) ═══ */}
      {route.page === 'portfolio' && (
        <>
          {/* Top Bar — Floating minimal pills in 3D View; aligned to Simple View body width (max-w-5xl) when in Simple View! */}
          <header
            className={`ios-glass-header fixed inset-x-0 top-0 z-30 ${
              readerMode
                ? scrolledSimple
                  ? 'is-scrolled py-2.5'
                  : 'py-3'
                : 'pointer-events-none p-3 sm:p-4'
            }`}
          >
            <div
              className={
                readerMode
                  ? 'mx-auto flex max-w-5xl items-center justify-between gap-1.5 px-3 sm:gap-2 sm:px-6 lg:px-8'
                  : 'mx-auto flex max-w-7xl items-center justify-between gap-2'
              }
            >
              {/* Brand Pill — In Simple View, starts as compact [SB] box and smoothly expands to welcome flying name on scroll! */}
              {readerMode ? (
                <button
                  type="button"
                  onClick={handleBrandReset}
                  title="Smoothly scroll to top"
                  className="cinema-glass pointer-events-auto flex min-w-0 items-center rounded-xl p-1.5 text-left transition-colors hover:border-[var(--accent)] cursor-pointer sm:p-2"
                >
                  <span
                    ref={simpleSbBadgeRef}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] font-mono text-xs font-bold text-[var(--accent-ink)]"
                  >
                    SB
                  </span>
                  <span
                    ref={simpleDockWrapRef}
                    style={{ width: '0px', marginLeft: '0px', paddingRight: '0px' }}
                    className="inline-flex items-center overflow-hidden"
                  >
                    <span
                      ref={simpleDockNameRef}
                      style={{ opacity: 0 }}
                      className="inline-block shrink-0 whitespace-nowrap font-[var(--font-display)] text-xs font-bold leading-none tracking-tight text-[var(--ink)] sm:text-sm"
                    >
                      {portfolio.profile.name}
                    </span>
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleBrandReset}
                  title="Smoothly reset back to default room view"
                  className="cinema-glass pointer-events-auto flex min-w-0 items-center gap-2 rounded-xl px-2.5 py-1.5 text-left transition-colors hover:border-[var(--accent)] cursor-pointer sm:gap-2.5 sm:px-3.5 sm:py-2"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] font-mono text-xs font-bold text-[var(--accent-ink)]">
                    SB
                  </span>
                  <p className="truncate font-[var(--font-display)] text-xs font-bold text-[var(--ink)] sm:text-sm">
                    {portfolio.profile.name}
                  </p>
                </button>
              )}

              {/* Clean Futuristic Toggles (Admin Portal is accessible ONLY inside the 3D Studio View!) */}
              <div className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-2">
                {/* Dark / Light Mode Toggle */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  title={
                    theme === 'dark'
                      ? 'Switch to Light Mode (Open Curtains & Turn Off Lamp)'
                      : 'Switch to Dark Mode (Close Curtains & Turn On Lamp)'
                  }
                  aria-label="Toggle dark and light mode"
                  className="cinema-glass inline-flex h-9 items-center gap-1.5 rounded-xl px-2 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] cursor-pointer sm:px-3"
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
                  className="cinema-glass inline-flex h-9 items-center gap-1 rounded-xl px-2 text-[11px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] cursor-pointer sm:gap-1.5 sm:px-3 sm:text-xs"
                >
                  {readerMode ? (
                    <>
                      <Box className="h-3.5 w-3.5 text-[var(--accent-ink)]" />
                      <span className="whitespace-nowrap">3D View</span>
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
                  className="inline-flex h-9 items-center gap-1 rounded-xl bg-[var(--amber-bg)] px-2.5 text-[11px] font-semibold text-white dark:text-slate-950 shadow-sm transition-opacity hover:opacity-90 cursor-pointer sm:gap-1.5 sm:px-3.5 sm:text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>CV</span>
                  <span className="hidden sm:inline">PDF</span>
                </button>
              </div>
            </div>
          </header>

          {/* GPU-Accelerated Flying Name Layer for Simple View (Hero <-> Expanding [SB] Box) */}
          {readerMode && (
            <div
              ref={simpleFlyerNameRef}
              aria-hidden="true"
              style={{ visibility: 'hidden', opacity: 0, transformOrigin: '50% 50%' }}
              className="pointer-events-none fixed left-0 top-0 z-40 whitespace-nowrap font-[var(--font-display)] text-3xl font-bold tracking-tight text-[var(--ink)] will-change-transform sm:text-5xl"
            >
              {portfolio.profile.name}
            </div>
          )}

          {/* Main Experience — always mounted at full viewport size (no transformed wrapper) so WebGL renders at full resolution behind the loading veil! */}
          {readerMode ? (
            <SimpleReaderView
              theme={theme}
              heroNameRef={simpleHeroNameRef}
              onOpenProject={(p) => setModalProject(p)}
              onSwitchTo3D={() => switchViewMode(false)}
              onOpenPlayConsole={openPlayConsoleAnimated}
              onOpenPlayApp={openPlayAppAnimated}
            />
          ) : (
            <SceneErrorBoundary
              fallback={
                <SimpleReaderView
                  theme={theme}
                  onOpenProject={(p) => setModalProject(p)}
                  onSwitchTo3D={() => window.location.reload()}
                  onOpenPlayConsole={openPlayConsoleAnimated}
                  onOpenPlayApp={openPlayAppAnimated}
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
                onOpenPlayConsole={openPlayConsoleAnimated}
              />
            </SceneErrorBoundary>
          )}
        </>
      )}

      {/* Floating macOS + iPhone scrollbar across Simple View, Play Console, App Details & Privacy Policy (never during transition veils!) */}
      <MacIosScrollbar
        active={
          !anyOverlayActive &&
          (route.page === 'play-console' ||
            route.page === 'play-app' ||
            route.page === 'play-privacy' ||
            (route.page === 'portfolio' && readerMode))
        }
        routeKey={`${route.page}-${route.page === 'play-app' ? route.slug : readerMode ? 'simple' : '3d'}`}
      />

      {/* Fancy Mobile-App-Launch Expand Transition Veil (3D Desk Phone <-> SampadyaX Play Console!) */}
      <div
        aria-hidden="true"
        className={`mobile-app-launch-veil fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-[340ms] ease-out ${
          appLaunchVeil.active
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      >
        <div
          className={`flex flex-col items-center gap-4 px-6 text-center transition-all duration-[360ms] ease-out ${
            appLaunchVeil.active
              ? 'mobile-app-icon-spring scale-100 opacity-100'
              : 'scale-90 opacity-0'
          }`}
        >
          <div className="relative h-20 w-20 overflow-hidden rounded-[22px] border-2 border-white/25 bg-rose-600 shadow-2xl shadow-rose-600/40">
            <img
              src={playConsoleProfile.logoUrl}
              alt={playConsoleProfile.developerName}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="space-y-1">
            <p className="font-[var(--font-display)] text-base font-extrabold tracking-tight text-[var(--ink)]">
              {appLaunchVeil.label || playConsoleProfile.developerName}
            </p>
            <p className="font-mono text-[11px] text-[var(--ink-muted)]">
              {appLaunchVeil.subtitle}
            </p>
          </div>
        </div>
      </div>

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
