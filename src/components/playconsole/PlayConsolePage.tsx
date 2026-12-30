import { useMemo, useState, type MouseEvent } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  HeartHandshake,
  Layers,
  Moon,
  Rocket,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { ThemeMode } from '@/config/scene';
import type { PlayAppPhase, PlayConsoleApp } from '@/data/portfolio';
import { usePortfolio } from '@/context/PortfolioContext';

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
    label: 'Released / Live',
    shortLabel: 'Released / Live',
    badgeClass:
      'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/35',
    dotClass: 'bg-emerald-400',
    glowColor: 'rgba(16, 185, 129, 0.28)',
    icon: CheckCircle2,
  },
  production: {
    label: 'Production Phase',
    shortLabel: 'Production',
    badgeClass:
      'bg-amber-500/15 text-amber-600 dark:text-amber-300 ring-1 ring-amber-500/35',
    dotClass: 'bg-amber-400',
    glowColor: 'rgba(245, 158, 11, 0.28)',
    icon: Rocket,
  },
  testing: {
    label: 'Testing Phase',
    shortLabel: 'Testing',
    badgeClass:
      'bg-sky-500/15 text-sky-600 dark:text-sky-300 ring-1 ring-sky-500/35',
    dotClass: 'bg-sky-400',
    glowColor: 'rgba(56, 189, 248, 0.28)',
    icon: FlaskConical,
  },
};

type FilterTab = 'all' | PlayAppPhase;

