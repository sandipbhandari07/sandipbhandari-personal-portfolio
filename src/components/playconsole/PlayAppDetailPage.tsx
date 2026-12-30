import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  Globe,
  Layers,
  Maximize2,
  Moon,
  Pause,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Tag,
  UserCheck,
  X,
} from 'lucide-react';
import type { ThemeMode } from '@/config/scene';
import type { PlayConsoleApp } from '@/data/portfolio';
import { usePortfolio } from '@/context/PortfolioContext';
import { PHASE_META } from './PlayConsolePage';
import { InteractiveBaristaDemo } from './InteractiveBaristaDemo';

interface PlayAppDetailPageProps {
  app: PlayConsoleApp;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBackToConsole: () => void;
}

function updateSpotlight(e: MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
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

/**
 * Cleanly structures Play Store descriptions into coordinated UI sections:
 * - Executive Intro paragraphs
 * - Balanced Spotlight cards (titled sections)
 * - Clean Bento Grid for numbered module/curriculum lists (no vertical wall of text!)
 */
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
      spotlights.push({
        title: currentHeading,
        paragraphs: currentParagraphs,
      });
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

export function PlayAppDetailPage({
  app,
  theme,
  onToggleTheme,
  onBackToConsole,
}: PlayAppDetailPageProps) {
  const { playConsoleProfile } = usePortfolio();
  const [activeShotIdx, setActiveShotIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [demoOpen, setDemoOpen] = useState(false);

  const phaseMeta = PHASE_META[app.phase];
  const PhaseIcon = phaseMeta.icon;
  const accent = app.accentColor || '#e11d48';
  const totalShots = app.screenshots.length;
  const safeShotIdx = totalShots > 0 ? activeShotIdx % totalShots : 0;

  const builtByName = (app.developedBy || 'Sandip Bhandari').trim();
  const matchedDevelopers = useMemo(() => {
    const team = playConsoleProfile.developers || [];
    const lower = builtByName.toLowerCase();
    return team.filter((d) => d.name && lower.includes(d.name.toLowerCase()));
  }, [playConsoleProfile.developers, builtByName]);

  const isBaristaDemo =
    app.slug === 'barista-academy' ||
    app.id === 'barista-academy' ||
    app.title.toLowerCase().includes('barista');
  const hasWebDemo =
    Boolean(app.liveUrl) &&
    !app.liveUrl.toLowerCase().includes('github.com');
  const canTryDemo = isBaristaDemo || hasWebDemo;

  // Auto-cycle interactive phone showcase smoothly
  useEffect(() => {
    if (!autoPlay || totalShots <= 1 || lightboxIdx !== null || demoOpen) return;
    const id = window.setInterval(() => {
      setActiveShotIdx((prev) => (prev + 1) % totalShots);
    }, 4200);
    return () => window.clearInterval(id);
  }, [autoPlay, totalShots, lightboxIdx, demoOpen]);

  // Keyboard navigation for Fullscreen Lightbox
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

  return (
    <div className="play-console-bg simple-reader-smooth relative min-h-screen w-full overflow-x-hidden pb-24 text-[var(--ink)]">
      {/* Dynamic Futuristic Ambient Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="play-console-orb-a"
          style={{
            background: `radial-gradient(circle, ${accent}38 0%, transparent 70%)`,
          }}
        />
        <div className="play-console-orb-b" />
        <div className="play-console-grid" />
      </div>

      {/* Top Glass Header Bar (Aligned cleanly with max-w-5xl body!) */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToConsole}
              className="console-snappy inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:-translate-x-0.5 hover:border-rose-500/50 hover:text-rose-500 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to {playConsoleProfile.developerName}</span>
            </button>

            <div className="hidden items-center gap-2 min-w-0 sm:flex">
              {app.logoUrl && (
                <img
                  src={app.logoUrl}
                  alt={app.title}
                  className="h-6 w-6 shrink-0 rounded-lg object-cover ring-1 ring-white/15"
                />
              )}
              <span className="truncate font-[var(--font-display)] text-xs font-bold text-[var(--ink)]">
                {app.title}
              </span>
              <span className="rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--ink-muted)]">
                v{app.version || '1.0.0'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {canTryDemo && (
              <button
                type="button"
                onClick={() => setDemoOpen(true)}
                className="console-snappy inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 px-3 text-xs font-bold text-white shadow-md shadow-rose-600/25 hover:brightness-110 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Try Live Demo</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="console-snappy inline-flex h-9 items-center rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-xs text-[var(--ink)] hover:border-rose-500/50 cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-slate-700" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl space-y-8 px-4 pt-6 sm:px-6 sm:pt-8">
        {/* ═══ 1. FUTURISTIC APP HERO LAUNCH CARD ═══ */}
        <section
          className="console-reveal overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl backdrop-blur-xl"
          style={{ animationDelay: '30ms' }}
        >
          {/* Cinematic Feature Graphic Banner */}
          <div className="futuristic-shimmer-sweep relative h-52 w-full overflow-hidden bg-slate-950 sm:h-72">
            {app.bannerUrl ? (
              <img
                src={app.bannerUrl}
                alt={`${app.title} Feature Banner`}
                className="console-snappy h-full w-full object-cover object-left hover:scale-[1.03]"
              />
            ) : (
              <div
                className="h-full w-full"
                style={{
                  background: `radial-gradient(circle at 22% 28%, ${accent}77, transparent 60%), linear-gradient(135deg, #0b1020, #231123)`,
                }}
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

            {/* Top-right Glowing Live Phase Status */}
            <div className="absolute right-4 top-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-3.5 py-1.5 font-mono text-[11px] font-bold text-white backdrop-blur-md shadow-lg">
                <span className={`h-2 w-2 rounded-full ${phaseMeta.dotClass} animate-pulse`} />
                <PhaseIcon className="h-3.5 w-3.5" />
                <span>{phaseMeta.label}</span>
              </span>
            </div>
          </div>

          {/* Identity + Actions + Telemetry Strip */}
          <div className="relative px-5 pb-7 pt-4 sm:px-8 sm:pb-8 sm:pt-5">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {/* Glowing App Icon Squircle */}
                <div
                  className="console-snappy -mt-16 h-24 w-24 shrink-0 overflow-hidden rounded-3xl border-4 border-[var(--surface-strong)] bg-slate-900 shadow-2xl hover:scale-105 sm:-mt-20 sm:h-28 sm:w-28"
                  style={{
                    boxShadow: `0 18px 42px ${accent}44`,
                  }}
                >
                  {app.logoUrl ? (
                    <img
                      src={app.logoUrl}
                      alt={app.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full items-center justify-center font-[var(--font-display)] text-3xl font-extrabold text-white"
                      style={{ backgroundColor: accent }}
                    >
                      {app.title.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-bold ${phaseMeta.badgeClass}`}
                    >
                      <PhaseIcon className="h-3.5 w-3.5" />
                      <span>{phaseMeta.label}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--ink-secondary)]">
                      {app.platform || 'Android'}
                    </span>
                  </div>

                  <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
                    {app.title}
                  </h1>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                    <span className="font-semibold text-rose-600 dark:text-rose-400">
                      {playConsoleProfile.developerName}
                    </span>
                    <span className="text-[var(--ink-muted)]">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--ink)]">
                      <UserCheck className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Developed by {builtByName}</span>
                    </span>
                    {app.packageName ? (
                      <span className="font-mono font-normal text-[var(--ink-muted)]">
                        · {app.packageName}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* Magnetic Action Buttons (Try Live Demo + Store/Source links) */}
              <div className="flex flex-wrap items-center gap-2.5 sm:pt-1">
                {canTryDemo && (
                  <button
                    type="button"
                    onClick={() => setDemoOpen(true)}
                    className="console-snappy inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-600 via-red-500 to-amber-500 px-5 py-3 text-xs font-extrabold text-white shadow-lg shadow-rose-600/30 hover:-translate-y-0.5 hover:brightness-110 cursor-pointer"
                  >
                    <Smartphone className="h-4 w-4" />
                    <span>Try Live Demo</span>
                    <Play className="h-3.5 w-3.5 fill-current" />
                  </button>
                )}
                {app.playStoreUrl && (
                  <a
                    href={app.playStoreUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="console-snappy inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 hover:-translate-y-0.5 hover:brightness-110"
                  >
                    <Smartphone className="h-4 w-4" />
                    <span>Get on Google Play</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {app.appStoreUrl && (
                  <a
                    href={app.appStoreUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="console-snappy inline-flex items-center gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 text-xs font-bold text-[var(--ink)] hover:-translate-y-0.5 hover:border-rose-500/50"
                  >
                    <span>App Store</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {app.liveUrl && (
                  <a
                    href={app.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="console-snappy inline-flex items-center gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 text-xs font-bold text-[var(--ink)] hover:-translate-y-0.5 hover:border-rose-500/50"
                  >
                    <Globe className="h-3.5 w-3.5 text-rose-500" />
                    <span>Source / Web</span>
                    <ExternalLink className="h-3 w-3 opacity-70" />
                  </a>
                )}
              </div>
            </div>

            <p className="mt-5 text-base font-medium leading-relaxed text-[var(--ink-secondary)]">
              {app.shortDescription}
            </p>

            {/* Futuristic Telemetry Spec Strip (Includes Built By Developer!) */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                { label: 'Developed By', value: builtByName, icon: UserCheck },
                { label: 'Category', value: app.category || 'Productivity', icon: Layers },
                { label: 'Version', value: `v${app.version || '1.0.0'}`, icon: Cpu },
                { label: 'Content Rating', value: app.contentRating || 'Everyone', icon: ShieldCheck },
                { label: 'Pricing', value: app.priceLabel || 'Free · Non-Commercial', icon: Sparkles },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <div
                    key={m.label}
                    onMouseMove={updateSpotlight}
                    className="futuristic-spotlight-card console-snappy rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]/80 px-4 py-3.5 hover:-translate-y-0.5 hover:border-rose-500/35"
                  >
                    <div className="relative z-10 flex items-center justify-between">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                        {m.label}
                      </p>
                      <Icon className="h-3.5 w-3.5 text-rose-500/80" />
                    </div>
                    <p className="relative z-10 mt-1.5 text-xs font-bold text-[var(--ink)]">
                      {m.value}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Clickable Developer Attribution Card(s) inside App Details */}
            {matchedDevelopers.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {matchedDevelopers.map((dev) => {
                  const initials = dev.name
                    .split(/\s+/)
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  const hasSite = Boolean(dev.websiteUrl?.trim());
                  const Wrapper = hasSite ? 'a' : 'div';
                  const props = hasSite
                    ? { href: dev.websiteUrl, target: '_blank', rel: 'noreferrer' }
                    : {};
                  return (
                    <Wrapper
                      key={dev.id}
                      {...props}
                      className={`console-snappy inline-flex items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]/85 px-3.5 py-2 hover:border-rose-500/45 ${
                        hasSite ? 'cursor-pointer' : ''
                      }`}
                    >
                      <div className="h-8 w-8 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-rose-600 to-amber-500">
                        {dev.photoUrl ? (
                          <img
                            src={dev.photoUrl}
                            alt={dev.name}
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center font-mono text-[10px] font-extrabold text-white">
                            {initials}
                          </div>
                        )}
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold leading-tight text-[var(--ink)]">
                          {dev.name}
                        </p>
                        <p className="font-mono text-[10px] text-rose-500">
                          {dev.role}
                        </p>
                      </div>
                      {hasSite && (
                        <ExternalLink className="ml-1 h-3 w-3 text-[var(--ink-muted)]" />
                      )}
                    </Wrapper>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ═══ 2. FUTURISTIC INTERACTIVE DEVICE & SCREENSHOT SHOWCASE STAGE ═══ */}
        {totalShots > 0 && (
          <section
            className="console-reveal overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl backdrop-blur-xl sm:p-8"
            style={{ animationDelay: '100ms' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-5">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-rose-500">
                  Interactive UI Showcase
                </p>
                <h2 className="mt-0.5 font-[var(--font-display)] text-xl font-extrabold text-[var(--ink)] sm:text-2xl">
                  Explore {app.title} Screens
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {canTryDemo && (
                  <button
                    type="button"
                    onClick={() => setDemoOpen(true)}
                    className="console-snappy inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-3.5 py-1.5 font-mono text-[11px] font-extrabold text-slate-950 shadow-md shadow-emerald-500/20 hover:brightness-110 cursor-pointer"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>Run Interactive Phone Demo</span>
                  </button>
                )}
                {totalShots > 1 && (
                  <button
                    type="button"
                    onClick={() => setAutoPlay((v) => !v)}
                    className="console-snappy inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 font-mono text-[11px] font-semibold text-[var(--ink)] hover:border-rose-500/50 cursor-pointer"
                  >
                    {autoPlay ? (
                      <>
                        <Pause className="h-3 w-3 text-rose-500" />
                        <span>Auto-Play On</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 text-emerald-500" />
                        <span>Auto-Play Paused</span>
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxIdx(safeShotIdx)}
                  className="console-snappy inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-3 py-1.5 font-mono text-[11px] font-bold text-rose-600 dark:text-rose-300 ring-1 ring-rose-500/30 hover:bg-rose-600 hover:text-white cursor-pointer"
                >
                  <Maximize2 className="h-3 w-3" />
                  <span>Fullscreen</span>
                </button>
              </div>
            </div>

            <div className="mt-7 grid items-center gap-8 lg:grid-cols-12">
              {/* Left: Levitating Futuristic Smartphone Mockup Stage */}
              <div className="flex flex-col items-center justify-center lg:col-span-5">
                <div className="relative flex items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-6 rounded-full opacity-40 blur-3xl"
                    style={{
                      background: `radial-gradient(circle, ${accent}66 0%, rgba(225,29,72,0.22) 55%, transparent 75%)`,
                    }}
                  />

                  {totalShots > 1 && (
                    <button
                      type="button"
                      onClick={goPrevShot}
                      aria-label="Previous screenshot"
                      className="console-snappy z-20 -mr-3 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-strong)] text-[var(--ink)] shadow-lg backdrop-blur-md hover:scale-110 hover:border-rose-500 hover:text-rose-500 cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                  )}

                  <div
                    onClick={() => setLightboxIdx(safeShotIdx)}
                    className="console-float-device group relative z-10 w-[238px] rounded-[38px] border-[6px] border-slate-800 bg-slate-950 p-1.5 shadow-[0_28px_70px_rgba(0,0,0,0.55)] ring-1 ring-white/15 sm:w-[264px] cursor-pointer"
                  >
                    <div className="pointer-events-none absolute left-1/2 top-3 z-20 h-4 w-20 -translate-x-1/2 rounded-full bg-black/90 ring-1 ring-white/10" />
                    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[30px] bg-slate-900">
                      <img
                        key={`stage-shot-${safeShotIdx}`}
                        src={app.screenshots[safeShotIdx]}
                        alt={`${app.title} Screen ${safeShotIdx + 1}`}
                        className="console-screen-swap h-full w-full object-cover"
                      />
                      <div className="console-snappy pointer-events-none absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/65 via-transparent to-transparent pb-4 opacity-0 group-hover:opacity-100">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1 font-mono text-[10px] font-bold text-white backdrop-blur-md">
                          <Maximize2 className="h-3 w-3" />
                          Click to Zoom
                        </span>
                      </div>
                    </div>
                  </div>

                  {totalShots > 1 && (
                    <button
                      type="button"
                      onClick={goNextShot}
                      aria-label="Next screenshot"
                      className="console-snappy z-20 -ml-3 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-strong)] text-[var(--ink)] shadow-lg backdrop-blur-md hover:scale-110 hover:border-rose-500 hover:text-rose-500 cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  )}
                </div>

                {totalShots > 1 && (
                  <div className="mt-5 flex items-center gap-2">
                    {app.screenshots.map((_, i) => {
                      const active = i === safeShotIdx;
                      return (
                        <button
                          key={`dot-${i}`}
                          type="button"
                          onClick={() => {
                            setAutoPlay(false);
                            setActiveShotIdx(i);
                          }}
                          aria-label={`View screen ${i + 1}`}
                          className={`console-snappy h-2 rounded-full cursor-pointer ${
                            active
                              ? 'w-7 bg-gradient-to-r from-rose-500 to-amber-400'
                              : 'w-2 bg-[var(--border-strong)] hover:bg-rose-400/60'
                          }`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right: Interactive Screen Selector Grid */}
              <div className="space-y-4 lg:col-span-7">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[var(--ink-secondary)]">
                    Screen {String(safeShotIdx + 1).padStart(2, '0')} of{' '}
                    {String(totalShots).padStart(2, '0')}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                    Select any screen · Click phone to zoom
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 sm:gap-4">
                  {app.screenshots.map((src, idx) => {
                    const isSelected = idx === safeShotIdx;
                    return (
                      <button
                        key={`${app.id}-thumb-${idx}`}
                        type="button"
                        onClick={() => {
                          setAutoPlay(false);
                          setActiveShotIdx(idx);
                        }}
                        onDoubleClick={() => setLightboxIdx(idx)}
                        className={`console-snappy group relative aspect-[9/16] overflow-hidden rounded-2xl border bg-slate-950 text-left cursor-pointer ${
                          isSelected
                            ? 'scale-[1.02] border-rose-500 ring-2 ring-rose-500/50 shadow-xl shadow-rose-500/15'
                            : 'border-[var(--border)] opacity-80 hover:-translate-y-1 hover:opacity-100 hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <img
                          src={src}
                          alt={`${app.title} Screenshot ${idx + 1}`}
                          className="console-snappy h-full w-full object-cover group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent p-2">
                          <span
                            className={`inline-flex rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                              isSelected
                                ? 'bg-rose-600 text-white'
                                : 'bg-black/55 text-slate-200'
                            }`}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ═══ 3. COORDINATED ABOUT OVERVIEW + WHAT'S NEW (BALANCED 2-COLUMN ROW) ═══ */}
        <section
          className="console-reveal grid gap-6 lg:grid-cols-12"
          style={{ animationDelay: '150ms' }}
        >
          {/* Left: Clean Executive About Overview Card */}
          <div
            onMouseMove={updateSpotlight}
            className={`futuristic-spotlight-card flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl backdrop-blur-xl sm:p-7 ${
              app.releaseNotes ? 'lg:col-span-7' : 'lg:col-span-12'
            }`}
          >
            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-rose-500">
                    App Overview
                  </p>
                  <h2 className="mt-0.5 font-[var(--font-display)] text-xl font-extrabold text-[var(--ink)] sm:text-2xl">
                    About {app.title}
                  </h2>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/12 text-rose-500 ring-1 ring-rose-500/25">
                  <BookOpen className="h-5 w-5" />
                </span>
              </div>

              <div className="space-y-3 text-sm leading-7 text-[var(--ink-secondary)]">
                {structured.intro.map((para, idx) => (
                  <p
                    key={`intro-${idx}`}
                    className={
                      idx === 0 && structured.intro.length > 1
                        ? 'font-[var(--font-display)] text-base font-bold text-[var(--ink)]'
                        : ''
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>
            </div>

            {canTryDemo && (
              <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]/80 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[var(--ink)]">
                    Experience {app.title} right in your browser
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Interactive mobile simulator with live tools, lessons &amp; AI coach
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDemoOpen(true)}
                  className="console-snappy inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 px-4 py-2 text-xs font-extrabold text-white shadow-md hover:brightness-110 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Try Demo</span>
                </button>
              </div>
            )}
          </div>

          {/* Right: Matching Height What's New Changelog Card */}
          {app.releaseNotes && (
            <div className="flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xl backdrop-blur-xl lg:col-span-5">
              <div
                className="h-1.5 w-full shrink-0"
                style={{
                  background: `linear-gradient(90deg, ${accent}, #e11d48, #14b8a6)`,
                }}
              />
              <div className="flex flex-1 flex-col justify-between p-6 sm:p-7 space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-rose-500">
                      <Tag className="h-3.5 w-3.5" />
                      <span>What&apos;s New</span>
                    </p>
                    <span className="rounded-lg bg-[var(--surface-subtle)] px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--ink)]">
                      v{app.version || '1.0.0'}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {releaseLines.map((line, i) => {
                      const isBullet = line.startsWith('•') || line.startsWith('-');
                      return (
                        <p
                          key={`rel-${i}`}
                          className={
                            isBullet
                              ? 'flex items-start gap-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]'
                              : 'text-sm font-bold text-[var(--ink)]'
                          }
                        >
                          {isBullet ? (
                            <>
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                              <span>{line.replace(/^[•-]\s*/, '')}</span>
                            </>
                          ) : (
                            line
                          )}
                        </p>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ═══ 4. FEATURE SPOTLIGHT BENTO ROW (COORDINATED CARDS — ZERO WALL OF TEXT!) ═══ */}
        {structured.spotlights.length > 0 && (
          <section
            className={`console-reveal grid gap-5 ${
              structured.spotlights.length === 1
                ? 'grid-cols-1'
                : structured.spotlights.length === 2
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-3'
            }`}
            style={{ animationDelay: '185ms' }}
          >
            {structured.spotlights.map((sec, idx) => (
              <div
                key={`spot-${idx}`}
                onMouseMove={updateSpotlight}
                className="futuristic-spotlight-card console-snappy flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl backdrop-blur-xl hover:-translate-y-1 hover:border-rose-500/40"
              >
                <div className="relative z-10 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 font-mono text-xs font-extrabold text-rose-500">
                    0{idx + 1}
                  </span>
                  <h3 className="font-[var(--font-display)] text-base font-extrabold leading-snug text-[var(--ink)]">
                    {sec.title}
                  </h3>
                </div>
                <div className="relative z-10 mt-3.5 space-y-2.5 text-xs leading-6 text-[var(--ink-secondary)]">
                  {sec.paragraphs.map((p, pi) => (
                    <p key={`sp-${pi}`}>{p}</p>
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* ═══ 5. KEY HIGHLIGHTS & FEATURES (FULL-WIDTH COORDINATED BENTO GRID) ═══ */}
        {app.features.length > 0 && (
          <section
            className="console-reveal rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl backdrop-blur-xl sm:p-8"
            style={{ animationDelay: '215ms' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-[var(--border)]">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-500">
                  Core Capabilities
                </p>
                <h2 className="mt-0.5 flex items-center gap-2 font-[var(--font-display)] text-xl font-extrabold text-[var(--ink)]">
                  <Sparkles className="h-4.5 w-4.5 text-rose-500" />
                  <span>Key Highlights &amp; Features</span>
                </h2>
              </div>
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
                {app.features.length} Highlights
              </span>
            </div>

            <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {app.features.map((feat, idx) => (
                <div
                  key={`feat-${idx}`}
                  onMouseMove={updateSpotlight}
                  className="futuristic-spotlight-card console-snappy flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]/75 p-4 hover:-translate-y-0.5 hover:border-emerald-500/45"
                >
                  <div className="relative z-10 flex items-center justify-between">
                    <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                    <span className="font-mono text-[10px] font-bold text-[var(--ink-muted)]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="relative z-10 text-xs font-medium leading-relaxed text-[var(--ink-secondary)]">
                    {feat}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ═══ 6. STRUCTURED MODULES / CURRICULUM BENTO GRID (BALANCED 3-COLUMN GRID!) ═══ */}
        {structured.numberedItems.length > 0 && (
          <section
            className="console-reveal rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl backdrop-blur-xl sm:p-8"
            style={{ animationDelay: '245ms' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-5">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-rose-500">
                  Inside The App
                </p>
                <h2 className="mt-0.5 font-[var(--font-display)] text-xl font-extrabold text-[var(--ink)]">
                  {structured.numberedHeading || 'Complete Module Breakdown'}
                </h2>
              </div>
              <span className="rounded-full bg-rose-500/15 px-3 py-1 font-mono text-[11px] font-bold text-rose-600 dark:text-rose-300">
                {structured.numberedItems.length} Modules
              </span>
            </div>

            <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {structured.numberedItems.map((item) => (
                <div
                  key={`mod-${item.num}`}
                  onMouseMove={updateSpotlight}
                  className="futuristic-spotlight-card console-snappy flex flex-col gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]/75 p-4 hover:-translate-y-0.5 hover:border-rose-500/40"
                >
                  <div className="relative z-10 flex items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 font-mono text-[11px] font-extrabold text-rose-600 dark:text-rose-300">
                      {item.num}
                    </span>
                    <h3 className="font-[var(--font-display)] text-sm font-bold leading-snug text-[var(--ink)]">
                      {item.title}
                    </h3>
                  </div>
                  {item.detail && (
                    <p className="relative z-10 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {item.detail}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* ═══ INTERACTIVE FULLSCREEN SCREENSHOT LIGHTBOX ═══ */}
      {lightboxIdx !== null && totalShots > 0 && (
        <div
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl animate-[fadeIn_200ms_ease-out]"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="console-snappy absolute right-5 top-5 rounded-full border border-white/15 bg-white/10 p-2.5 text-white hover:bg-white/25 cursor-pointer"
            aria-label="Close screenshot preview"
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
            <div className="flex items-center gap-3 rounded-full border border-white/15 bg-black/60 px-4 py-1.5 font-mono text-xs font-semibold text-white backdrop-blur-md">
              <span>
                {String(lightboxIdx + 1).padStart(2, '0')} / {String(totalShots).padStart(2, '0')}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-300">{app.title}</span>
            </div>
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

      {/* ═══ LIVE INTERACTIVE MOBILE PHONE APP DEMO SIMULATOR ═══ */}
      {demoOpen && isBaristaDemo && (
        <InteractiveBaristaDemo
          onClose={() => setDemoOpen(false)}
          appLogo={app.logoUrl || './images/apps/barista-academy/logo.png'}
        />
      )}

      {/* Generic Live Web Demo in Phone Frame for any future app with a web demo URL */}
      {demoOpen && !isBaristaDemo && hasWebDemo && (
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
              src={app.liveUrl}
              title={`${app.title} Live Demo`}
              className="h-full w-full rounded-[38px] bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
