import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  X,
} from 'lucide-react';
import type { ThemeMode } from '@/config/scene';
import type { PlayConsoleApp } from '@/data/portfolio';
import { usePortfolio } from '@/context/PortfolioContext';
import { PHASE_META } from './PlayConsolePage';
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

interface PlayAppDetailPageProps {
  app: PlayConsoleApp;
  theme: ThemeMode;
  onBackToConsole: () => void;
}

interface NumberedItem {
  num: string;
  title: string;
  detail: string;
}

interface SpotlightSection {
  title: string;
  paragraphs: string[];
}

interface StructuredDescription {
  intro: string[];
  numberedHeading: string;
  numberedItems: NumberedItem[];
  spotlights: SpotlightSection[];
}

function structureAppDescription(raw: string): StructuredDescription {
  const lines = raw
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const intro: string[] = [];
  let numberedHeading = '';
  const numberedItems: NumberedItem[] = [];
  const spotlights: SpotlightSection[] = [];

  let currentHeading: string | null = null;
  let currentParagraphs: string[] = [];

  const flushSection = () => {
    if (currentHeading && currentParagraphs.length > 0) {
      spotlights.push({ title: currentHeading, paragraphs: currentParagraphs });
    }
    currentHeading = null;
    currentParagraphs = [];
  };

  for (const line of lines) {
    const numMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (numMatch) {
      if (currentHeading && !numberedHeading) {
        numberedHeading = currentHeading;
        if (currentParagraphs.length > 0) {
          spotlights.push({ title: currentHeading, paragraphs: currentParagraphs });
        }
        currentHeading = null;
        currentParagraphs = [];
      }
      const rest = numMatch[2];
      const parts = rest.split(/\s+—\s+/);
      numberedItems.push({
        num: numMatch[1].padStart(2, '0'),
        title: parts[0],
        detail: parts.length >= 2 ? parts.slice(1).join(' — ') : '',
      });
      continue;
    }

    const isUpperHeading =
      line.length <= 72 &&
      line === line.toUpperCase() &&
      /[A-Z]{3,}/.test(line);

    if (isUpperHeading) {
      flushSection();
      currentHeading = line
        .toLowerCase()
        .replace(/\b\w/g, (ch) => ch.toUpperCase())
        .replace(/\bAi\b/g, 'AI')
        .replace(/\bUi\b/g, 'UI');
      continue;
    }

    if (currentHeading) {
      currentParagraphs.push(line);
    } else {
      intro.push(line);
    }
  }

  flushSection();
  return { intro, numberedHeading, numberedItems, spotlights };
}

type DetailTab = 'overview' | 'features' | 'modules' | 'notes';

