import { useEffect } from 'react';
import { Calendar, CheckCircle2, ExternalLink, Film, Github, Star, X } from 'lucide-react';
import type { ThemeMode } from '@/config/scene';
import type { ProjectItem } from '@/data/portfolio';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  theme: ThemeMode;
  onClose: () => void;
}

export function ProjectDetailModal({ project, theme, onClose }: ProjectDetailModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  const accent = theme === 'light' ? project.accentLight : project.accentDark;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <div className="fixed inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />

      <div
        data-scroll-container="true"
        className="cinema-glass-strong cinema-scroll relative z-10 max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 sm:p-8"
      >
        <div className="mb-5 h-1 w-16 rounded-full" style={{ backgroundColor: accent }} />

        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold"
                style={{
                  borderColor: `${accent}44`,
                  color: accent,
                  backgroundColor: `${accent}14`,
                }}
              >
                <Film className="h-3 w-3" />
                {project.category}
              </span>
              {project.featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--amber-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--amber)]">
                  <Star className="h-3 w-3 fill-current" />
                  Featured
                </span>
              )}
              <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--ink-muted)]">
                <Calendar className="h-3.5 w-3.5" />
                {project.period}
              </span>
            </div>

            <h2 className="mt-3 font-[var(--font-display)] text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl">
              {project.title}
            </h2>
            <p className="mt-1 text-sm font-medium text-[var(--ink-muted)]">{project.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-2 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-5 text-sm leading-7 text-[var(--ink-secondary)] sm:text-[15px]">
          {project.description}
        </p>

        {project.highlights.length > 0 && (
          <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-5">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Key Highlights
            </h3>
            <ul className="mt-3 space-y-2.5">
              {project.highlights.map((h, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--ink)]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: accent }} />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Technologies
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 font-mono text-xs font-medium text-[var(--ink)]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {(project.liveUrl || project.githubUrl) && (
          <div className="mt-7 flex flex-wrap gap-3 border-t border-[var(--border)] pt-5">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-xs font-semibold text-white dark:text-slate-950"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Live Demo
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-4 text-xs font-medium text-[var(--ink)]"
              >
                <Github className="h-3.5 w-3.5" />
                Source Code
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
