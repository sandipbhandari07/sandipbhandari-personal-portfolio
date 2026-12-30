import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import {
  ArrowLeft,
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
  X,
} from 'lucide-react';
import type { ThemeMode } from '@/config/scene';
import type { PlayConsoleApp } from '@/data/portfolio';
import { usePortfolio } from '@/context/PortfolioContext';
import { PHASE_META } from './PlayConsolePage';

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

interface ParsedBlock {
  kind: 'heading' | 'numbered' | 'paragraph';
  text: string;
  num?: string;
  lead?: string;
}

/** Smart formatter so structured Play Store descriptions render as crisp futuristic sections instead of plain walls of text */
function parseDescriptionBlocks(raw: string): ParsedBlock[] {
  const lines = raw
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  return lines.map((line) => {
    const numMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (numMatch) {
      const rest = numMatch[2];
      const dashSplit = rest.split(/\s+—\s+/);
      if (dashSplit.length >= 2) {
        return {
          kind: 'numbered',
          num: numMatch[1].padStart(2, '0'),
          lead: dashSplit[0],
          text: dashSplit.slice(1).join(' — '),
        };
      }
      return { kind: 'numbered', num: numMatch[1].padStart(2, '0'), text: rest };
    }

    const isUpperHeading =
      line.length <= 72 &&
      line === line.toUpperCase() &&
      /[A-Z]{3,}/.test(line);
    if (isUpperHeading) {
      return { kind: 'heading', text: line };
    }

    return { kind: 'paragraph', text: line };
  });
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

  const phaseMeta = PHASE_META[app.phase];
  const PhaseIcon = phaseMeta.icon;
  const accent = app.accentColor || '#e11d48';
  const totalShots = app.screenshots.length;

  const safeShotIdx = totalShots > 0 ? activeShotIdx % totalShots : 0;

  // Auto-cycle interactive phone showcase smoothly
  useEffect(() => {
    if (!autoPlay || totalShots <= 1 || lightboxIdx !== null) return;
    const id = window.setInterval(() => {
      setActiveShotIdx((prev) => (prev + 1) % totalShots);
    }, 4200);
    return () => window.clearInterval(id);
  }, [autoPlay, totalShots, lightboxIdx]);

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

  const descriptionBlocks = useMemo(
    () => parseDescriptionBlocks(app.longDescription || app.shortDescription),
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
            <span
              className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold sm:inline-flex ${phaseMeta.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${phaseMeta.dotClass} animate-pulse`} />
              <span>{phaseMeta.label}</span>
            </span>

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

      <main className="relative z-10 mx-auto max-w-5xl space-y-10 px-4 pt-6 sm:px-6 sm:pt-8">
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
                className="console-snappy h-full w-full object-cover hover:scale-[1.03]"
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

                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {playConsoleProfile.developerName}
                    {app.packageName ? (
                      <span className="ml-2 font-mono font-normal text-[var(--ink-muted)]">
                        · {app.packageName}
                      </span>
                    ) : null}
                  </p>
                </div>
              </div>

              {/* Magnetic Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 sm:pt-1">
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

            {/* Futuristic Telemetry Spec Strip */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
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
          </div>
        </section>

        {/* ═══ 2. FUTURISTIC INTERACTIVE DEVICE & SCREENSHOT SHOWCASE STAGE ═══ */}
        {totalShots > 0 && (
          <section
            className="console-reveal overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl backdrop-blur-xl sm:p-8"
            style={{ animationDelay: '110ms' }}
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

              <div className="flex items-center gap-2">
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
                  {/* Ambient Device Halo */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-6 rounded-full opacity-40 blur-3xl"
                    style={{
                      background: `radial-gradient(circle, ${accent}66 0%, rgba(225,29,72,0.22) 55%, transparent 75%)`,
                    }}
                  />

                  {/* Prev Arrow */}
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

                  {/* Sleek 3D Titanium Smartphone Frame */}
                  <div
                    onClick={() => setLightboxIdx(safeShotIdx)}
                    className="console-float-device group relative z-10 w-[238px] rounded-[38px] border-[6px] border-slate-800 bg-slate-950 p-1.5 shadow-[0_28px_70px_rgba(0,0,0,0.55)] ring-1 ring-white/15 sm:w-[264px] cursor-pointer"
                  >
                    {/* Dynamic Island Speaker Pill */}
                    <div className="pointer-events-none absolute left-1/2 top-3 z-20 h-4 w-20 -translate-x-1/2 rounded-full bg-black/90 ring-1 ring-white/10" />

                    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[30px] bg-slate-900">
                      <img
                        key={`stage-shot-${safeShotIdx}`}
                        src={app.screenshots[safeShotIdx]}
                        alt={`${app.title} Screen ${safeShotIdx + 1}`}
                        className="console-screen-swap h-full w-full object-cover"
                      />
                      {/* Hover Zoom Hint */}
                      <div className="console-snappy pointer-events-none absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/65 via-transparent to-transparent pb-4 opacity-0 group-hover:opacity-100">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1 font-mono text-[10px] font-bold text-white backdrop-blur-md">
                          <Maximize2 className="h-3 w-3" />
                          Click to Zoom
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Next Arrow */}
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

                {/* Screen Progress Indicator Pills */}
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
                    Select any screen to preview · Click phone to expand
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

        {/* ═══ 3. STRUCTURED OVERVIEW + INTERACTIVE HIGHLIGHTS + RELEASE NOTES ═══ */}
        <section
          className="console-reveal grid gap-6 md:grid-cols-12"
          style={{ animationDelay: '180ms' }}
        >
          <div className={`space-y-6 ${app.releaseNotes ? 'md:col-span-8' : 'md:col-span-12'}`}>
            {/* Key Highlights Grid (elevated above long description for crisp scannability!) */}
            {app.features.length > 0 && (
              <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl backdrop-blur-xl sm:p-7">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 font-[var(--font-display)] text-lg font-extrabold text-[var(--ink)]">
                    <Sparkles className="h-4.5 w-4.5 text-rose-500" />
                    <span>Key Highlights &amp; Features</span>
                  </h2>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-300">
                    {app.features.length} Highlights
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {app.features.map((feat, idx) => (
                    <div
                      key={`feat-${idx}`}
                      onMouseMove={updateSpotlight}
                      className="futuristic-spotlight-card console-snappy flex items-start gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]/75 p-3.5 hover:-translate-y-0.5 hover:border-emerald-500/40"
                    >
                      <CheckCircle2 className="relative z-10 mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span className="relative z-10 text-xs font-medium leading-relaxed text-[var(--ink-secondary)]">
                        {feat}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* About This App (Clean Structured Typography) */}
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl backdrop-blur-xl sm:p-7">
              <h2 className="font-[var(--font-display)] text-lg font-extrabold text-[var(--ink)]">
                About this app
              </h2>

              <div className="mt-5 space-y-3.5 text-sm leading-7 text-[var(--ink-secondary)]">
                {descriptionBlocks.map((block, idx) => {
                  if (block.kind === 'heading') {
                    return (
                      <h3
                        key={`desc-h-${idx}`}
                        className="pt-3 font-mono text-xs font-extrabold uppercase tracking-widest text-rose-500 dark:text-rose-400"
                      >
                        {block.text}
                      </h3>
                    );
                  }
                  if (block.kind === 'numbered') {
                    return (
                      <div
                        key={`desc-n-${idx}`}
                        className="console-snappy flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/65 px-3.5 py-2.5 hover:border-rose-500/35"
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-rose-500/15 font-mono text-[10px] font-bold text-rose-600 dark:text-rose-300">
                          {block.num}
                        </span>
                        <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                          {block.lead ? (
                            <>
                              <strong className="font-semibold text-[var(--ink)]">
                                {block.lead}
                              </strong>{' '}
                              — {block.text}
                            </>
                          ) : (
                            block.text
                          )}
                        </p>
                      </div>
                    );
                  }
                  return <p key={`desc-p-${idx}`}>{block.text}</p>;
                })}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Futuristic Release Notes Panel */}
          {app.releaseNotes && (
            <div className="space-y-5 md:col-span-4">
              <div className="sticky top-20 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xl backdrop-blur-xl">
                <div
                  className="h-1.5 w-full"
                  style={{
                    background: `linear-gradient(90deg, ${accent}, #e11d48, #14b8a6)`,
                  }}
                />
                <div className="p-5 sm:p-6 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-rose-500">
                      <Tag className="h-3.5 w-3.5" />
                      <span>What&apos;s New</span>
                    </p>
                    <span className="rounded-lg bg-[var(--surface-subtle)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--ink)]">
                      v{app.version || '1.0.0'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {releaseLines.map((line, i) => {
                      const isBullet = line.startsWith('•') || line.startsWith('-');
                      return (
                        <p
                          key={`rel-${i}`}
                          className={
                            isBullet
                              ? 'flex items-start gap-2 text-xs leading-relaxed text-[var(--ink-secondary)]'
                              : 'text-xs font-semibold text-[var(--ink)]'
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
    </div>
  );
}