function updateSpotlight(e: MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

export function PlayConsolePage({
  theme,
  onToggleTheme,
  onBackToPortfolio,
  onOpenAppDetail,
  onOpenPrivacyPolicy,
}: PlayConsolePageProps) {
  const { playConsoleProfile, playConsoleApps } = usePortfolio();
  const [filter, setFilter] = useState<FilterTab>('all');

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

  const isWideShowcase = visibleApps.length === 1;

  return (
    <div className="play-console-bg simple-reader-smooth relative min-h-screen w-full overflow-x-hidden pb-24 text-[var(--ink)]">
      {/* Subtle Futuristic Crimson & Teal Ambient Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="play-console-orb-a" />
        <div className="play-console-orb-b" />
        <div className="play-console-grid" />
      </div>

      {/* Top Glass Navigation Bar (Aligned cleanly to max-w-6xl body) */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="console-snappy inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:-translate-x-0.5 hover:border-rose-500/60 hover:text-rose-500 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Portfolio</span>
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={playConsoleProfile.logoUrl}
                alt={playConsoleProfile.developerName}
                className="h-7 w-7 shrink-0 rounded-lg object-cover ring-1 ring-rose-500/40"
              />
              <div className="min-w-0">
                <p className="truncate font-[var(--font-display)] text-sm font-bold leading-tight text-[var(--ink)]">
                  {playConsoleProfile.developerName}
                </p>
                <p className="truncate font-mono text-[10px] uppercase tracking-wider text-rose-500 dark:text-rose-400">
                  Google Play Developer Hub
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => onOpenPrivacyPolicy()}
              className="console-snappy inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-emerald-500/50 hover:text-emerald-500 cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              <span className="hidden md:inline">Privacy Policy</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle dark and light mode"
              className="console-snappy inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-xs font-medium text-[var(--ink)] hover:border-rose-500/50 cursor-pointer"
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
                className="console-snappy inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-3.5 text-xs font-bold text-white shadow-md shadow-rose-600/25 hover:-translate-y-0.5 hover:brightness-110"
              >
                <span className="hidden sm:inline">Google Play</span>
                <span className="sm:hidden">Play</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl space-y-12 px-4 pt-8 sm:px-6 sm:pt-10">
        {/* ═══ FUTURISTIC PLAY CONSOLE DEVELOPER BANNER & IDENTITY CARD ═══ */}
        <section
          className="console-reveal overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl backdrop-blur-xl"
          style={{ animationDelay: '40ms' }}
        >
          {/* Header Banner with Shimmer Sweep */}
          <div className="futuristic-shimmer-sweep relative h-44 w-full overflow-hidden bg-gradient-to-r from-rose-700 via-red-600 to-rose-900 sm:h-60 md:h-68">
            <img
              src={playConsoleProfile.bannerUrl}
              alt={`${playConsoleProfile.developerName} Banner`}
              className="console-snappy h-full w-full object-cover object-center hover:scale-[1.03]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

            {/* Top-right Verified Developer Badge */}
            <div className="absolute right-4 top-4 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-3 py-1 font-mono text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                Verified Play Console Studio
              </span>
            </div>
          </div>

          {/* Profile Info & Interactive Telemetry Strip */}
          <div className="relative px-5 pb-7 pt-4 sm:px-8 sm:pb-8 sm:pt-5">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {/* Elevated Developer Avatar Logo */}
                <div className="console-snappy -mt-16 relative h-24 w-24 shrink-0 overflow-hidden rounded-3xl border-4 border-[var(--surface-strong)] bg-rose-600 shadow-xl shadow-rose-600/25 hover:scale-105 sm:-mt-20 sm:h-28 sm:w-28">
                  <img
                    src={playConsoleProfile.logoUrl}
                    alt={playConsoleProfile.developerName}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
                      {playConsoleProfile.developerName}
                    </h1>
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-rose-600 dark:text-rose-300 ring-1 ring-rose-500/30">
                      <Sparkles className="h-3 w-3" />
                      Official Dev Website
                    </span>
                  </div>
                  <p className="max-w-2xl text-sm font-medium text-[var(--ink-secondary)]">
                    {playConsoleProfile.tagline}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 sm:pt-1">
                <button
                  type="button"
                  onClick={() => onOpenPrivacyPolicy()}
                  className="console-snappy inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:-translate-y-0.5 hover:bg-emerald-500/20 cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>App Privacy Policy</span>
                </button>
              </div>
            </div>

            {playConsoleProfile.bio && (
              <p className="mt-5 max-w-3xl text-sm leading-relaxed text-[var(--ink-muted)]">
                {playConsoleProfile.bio}
              </p>
            )}

            {/* Interactive Click-to-Filter Phase Metrics */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(
                [
                  {
                    id: 'all',
                    label: 'Total Apps',
                    value: counts.all,
                    sub: 'SampadyaX Catalog',
                    accent: 'text-rose-500',
                    ring: 'ring-rose-500/45 border-rose-500/40',
                    dot: 'bg-rose-500',
                  },
                  {
                    id: 'live',
                    label: 'Released / Live',
                    value: counts.live,
                    sub: 'Public on Play Store',
                    accent: 'text-emerald-500',
                    ring: 'ring-emerald-500/45 border-emerald-500/40',
                    dot: 'bg-emerald-400',
                  },
                  {
                    id: 'production',
                    label: 'Production Phase',
                    value: counts.production,
                    sub: 'Rollout & Review',
                    accent: 'text-amber-500',
                    ring: 'ring-amber-500/45 border-amber-500/40',
                    dot: 'bg-amber-400',
                  },
                  {
                    id: 'testing',
                    label: 'Testing Phase',
                    value: counts.testing,
                    sub: 'Internal & Closed Beta',
                    accent: 'text-sky-500',
                    ring: 'ring-sky-500/45 border-sky-500/40',
                    dot: 'bg-sky-400',
                  },
                ] as const
              ).map((stat) => {
                const isSelected = filter === stat.id;
                return (
                  <button
                    key={stat.id}
                    type="button"
                    onClick={() => setFilter(stat.id)}
                    onMouseMove={updateSpotlight}
                    className={`futuristic-spotlight-card console-snappy group rounded-2xl border p-4 text-left cursor-pointer hover:-translate-y-1 ${
                      isSelected
                        ? `bg-[var(--surface-strong)] ring-2 shadow-lg ${stat.ring}`
                        : 'border-[var(--border)] bg-[var(--surface-subtle)]/75 hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="relative z-10 flex items-center justify-between">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                        {stat.label}
                      </p>
                      <span
                        className={`h-2 w-2 rounded-full ${stat.dot} ${
                          isSelected ? 'animate-pulse' : 'opacity-50 group-hover:opacity-100'
                        }`}
                      />
                    </div>
                    <p
                      className={`relative z-10 mt-1.5 font-[var(--font-display)] text-2xl font-extrabold sm:text-3xl ${stat.accent}`}
                    >
                      {stat.value}
                    </p>
                    <p className="relative z-10 mt-0.5 text-[11px] text-[var(--ink-muted)]">
                      {stat.sub}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ═══ FUTURISTIC 3-PHASE INTERACTIVE APP PIPELINE ═══ */}
        <section
          className="console-reveal space-y-6"
          style={{ animationDelay: '130ms' }}
        >
          {/* Pipeline Command Header + Glowing Segmented Filter Rail */}
          <div className="flex flex-col gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 backdrop-blur-xl sm:p-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-rose-500">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
                </span>
                <span>App Release Pipeline</span>
              </div>
              <h2 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
                Apps by {playConsoleProfile.developerName}
              </h2>
            </div>

            {/* Futuristic Glass Segmented Phase Switcher */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]/90 p-1.5 shadow-inner">
              {(
                [
                  { id: 'all', label: 'All Apps', count: counts.all, dot: 'bg-rose-400' },
                  { id: 'live', label: 'Released / Live', count: counts.live, dot: 'bg-emerald-400' },
                  { id: 'production', label: 'Production', count: counts.production, dot: 'bg-amber-400' },
                  { id: 'testing', label: 'Testing', count: counts.testing, dot: 'bg-sky-400' },
                ] as Array<{ id: FilterTab; label: string; count: number; dot: string }>
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`console-snappy inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-lg shadow-rose-600/30 scale-[1.02]'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--surface)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-white animate-pulse' : tab.dot}`}
                    />
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-[var(--surface)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Apps Showcase Grid or Futuristic Empty State */}
          {visibleApps.length === 0 ? (
            <div
              key={`empty-${filter}`}
              className="console-reveal rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-10 text-center backdrop-blur-xl sm:p-14"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500 ring-1 ring-rose-500/30 shadow-lg shadow-rose-500/10">
                <Smartphone className="h-7 w-7" />
              </div>
              <h3 className="mt-4 font-[var(--font-display)] text-lg font-bold text-[var(--ink)]">
                {filter === 'all'
                  ? 'Apps Launching Soon on SampadyaX'
                  : `No apps currently in ${PHASE_META[filter].label}`}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[var(--ink-muted)]">
                {filter === 'all'
                  ? 'New problem-solving, family-friendly apps are being prepared in the Play Console studio. Add or publish apps anytime from the 3D Admin Portal.'
                  : 'Switch to another phase tab or move any app into this phase from the Admin Portal.'}
              </p>
              {filter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="console-snappy mt-5 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-rose-600/25 hover:-translate-y-0.5 hover:brightness-110 cursor-pointer"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Show All Apps</span>
                </button>
              )}
            </div>
          ) : (
            <div
              className={
                isWideShowcase
                  ? 'grid grid-cols-1 gap-6'
                  : 'grid gap-6 md:grid-cols-2 lg:grid-cols-3'
              }
            >
              {visibleApps.map((app, idx) => {
                const meta = PHASE_META[app.phase];
                const PhaseIcon = meta.icon;
                const previewShots = app.screenshots.slice(0, isWideShowcase ? 4 : 3);

                return (
                  <article
                    key={`${filter}-${app.id}`}
                    onClick={() => onOpenAppDetail(app)}
                    onMouseMove={updateSpotlight}
                    style={{ animationDelay: `${idx * 75}ms` }}
                    className={`console-reveal futuristic-spotlight-card console-snappy group relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xl backdrop-blur-xl hover:-translate-y-1.5 hover:border-rose-500/45 hover:shadow-2xl cursor-pointer ${
                      isWideShowcase
                        ? 'grid md:grid-cols-12'
                        : 'flex flex-col'
                    }`}
                  >
                    {/* Feature Graphic Visual Stage */}
                    <div
                      className={`futuristic-shimmer-sweep relative overflow-hidden bg-slate-950 ${
                        isWideShowcase
                          ? 'aspect-[1024/500] md:aspect-auto md:col-span-6 md:min-h-[300px]'
                          : 'h-44 w-full'
                      }`}
                    >
                      {app.bannerUrl ? (
                        <img
                          src={app.bannerUrl}
                          alt={`${app.title} Banner`}
                          className={`console-snappy h-full w-full group-hover:scale-105 ${
                            isWideShowcase ? 'object-cover object-left' : 'object-cover object-center'
                          }`}
                        />
                      ) : (
                        <div
                          className="h-full w-full"
                          style={{
                            background: `radial-gradient(circle at 25% 30%, ${app.accentColor || '#e11d48'}66, transparent 65%), linear-gradient(135deg, #0f172a, #1e1b2e)`,
                          }}
                        />
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                      {/* Animated Floating Phase Badge */}
                      <div className="absolute left-4 top-4 z-10">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1 font-mono text-[10px] font-bold text-white backdrop-blur-md shadow-lg`}
                        >
                          <span className={`h-2 w-2 rounded-full ${meta.dotClass} animate-pulse`} />
                          <PhaseIcon className="h-3 w-3" />
                          <span>{meta.label}</span>
                        </span>
                      </div>

                      {/* Platform + Version Tag */}
                      <div className="absolute bottom-3.5 left-4 z-10 flex items-center gap-2">
                        <span className="rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-200 backdrop-blur-md">
                          {app.platform || 'Android'} · v{app.version || '1.0.0'}
                        </span>
                        <span className="rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 font-mono text-[10px] font-semibold text-emerald-300 backdrop-blur-md">
                          {app.category}
                        </span>
                      </div>
                    </div>

                    {/* Interactive App Content & Mini-Screenshots Peek */}
                    <div
                      className={`relative z-10 flex flex-1 flex-col justify-between p-6 ${
                        isWideShowcase ? 'md:col-span-6 sm:p-7' : 'p-5'
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-start gap-3.5">
                          {/* Elevated Glowing App Icon */}
                          <div
                            className="console-snappy h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-[var(--surface-strong)] bg-slate-900 shadow-lg group-hover:scale-105"
                            style={{
                              boxShadow: `0 10px 26px ${app.accentColor || '#e11d48'}33`,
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
                                className="flex h-full w-full items-center justify-center font-[var(--font-display)] text-xl font-extrabold text-white"
                                style={{ backgroundColor: app.accentColor || '#e11d48' }}
                              >
                                {app.title.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-[var(--font-display)] text-xl font-extrabold tracking-tight text-[var(--ink)] group-hover:text-rose-500 transition-colors">
                                {app.title}
                              </h3>
                            </div>
                            <p className="mt-0.5 font-mono text-[11px] text-[var(--ink-muted)]">
                              {app.packageName || `${playConsoleProfile.developerName} Studio`}
                            </p>
                            <span
                              className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${meta.badgeClass}`}
                            >
                              <PhaseIcon className="h-3 w-3" />
                              <span>{meta.label}</span>
                            </span>
                          </div>
                        </div>

                        <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                          {app.shortDescription}
                        </p>

                        {/* Interactive Mini Phone Screen Preview Strip */}
                        {previewShots.length > 0 && (
                          <div className="space-y-1.5 pt-1">
                            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                              Screen Previews ({app.screenshots.length})
                            </p>
                            <div className="flex items-center gap-2">
                              {previewShots.map((shot, sIdx) => (
                                <div
                                  key={`${app.id}-mini-${sIdx}`}
                                  className="console-snappy h-20 w-12 overflow-hidden rounded-xl border border-[var(--border)] bg-slate-950 shadow-sm group-hover:-translate-y-0.5"
                                  style={{ transitionDelay: `${sIdx * 35}ms` }}
                                >
                                  <img
                                    src={shot}
                                    alt={`${app.title} Preview ${sIdx + 1}`}
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                              ))}
                              {app.screenshots.length > previewShots.length && (
                                <div className="flex h-20 w-12 items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] font-mono text-[11px] font-bold text-[var(--ink-muted)]">
                                  +{app.screenshots.length - previewShots.length}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Futuristic Magnetic CTA Footer */}
                      <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4">
                        <span className="font-mono text-[11px] font-semibold text-[var(--ink-muted)]">
                          {app.priceLabel || 'Free · Non-Commercial'}
                        </span>
                        <span className="console-snappy inline-flex items-center gap-1.5 rounded-xl bg-rose-500/12 px-3.5 py-2 text-xs font-extrabold text-rose-600 dark:text-rose-300 ring-1 ring-rose-500/30 group-hover:bg-gradient-to-r group-hover:from-rose-600 group-hover:to-red-600 group-hover:text-white group-hover:shadow-md group-hover:shadow-rose-600/25">
                          <span>Explore App</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* ═══ FAMILY-FRIENDLY NON-COMMERCIAL PROMISE & PRIVACY BANNER ═══ */}
        <section
          onMouseMove={updateSpotlight}
          className="console-reveal futuristic-spotlight-card rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-[var(--surface)] to-rose-500/10 p-6 backdrop-blur-xl sm:p-8"
          style={{ animationDelay: '220ms' }}
        >
          <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>100% Family-Friendly · Non-Commercial Mission</span>
              </div>
              <h3 className="font-[var(--font-display)] text-xl font-bold text-[var(--ink)]">
                Built to Solve Problems — Never to Exploit Users
              </h3>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                Every application published under <strong>{playConsoleProfile.developerName}</strong> is created with zero intention of earning money, zero vulgar or discriminatory content, and strict respect for user privacy across all ages.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenPrivacyPolicy()}
              className="console-snappy inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-600/20 hover:-translate-y-0.5 hover:bg-emerald-500 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Open Privacy Policy</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
