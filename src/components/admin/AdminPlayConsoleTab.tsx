import { useEffect, useState, type ChangeEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Crown,
  Edit3,
  ExternalLink,
  FlaskConical,
  Globe,
  ImagePlus,
  Plus,
  Rocket,
  Save,
  Smartphone,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import type {
  ConsoleDeveloper,
  PlayAppPhase,
  PlayConsoleApp,
  PlayConsoleProfile,
} from '@/data/portfolio';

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
    label: 'Released',
    activeClass: 'bg-emerald-500 text-slate-950 font-bold',
    icon: CheckCircle2,
  },
  {
    id: 'production',
    label: 'Production Phase',
    activeClass: 'bg-amber-400 text-slate-950 font-bold',
    icon: Rocket,
  },
  {
    id: 'testing',
    label: 'Testing Phase',
    activeClass: 'bg-sky-400 text-slate-950 font-bold',
    icon: FlaskConical,
  },
];

const APP_CATEGORIES = [
  'Productivity',
  'Tools',
  'Education',
  'Health & Safety',
  'Lifestyle',
  'Communication',
  'Food & Drink',
  'Travel & Local',
  'Utilities',
  'Other',
];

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

  // App create/edit modal state
  const [editingApp, setEditingApp] = useState<PlayConsoleApp | null>(null);
  const [featuresText, setFeaturesText] = useState('');
  const [savingApp, setSavingApp] = useState(false);

  useEffect(() => {
    setDevDraft(structuredClone(playConsoleProfile));
  }, [playConsoleProfile]);

  const openNewAppForm = () => {
    const fresh = createBlankApp(playConsoleApps.length);
    setEditingApp(fresh);
    setFeaturesText('');
  };

  const openEditAppForm = (app: PlayConsoleApp) => {
    setEditingApp(structuredClone(app));
    setFeaturesText((app.features || []).join('\n'));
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
        `${field === 'logoUrl' ? 'Developer logo' : 'Header banner'} ready — click "Save Developer Profile" to publish.`,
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
        // Keep screenshots compact (~35-55KB each) so multiple screens fit cleanly inside 1 MiB Firestore doc!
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

    setSavingApp(true);
    try {
      const parsedFeatures = featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20);
      const nextApp: PlayConsoleApp = {
        ...editingApp,
        slug: makeSlug(editingApp.slug || editingApp.title, editingApp.id),
        features: parsedFeatures,
      };
      await savePlayConsoleApp(nextApp);
      setEditingApp(null);
      onToast('ok', `Published "${nextApp.title}" (${nextApp.phase.toUpperCase()}) live to Play Console, 3D Phone & Simple View!`);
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

  return (
    <div className="space-y-5">
      {/* Top Sub-Navigation: Apps Manager vs Developer Profile */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <h3 className="font-[var(--font-display)] text-lg font-bold text-white">
            Google Play Console · {playConsoleProfile.developerName}
          </h3>
          <p className="text-xs text-slate-400">
            Manage your Play Console developer branding &amp; publish multiple apps across <strong>Released</strong>, <strong>Production</strong>, and <strong>Testing</strong> phases.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/70 p-1">
          <button
            type="button"
            onClick={() => {
              setEditingApp(null);
              setSubTab('apps');
            }}
            className={`console-snappy rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              subTab === 'apps'
                ? 'bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-md shadow-rose-500/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Apps &amp; Phases ({playConsoleApps.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingApp(null);
              setSubTab('developer');
            }}
            className={`console-snappy rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              subTab === 'developer'
                ? 'bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-md shadow-rose-500/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Studio &amp; Emails
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingApp(null);
              setSubTab('team');
            }}
            className={`console-snappy inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              subTab === 'team'
                ? 'bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-md shadow-rose-500/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Developers ({developersList.length})</span>
          </button>
        </div>
      </div>

      {/* ═══ SUB-TAB A: STUDIO PROFILE & EMAILS (Name, Logo/Photo, Banner, Primary + Secondary Emails) ═══ */}
      {subTab === 'developer' && (
        <div className="admin-panel-enter space-y-5">
          {/* Live Preview Banner + Logo */}
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60">
            <div className="relative h-36 w-full bg-rose-700">
              {devDraft.bannerUrl && (
                <img
                  src={devDraft.bannerUrl}
                  alt="Banner preview"
                  className="h-full w-full object-cover"
                />
              )}
              <label className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-xl bg-black/65 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/80 cursor-pointer">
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
            <div className="flex flex-wrap items-end justify-between gap-4 px-5 pb-5 -mt-10 relative">
              <div className="flex items-end gap-3">
                <img
                  src={devDraft.logoUrl}
                  alt="Developer logo"
                  className="h-20 w-20 rounded-2xl border-4 border-slate-950 bg-rose-600 object-cover shadow-lg"
                />
                <div className="pb-1">
                  <p className="font-[var(--font-display)] text-base font-bold text-white">
                    {devDraft.developerName || 'SampadyaX'}
                  </p>
                  <label className="mt-1 inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/20 cursor-pointer">
                    <ImagePlus className="h-3 w-3" />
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
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{savingDev ? 'Saving Profile...' : 'Save Developer Profile'}</span>
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Developer Name</label>
              <input
                type="text"
                value={devDraft.developerName}
                onChange={(e) => setDevDraft((p) => ({ ...p, developerName: e.target.value }))}
                placeholder="SampadyaX"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-rose-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Google Play Developer Store URL
              </label>
              <input
                type="url"
                value={devDraft.playStoreDevUrl}
                onChange={(e) => setDevDraft((p) => ({ ...p, playStoreDevUrl: e.target.value }))}
                placeholder="https://play.google.com/store/apps/dev?id=..."
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-rose-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Primary Contact Email (Console &amp; Privacy Policy)
              </label>
              <input
                type="email"
                value={devDraft.contactEmail}
                onChange={(e) => setDevDraft((p) => ({ ...p, contactEmail: e.target.value }))}
                placeholder="bhandarisandip882@gmail.com"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-rose-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Secondary Contact Email (Optional)
              </label>
              <input
                type="email"
                value={devDraft.secondaryEmail ?? ''}
                onChange={(e) => setDevDraft((p) => ({ ...p, secondaryEmail: e.target.value }))}
                placeholder="dipnas882@gmail.com"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-rose-400"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] text-slate-400">Studio Website URL</label>
              <input
                type="url"
                value={devDraft.websiteUrl}
                onChange={(e) => setDevDraft((p) => ({ ...p, websiteUrl: e.target.value }))}
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-rose-400"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-slate-400">Studio Tagline</label>
            <input
              type="text"
              value={devDraft.tagline}
              onChange={(e) => setDevDraft((p) => ({ ...p, tagline: e.target.value }))}
              className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-rose-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-slate-400">Studio Bio / Mission</label>
            <textarea
              rows={3}
              value={devDraft.bio}
              onChange={(e) => setDevDraft((p) => ({ ...p, bio: e.target.value }))}
              className="w-full rounded-xl border border-white/10 bg-slate-950/70 p-3 text-xs text-white outline-none focus:border-rose-400"
            />
          </div>
        </div>
      )}

      {/* ═══ SUB-TAB C: CONSOLE DEVELOPERS & CONTRIBUTORS (Photo, Role, Short Info & Website Redirect!) ═══ */}
      {subTab === 'team' && (
        <div className="admin-panel-enter space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/55 p-4">
            <div>
              <h4 className="font-[var(--font-display)] text-sm font-bold text-white">
                Console Developers &amp; Contributors
              </h4>
              <p className="text-[11px] text-slate-400">
                Manage the owner &amp; contributors shown on your SampadyaX Console page. Clicking any profile redirects to their personal website.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={addDeveloper}
                className="console-snappy inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/15 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-rose-400" />
                <span>Add Developer</span>
              </button>
              <button
                type="button"
                disabled={savingDev}
                onClick={handleSaveDevProfile}
                className="console-snappy inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{savingDev ? 'Saving Team...' : 'Save Team Changes'}</span>
              </button>
            </div>
          </div>

          {developersList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-xs text-slate-400">
              No console developers listed yet. Click &quot;Add Developer&quot; to add yourself or contributors.
            </div>
          ) : (
            <div className="space-y-4">
              {developersList.map((dev, idx) => {
                const initials = (dev.name || 'DX')
                  .split(/\s+/)
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <div
                    key={dev.id}
                    className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-rose-600 to-amber-500 shadow-md">
                          {dev.photoUrl ? (
                            <img
                              src={dev.photoUrl}
                              alt={dev.name || 'Developer'}
                              className="h-full w-full object-cover object-top"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-[var(--font-display)] text-base font-extrabold text-white">
                              {initials}
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-[var(--font-display)] text-sm font-bold text-white">
                              {dev.name || 'New Developer'}
                            </p>
                            {dev.isOwner && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                                <Crown className="h-2.5 w-2.5" />
                                Owner
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/20 cursor-pointer">
                              <ImagePlus className="h-3 w-3 text-rose-400" />
                              <span>Upload Photo</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleUploadContributorPhoto(e, dev.id)}
                              />
                            </label>
                            <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(dev.isOwner)}
                                onChange={(e) =>
                                  updateDeveloper(dev.id, { isOwner: e.target.checked })
                                }
                                className="accent-amber-400"
                              />
                              <span>Console Owner / Handler</span>
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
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
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-400">
                          Developer Name *
                        </label>
                        <input
                          type="text"
                          value={dev.name}
                          onChange={(e) => updateDeveloper(dev.id, { name: e.target.value })}
                          placeholder="e.g., Noyal Nakarmi"
                          className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs font-semibold text-white outline-none focus:border-rose-400"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-400">
                          Role / Title *
                        </label>
                        <input
                          type="text"
                          value={dev.role}
                          onChange={(e) => updateDeveloper(dev.id, { role: e.target.value })}
                          placeholder="e.g., Core Contributor & Developer"
                          className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white outline-none focus:border-rose-400"
                        />
                      </div>
                      <div>
                        <label className="mb-1 flex items-center gap-1 text-[11px] text-slate-400">
                          <Globe className="h-3 w-3 text-rose-400" />
                          <span>Personal Website Redirect URL</span>
                        </label>
                        <input
                          type="url"
                          value={dev.websiteUrl}
                          onChange={(e) => updateDeveloper(dev.id, { websiteUrl: e.target.value })}
                          placeholder="https://noyalnakarmi.com.np/"
                          className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white outline-none focus:border-rose-400"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-400">
                          Photo URL (or upload above)
                        </label>
                        <input
                          type="text"
                          value={
                            dev.photoUrl.startsWith('data:image/')
                              ? '[Uploaded Photo]'
                              : dev.photoUrl
                          }
                          onChange={(e) => updateDeveloper(dev.id, { photoUrl: e.target.value })}
                          placeholder="./assets/... or https://..."
                          className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white outline-none focus:border-rose-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] text-slate-400">
                        Short Info / Bio (1–2 lines)
                      </label>
                      <textarea
                        rows={2}
                        value={dev.shortInfo}
                        onChange={(e) => updateDeveloper(dev.id, { shortInfo: e.target.value })}
                        placeholder="Short description of their role & contribution to SampadyaX..."
                        className="w-full rounded-xl border border-white/10 bg-slate-900 p-2.5 text-xs text-white outline-none focus:border-rose-400"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ═══ SUB-TAB B: PLAY CONSOLE APPS LIST + FULL APP PUBLISHER FORM ═══ */}
      {subTab === 'apps' && !editingApp && (
        <div className="admin-panel-enter space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Toggle any app between <strong>Released</strong>, <strong>Production Phase</strong>, and <strong>Testing Phase</strong> with one click.
            </p>
            <button
              type="button"
              onClick={openNewAppForm}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:brightness-110 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Publish New App</span>
            </button>
          </div>

          {playConsoleApps.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-slate-950/40 p-8 text-center">
              <Smartphone className="mx-auto h-9 w-9 text-rose-400/75" />
              <p className="mt-2.5 text-sm font-bold text-white">No Apps Added Yet</p>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
                Click <strong>Publish New App</strong> to upload your first app with logo, feature banner, screenshots, short &amp; long description, and release phase.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {playConsoleApps.map((app) => (
                <div
                  key={app.id}
                  className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-slate-900">
                        {app.logoUrl ? (
                          <img
                            src={app.logoUrl}
                            alt={app.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div
                            className="flex h-full w-full items-center justify-center text-sm font-bold text-white"
                            style={{ backgroundColor: app.accentColor || '#e11d48' }}
                          >
                            {app.title.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-white">{app.title}</p>
                        <p className="truncate font-mono text-[11px] text-slate-400">
                          {app.category} · v{app.version || '1.0.0'} · {app.screenshots.length} screen(s)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditAppForm(app)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:border-teal-400 cursor-pointer"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deletePlayConsoleApp(app.id);
                          onToast('ok', `Deleted "${app.title}".`);
                        }}
                        className="rounded-lg bg-rose-500/15 p-1.5 text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                        title="Delete app"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2">{app.shortDescription}</p>

                  {/* 1-Click Instant Phase Switcher */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Release Phase:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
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
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] transition-all cursor-pointer ${
                              active
                                ? opt.activeClass
                                : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <Icon className="h-3 w-3" />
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

      {/* ═══ PLAY-CONSOLE-STYLE FULL APP EDITOR / PUBLISHER FORM ═══ */}
      {subTab === 'apps' && editingApp && (
        <div className="space-y-5 rounded-2xl border border-rose-500/30 bg-slate-950/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <h4 className="font-[var(--font-display)] text-base font-bold text-white">
              {editingApp.title ? `Editing: ${editingApp.title}` : 'Publish New Play Console App'}
            </h4>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingApp(null)}
                className="rounded-xl border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingApp}
                onClick={handleSaveApp}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-4 py-1.5 text-xs font-bold text-white shadow-md hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{savingApp ? 'Publishing...' : 'Save & Publish App'}</span>
              </button>
            </div>
          </div>

          {/* 1. Core Identity & Phase */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] text-slate-400">App Title *</label>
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
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white outline-none focus:border-rose-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Release Phase *</label>
              <select
                value={editingApp.phase}
                onChange={(e) =>
                  setEditingApp((p) =>
                    p ? { ...p, phase: e.target.value as PlayAppPhase } : p,
                  )
                }
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white outline-none focus:border-rose-400"
              >
                <option value="live">Released</option>
                <option value="production">Production Phase</option>
                <option value="testing">Testing Phase</option>
              </select>
            </div>
          </div>

          {/* App Developer Attribution (1-click team selector + custom input!) */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3.5 space-y-2">
            <label className="block text-[11px] font-semibold text-slate-300">
              Developed By (App Developer Name(s) shown on Console &amp; App Details) *
            </label>
            <input
              type="text"
              value={editingApp.developedBy || ''}
              onChange={(e) =>
                setEditingApp((p) => (p ? { ...p, developedBy: e.target.value } : p))
              }
              placeholder="e.g., Sandip Bhandari or Noyal Nakarmi"
              className="h-9 w-full rounded-xl border border-white/10 bg-slate-950 px-3 text-xs text-white outline-none focus:border-rose-400"
            />
            {developersList.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="font-mono text-[10px] text-slate-400">Quick select:</span>
                {developersList
                  .filter((d) => d.name.trim())
                  .map((d) => (
                    <button
                      key={`pick-${d.id}`}
                      type="button"
                      onClick={() =>
                        setEditingApp((p) => (p ? { ...p, developedBy: d.name } : p))
                      }
                      className={`rounded-lg px-2 py-1 text-[10px] font-semibold cursor-pointer transition-colors ${
                        (editingApp.developedBy || '').trim() === d.name.trim()
                          ? 'bg-rose-500 text-white'
                          : 'bg-white/10 text-slate-300 hover:bg-white/15 hover:text-white'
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
                    className="rounded-lg bg-white/10 px-2 py-1 text-[10px] font-semibold text-teal-300 hover:bg-teal-500/20 cursor-pointer"
                  >
                    All Team
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Category</label>
              <select
                value={editingApp.category}
                onChange={(e) =>
                  setEditingApp((p) => (p ? { ...p, category: e.target.value } : p))
                }
                className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
              >
                {APP_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Version</label>
              <input
                type="text"
                value={editingApp.version}
                onChange={(e) =>
                  setEditingApp((p) => (p ? { ...p, version: e.target.value } : p))
                }
                placeholder="1.0.0"
                className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Package ID</label>
              <input
                type="text"
                value={editingApp.packageName}
                onChange={(e) =>
                  setEditingApp((p) => (p ? { ...p, packageName: e.target.value } : p))
                }
                placeholder="com.sampadyax.app"
                className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">URL Slug</label>
              <input
                type="text"
                value={editingApp.slug}
                onChange={(e) =>
                  setEditingApp((p) => (p ? { ...p, slug: e.target.value } : p))
                }
                placeholder="my-app-slug"
                className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
              />
            </div>
          </div>

          {/* 2. Graphics Upload: App Logo + Feature Banner Graphic */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-slate-900/70 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">App Logo (Icon)</span>
                <label className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/30 cursor-pointer">
                  <Upload className="h-3 w-3" />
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
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-slate-950">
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
                  className="h-9 flex-1 rounded-xl border border-white/10 bg-slate-950 px-3 text-xs text-white"
                />
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-900/70 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Feature Banner (1024×500)</span>
                <label className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/30 cursor-pointer">
                  <Upload className="h-3 w-3" />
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
                <div className="h-14 w-24 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-slate-950">
                  {editingApp.bannerUrl ? (
                    <img
                      src={editingApp.bannerUrl}
                      alt="Banner"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-500">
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
                  className="h-9 flex-1 rounded-xl border border-white/10 bg-slate-950 px-3 text-xs text-white"
                />
              </div>
            </div>
          </div>

          {/* 3. Descriptions (Short & Sweet + Full Long Description) */}
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Short Description * (shown on Play Console cards &amp; Simple View)
              </label>
              <input
                type="text"
                maxLength={280}
                value={editingApp.shortDescription}
                onChange={(e) =>
                  setEditingApp((p) => (p ? { ...p, shortDescription: e.target.value } : p))
                }
                placeholder="Short & sweet 1–2 sentence intro of what problem this app solves"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white outline-none focus:border-rose-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Full / Long Description (shown on the dedicated App Details Page)
              </label>
              <textarea
                rows={5}
                value={editingApp.longDescription}
                onChange={(e) =>
                  setEditingApp((p) => (p ? { ...p, longDescription: e.target.value } : p))
                }
                placeholder="Write the full Play Store style description explaining all capabilities, workflow, and benefits..."
                className="w-full rounded-xl border border-white/10 bg-slate-900 p-3 text-xs text-white outline-none focus:border-rose-400"
              />
            </div>
          </div>

          {/* 4. App Screenshots Uploader (up to 6 screens) */}
          <div className="rounded-xl border border-white/10 bg-slate-900/70 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-white">
                  App Screenshots ({editingApp.screenshots.length} / 6)
                </p>
                <p className="text-[10px] text-slate-400">
                  Auto-compressed cleanly for Firebase Spark Free Tier
                </p>
              </div>
              <label className="inline-flex items-center gap-1.5 rounded-lg bg-teal-400 px-3 py-1.5 text-[11px] font-bold text-slate-950 hover:opacity-95 cursor-pointer">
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
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {editingApp.screenshots.map((src, idx) => (
                  <div
                    key={`edit-shot-${idx}`}
                    className="relative h-28 w-16 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-slate-950"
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
                      className="absolute right-1 top-1 rounded-full bg-black/75 p-0.5 text-white hover:bg-rose-600 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 5. Key Features, Release Notes, Links & Privacy Note */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Key Features (one per line)
              </label>
              <textarea
                rows={3}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                placeholder={'100% offline-first support\nClean family-friendly UI\nFast lightweight performance'}
                className="w-full rounded-xl border border-white/10 bg-slate-900 p-2.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                What&apos;s New / Release Notes
              </label>
              <textarea
                rows={3}
                value={editingApp.releaseNotes}
                onChange={(e) =>
                  setEditingApp((p) => (p ? { ...p, releaseNotes: e.target.value } : p))
                }
                placeholder="v1.0.0 — Initial launch with core features..."
                className="w-full rounded-xl border border-white/10 bg-slate-900 p-2.5 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 flex items-center gap-1 text-[11px] text-slate-400">
                <ExternalLink className="h-3 w-3" />
                <span>Google Play Store URL</span>
              </label>
              <input
                type="url"
                value={editingApp.playStoreUrl}
                onChange={(e) =>
                  setEditingApp((p) => (p ? { ...p, playStoreUrl: e.target.value } : p))
                }
                placeholder="https://play.google.com/store/apps/details?id=..."
                className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">App Store URL (optional)</label>
              <input
                type="url"
                value={editingApp.appStoreUrl}
                onChange={(e) =>
                  setEditingApp((p) => (p ? { ...p, appStoreUrl: e.target.value } : p))
                }
                placeholder="https://apps.apple.com/..."
                className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Web / Live Demo URL</label>
              <input
                type="url"
                value={editingApp.liveUrl}
                onChange={(e) =>
                  setEditingApp((p) => (p ? { ...p, liveUrl: e.target.value } : p))
                }
                placeholder="https://..."
                className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
