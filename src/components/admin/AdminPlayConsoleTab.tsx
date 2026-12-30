import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  Crown,
  Edit3,
  ExternalLink,
  FlaskConical,
  Globe,
  ImagePlus,
  Layers,
  Play,
  Plus,
  Rocket,
  Save,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import type {
  ConsoleDeveloper,
  PlayAppDemoType,
  PlayAppPhase,
  PlayConsoleApp,
  PlayConsoleProfile,
} from '@/data/portfolio';
import { AnimatedOptionDock, type DockOptionItem } from './AnimatedOptionDock';
import { AdminGlassSelect, type GlassSelectOption } from './AdminGlassSelect';

interface AdminPlayConsoleTabProps {
  onToast: (kind: 'ok' | 'err', msg: string) => void;
}

const PHASE_OPTIONS: Array<{
  id: PlayAppPhase;
  label: string;
  activeClass: string;
  icon: typeof CheckCircle2;
}> = [
  {
    id: 'live',
    label: 'Published',
    activeClass: 'bg-emerald-500 text-slate-950 font-bold shadow-sm shadow-emerald-500/30',
    icon: CheckCircle2,
  },
  {
    id: 'testing',
    label: 'Testing',
    activeClass: 'bg-sky-400 text-slate-950 font-bold shadow-sm shadow-sky-400/30',
    icon: FlaskConical,
  },
  {
    id: 'production',
    label: 'Production',
    activeClass: 'bg-amber-400 text-slate-950 font-bold shadow-sm shadow-amber-400/30',
    icon: Rocket,
  },
];

const PRESET_APP_CATEGORIES = [
  'Productivity',
  'Tools',
  'Education',
  'Health & Safety',
  'Lifestyle',
  'Communication',
  'Food & Drink',
  'Travel & Local',
  'Utilities',
];
const CUSTOM_CATEGORY_VALUE = '__other__';

function compressImageFile(
  file: File,
  maxW: number,
  maxH: number,
  quality = 0.8,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxW / img.naturalWidth, maxH / img.naturalHeight);
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

function makeSlug(title: string, fallback: string): string {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  return cleaned || fallback;
}

