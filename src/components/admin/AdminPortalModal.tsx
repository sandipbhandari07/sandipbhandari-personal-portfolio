import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Cloud,
  Cpu,
  Download,
  Eye,
  FileText,
  FolderKanban,
  GraduationCap,
  LogOut,
  Plus,
  Save,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import type {
  CvRecord,
  PortfolioData,
  ProjectItem,
  TimelineEntry,
} from '@/data/portfolio';
import { AdminPlayConsoleTab } from './AdminPlayConsoleTab';
import { AdminSkillsTab } from './AdminSkillsTab';

interface AdminPortalModalProps {
  onClose: () => void;
}

type AdminTab =
  | 'cv'
  | 'profile'
  | 'skills'
  | 'play-console'
  | 'projects'
  | 'experience'
  | 'education'
  | 'honours';

const ACCENT_PRESETS = [
  { name: 'Teal', dark: '#2dd4bf', light: '#0f766e' },
  { name: 'Amber', dark: '#f5a623', light: '#b45309' },
  { name: 'Sky', dark: '#38bdf8', light: '#0369a1' },
  { name: 'Violet', dark: '#a78bfa', light: '#6d28d9' },
  { name: 'Rose', dark: '#fb7185', light: '#be123c' },
];

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/** Compress uploaded photo cleanly in-browser to JPEG (< 160 KB) for 100% FREE Spark Firestore storage */
function compressPhotoToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxW = 720;
        const maxH = 900;
        let w = img.naturalWidth;
        let h = img.naturalHeight;
        const scale = Math.min(1, maxW / w, maxH / h);
        w = Math.round(w * scale);
        h = Math.round(h * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read PDF file'));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}

export function AdminPortalModal({ onClose }: AdminPortalModalProps) {
  const {
    data,
    syncSource,
    user,
    cvs,
    cvsLoading,
    playConsoleApps,
    savePortfolio,
    uploadCvRecord,
    setActiveCv,
    deleteCvRecord,
    downloadActiveCv,
    previewActiveCv,
    logoutAdmin,
  } = usePortfolio();

  const [tab, setTab] = useState<AdminTab>('cv');
  const [draft, setDraft] = useState<PortfolioData>(() => structuredClone(data));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);

  // CV Upload form state
  const [cvLabel, setCvLabel] = useState('');
  const [cvNotes, setCvNotes] = useState('');
  const [cvExternalUrl, setCvExternalUrl] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvMakeActive, setCvMakeActive] = useState(true);
  const [cvBusy, setCvBusy] = useState(false);

  useEffect(() => {
    setDraft(structuredClone(data));
  }, [data]);

  const showToast = (kind: 'ok' | 'err', msg: string) => {
    setToast({ kind, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      await savePortfolio(draft);
      showToast('ok', 'Saved to Firebase Firestore! Both 3D View & Simple View updated live.');
    } catch (err: unknown) {
      showToast('err', (err as { message?: string })?.message || 'Failed to save to Firebase.');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressPhotoToDataUrl(file);
      setDraft((prev) => ({
        ...prev,
        profile: { ...prev.profile, photoUrl: compressed },
      }));
      showToast('ok', 'Photo compressed & ready! Click "Save Changes" to publish.');
    } catch (err: unknown) {
      showToast('err', (err as { message?: string })?.message || 'Could not process image.');
    }
  };

  const handleCvUpload = async () => {
    if (!cvFile && !cvExternalUrl.trim()) {
      showToast('err', 'Choose a PDF file (under 700 KB) or paste a PDF URL.');
      return;
    }
    setCvBusy(true);
    try {
      let dataUrl: string | undefined;
      let filename = 'Sandip-Bhandari-CV.pdf';
      let sizeLabel = 'External PDF';

      if (cvFile) {
        if (cvFile.size > 700 * 1024) {
          showToast(
            'err',
            `PDF is ${Math.round(cvFile.size / 1024)} KB. For Spark Free Tier direct upload, keep PDFs under 700 KB or paste a Google Drive / GitHub PDF link below!`,
          );
          setCvBusy(false);
          return;
        }
        dataUrl = await readFileAsDataUrl(cvFile);
        filename = cvFile.name;
        sizeLabel = `${Math.max(1, Math.round(cvFile.size / 1024))} KB · PDF`;
      } else {
        const cleanUrl = cvExternalUrl.trim();
        filename = (cvLabel.trim() || 'Sandip-Bhandari-CV').replace(/\s+/g, '-') + '.pdf';
        sizeLabel = 'Linked · PDF';
        if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
          showToast('err', 'External CV URL must start with https://');
          setCvBusy(false);
          return;
        }
      }

      const rec: CvRecord = {
        id: makeId('cv'),
        label: cvLabel.trim() || filename.replace(/\.pdf$/i, ''),
        filename,
        sizeLabel,
        uploadedAt: new Date().toISOString(),
        active: cvMakeActive,
        ...(dataUrl ? { dataUrl } : {}),
        ...(cvExternalUrl.trim() ? { externalUrl: cvExternalUrl.trim() } : {}),
        ...(cvNotes.trim() ? { notes: cvNotes.trim() } : {}),
      };
      await uploadCvRecord(rec, cvMakeActive);
      setCvLabel('');
      setCvNotes('');
      setCvExternalUrl('');
      setCvFile(null);
      showToast(
        'ok',
        cvMakeActive
          ? 'CV uploaded & set as Active! All Download CV buttons now use it.'
          : 'CV saved to archive without changing the current active CV.',
      );
    } catch (err: unknown) {
      showToast('err', (err as { message?: string })?.message || 'CV upload failed.');
    } finally {
      setCvBusy(false);
    }
  };

  // Helper updaters for timeline groups
  const updateTimelineItem = (id: string, patch: Partial<TimelineEntry>) => {
    setDraft((prev) => ({
      ...prev,
      timeline: prev.timeline.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };
  const removeTimelineItem = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      timeline: prev.timeline.filter((item) => item.id !== id),
    }));
  };
  const addTimelineItem = (kind: TimelineEntry['kind']) => {
    const newItem: TimelineEntry = {
      id: makeId(kind.toLowerCase()),
      kind,
      title:
        kind === 'Education'
          ? 'Master of Science / Degree Title'
          : kind === 'Certification'
            ? 'New Certification'
            : kind === 'Achievement'
              ? 'New Honour / Award'
              : 'Software Engineer',
      organization: kind === 'Education' ? 'University / College Name' : 'Organization Name',
      location: 'Kathmandu',
      period: `${new Date().getFullYear()} — PRESENT`,
      subtitle: kind === 'Education' ? 'University / Board' : undefined,
      current: kind === 'Work',
      highlights: kind === 'Work' || kind === 'Internship' || kind === 'Education' ? ['Key achievement or coursework'] : undefined,
    };
    setDraft((prev) => ({
      ...prev,
      timeline: [newItem, ...prev.timeline],
    }));
  };

  // Helper updaters for Projects
  const addProject = () => {
    const preset = ACCENT_PRESETS[draft.projects.length % ACCENT_PRESETS.length];
    const next: ProjectItem = {
      id: makeId('proj'),
      title: 'New Portfolio Project',
      shortTitle: 'New Project',
      subtitle: 'Mobile / Web Application',
      category: 'Mobile App',
      period: `${new Date().getFullYear()}`,
      summary: 'Concise 1–2 line summary displayed on cards and 3D project dossier.',
      description: 'Full project overview shown in Project Details modal.',
      technologies: ['Flutter', 'Dart', 'REST API'],
      highlights: ['Built clean, scalable architecture and responsive UI.'],
      accentDark: preset.dark,
      accentLight: preset.light,
      featured: true,
    };
    setDraft((prev) => ({ ...prev, projects: [next, ...prev.projects] }));
  };

  const workItems = draft.timeline.filter((t) => t.kind === 'Work' || t.kind === 'Internship');
  const eduItems = draft.timeline.filter((t) => t.kind === 'Education');
  const honourItems = draft.timeline.filter((t) => t.kind === 'Certification' || t.kind === 'Achievement');

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(data),
    [draft, data],
  );

  const navSections: Array<{
    groupLabel: string;
    items: Array<{
      id: AdminTab;
      label: string;
      desc: string;
      icon: typeof FileText;
      count?: number;
      accent?: 'teal' | 'rose';
    }>;
  }> = [
    {
      groupLabel: '01 · Portfolio Core',
      items: [
        {
          id: 'profile',
          label: 'Profile & Contact',
          desc: 'Photo, bio, location, links & contact info',
          icon: User,
        },
        {
          id: 'cv',
          label: 'CV Archive',
          desc: 'Upload multiple CVs & set active download',
          icon: FileText,
          count: cvs.length,
        },
        {
          id: 'skills',
          label: 'Technical Skills',
          desc: 'Categories, subtitles, icons & skill titles',
          icon: Cpu,
          count: draft.skillGroups.length,
        },
      ],
    },
    {
      groupLabel: '02 · Work & Journey',
      items: [
        {
          id: 'projects',
          label: 'Projects',
          desc: '3D cabinet files & Simple View project cards',
          icon: FolderKanban,
          count: draft.projects.length,
        },
        {
          id: 'experience',
          label: 'Experience',
          desc: 'Work history & internship timeline',
          icon: Briefcase,
          count: workItems.length,
        },
        {
          id: 'education',
          label: 'Education',
          desc: 'Academic milestones & degrees',
          icon: GraduationCap,
          count: eduItems.length,
        },
        {
          id: 'honours',
          label: 'Honours & Certs',
          desc: 'Certifications, awards & recognitions',
          icon: Award,
          count: honourItems.length,
        },
      ],
    },
    {
      groupLabel: '03 · Play Console',
      items: [
        {
          id: 'play-console',
          label: 'SampadyaX Console',
          desc: 'Studio emails, developers team & apps',
          icon: Smartphone,
          count: playConsoleApps.length,
          accent: 'rose',
        },
      ],
    },
  ];

  const activeNavMeta = useMemo(() => {
    for (const sec of navSections) {
      const found = sec.items.find((i) => i.id === tab);
      if (found) return { groupLabel: sec.groupLabel, ...found };
    }
    return {
      groupLabel: '01 · Portfolio Core',
      id: 'cv' as AdminTab,
      label: 'CV Archive',
      desc: '',
      icon: FileText,
    };
  }, [tab, navSections]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/82 p-2 backdrop-blur-2xl sm:p-5 animate-[fadeIn_200ms_ease-out]">
      <div className="admin-modal-enter relative flex h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-slate-900/95 text-slate-100 shadow-[0_32px_100px_rgba(0,0,0,0.75)]">
        {/* Subtle Ambient Studio Glow Orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-teal-500/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-rose-500/12 blur-3xl"
        />

        {/* Top Admin Command Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-slate-950/80 px-4 py-3.5 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400/25 to-cyan-500/20 font-mono text-xs font-extrabold text-teal-200 ring-1 ring-teal-400/40 shadow-inner">
              SB
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-[var(--font-display)] text-sm font-extrabold tracking-tight text-white sm:text-base">
                  Studio Admin Command Center
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                  <Cloud className="h-3 w-3" />
                  {syncSource === 'firebase' ? 'Spark Live' : 'Ready to Sync'}
                </span>
                {hasUnsavedChanges && tab !== 'play-console' && tab !== 'cv' && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-300 ring-1 ring-amber-400/35">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                    Unsaved Edits
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                {user?.email} · Changes publish live to 3D Studio, Simple View &amp; Play Console
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {tab === 'play-console' ? (
              <span className="hidden items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 font-mono text-[10px] font-semibold text-rose-200 sm:inline-flex">
                <Sparkles className="h-3 w-3 text-rose-400" />
                <span>Console saves inside each tab</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={saving}
                className={`console-snappy inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-extrabold shadow-md disabled:opacity-60 cursor-pointer ${
                  hasUnsavedChanges
                    ? 'bg-gradient-to-r from-teal-400 via-cyan-400 to-emerald-400 text-slate-950 shadow-teal-400/30 hover:-translate-y-0.5'
                    : 'bg-white/10 text-white hover:bg-white/15'
                }`}
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                await logoutAdmin();
                onClose();
              }}
              title="Sign out of Admin Portal"
              className="console-snappy inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-medium text-slate-300 hover:border-rose-400/50 hover:text-rose-200 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Portal"
              className="console-snappy flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:border-teal-400/50 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Toast Notification */}
        {toast && (
          <div
            className={`relative z-10 flex items-center gap-2 border-b px-6 py-2.5 text-xs font-semibold animate-[fadeIn_180ms_ease-out] ${
              toast.kind === 'ok'
                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-200'
                : 'border-rose-500/30 bg-rose-500/15 text-rose-200'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast.msg}</span>
          </div>
        )}

        {/* Body: Grouped Distraction-Free Sidebar + Focused Animated Workspace */}
        <div className="relative z-10 flex min-h-0 flex-1 flex-col md:flex-row">
          {/* Grouped Section Sidebar */}
          <nav className="cinema-scroll flex shrink-0 gap-2 overflow-x-auto border-b border-white/10 bg-slate-950/55 p-2.5 md:w-64 md:flex-col md:gap-4 md:overflow-y-auto md:border-b-0 md:border-r md:p-4">
            {navSections.map((sec) => (
              <div key={sec.groupLabel} className="flex shrink-0 items-center gap-1.5 md:flex-col md:items-stretch md:gap-1">
                <p className="hidden px-2.5 pb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 md:block">
                  {sec.groupLabel}
                </p>
                {sec.items.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  const isRose = item.accent === 'rose';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`console-snappy flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold cursor-pointer ${
                        active
                          ? isRose
                            ? 'bg-gradient-to-r from-rose-500/25 to-red-500/15 text-rose-100 ring-1 ring-rose-400/45 shadow-md shadow-rose-500/10'
                            : 'bg-gradient-to-r from-teal-500/22 to-cyan-500/12 text-teal-100 ring-1 ring-teal-400/45 shadow-md shadow-teal-500/10'
                          : 'text-slate-400 hover:bg-white/6 hover:text-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 ${
                            active
                              ? isRose
                                ? 'text-rose-300'
                                : 'text-teal-300'
                              : 'text-slate-500'
                          }`}
                        />
                        <span>{item.label}</span>
                      </span>
                      {item.count !== undefined && (
                        <span
                          className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                            active
                              ? isRose
                                ? 'bg-rose-400/25 text-rose-100'
                                : 'bg-teal-400/25 text-teal-100'
                              : 'bg-white/8 text-slate-400'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Main Focused Workspace */}
          <div className="cinema-scroll min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
            {/* Focused Section Context Strip */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-teal-300/90">
                  {activeNavMeta.groupLabel}
                </p>
                <p className="mt-0.5 text-xs text-slate-300">
                  <strong className="text-white">{activeNavMeta.label}</strong>
                  {activeNavMeta.desc ? ` — ${activeNavMeta.desc}` : ''}
                </p>
              </div>
            </div>

            <div key={tab} className="admin-panel-enter">
            {/* 1. CV ARCHIVE & ACTIVE STATUS MANAGER */}
            {tab === 'cv' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-[var(--font-display)] text-lg font-bold text-white">
                      CV Multi-Version Manager
                    </h3>
                    <p className="text-xs text-slate-400">
                      Upload new CVs without deleting older ones. Toggle which CV is <strong>Active</strong> to control the main download across 3D &amp; Simple Views.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => previewActiveCv()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white hover:border-teal-400 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview Active</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadActiveCv()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:opacity-90 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download Active</span>
                    </button>
                  </div>
                </div>

                {/* Upload New CV Card */}
                <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 sm:p-5 space-y-4">
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-teal-300">
                    Upload New CV Version (Spark Free Tier)
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-400">Version Label</label>
                      <input
                        type="text"
                        value={cvLabel}
                        onChange={(e) => setCvLabel(e.target.value)}
                        placeholder="e.g., Flutter & Backend CV 2026"
                        className="h-10 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white outline-none focus:border-teal-400"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-400">Notes (optional)</label>
                      <input
                        type="text"
                        value={cvNotes}
                        onChange={(e) => setCvNotes(e.target.value)}
                        placeholder="e.g., Tailored for senior mobile roles"
                        className="h-10 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white outline-none focus:border-teal-400"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-400">
                        Upload PDF File (up to 700 KB — stored directly in Firestore)
                      </label>
                      <label className="flex h-10 cursor-pointer items-center justify-between rounded-xl border border-dashed border-teal-400/40 bg-teal-500/5 px-3 text-xs text-teal-200 hover:bg-teal-500/10">
                        <span className="truncate">
                          {cvFile ? `${cvFile.name} (${Math.round(cvFile.size / 1024)} KB)` : 'Choose PDF file...'}
                        </span>
                        <Upload className="h-4 w-4 shrink-0" />
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          className="hidden"
                          onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                        />
                      </label>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-400">
                        Or External PDF Link (for PDFs &gt; 700 KB)
                      </label>
                      <input
                        type="url"
                        value={cvExternalUrl}
                        onChange={(e) => setCvExternalUrl(e.target.value)}
                        placeholder="https://drive.google.com/..."
                        className="h-10 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white outline-none focus:border-teal-400"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cvMakeActive}
                        onChange={(e) => setCvMakeActive(e.target.checked)}
                        className="h-4 w-4 rounded accent-teal-400"
                      />
                      <span>Set this CV as Active immediately</span>
                    </label>
                    <button
                      type="button"
                      disabled={cvBusy}
                      onClick={handleCvUpload}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-400 px-4 py-2 text-xs font-bold text-slate-950 hover:opacity-95 disabled:opacity-60 cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>{cvBusy ? 'Uploading...' : 'Save CV Version'}</span>
                    </button>
                  </div>
                </div>

                {/* Stored CV Versions List */}
                <div className="space-y-3">
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-400">
                    Saved CV Versions ({cvs.length + 1})
                  </h4>

                  {cvsLoading && <p className="text-xs text-slate-400">Loading CV archive...</p>}

                  {cvs.map((cv) => (
                    <div
                      key={cv.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
                        cv.active
                          ? 'border-emerald-400/40 bg-emerald-500/10'
                          : 'border-white/10 bg-slate-950/50'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">{cv.label}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              cv.active
                                ? 'bg-emerald-500 text-slate-950'
                                : 'bg-white/10 text-slate-400'
                            }`}
                          >
                            {cv.active ? 'Active' : 'Archived'}
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                          {cv.filename} · {cv.sizeLabel} · {new Date(cv.uploadedAt).toLocaleDateString()}
                        </p>
                        {cv.notes && <p className="mt-1 text-xs text-slate-300">{cv.notes}</p>}
                      </div>

                      <div className="flex items-center gap-2">
                        {!cv.active && (
                          <button
                            type="button"
                            onClick={async () => {
                              await setActiveCv(cv.id);
                              showToast('ok', `"${cv.label}" is now the Active CV!`);
                            }}
                            className="rounded-xl bg-teal-400/20 px-3 py-1.5 text-xs font-semibold text-teal-200 ring-1 ring-teal-400/40 hover:bg-teal-400/30 cursor-pointer"
                          >
                            Set Active
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteCvRecord(cv.id);
                            showToast('ok', `Deleted CV "${cv.label}".`);
                          }}
                          className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                          title="Delete CV version"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Bundled Default CV fallback entry */}
                  <div
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
                      !draft.profile.activeCvId
                        ? 'border-emerald-400/40 bg-emerald-500/10'
                        : 'border-white/10 bg-slate-950/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">Default Bundled CV</span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                            !draft.profile.activeCvId
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-white/10 text-slate-400'
                          }`}
                        >
                          {!draft.profile.activeCvId ? 'Active' : 'Fallback'}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                        Sandip-Bhandari-CV.pdf · 141 KB · Built-in asset
                      </p>
                    </div>
                    {draft.profile.activeCvId && (
                      <button
                        type="button"
                        onClick={async () => {
                          await savePortfolio({
                            ...draft,
                            profile: {
                              ...draft.profile,
                              activeCvId: '',
                              cvUrl: './assets/Sandip-Bhandari-CV.pdf',
                              cvFilename: 'Sandip-Bhandari-CV.pdf',
                              cvSizeLabel: '141 KB · PDF',
                            },
                          });
                          showToast('ok', 'Switched active CV back to default bundled PDF.');
                        }}
                        className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/15 cursor-pointer"
                      >
                        Use Default
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 2. PROFILE, PHOTO, LOCATION & CONTACT */}
            {tab === 'profile' && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-[var(--font-display)] text-lg font-bold text-white">
                    Profile, Photo, Location &amp; Contact
                  </h3>
                  <p className="text-xs text-slate-400">
                    Updates your Simple View Hero, 3D Hanging Wall Photo Frame, 3D Intro Desktop, and Contact &amp; CV Station simultaneously.
                  </p>
                </div>

                {/* Photo Upload & Preview */}
                <div className="flex flex-col items-start gap-4 rounded-2xl border border-white/10 bg-slate-950/60 p-4 sm:flex-row sm:items-center">
                  <img
                    src={draft.profile.photoUrl}
                    alt={draft.profile.name}
                    className="h-28 w-24 rounded-2xl border border-white/15 object-cover object-top"
                  />
                  <div className="flex-1 space-y-2.5">
                    <p className="text-xs font-semibold text-white">Profile Portrait Photo</p>
                    <p className="text-[11px] text-slate-400">
                      Upload a new photo (auto-compressed for Spark Free Tier) or paste an HTTPS image URL.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-teal-400/20 px-3 py-2 text-xs font-semibold text-teal-200 ring-1 ring-teal-400/40 hover:bg-teal-400/30">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload New Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handlePhotoUpload}
                        />
                      </label>
                      <input
                        type="text"
                        value={draft.profile.photoUrl.startsWith('data:') ? '(Uploaded compressed photo)' : draft.profile.photoUrl}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, profile: { ...p.profile, photoUrl: e.target.value } }))
                        }
                        placeholder="Or paste photo URL..."
                        className="h-9 min-w-[220px] flex-1 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white outline-none focus:border-teal-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Identity & Location */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">Full Name</label>
                    <input
                      type="text"
                      value={draft.profile.name}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, profile: { ...p.profile, name: e.target.value } }))
                      }
                      className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-teal-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">Professional Title</label>
                    <input
                      type="text"
                      value={draft.profile.title}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, profile: { ...p.profile, title: e.target.value } }))
                      }
                      className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-teal-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">Location (City, Country)</label>
                    <input
                      type="text"
                      value={draft.profile.location}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, profile: { ...p.profile, location: e.target.value } }))
                      }
                      placeholder="e.g., Kathmandu, Nepal"
                      className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-teal-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">Country Badge (Simple View Photo Card)</label>
                    <input
                      type="text"
                      value={draft.profile.countryTag}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, profile: { ...p.profile, countryTag: e.target.value } }))
                      }
                      placeholder="e.g., NEPAL"
                      className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-teal-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Short Intro Bio</label>
                  <textarea
                    rows={3}
                    value={draft.profile.shortIntro}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, profile: { ...p.profile, shortIntro: e.target.value } }))
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-950/70 p-3 text-xs text-white outline-none focus:border-teal-400"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">Availability Banner Text</label>
                    <input
                      type="text"
                      value={draft.profile.availabilityText}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          profile: { ...p.profile, availabilityText: e.target.value },
                        }))
                      }
                      className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-teal-400"
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.profile.available}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            profile: { ...p.profile, available: e.target.checked },
                          }))
                        }
                        className="h-4 w-4 rounded accent-teal-400"
                      />
                      <span>Show "Open to Opportunities" indicator</span>
                    </label>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="border-t border-white/10 pt-5 space-y-3">
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
                    Contact Information
                  </h4>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-400">Email</label>
                      <input
                        type="email"
                        value={draft.profile.email}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, profile: { ...p.profile, email: e.target.value } }))
                        }
                        className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-400">Phone</label>
                      <input
                        type="text"
                        value={draft.profile.phone}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, profile: { ...p.profile, phone: e.target.value } }))
                        }
                        className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-400">Website URL</label>
                      <input
                        type="url"
                        value={draft.profile.website}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, profile: { ...p.profile, website: e.target.value } }))
                        }
                        className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>
                </div>

                {/* About Me Book Copy */}
                <div className="border-t border-white/10 pt-5 space-y-3">
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-sky-300">
                    About Me Story (3D Bio Book &amp; Simple View)
                  </h4>
                  <input
                    type="text"
                    value={draft.about.headline}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, about: { ...p.about, headline: e.target.value } }))
                    }
                    className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-sky-400"
                    placeholder="Headline"
                  />
                  <textarea
                    rows={3}
                    value={draft.about.intro}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, about: { ...p.about, intro: e.target.value } }))
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-950/70 p-3 text-xs text-white outline-none focus:border-sky-400"
                    placeholder="About intro paragraph"
                  />
                  <textarea
                    rows={2}
                    value={draft.about.philosophy}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, about: { ...p.about, philosophy: e.target.value } }))
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-950/70 p-3 text-xs text-white outline-none focus:border-sky-400"
                    placeholder="Engineering philosophy"
                  />
                </div>
              </div>
            )}

            {/* 3. GOOGLE PLAY CONSOLE MANAGER (SampadyaX Profile + Multiple Apps with Phases & Full Store Assets!) */}
            {tab === 'play-console' && <AdminPlayConsoleTab onToast={showToast} />}

            {/* 4. PROJECTS CRUD */}
            {tab === 'projects' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-[var(--font-display)] text-lg font-bold text-white">
                      Projects ({draft.projects.length})
                    </h3>
                    <p className="text-xs text-slate-400">
                      Add, edit, or delete projects. New projects appear automatically inside the 3D Projects Drawer &amp; Simple View grid.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addProject}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:opacity-95 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Project</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {draft.projects.map((proj, idx) => (
                    <div
                      key={proj.id}
                      className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold" style={{ color: proj.accentDark }}>
                          PROJECT 0{idx + 1} · {proj.shortTitle}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              projects: p.projects.filter((x) => x.id !== proj.id),
                            }))
                          }
                          className="rounded-lg bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          value={proj.title}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              projects: p.projects.map((x) =>
                                x.id === proj.id ? { ...x, title: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="Full Project Title"
                          className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={proj.shortTitle}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              projects: p.projects.map((x) =>
                                x.id === proj.id ? { ...x, shortTitle: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="Short Tab Label (e.g. Suraksha)"
                          className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={proj.subtitle}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              projects: p.projects.map((x) =>
                                x.id === proj.id ? { ...x, subtitle: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="Subtitle"
                          className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={proj.category}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                projects: p.projects.map((x) =>
                                  x.id === proj.id ? { ...x, category: e.target.value } : x,
                                ),
                              }))
                            }
                            placeholder="Category"
                            className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                          />
                          <input
                            type="text"
                            value={proj.period}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                projects: p.projects.map((x) =>
                                  x.id === proj.id ? { ...x, period: e.target.value } : x,
                                ),
                              }))
                            }
                            placeholder="Period"
                            className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                          />
                        </div>
                      </div>

                      <textarea
                        rows={2}
                        value={proj.summary}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            projects: p.projects.map((x) =>
                              x.id === proj.id ? { ...x, summary: e.target.value } : x,
                            ),
                          }))
                        }
                        placeholder="Short Summary"
                        className="w-full rounded-xl border border-white/10 bg-slate-900 p-2.5 text-xs text-white"
                      />

                      <textarea
                        rows={2}
                        value={proj.description}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            projects: p.projects.map((x) =>
                              x.id === proj.id ? { ...x, description: e.target.value } : x,
                            ),
                          }))
                        }
                        placeholder="Detailed Description"
                        className="w-full rounded-xl border border-white/10 bg-slate-900 p-2.5 text-xs text-white"
                      />

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[10px] text-slate-400">
                            Technologies (comma-separated)
                          </label>
                          <input
                            type="text"
                            value={proj.technologies.join(', ')}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                projects: p.projects.map((x) =>
                                  x.id === proj.id
                                    ? {
                                        ...x,
                                        technologies: e.target.value
                                          .split(',')
                                          .map((s) => s.trim())
                                          .filter(Boolean),
                                      }
                                    : x,
                                ),
                              }))
                            }
                            className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1 block text-[10px] text-slate-400">Live URL</label>
                            <input
                              type="url"
                              value={proj.liveUrl || ''}
                              onChange={(e) =>
                                setDraft((p) => ({
                                  ...p,
                                  projects: p.projects.map((x) =>
                                    x.id === proj.id ? { ...x, liveUrl: e.target.value || undefined } : x,
                                  ),
                                }))
                              }
                              placeholder="https://..."
                              className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10px] text-slate-400">GitHub URL</label>
                            <input
                              type="url"
                              value={proj.githubUrl || ''}
                              onChange={(e) =>
                                setDraft((p) => ({
                                  ...p,
                                  projects: p.projects.map((x) =>
                                    x.id === proj.id ? { ...x, githubUrl: e.target.value || undefined } : x,
                                  ),
                                }))
                              }
                              placeholder="https://github.com/..."
                              className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-[10px] text-slate-400">
                          Key Highlights (one per line)
                        </label>
                        <textarea
                          rows={2}
                          value={proj.highlights.join('\n')}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              projects: p.projects.map((x) =>
                                x.id === proj.id
                                  ? {
                                      ...x,
                                      highlights: e.target.value
                                        .split('\n')
                                        .map((s) => s.trim())
                                        .filter(Boolean),
                                    }
                                  : x,
                              ),
                            }))
                          }
                          className="w-full rounded-xl border border-white/10 bg-slate-900 p-2.5 text-xs text-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. EXPERIENCE & INTERNSHIPS CRUD */}
            {tab === 'experience' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-[var(--font-display)] text-lg font-bold text-white">
                      Work Experience &amp; Internships ({workItems.length})
                    </h3>
                    <p className="text-xs text-slate-400">
                      Each role automatically becomes an interactive opening 3D book on the top shelf &amp; a node in Simple View.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => addTimelineItem('Work')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-400 px-3 py-2 text-xs font-bold text-slate-950 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Work</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => addTimelineItem('Internship')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Internship</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {workItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <select
                            value={item.kind}
                            onChange={(e) =>
                              updateTimelineItem(item.id, {
                                kind: e.target.value as 'Work' | 'Internship',
                              })
                            }
                            className="h-7 rounded-lg border border-white/10 bg-slate-900 px-2 font-mono text-[11px] text-teal-300"
                          >
                            <option value="Work">Work</option>
                            <option value="Internship">Internship</option>
                          </select>
                          <label className="inline-flex items-center gap-1.5 text-xs text-emerald-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(item.current)}
                              onChange={(e) =>
                                updateTimelineItem(item.id, { current: e.target.checked })
                              }
                              className="h-3.5 w-3.5 accent-emerald-400"
                            />
                            <span>Current Role</span>
                          </label>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeTimelineItem(item.id)}
                          className="rounded-lg bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => updateTimelineItem(item.id, { title: e.target.value })}
                          placeholder="Job Title"
                          className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={item.organization}
                          onChange={(e) =>
                            updateTimelineItem(item.id, { organization: e.target.value })
                          }
                          placeholder="Company / Organization"
                          className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={item.location || ''}
                          onChange={(e) =>
                            updateTimelineItem(item.id, { location: e.target.value })
                          }
                          placeholder="Location (e.g., Kathmandu)"
                          className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={item.period}
                          onChange={(e) => updateTimelineItem(item.id, { period: e.target.value })}
                          placeholder="Period (e.g., JUL 2024 — PRESENT)"
                          className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                        />
                      </div>

                      <textarea
                        rows={3}
                        value={(item.highlights || []).join('\n')}
                        onChange={(e) =>
                          updateTimelineItem(item.id, {
                            highlights: e.target.value
                              .split('\n')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        placeholder="Highlights (one bullet per line)"
                        className="w-full rounded-xl border border-white/10 bg-slate-900 p-2.5 text-xs text-white"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. ACADEMIC MILESTONES / EDUCATION CRUD */}
            {tab === 'education' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-[var(--font-display)] text-lg font-bold text-white">
                      Academic Milestones ({eduItems.length})
                    </h3>
                    <p className="text-xs text-slate-400">
                      Add Masters, PhD, or update existing degrees — syncs cleanly to both the 3D Education shelf &amp; Simple View timeline.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addTimelineItem('Education')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-3.5 py-2 text-xs font-bold text-slate-950 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Degree / Milestone</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {eduItems.map((edu) => (
                    <div
                      key={edu.id}
                      className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-sky-300">
                          {edu.period}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeTimelineItem(edu.id)}
                          className="rounded-lg bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          value={edu.title}
                          onChange={(e) => updateTimelineItem(edu.id, { title: e.target.value })}
                          placeholder="Degree Title (e.g., MSc Computer Science)"
                          className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={edu.organization}
                          onChange={(e) =>
                            updateTimelineItem(edu.id, { organization: e.target.value })
                          }
                          placeholder="Institution / College"
                          className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={edu.subtitle || ''}
                          onChange={(e) =>
                            updateTimelineItem(edu.id, { subtitle: e.target.value || undefined })
                          }
                          placeholder="University / Board (e.g., Tribhuvan University)"
                          className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={edu.period}
                          onChange={(e) => updateTimelineItem(edu.id, { period: e.target.value })}
                          placeholder="Years (e.g., 2026 — 2028)"
                          className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={(edu.highlights || []).join('\n')}
                        onChange={(e) =>
                          updateTimelineItem(edu.id, {
                            highlights: e.target.value
                              .split('\n')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        placeholder="Coursework / Thesis / Highlights (optional)"
                        className="w-full rounded-xl border border-white/10 bg-slate-900 p-2.5 text-xs text-white"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. RECOGNITIONS, CERTIFICATIONS & HONOURS CRUD */}
            {tab === 'honours' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-[var(--font-display)] text-lg font-bold text-white">
                      Recognitions, Certifications &amp; Honours ({honourItems.length})
                    </h3>
                    <p className="text-xs text-slate-400">
                      Add new certifications, awards, or honours — reflected on the 3D Honours shelf &amp; Simple View.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => addTimelineItem('Certification')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-400 px-3 py-2 text-xs font-bold text-slate-950 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Certification</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => addTimelineItem('Achievement')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Honour / Award</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {honourItems.map((h) => (
                    <div
                      key={h.id}
                      className="grid items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/60 p-3.5 sm:grid-cols-12"
                    >
                      <select
                        value={h.kind}
                        onChange={(e) =>
                          updateTimelineItem(h.id, {
                            kind: e.target.value as 'Certification' | 'Achievement',
                          })
                        }
                        className="h-9 rounded-xl border border-white/10 bg-slate-900 px-2 font-mono text-[11px] text-amber-300 sm:col-span-2"
                      >
                        <option value="Certification">Certification</option>
                        <option value="Achievement">Honour</option>
                      </select>
                      <input
                        type="text"
                        value={h.title}
                        onChange={(e) => updateTimelineItem(h.id, { title: e.target.value })}
                        placeholder="Title"
                        className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white sm:col-span-4"
                      />
                      <input
                        type="text"
                        value={h.organization}
                        onChange={(e) => updateTimelineItem(h.id, { organization: e.target.value })}
                        placeholder="Issuer / Organization"
                        className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white sm:col-span-3"
                      />
                      <input
                        type="text"
                        value={h.period}
                        onChange={(e) => updateTimelineItem(h.id, { period: e.target.value })}
                        placeholder="Date"
                        className="h-9 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white sm:col-span-2"
                      />
                      <button
                        type="button"
                        onClick={() => removeTimelineItem(h.id)}
                        className="flex h-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer sm:col-span-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TECHNICAL SKILLS & SUBTITLES MANAGER (WITH ICON + TITLE OPTIONS) */}
            {tab === 'skills' && (
              <AdminSkillsTab
                skillGroups={draft.skillGroups}
                onChange={(nextGroups) =>
                  setDraft((prev) => ({ ...prev, skillGroups: nextGroups }))
                }
                onToast={showToast}
              />
            )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
