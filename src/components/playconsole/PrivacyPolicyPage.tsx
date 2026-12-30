import {
  ArrowLeft,
  HeartHandshake,
  Lock,
  Mail,
  Moon,
  Sun,
  Users,
} from 'lucide-react';
import type { ThemeMode } from '@/config/scene';
import { usePortfolio } from '@/context/PortfolioContext';

interface PrivacyPolicyPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBackToConsole: () => void;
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
  const scopeTitle = `All Applications Published by ${devName}`;

  return (
    <div className="play-console-bg simple-reader-smooth relative min-h-screen w-full overflow-x-hidden pb-24 text-[var(--ink)]">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="play-console-orb-a" />
        <div className="play-console-orb-b" />
        <div className="play-console-grid" />
      </div>

      {/* Top Glass Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onBackToConsole}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition-all hover:border-emerald-500/50 hover:text-emerald-500 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to {devName} Console</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-9 items-center rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-xs text-[var(--ink)] hover:border-emerald-500/50 cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-slate-700" />
            )}
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-4xl space-y-8 px-4 pt-8 sm:px-6 sm:pt-10">
        {/* ═══ OFFICIAL PRIVACY POLICY DOCUMENT ═══ */}
        <article className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl backdrop-blur-xl sm:p-10 space-y-8">
          <div className="border-b border-[var(--border)] pb-6 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
                <Users className="h-3.5 w-3.5" />
                Family-Friendly · All Ages
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1 font-mono text-[11px] font-bold text-rose-600 dark:text-rose-300">
                <HeartHandshake className="h-3.5 w-3.5" />
                Non-Commercial · Zero Monetization Intent
              </span>
            </div>

            <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
              Privacy Policy
            </h1>
            <p className="text-sm font-semibold text-[var(--accent-ink)]">
              Applies to: {scopeTitle}
            </p>
            <p className="font-mono text-xs text-[var(--ink-muted)]">
              Developer: {devName} (Sandip Bhandari)
            </p>
          </div>

          <div className="space-y-6 text-sm leading-7 text-[var(--ink-secondary)]">
            <section className="space-y-2">
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[var(--ink)]">
                1. Our Mission, Non-Commercial Purpose &amp; Content Values
              </h2>
              <p>
                <strong>{devName}</strong> builds practical, problem-solving mobile applications to help everyday people, students, and communities. Our apps are developed purely for public utility and learning with <strong>no intention of earning money</strong>—we do not run manipulative paywalls, predatory subscriptions, or intrusive ad networks.
              </p>
              <p>
                Every application we publish is strictly <strong>family-friendly and suitable for all ages</strong>. We maintain a zero-tolerance policy against vulgarity, explicit or adult content, violence, harassment, hate speech, or discrimination of any kind based on race, religion, gender, nationality, or background.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[var(--ink)]">
                2. Information We Collect &amp; Local-First Architecture
              </h2>
              <p>
                We design our apps with a <strong>privacy-first, offline-capable architecture</strong>. Most {devName} applications operate entirely on your device without requiring an account or collecting any personally identifiable information (PII).
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong>No Personal Data Harvesting:</strong> We do not collect, sell, rent, or trade your name, phone number, contacts, photos, or location history to advertisers or data brokers.
                </li>
                <li>
                  <strong>Local Device Storage:</strong> Preferences, saved progress, bookmarks, or offline records are stored locally on your device and remain strictly under your control.
                </li>
                <li>
                  <strong>Voluntary Support Communications:</strong> If you email us directly for support or feedback, we use your email address solely to respond to your inquiry and never share it with third parties.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[var(--ink)]">
                3. Device Permissions
              </h2>
              <p>
                Certain problem-solving features (for example, offline maps, emergency GPS sharing, or saving files) may request optional Android permissions only when you actively choose to use that feature. Permissions are used strictly on-device for their stated purpose and never for background tracking.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[var(--ink)]">
                4. Children&apos;s Privacy &amp; Google Play Families Safety
              </h2>
              <p>
                Because our apps are built to be clean, educational, and family-friendly, we take extra care to protect children and young users. We do not knowingly collect personal information from children under 13 (or the applicable age of digital consent in your country). If a parent or guardian believes any personal information was inadvertently shared with us, please contact us immediately at{' '}
                <a
                  href={`mailto:${contactEmail}`}
                  className="font-semibold text-emerald-600 dark:text-emerald-400 underline"
                >
                  {contactEmail}
                </a>{' '}
                and we will promptly delete it.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[var(--ink)]">
                5. Third-Party Services &amp; Links
              </h2>
              <p>
                Our apps are distributed via the Google Play Store, which is governed by Google&apos;s own Privacy Policy. If an app relies on standard Google Play Services or anonymous crash diagnostics to keep the app stable and bug-free, no personally identifiable user data is sold or used for targeted advertising.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[var(--ink)]">
                6. Data Security &amp; Your Deletion Rights
              </h2>
              <p className="flex items-start gap-2">
                <Lock className="mt-1 h-4 w-4 shrink-0 text-emerald-500" />
                <span>
                  You have full control over your data at all times. You can clear all locally stored app data directly from your device&apos;s Android Settings (<em>Apps → Storage → Clear Data</em>) or by uninstalling the app. For any server-side inquiry or deletion request, email us directly and we will respond within 48 hours.
                </span>
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[var(--ink)]">
                7. Changes to This Privacy Policy
              </h2>
              <p>
                We may update this Privacy Policy occasionally to reflect new problem-solving features or Google Play compliance updates. Any revisions will always be published clearly on this page.
              </p>
            </section>

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-5 space-y-2">
              <h2 className="flex items-center gap-2 font-[var(--font-display)] text-base font-bold text-[var(--ink)]">
                <Mail className="h-4 w-4 text-rose-500" />
                <span>8. Contact the Developer</span>
              </h2>
              <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                If you have any questions, safety concerns, or privacy requests regarding any application by{' '}
                <strong>{devName}</strong>, please contact us:
              </p>
              <div className="space-y-1 font-mono text-xs text-[var(--ink)]">
                <p>Developer Studio: {devName} (Sandip Bhandari)</p>
                <p>
                  Primary Email:{' '}
                  <a
                    href={`mailto:${contactEmail}`}
                    className="text-emerald-600 dark:text-emerald-400 underline"
                  >
                    {contactEmail}
                  </a>
                </p>
                {secondaryEmail && secondaryEmail !== contactEmail && (
                  <p>
                    Secondary Email:{' '}
                    <a
                      href={`mailto:${secondaryEmail}`}
                      className="text-emerald-600 dark:text-emerald-400 underline"
                    >
                      {secondaryEmail}
                    </a>
                  </p>
                )}
                {playConsoleProfile.playStoreDevUrl && (
                  <p>
                    Google Play Store:{' '}
                    <a
                      href={playConsoleProfile.playStoreDevUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-rose-600 dark:text-rose-400 underline break-all"
                    >
                      {playConsoleProfile.playStoreDevUrl}
                    </a>
                  </p>
                )}
              </div>
            </section>
          </div>
        </article>
      </main>
    </div>
  );
}
