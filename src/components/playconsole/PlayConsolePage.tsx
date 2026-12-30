import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  FlaskConical,
  Moon,
  Play,
  Rocket,
  Smartphone,
  Sun,
  X,
} from 'lucide-react';
import type { ThemeMode } from '@/config/scene';
import type { PlayAppPhase, PlayConsoleApp } from '@/data/portfolio';
import { usePortfolio } from '@/context/PortfolioContext';
import { InteractiveBaristaDemo } from './InteractiveBaristaDemo';
import { InteractivePaisaPalDemo } from './InteractivePaisaPalDemo';
import { UniversalAppDemo } from './UniversalAppDemo';
import { StudioParticleCanvas } from './StudioParticleCanvas';
import {
  RotatingStudioStamp,
  ScrollReveal,
  ScrollWordReveal,
  useScrollDockFlight,
} from './EditorialScrollMotion';

interface PlayConsolePageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBackToPortfolio: () => void;
  onOpenAppDetail: (app: PlayConsoleApp) => void;
  onOpenPrivacyPolicy: () => void;
}

export const PHASE_META: Record<
  PlayAppPhase,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    dotClass: string;
    glowColor: string;
    icon: typeof CheckCircle2;
  }
> = {
  live: {
    label: 'Published',
    shortLabel: 'Published',
    badgeClass:
      'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/30',
    dotClass: 'bg-emerald-400',
    glowColor: 'rgba(16, 185, 129, 0.28)',
    icon: CheckCircle2,
  },
  testing: {
    label: 'Testing',
    shortLabel: 'Testing',
    badgeClass:
      'bg-sky-500/12 text-sky-600 dark:text-sky-300 ring-1 ring-sky-500/30',
    dotClass: 'bg-sky-400',
    glowColor: 'rgba(56, 189, 248, 0.28)',
    icon: FlaskConical,
  },
  production: {
    label: 'Production',
    shortLabel: 'Production',
    badgeClass:
      'bg-amber-500/12 text-amber-600 dark:text-amber-300 ring-1 ring-amber-500/30',
    dotClass: 'bg-amber-400',
    glowColor: 'rgba(245, 158, 11, 0.28)',
    icon: Rocket,
  },
};

type FilterTab = 'all' | PlayAppPhase;

