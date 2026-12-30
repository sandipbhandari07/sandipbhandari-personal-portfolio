import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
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
import { VerticalGlassSidebar, type SidebarSection } from './AnimatedOptionDock';
import { AdminGlassSelect, type GlassSelectOption } from './AdminGlassSelect';

interface AdminPortalModalProps {
  onClose: () => void;
}

type AdminTab =
  | 'profile'
  | 'cv'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'education'
  | 'honours'
  | 'play-console';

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

  const [tab, setTab] = useState<AdminTab>('profile');
  const [draft, setDraft] = useState<PortfolioData>(() => structuredClone(data));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);

  // Clean distraction-free accordion state: only one item expanded at a time!
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);
  const [expandedExpId, setExpandedExpId] = useState<string | null>(null);
  const [expandedEduId, setExpandedEduId] = useState<string | null>(null);
  const [expandedHonourId, setExpandedHonourId] = useState<string | null>(null);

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
            `PDF is ${Math.round(cvFile.size / 1024)} KB. Keep direct PDFs under 700 KB or paste an external link below.`,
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
          ? 'CV uploaded & set as Active across both views!'
          : 'CV saved to archive without changing the active CV.',
      );
    } catch (err: unknown) {
      showToast('err', (err as { message?: string })?.message || 'CV upload failed.');
    } finally {
      setCvBusy(false);
    }
  };

  // Timeline CRUD helpers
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
      highlights:
        kind === 'Work' || kind === 'Internship' || kind === 'Education'
          ? ['Key achievement or coursework']
          : undefined,
    };
    setDraft((prev) => ({
      ...prev,
      timeline: [newItem, ...prev.timeline],
    }));
    if (kind === 'Work' || kind === 'Internship') setExpandedExpId(newItem.id);
    if (kind === 'Education') setExpandedEduId(newItem.id);
    if (kind === 'Certification' || kind === 'Achievement') setExpandedHonourId(newItem.id);
  };

  // Projects CRUD helper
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
    setExpandedProjectId(next.id);
  };

  const workItems = draft.timeline.filter((t) => t.kind === 'Work' || t.kind === 'Internship');
  const eduItems = draft.timeline.filter((t) => t.kind === 'Education');
  const honourItems = draft.timeline.filter((t) => t.kind === 'Certification' || t.kind === 'Achievement');

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(data),
    [draft, data],
  );

  const roleTypeOptions: GlassSelectOption[] = useMemo(
    () => [
      {
        value: 'Work',
        label: 'Full-Time / Work',
        subtitle: 'Professional employment or contract role',
        dotClass: 'bg-teal-400 text-teal-400',
        icon: <Briefcase className="h-3.5 w-3.5 text-teal-300" />,
      },
      {
        value: 'Internship',
        label: 'Internship',
        subtitle: 'Engineering internship or fellowship',
        dotClass: 'bg-sky-400 text-sky-400',
        icon: <Sparkles className="h-3.5 w-3.5 text-sky-300" />,
      },
    ],
    [],
  );

  const honourTypeOptions: GlassSelectOption[] = useMemo(
    () => [
      {
        value: 'Certification',
        label: 'Certification',
        subtitle: 'Course, cloud, or technical credential',
        dotClass: 'bg-teal-400 text-teal-400',
        icon: <CheckCircle2 className="h-3.5 w-3.5 text-teal-300" />,
      },
      {
        value: 'Achievement',
        label: 'Honour / Award',
        subtitle: 'Recognition, hackathon, or scholarship',
        dotClass: 'bg-amber-400 text-amber-400',
        icon: <Award className="h-3.5 w-3.5 text-amber-300" />,
      },
    ],
    [],
  );

  const sidebarSections: SidebarSection[] = useMemo(
    () => [
      {
        groupLabel: '01 · Portfolio Core',
        items: [
          { id: 'profile', label: 'Profile & Contact', icon: User, accent: 'teal' },
          { id: 'cv', label: 'CV Archive', icon: FileText, count: cvs.length + 1, accent: 'teal' },
          { id: 'skills', label: 'Technical Skills', icon: Cpu, count: draft.skillGroups.length, accent: 'teal' },
        ],
      },
      {
        groupLabel: '02 · Work & Journey',
        items: [
          { id: 'projects', label: 'Projects', icon: FolderKanban, count: draft.projects.length, accent: 'teal' },
          { id: 'experience', label: 'Experience', icon: Briefcase, count: workItems.length, accent: 'teal' },
          { id: 'education', label: 'Education', icon: GraduationCap, count: eduItems.length, accent: 'sky' },
          { id: 'honours', label: 'Honours & Certs', icon: Award, count: honourItems.length, accent: 'amber' },
        ],
      },
      {
        groupLabel: '03 · Play Console',
        items: [
          {
            id: 'play-console',
            label: 'SampadyaX Console',
            icon: Smartphone,
            count: playConsoleApps.length,
            accent: 'rose',
          },
        ],
      },
    ],
    [
      cvs.length,
      draft.skillGroups.length,
      draft.projects.length,
      workItems.length,
      eduItems.length,
      honourItems.length,
      playConsoleApps.length,
    ],
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/82 p-2 backdrop-blur-2xl sm:p-5 animate-[fadeIn_200ms_ease-out]">
      <div className="admin-modal-enter relative flex h-[93vh] w-full max-w-6xl flex-col overflow-hidden rounded-[28px] border border-white/12 bg-[#0b1120]/96 text-slate-100 shadow-[0_36px_110px_rgba(0,0,0,0.8)]">
        {/* Subtle Ambient Corner Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-teal-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-rose-500/10 blur-3xl"
        />

        {/* ═══ TOP COMMAND BAR ═══ */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-slate-950/80 px-5 py-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400/25 to-cyan-500/20 font-mono text-xs font-extrabold text-teal-200 ring-1 ring-teal-400/40">
              SB
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-[var(--font-display)] text-base font-extrabold tracking-tight text-white">
                  Studio Admin Command Center
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                  <Cloud className="h-3 w-3" />
                  {syncSource === 'firebase' ? 'Spark Live' : 'Ready'}
                </span>
                {hasUnsavedChanges && tab !== 'play-console' && tab !== 'cv' && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-300 ring-1 ring-amber-400/35">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                    Unsaved Changes
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {tab === 'play-console' ? (
              <span className="hidden items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 font-mono text-[11px] font-semibold text-rose-200 sm:inline-flex">
                <Sparkles className="h-3.5 w-3.5 text-rose-400" />
                <span>Console saves per section</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={saving}
                className={`console-snappy inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-extrabold shadow-md disabled:opacity-60 cursor-pointer ${
                  hasUnsavedChanges
                    ? 'bg-gradient-to-r from-teal-400 via-cyan-400 to-emerald-400 text-slate-950 shadow-teal-400/25 hover:-translate-y-0.5'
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
              className="console-snappy inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 text-xs font-medium text-slate-300 hover:border-rose-400/50 hover:text-rose-200 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Portal"
              className="console-snappy flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:border-teal-400/50 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Toast Banner */}
        {toast && (
          <div
            className={`relative z-10 flex items-center gap-2.5 border-b px-6 py-3 text-xs font-semibold animate-[fadeIn_180ms_ease-out] ${
              toast.kind === 'ok'
                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-200'
                : 'border-rose-500/30 bg-rose-500/15 text-rose-200'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast.msg}</span>
          </div>
        )}

        {/* ═══ BODY: VERTICAL GLASSY SIDEBAR + SPACIOUS WORKSPACE ═══ */}
        <div className="relative z-10 flex min-h-0 flex-1 flex-col md:flex-row">
          <VerticalGlassSidebar
            sections={sidebarSections}
            activeId={tab}
            onSelect={(id) => setTab(id as AdminTab)}
          />

          {/* Main Spacious Workspace */}
          <div className="cinema-scroll min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-7">
            <div key={tab} className="admin-panel-enter mx-auto max-w-4xl">
              {/* ═══ TAB 1: PROFILE, PHOTO, LOCATION & CONTACT ═══ */}
              {tab === 'profile' && (
                <div className="space-y-6">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-teal-400">
                      01 · Portfolio Core
                    </p>
                    <h3 className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-white">
                      Profile, Photo &amp; Contact
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Syncs cleanly to your Simple View Hero, 3D Hanging Photo Frame, 3D Intro Desktop &amp; Contact Station.
                    </p>
                  </div>

                  {/* Card A: Portrait Photo */}
                  <div className="admin-card flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center">
                    <img
                      src={draft.profile.photoUrl}
                      alt={draft.profile.name}
                      className="h-28 w-24 shrink-0 rounded-2xl border border-white/15 object-cover object-top shadow-lg"
                    />
                    <div className="w-full flex-1 space-y-3">
                      <div>
                        <h4 className="text-sm font-bold text-white">Profile Portrait Photo</h4>
                        <p className="mt-0.5 text-xs text-slate-400">
                          Upload a new photo (auto-compressed for Spark Free Tier) or paste an HTTPS URL.
                        </p>
                      </div>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <label className="console-snappy inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-400/20 px-4 text-xs font-bold text-teal-200 ring-1 ring-teal-400/40 hover:bg-teal-400/30">
                          <Upload className="h-3.5 w-3.5" />
                          <span>Upload Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handlePhotoUpload}
                          />
                        </label>
                        <input
                          type="text"
                          value={
                            draft.profile.photoUrl.startsWith('data:')
                              ? '(Uploaded compressed photo)'
                              : draft.profile.photoUrl
                          }
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              profile: { ...p.profile, photoUrl: e.target.value },
                            }))
                          }
                          placeholder="Or paste photo URL..."
                          className="admin-input"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card B: Identity & Location */}
                  <div className="admin-card p-6 space-y-5">
                    <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-teal-300">
                      Identity &amp; Location
                    </h4>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="admin-label">Full Name</label>
                        <input
                          type="text"
                          value={draft.profile.name}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              profile: { ...p.profile, name: e.target.value },
                            }))
                          }
                          className="admin-input"
                        />
                      </div>
                      <div>
                        <label className="admin-label">Professional Title</label>
                        <input
                          type="text"
                          value={draft.profile.title}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              profile: { ...p.profile, title: e.target.value },
                            }))
                          }
                          className="admin-input"
                        />
                      </div>
                      <div>
                        <label className="admin-label">Location (City, Country)</label>
                        <input
                          type="text"
                          value={draft.profile.location}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              profile: { ...p.profile, location: e.target.value },
                            }))
                          }
                          placeholder="Kathmandu, Nepal"
                          className="admin-input"
                        />
                      </div>
                      <div>
                        <label className="admin-label">Country Badge</label>
                        <input
                          type="text"
                          value={draft.profile.countryTag}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              profile: { ...p.profile, countryTag: e.target.value },
                            }))
                          }
                          placeholder="NEPAL"
                          className="admin-input"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="admin-label">Short Intro Bio</label>
                      <textarea
                        rows={3}
                        value={draft.profile.shortIntro}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            profile: { ...p.profile, shortIntro: e.target.value },
                          }))
                        }
                        className="admin-textarea"
                      />
                    </div>

                    <div className="grid items-end gap-5 sm:grid-cols-2">
                      <div>
                        <label className="admin-label">Availability Banner Text</label>
                        <input
                          type="text"
                          value={draft.profile.availabilityText}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              profile: { ...p.profile, availabilityText: e.target.value },
                            }))
                          }
                          className="admin-input"
                        />
                      </div>
                      <label className="flex h-[2.7rem] items-center gap-2.5 rounded-xl border border-white/10 bg-slate-900/60 px-4 text-xs font-medium text-slate-200 cursor-pointer">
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
                        <span>Show &quot;Open to Opportunities&quot; badge</span>
                      </label>
                    </div>
                  </div>

                  {/* Card C: Contact Channels */}
                  <div className="admin-card p-6 space-y-5">
                    <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
                      Portfolio Contact Channels
                    </h4>
                    <div className="grid gap-5 sm:grid-cols-3">
                      <div>
                        <label className="admin-label">Email Address</label>
                        <input
                          type="email"
                          value={draft.profile.email}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              profile: { ...p.profile, email: e.target.value },
                            }))
                          }
                          className="admin-input"
                        />
                      </div>
                      <div>
                        <label className="admin-label">Phone Number</label>
                        <input
                          type="text"
                          value={draft.profile.phone}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              profile: { ...p.profile, phone: e.target.value },
                            }))
                          }
                          className="admin-input"
                        />
                      </div>
                      <div>
                        <label className="admin-label">Personal Website</label>
                        <input
                          type="url"
                          value={draft.profile.website}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              profile: { ...p.profile, website: e.target.value },
                            }))
                          }
                          className="admin-input"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card D: About Me Book Copy */}
                  <div className="admin-card p-6 space-y-5">
                    <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-sky-300">
                      About Me Story (3D Bio Book &amp; Simple View)
                    </h4>
                    <div>
                      <label className="admin-label">Section Headline</label>
                      <input
                        type="text"
                        value={draft.about.headline}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            about: { ...p.about, headline: e.target.value },
                          }))
                        }
                        className="admin-input"
                      />
                    </div>
                    <div>
                      <label className="admin-label">Background &amp; Introduction</label>
                      <textarea
                        rows={3}
                        value={draft.about.intro}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            about: { ...p.about, intro: e.target.value },
                          }))
                        }
                        className="admin-textarea"
                      />
                    </div>
                    <div>
                      <label className="admin-label">Engineering Philosophy</label>
                      <textarea
                        rows={2}
                        value={draft.about.philosophy}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            about: { ...p.about, philosophy: e.target.value },
                          }))
                        }
                        className="admin-textarea"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ═══ TAB 2: CV ARCHIVE & ACTIVE STATUS MANAGER ═══ */}
              {tab === 'cv' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-teal-400">
                        01 · Portfolio Core
                      </p>
                      <h3 className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-white">
                        CV Multi-Version Archive
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Keep multiple CV versions safely stored and toggle which one is Active for downloads.
                      </p>
                    </div>
                    <div className="flex gap-2.5">
                      <button
                        type="button"
                        onClick={() => previewActiveCv()}
                        className="console-snappy inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-semibold text-white hover:border-teal-400 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Preview Active</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadActiveCv()}
                        className="console-snappy inline-flex h-10 items-center gap-1.5 rounded-xl bg-amber-400 px-4 text-xs font-bold text-slate-950 hover:opacity-90 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download Active</span>
                      </button>
                    </div>
                  </div>

                  {/* Upload New CV Card */}
                  <div className="admin-card p-6 space-y-5">
                    <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-teal-300">
                      Upload New CV Version
                    </h4>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="admin-label">Version Label</label>
                        <input
                          type="text"
                          value={cvLabel}
                          onChange={(e) => setCvLabel(e.target.value)}
                          placeholder="e.g., Flutter & Backend CV 2026"
                          className="admin-input"
                        />
                      </div>
                      <div>
                        <label className="admin-label">Notes (optional)</label>
                        <input
                          type="text"
                          value={cvNotes}
                          onChange={(e) => setCvNotes(e.target.value)}
                          placeholder="e.g., Tailored for senior mobile roles"
                          className="admin-input"
                        />
                      </div>
                      <div>
                        <label className="admin-label">Upload PDF File (max 700 KB)</label>
                        <label className="flex h-[2.7rem] cursor-pointer items-center justify-between rounded-[0.85rem] border border-dashed border-teal-400/40 bg-teal-500/8 px-3.5 text-xs text-teal-200 hover:bg-teal-500/15">
                          <span className="truncate">
                            {cvFile
                              ? `${cvFile.name} (${Math.round(cvFile.size / 1024)} KB)`
                              : 'Choose PDF file...'}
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
                        <label className="admin-label">Or External PDF Link (&gt; 700 KB)</label>
                        <input
                          type="url"
                          value={cvExternalUrl}
                          onChange={(e) => setCvExternalUrl(e.target.value)}
                          placeholder="https://drive.google.com/..."
                          className="admin-input"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                      <label className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-200 cursor-pointer">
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
                        className="console-snappy inline-flex h-10 items-center gap-2 rounded-xl bg-teal-400 px-5 text-xs font-extrabold text-slate-950 hover:opacity-95 disabled:opacity-60 cursor-pointer"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>{cvBusy ? 'Uploading...' : 'Save CV Version'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Saved CV List */}
                  <div className="space-y-3.5">
                    <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-400">
                      Stored CV Versions ({cvs.length + 1})
                    </h4>

                    {cvsLoading && <p className="text-xs text-slate-400">Loading CV archive...</p>}

                    {cvs.map((cv) => (
                      <div
                        key={cv.id}
                        className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5 ${
                          cv.active
                            ? 'border-emerald-400/40 bg-emerald-500/10'
                            : 'border-white/10 bg-slate-950/60'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2.5">
                            <span className="text-sm font-bold text-white">{cv.label}</span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                                cv.active
                                  ? 'bg-emerald-500 text-slate-950'
                                  : 'bg-white/10 text-slate-400'
                              }`}
                            >
                              {cv.active ? 'Active' : 'Archived'}
                            </span>
                          </div>
                          <p className="font-mono text-[11px] text-slate-400">
                            {cv.filename} · {cv.sizeLabel} ·{' '}
                            {new Date(cv.uploadedAt).toLocaleDateString()}
                          </p>
                          {cv.notes && <p className="text-xs text-slate-300">{cv.notes}</p>}
                        </div>

                        <div className="flex items-center gap-2">
                          {!cv.active && (
                            <button
                              type="button"
                              onClick={async () => {
                                await setActiveCv(cv.id);
                                showToast('ok', `"${cv.label}" is now the Active CV!`);
                              }}
                              className="rounded-xl bg-teal-400/20 px-3.5 py-2 text-xs font-semibold text-teal-200 ring-1 ring-teal-400/40 hover:bg-teal-400/30 cursor-pointer"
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
                            className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                            title="Delete CV version"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}

                    <div
                      className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5 ${
                        !draft.profile.activeCvId
                          ? 'border-emerald-400/40 bg-emerald-500/10'
                          : 'border-white/10 bg-slate-950/60'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className="text-sm font-bold text-white">Default Bundled CV</span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              !draft.profile.activeCvId
                                ? 'bg-emerald-500 text-slate-950'
                                : 'bg-white/10 text-slate-400'
                            }`}
                          >
                            {!draft.profile.activeCvId ? 'Active' : 'Fallback'}
                          </span>
                        </div>
                        <p className="font-mono text-[11px] text-slate-400">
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
                          className="rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/15 cursor-pointer"
                        >
                          Use Default
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ═══ TAB 3: TECHNICAL SKILLS ═══ */}
              {tab === 'skills' && (
                <AdminSkillsTab
                  skillGroups={draft.skillGroups}
                  onChange={(nextGroups) =>
                    setDraft((prev) => ({ ...prev, skillGroups: nextGroups }))
                  }
                  onToast={showToast}
                />
              )}

              {/* ═══ TAB 4: PROJECTS (CLEAN COLLAPSIBLE ACCORDION CARDS!) ═══ */}
              {tab === 'projects' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-teal-400">
                        02 · Work &amp; Journey
                      </p>
                      <h3 className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-white">
                        Projects ({draft.projects.length})
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Click any project card to expand &amp; edit. Syncs to both the 3D Projects Cabinet and Simple View.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addProject}
                      className="console-snappy inline-flex h-10 items-center gap-1.5 rounded-xl bg-teal-400 px-4 text-xs font-extrabold text-slate-950 hover:opacity-95 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Project</span>
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    {draft.projects.map((proj, idx) => {
                      const isOpen = expandedProjectId === proj.id;
                      return (
                        <div key={proj.id} className="admin-card overflow-hidden">
                          {/* Compact Clean Summary Row */}
                          <div className="flex items-center justify-between gap-4 px-5 py-4">
                            <button
                              type="button"
                              onClick={() => setExpandedProjectId(isOpen ? null : proj.id)}
                              className="flex min-w-0 flex-1 items-center gap-3.5 text-left cursor-pointer"
                            >
                              <span
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold text-slate-950"
                                style={{ backgroundColor: proj.accentDark || '#2dd4bf' }}
                              >
                                0{idx + 1}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-bold text-white">
                                  {proj.title || proj.shortTitle}
                                </p>
                                <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                                  {proj.category} · {proj.period} · {proj.technologies.slice(0, 3).join(', ')}
                                </p>
                              </div>
                            </button>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setExpandedProjectId(isOpen ? null : proj.id)}
                                className="console-snappy inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-semibold text-slate-200 hover:border-teal-400/50 cursor-pointer"
                              >
                                <span>{isOpen ? 'Done' : 'Edit'}</span>
                                {isOpen ? (
                                  <ChevronUp className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((p) => ({
                                    ...p,
                                    projects: p.projects.filter((x) => x.id !== proj.id),
                                  }))
                                }
                                title="Delete project"
                                className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Expanded Spacious Form */}
                          {isOpen && (
                            <div className="admin-panel-enter space-y-5 border-t border-white/10 bg-slate-950/40 p-6">
                              <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                  <label className="admin-label">Full Project Title</label>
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
                                    className="admin-input"
                                  />
                                </div>
                                <div>
                                  <label className="admin-label">Short Label (3D Drawer Folder)</label>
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
                                    className="admin-input"
                                  />
                                </div>
                                <div>
                                  <label className="admin-label">Subtitle / Tagline</label>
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
                                    className="admin-input"
                                  />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <label className="admin-label">Category</label>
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
                                      className="admin-input"
                                    />
                                  </div>
                                  <div>
                                    <label className="admin-label">Period</label>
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
                                      className="admin-input"
                                    />
                                  </div>
                                </div>
                              </div>

                              <div>
                                <label className="admin-label">Short Summary (Shown on Cards)</label>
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
                                  className="admin-textarea"
                                />
                              </div>

                              <div>
                                <label className="admin-label">Detailed Description</label>
                                <textarea
                                  rows={3}
                                  value={proj.description}
                                  onChange={(e) =>
                                    setDraft((p) => ({
                                      ...p,
                                      projects: p.projects.map((x) =>
                                        x.id === proj.id ? { ...x, description: e.target.value } : x,
                                      ),
                                    }))
                                  }
                                  className="admin-textarea"
                                />
                              </div>

                              <div className="grid gap-5 sm:grid-cols-3">
                                <div>
                                  <label className="admin-label">Technologies (comma-separated)</label>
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
                                    className="admin-input"
                                  />
                                </div>
                                <div>
                                  <label className="admin-label">Live URL (optional)</label>
                                  <input
                                    type="url"
                                    value={proj.liveUrl || ''}
                                    onChange={(e) =>
                                      setDraft((p) => ({
                                        ...p,
                                        projects: p.projects.map((x) =>
                                          x.id === proj.id
                                            ? { ...x, liveUrl: e.target.value || undefined }
                                            : x,
                                        ),
                                      }))
                                    }
                                    placeholder="https://..."
                                    className="admin-input"
                                  />
                                </div>
                                <div>
                                  <label className="admin-label">GitHub URL (optional)</label>
                                  <input
                                    type="url"
                                    value={proj.githubUrl || ''}
                                    onChange={(e) =>
                                      setDraft((p) => ({
                                        ...p,
                                        projects: p.projects.map((x) =>
                                          x.id === proj.id
                                            ? { ...x, githubUrl: e.target.value || undefined }
                                            : x,
                                        ),
                                      }))
                                    }
                                    placeholder="https://github.com/..."
                                    className="admin-input"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="admin-label">Key Highlights (one per line)</label>
                                <textarea
                                  rows={3}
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
                                  className="admin-textarea"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ═══ TAB 5: EXPERIENCE & INTERNSHIPS (CLEAN ACCORDION CARDS!) ═══ */}
              {tab === 'experience' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-teal-400">
                        02 · Work &amp; Journey
                      </p>
                      <h3 className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-white">
                        Work Experience &amp; Internships ({workItems.length})
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Click any role to expand &amp; edit. Syncs to your 3D Bookshelf &amp; Simple View timeline.
                      </p>
                    </div>
                    <div className="flex gap-2.5">
                      <button
                        type="button"
                        onClick={() => addTimelineItem('Work')}
                        className="console-snappy inline-flex h-10 items-center gap-1.5 rounded-xl bg-teal-400 px-4 text-xs font-extrabold text-slate-950 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Work</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => addTimelineItem('Internship')}
                        className="console-snappy inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-semibold text-white hover:border-teal-400/50 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Internship</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    {workItems.map((item) => {
                      const isOpen = expandedExpId === item.id;
                      return (
                        <div key={item.id} className="admin-card overflow-hidden">
                          <div className="flex items-center justify-between gap-4 px-5 py-4">
                            <button
                              type="button"
                              onClick={() => setExpandedExpId(isOpen ? null : item.id)}
                              className="flex min-w-0 flex-1 items-center gap-3.5 text-left cursor-pointer"
                            >
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-300 ring-1 ring-teal-400/30">
                                <Briefcase className="h-4 w-4" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="truncate text-sm font-bold text-white">{item.title}</p>
                                  <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-300">
                                    {item.kind}
                                  </span>
                                  {item.current && (
                                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                                      Current
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                                  {item.organization} · {item.period}
                                </p>
                              </div>
                            </button>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setExpandedExpId(isOpen ? null : item.id)}
                                className="console-snappy inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-semibold text-slate-200 hover:border-teal-400/50 cursor-pointer"
                              >
                                <span>{isOpen ? 'Done' : 'Edit'}</span>
                                {isOpen ? (
                                  <ChevronUp className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeTimelineItem(item.id)}
                                className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {isOpen && (
                            <div className="admin-panel-enter space-y-5 border-t border-white/10 bg-slate-950/40 p-6">
                              <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                  <label className="admin-label">Role Type</label>
                                  <AdminGlassSelect
                                    value={item.kind}
                                    options={roleTypeOptions}
                                    accent="teal"
                                    searchable={false}
                                    ariaLabel="Role Type"
                                    onChange={(val) =>
                                      updateTimelineItem(item.id, {
                                        kind: val as 'Work' | 'Internship',
                                      })
                                    }
                                  />
                                </div>
                                <div className="flex items-end">
                                  <label className="flex h-[2.7rem] w-full items-center gap-2.5 rounded-xl border border-white/10 bg-slate-900/60 px-4 text-xs font-medium text-emerald-300 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={Boolean(item.current)}
                                      onChange={(e) =>
                                        updateTimelineItem(item.id, { current: e.target.checked })
                                      }
                                      className="h-4 w-4 accent-emerald-400"
                                    />
                                    <span>Mark as Current Role</span>
                                  </label>
                                </div>
                                <div>
                                  <label className="admin-label">Job Title</label>
                                  <input
                                    type="text"
                                    value={item.title}
                                    onChange={(e) =>
                                      updateTimelineItem(item.id, { title: e.target.value })
                                    }
                                    className="admin-input"
                                  />
                                </div>
                                <div>
                                  <label className="admin-label">Company / Organization</label>
                                  <input
                                    type="text"
                                    value={item.organization}
                                    onChange={(e) =>
                                      updateTimelineItem(item.id, { organization: e.target.value })
                                    }
                                    className="admin-input"
                                  />
                                </div>
                                <div>
                                  <label className="admin-label">Location</label>
                                  <input
                                    type="text"
                                    value={item.location || ''}
                                    onChange={(e) =>
                                      updateTimelineItem(item.id, { location: e.target.value })
                                    }
                                    placeholder="Kathmandu, Nepal"
                                    className="admin-input"
                                  />
                                </div>
                                <div>
                                  <label className="admin-label">Time Period</label>
                                  <input
                                    type="text"
                                    value={item.period}
                                    onChange={(e) =>
                                      updateTimelineItem(item.id, { period: e.target.value })
                                    }
                                    placeholder="JUL 2024 — PRESENT"
                                    className="admin-input"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="admin-label">Key Highlights (one bullet per line)</label>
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
                                  className="admin-textarea"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ═══ TAB 6: EDUCATION (CLEAN ACCORDION CARDS!) ═══ */}
              {tab === 'education' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-sky-400">
                        02 · Work &amp; Journey
                      </p>
                      <h3 className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-white">
                        Academic Milestones ({eduItems.length})
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Click any degree to expand &amp; edit. Add Masters, PhD, or update coursework anytime.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addTimelineItem('Education')}
                      className="console-snappy inline-flex h-10 items-center gap-1.5 rounded-xl bg-sky-400 px-4 text-xs font-extrabold text-slate-950 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Degree</span>
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    {eduItems.map((edu) => {
                      const isOpen = expandedEduId === edu.id;
                      return (
                        <div key={edu.id} className="admin-card overflow-hidden">
                          <div className="flex items-center justify-between gap-4 px-5 py-4">
                            <button
                              type="button"
                              onClick={() => setExpandedEduId(isOpen ? null : edu.id)}
                              className="flex min-w-0 flex-1 items-center gap-3.5 text-left cursor-pointer"
                            >
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30">
                                <GraduationCap className="h-4 w-4" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-bold text-white">{edu.title}</p>
                                <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                                  {edu.organization} · {edu.period}
                                </p>
                              </div>
                            </button>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setExpandedEduId(isOpen ? null : edu.id)}
                                className="console-snappy inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-semibold text-slate-200 hover:border-sky-400/50 cursor-pointer"
                              >
                                <span>{isOpen ? 'Done' : 'Edit'}</span>
                                {isOpen ? (
                                  <ChevronUp className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeTimelineItem(edu.id)}
                                className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {isOpen && (
                            <div className="admin-panel-enter space-y-5 border-t border-white/10 bg-slate-950/40 p-6">
                              <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                  <label className="admin-label">Degree / Program Title</label>
                                  <input
                                    type="text"
                                    value={edu.title}
                                    onChange={(e) =>
                                      updateTimelineItem(edu.id, { title: e.target.value })
                                    }
                                    className="admin-input"
                                  />
                                </div>
                                <div>
                                  <label className="admin-label">College / Institution</label>
                                  <input
                                    type="text"
                                    value={edu.organization}
                                    onChange={(e) =>
                                      updateTimelineItem(edu.id, { organization: e.target.value })
                                    }
                                    className="admin-input"
                                  />
                                </div>
                                <div>
                                  <label className="admin-label">University / Board</label>
                                  <input
                                    type="text"
                                    value={edu.subtitle || ''}
                                    onChange={(e) =>
                                      updateTimelineItem(edu.id, {
                                        subtitle: e.target.value || undefined,
                                      })
                                    }
                                    placeholder="Tribhuvan University"
                                    className="admin-input"
                                  />
                                </div>
                                <div>
                                  <label className="admin-label">Years / Period</label>
                                  <input
                                    type="text"
                                    value={edu.period}
                                    onChange={(e) =>
                                      updateTimelineItem(edu.id, { period: e.target.value })
                                    }
                                    placeholder="2020 — 2024"
                                    className="admin-input"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="admin-label">Coursework / Thesis / Highlights (optional)</label>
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
                                  className="admin-textarea"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ═══ TAB 7: HONOURS & CERTIFICATIONS (CLEAN ACCORDION CARDS!) ═══ */}
              {tab === 'honours' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-400">
                        02 · Work &amp; Journey
                      </p>
                      <h3 className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-white">
                        Certifications &amp; Honours ({honourItems.length})
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Click any entry to edit cleanly — syncs to your 3D Honours shelf &amp; Simple View.
                      </p>
                    </div>
                    <div className="flex gap-2.5">
                      <button
                        type="button"
                        onClick={() => addTimelineItem('Certification')}
                        className="console-snappy inline-flex h-10 items-center gap-1.5 rounded-xl bg-teal-400 px-4 text-xs font-extrabold text-slate-950 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Certification</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => addTimelineItem('Achievement')}
                        className="console-snappy inline-flex h-10 items-center gap-1.5 rounded-xl bg-amber-400 px-4 text-xs font-extrabold text-slate-950 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Honour</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    {honourItems.map((h) => {
                      const isOpen = expandedHonourId === h.id;
                      return (
                        <div key={h.id} className="admin-card overflow-hidden">
                          <div className="flex items-center justify-between gap-4 px-5 py-4">
                            <button
                              type="button"
                              onClick={() => setExpandedHonourId(isOpen ? null : h.id)}
                              className="flex min-w-0 flex-1 items-center gap-3.5 text-left cursor-pointer"
                            >
                              <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                  h.kind === 'Certification'
                                    ? 'bg-teal-500/15 text-teal-300 ring-1 ring-teal-400/30'
                                    : 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30'
                                }`}
                              >
                                <Award className="h-4 w-4" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="truncate text-sm font-bold text-white">{h.title}</p>
                                  <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-300">
                                    {h.kind === 'Certification' ? 'Certification' : 'Honour'}
                                  </span>
                                </div>
                                <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                                  {h.organization} · {h.period}
                                </p>
                              </div>
                            </button>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setExpandedHonourId(isOpen ? null : h.id)}
                                className="console-snappy inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-semibold text-slate-200 hover:border-amber-400/50 cursor-pointer"
                              >
                                <span>{isOpen ? 'Done' : 'Edit'}</span>
                                {isOpen ? (
                                  <ChevronUp className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeTimelineItem(h.id)}
                                className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {isOpen && (
                            <div className="admin-panel-enter grid gap-5 border-t border-white/10 bg-slate-950/40 p-6 sm:grid-cols-2">
                              <div>
                                <label className="admin-label">Entry Type</label>
                                <AdminGlassSelect
                                  value={h.kind}
                                  options={honourTypeOptions}
                                  accent="amber"
                                  searchable={false}
                                  ariaLabel="Entry Type"
                                  onChange={(val) =>
                                    updateTimelineItem(h.id, {
                                      kind: val as 'Certification' | 'Achievement',
                                    })
                                  }
                                />
                              </div>
                              <div>
                                <label className="admin-label">Date / Year</label>
                                <input
                                  type="text"
                                  value={h.period}
                                  onChange={(e) =>
                                    updateTimelineItem(h.id, { period: e.target.value })
                                  }
                                  className="admin-input"
                                />
                              </div>
                              <div>
                                <label className="admin-label">Title</label>
                                <input
                                  type="text"
                                  value={h.title}
                                  onChange={(e) =>
                                    updateTimelineItem(h.id, { title: e.target.value })
                                  }
                                  className="admin-input"
                                />
                              </div>
                              <div>
                                <label className="admin-label">Issuer / Organization</label>
                                <input
                                  type="text"
                                  value={h.organization}
                                  onChange={(e) =>
                                    updateTimelineItem(h.id, { organization: e.target.value })
                                  }
                                  className="admin-input"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ═══ TAB 8: GOOGLE PLAY CONSOLE MANAGER ═══ */}
              {tab === 'play-console' && <AdminPlayConsoleTab onToast={showToast} />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
