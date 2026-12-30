import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  Moon,
  Sun,
} from 'lucide-react';
import type { ThemeMode } from '@/config/scene';
import { usePortfolio } from '@/context/PortfolioContext';
import { StudioParticleCanvas } from './StudioParticleCanvas';
import {
  RotatingStudioStamp,
  ScrollReveal,
  ScrollWordReveal,
  useScrollDockFlight,
} from './EditorialScrollMotion';

interface PrivacyPolicyPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBackToConsole: () => void;
}

interface PolicyClause {
  num: string;
  title: string;
  summary: string;
  paragraphs: string[];
  bullets?: string[];
}

export function PrivacyPolicyPage({
  theme,
  onToggleTheme,
  onBackToConsole,
}: PrivacyPolicyPageProps) {
  const { playConsoleProfile } = usePortfolio();

  const devName = playConsoleProfile.developerName || 'SampadyaX';
  const contactEmail = playConsoleProfile.contactEmail || 'bhandarisandip882@gmail.com';
  const secondaryEmail = playConsoleProfile.secondaryEmail ?? 'dipnas882@gmail.com';

  const clauses: PolicyClause[] = [
    {
      num: '01',
      title: 'Mission, Non-Commercial Purpose & Values',
      summary: 'Problem-solving apps built purely to help — zero monetization intent, safe for all ages.',
      paragraphs: [
        `${devName} builds practical, problem-solving mobile applications to help everyday people, students, and communities. Our apps are developed purely for public utility and learning with no intention of earning money — we do not run manipulative paywalls, predatory subscriptions, or intrusive ad networks.`,
        'Every application we publish is strictly family-friendly and suitable for all ages. We maintain a zero-tolerance policy against vulgarity, explicit or adult content, violence, harassment, hate speech, or discrimination of any kind based on race, religion, gender, nationality, or background.',
      ],
    },
    {
      num: '02',
      title: 'Information We Collect & Local-First Design',
      summary: 'No accounts required, no personal data harvesting, and preferences stay on your device.',
      paragraphs: [
        `We design our apps with a privacy-first, offline-capable architecture. Most ${devName} applications operate entirely on your device without requiring an account or collecting any personally identifiable information (PII).`,
      ],
      bullets: [
        'No Personal Data Harvesting — We do not collect, sell, rent, or trade your name, phone number, contacts, photos, or location history.',
        'Local Device Storage — Preferences, saved progress, bookmarks, and offline records remain strictly on your device under your control.',
        'Voluntary Support Emails — If you contact us for support, your email is used solely to reply and never shared with third parties.',
      ],
    },
    {
      num: '03',
      title: 'Device Permissions',
      summary: 'Optional Android permissions are requested only when you actively use a feature.',
      paragraphs: [
        'Certain problem-solving features (such as offline resources, optional location helpers, or saving files) may request optional Android permissions only when you actively choose to use that feature. Permissions are used strictly on-device for their stated purpose and never for background tracking.',
      ],
    },
    {
      num: '04',
      title: "Children's Privacy & Families Safety",
      summary: 'Safe for children and families — we never knowingly collect data from users under 13.',
      paragraphs: [
        `Because our apps are built to be clean, educational, and family-friendly, we take extra care to protect children and young users. We do not knowingly collect personal information from children under 13 (or the applicable age of digital consent in your country). If a parent or guardian believes any personal information was inadvertently shared with us, please contact us immediately at ${contactEmail} and we will promptly delete it.`,
      ],
    },
    {
      num: '05',
      title: 'Third-Party Services',
      summary: 'Distributed via Google Play with zero targeted ad tracking or data brokers.',
      paragraphs: [
        "Our apps are distributed via the Google Play Store, which is governed by Google's own Privacy Policy. If an app uses standard Google Play Services or anonymous crash diagnostics to remain stable and bug-free, no personally identifiable user data is sold or used for targeted advertising.",
      ],
    },
    {
      num: '06',
      title: 'Data Security & Deletion Rights',
      summary: 'Clear local data anytime in Android Settings or email us for a 48-hour response.',
      paragraphs: [
        "You have full control over your data at all times. You can clear all locally stored app data directly from your device's Android Settings (Apps → Storage → Clear Data) or by uninstalling the app. For any inquiry or deletion request, email us directly and we will respond within 48 hours.",
      ],
    },
    {
      num: '07',
      title: 'Policy Updates',
      summary: 'Any compliance updates are always published transparently right on this page.',
      paragraphs: [
        'We may update this Privacy Policy occasionally to reflect new problem-solving features or Google Play compliance updates. Any revisions are always published clearly on this page.',
      ],
    },
  ];

  // Start with clause 01 open so visitors immediately see clean clarity without a wall of text,
  // plus a 1-click "Expand All" toggle for reviewers who want to read every clause at once.
  const [openNums, setOpenNums] = useState<string[]>(['01']);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [footerReform, setFooterReform] = useState(0);
  const [typedLen, setTypedLen] = useState(0);
  const [caretVisible, setCaretVisible] = useState(true);

  const pageHeading = 'Privacy Policy';

  // Refs for smooth scroll-driven FLIP flight ("Privacy Policy" Hero <-> Topbar)
  const heroTitleRef = useRef<HTMLDivElement | null>(null);
  const dockTitleRef = useRef<HTMLSpanElement | null>(null);
  const flyerTitleRef = useRef<HTMLDivElement | null>(null);
  const heroEyebrowRef = useRef<HTMLParagraphElement | null>(null);
  const heroSubtitleRef = useRef<HTMLParagraphElement | null>(null);
  const dockDividerRef = useRef<HTMLSpanElement | null>(null);

  const { isDocked: headingDocked } = useScrollDockFlight({
    items: [
      {
        heroRef: heroTitleRef,
        dockRef: dockTitleRef,
        flyerRef: flyerTitleRef,
        arcPx: 12,
      },
    ],
    flightDistance: 260,
    damping: 3.6,
    fadeHeroRefs: [heroEyebrowRef, heroSubtitleRef],
    fadeDockRef: dockDividerRef,
    resetKey: pageHeading,
  });

  // Smooth cinematic typing transition for "Privacy Policy" on load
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
        if (idx >= pageHeading.length) {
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
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = Math.max(1, window.innerHeight);
      const y = window.scrollY;
      setScrollProgress(Math.min(1, Math.max(0.12, 0.12 + y / (vh * 0.85))));
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const docRatio = y / maxScroll;
      setFooterReform(Math.min(1, Math.max(0, (docRatio - 0.7) / 0.3)));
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
  }, [openNums.length]);

  const allExpanded = openNums.length === clauses.length;

  const toggleClause = (num: string) => {
    setOpenNums((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num],
    );
  };

  const toggleExpandAll = () => {
    setOpenNums(allExpanded ? [] : clauses.map((c) => c.num));
  };

  return (
    <div className="simple-reader-smooth relative min-h-screen w-full overflow-x-hidden bg-[var(--bg)] pb-24 text-[var(--ink)]">
      {/* Scroll-Reactive Centered 3D Particle Sphere (Hero -> Stardust -> Centered Footer Orb) */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-65">
        <StudioParticleCanvas
          theme={theme}
          scrollProgress={scrollProgress}
          footerReform={footerReform}
          accentHex="#10b981"
        />
      </div>

      {/* Fixed Top Bar (Always visible while scrolling!) */}
      <header className="fixed inset-x-0 top-0 z-30 border-b border-[var(--border)]/60 bg-[var(--bg)]/78 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={onBackToConsole}
              className="editorial-link inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{devName}</span>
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
              aria-hidden={!headingDocked}
              tabIndex={headingDocked ? 0 : -1}
              className={`min-w-0 ${headingDocked ? 'cursor-pointer' : 'pointer-events-none'}`}
            >
              <span
                ref={dockTitleRef}
                style={{ opacity: 0 }}
                className="inline-block whitespace-nowrap font-[var(--font-display)] text-[14px] font-medium leading-none tracking-[-0.02em] text-[var(--ink)] sm:text-base"
              >
                {pageHeading}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="console-snappy flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink)] hover:border-emerald-500/60 cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-slate-700" />
            )}
          </button>
        </div>
      </header>

      {/* GPU-Accelerated Flying Layer: "Privacy Policy" gliding smoothly Hero <-> Topbar */}
      <div
        ref={flyerTitleRef}
        aria-hidden="true"
        style={{ visibility: 'hidden', opacity: 0, transformOrigin: '50% 50%' }}
        className="pointer-events-none fixed left-0 top-0 z-40 whitespace-nowrap font-[var(--font-display)] text-[clamp(2.25rem,7.5vw,3.75rem)] font-light leading-[1.06] tracking-[-0.03em] text-[var(--ink)] will-change-transform"
      >
        {pageHeading}
      </div>

      <main className="relative z-10 mx-auto max-w-4xl space-y-16 px-5 pt-24 sm:px-8 sm:pt-28">
        {/* ═══ 1. MINIMAL EDITORIAL HERO ═══ */}
        <section className="space-y-8">
          <div className="space-y-4">
            <p
              ref={heroEyebrowRef}
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-emerald-500 will-change-[opacity,transform]"
            >
              {devName} · All Applications
            </p>

            <div
              ref={heroTitleRef}
              className="relative inline-flex items-center"
            >
              {/* Invisible full-title mirror keeps exact origin rect even mid-typing */}
              <span
                aria-hidden="true"
                className="invisible whitespace-nowrap font-[var(--font-display)] text-[clamp(2.25rem,7.5vw,3.75rem)] font-light leading-[1.06] tracking-[-0.03em]"
              >
                {pageHeading}
              </span>
              <h1
                aria-label={pageHeading}
                className="absolute inset-0 inline-flex items-center whitespace-nowrap font-[var(--font-display)] text-[clamp(2.25rem,7.5vw,3.75rem)] font-light leading-[1.06] tracking-[-0.03em] text-[var(--ink)]"
              >
                {pageHeading
                  .slice(0, typedLen)
                  .split('')
                  .map((ch, idx) => (
                    <span
                      key={`pp-typed-${idx}`}
                      className="editorial-letter"
                      style={{ animationDuration: '280ms' }}
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </span>
                  ))}
                <span
                  aria-hidden="true"
                  className={`ml-1 inline-block h-[0.78em] w-[3px] rounded-full bg-emerald-500 shadow-[0_0_14px_rgba(16,185,129,0.75)] transition-opacity duration-500 sm:ml-1.5 ${
                    caretVisible ? 'studio-typing-caret opacity-100' : 'opacity-0'
                  }`}
                />
              </h1>
            </div>

            <p
              ref={heroSubtitleRef}
              className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--ink-muted)] will-change-[opacity,transform]"
            >
              Non-Commercial · Family-Friendly · Zero Data Harvesting
            </p>
          </div>

          {/* 3-Second At-a-Glance Hairline Pillars with Self-Drawing Lines */}
          <div>
            <ScrollReveal variant="line" />
            <ScrollReveal delay={80} className="grid gap-6 py-7 sm:grid-cols-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-600 dark:text-emerald-400">
                  01 / Free Forever
                </p>
                <p className="mt-2 text-sm font-medium text-[var(--ink)]">
                  Zero Monetization
                </p>
                <p className="mt-1 text-xs font-light leading-relaxed text-[var(--ink-muted)]">
                  Built purely to solve everyday problems — no ads, no paywalls.
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-600 dark:text-emerald-400">
                  02 / Local First
                </p>
                <p className="mt-2 text-sm font-medium text-[var(--ink)]">
                  Your Data Stays Yours
                </p>
                <p className="mt-1 text-xs font-light leading-relaxed text-[var(--ink-muted)]">
                  No personal data collection, tracking, or selling to third parties.
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-600 dark:text-emerald-400">
                  03 / Safe Content
                </p>
                <p className="mt-2 text-sm font-medium text-[var(--ink)]">
                  All Ages Welcome
                </p>
                <p className="mt-1 text-xs font-light leading-relaxed text-[var(--ink-muted)]">
                  Zero vulgarity, hate speech, or discrimination of any kind.
                </p>
              </div>
            </ScrollReveal>
            <ScrollReveal variant="line" delay={140} />
          </div>
        </section>

        {/* ═══ 2. SCANNABLE HAIRLINE CLAUSE ACCORDIONS WITH STAGGERED REVEALS ═══ */}
        <section className="space-y-6">
          <ScrollReveal className="flex items-center justify-between gap-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--ink-muted)]">
              Full Policy Clauses ({clauses.length})
            </p>
            <button
              type="button"
              onClick={toggleExpandAll}
              className="editorial-link font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400 cursor-pointer"
            >
              {allExpanded ? 'Collapse All' : 'Expand All'}
            </button>
          </ScrollReveal>

          <ScrollReveal variant="line" />
          <div className="divide-y divide-[var(--border)]">
            {clauses.map((clause, cIdx) => {
              const isOpen = openNums.includes(clause.num);
              return (
                <ScrollReveal key={clause.num} variant="left" delay={cIdx * 55}>
                <article className="py-5">
                  <button
                    type="button"
                    onClick={() => toggleClause(clause.num)}
                    className="group flex w-full items-start justify-between gap-6 text-left cursor-pointer"
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span className="font-mono text-[11px] font-semibold text-emerald-500">
                        {clause.num}
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-[var(--font-display)] text-lg font-medium text-[var(--ink)] transition-colors group-hover:text-emerald-500">
                          {clause.title}
                        </h2>
                        {!isOpen && (
                          <p className="mt-1 text-xs font-light text-[var(--ink-muted)]">
                            {clause.summary}
                          </p>
                        )}
                      </div>
                    </div>
                    <ChevronDown
                      className={`mt-1.5 h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-emerald-500' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="admin-panel-enter mt-4 space-y-3.5 pl-9 text-sm font-light leading-7 text-[var(--ink-secondary)]">
                      {clause.paragraphs.map((p, idx) => (
                        <p key={`${clause.num}-p-${idx}`}>{p}</p>
                      ))}
                      {clause.bullets && (
                        <ul className="space-y-2 pt-1">
                          {clause.bullets.map((b, idx) => (
                            <li key={`${clause.num}-b-${idx}`} className="flex items-start gap-3">
                              <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </article>
                </ScrollReveal>
              );
            })}
          </div>
          <ScrollReveal variant="line" delay={120} />
        </section>

        {/* ═══ 3. RESN-STYLE TABULAR CONTACT FOOTER WITH ILAB WORD REVEAL ═══ */}
        <section className="space-y-8 pt-6">
          <div className="space-y-3">
            <ScrollReveal>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-emerald-600 dark:text-emerald-400">
                08 / Developer Contact
              </p>
            </ScrollReveal>
            <ScrollWordReveal
              as="h2"
              text="Transparent. Safe. Always respectful of your privacy."
              className="font-[var(--font-display)] text-2xl font-light tracking-tight text-[var(--ink)] sm:text-4xl"
            />
          </div>

          <ScrollReveal variant="line" />

          <ScrollReveal delay={90} className="grid gap-6 pt-1 sm:grid-cols-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--ink-muted)]">
                Developer
              </p>
              <p className="mt-2 text-sm font-medium text-[var(--ink)]">
                {devName}
              </p>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--ink-muted)]">
                Primary Email
              </p>
              <a
                href={`mailto:${contactEmail}`}
                className="editorial-link mt-2 inline-block text-sm font-medium text-[var(--ink)]"
              >
                {contactEmail}
              </a>
              {secondaryEmail && secondaryEmail !== contactEmail && (
                <div className="mt-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--ink-muted)]">
                    Secondary Email
                  </p>
                  <a
                    href={`mailto:${secondaryEmail}`}
                    className="editorial-link mt-1 inline-block text-sm font-medium text-[var(--ink)]"
                  >
                    {secondaryEmail}
                  </a>
                </div>
              )}
            </div>

            {playConsoleProfile.playStoreDevUrl && (
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--ink-muted)]">
                  Store Profile
                </p>
                <a
                  href={playConsoleProfile.playStoreDevUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="editorial-link mt-2 inline-flex items-center gap-1 text-sm font-medium text-rose-600 dark:text-rose-400"
                >
                  <span>Google Play Store</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </ScrollReveal>
        </section>
      </main>

      {/* ILAB-Inspired Floating Circular Scroll-to-Top Stamp */}
      <RotatingStudioStamp
        ringText="PRIVACY FIRST • ZERO TRACKING • "
        centerIcon={<ArrowUp className="h-3.5 w-3.5" />}
        title="Back to Top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />
    </div>
  );
}
