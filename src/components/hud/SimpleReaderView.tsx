import { useMemo, type RefObject } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  Film,
  Flag,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Medal,
  Phone,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type { ThemeMode } from '@/config/scene';
import { type PlayConsoleApp, type ProjectItem } from '@/data/portfolio';
import { usePortfolio } from '@/context/PortfolioContext';
import { SkillBrandBadge } from '@/components/ui/SkillBrandBadge';
import { PHASE_META } from '@/components/playconsole/PlayConsolePage';

interface SimpleReaderViewProps {
  theme: ThemeMode;
  heroNameRef?: RefObject<HTMLSpanElement | null>;
  onOpenProject: (project: ProjectItem) => void;
  onSwitchTo3D: () => void;
  onOpenPlayConsole: () => void;
  onOpenPlayApp: (app: PlayConsoleApp) => void;
}

export function SimpleReaderView({
  theme,
  heroNameRef,
  onOpenProject,
  onSwitchTo3D,
  onOpenPlayConsole,
  onOpenPlayApp,
}: SimpleReaderViewProps) {
  const {
    data: portfolio,
    playConsoleProfile,
    playConsoleApps,
    downloadActiveCv,
    previewActiveCv,
  } = usePortfolio();
  const isLight = theme === 'light';

  // Experience Journey (oldest to newest, keeping newly added roles cleanly at the end!)
  const experienceJourney = useMemo(() => {
    const order = ['lafugo', 'corpola', 'blackboard', 'anoop'];
    const items = portfolio.timeline.filter(
      (t) => t.kind === 'Work' || t.kind === 'Internship',
    );
    return [...items].sort((a, b) => {
      const ia = order.indexOf(a.id);
      const ib = order.indexOf(b.id);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return 0;
    });
  }, [portfolio.timeline]);

  // Education Journey (SLC -> +2 -> BCA -> Masters / PhD!)
  const educationJourney = useMemo(() => {
    const order = ['slc', 'plus2', 'bca'];
    const items = portfolio.timeline.filter((t) => t.kind === 'Education');
    return [...items].sort((a, b) => {
      const ia = order.indexOf(a.id);
      const ib = order.indexOf(b.id);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return 0;
    });
  }, [portfolio.timeline]);

  const certifications = useMemo(
    () => portfolio.timeline.filter((t) => t.kind === 'Certification'),
    [portfolio.timeline],
  );

  const achievements = useMemo(
    () => portfolio.timeline.filter((t) => t.kind === 'Achievement'),
    [portfolio.timeline],
  );

  const eduGridCols =
    educationJourney.length >= 4
      ? 'md:grid-cols-2 lg:grid-cols-4'
      : educationJourney.length === 2
        ? 'md:grid-cols-2'
        : 'md:grid-cols-3';

  return (
    <div className="simple-reader-smooth min-h-screen bg-[var(--bg)] pb-20 pt-20 text-[var(--ink)] sm:pb-24 sm:pt-22">
      <div className="mx-auto max-w-5xl space-y-14 px-4 sm:space-y-20 sm:px-6 lg:px-8">
        {/* 00 · HERO */}
        <section className="grid items-center gap-8 md:grid-cols-12 md:gap-10">
          <div className="order-2 space-y-4 sm:space-y-5 md:order-1 md:col-span-7">
            {portfolio.profile.available && (
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--accent-ink)] sm:px-3.5 sm:text-xs">
                <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 animate-pulse" />
                {portfolio.profile.availabilityText}
              </span>
            )}
            <h1 className="font-[var(--font-display)] text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
              <span ref={heroNameRef} className="inline-block whitespace-nowrap">
                {portfolio.profile.name}
              </span>
            </h1>
            <p className="text-base font-semibold text-[var(--accent-ink)] sm:text-lg">
              {portfolio.profile.title}
            </p>
            <p className="text-sm leading-7 text-[var(--ink-secondary)] sm:text-base">
              {portfolio.profile.shortIntro}
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-2 sm:flex sm:flex-wrap sm:gap-3">
              <button
                type="button"
                onClick={onSwitchTo3D}
                className="col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 text-xs font-semibold text-white dark:text-slate-950 transition-opacity hover:opacity-90 cursor-pointer sm:col-span-1 sm:h-10"
              >
                <Film className="h-4 w-4" />
                Open 3D Studio
              </button>
              <button
                type="button"
                onClick={() => downloadActiveCv()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--amber-bg)] px-4 text-xs font-semibold text-white dark:text-slate-950 transition-opacity hover:opacity-90 cursor-pointer sm:h-10 sm:px-5"
              >
                <Download className="h-4 w-4" />
                Download CV
              </button>
              <button
                type="button"
                onClick={() => previewActiveCv()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-xs font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer sm:h-10"
              >
                <Eye className="h-4 w-4" />
                Preview PDF
              </button>
            </div>
          </div>

          <div className="order-1 md:order-2 md:col-span-5">
            <div className="cinema-glass mx-auto max-w-[220px] overflow-hidden rounded-2xl sm:max-w-[290px] md:ml-auto md:mr-0">
              <img
                src={portfolio.profile.photoUrl}
                alt={portfolio.profile.name}
                className="aspect-[4/5] w-full object-cover object-top"
              />
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 font-mono text-[11px] text-[var(--ink-muted)] sm:px-4 sm:py-3 sm:text-xs">
                <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-[var(--ink)]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent-ink)]" />
                  <span className="truncate">{portfolio.profile.location}</span>
                </span>
                {portfolio.profile.countryTag && (
                  <span className="shrink-0 uppercase">{portfolio.profile.countryTag}</span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 01 · ABOUT */}
        <section className="space-y-5">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-ink)]">
              01 · About
            </p>
            <h2 className="mt-1 font-[var(--font-display)] text-2xl font-bold text-[var(--ink)]">
              {portfolio.about.headline}
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-12">
            <div className="cinema-glass rounded-2xl p-6 sm:p-7 space-y-4 md:col-span-7">
              <p className="text-sm leading-7 text-[var(--ink-secondary)] sm:text-[15px]">
                {portfolio.about.intro}
              </p>
              <p className="text-sm leading-7 text-[var(--ink-muted)]">
                {portfolio.about.philosophy}
              </p>
            </div>
            <div className="space-y-3 md:col-span-5">
              {portfolio.about.pillars.map((pillar) => (
                <div key={pillar.label} className="cinema-glass rounded-2xl p-4 sm:p-5">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-ink)]">
                    {pillar.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {pillar.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 02 · SKILLS WITH BRAND LOGOS & DUAL-THEME COLORS */}
        <section className="space-y-6">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-ink)]">
              02 · Technical Skills
            </p>
            <h2 className="mt-1 font-[var(--font-display)] text-2xl font-bold text-[var(--ink)]">
              Stack, Tools &amp; Capabilities
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {portfolio.skillGroups.map((group, gIdx) => (
              <div key={`${group.name}-${gIdx}`} className="cinema-glass rounded-2xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-[var(--font-display)] text-base font-bold text-[var(--ink)]">
                      {group.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{group.description}</p>
                  </div>
                  <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-ink)]">
                    {group.skills.length}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {group.skills.map((skill, sIdx) => (
                    <SkillBrandBadge
                      key={`${skill}-${sIdx}`}
                      name={skill}
                      icon={group.skillIcons?.[skill]}
                      theme={theme}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 03 · PROJECTS */}
        <section className="space-y-6">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-ink)]">
              03 · Projects
            </p>
            <h2 className="mt-1 font-[var(--font-display)] text-2xl font-bold text-[var(--ink)]">
              Featured Engineering Work
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {portfolio.projects.map((p) => {
              const pAccent = isLight ? p.accentLight : p.accentDark;
              return (
                <article
                  key={p.id}
                  className="cinema-glass flex flex-col rounded-2xl p-6 transition-transform hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between font-mono text-[11px] font-semibold">
                    <span style={{ color: pAccent }}>{p.category}</span>
                    <span className="font-normal text-[var(--ink-muted)]">{p.period}</span>
                  </div>
                  <h3 className="mt-2.5 font-[var(--font-display)] text-lg font-bold text-[var(--ink)]">
                    {p.shortTitle}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[var(--ink-muted)]">{p.subtitle}</p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {p.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {p.technologies.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenProject(p)}
                    className="mt-5 inline-flex items-center gap-1.5 border-t border-[var(--border)] pt-3.5 text-xs font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer"
                  >
                    Inspect Project Details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* 04 · GOOGLE PLAY CONSOLE APPS (Only Apps Picked for Sandip's Personal CV!) */}
        {(() => {
          const ownerFirst = (portfolio.profile.name || 'Sandip')
            .trim()
            .split(/\s+/)[0]
            .toLowerCase();
          const pickedCvApps = playConsoleApps.filter((app) =>
            typeof app.showInSimpleView === 'boolean'
              ? app.showInSimpleView
              : (app.developedBy || '').toLowerCase().includes(ownerFirst),
          );
          return (
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-ink)]">
                04 · Google Play Console · {playConsoleProfile.developerName}
              </p>
              <h2 className="mt-1 font-[var(--font-display)] text-2xl font-bold text-[var(--ink)]">
                Published &amp; Upcoming Apps
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenPlayConsole}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-rose-600/20 transition-all hover:brightness-110 cursor-pointer"
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Open {playConsoleProfile.developerName} Console</span>
              <ExternalLink className="h-3 w-3" />
            </button>
          </div>

          {pickedCvApps.length === 0 ? (
            <div
              onClick={onOpenPlayConsole}
              className="cinema-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6 ring-1 ring-rose-500/20 transition-all hover:border-rose-500/45 cursor-pointer"
            >
              <div className="space-y-1">
                <p className="font-[var(--font-display)] text-base font-bold text-[var(--ink)]">
                  {playConsoleProfile.developerName} Developer Studio
                </p>
                <p className="text-sm text-[var(--ink-secondary)]">
                  {playConsoleProfile.tagline}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-3 py-1.5 font-mono text-xs font-bold text-rose-600 dark:text-rose-300">
                <span>Explore Console</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {pickedCvApps.map((app) => {
                const phaseMeta = PHASE_META[app.phase];
                const PhaseIcon = phaseMeta.icon;
                return (
                  <article
                    key={app.id}
                    onClick={() => onOpenPlayApp(app)}
                    className="cinema-glass group flex items-start gap-4 rounded-2xl p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-rose-500/40 cursor-pointer"
                  >
                    {/* App Logo */}
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[var(--border)] bg-slate-900 shadow-sm">
                      {app.logoUrl ? (
                        <img
                          src={app.logoUrl}
                          alt={app.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div
                          className="flex h-full w-full items-center justify-center font-[var(--font-display)] text-base font-extrabold text-white"
                          style={{ backgroundColor: app.accentColor || '#e11d48' }}
                        >
                          {app.title.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>

                    {/* App Name, Status & Short Description ONLY */}
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="truncate font-[var(--font-display)] text-base font-bold text-[var(--ink)] group-hover:text-rose-500 transition-colors">
                          {app.title}
                        </h3>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${phaseMeta.badgeClass}`}
                        >
                          <PhaseIcon className="h-3 w-3" />
                          <span>{phaseMeta.label}</span>
                        </span>
                      </div>
                      <p className="line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {app.shortDescription}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
          );
        })()}

        {/* 05 · SEPARATE EXPERIENCE JOURNEY (START -> PRESENT) */}
        <section className="space-y-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-ink)]">
                05 · Experience Journey
              </p>
              <h2 className="mt-1 font-[var(--font-display)] text-2xl font-bold text-[var(--ink)]">
                Career Path — Start to Present
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--ink-muted)]">
              <Flag className="h-3.5 w-3.5 text-[var(--accent-ink)]" />
              2023 → Present
            </span>
          </div>

          <div className="relative">
            {/* Start Badge */}
            <div className="mb-6 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--ink-secondary)]">
                <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                JOURNEY START · FEB 2023
              </span>
            </div>

            {/* Vertical Connected Journey Track */}
            <div className="relative space-y-6 pl-8 sm:pl-11 before:absolute before:bottom-4 before:left-[15px] before:top-2 before:w-0.5 before:bg-gradient-to-b before:from-[var(--accent)]/40 before:via-[var(--accent)] before:to-emerald-500">
              {experienceJourney.map((item, idx) => (
                <article key={item.id} className="relative">
                  {/* Numbered Journey Node */}
                  <span
                    className={`absolute -left-8 sm:-left-11 top-5 flex h-8 w-8 items-center justify-center rounded-full border-2 font-mono text-[11px] font-bold shadow-sm ${
                      item.current
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : 'border-[var(--accent)] bg-[var(--bg)] text-[var(--accent-ink)]'
                    }`}
                  >
                    0{idx + 1}
                  </span>

                  <div
                    className={`cinema-glass rounded-2xl p-5 sm:p-6 transition-all ${
                      item.current ? 'ring-1 ring-emerald-500/40' : ''
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--accent-ink)]">
                            <Briefcase className="h-3 w-3" />
                            {item.kind}
                          </span>
                          {item.current && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              CURRENT ROLE
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2 font-[var(--font-display)] text-lg font-bold text-[var(--ink)]">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-sm font-medium text-[var(--accent-ink)]">
                          {item.organization}
                        </p>
                      </div>

                      <div className="flex flex-col items-start text-xs text-[var(--ink-muted)] sm:items-end">
                        <span className="font-mono font-semibold text-[var(--ink-secondary)]">
                          {item.period}
                        </span>
                        {item.location && (
                          <span className="mt-1 inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {item.location}
                          </span>
                        )}
                      </div>
                    </div>

                    {item.highlights && item.highlights.length > 0 && (
                      <ul className="mt-4 space-y-2 border-t border-[var(--border)] pt-4">
                        {item.highlights.map((h, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-ink)]" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {/* Destination Cap */}
            <div className="mt-6 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                CONTINUING FORWARD · PRESENT
              </span>
            </div>
          </div>
        </section>

        {/* 06 · SEPARATE EDUCATION JOURNEY (START -> GRADUATION) */}
        <section className="space-y-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-ink)]">
                06 · Education Journey
              </p>
              <h2 className="mt-1 font-[var(--font-display)] text-2xl font-bold text-[var(--ink)]">
                Academic Milestones
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--ink-muted)]">
              <GraduationCap className="h-4 w-4 text-[var(--accent-ink)]" />
              {educationJourney.length} Milestones
            </span>
          </div>

          <div className="relative">
            {/* Horizontal connecting track on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-10 right-10 top-5 hidden h-0.5 bg-gradient-to-r from-[var(--accent)]/40 via-[var(--accent)] to-[var(--amber-bg)] md:block"
            />
            {/* Vertical connecting track on mobile */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-10 left-5 top-5 w-0.5 bg-gradient-to-b from-[var(--accent)]/40 via-[var(--accent)] to-[var(--amber-bg)] md:hidden"
            />

            <div className={`grid gap-6 ${eduGridCols}`}>
              {educationJourney.map((edu, idx) => {
                const isFinal = idx === educationJourney.length - 1;
                return (
                  <article key={edu.id} className="relative flex flex-col">
                    {/* Milestone Step Header */}
                    <div className="mb-4 flex items-center gap-3">
                      <span
                        className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 font-mono text-xs font-bold shadow-sm ${
                          isFinal
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-white dark:text-slate-950'
                            : 'border-[var(--accent)] bg-[var(--bg)] text-[var(--accent-ink)]'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--ink-secondary)]">
                        {edu.period}
                      </span>
                    </div>

                    <div
                      className={`cinema-glass flex flex-1 flex-col rounded-2xl p-6 ${
                        isFinal ? 'ring-1 ring-[var(--accent)]/40' : ''
                      }`}
                    >
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-ink)]">
                        {idx === 0
                          ? 'Foundation'
                          : idx === 1
                            ? 'Higher Secondary'
                            : idx === 2
                              ? 'Undergraduate'
                              : 'Postgraduate / Research'}
                      </span>
                      <h3 className="mt-2 font-[var(--font-display)] text-base font-bold text-[var(--ink)]">
                        {edu.title}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-[var(--ink-secondary)]">
                        {edu.organization}
                      </p>
                      {edu.subtitle && (
                        <div className="mt-3 inline-flex w-fit rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--accent-ink)]">
                          {edu.subtitle}
                        </div>
                      )}
                      {edu.highlights && edu.highlights.length > 0 && (
                        <p className="mt-4 border-t border-[var(--border)] pt-3 text-xs leading-relaxed text-[var(--ink-muted)]">
                          {edu.highlights[0]}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 07 · SEPARATE CERTIFICATIONS & ACHIEVEMENTS */}
        <section className="space-y-8">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--amber)]">
              07 · Certifications &amp; Achievements
            </p>
            <h2 className="mt-1 font-[var(--font-display)] text-2xl font-bold text-[var(--ink)]">
              Recognitions, Certifications &amp; Honours
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Certifications Column */}
            <div className="cinema-glass rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                    <Award className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h3 className="font-[var(--font-display)] text-base font-bold text-[var(--ink)]">
                      Certifications
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)]">Verified credentials</p>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-[var(--accent-ink)]">
                  {certifications.length}
                </span>
              </div>

              <ul className="space-y-3">
                {certifications.map((cert) => (
                  <li
                    key={cert.id}
                    className="flex items-start justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--ink)]">{cert.title}</p>
                      {cert.organization && cert.organization !== 'Certification' && (
                        <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                          {cert.organization}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-md bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--ink-secondary)]">
                      {cert.period}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Honours & Achievements Column */}
            <div className="cinema-glass rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--amber-soft)] text-[var(--amber)]">
                    <Medal className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h3 className="font-[var(--font-display)] text-base font-bold text-[var(--ink)]">
                      Honours &amp; Achievements
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)]">Competitions &amp; leadership</p>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-[var(--amber)]">
                  {achievements.length}
                </span>
              </div>

              <ul className="space-y-3">
                {achievements.map((ach) => (
                  <li
                    key={ach.id}
                    className="flex items-start justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--ink)]">{ach.title}</p>
                      <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{ach.organization}</p>
                    </div>
                    <span className="shrink-0 rounded-md bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--ink-secondary)]">
                      {ach.period}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 08 · CONTACT */}
        <section className="cinema-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6 sm:p-7">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-ink)]">
              08 · Contact
            </p>
            <h2 className="mt-1 font-[var(--font-display)] text-xl font-bold text-[var(--ink)]">
              Let&apos;s work together
            </h2>
          </div>
          <div className="flex w-full flex-col gap-2.5 text-xs font-medium sm:w-auto sm:flex-row sm:flex-wrap">
            <a
              href={`mailto:${portfolio.profile.email}`}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-[var(--ink)] hover:border-[var(--accent)] sm:py-2"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--accent-ink)]" />
              <span className="break-all">{portfolio.profile.email}</span>
            </a>
            <a
              href={`tel:${portfolio.profile.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-[var(--ink)] hover:border-[var(--accent)] sm:py-2"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[var(--accent-ink)]" />
              {portfolio.profile.phone}
            </a>
            {portfolio.profile.website && (
              <a
                href={portfolio.profile.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-[var(--ink)] hover:border-[var(--accent)] sm:py-2"
              >
                <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--accent-ink)]" />
                {portfolio.profile.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
              </a>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