export function PlayConsolePage({
  theme,
  onToggleTheme,
  onBackToPortfolio,
  onOpenAppDetail,
  onOpenPrivacyPolicy,
}: PlayConsolePageProps) {
  const { playConsoleProfile, playConsoleApps } = usePortfolio();
  const [filter, setFilter] = useState<FilterTab>('all');
  const [cardShotIdx, setCardShotIdx] = useState<Record<string, number>>({});
  const [demoApp, setDemoApp] = useState<PlayConsoleApp | null>(null);
  const [isHolding, setIsHolding] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [footerReform, setFooterReform] = useState(0);
  const [typedLen, setTypedLen] = useState(0);
  const [caretVisible, setCaretVisible] = useState(true);

  const workRef = useRef<HTMLElement | null>(null);
  const teamRef = useRef<HTMLElement | null>(null);

  // Refs for smooth scroll-driven FLIP flight (SampadyaX text -> beside topbar logo, and back!)
  const heroTitleRef = useRef<HTMLDivElement | null>(null);
  const dockTitleRef = useRef<HTMLSpanElement | null>(null);
  const flyerTitleRef = useRef<HTMLDivElement | null>(null);
  const heroEyebrowRef = useRef<HTMLParagraphElement | null>(null);
  const heroSubRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = Math.max(1, window.innerHeight);
      const y = window.scrollY;
      setScrollProgress(Math.min(1, Math.max(0, y / (vh * 0.85))));

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const docRatio = y / maxScroll;
      // Smoothly re-condense the 3D particle sphere during the final 26% of scroll (ILAB signature!)
      setFooterReform(Math.min(1, Math.max(0, (docRatio - 0.72) / 0.28)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const counts = useMemo(
    () => ({
      all: playConsoleApps.length,
      live: playConsoleApps.filter((a) => a.phase === 'live').length,
      production: playConsoleApps.filter((a) => a.phase === 'production').length,
      testing: playConsoleApps.filter((a) => a.phase === 'testing').length,
    }),
    [playConsoleApps],
  );

  const visibleApps = useMemo(
    () =>
      filter === 'all'
        ? playConsoleApps
        : playConsoleApps.filter((a) => a.phase === filter),
    [playConsoleApps, filter],
  );

  const featuredApp = playConsoleApps[0] || null;
  const studioName = playConsoleProfile.developerName || 'SampadyaX';

  useScrollDockFlight({
    items: [
      {
        heroRef: heroTitleRef,
        dockRef: dockTitleRef,
        flyerRef: flyerTitleRef,
        arcPx: 14,
      },
    ],
    flightDistance: 420,
    damping: 3.6,
    fadeHeroRefs: [heroEyebrowRef, heroSubRef],
    resetKey: studioName,
  });

  // Smooth cinematic typing transition for SampadyaX on Console page load
  useEffect(() => {
    setTypedLen(0);
    setCaretVisible(true);
    let idx = 0;
    let intervalId: number | null = null;
    let fadeCaretId: number | null = null;

    const startId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        idx += 1;
        setTypedLen(idx);
        if (idx >= studioName.length) {
          if (intervalId !== null) window.clearInterval(intervalId);
          fadeCaretId = window.setTimeout(() => setCaretVisible(false), 1400);
        }
      }, 95);
    }, 200);

    return () => {
      window.clearTimeout(startId);
      if (intervalId !== null) window.clearInterval(intervalId);
      if (fadeCaretId !== null) window.clearTimeout(fadeCaretId);
    };
  }, [studioName]);
  const primaryEmail = playConsoleProfile.contactEmail || 'bhandarisandip882@gmail.com';
  const secondaryEmail = playConsoleProfile.secondaryEmail ?? 'dipnas882@gmail.com';
  const consoleDevelopers = playConsoleProfile.developers ?? [];

  const isPaisaPalApp = (app: PlayConsoleApp) =>
    app.slug === 'paisapal' ||
    app.id === 'paisapal' ||
    app.title.toLowerCase().includes('paisapal');

  const getDemoType = (app: PlayConsoleApp) =>
    app.demoType ||
    (app.slug === 'barista-academy' ||
    app.id === 'barista-academy' ||
    app.title.toLowerCase().includes('barista')
      ? 'barista'
      : 'interactive');

  const getWebDemoUrl = (app: PlayConsoleApp) =>
    (
      app.demoUrl ||
      (app.liveUrl && !app.liveUrl.toLowerCase().includes('github.com') ? app.liveUrl : '')
    ).trim();

  const canRunDemo = (app: PlayConsoleApp) => {
    const t = getDemoType(app);
    return t === 'barista' || t === 'interactive' || (t === 'web' && Boolean(getWebDemoUrl(app)));
  };

  const scrollTo = (el: HTMLElement | null) => {
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="simple-reader-smooth relative min-h-screen w-full overflow-x-hidden bg-[var(--bg)] text-[var(--ink)]">
      {/* ═══ FULL-BLEED INTERACTIVE 3D PARTICLE SPHERE (ILAB + RESN INSPIRED) ═══ */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <StudioParticleCanvas
          theme={theme}
          holding={isHolding}
          scrollProgress={scrollProgress}
          footerReform={footerReform}
          accentHex="#e11d48"
        />
      </div>

      {/* ═══ WHISPER-QUIET PERIMETER HEADER (RESN STYLE — ZERO CLUTTER) ═══ */}
      <header className="fixed inset-x-0 top-0 z-30 border-b border-[var(--border)]/60 bg-[var(--bg)]/72 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-3.5 sm:gap-4 sm:px-8">
          {/* Left: Back + Constant Studio Logo (SampadyaX text flies smoothly beside it on scroll!) */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={onBackToPortfolio}
              aria-label="Back to Portfolio"
              className="editorial-link inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Portfolio</span>
            </button>

            <span className="h-3.5 w-px shrink-0 bg-[var(--border-strong)]" />

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              title={studioName}
              className="inline-flex min-w-0 items-center gap-1.5 sm:gap-2 cursor-pointer"
            >
              <img
                src={playConsoleProfile.logoUrl}
                alt={studioName}
                className="h-5 w-5 shrink-0 rounded-md object-cover shadow-sm ring-1 ring-[var(--border)] transition-transform duration-300 hover:scale-105 sm:h-6 sm:w-6"
              />
              <span
                ref={dockTitleRef}
                style={{ opacity: 0 }}
                className="whitespace-nowrap font-[var(--font-display)] text-sm font-medium leading-none tracking-[-0.02em] text-[var(--ink)] sm:text-base"
              >
                {studioName}
              </span>
            </button>
          </div>

          {/* Center: Minimal 3-Link Editorial Navigation (Resn Style) */}
          <nav className="hidden items-center gap-7 md:flex">
            <button
              type="button"
              onClick={() => scrollTo(workRef.current)}
              className="editorial-link font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
            >
              Work
            </button>
            {consoleDevelopers.length > 0 && (
              <button
                type="button"
                onClick={() => scrollTo(teamRef.current)}
                className="editorial-link font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
              >
                Team
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenPrivacyPolicy()}
              className="editorial-link font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
            >
              Privacy
            </button>
          </nav>

          {/* Right: Mobile Privacy + Theme + Play Store */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => onOpenPrivacyPolicy()}
              className="editorial-link shrink-0 whitespace-nowrap font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer md:hidden"
            >
              Privacy
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="console-snappy flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink)] hover:border-rose-500/60 cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-slate-700" />
              )}
            </button>

            {playConsoleProfile.playStoreDevUrl && (
              <a
                href={playConsoleProfile.playStoreDevUrl}
                target="_blank"
                rel="noreferrer"
                className="editorial-link inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-rose-600 dark:text-rose-400 sm:text-[11px] sm:tracking-[0.16em]"
              >
                <span>
                  Play<span className="hidden sm:inline"> Store</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* GPU-Accelerated Flying Layer: SampadyaX text gliding smoothly Hero <-> Topbar beside the logo */}
      <div
        ref={flyerTitleRef}
        aria-hidden="true"
        style={{ visibility: 'hidden', opacity: 0, transformOrigin: '50% 50%' }}
        className="pointer-events-none fixed left-0 top-0 z-40 whitespace-nowrap font-[var(--font-display)] text-[clamp(2.85rem,11vw,6.75rem)] font-light leading-[0.98] tracking-[-0.04em] text-[var(--ink)] will-change-transform"
      >
        {studioName}
      </div>

      {/* ═══ 1. FULL-VIEWPORT EDITORIAL HERO STAGE (ABOVE-THE-FOLD PURITY) ═══ */}
      <section
        onPointerDown={() => setIsHolding(true)}
        onPointerUp={() => setIsHolding(false)}
        onPointerLeave={() => setIsHolding(false)}
        onPointerCancel={() => setIsHolding(false)}
        className="relative z-10 flex min-h-[96vh] w-full select-none flex-col items-center justify-between px-5 pb-10 pt-28 text-center sm:px-8"
      >
        {/* Top Micro-Eyebrow */}
        <p
          ref={heroEyebrowRef}
          className="font-mono text-[10px] font-semibold uppercase tracking-[0.34em] text-[var(--ink-muted)] will-change-[opacity,transform]"
        >
          Google Play Studio · Est. Nepal
        </p>

        {/* Center Monumental Editorial Title over Live 3D Particle Sphere */}
        <div className="my-auto flex flex-col items-center space-y-6">
          <div
            ref={heroTitleRef}
            className="relative inline-flex items-center justify-center"
          >
            {/* Invisible full-title mirror keeps exact origin rect even mid-typing */}
            <span
              aria-hidden="true"
              className="invisible whitespace-nowrap font-[var(--font-display)] text-[clamp(2.85rem,11vw,6.75rem)] font-light leading-[0.98] tracking-[-0.04em]"
            >
              {studioName}
            </span>
            <h1
              aria-label={studioName}
              className="absolute inset-0 inline-flex items-center justify-center whitespace-nowrap font-[var(--font-display)] text-[clamp(2.85rem,11vw,6.75rem)] font-light leading-[0.98] tracking-[-0.04em] text-[var(--ink)]"
            >
              {studioName
                .slice(0, typedLen)
                .split('')
                .map((ch, idx) => (
                  <span
                    key={`typed-ch-${idx}`}
                    className="editorial-letter"
                    style={{ animationDuration: '320ms' }}
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                ))}
              <span
                aria-hidden="true"
                className={`ml-1 inline-block h-[0.82em] w-[3px] rounded-full bg-rose-500 shadow-[0_0_16px_rgba(244,63,94,0.8)] transition-opacity duration-500 sm:ml-2 sm:w-[4px] ${
                  caretVisible ? 'studio-typing-caret opacity-100' : 'opacity-0'
                }`}
              />
            </h1>
          </div>

          {/* One Minimal Line + Dual Launch Controls */}
          <div
            ref={heroSubRef}
            className="flex flex-col items-center space-y-6 will-change-[opacity,transform]"
          >
            <p className="max-w-md font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--ink-secondary)] sm:text-xs">
              Problem-Solving Apps · Free · All Ages
            </p>

            {/* Clean Dual Launch Controls */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="flex flex-wrap items-center justify-center gap-3 pt-4"
            >
              {featuredApp && canRunDemo(featuredApp) && (
                <button
                  type="button"
                  onClick={() => setDemoApp(featuredApp)}
                  className="console-snappy inline-flex h-11 items-center gap-2.5 rounded-full bg-[var(--ink)] px-6 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--bg)] shadow-xl hover:-translate-y-0.5 hover:bg-rose-600 hover:text-white cursor-pointer"
                >
                  <Play className="h-3 w-3 fill-current" />
                  <span>Try {featuredApp.title}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => scrollTo(workRef.current)}
                className="console-snappy inline-flex h-11 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/55 px-6 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink)] backdrop-blur-md hover:-translate-y-0.5 hover:border-rose-500/60 cursor-pointer"
              >
                <span>Selected Apps</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Resn-Style Interactive Hold & Scroll Prompt */}
        <div className="flex flex-col items-center gap-2.5">
          <div className="h-[1.5px] w-24 overflow-hidden rounded-full bg-[var(--border-strong)]">
            <div
              className="h-full bg-rose-500 transition-all duration-300 ease-out"
              style={{ width: isHolding ? '100%' : '28%' }}
            />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--ink-muted)]">
            {isHolding ? 'Morphing Sphere' : 'Click & Hold · Scroll to Explore'}
          </p>
        </div>
      </section>

      {/* ═══ MAIN EDITORIAL CANVAS ═══ */}
      <main className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        {/* ═══ ILAB SIGNATURE: SCROLL-LINKED WORD-BY-WORD MANIFESTO REVEAL ═══ */}
        <section className="py-20 sm:py-32">
          <div className="mx-auto max-w-4xl space-y-6 text-center">
            <ScrollReveal>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.32em] text-rose-600 dark:text-rose-400">
                Studio Manifesto
              </p>
            </ScrollReveal>
            <ScrollWordReveal
              as="h2"
              text={`${studioName} crafts practical, offline-first mobile apps — built for everyone, free forever.`}
              className="font-[var(--font-display)] text-3xl font-light leading-[1.22] tracking-[-0.025em] text-[var(--ink)] sm:text-5xl md:text-[54px]"
            />
          </div>
        </section>

        <ScrollReveal variant="line" />

        {/* ═══ 2. SELECTED APPS — VISUAL-FIRST, ULTRA-CLEAN SHOWCASE ═══ */}
        <section ref={workRef} className="scroll-mt-24 py-20 sm:py-28">
          {/* Minimal Editorial Section Header + Hairline Filter Strip */}
          <ScrollReveal className="flex flex-col items-center justify-between gap-6 pb-8 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-rose-600 dark:text-rose-400">
                01 / Selected Work
              </p>
              <h2 className="mt-2 font-[var(--font-display)] text-3xl font-light tracking-tight text-[var(--ink)] sm:text-5xl">
                Apps
              </h2>
            </div>

            {/* Clean Hairline Filter Links (single-row on mobile & desktop!) */}
            <div className="flex max-w-full flex-nowrap items-center gap-3.5 overflow-x-auto pb-1 sm:gap-6 sm:overflow-visible sm:pb-0">
              {(
                [
                  { id: 'all', label: 'All', count: counts.all },
                  { id: 'live', label: 'Published', count: counts.live },
                  { id: 'testing', label: 'Testing', count: counts.testing },
                  { id: 'production', label: 'Production', count: counts.production },
                ] as Array<{ id: FilterTab; label: string; count: number }>
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    data-active={active}
                    className={`editorial-link inline-flex shrink-0 items-baseline gap-1 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.15em] transition-colors cursor-pointer sm:gap-1.5 sm:text-[11px] sm:tracking-[0.2em] ${
                      active
                        ? 'font-bold text-[var(--ink)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <sup className="text-[9px] text-rose-500">{tab.count}</sup>
                  </button>
                );
              })}
            </div>
          </ScrollReveal>
          <ScrollReveal variant="line" delay={80} />

          {/* App Showcase Rows */}
          {visibleApps.length === 0 ? (
            <div className="py-24 text-center">
              <p className="font-[var(--font-display)] text-2xl font-light text-[var(--ink-secondary)]">
                {filter === 'all'
                  ? 'New apps launching soon.'
                  : `No apps in ${PHASE_META[filter].shortLabel} yet.`}
              </p>
              {filter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="editorial-link mt-5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-rose-500 cursor-pointer"
                >
                  View All Apps
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {visibleApps.map((app, idx) => {
                const meta = PHASE_META[app.phase];
                const shots = app.screenshots || [];
                const activeScreen =
                  shots.length > 0 ? (cardShotIdx[app.id] || 0) % shots.length : 0;
                const appAccent = app.accentColor || '#e11d48';
                const numLabel = String(idx + 1).padStart(2, '0');

                return (
                  <article
                    key={`${filter}-${app.id}`}
                    className="console-reveal relative grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-12"
                  >
                    {/* Subtle Giant ILAB-Style Watermark Index */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-2 top-8 select-none font-[var(--font-display)] text-[110px] font-light leading-none text-[var(--ink)] opacity-[0.035] sm:text-[160px]"
                    >
                      {numLabel}
                    </span>

                    {/* Left: Visual Product Phone Stage (ILAB Scale-Rise Choreography) */}
                    <ScrollReveal
                      variant="scale"
                      delay={60}
                      className="relative flex flex-col items-center justify-center lg:col-span-6"
                    >
                      {shots.length > 0 ? (
                        <>
                          <div className="relative flex items-center justify-center">
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute -inset-10 rounded-full opacity-25 blur-3xl"
                              style={{
                                background: `radial-gradient(circle, ${appAccent}, transparent 70%)`,
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => onOpenAppDetail(app)}
                              className="console-snappy group relative z-10 w-[224px] overflow-hidden rounded-[38px] border-[6px] border-slate-800 bg-slate-950 p-1.5 shadow-[0_32px_90px_rgba(0,0,0,0.45)] ring-1 ring-white/15 hover:-translate-y-1.5 hover:scale-[1.02] sm:w-[248px] cursor-pointer"
                            >
                              <div className="pointer-events-none absolute left-1/2 top-3 z-20 h-3.5 w-16 -translate-x-1/2 rounded-full bg-black" />
                              <div className="aspect-[9/16] w-full overflow-hidden rounded-[28px] bg-slate-900">
                                <img
                                  key={`${app.id}-shot-${activeScreen}`}
                                  src={shots[activeScreen]}
                                  alt={`${app.title} preview`}
                                  className="console-screen-swap h-full w-full object-cover"
                                />
                              </div>
                            </button>
                          </div>

                          {/* Whisper-Minimal Screen Switcher Dots */}
                          {shots.length > 1 && (
                            <div className="mt-6 flex items-center gap-2">
                              {shots.map((_, sIdx) => (
                                <button
                                  key={`${app.id}-dot-${sIdx}`}
                                  type="button"
                                  aria-label={`Preview screen ${sIdx + 1}`}
                                  onClick={() =>
                                    setCardShotIdx((prev) => ({ ...prev, [app.id]: sIdx }))
                                  }
                                  className={`console-snappy h-1.5 rounded-full cursor-pointer ${
                                    sIdx === activeScreen
                                      ? 'w-7 bg-rose-500'
                                      : 'w-1.5 bg-[var(--border-strong)] hover:bg-[var(--ink-muted)]'
                                  }`}
                                />
                              ))}
                            </div>
                          )}
                        </>
                      ) : app.bannerUrl ? (
                        <button
                          type="button"
                          onClick={() => onOpenAppDetail(app)}
                          className="console-snappy w-full overflow-hidden rounded-2xl border border-[var(--border)] shadow-2xl hover:scale-[1.015] cursor-pointer"
                        >
                          <img
                            src={app.bannerUrl}
                            alt={app.title}
                            className="aspect-[16/9] w-full object-cover"
                          />
                        </button>
                      ) : (
                        <div
                          onClick={() => onOpenAppDetail(app)}
                          className="flex h-64 w-64 items-center justify-center rounded-3xl font-[var(--font-display)] text-5xl font-light text-white shadow-2xl cursor-pointer"
                          style={{ backgroundColor: appAccent }}
                        >
                          {app.title.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </ScrollReveal>

                    {/* Right: Minimal Editorial Copy & Interactive Demo CTA (Staggered Upward Rise) */}
                    <ScrollReveal
                      variant="up"
                      delay={150}
                      className="relative z-10 space-y-6 lg:col-span-6"
                    >
                      {/* Phase + Category Micro-Meta */}
                      <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--ink-muted)]">
                        <span className="inline-flex items-center gap-2 text-[var(--ink)]">
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                          <span>{meta.shortLabel}</span>
                        </span>
                        <span>·</span>
                        <span>{app.category}</span>
                        <span>·</span>
                        <span>v{app.version || '1.0.0'}</span>
                      </div>

                      {/* Title + App Icon */}
                      <div className="flex items-center gap-4">
                        {app.logoUrl && (
                          <img
                            src={app.logoUrl}
                            alt={app.title}
                            className="h-12 w-12 shrink-0 rounded-2xl object-cover shadow-md ring-1 ring-[var(--border)]"
                          />
                        )}
                        <h3 className="font-[var(--font-display)] text-4xl font-light tracking-tight text-[var(--ink)] sm:text-5xl">
                          {app.title}
                        </h3>
                      </div>

                      {/* Single Clean Sentence */}
                      <p className="max-w-lg text-base font-light leading-relaxed text-[var(--ink-secondary)]">
                        {app.shortDescription}
                      </p>

                      {/* Minimal Developer Line */}
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
                        Built by{' '}
                        <span className="font-semibold text-[var(--ink)]">
                          {app.developedBy || 'Sandip Bhandari'}
                        </span>
                      </p>

                      {/* Clean Action Row */}
                      <div className="flex flex-wrap items-center gap-5 pt-2">
                        {canRunDemo(app) && (
                          <button
                            type="button"
                            onClick={() => setDemoApp(app)}
                            className="console-snappy inline-flex h-11 items-center gap-2.5 rounded-full bg-[var(--ink)] px-6 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--bg)] shadow-lg hover:-translate-y-0.5 hover:bg-rose-600 hover:text-white cursor-pointer"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            <span>Live Demo</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onOpenAppDetail(app)}
                          className="editorial-link inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--ink)] cursor-pointer"
                        >
                          <span>Explore App</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>

                        {app.playStoreUrl && (
                          <a
                            href={app.playStoreUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="editorial-link inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                          >
                            <Smartphone className="h-3.5 w-3.5" />
                            <span>Google Play</span>
                          </a>
                        )}
                      </div>
                    </ScrollReveal>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* ═══ 3. STUDIO DEVELOPERS — RESN HAIRLINE TABULAR LIST ═══ */}
        {consoleDevelopers.length > 0 && (
          <section ref={teamRef} className="scroll-mt-24 py-16 sm:py-24">
            <ScrollReveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-rose-600 dark:text-rose-400">
                  02 / Studio Team
                </p>
                <h2 className="mt-2 font-[var(--font-display)] text-3xl font-light tracking-tight text-[var(--ink)] sm:text-5xl">
                  Developers
                </h2>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--ink-muted)]">
                Select a profile to visit their site
              </p>
            </ScrollReveal>

            <ScrollReveal variant="line" />
            <div className="divide-y divide-[var(--border)]">
              {consoleDevelopers.map((dev, idx) => {
                const initials = dev.name
                  .split(/\s+/)
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                const hasSite = Boolean(dev.websiteUrl?.trim());
                const RowTag = hasSite ? 'a' : 'div';
                const rowProps = hasSite
                  ? { href: dev.websiteUrl, target: '_blank', rel: 'noreferrer' }
                  : {};

                return (
                  <ScrollReveal key={dev.id || `dev-${idx}`} variant="left" delay={idx * 100}>
                  <RowTag
                    {...rowProps}
                    className={`group grid grid-cols-1 items-center gap-5 py-7 transition-colors hover:bg-[var(--ink)]/[0.025] sm:grid-cols-12 sm:px-3 ${
                      hasSite ? 'cursor-pointer' : ''
                    }`}
                  >
                    {/* Index + Photo + Name */}
                    <div className="flex items-center gap-4 sm:col-span-5">
                      <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[var(--border)] bg-slate-900">
                        {dev.photoUrl ? (
                          <img
                            src={dev.photoUrl}
                            alt={dev.name}
                            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center font-mono text-xs font-bold text-white">
                            {initials || 'DX'}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate font-[var(--font-display)] text-xl font-medium text-[var(--ink)] transition-colors group-hover:text-rose-500">
                          {dev.name}
                        </h3>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
                          {dev.role}
                        </p>
                      </div>
                    </div>

                    {/* Concise 1-Line Info */}
                    <p className="text-xs font-light leading-relaxed text-[var(--ink-secondary)] sm:col-span-5">
                      {dev.shortInfo}
                    </p>

                    {/* Visit Link */}
                    <div className="flex sm:col-span-2 sm:justify-end">
                      {hasSite && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--ink-muted)] transition-all group-hover:translate-x-0.5 group-hover:text-rose-500">
                          <span>Visit</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                  </RowTag>
                  </ScrollReveal>
                );
              })}
            </div>
            <ScrollReveal variant="line" delay={140} />
          </section>
        )}

        {/* ═══ 4. MINIMAL EDITORIAL FOOTER & CONTACT (ILAB RE-FORMING ORB + WORD REVEAL) ═══ */}
        <footer className="pb-20 pt-20 sm:pb-32 sm:pt-28">
          <div className="space-y-12">
            <div>
              <ScrollReveal>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-rose-600 dark:text-rose-400">
                  03 / Contact &amp; Legal
                </p>
              </ScrollReveal>
              <ScrollWordReveal
                as="h2"
                text="Built to help. Free for all."
                className="mt-3 font-[var(--font-display)] text-4xl font-light tracking-tight text-[var(--ink)] sm:text-6xl"
              />
            </div>

            <ScrollReveal variant="line" />

            {/* Resn-Style Tabular Hairline Links */}
            <ScrollReveal
              delay={90}
              className="grid gap-y-6 pt-2 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8"
            >
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[var(--ink-muted)]">
                  Primary Email
                </p>
                <a
                  href={`mailto:${primaryEmail}`}
                  className="editorial-link mt-2 inline-block text-sm font-medium text-[var(--ink)]"
                >
                  {primaryEmail}
                </a>
              </div>

              {secondaryEmail && secondaryEmail !== primaryEmail && (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[var(--ink-muted)]">
                    Secondary Email
                  </p>
                  <a
                    href={`mailto:${secondaryEmail}`}
                    className="editorial-link mt-2 inline-block text-sm font-medium text-[var(--ink)]"
                  >
                    {secondaryEmail}
                  </a>
                </div>
              )}

              {playConsoleProfile.playStoreDevUrl && (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[var(--ink-muted)]">
                    Distribution
                  </p>
                  <a
                    href={playConsoleProfile.playStoreDevUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="editorial-link mt-2 inline-flex items-center gap-1 text-sm font-medium text-[var(--ink)]"
                  >
                    <span>Google Play Store</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}

              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[var(--ink-muted)]">
                  Compliance
                </p>
                <button
                  type="button"
                  onClick={() => onOpenPrivacyPolicy()}
                  className="editorial-link mt-2 inline-flex items-center gap-1 text-sm font-medium text-emerald-600 dark:text-emerald-400 cursor-pointer"
                >
                  <span>Privacy Policy</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </ScrollReveal>
          </div>
        </footer>
      </main>

      {/* ILAB-Inspired Floating Circular Rotating Studio Stamp */}
      <RotatingStudioStamp
        ringText={`${studioName.toUpperCase()} • DESIGN • BUILD • SHIP • `}
        centerIcon={
          scrollProgress > 0.35 ? (
            <ArrowUp className="h-3.5 w-3.5" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5" />
          )
        }
        title={scrollProgress > 0.35 ? 'Back to Top' : 'Scroll to Selected Apps'}
        onClick={() => {
          if (scrollProgress > 0.35) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            scrollTo(workRef.current);
          }
        }}
      />

      {/* Instant Live Demo Launch (Barista Academy + PaisaPal + Universal Zero-Code Demo + Web Embed) */}
      {demoApp && getDemoType(demoApp) === 'barista' && (
        <InteractiveBaristaDemo
          onClose={() => setDemoApp(null)}
          appLogo={demoApp.logoUrl || './images/apps/barista-academy/logo.png'}
        />
      )}
      {demoApp && getDemoType(demoApp) === 'interactive' && isPaisaPalApp(demoApp) && (
        <InteractivePaisaPalDemo
          onClose={() => setDemoApp(null)}
          appLogo={demoApp.logoUrl || './images/apps/paisapal/logo.png'}
        />
      )}
      {demoApp && getDemoType(demoApp) === 'interactive' && !isPaisaPalApp(demoApp) && (
        <UniversalAppDemo
          app={demoApp}
          developerStudio={studioName}
          onClose={() => setDemoApp(null)}
        />
      )}
      {demoApp && getDemoType(demoApp) === 'web' && getWebDemoUrl(demoApp) && (
        <div
          onClick={() => setDemoApp(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl animate-[fadeIn_200ms_ease-out]"
        >
          <button
            type="button"
            onClick={() => setDemoApp(null)}
            aria-label="Close live demo"
            className="absolute right-5 top-5 rounded-full border border-white/15 bg-white/10 p-2.5 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-[690px] max-h-[86vh] w-[356px] max-w-[92vw] overflow-hidden rounded-[46px] border-[7px] border-slate-800 bg-slate-950 p-1.5 shadow-2xl ring-1 ring-white/20"
          >
            <iframe
              src={getWebDemoUrl(demoApp)}
              title={`${demoApp.title} Live Demo`}
              className="h-full w-full rounded-[38px] bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
