import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  Film,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Medal,
  Phone,
  Send,
  X,
} from 'lucide-react';
import type { ThemeMode } from '@/config/scene';
import { PORTFOLIO, type ProjectItem, type TheaterZoneId } from '@/data/portfolio';
import { usePortfolio } from '@/context/PortfolioContext';
import { SkillBrandBadge } from '@/components/ui/SkillBrandBadge';

interface ZonePanelProps {
  activeZone: TheaterZoneId;
  activeProject: ProjectItem;
  theme: ThemeMode;
  onSelectZone: (zone: TheaterZoneId) => void;
  onSelectProject: (project: ProjectItem) => void;
  onOpenProjectModal: (project: ProjectItem) => void;
  onCollapse: () => void;
}

export function ZonePanel({
  activeZone,
  activeProject,
  theme,
  onSelectZone,
  onSelectProject,
  onOpenProjectModal,
  onCollapse,
}: ZonePanelProps) {
  const { data: livePortfolio } = usePortfolio();
  const [projectCat, setProjectCat] = useState('All');
  const [expFilter, setExpFilter] = useState<'All' | 'Career' | 'Education' | 'Honours'>('All');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', subject: '', message: '' });

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(PORTFOLIO.projects.map((p) => p.category)))],
    [],
  );

  const filteredProjects = useMemo(
    () =>
      projectCat === 'All'
        ? PORTFOLIO.projects
        : PORTFOLIO.projects.filter((p) => p.category === projectCat),
    [projectCat],
  );

  const filteredTimeline = useMemo(() => {
    if (expFilter === 'All') return PORTFOLIO.timeline;
    if (expFilter === 'Career') {
      return PORTFOLIO.timeline.filter((t) => t.kind === 'Work' || t.kind === 'Internship');
    }
    if (expFilter === 'Education') {
      return PORTFOLIO.timeline.filter((t) => t.kind === 'Education');
    }
    return PORTFOLIO.timeline.filter(
      (t) => t.kind === 'Certification' || t.kind === 'Achievement',
    );
  }, [expFilter]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO.profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleMailSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      contactForm.subject.trim() || `Portfolio Inquiry from ${contactForm.name || 'Visitor'}`,
    );
    const body = encodeURIComponent(
      `Hi Sandip,\n\n${contactForm.message.trim()}\n\n— ${contactForm.name.trim()}`,
    );
    window.location.href = `mailto:${PORTFOLIO.profile.email}?subject=${subject}&body=${body}`;
  };

  return (
    <aside
      data-scroll-container="true"
      aria-label="Portfolio details panel"
      className="cinema-glass-strong cinema-scroll pointer-events-auto flex max-h-[66vh] w-full flex-col overflow-y-auto rounded-2xl p-5 sm:max-h-[calc(100vh-11.5rem)] sm:w-[400px] sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-ink)]">
          {activeZone === 'lobby' && '01 · INTRODUCTION'}
          {activeZone === 'about' && '02 · ABOUT ME'}
          {activeZone === 'skills' && '03 · SKILLS'}
          {activeZone === 'projects' && '04 · PROJECTS'}
          {activeZone === 'experience' && '05 · EXPERIENCE'}
          {activeZone === 'contact' && '06 · CONTACT & CV'}
        </span>
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Close details panel"
          className="rounded-md p-1 text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* 01. INTRO */}
      {activeZone === 'lobby' && (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <img
              src={PORTFOLIO.profile.photoUrl}
              alt={PORTFOLIO.profile.name}
              className="h-16 w-16 shrink-0 rounded-xl border border-[var(--border-strong)] object-cover object-top"
            />
            <div>
              {PORTFOLIO.profile.available && (
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  AVAILABLE FOR ROLES
                </span>
              )}
              <h1 className="font-[var(--font-display)] text-xl font-bold tracking-tight text-[var(--ink)]">
                {PORTFOLIO.profile.name}
              </h1>
              <p className="text-xs font-semibold text-[var(--accent-ink)]">
                {PORTFOLIO.profile.title}
              </p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
            {PORTFOLIO.profile.shortIntro}
          </p>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onSelectZone('projects')}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 text-xs font-semibold text-white dark:text-slate-950 transition-opacity hover:opacity-90 cursor-pointer"
            >
              View Projects
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <a
              href={PORTFOLIO.profile.cvUrl}
              download={PORTFOLIO.profile.cvFilename}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[var(--amber-bg)] px-3 text-xs font-semibold text-white dark:text-slate-950"
            >
              <Download className="h-3.5 w-3.5" />
              Download CV
            </a>
          </div>
        </div>
      )}

      {/* 02. ABOUT */}
      {activeZone === 'about' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3.5">
            <img
              src={PORTFOLIO.profile.photoUrl}
              alt={PORTFOLIO.profile.name}
              className="h-14 w-14 rounded-xl border border-[var(--border)] object-cover object-top"
            />
            <div>
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[var(--ink)]">
                {PORTFOLIO.profile.name}
              </h2>
              <p className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                <MapPin className="h-3 w-3 text-[var(--accent-ink)]" />
                {PORTFOLIO.profile.location}
              </p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
            {PORTFOLIO.about.intro}
          </p>

          <div className="space-y-2.5">
            {PORTFOLIO.about.pillars.map((pillar) => (
              <div
                key={pillar.label}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5"
              >
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-ink)]">
                  {pillar.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {pillar.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 03. SKILLS */}
      {activeZone === 'skills' && (
        <div className="space-y-3.5">
          <h2 className="font-[var(--font-display)] text-lg font-bold text-[var(--ink)]">
            Technical Skills
          </h2>
          {livePortfolio.skillGroups.map((group, gIdx) => (
            <div
              key={`${group.name}-${gIdx}`}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-semibold text-[var(--ink)]">{group.name}</h3>
                  {group.description && (
                    <p className="mt-0.5 text-[10px] text-[var(--ink-muted)]">{group.description}</p>
                  )}
                </div>
                <span className="font-mono text-[10px] font-semibold text-[var(--accent-ink)]">
                  {group.skills.length}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {group.skills.map((skill, sIdx) => (
                  <SkillBrandBadge
                    key={`${skill}-${sIdx}`}
                    name={skill}
                    icon={group.skillIcons?.[skill]}
                    theme={theme}
                    compact
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 04. PROJECTS */}
      {activeZone === 'projects' && (
        <div className="space-y-4">
          <h2 className="font-[var(--font-display)] text-lg font-bold text-[var(--ink)]">
            Featured Projects
          </h2>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setProjectCat(cat)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  projectCat === cat
                    ? 'bg-[var(--accent)] text-white dark:text-slate-950'
                    : 'border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredProjects.map((project) => {
              const isProjected = activeProject.id === project.id;
              const pAccent = theme === 'light' ? project.accentLight : project.accentDark;
              return (
                <div
                  key={project.id}
                  onMouseEnter={() => onSelectProject(project)}
                  className={`rounded-xl border p-3.5 transition-all ${
                    isProjected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-[10px] font-semibold uppercase"
                      style={{ color: pAccent }}
                    >
                      {project.category}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                      {project.period}
                    </span>
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-[var(--ink)]">
                    {project.shortTitle}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {project.summary}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ink-secondary)] hover:text-[var(--accent-ink)] cursor-pointer"
                    >
                      <Film className="h-3 w-3" />
                      {isProjected ? 'On Screen' : 'Show'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProject(project);
                        onOpenProjectModal(project);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer"
                    >
                      Full Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 05. EXPERIENCE */}
      {activeZone === 'experience' && (
        <div className="space-y-4">
          <h2 className="font-[var(--font-display)] text-lg font-bold text-[var(--ink)]">
            Experience &amp; Education
          </h2>

          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Career', 'Education', 'Honours'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setExpFilter(tab)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  expFilter === tab
                    ? 'bg-[var(--accent)] text-white dark:text-slate-950'
                    : 'border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredTimeline.map((item) => {
              const Icon =
                item.kind === 'Education'
                  ? GraduationCap
                  : item.kind === 'Certification'
                    ? Award
                    : item.kind === 'Achievement'
                      ? Medal
                      : Briefcase;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase text-[var(--accent-ink)]">
                      <Icon className="h-3 w-3" />
                      {item.kind}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                      {item.period}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold text-[var(--ink)]">{item.title}</h3>
                  <p className="text-xs font-medium text-[var(--accent-ink)]">
                    {item.organization}
                    {item.location ? ` · ${item.location}` : ''}
                  </p>
                  {item.subtitle && (
                    <p className="mt-1 text-[11px] text-[var(--ink-muted)]">{item.subtitle}</p>
                  )}
                  {item.highlights && item.highlights.length > 0 && (
                    <ul className="mt-2.5 space-y-1.5 border-t border-[var(--border)] pt-2">
                      {item.highlights.map((h, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-[11px] leading-relaxed text-[var(--ink-secondary)]"
                        >
                          <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-[var(--accent-ink)]" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 06. CONTACT & CV */}
      {activeZone === 'contact' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
              RESUME / CV
            </p>
            <p className="mt-1 font-mono text-xs font-semibold text-[var(--ink)]">
              {PORTFOLIO.profile.cvFilename}
            </p>
            <p className="text-[11px] text-[var(--ink-muted)]">{PORTFOLIO.profile.cvSizeLabel}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a
                href={PORTFOLIO.profile.cvUrl}
                download={PORTFOLIO.profile.cvFilename}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[var(--amber-bg)] px-3 text-xs font-semibold text-white dark:text-slate-950"
              >
                <Download className="h-3.5 w-3.5" />
                Download CV
              </a>
              <a
                href={PORTFOLIO.profile.cvUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)]"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview PDF
              </a>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5">
              <a
                href={`mailto:${PORTFOLIO.profile.email}`}
                className="flex min-w-0 items-center gap-2.5 text-xs font-medium text-[var(--ink)] hover:text-[var(--accent-ink)]"
              >
                <Mail className="h-4 w-4 shrink-0 text-[var(--accent-ink)]" />
                <span className="truncate">{PORTFOLIO.profile.email}</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                className="rounded-md p-1 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                {copiedEmail ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <a
              href={`tel:${PORTFOLIO.profile.phone.replace(/\s+/g, '')}`}
              className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs font-medium text-[var(--ink)] hover:text-[var(--accent-ink)]"
            >
              <Phone className="h-4 w-4 shrink-0 text-[var(--accent-ink)]" />
              {PORTFOLIO.profile.phone}
            </a>

            <a
              href={PORTFOLIO.profile.website}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs font-medium text-[var(--ink)] hover:text-[var(--accent-ink)]"
            >
              <Globe className="h-4 w-4 shrink-0 text-[var(--accent-ink)]" />
              {PORTFOLIO.profile.website.replace(/^https?:\/\//, '')}
            </a>
          </div>

          <form
            onSubmit={handleMailSubmit}
            className="space-y-2.5 border-t border-[var(--border)] pt-3"
          >
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Quick Message
            </p>
            <input
              type="text"
              placeholder="Your name"
              required
              value={contactForm.name}
              onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
            <input
              type="text"
              placeholder="Subject"
              required
              value={contactForm.subject}
              onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
            <textarea
              rows={3}
              placeholder="Write your message..."
              required
              value={contactForm.message}
              onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] text-xs font-semibold text-white dark:text-slate-950 transition-opacity hover:opacity-90 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              Compose Email
            </button>
          </form>
        </div>
      )}
    </aside>
  );
}