export function PlayAppDetailPage({
  app,
  theme,
  onBackToConsole,
}: PlayAppDetailPageProps) {
  const { playConsoleProfile } = usePortfolio();
  const [activeShotIdx, setActiveShotIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [demoOpen, setDemoOpen] = useState(false);
  const [detailTab, setDetailTab] = useState<DetailTab>('overview');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [footerReform, setFooterReform] = useState(0);
  const [typedLen, setTypedLen] = useState(0);
  const [caretVisible, setCaretVisible] = useState(true);

  // Refs for smooth scroll-driven FLIP flight (App Logo & Title -> Topbar and back!)
  const heroLogoRef = useRef<HTMLDivElement | null>(null);
  const dockLogoRef = useRef<HTMLDivElement | null>(null);
  const flyerLogoRef = useRef<HTMLDivElement | null>(null);
  const heroTitleRef = useRef<HTMLDivElement | null>(null);
  const dockTitleRef = useRef<HTMLSpanElement | null>(null);
  const flyerTitleRef = useRef<HTMLDivElement | null>(null);
  const heroHaloRef = useRef<HTMLDivElement | null>(null);
  const heroEyebrowRef = useRef<HTMLDivElement | null>(null);
  const heroBodyRef = useRef<HTMLDivElement | null>(null);
  const dockDividerRef = useRef<HTMLSpanElement | null>(null);

  const { isDocked: titleDocked } = useScrollDockFlight({
    items: [
      {
        heroRef: heroLogoRef,
        dockRef: dockLogoRef,
        flyerRef: flyerLogoRef,
        stagger: -0.05,
        arcPx: 14,
      },
      {
        heroRef: heroTitleRef,
        dockRef: dockTitleRef,
        flyerRef: flyerTitleRef,
        stagger: 0.04,
        arcPx: 12,
      },
    ],
    flightDistance: 360,
    damping: 3.6,
    fadeHeroRefs: [heroEyebrowRef, heroBodyRef],
    fadeHaloRef: heroHaloRef,
    fadeDockRef: dockDividerRef,
    resetKey: `${app.id}-${app.title}`,
  });

  const heroTitleSizeClass =
    app.title.length > 18
      ? 'text-[clamp(1.5rem,5.4vw,4.25rem)]'
      : 'text-[clamp(1.9rem,7vw,5rem)]';

  // Smooth cinematic typing transition for App Title on load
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
        if (idx >= app.title.length) {
          if (intervalId !== null) window.clearInterval(intervalId);
          fadeCaretId = window.setTimeout(() => setCaretVisible(false), 1250);
        }
      }, 65);
    }, 180);

    return () => {
      window.clearTimeout(startId);
      if (intervalId !== null) window.clearInterval(intervalId);
      if (fadeCaretId !== null) window.clearTimeout(fadeCaretId);
    };
  }, [app.id, app.title]);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = Math.max(1, window.innerHeight);
      const y = window.scrollY;
      setScrollProgress(Math.min(1, Math.max(0.12, 0.12 + y / (vh * 0.9))));
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const docRatio = y / maxScroll;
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
  }, [app.id]);

  const phaseMeta = PHASE_META[app.phase];
  const accent = app.accentColor || '#e11d48';
  const totalShots = app.screenshots.length;
  const safeShotIdx = totalShots > 0 ? activeShotIdx % totalShots : 0;

  const builtByName = (app.developedBy || 'Sandip Bhandari').trim();
  const matchedDevelopers = useMemo(() => {
    const team = playConsoleProfile.developers || [];
    const lower = builtByName.toLowerCase();
    return team.filter((d) => d.name && lower.includes(d.name.toLowerCase()));
  }, [playConsoleProfile.developers, builtByName]);

  const isPaisaPalApp =
    app.slug === 'paisapal' ||
    app.id === 'paisapal' ||
    app.title.toLowerCase().includes('paisapal');

  const resolvedDemoType =
    app.demoType ||
    (app.slug === 'barista-academy' ||
    app.id === 'barista-academy' ||
    app.title.toLowerCase().includes('barista')
      ? 'barista'
      : 'interactive');

  const resolvedWebDemoUrl = (
    app.demoUrl ||
    (app.liveUrl && !app.liveUrl.toLowerCase().includes('github.com') ? app.liveUrl : '')
  ).trim();

  const canTryDemo =
    resolvedDemoType === 'barista' ||
    resolvedDemoType === 'interactive' ||
    (resolvedDemoType === 'web' && Boolean(resolvedWebDemoUrl));

  useEffect(() => {
    if (!autoPlay || totalShots <= 1 || lightboxIdx !== null || demoOpen) return;
    const id = window.setInterval(() => {
      setActiveShotIdx((prev) => (prev + 1) % totalShots);
    }, 4200);
    return () => window.clearInterval(id);
  }, [autoPlay, totalShots, lightboxIdx, demoOpen]);

  useEffect(() => {
    if (lightboxIdx === null || totalShots === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((p) => (p === null ? 0 : (p + 1) % totalShots));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((p) => (p === null ? 0 : (p - 1 + totalShots) % totalShots));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, totalShots]);

  const structured = useMemo(
    () => structureAppDescription(app.longDescription || app.shortDescription),
    [app.longDescription, app.shortDescription],
  );

  const releaseLines = useMemo(
    () =>
      (app.releaseNotes || '')
        .split(/\n+/)
        .map((l) => l.trim())
        .filter(Boolean),
    [app.releaseNotes],
  );

  const availableTabs = useMemo(() => {
    const list: Array<{ id: DetailTab; label: string; count?: number }> = [
      { id: 'overview', label: 'Overview' },
    ];
    if (app.features.length > 0) {
      list.push({ id: 'features', label: 'Highlights', count: app.features.length });
    }
    if (structured.numberedItems.length > 0) {
      list.push({
        id: 'modules',
        label: 'Inside the App',
        count: structured.numberedItems.length,
      });
    }
    if (releaseLines.length > 0) {
      list.push({ id: 'notes', label: `v${app.version || '1.0.0'} Notes` });
    }
    return list;
  }, [app.features.length, structured.numberedItems.length, releaseLines.length, app.version]);

  const goPrevShot = () => {
    if (totalShots <= 1) return;
    setAutoPlay(false);
    setActiveShotIdx((prev) => (prev - 1 + totalShots) % totalShots);
  };

  const goNextShot = () => {
    if (totalShots <= 1) return;
    setAutoPlay(false);
    setActiveShotIdx((prev) => (prev + 1) % totalShots);
  };

  const primaryDevLink = matchedDevelopers[0]?.websiteUrl?.trim() || '';

  return (
    <div className="simple-reader-smooth relative min-h-screen w-full overflow-x-hidden bg-[var(--bg)] pb-24 text-[var(--ink)]">
      {/* Scroll-Reactive Particle Sphere -> Dispersed Stardust -> Re-Formed Footer Orb */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-75">
        <StudioParticleCanvas
          theme={theme}
          scrollProgress={scrollProgress}
          footerReform={footerReform}
          accentHex={accent}
        />
      </div>

      {/* Minimal Fixed App Details Top Bar: Back Button + Scroll-Docked App Logo & Title + Try Demo ONLY */}
      <header className="fixed inset-x-0 top-0 z-30 border-b border-[var(--border)]/60 bg-[var(--bg)]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-3.5 sm:gap-3 sm:px-8">
          {/* Left: Back Button + Dock Destination for Flying App Logo & Title */}
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3.5">
            <button
              type="button"
              onClick={onBackToConsole}
              aria-label="Back to Play Console"
              className="editorial-link inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer sm:gap-1.5 sm:text-[11px] sm:tracking-[0.16em]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>

            <span
              ref={dockDividerRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="h-3.5 w-px shrink-0 bg-[var(--border-strong)]"
            />

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-hidden={!titleDocked}
              tabIndex={titleDocked ? 0 : -1}
              className={`flex min-w-0 items-center gap-2 sm:gap-2.5 ${
                titleDocked ? 'cursor-pointer' : 'pointer-events-none'
              }`}
            >
              <div
                ref={dockLogoRef}
                style={{ opacity: 0 }}
                className="h-6 w-6 shrink-0 overflow-hidden rounded-[6px] border border-[var(--border-strong)] bg-slate-950 shadow-sm ring-1 ring-white/10"
              >
                {app.logoUrl ? (
                  <img
                    src={app.logoUrl}
                    alt={app.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center font-[var(--font-display)] text-[10px] font-medium text-white"
                    style={{ backgroundColor: accent }}
                  >
                    {app.title.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <span
                ref={dockTitleRef}
                style={{ opacity: 0 }}
                className="truncate whitespace-nowrap font-[var(--font-display)] text-[13.5px] font-medium leading-none tracking-[-0.02em] text-[var(--ink)] sm:text-base"
              >
                {app.title}
              </span>
            </button>
          </div>

          {/* Right: Try Demo Button ONLY */}
          {canTryDemo && (
            <button
              type="button"
              onClick={() => setDemoOpen(true)}
              className="console-snappy inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-[var(--ink)] px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--bg)] hover:bg-rose-600 hover:text-white cursor-pointer sm:px-4 sm:tracking-[0.16em]"
            >
              <Play className="h-3 w-3 fill-current" />
              <span>Try Demo</span>
            </button>
          )}
        </div>
      </header>

      {/* GPU-Accelerated Flying Layer: App Logo & App Name gliding smoothly between Hero <-> Topbar */}
      <div
        ref={flyerLogoRef}
        aria-hidden="true"
        style={{ visibility: 'hidden', opacity: 0, transformOrigin: '50% 50%' }}
        className="pointer-events-none fixed left-0 top-0 z-40 h-24 w-24 overflow-hidden rounded-[26px] border border-[var(--border-strong)] bg-slate-950 shadow-[0_24px_65px_rgba(0,0,0,0.45)] ring-1 ring-white/15 will-change-transform sm:h-28 sm:w-28 sm:rounded-[28px]"
      >
        {app.logoUrl ? (
          <img src={app.logoUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center font-[var(--font-display)] text-3xl font-light text-white"
            style={{ backgroundColor: accent }}
          >
            {app.title.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>

      <div
        ref={flyerTitleRef}
        aria-hidden="true"
        style={{ visibility: 'hidden', opacity: 0, transformOrigin: '50% 50%' }}
        className={`pointer-events-none fixed left-0 top-0 z-40 whitespace-nowrap font-[var(--font-display)] font-light leading-[1.04] tracking-[-0.035em] text-[var(--ink)] will-change-transform ${heroTitleSizeClass}`}
      >
        {app.title}
      </div>

      <main className="relative z-10 mx-auto max-w-6xl space-y-20 px-5 pt-24 sm:px-8 sm:pt-28">
        {/* ═══ 1. CENTERED EDITORIAL PRODUCT LAUNCH HERO (HARMONIZED WITH 3D PARTICLE ORB) ═══ */}
        <section className="space-y-14">
          <div className="flex min-h-[58vh] flex-col items-center justify-center py-6 text-center sm:min-h-[64vh] sm:py-10">
            {/* Floating Luminous App Emblem with Breathing Accent Halo (glides to topbar on scroll!) */}
            <div className="relative mb-7 flex items-center justify-center">
              <div
                ref={heroHaloRef}
                aria-hidden="true"
                className="hub-aurora-glow pointer-events-none absolute -inset-6 rounded-full blur-2xl"
                style={{
                  background: `radial-gradient(circle, ${accent}66 0%, transparent 72%)`,
                }}
              />
              <div
                ref={heroLogoRef}
                className="console-snappy relative h-24 w-24 overflow-hidden rounded-[26px] border border-[var(--border-strong)] bg-slate-950 shadow-[0_24px_65px_rgba(0,0,0,0.45)] ring-1 ring-white/15 hover:scale-105 sm:h-28 sm:w-28 sm:rounded-[28px]"
              >
                {app.logoUrl ? (
                  <img
                    src={app.logoUrl}
                    alt={app.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center font-[var(--font-display)] text-3xl font-light text-white"
                    style={{ backgroundColor: accent }}
                  >
                    {app.title.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
            </div>

            {/* Minimal Tracked Phase & Platform Eyebrow */}
            <div
              ref={heroEyebrowRef}
              className="console-reveal mb-4 flex flex-wrap items-center justify-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.26em] text-[var(--ink-muted)] will-change-[opacity,transform] sm:text-[11px]"
            >
              <span className="inline-flex items-center gap-2 text-[var(--ink)]">
                <span className={`h-1.5 w-1.5 rounded-full ${phaseMeta.dotClass} animate-pulse`} />
                <span>{phaseMeta.label}</span>
              </span>
              <span>·</span>
              <span>{app.platform || 'Android'}</span>
              <span>·</span>
              <span>v{app.version || '1.0.0'}</span>
            </div>

            {/* Monumental Centered Typing App Title (glides smoothly into topbar on scroll!) */}
            <div
              ref={heroTitleRef}
              className="relative inline-flex items-center justify-center"
            >
              {/* Invisible full-title mirror keeps exact origin rect even mid-typing */}
              <span
                aria-hidden="true"
                className={`invisible whitespace-nowrap font-[var(--font-display)] font-light leading-[1.04] tracking-[-0.035em] ${heroTitleSizeClass}`}
              >
                {app.title}
              </span>
              <h1
                aria-label={app.title}
                className={`absolute inset-0 inline-flex items-center justify-center whitespace-nowrap font-[var(--font-display)] font-light leading-[1.04] tracking-[-0.035em] text-[var(--ink)] ${heroTitleSizeClass}`}
              >
                {app.title
                  .slice(0, typedLen)
                  .split('')
                  .map((ch, idx) => (
                    <span
                      key={`app-typed-${idx}`}
                      className="editorial-letter"
                      style={{ animationDuration: '280ms' }}
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </span>
                  ))}
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: accent }}
                  className={`ml-1 inline-block h-[0.78em] w-[3px] rounded-full transition-opacity duration-500 sm:ml-2 sm:w-[3.5px] ${
                    caretVisible ? 'studio-typing-caret opacity-100' : 'opacity-0'
                  }`}
                />
              </h1>
            </div>

            {/* Refined Centered Short Description & Action Dock */}
            <div ref={heroBodyRef} className="flex flex-col items-center will-change-[opacity,transform]">
              <p
                className="console-reveal mx-auto mt-5 max-w-xl text-sm font-light leading-7 text-[var(--ink-secondary)] sm:text-base sm:leading-8"
                style={{ animationDelay: '180ms' }}
              >
                {app.shortDescription}
              </p>

              {/* Clean Centered Primary Action Dock */}
              <div
                className="console-reveal mt-8 flex flex-wrap items-center justify-center gap-5"
                style={{ animationDelay: '260ms' }}
              >
              {canTryDemo && (
                <button
                  type="button"
                  onClick={() => setDemoOpen(true)}
                  className="console-snappy inline-flex h-12 items-center gap-2.5 rounded-full bg-[var(--ink)] px-7 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--bg)] shadow-xl hover:-translate-y-0.5 hover:bg-rose-600 hover:text-white cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Launch Live Demo</span>
                </button>
              )}

              {app.playStoreUrl && (
                <a
                  href={app.playStoreUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="editorial-link inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400"
                >
                  <span>Google Play</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}

              {app.appStoreUrl && (
                <a
                  href={app.appStoreUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="editorial-link inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink)]"
                >
                  <span>App Store</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}

              {app.liveUrl && (
                <a
                  href={app.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="editorial-link inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
                >
                  <span>Source / Web</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              </div>
            </div>
          </div>

          {/* Resn-Style 4-Column Hairline Metadata Strip with Self-Drawing Lines */}
          <div className="space-y-0">
            <ScrollReveal variant="line" />
            <ScrollReveal
              delay={90}
              className="grid grid-cols-2 gap-6 py-6 text-center sm:grid-cols-4 sm:text-left"
            >
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--ink-muted)]">
                Developed By
              </p>
              {primaryDevLink ? (
                <a
                  href={primaryDevLink}
                  target="_blank"
                  rel="noreferrer"
                  className="editorial-link mt-1.5 inline-flex items-center gap-1 text-sm font-medium text-[var(--ink)]"
                >
                  <span>{builtByName}</span>
                  <ArrowUpRight className="h-3 w-3 text-rose-500" />
                </a>
              ) : (
                <p className="mt-1.5 text-sm font-medium text-[var(--ink)]">{builtByName}</p>
              )}
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--ink-muted)]">
                Studio
              </p>
              <p className="mt-1.5 text-sm font-medium text-[var(--ink)]">
                {playConsoleProfile.developerName}
              </p>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--ink-muted)]">
                Category
              </p>
              <p className="mt-1.5 text-sm font-medium text-[var(--ink)]">
                {app.category || 'Productivity'}
              </p>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--ink-muted)]">
                Access
              </p>
              <p className="mt-1.5 text-sm font-medium text-[var(--ink)]">
                {app.priceLabel || 'Free · All Ages'}
              </p>
            </div>
            </ScrollReveal>
            <ScrollReveal variant="line" delay={140} />
          </div>
        </section>

        {/* ═══ 2. CLEAN VISUAL SHOWCASE STAGE (ILAB SCALE-IN + STAGGERED SCREENS) ═══ */}
        {totalShots > 0 ? (
          <section className="space-y-8">
            <ScrollReveal className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-rose-600 dark:text-rose-400">
                01 / Interface Preview · {String(safeShotIdx + 1).padStart(2, '0')} /{' '}
                {String(totalShots).padStart(2, '0')}
              </p>
              <div className="flex items-center gap-5">
                {totalShots > 1 && (
                  <button
                    type="button"
                    onClick={() => setAutoPlay((v) => !v)}
                    className="editorial-link inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    <span>{autoPlay ? 'Pause' : 'Play'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxIdx(safeShotIdx)}
                  className="editorial-link inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <Maximize2 className="h-3 w-3" />
                  <span>Zoom</span>
                </button>
              </div>
            </ScrollReveal>

            <div className="grid items-center gap-12 lg:grid-cols-12">
              {/* Left: Clean Levitating Phone Frame */}
              <ScrollReveal
                variant="scale"
                delay={60}
                className="flex flex-col items-center justify-center lg:col-span-5"
              >
                <div className="relative flex items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-10 rounded-full opacity-28 blur-3xl"
                    style={{
                      background: `radial-gradient(circle, ${accent}, transparent 72%)`,
                    }}
                  />

                  {totalShots > 1 && (
                    <button
                      type="button"
                      onClick={goPrevShot}
                      aria-label="Previous screen"
                      className="console-snappy z-20 -mr-4 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/85 text-[var(--ink)] backdrop-blur-md hover:border-rose-500 hover:text-rose-500 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  )}

                  <div
                    onClick={() => setLightboxIdx(safeShotIdx)}
                    className="console-float-device group relative z-10 w-[238px] rounded-[40px] border-[6px] border-slate-800 bg-slate-950 p-1.5 shadow-[0_32px_90px_rgba(0,0,0,0.48)] ring-1 ring-white/15 sm:w-[264px] cursor-pointer"
                  >
                    <div className="pointer-events-none absolute left-1/2 top-3 z-20 h-3.5 w-20 -translate-x-1/2 rounded-full bg-black" />
                    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[30px] bg-slate-900">
                      <img
                        key={`stage-shot-${safeShotIdx}`}
                        src={app.screenshots[safeShotIdx]}
                        alt={`${app.title} Screen ${safeShotIdx + 1}`}
                        className="console-screen-swap h-full w-full object-cover"
                      />
                    </div>
                  </div>

                  {totalShots > 1 && (
                    <button
                      type="button"
                      onClick={goNextShot}
                      aria-label="Next screen"
                      className="console-snappy z-20 -ml-4 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/85 text-[var(--ink)] backdrop-blur-md hover:border-rose-500 hover:text-rose-500 cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </ScrollReveal>

              {/* Right: Staggered Minimal Clean Screen Grid */}
              <div className="grid grid-cols-3 gap-3.5 sm:gap-4 lg:col-span-7">
                {app.screenshots.map((src, idx) => {
                  const isSelected = idx === safeShotIdx;
                  return (
                    <ScrollReveal key={`${app.id}-thumb-${idx}`} variant="up" delay={idx * 55}>
                    <button
                      type="button"
                      onClick={() => {
                        setAutoPlay(false);
                        setActiveShotIdx(idx);
                      }}
                      onDoubleClick={() => setLightboxIdx(idx)}
                      className={`console-snappy group relative block w-full aspect-[9/16] overflow-hidden rounded-2xl border bg-slate-950 cursor-pointer ${
                        isSelected
                          ? 'border-rose-500 ring-1 ring-rose-500/60 shadow-2xl'
                          : 'border-[var(--border)] opacity-65 hover:opacity-100 hover:-translate-y-0.5'
                      }`}
                    >
                      <img
                        src={src}
                        alt={`${app.title} Screen ${idx + 1}`}
                        className="console-snappy h-full w-full object-cover group-hover:scale-105"
                      />
                      <span
                        className={`absolute bottom-2 left-2 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                          isSelected ? 'bg-rose-600 text-white' : 'bg-black/60 text-white/80'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </button>
                    </ScrollReveal>
                  );
                })}
              </div>
            </div>
          </section>
        ) : app.bannerUrl ? (
          <ScrollReveal variant="scale" className="overflow-hidden rounded-2xl border border-[var(--border)] shadow-2xl">
            <img
              src={app.bannerUrl}
              alt={`${app.title} Banner`}
              className="aspect-[16/8] w-full object-cover"
            />
          </ScrollReveal>
        ) : null}

        {/* ═══ 3. SCANNABLE TABBED EDITORIAL DETAILS WITH ILAB WORD REVEAL ═══ */}
        <section className="space-y-10 pt-6">
          <ScrollReveal variant="line" />

          <ScrollReveal className="flex flex-wrap items-end justify-between gap-6 pt-4">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-rose-600 dark:text-rose-400">
                02 / Product Notes
              </p>
              <h2 className="mt-2 font-[var(--font-display)] text-3xl font-light tracking-tight text-[var(--ink)] sm:text-4xl">
                Details
              </h2>
            </div>

            {/* Minimal Hairline Tab Selector */}
            <div className="flex flex-wrap items-center gap-6">
              {availableTabs.map((t) => {
                const active = detailTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    data-active={active}
                    onClick={() => setDetailTab(t.id)}
                    className={`editorial-link inline-flex items-baseline gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] cursor-pointer ${
                      active
                        ? 'font-bold text-[var(--ink)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span>{t.label}</span>
                    {t.count !== undefined && (
                      <sup className="text-[9px] text-rose-500">{t.count}</sup>
                    )}
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Tab Panel: OVERVIEW (ILAB Scroll Word Reveal on lead statement + Staggered Spotlights) */}
          {detailTab === 'overview' && (
            <div className="admin-panel-enter space-y-12">
              <div className="max-w-3xl space-y-6 text-base font-light leading-8 text-[var(--ink-secondary)]">
                {structured.intro.map((para, idx) =>
                  idx === 0 ? (
                    <ScrollWordReveal
                      key={`intro-${idx}`}
                      as="p"
                      text={para}
                      className="font-[var(--font-display)] text-2xl font-light leading-snug text-[var(--ink)] sm:text-3xl"
                    />
                  ) : (
                    <ScrollReveal key={`intro-${idx}`} delay={idx * 70}>
                      <p>{para}</p>
                    </ScrollReveal>
                  ),
                )}
              </div>

              {structured.spotlights.length > 0 && (
                <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
                  {structured.spotlights.map((sec, idx) => (
                    <ScrollReveal
                      key={`spot-${idx}`}
                      variant="left"
                      delay={idx * 80}
                      className="grid gap-4 py-7 sm:grid-cols-12 sm:gap-8"
                    >
                      <div className="flex items-baseline gap-3 sm:col-span-4">
                        <span className="font-mono text-[11px] text-rose-500">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h3 className="font-[var(--font-display)] text-lg font-medium text-[var(--ink)]">
                          {sec.title}
                        </h3>
                      </div>
                      <div className="space-y-2 text-sm font-light leading-7 text-[var(--ink-secondary)] sm:col-span-8">
                        {sec.paragraphs.map((p, pi) => (
                          <p key={`sp-${pi}`}>{p}</p>
                        ))}
                      </div>
                    </ScrollReveal>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab Panel: FEATURES (Clean Numbered Hairline Rows) */}
          {detailTab === 'features' && (
            <div className="admin-panel-enter grid gap-x-10 divide-y divide-[var(--border)] border-y border-[var(--border)] sm:grid-cols-2">
              {app.features.map((feat, idx) => (
                <div
                  key={`feat-${idx}`}
                  className="flex items-baseline gap-4 py-5"
                >
                  <span className="font-mono text-[11px] text-rose-500">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <p className="text-sm font-light leading-relaxed text-[var(--ink)]">
                    {feat}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Tab Panel: MODULES / INSIDE THE APP */}
          {detailTab === 'modules' && (
            <div className="admin-panel-enter divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {structured.numberedItems.map((item) => (
                <div
                  key={`mod-${item.num}`}
                  className="grid gap-3 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                >
                  <div className="flex items-baseline gap-4 sm:col-span-5">
                    <span className="font-mono text-[11px] text-rose-500">{item.num}</span>
                    <h3 className="font-[var(--font-display)] text-base font-medium text-[var(--ink)]">
                      {item.title}
                    </h3>
                  </div>
                  {item.detail && (
                    <p className="text-sm font-light leading-relaxed text-[var(--ink-secondary)] sm:col-span-7">
                      {item.detail}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Tab Panel: RELEASE NOTES */}
          {detailTab === 'notes' && (
            <div className="admin-panel-enter max-w-2xl space-y-3 border-y border-[var(--border)] py-7">
              {releaseLines.map((line, i) => {
                const isBullet = line.startsWith('•') || line.startsWith('-');
                return (
                  <p
                    key={`rel-${i}`}
                    className={
                      isBullet
                        ? 'flex items-start gap-3 text-sm font-light leading-relaxed text-[var(--ink-secondary)]'
                        : 'font-[var(--font-display)] text-lg font-medium text-[var(--ink)]'
                    }
                  >
                    {isBullet ? (
                      <>
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-rose-500" />
                        <span>{line.replace(/^[•-]\s*/, '')}</span>
                      </>
                    ) : (
                      line
                    )}
                  </p>
                );
              })}
            </div>
          )}
        </section>

        {/* ═══ 4. CLEAN DEVELOPER CREDIT FOOTER STRIP ═══ */}
        {matchedDevelopers.length > 0 && (
          <section className="space-y-8 pt-6">
            <ScrollReveal variant="line" />
            <ScrollReveal className="flex flex-wrap items-center justify-between gap-6 pt-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[var(--ink-muted)]">
                Crafted By
              </p>
              <div className="flex flex-wrap items-center gap-6">
                {matchedDevelopers.map((dev) => {
                  const hasSite = Boolean(dev.websiteUrl?.trim());
                  const Tag = hasSite ? 'a' : 'div';
                  const props = hasSite
                    ? { href: dev.websiteUrl, target: '_blank', rel: 'noreferrer' }
                    : {};
                  return (
                    <Tag
                      key={dev.id}
                      {...props}
                      className={`group inline-flex items-center gap-3 ${hasSite ? 'cursor-pointer' : ''}`}
                    >
                      {dev.photoUrl && (
                        <img
                          src={dev.photoUrl}
                          alt={dev.name}
                          className="h-9 w-9 rounded-full border border-[var(--border)] object-cover object-top"
                        />
                      )}
                      <div>
                        <p className="text-sm font-medium text-[var(--ink)] group-hover:text-rose-500 transition-colors">
                          {dev.name}
                        </p>
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                          {dev.role}
                        </p>
                      </div>
                      {hasSite && (
                        <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-muted)] group-hover:text-rose-500" />
                      )}
                    </Tag>
                  );
                })}
              </div>
            </ScrollReveal>
          </section>
        )}
      </main>

      {/* ILAB-Inspired Floating Circular Rotating Demo Launcher Stamp */}
      {canTryDemo && (
        <RotatingStudioStamp
          ringText="TRY LIVE DEMO • LIVE APP • "
          centerIcon={<Play className="h-3.5 w-3.5 fill-current" />}
          title={`Launch ${app.title} Live Demo`}
          onClick={() => setDemoOpen(true)}
        />
      )}

      {/* ═══ FULLSCREEN SCREENSHOT LIGHTBOX ═══ */}
      {lightboxIdx !== null && totalShots > 0 && (
        <div
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-xl animate-[fadeIn_200ms_ease-out]"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="console-snappy absolute right-5 top-5 rounded-full border border-white/15 bg-white/10 p-2.5 text-white hover:bg-white/25 cursor-pointer"
            aria-label="Close preview"
          >
            <X className="h-5 w-5" />
          </button>

          {totalShots > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((p) => (p === null ? 0 : (p - 1 + totalShots) % totalShots));
              }}
              aria-label="Previous screenshot"
              className="console-snappy absolute left-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/25 cursor-pointer sm:left-8"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col items-center gap-4"
          >
            <img
              key={`lb-${lightboxIdx}`}
              src={app.screenshots[lightboxIdx]}
              alt={`${app.title} Screenshot ${lightboxIdx + 1}`}
              className="console-screen-swap max-h-[82vh] max-w-[86vw] rounded-3xl border border-white/15 object-contain shadow-2xl"
            />
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-slate-300">
              {String(lightboxIdx + 1).padStart(2, '0')} / {String(totalShots).padStart(2, '0')} ·{' '}
              {app.title}
            </p>
          </div>

          {totalShots > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((p) => (p === null ? 0 : (p + 1) % totalShots));
              }}
              aria-label="Next screenshot"
              className="console-snappy absolute right-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/25 cursor-pointer sm:right-8"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}
        </div>
      )}

      {/* ═══ LIVE INTERACTIVE MOBILE APP DEMO SIMULATOR ═══ */}
      {demoOpen && resolvedDemoType === 'barista' && (
        <InteractiveBaristaDemo
          onClose={() => setDemoOpen(false)}
          appLogo={app.logoUrl || './images/apps/barista-academy/logo.png'}
        />
      )}

      {demoOpen && resolvedDemoType === 'interactive' && isPaisaPalApp && (
        <InteractivePaisaPalDemo
          onClose={() => setDemoOpen(false)}
          appLogo={app.logoUrl || './images/apps/paisapal/logo.png'}
        />
      )}

      {demoOpen && resolvedDemoType === 'interactive' && !isPaisaPalApp && (
        <UniversalAppDemo
          app={app}
          developerStudio={playConsoleProfile.developerName || 'SampadyaX'}
          onClose={() => setDemoOpen(false)}
        />
      )}

      {demoOpen && resolvedDemoType === 'web' && resolvedWebDemoUrl && (
        <div
          onClick={() => setDemoOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl animate-[fadeIn_200ms_ease-out]"
        >
          <button
            type="button"
            onClick={() => setDemoOpen(false)}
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
              src={resolvedWebDemoUrl}
              title={`${app.title} Live Demo`}
              className="h-full w-full rounded-[38px] bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
