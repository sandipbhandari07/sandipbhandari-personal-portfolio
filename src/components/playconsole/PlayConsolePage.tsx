import { useMemo, useRef, useState, type MouseEvent } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Crown,
  ExternalLink,
  FlaskConical,
  Globe,
  HeartHandshake,
  Layers,
  Mail,
  Moon,
  Play,
  Rocket,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Users,
  Zap,
} from 'lucide-react';
import type { ThemeMode } from '@/config/scene';
import type { PlayAppPhase, PlayConsoleApp } from '@/data/portfolio';
import { usePortfolio } from '@/context/PortfolioContext';
import { InteractiveBaristaDemo } from './InteractiveBaristaDemo';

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
    label: 'Released',
    shortLabel: 'Released',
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
  const [cardShotIdx, setCardShotIdx] = useState<Record<string, number>>({});
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0 });
  const [demoApp, setDemoApp] = useState<PlayConsoleApp | null>(null);
  const catalogRef = useRef<HTMLElement | null>(null);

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
  const primaryEmail = playConsoleProfile.contactEmail || 'bhandarisandip882@gmail.com';
  const secondaryEmail = playConsoleProfile.secondaryEmail ?? 'dipnas882@gmail.com';
  const consoleDevelopers = playConsoleProfile.developers ?? [];

  const canRunDemo = (app: PlayConsoleApp) =>
    app.slug === 'barista-academy' ||
    app.id === 'barista-academy' ||
    app.title.toLowerCase().includes('barista');

  const handleHeroStageMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroTilt({ rx: -y * 9, ry: x * 11 });
    updateSpotlight(e);
  };

  const scrollToCatalog = (nextFilter?: FilterTab) => {
    if (nextFilter) setFilter(nextFilter);
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="play-console-bg simple-reader-smooth relative min-h-screen w-full overflow-x-hidden pb-24 text-[var(--ink)]">
      {/* Futuristic Studio Ambient Atmosphere */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="play-console-orb-a" />
        <div className="play-console-orb-b" />
        <div className="play-console-grid" />
      </div>

      {/* ═══ SLEEK MINIMAL FLOATING TOP COMMAND BAR ═══ */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="console-snappy inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:-translate-x-0.5 hover:border-rose-500/60 hover:text-rose-500 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Portfolio</span>
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={playConsoleProfile.logoUrl}
                alt={playConsoleProfile.developerName}
                className="h-8 w-8 shrink-0 rounded-xl object-cover shadow-md ring-1 ring-rose-500/45"
              />
              <div className="min-w-0">
                <p className="truncate font-[var(--font-display)] text-sm font-extrabold tracking-tight text-[var(--ink)]">
                  {playConsoleProfile.developerName}
                </p>
                <p className="truncate font-mono text-[10px] font-semibold uppercase tracking-widest text-rose-500">
                  App Product Hub
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenPrivacyPolicy()}
              className="console-snappy hidden h-9 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-emerald-500/50 hover:text-emerald-500 cursor-pointer md:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              <span>Privacy Policy</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle dark and light mode"
              className="console-snappy inline-flex h-9 items-center rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-xs text-[var(--ink)] hover:border-rose-500/50 cursor-pointer"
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
                <span className="hidden sm:inline">Play Store</span>
                <span className="sm:hidden">Play</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl space-y-14 px-4 pt-8 sm:px-6 sm:pt-12">
        {/* ═══ 1. FUTURISTIC PRODUCT LAUNCH HERO STAGE (ASYMMETRICAL 2-COLUMN) ═══ */}
        <section className="console-reveal grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Bold Brand Identity, Mission & Interactive Actions */}
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-rose-500/35 bg-rose-500/12 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
                </span>
                <span>Official Google Play Studio</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>Free · Family-Friendly</span>
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3.5">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border-2 border-rose-500/40 bg-rose-600 shadow-lg shadow-rose-600/25">
                  <img
                    src={playConsoleProfile.logoUrl}
                    alt={playConsoleProfile.developerName}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <h1 className="font-[var(--font-display)] text-4xl font-black tracking-tight sm:text-5xl lg:text-[54px] lg:leading-[1.05]">
                    <span className="hub-gradient-text">{playConsoleProfile.developerName}</span>
                  </h1>
                  <p className="mt-0.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--ink-muted)]">
                    Problem-Solving Mobile Apps · Built for Everyone
                  </p>
                </div>
              </div>

              <p className="max-w-xl pt-1 text-base font-medium leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
                {playConsoleProfile.tagline}
              </p>

              {playConsoleProfile.bio && (
                <p className="max-w-xl text-sm leading-relaxed text-[var(--ink-muted)]">
                  {playConsoleProfile.bio}
                </p>
              )}
            </div>

            {/* Interactive Primary Launch Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToCatalog()}
                className="console-snappy inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 px-5 text-xs font-extrabold text-white shadow-lg shadow-rose-600/30 hover:-translate-y-0.5 hover:brightness-110 cursor-pointer"
              >
                <Zap className="h-4 w-4" />
                <span>Explore App Hub</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </button>

              {featuredApp && canRunDemo(featuredApp) && (
                <button
                  type="button"
                  onClick={() => setDemoApp(featuredApp)}
                  className="console-snappy inline-flex h-11 items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/12 px-5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300 shadow-sm hover:-translate-y-0.5 hover:bg-emerald-500/20 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Try {featuredApp.title} Live</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onOpenPrivacyPolicy()}
                className="console-snappy inline-flex h-11 items-center gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-bold text-[var(--ink)] hover:-translate-y-0.5 hover:border-emerald-500/50 cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                <span>Privacy Policy</span>
              </button>
            </div>

            {/* Direct Dual Contact Strip */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={`mailto:${primaryEmail}`}
                title="Primary Console Email"
                className="console-snappy inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 px-3 py-1.5 font-mono text-[11px] font-semibold text-[var(--ink-secondary)] hover:border-rose-500/50 hover:text-rose-500"
              >
                <Mail className="h-3.5 w-3.5 text-rose-500" />
                <span>{primaryEmail}</span>
              </a>
              {secondaryEmail && secondaryEmail !== primaryEmail && (
                <a
                  href={`mailto:${secondaryEmail}`}
                  title="Secondary Support Email"
                  className="console-snappy inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 px-3 py-1.5 font-mono text-[11px] font-semibold text-[var(--ink-muted)] hover:border-amber-500/50 hover:text-amber-500"
                >
                  <Mail className="h-3.5 w-3.5 text-amber-500" />
                  <span>{secondaryEmail}</span>
                </a>
              )}
            </div>
          </div>

          {/* Right: Interactive 3D-Tilt Futuristic Studio & Featured Product Stage */}
          <div className="lg:col-span-5">
            <div
              onMouseMove={handleHeroStageMove}
              onMouseLeave={() => setHeroTilt({ rx: 0, ry: 0 })}
              style={{
                transform: `perspective(1000px) rotateX(${heroTilt.rx}deg) rotateY(${heroTilt.ry}deg)`,
                transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="futuristic-spotlight-card relative overflow-hidden rounded-[32px] border border-[var(--border-strong)] bg-[var(--surface)] p-4 shadow-[0_28px_80px_rgba(0,0,0,0.28)] backdrop-blur-2xl sm:p-5"
            >
              {/* Ambient Aurora Behind Stage */}
              <div
                aria-hidden="true"
                className="hub-aurora-glow pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-rose-600/25 blur-3xl"
              />

              {/* Studio Brand Banner Window */}
              <div className="futuristic-shimmer-sweep relative h-36 overflow-hidden rounded-2xl border border-white/10 bg-rose-700 shadow-lg">
                <img
                  src={playConsoleProfile.bannerUrl}
                  alt={`${playConsoleProfile.developerName} Studio`}
                  className="h-full w-full object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-2.5 py-0.5 font-mono text-[10px] font-bold text-white backdrop-blur-md">
                  <Sparkles className="h-3 w-3 text-amber-300" />
                  <span>{counts.all} Studio {counts.all === 1 ? 'Product' : 'Products'}</span>
                </span>
              </div>

              {/* Interactive Featured App Spotlight Dock */}
              {featuredApp ? (
                <div className="relative z-10 mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]/85 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-rose-500">
                      Featured App
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${PHASE_META[featuredApp.phase].badgeClass}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${PHASE_META[featuredApp.phase].dotClass} animate-pulse`}
                      />
                      <span>{PHASE_META[featuredApp.phase].label}</span>
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-3.5">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[var(--border)] bg-slate-900 shadow-md">
                      {featuredApp.logoUrl ? (
                        <img
                          src={featuredApp.logoUrl}
                          alt={featuredApp.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-rose-600 font-bold text-white">
                          {featuredApp.title.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate font-[var(--font-display)] text-lg font-extrabold text-[var(--ink)]">
                        {featuredApp.title}
                      </h2>
                      <p className="line-clamp-2 text-xs text-[var(--ink-secondary)]">
                        {featuredApp.shortDescription}
                      </p>
                    </div>
                  </div>

                  {/* Quick Interactive Actions on Featured Card */}
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenAppDetail(featuredApp)}
                      className="console-snappy inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--ink)] px-3 py-2.5 text-xs font-bold text-[var(--bg)] hover:opacity-90 cursor-pointer"
                    >
                      <span>View Product</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                    {canRunDemo(featuredApp) ? (
                      <button
                        type="button"
                        onClick={() => setDemoApp(featuredApp)}
                        className="console-snappy inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 px-3 py-2.5 text-xs font-extrabold text-white shadow-md hover:brightness-110 cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Live Demo</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => scrollToCatalog()}
                        className="console-snappy inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-xs font-bold text-[var(--ink)] cursor-pointer"
                      >
                        <span>All Apps</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="relative z-10 mt-4 rounded-2xl border border-dashed border-[var(--border-strong)] p-5 text-center">
                  <p className="text-xs font-semibold text-[var(--ink-muted)]">
                    Apps added from Admin Panel appear here automatically.
                  </p>
                </div>
              )}

              {/* Compact Interactive Phase Telemetry Counters */}
              <div className="relative z-10 mt-3.5 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'live', label: 'Released', value: counts.live, col: 'text-emerald-500' },
                    { id: 'production', label: 'Production', value: counts.production, col: 'text-amber-500' },
                    { id: 'testing', label: 'Testing', value: counts.testing, col: 'text-sky-500' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => scrollToCatalog(m.id)}
                    className="console-snappy rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/70 px-3 py-2.5 text-center hover:-translate-y-0.5 hover:border-rose-500/40 cursor-pointer"
                  >
                    <p className={`font-[var(--font-display)] text-lg font-black leading-none ${m.col}`}>
                      {m.value}
                    </p>
                    <p className="mt-1 font-mono text-[9px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                      {m.label}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ═══ 2. INTERACTIVE PRODUCT SHOWCASE & APP STOREFRONT ═══ */}
        <section
          ref={catalogRef}
          className="console-reveal space-y-6 scroll-mt-24"
          style={{ animationDelay: '100ms' }}
        >
          {/* Floating Glass Filter Bar */}
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-rose-500">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Interactive Product Storefront</span>
              </p>
              <h2 className="mt-1 font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
                Apps &amp; Release Pipeline
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-sm backdrop-blur-xl">
              {(
                [
                  { id: 'all', label: 'All Apps', count: counts.all, dot: 'bg-rose-500' },
                  { id: 'live', label: 'Released', count: counts.live, dot: 'bg-emerald-400' },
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
                        ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-md shadow-rose-600/25'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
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
                          : 'bg-[var(--surface-subtle)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Product Showcase Cards */}
          {visibleApps.length === 0 ? (
            <div
              key={`empty-${filter}`}
              className="console-reveal rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-12 text-center backdrop-blur-xl"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500">
                <Smartphone className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-[var(--font-display)] text-lg font-bold text-[var(--ink)]">
                {filter === 'all'
                  ? 'New Apps Launching Soon'
                  : `No apps currently in ${PHASE_META[filter].label}`}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[var(--ink-muted)]">
                {filter === 'all'
                  ? 'Add and manage apps anytime from your 3D Studio Admin Panel.'
                  : 'Switch to another phase filter or promote an app from your Admin Panel.'}
              </p>
              {filter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="console-snappy mt-5 inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 cursor-pointer"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Show All Apps</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {visibleApps.map((app, idx) => {
                const meta = PHASE_META[app.phase];
                const PhaseIcon = meta.icon;
                const shots = app.screenshots || [];
                const activeScreen = shots.length > 0 ? (cardShotIdx[app.id] || 0) % shots.length : 0;
                const appAccent = app.accentColor || '#e11d48';

                return (
                  <article
                    key={`${filter}-${app.id}`}
                    onMouseMove={updateSpotlight}
                    style={{ animationDelay: `${idx * 70}ms` }}
                    className="console-reveal futuristic-spotlight-card console-snappy group relative overflow-hidden rounded-[32px] border border-[var(--border)] bg-[var(--surface)] shadow-2xl backdrop-blur-2xl hover:border-rose-500/45"
                  >
                    {/* Subtle Top Accent Laser Beam */}
                    <div
                      className="h-1 w-full"
                      style={{
                        background: `linear-gradient(90deg, ${appAccent}, #e11d48, #14b8a6)`,
                      }}
                    />

                    <div className="relative z-10 grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-12">
                      {/* Left (7 cols): Product Story, Highlights, Interactive CTAs */}
                      <div className="space-y-5 lg:col-span-7">
                        <div className="flex flex-wrap items-start gap-4">
                          <div
                            className="console-snappy h-18 w-18 shrink-0 overflow-hidden rounded-2xl border-2 border-[var(--surface-strong)] bg-slate-900 shadow-xl group-hover:scale-105"
                            style={{ boxShadow: `0 14px 32px ${appAccent}38` }}
                          >
                            {app.logoUrl ? (
                              <img
                                src={app.logoUrl}
                                alt={app.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div
                                className="flex h-full w-full items-center justify-center font-[var(--font-display)] text-2xl font-extrabold text-white"
                                style={{ backgroundColor: appAccent }}
                              >
                                {app.title.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 font-mono text-[10px] font-bold ${meta.badgeClass}`}
                              >
                                <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass} animate-pulse`} />
                                <PhaseIcon className="h-3 w-3" />
                                <span>{meta.label}</span>
                              </span>
                              <span className="rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--ink-secondary)]">
                                {app.category} · v{app.version || '1.0.0'}
                              </span>
                            </div>

                            <h3 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
                              {app.title}
                            </h3>

                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-[var(--ink-muted)]">
                              <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                                <Users className="h-3 w-3" />
                                <span>Built by {app.developedBy || 'Sandip Bhandari'}</span>
                              </span>
                              {app.packageName && (
                                <>
                                  <span>·</span>
                                  <span>{app.packageName}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <p className="text-sm leading-7 text-[var(--ink-secondary)] sm:text-base">
                          {app.shortDescription}
                        </p>

                        {/* Feature Highlights Pills */}
                        {app.features.length > 0 && (
                          <div className="grid gap-2 sm:grid-cols-2">
                            {app.features.slice(0, 4).map((feat, fi) => (
                              <div
                                key={`${app.id}-f-${fi}`}
                                className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/70 px-3 py-2 text-xs text-[var(--ink-secondary)]"
                              >
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                                <span className="line-clamp-2">{feat}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Interactive Product Buttons */}
                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => onOpenAppDetail(app)}
                            className="console-snappy inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 px-5 text-xs font-extrabold text-white shadow-lg shadow-rose-600/25 hover:-translate-y-0.5 hover:brightness-110 cursor-pointer"
                          >
                            <span>Open Full Product Showcase</span>
                            <ArrowUpRight className="h-4 w-4" />
                          </button>

                          {canRunDemo(app) && (
                            <button
                              type="button"
                              onClick={() => setDemoApp(app)}
                              className="console-snappy inline-flex h-11 items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/12 px-5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300 hover:-translate-y-0.5 hover:bg-emerald-500/20 cursor-pointer"
                            >
                              <Play className="h-3.5 w-3.5 fill-current" />
                              <span>Try Live Demo</span>
                            </button>
                          )}

                          {app.playStoreUrl && (
                            <a
                              href={app.playStoreUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="console-snappy inline-flex h-11 items-center gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 text-xs font-bold text-[var(--ink)] hover:border-emerald-500/50"
                            >
                              <Smartphone className="h-3.5 w-3.5 text-emerald-500" />
                              <span>Google Play</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Right (5 cols): Interactive Live Screen Switcher Phone Stage! */}
                      <div className="flex flex-col items-center gap-3.5 lg:col-span-5">
                        {shots.length > 0 ? (
                          <>
                            <div className="relative flex items-center justify-center">
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-5 rounded-full opacity-35 blur-3xl"
                                style={{
                                  background: `radial-gradient(circle, ${appAccent}70, transparent 70%)`,
                                }}
                              />
                              <button
                                type="button"
                                onClick={() => onOpenAppDetail(app)}
                                className="console-snappy relative z-10 w-[196px] overflow-hidden rounded-[32px] border-[5px] border-slate-800 bg-slate-950 p-1 shadow-[0_24px_60px_rgba(0,0,0,0.5)] ring-1 ring-white/15 hover:scale-[1.03] sm:w-[214px] cursor-pointer"
                              >
                                <div className="pointer-events-none absolute left-1/2 top-2.5 z-20 h-3 w-16 -translate-x-1/2 rounded-full bg-black" />
                                <div className="aspect-[9/16] w-full overflow-hidden rounded-[25px] bg-slate-900">
                                  <img
                                    key={`${app.id}-live-shot-${activeScreen}`}
                                    src={shots[activeScreen]}
                                    alt={`${app.title} Screen ${activeScreen + 1}`}
                                    className="console-screen-swap h-full w-full object-cover"
                                  />
                                </div>
                              </button>
                            </div>

                            {/* Interactive Clickable Screen Switcher Pills right on the Hub! */}
                            <div className="flex flex-wrap items-center justify-center gap-1.5">
                              {shots.map((_, sIdx) => {
                                const isCur = sIdx === activeScreen;
                                return (
                                  <button
                                    key={`${app.id}-dot-${sIdx}`}
                                    type="button"
                                    onClick={() =>
                                      setCardShotIdx((prev) => ({ ...prev, [app.id]: sIdx }))
                                    }
                                    className={`console-snappy rounded-lg px-2 py-1 font-mono text-[10px] font-bold cursor-pointer ${
                                      isCur
                                        ? 'bg-rose-600 text-white shadow-sm'
                                        : 'border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                                    }`}
                                  >
                                    {String(sIdx + 1).padStart(2, '0')}
                                  </button>
                                );
                              })}
                            </div>
                          </>
                        ) : app.bannerUrl ? (
                          <div
                            onClick={() => onOpenAppDetail(app)}
                            className="futuristic-shimmer-sweep w-full overflow-hidden rounded-2xl border border-[var(--border)] shadow-xl cursor-pointer"
                          >
                            <img
                              src={app.bannerUrl}
                              alt={`${app.title} Banner`}
                              className="console-snappy aspect-[1024/500] w-full object-cover hover:scale-105"
                            />
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* ═══ 3. STUDIO BUILDERS: CONSOLE DEVELOPERS & CONTRIBUTORS ═══ */}
        {consoleDevelopers.length > 0 && (
          <section
            className="console-reveal space-y-5"
            style={{ animationDelay: '160ms' }}
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-rose-500">
                  <Users className="h-3.5 w-3.5" />
                  <span>The Builders</span>
                </p>
                <h2 className="mt-1 font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
                  Console Developers &amp; Contributors
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                Click any profile to visit their personal website
              </span>
            </div>

            <div
              className={`grid gap-5 ${
                consoleDevelopers.length === 1
                  ? 'grid-cols-1 max-w-xl'
                  : consoleDevelopers.length === 2
                    ? 'md:grid-cols-2'
                    : 'md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {consoleDevelopers.map((dev, idx) => {
                const initials = dev.name
                  .split(/\s+/)
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                const hasSite = Boolean(dev.websiteUrl?.trim());
                const CardTag = hasSite ? 'a' : 'div';
                const cardProps = hasSite
                  ? { href: dev.websiteUrl, target: '_blank', rel: 'noreferrer' }
                  : {};

                return (
                  <CardTag
                    key={dev.id || `dev-${idx}`}
                    {...cardProps}
                    onMouseMove={updateSpotlight}
                    className={`futuristic-spotlight-card console-snappy group flex items-start gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xl backdrop-blur-xl hover:-translate-y-1 hover:border-rose-500/45 hover:shadow-2xl sm:p-6 ${
                      hasSite ? 'cursor-pointer' : ''
                    }`}
                  >
                    <div className="relative z-10 h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-[var(--surface-strong)] bg-gradient-to-br from-rose-600 via-red-600 to-amber-500 shadow-lg transition-transform duration-300 group-hover:scale-105">
                      {dev.photoUrl ? (
                        <img
                          src={dev.photoUrl}
                          alt={dev.name}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-[var(--font-display)] text-xl font-extrabold text-white">
                          {initials || 'DX'}
                        </div>
                      )}
                    </div>

                    <div className="relative z-10 min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <h3 className="truncate font-[var(--font-display)] text-base font-extrabold text-[var(--ink)] transition-colors group-hover:text-rose-500 sm:text-lg">
                            {dev.name}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                              dev.isOwner
                                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 ring-1 ring-amber-500/35'
                                : 'bg-teal-500/15 text-teal-600 dark:text-teal-300 ring-1 ring-teal-500/35'
                            }`}
                          >
                            {dev.isOwner && <Crown className="h-2.5 w-2.5" />}
                            <span>{dev.isOwner ? 'Owner' : 'Contributor'}</span>
                          </span>
                        </div>
                        {hasSite && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--surface-subtle)] px-2 py-1 font-mono text-[10px] font-bold text-[var(--ink-secondary)] transition-colors group-hover:bg-rose-600 group-hover:text-white">
                            <Globe className="h-3 w-3" />
                            <span>Website</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </span>
                        )}
                      </div>

                      <p className="font-mono text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                        {dev.role}
                      </p>

                      {dev.shortInfo && (
                        <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                          {dev.shortInfo}
                        </p>
                      )}
                    </div>
                  </CardTag>
                );
              })}
            </div>
          </section>
        )}

        {/* ═══ 4. NON-COMMERCIAL MISSION, DUAL CONTACT & PRIVACY DECK ═══ */}
        <section
          onMouseMove={updateSpotlight}
          className="console-reveal futuristic-spotlight-card rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-[var(--surface)] to-rose-500/10 p-6 shadow-xl backdrop-blur-xl sm:p-8"
          style={{ animationDelay: '210ms' }}
        >
          <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>100% Family-Friendly · Non-Commercial Studio Promise</span>
              </div>
              <h3 className="font-[var(--font-display)] text-xl font-extrabold text-[var(--ink)] sm:text-2xl">
                Built to Solve Problems — Never to Exploit Users
              </h3>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                Every application published under <strong>{playConsoleProfile.developerName}</strong> is created purely to help everyday users—with zero monetization intent, zero vulgarity or discrimination, and strict privacy protection across all ages.
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 font-mono text-xs text-[var(--ink-muted)]">
                <span>
                  Primary:{' '}
                  <a
                    href={`mailto:${primaryEmail}`}
                    className="font-semibold text-rose-600 dark:text-rose-400 underline hover:opacity-85"
                  >
                    {primaryEmail}
                  </a>
                </span>
                {secondaryEmail && secondaryEmail !== primaryEmail && (
                  <span>
                    Secondary:{' '}
                    <a
                      href={`mailto:${secondaryEmail}`}
                      className="font-semibold text-amber-600 dark:text-amber-400 underline hover:opacity-85"
                    >
                      {secondaryEmail}
                    </a>
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenPrivacyPolicy()}
              className="console-snappy inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3.5 text-xs font-extrabold text-white shadow-lg shadow-emerald-600/25 hover:-translate-y-0.5 hover:bg-emerald-500 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Open Privacy Policy</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </main>

      {/* Instant Live Demo Launch right from the Product Hub! */}
      {demoApp && canRunDemo(demoApp) && (
        <InteractiveBaristaDemo
          onClose={() => setDemoApp(null)}
          appLogo={demoApp.logoUrl || './images/apps/barista-academy/logo.png'}
        />
      )}
    </div>
  );
}