function createBlankApp(order: number): PlayConsoleApp {
  const id = `app-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  return {
    id,
    slug: id,
    title: '',
    phase: 'testing',
    shortDescription: '',
    longDescription: '',
    logoUrl: '',
    bannerUrl: '',
    screenshots: [],
    category: 'Productivity',
    platform: 'Android',
    version: '1.0.0',
    packageName: 'com.sampadyax.',
    developedBy: 'Sandip Bhandari',
    contentRating: 'Everyone · Family Friendly',
    priceLabel: 'Free · Non-Commercial',
    features: [],
    releaseNotes: 'Initial release built by SampadyaX.',
    playStoreUrl: '',
    appStoreUrl: '',
    liveUrl: '',
    demoType: 'interactive',
    demoUrl: '',
    showInSimpleView: false,
    privacyNote: '',
    accentColor: '#e11d48',
    order,
    createdAt: now,
    updatedAt: now,
  };
}

export function AdminPlayConsoleTab({ onToast }: AdminPlayConsoleTabProps) {
  const {
    playConsoleProfile,
    playConsoleApps,
    savePlayConsoleProfile,
    savePlayConsoleApp,
    updatePlayConsoleAppPhase,
    deletePlayConsoleApp,
  } = usePortfolio();

  const [subTab, setSubTab] = useState<'apps' | 'developer' | 'team'>('apps');
  const [devDraft, setDevDraft] = useState<PlayConsoleProfile>(() =>
    structuredClone(playConsoleProfile),
  );
  const [savingDev, setSavingDev] = useState(false);
  const [expandedDevId, setExpandedDevId] = useState<string | null>(
    () => playConsoleProfile.developers?.[0]?.id ?? null,
  );

  const developersList: ConsoleDeveloper[] = devDraft.developers || [];

  const addDeveloper = () => {
    if (developersList.length >= 20) {
      onToast('err', 'Maximum 20 console developers allowed.');
      return;
    }
    const fresh: ConsoleDeveloper = {
      id: `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      name: '',
      role: 'Contributor & Developer',
      shortInfo: '',
      photoUrl: '',
      websiteUrl: 'https://',
      isOwner: false,
    };
    setDevDraft((p) => ({
      ...p,
      developers: [...(p.developers || []), fresh],
    }));
    setExpandedDevId(fresh.id);
  };

  const updateDeveloper = (id: string, patch: Partial<ConsoleDeveloper>) => {
    setDevDraft((p) => ({
      ...p,
      developers: (p.developers || []).map((d) =>
        d.id === id ? { ...d, ...patch } : d,
      ),
    }));
  };

  const removeDeveloper = (id: string) => {
    setDevDraft((p) => ({
      ...p,
      developers: (p.developers || []).filter((d) => d.id !== id),
    }));
    if (expandedDevId === id) setExpandedDevId(null);
  };

  const moveDeveloper = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= developersList.length) return;
    const copy = [...developersList];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setDevDraft((p) => ({ ...p, developers: copy }));
  };

  const handleUploadContributorPhoto = async (
    e: ChangeEvent<HTMLInputElement>,
    devId: string,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 360, 360, 0.8);
      updateDeveloper(devId, { photoUrl: compressed });
      onToast('ok', 'Developer photo uploaded! Click "Save Team Changes" to publish.');
    } catch (err: unknown) {
      onToast('err', (err as { message?: string })?.message || 'Could not process photo.');
    }
  };

  // App create/edit form state
  const [editingApp, setEditingApp] = useState<PlayConsoleApp | null>(null);
  const [featuresText, setFeaturesText] = useState('');
  const [customCategoryMode, setCustomCategoryMode] = useState(false);
  const [savingApp, setSavingApp] = useState(false);

  useEffect(() => {
    setDevDraft(structuredClone(playConsoleProfile));
  }, [playConsoleProfile]);

  const openNewAppForm = () => {
    const fresh = createBlankApp(playConsoleApps.length);
    setEditingApp(fresh);
    setFeaturesText('');
    setCustomCategoryMode(false);
  };

  const openEditAppForm = (app: PlayConsoleApp) => {
    setEditingApp(structuredClone(app));
    setFeaturesText((app.features || []).join('\n'));
    setCustomCategoryMode(
      !PRESET_APP_CATEGORIES.includes((app.category || '').trim()),
    );
  };

  const handleSaveDevProfile = async () => {
    setSavingDev(true);
    try {
      await savePlayConsoleProfile(devDraft);
      onToast('ok', `Saved ${devDraft.developerName} Play Console profile to Firebase!`);
    } catch (err: unknown) {
      onToast('err', (err as { message?: string })?.message || 'Failed to save developer profile.');
    } finally {
      setSavingDev(false);
    }
  };

  const handleUploadDevImage = async (
    e: ChangeEvent<HTMLInputElement>,
    field: 'logoUrl' | 'bannerUrl',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl =
        field === 'logoUrl'
          ? await compressImageFile(file, 360, 360, 0.85)
          : await compressImageFile(file, 1100, 560, 0.82);
      setDevDraft((prev) => ({ ...prev, [field]: dataUrl }));
      onToast(
        'ok',
        `${field === 'logoUrl' ? 'Developer logo' : 'Header banner'} ready — click "Save Studio Profile" to publish.`,
      );
    } catch {
      onToast('err', 'Could not process image file.');
    }
  };

  const handleUploadAppAsset = async (
    e: ChangeEvent<HTMLInputElement>,
    field: 'logoUrl' | 'bannerUrl',
  ) => {
    const file = e.target.files?.[0];
    if (!file || !editingApp) return;
    try {
      const dataUrl =
        field === 'logoUrl'
          ? await compressImageFile(file, 280, 280, 0.84)
          : await compressImageFile(file, 960, 480, 0.78);
      setEditingApp((prev) => (prev ? { ...prev, [field]: dataUrl } : prev));
      onToast('ok', `Uploaded ${field === 'logoUrl' ? 'App Logo' : 'Feature Banner'}!`);
    } catch {
      onToast('err', 'Failed to compress uploaded image.');
    }
  };

  const handleUploadAppScreenshots = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !editingApp) return;
    const remainingSlots = Math.max(0, 6 - editingApp.screenshots.length);
    if (remainingSlots === 0) {
      onToast('err', 'Maximum 6 screenshots per app (Spark free tier limit).');
      return;
    }
    try {
      const compressed: string[] = [];
      for (const file of files.slice(0, remainingSlots)) {
        const dataUrl = await compressImageFile(file, 480, 860, 0.72);
        compressed.push(dataUrl);
      }
      setEditingApp((prev) =>
        prev ? { ...prev, screenshots: [...prev.screenshots, ...compressed].slice(0, 6) } : prev,
      );
      onToast('ok', `Added ${compressed.length} app screenshot(s)!`);
    } catch {
      onToast('err', 'Could not process screenshot image(s).');
    }
  };

  const handleSaveApp = async () => {
    if (!editingApp) return;
    if (!editingApp.title.trim()) {
      onToast('err', 'Please enter an App Title.');
      return;
    }
    if (!editingApp.shortDescription.trim()) {
      onToast('err', 'Please enter a Short Description (shown in Play Console & Simple View).');
      return;
    }
    const cleanCategory = editingApp.category.trim();
    if (!cleanCategory || cleanCategory.toLowerCase() === 'other') {
      onToast('err', 'Please type a clear custom category name instead of "Other".');
      return;
    }

    setSavingApp(true);
    try {
      const parsedFeatures = featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20);
      const nextApp: PlayConsoleApp = {
        ...editingApp,
        category: cleanCategory,
        slug: makeSlug(editingApp.slug || editingApp.title, editingApp.id),
        features: parsedFeatures,
      };
      await savePlayConsoleApp(nextApp);
      setEditingApp(null);
      onToast(
        'ok',
        `Published "${nextApp.title}" (${nextApp.phase.toUpperCase()}) live to Play Console, 3D Phone & Simple View!`,
      );
    } catch (err: unknown) {
      onToast(
        'err',
        (err as { message?: string })?.message ||
          'Failed to save app. If you added many large screenshots, try keeping screenshots under 5 images.',
      );
    } finally {
      setSavingApp(false);
    }
  };

  const demoLabel = (demoType?: PlayAppDemoType) => {
    if (demoType === 'none') return 'Demo Off';
    if (demoType === 'web') return 'Live Web Demo';
    if (demoType === 'barista') return 'Barista Simulator';
    return 'Interactive Walkthrough';
  };

  const releasePhaseSelectOptions: GlassSelectOption[] = useMemo(
    () => [
      {
        value: 'live',
        label: 'Published',
        subtitle: 'Publicly live on Google Play Store',
        dotClass: 'bg-emerald-400 text-emerald-400',
        icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />,
      },
      {
        value: 'testing',
        label: 'Testing',
        subtitle: 'Internal / closed beta testing preview',
        dotClass: 'bg-sky-400 text-sky-400',
        icon: <FlaskConical className="h-3.5 w-3.5 text-sky-400" />,
      },
      {
        value: 'production',
        label: 'Production',
        subtitle: 'Production build ready & featured in hub',
        dotClass: 'bg-amber-400 text-amber-400',
        icon: <Rocket className="h-3.5 w-3.5 text-amber-400" />,
      },
    ],
    [],
  );

  const categorySelectOptions: GlassSelectOption[] = useMemo(
    () => [
      ...PRESET_APP_CATEGORIES.map((c) => ({
        value: c,
        label: c,
        icon: <Layers className="h-3.5 w-3.5 text-slate-400" />,
      })),
      {
        value: CUSTOM_CATEGORY_VALUE,
        label: 'Other (Custom Category)',
        subtitle: 'Type your own specific category name',
        dotClass: 'bg-rose-400 text-rose-400',
        icon: <Sparkles className="h-3.5 w-3.5 text-rose-400" />,
      },
    ],
    [],
  );

  const demoModeSelectOptions: GlassSelectOption[] = useMemo(
    () => [
      {
        value: 'interactive',
        label: 'Interactive Phone Walkthrough',
        subtitle: 'Auto-built from screenshots & key features',
        dotClass: 'bg-emerald-400 text-emerald-400',
        icon: <Smartphone className="h-3.5 w-3.5 text-emerald-400" />,
      },
      {
        value: 'web',
        label: 'Embed Live Web / Flutter-Web App',
        subtitle: 'Runs your live web URL inside the phone frame',
        dotClass: 'bg-sky-400 text-sky-400',
        icon: <Globe className="h-3.5 w-3.5 text-sky-400" />,
      },
      {
        value: 'barista',
        label: 'Built-In Barista Academy Simulator',
        subtitle: 'Custom interactive lessons, tools & AI coach',
        dotClass: 'bg-amber-400 text-amber-400',
        icon: <Sparkles className="h-3.5 w-3.5 text-amber-400" />,
      },
      {
        value: 'none',
        label: 'Off (Hide Demo Button)',
        subtitle: 'Display screenshots & store links only',
        dotClass: 'bg-slate-500 text-slate-500',
      },
    ],
    [],
  );

  const playSubTabs: DockOptionItem[] = useMemo(
    () => [
      {
        id: 'apps',
        label: 'Apps & Phases',
        icon: Smartphone,
        count: playConsoleApps.length,
        accent: 'rose',
      },
      {
        id: 'developer',
        label: 'Studio & Emails',
        icon: Globe,
        accent: 'rose',
      },
      {
        id: 'team',
        label: 'Developers',
        icon: Users,
        count: developersList.length,
        accent: 'rose',
      },
    ],
    [playConsoleApps.length, developersList.length],
  );

  return (
    <div className="space-y-6">
      {/* Clean Centered Header & Animated Sub-Option Dock */}
      <div className="space-y-4 border-b border-white/10 pb-5 text-center">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-rose-400">
            03 · Play Console
          </p>
          <h3 className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-white">
            {playConsoleProfile.developerName} Console
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Manage published apps, release phases, studio branding, contact emails, and console developers.
          </p>
        </div>

        <AnimatedOptionDock
          items={playSubTabs}
          activeId={subTab}
          size="sm"
          ariaLabel="Play Console Manager Sections"
          onSelect={(id) => {
            setEditingApp(null);
            setSubTab(id as 'apps' | 'developer' | 'team');
          }}
        />
      </div>

      {/* ═══ SUB-TAB A: STUDIO PROFILE & EMAILS ═══ */}
      {subTab === 'developer' && (
        <div className="admin-panel-enter space-y-6">
          {/* Card 1: Live Banner + Logo */}
          <div className="admin-card overflow-hidden">
            <div className="relative h-40 w-full bg-rose-700">
              {devDraft.bannerUrl && (
                <img
                  src={devDraft.bannerUrl}
                  alt="Banner preview"
                  className="h-full w-full object-cover"
                />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
              <label className="console-snappy absolute right-4 top-4 inline-flex h-9 items-center gap-2 rounded-xl bg-black/65 px-3.5 text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur-md hover:bg-black/80 cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Header Banner</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadDevImage(e, 'bannerUrl')}
                />
              </label>
            </div>
            <div className="relative -mt-10 flex flex-wrap items-end justify-between gap-4 px-6 pb-6">
              <div className="flex items-end gap-4">
                <img
                  src={devDraft.logoUrl}
                  alt="Developer logo"
                  className="h-20 w-20 rounded-2xl border-4 border-[#080d19] bg-rose-600 object-cover shadow-xl"
                />
                <div className="pb-1">
                  <p className="font-[var(--font-display)] text-base font-extrabold text-white">
                    {devDraft.developerName || 'SampadyaX'}
                  </p>
                  <label className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/20 cursor-pointer">
                    <ImagePlus className="h-3.5 w-3.5 text-rose-400" />
                    <span>Change Logo / Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadDevImage(e, 'logoUrl')}
                    />
                  </label>
                </div>
              </div>

              <button
                type="button"
                disabled={savingDev}
                onClick={handleSaveDevProfile}
                className="console-snappy inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-5 text-xs font-bold text-white shadow-md hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{savingDev ? 'Saving Profile...' : 'Save Studio Profile'}</span>
              </button>
            </div>
          </div>

          {/* Card 2: Studio Identity & Contact Emails */}
          <div className="admin-card p-6 space-y-5">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-rose-300">
              Studio Identity &amp; Contact Emails
            </h4>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="admin-label">Developer / Studio Name</label>
                <input
                  type="text"
                  value={devDraft.developerName}
                  onChange={(e) => setDevDraft((p) => ({ ...p, developerName: e.target.value }))}
                  placeholder="SampadyaX"
                  className="admin-input"
                />
              </div>
              <div>
                <label className="admin-label">Google Play Developer Store URL</label>
                <input
                  type="url"
                  value={devDraft.playStoreDevUrl}
                  onChange={(e) => setDevDraft((p) => ({ ...p, playStoreDevUrl: e.target.value }))}
                  placeholder="https://play.google.com/store/apps/dev?id=..."
                  className="admin-input"
                />
              </div>
              <div>
                <label className="admin-label">Primary Contact Email (Console &amp; Privacy)</label>
                <input
                  type="email"
                  value={devDraft.contactEmail}
                  onChange={(e) => setDevDraft((p) => ({ ...p, contactEmail: e.target.value }))}
                  placeholder="bhandarisandip882@gmail.com"
                  className="admin-input"
                />
              </div>
              <div>
                <label className="admin-label">Secondary Contact Email (Optional)</label>
                <input
                  type="email"
                  value={devDraft.secondaryEmail ?? ''}
                  onChange={(e) => setDevDraft((p) => ({ ...p, secondaryEmail: e.target.value }))}
                  placeholder="dipnas882@gmail.com"
                  className="admin-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label">Studio Website URL</label>
                <input
                  type="url"
                  value={devDraft.websiteUrl}
                  onChange={(e) => setDevDraft((p) => ({ ...p, websiteUrl: e.target.value }))}
                  className="admin-input"
                />
              </div>
            </div>
          </div>

          {/* Card 3: Studio Tagline & Mission */}
          <div className="admin-card p-6 space-y-5">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-sky-300">
              Studio Tagline &amp; Mission Bio
            </h4>
            <div>
              <label className="admin-label">Studio Tagline</label>
              <input
                type="text"
                value={devDraft.tagline}
                onChange={(e) => setDevDraft((p) => ({ ...p, tagline: e.target.value }))}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Studio Bio / Mission Statement</label>
              <textarea
                rows={3}
                value={devDraft.bio}
                onChange={(e) => setDevDraft((p) => ({ ...p, bio: e.target.value }))}
                className="admin-textarea"
              />
            </div>
          </div>
        </div>
      )}

      {/* ═══ SUB-TAB C: CONSOLE DEVELOPERS & CONTRIBUTORS (COLLAPSIBLE ACCORDION CARDS!) ═══ */}
      {subTab === 'team' && (
        <div className="admin-panel-enter space-y-5">
          <div className="admin-card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <h4 className="font-[var(--font-display)] text-sm font-bold text-white">
                Console Developers &amp; Contributors ({developersList.length})
              </h4>
              <p className="mt-1 text-xs text-slate-400">
                Click any member to edit photo, role, bio, and personal website redirect link.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={addDeveloper}
                className="console-snappy inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-4 text-xs font-bold text-white hover:bg-white/14 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-rose-400" />
                <span>Add Developer</span>
              </button>
              <button
                type="button"
                disabled={savingDev}
                onClick={handleSaveDevProfile}
                className="console-snappy inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-5 text-xs font-bold text-white shadow-md hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{savingDev ? 'Saving Team...' : 'Save Team Changes'}</span>
              </button>
            </div>
          </div>

          {developersList.length === 0 ? (
            <div className="admin-card border-dashed p-10 text-center text-xs text-slate-400">
              No console developers listed yet. Click <strong>Add Developer</strong> to add yourself or contributors.
            </div>
          ) : (
            <div className="space-y-3.5">
              {developersList.map((dev, idx) => {
                const isOpen = expandedDevId === dev.id;
                const initials = (dev.name || 'DX')
                  .split(/\s+/)
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <div key={dev.id} className="admin-card overflow-hidden">
                    {/* Summary Row */}
                    <div className="flex items-center justify-between gap-4 px-5 py-4">
                      <button
                        type="button"
                        onClick={() => setExpandedDevId(isOpen ? null : dev.id)}
                        className="flex min-w-0 flex-1 items-center gap-3.5 text-left cursor-pointer"
                      >
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-rose-600 to-amber-500 shadow-md">
                          {dev.photoUrl ? (
                            <img
                              src={dev.photoUrl}
                              alt={dev.name || 'Developer'}
                              className="h-full w-full object-cover object-top"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-[var(--font-display)] text-sm font-extrabold text-white">
                              {initials}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-bold text-white">
                              {dev.name || 'New Developer'}
                            </p>
                            {dev.isOwner && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                                <Crown className="h-2.5 w-2.5" />
                                Owner
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-400">
                            {dev.role || 'Developer'}
                            {dev.websiteUrl ? ` · ${dev.websiteUrl.replace(/^https?:\/\//, '')}` : ''}
                          </p>
                        </div>
                      </button>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveDeveloper(idx, -1)}
                          disabled={idx === 0}
                          title="Move up"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveDeveloper(idx, 1)}
                          disabled={idx === developersList.length - 1}
                          title="Move down"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDeveloper(dev.id)}
                          title="Remove developer"
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/12 text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedDevId(isOpen ? null : dev.id)}
                          aria-label={isOpen ? 'Collapse developer' : 'Expand developer'}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-white cursor-pointer"
                        >
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-rose-300' : ''
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Expanded Editor */}
                    {isOpen && (
                      <div className="admin-panel-enter border-t border-white/10 bg-slate-950/40 p-6 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/8 bg-slate-950/60 p-4">
                          <label className="console-snappy inline-flex h-9 items-center gap-2 rounded-xl bg-white/10 px-3.5 text-xs font-semibold text-white hover:bg-white/18 cursor-pointer">
                            <ImagePlus className="h-3.5 w-3.5 text-rose-400" />
                            <span>Upload Profile Photo</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleUploadContributorPhoto(e, dev.id)}
                            />
                          </label>

                          <label className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(dev.isOwner)}
                              onChange={(e) =>
                                updateDeveloper(dev.id, { isOwner: e.target.checked })
                              }
                              className="h-4 w-4 rounded accent-amber-400"
                            />
                            <span>Console Owner / Main Handler</span>
                          </label>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                          <div>
                            <label className="admin-label">Developer Name *</label>
                            <input
                              type="text"
                              value={dev.name}
                              onChange={(e) => updateDeveloper(dev.id, { name: e.target.value })}
                              placeholder="e.g., Noyal Nakarmi"
                              className="admin-input"
                            />
                          </div>
                          <div>
                            <label className="admin-label">Role / Title *</label>
                            <input
                              type="text"
                              value={dev.role}
                              onChange={(e) => updateDeveloper(dev.id, { role: e.target.value })}
                              placeholder="e.g., Contributor & Developer"
                              className="admin-input"
                            />
                          </div>
                          <div>
                            <label className="admin-label flex items-center gap-1.5">
                              <Globe className="h-3.5 w-3.5 text-rose-400" />
                              <span>Personal Website Redirect URL</span>
                            </label>
                            <input
                              type="url"
                              value={dev.websiteUrl}
                              onChange={(e) =>
                                updateDeveloper(dev.id, { websiteUrl: e.target.value })
                              }
                              placeholder="https://noyalnakarmi.com.np/"
                              className="admin-input"
                            />
                          </div>
                          <div>
                            <label className="admin-label">Photo URL (or upload above)</label>
                            <input
                              type="text"
                              value={
                                dev.photoUrl.startsWith('data:image/')
                                  ? '[Uploaded Photo Ready ✓]'
                                  : dev.photoUrl
                              }
                              onChange={(e) =>
                                updateDeveloper(dev.id, { photoUrl: e.target.value })
                              }
                              placeholder="./assets/... or https://..."
                              className="admin-input"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="admin-label">Short Info / Bio (1–2 lines)</label>
                          <textarea
                            rows={2}
                            value={dev.shortInfo}
                            onChange={(e) =>
                              updateDeveloper(dev.id, { shortInfo: e.target.value })
                            }
                            placeholder="Short description of their role & contribution to SampadyaX..."
                            className="admin-textarea"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ═══ SUB-TAB B: APPS LIST ═══ */}
      {subTab === 'apps' && !editingApp && (
        <div className="admin-panel-enter space-y-5">
          <div className="admin-card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <h4 className="font-[var(--font-display)] text-sm font-bold text-white">
                App Release Pipeline ({playConsoleApps.length})
              </h4>
              <p className="mt-1 text-xs text-slate-400">
                Switch any app between <strong>Published</strong>, <strong>Testing</strong>, and <strong>Production</strong> with one click.
              </p>
            </div>
            <button
              type="button"
              onClick={openNewAppForm}
              className="console-snappy inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-5 text-xs font-bold text-white shadow-md hover:brightness-110 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Publish New App</span>
            </button>
          </div>

          {playConsoleApps.length === 0 ? (
            <div className="admin-card border-dashed p-10 text-center">
              <Smartphone className="mx-auto h-10 w-10 text-rose-400/75" />
              <p className="mt-3 text-sm font-bold text-white">No Apps Added Yet</p>
              <p className="mx-auto mt-1.5 max-w-md text-xs text-slate-400">
                Click <strong>Publish New App</strong> to upload your first app with logo, feature banner, screenshots, interactive demo mode, and release phase.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {playConsoleApps.map((app) => (
                <div key={app.id} className="admin-card p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-md">
                        {app.logoUrl ? (
                          <img
                            src={app.logoUrl}
                            alt={app.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div
                            className="flex h-full w-full items-center justify-center text-sm font-extrabold text-white"
                            style={{ backgroundColor: app.accentColor || '#e11d48' }}
                          >
                            {app.title.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <p className="truncate text-base font-bold text-white">{app.title}</p>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-slate-400">
                          <span>{app.category}</span>
                          <span>·</span>
                          <span>v{app.version || '1.0.0'}</span>
                          <span>·</span>
                          <span>{app.screenshots.length} screen(s)</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 text-emerald-300">
                            <Play className="h-2.5 w-2.5" />
                            {demoLabel(app.demoType)}
                          </span>
                        </div>
                        {app.developedBy && (
                          <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                            <UserCheck className="h-3 w-3 text-rose-400" />
                            <span>Developed by {app.developedBy}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditAppForm(app)}
                        className="console-snappy inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3.5 text-xs font-semibold text-white hover:border-teal-400 cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit App</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deletePlayConsoleApp(app.id);
                          onToast('ok', `Deleted "${app.title}".`);
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                        title="Delete app"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-300 line-clamp-2">
                    {app.shortDescription}
                  </p>

                  {/* 1-Click Instant Phase Switcher + Simple View CV Picker */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Simple View CV:
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          const currentlyShown =
                            typeof app.showInSimpleView === 'boolean'
                              ? app.showInSimpleView
                              : (app.developedBy || '').toLowerCase().includes('sandip');
                          const nextVal = !currentlyShown;
                          await savePlayConsoleApp({ ...app, showInSimpleView: nextVal });
                          onToast(
                            'ok',
                            nextVal
                              ? `"${app.title}" is now shown in your Simple View CV!`
                              : `"${app.title}" hidden from your Simple View CV (Console Hub only).`,
                          );
                        }}
                        className={`console-snappy inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-bold cursor-pointer ${
                          (
                            typeof app.showInSimpleView === 'boolean'
                              ? app.showInSimpleView
                              : (app.developedBy || '').toLowerCase().includes('sandip')
                          )
                            ? 'bg-teal-400/20 text-teal-200 ring-1 ring-teal-400/45 hover:bg-teal-400/30'
                            : 'bg-white/6 text-slate-400 hover:bg-white/12 hover:text-white'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>
                          {(
                            typeof app.showInSimpleView === 'boolean'
                              ? app.showInSimpleView
                              : (app.developedBy || '').toLowerCase().includes('sandip')
                          )
                            ? 'Picked for My CV'
                            : 'Console Only'}
                        </span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Phase:
                      </span>
                      {PHASE_OPTIONS.map((opt) => {
                        const Icon = opt.icon;
                        const active = app.phase === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={async () => {
                              if (active) return;
                              await updatePlayConsoleAppPhase(app.id, opt.id);
                              onToast('ok', `Moved "${app.title}" to ${opt.label}!`);
                            }}
                            className={`console-snappy inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs transition-all cursor-pointer ${
                              active
                                ? opt.activeClass
                                : 'bg-white/6 text-slate-400 hover:bg-white/12 hover:text-white'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ═══ CLEAN MULTI-CARD APP PUBLISHER FORM ═══ */}
      {subTab === 'apps' && editingApp && (
        <div className="admin-panel-enter space-y-6">
          {/* Top Action Bar */}
          <div className="admin-card flex flex-wrap items-center justify-between gap-4 border-rose-500/30 p-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEditingApp(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-slate-300 hover:text-white cursor-pointer"
                title="Back to apps list"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-rose-400">
                  App Publisher
                </p>
                <h4 className="font-[var(--font-display)] text-base font-extrabold text-white">
                  {editingApp.title ? `Editing: ${editingApp.title}` : 'Publish New Play Console App'}
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setEditingApp(null)}
                className="inline-flex h-10 items-center rounded-xl border border-white/15 px-4 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingApp}
                onClick={handleSaveApp}
                className="console-snappy inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-5 text-xs font-bold text-white shadow-md hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{savingApp ? 'Publishing...' : 'Save & Publish App'}</span>
              </button>
            </div>
          </div>

          {/* Section 01: Core Identity & Developer Credit */}
          <div className="admin-card p-6 space-y-5">
            <h5 className="font-mono text-xs font-bold uppercase tracking-wider text-rose-300">
              01 · App Identity &amp; Developer Credit
            </h5>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="admin-label">App Title *</label>
                <input
                  type="text"
                  value={editingApp.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setEditingApp((p) =>
                      p
                        ? {
                            ...p,
                            title,
                            slug:
                              !p.slug || p.slug === p.id
                                ? makeSlug(title, p.id)
                                : p.slug,
                          }
                        : p,
                    );
                  }}
                  placeholder="e.g., Barista Academy / Suraksha"
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Release Phase *</label>
                <AdminGlassSelect
                  value={editingApp.phase}
                  options={releasePhaseSelectOptions}
                  accent="rose"
                  searchable={false}
                  ariaLabel="Release Phase"
                  onChange={(val) =>
                    setEditingApp((p) =>
                      p ? { ...p, phase: val as PlayAppPhase } : p,
                    )
                  }
                />
              </div>

              <div className="sm:col-span-2 space-y-2.5">
                <label className="admin-label">
                  Developed By (Shown on Console Card &amp; App Details) *
                </label>
                <input
                  type="text"
                  value={editingApp.developedBy || ''}
                  onChange={(e) =>
                    setEditingApp((p) => (p ? { ...p, developedBy: e.target.value } : p))
                  }
                  placeholder="e.g., Sandip Bhandari or Noyal Nakarmi"
                  className="admin-input"
                />
                {developersList.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Quick pick:
                    </span>
                    {developersList
                      .filter((d) => d.name.trim())
                      .map((d) => (
                        <button
                          key={`pick-${d.id}`}
                          type="button"
                          onClick={() =>
                            setEditingApp((p) => (p ? { ...p, developedBy: d.name } : p))
                          }
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                            (editingApp.developedBy || '').trim() === d.name.trim()
                              ? 'bg-rose-500 text-white'
                              : 'bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white'
                          }`}
                        >
                          {d.name}
                        </button>
                      ))}
                    {developersList.filter((d) => d.name.trim()).length >= 2 && (
                      <button
                        type="button"
                        onClick={() => {
                          const allNames = developersList
                            .map((d) => d.name.trim())
                            .filter(Boolean)
                            .join(' & ');
                          setEditingApp((p) => (p ? { ...p, developedBy: allNames } : p));
                        }}
                        className="rounded-lg bg-teal-500/15 px-2.5 py-1 text-xs font-semibold text-teal-300 hover:bg-teal-500/25 cursor-pointer"
                      >
                        All Team
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3.5 cursor-pointer hover:border-teal-400/40 transition-colors">
                  <div>
                    <p className="text-xs font-bold text-white">
                      Show in My Personal Simple View CV
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Turn ON only for apps you built/pick for your personal CV. Leave OFF for contributor apps so they appear in SampadyaX Console only.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={
                      typeof editingApp.showInSimpleView === 'boolean'
                        ? editingApp.showInSimpleView
                        : (editingApp.developedBy || '').toLowerCase().includes('sandip')
                    }
                    onChange={(e) =>
                      setEditingApp((p) =>
                        p ? { ...p, showInSimpleView: e.target.checked } : p,
                      )
                    }
                    className="h-5 w-5 shrink-0 rounded accent-teal-400 cursor-pointer"
                  />
                </label>
              </div>

              <div>
                <label className="admin-label">Category *</label>
                <AdminGlassSelect
                  value={
                    customCategoryMode ||
                    !PRESET_APP_CATEGORIES.includes(editingApp.category)
                      ? CUSTOM_CATEGORY_VALUE
                      : editingApp.category
                  }
                  options={categorySelectOptions}
                  accent="rose"
                  searchPlaceholder="Search category..."
                  ariaLabel="App Category"
                  onChange={(val) => {
                    if (val === CUSTOM_CATEGORY_VALUE) {
                      setCustomCategoryMode(true);
                      setEditingApp((p) => {
                        if (!p) return p;
                        const wasPreset =
                          PRESET_APP_CATEGORIES.includes(p.category) ||
                          p.category.trim().toLowerCase() === 'other';
                        return { ...p, category: wasPreset ? '' : p.category };
                      });
                    } else {
                      setCustomCategoryMode(false);
                      setEditingApp((p) => (p ? { ...p, category: val } : p));
                    }
                  }}
                />
                {(customCategoryMode ||
                  !PRESET_APP_CATEGORIES.includes(editingApp.category)) && (
                  <div className="admin-panel-enter mt-3">
                    <label className="admin-label text-rose-300">
                      Custom Category Name *
                    </label>
                    <input
                      type="text"
                      autoFocus
                      value={editingApp.category}
                      onChange={(e) =>
                        setEditingApp((p) =>
                          p ? { ...p, category: e.target.value } : p,
                        )
                      }
                      placeholder="e.g., Finance, Fitness, Photography, Coffee & Barista..."
                      className="admin-input border-rose-400/40 focus:border-rose-400"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="admin-label">Version</label>
                <input
                  type="text"
                  value={editingApp.version}
                  onChange={(e) =>
                    setEditingApp((p) => (p ? { ...p, version: e.target.value } : p))
                  }
                  placeholder="1.0.0"
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Package ID</label>
                <input
                  type="text"
                  value={editingApp.packageName}
                  onChange={(e) =>
                    setEditingApp((p) => (p ? { ...p, packageName: e.target.value } : p))
                  }
                  placeholder="com.sampadyax.app"
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">URL Slug</label>
                <input
                  type="text"
                  value={editingApp.slug}
                  onChange={(e) =>
                    setEditingApp((p) => (p ? { ...p, slug: e.target.value } : p))
                  }
                  placeholder="my-app-slug"
                  className="admin-input"
                />
              </div>
            </div>
          </div>

          {/* Section 02: Descriptions & Highlights */}
          <div className="admin-card p-6 space-y-5">
            <h5 className="font-mono text-xs font-bold uppercase tracking-wider text-sky-300">
              02 · Descriptions &amp; Highlights
            </h5>

            <div>
              <label className="admin-label">
                Short Description * (Shown on Play Console cards &amp; Simple View)
              </label>
              <input
                type="text"
                maxLength={280}
                value={editingApp.shortDescription}
                onChange={(e) =>
                  setEditingApp((p) => (p ? { ...p, shortDescription: e.target.value } : p))
                }
                placeholder="Short & sweet 1–2 sentence intro of what problem this app solves"
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label">
                Full / Long Description (Shown on the App Details Page)
              </label>
              <textarea
                rows={5}
                value={editingApp.longDescription}
                onChange={(e) =>
                  setEditingApp((p) => (p ? { ...p, longDescription: e.target.value } : p))
                }
                placeholder="Write the full Play Store style description explaining all capabilities, workflow, and benefits..."
                className="admin-textarea"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="admin-label">Key Features (One per line)</label>
                <textarea
                  rows={4}
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  placeholder={'100% offline-first support\nClean family-friendly UI\nFast lightweight performance'}
                  className="admin-textarea"
                />
              </div>
              <div>
                <label className="admin-label">What&apos;s New / Release Notes</label>
                <textarea
                  rows={4}
                  value={editingApp.releaseNotes}
                  onChange={(e) =>
                    setEditingApp((p) => (p ? { ...p, releaseNotes: e.target.value } : p))
                  }
                  placeholder="v1.0.0 — Initial launch with core features..."
                  className="admin-textarea"
                />
              </div>
            </div>
          </div>

          {/* Section 03: Store Visuals & Screenshots */}
          <div className="admin-card p-6 space-y-5">
            <h5 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
              03 · Store Visuals &amp; Screenshots
            </h5>

            <div className="grid gap-5 sm:grid-cols-2">
              {/* App Logo */}
              <div className="rounded-2xl border border-white/10 bg-slate-950/65 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">App Logo (Icon)</span>
                  <label className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rose-500/20 px-3 text-xs font-semibold text-rose-200 hover:bg-rose-500/30 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Logo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadAppAsset(e, 'logoUrl')}
                    />
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-slate-900">
                    {editingApp.logoUrl ? (
                      <img src={editingApp.logoUrl} alt="Logo" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                        Logo
                      </div>
                    )}
                  </div>
                  <input
                    type="text"
                    value={editingApp.logoUrl.startsWith('data:') ? '' : editingApp.logoUrl}
                    onChange={(e) =>
                      setEditingApp((p) => (p ? { ...p, logoUrl: e.target.value } : p))
                    }
                    placeholder={
                      editingApp.logoUrl.startsWith('data:')
                        ? 'Uploaded image ready ✓'
                        : 'Or paste logo URL...'
                    }
                    className="admin-input flex-1"
                  />
                </div>
              </div>

              {/* Feature Banner */}
              <div className="rounded-2xl border border-white/10 bg-slate-950/65 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">Feature Banner (1024×500)</span>
                  <label className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rose-500/20 px-3 text-xs font-semibold text-rose-200 hover:bg-rose-500/30 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Banner</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadAppAsset(e, 'bannerUrl')}
                    />
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-14 w-24 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-slate-900">
                    {editingApp.bannerUrl ? (
                      <img
                        src={editingApp.bannerUrl}
                        alt="Banner"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[11px] text-slate-500">
                        Banner
                      </div>
                    )}
                  </div>
                  <input
                    type="text"
                    value={editingApp.bannerUrl.startsWith('data:') ? '' : editingApp.bannerUrl}
                    onChange={(e) =>
                      setEditingApp((p) => (p ? { ...p, bannerUrl: e.target.value } : p))
                    }
                    placeholder={
                      editingApp.bannerUrl.startsWith('data:')
                        ? 'Uploaded banner ready ✓'
                        : 'Or paste banner URL...'
                    }
                    className="admin-input flex-1"
                  />
                </div>
              </div>
            </div>

            {/* Screenshots Uploader */}
            <div className="rounded-2xl border border-white/10 bg-slate-950/65 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-white">
                    App Screenshots ({editingApp.screenshots.length} / 6)
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Auto-compressed cleanly for Firebase Spark Free Tier and used automatically in Interactive Demo Mode.
                  </p>
                </div>
                <label className="console-snappy inline-flex h-9 items-center gap-1.5 rounded-xl bg-teal-400 px-3.5 text-xs font-extrabold text-slate-950 hover:opacity-95 cursor-pointer">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>Add Screenshots</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleUploadAppScreenshots}
                  />
                </label>
              </div>

              {editingApp.screenshots.length > 0 && (
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {editingApp.screenshots.map((src, idx) => (
                    <div
                      key={`edit-shot-${idx}`}
                      className="relative h-32 w-20 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-slate-900"
                    >
                      <img src={src} alt={`Screen ${idx + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingApp((p) =>
                            p
                              ? {
                                  ...p,
                                  screenshots: p.screenshots.filter((_, si) => si !== idx),
                                }
                              : p,
                          )
                        }
                        className="absolute right-1.5 top-1.5 rounded-full bg-black/80 p-1 text-white hover:bg-rose-600 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Section 04: Store Links & Interactive Demo Mode */}
          <div className="admin-card p-6 space-y-6">
            <h5 className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
              04 · Store Links &amp; Interactive Demo Mode
            </h5>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="admin-label flex items-center gap-1.5">
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                  <span>Google Play Store URL</span>
                </label>
                <input
                  type="url"
                  value={editingApp.playStoreUrl}
                  onChange={(e) =>
                    setEditingApp((p) => (p ? { ...p, playStoreUrl: e.target.value } : p))
                  }
                  placeholder="https://play.google.com/store/apps/details?id=..."
                  className="admin-input"
                />
              </div>
              <div>
                <label className="admin-label">App Store URL (Optional)</label>
                <input
                  type="url"
                  value={editingApp.appStoreUrl}
                  onChange={(e) =>
                    setEditingApp((p) => (p ? { ...p, appStoreUrl: e.target.value } : p))
                  }
                  placeholder="https://apps.apple.com/..."
                  className="admin-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label">Source Code / Website URL</label>
                <input
                  type="url"
                  value={editingApp.liveUrl}
                  onChange={(e) =>
                    setEditingApp((p) => (p ? { ...p, liveUrl: e.target.value } : p))
                  }
                  placeholder="https://github.com/... or https://..."
                  className="admin-input"
                />
              </div>
            </div>

            {/* Universal Interactive Demo Mode */}
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/6 p-5 space-y-4">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Interactive Demo Mode (Try Live Demo Button)
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Choose how visitors run this app inside the phone simulator — works automatically for every new app you upload.
                </p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="admin-label">Demo Mode Type</label>
                  <AdminGlassSelect
                    value={editingApp.demoType || 'interactive'}
                    options={demoModeSelectOptions}
                    accent="emerald"
                    searchable={false}
                    ariaLabel="Demo Mode Type"
                    onChange={(val) =>
                      setEditingApp((p) =>
                        p ? { ...p, demoType: val as PlayAppDemoType } : p,
                      )
                    }
                  />
                </div>
                <div>
                  <label className="admin-label">
                    Live Web / Flutter-Web Demo URL (for Web Embed mode)
                  </label>
                  <input
                    type="url"
                    value={editingApp.demoUrl || ''}
                    onChange={(e) =>
                      setEditingApp((p) => (p ? { ...p, demoUrl: e.target.value } : p))
                    }
                    placeholder="https://your-flutter-web-demo.web.app/"
                    className="admin-input"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Save Footer */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => setEditingApp(null)}
              className="inline-flex h-10 items-center rounded-xl border border-white/15 px-5 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={savingApp}
              onClick={handleSaveApp}
              className="console-snappy inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-6 text-xs font-bold text-white shadow-md hover:brightness-110 disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{savingApp ? 'Publishing...' : 'Save & Publish App'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
