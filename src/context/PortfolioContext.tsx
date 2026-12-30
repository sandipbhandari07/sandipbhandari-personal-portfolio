import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import {
  DEFAULT_PLAY_CONSOLE_APPS,
  DEFAULT_PLAY_CONSOLE_PROFILE,
  PORTFOLIO,
  type CvRecord,
  type PlayAppPhase,
  type PlayConsoleApp,
  type PlayConsoleProfile,
  type PortfolioData,
} from '@/data/portfolio';
import { ADMIN_EMAIL, auth, db } from '@/lib/firebase';

interface PortfolioContextValue {
  data: PortfolioData;
  loading: boolean;
  syncSource: 'default' | 'firebase';
  user: User | null;
  isAdmin: boolean;
  cvs: CvRecord[];
  cvsLoading: boolean;
  playConsoleProfile: PlayConsoleProfile;
  playConsoleApps: PlayConsoleApp[];
  savePortfolio: (next: PortfolioData) => Promise<void>;
  savePlayConsoleProfile: (next: PlayConsoleProfile) => Promise<void>;
  savePlayConsoleApp: (app: PlayConsoleApp) => Promise<void>;
  updatePlayConsoleAppPhase: (appId: string, phase: PlayAppPhase) => Promise<void>;
  deletePlayConsoleApp: (appId: string) => Promise<void>;
  refreshCvs: () => Promise<void>;
  uploadCvRecord: (cv: CvRecord, makeActive: boolean) => Promise<void>;
  setActiveCv: (cvId: string) => Promise<void>;
  deleteCvRecord: (cvId: string) => Promise<void>;
  downloadActiveCv: () => Promise<void>;
  previewActiveCv: () => Promise<void>;
  logoutAdmin: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function mergePortfolioWithDefaults(raw: Partial<PortfolioData> | undefined): PortfolioData {
  if (!raw) return PORTFOLIO;
  return {
    profile: {
      ...PORTFOLIO.profile,
      ...(raw.profile || {}),
    },
    about: {
      ...PORTFOLIO.about,
      ...(raw.about || {}),
      pillars: raw.about?.pillars?.length ? raw.about.pillars : PORTFOLIO.about.pillars,
      strengths: raw.about?.strengths?.length ? raw.about.strengths : PORTFOLIO.about.strengths,
    },
    skillGroups: raw.skillGroups?.length ? raw.skillGroups : PORTFOLIO.skillGroups,
    projects: Array.isArray(raw.projects) && raw.projects.length > 0 ? raw.projects : PORTFOLIO.projects,
    timeline: Array.isArray(raw.timeline) && raw.timeline.length > 0 ? raw.timeline : PORTFOLIO.timeline,
    liveApps: Array.isArray(raw.liveApps) ? raw.liveApps : [],
    updatedAt: raw.updatedAt,
  };
}

function dataUrlToBlobUrl(dataUrl: string): string {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:(.*?);base64/);
  const mime = mimeMatch ? mimeMatch[1] : 'application/pdf';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mime });
  return URL.createObjectURL(blob);
}

/**
 * Strip undefined values recursively before writing to Firestore (Firestore rejects undefined).
 */
function cleanForFirestore<T>(val: T): T {
  if (Array.isArray(val)) {
    return val.map((item) => cleanForFirestore(item)) as unknown as T;
  }
  if (val !== null && typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = cleanForFirestore(v);
      }
    }
    return out as T;
  }
  return val;
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioData>(PORTFOLIO);
  const [loading, setLoading] = useState(true);
  const [syncSource, setSyncSource] = useState<'default' | 'firebase'>('default');
  const [user, setUser] = useState<User | null>(null);
  const [cvs, setCvs] = useState<CvRecord[]>([]);
  const [cvsLoading, setCvsLoading] = useState(false);
  const [playConsoleProfile, setPlayConsoleProfile] = useState<PlayConsoleProfile>(
    DEFAULT_PLAY_CONSOLE_PROFILE,
  );
  const [playConsoleApps, setPlayConsoleApps] = useState<PlayConsoleApp[]>(
    DEFAULT_PLAY_CONSOLE_APPS,
  );
  const hasFirestoreAppsRef = useRef(false);
  const dismissedDefaultAppIdsRef = useRef<Set<string>>(new Set());

  const isAdmin = Boolean(
    user &&
      user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
      user.emailVerified,
  );

  // Observe Firebase Authentication state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  // Subscribe to single public Firestore document `portfolio/main` (1 read per session — Spark free tier!)
  useEffect(() => {
    const ref = doc(db, 'portfolio', 'main');
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const merged = mergePortfolioWithDefaults(snap.data() as Partial<PortfolioData>);
          setData(merged);
          setSyncSource('firebase');
        } else {
          setData(PORTFOLIO);
          setSyncSource('default');
        }
        setLoading(false);
      },
      () => {
        // Offline or Firestore still initializing — cleanly keep bundled fallback data
        setLoading(false);
      },
    );
    return () => unsub();
  }, []);

  // Subscribe to SampadyaX Google Play Console developer profile (`play_console/profile`)
  useEffect(() => {
    const ref = doc(db, 'play_console', 'profile');
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const raw = snap.data() as Partial<PlayConsoleProfile>;
          setPlayConsoleProfile({
            ...DEFAULT_PLAY_CONSOLE_PROFILE,
            ...raw,
            secondaryEmail:
              raw.secondaryEmail !== undefined
                ? raw.secondaryEmail
                : DEFAULT_PLAY_CONSOLE_PROFILE.secondaryEmail,
            developers:
              Array.isArray(raw.developers)
                ? raw.developers
                : DEFAULT_PLAY_CONSOLE_PROFILE.developers,
          });
        } else {
          setPlayConsoleProfile(DEFAULT_PLAY_CONSOLE_PROFILE);
        }
      },
      () => {
        setPlayConsoleProfile(DEFAULT_PLAY_CONSOLE_PROFILE);
      },
    );
    return () => unsub();
  }, []);

  // Subscribe to all SampadyaX Google Play Console apps (`play_console_apps`)
  useEffect(() => {
    const colRef = collection(db, 'play_console_apps');
    const unsub = onSnapshot(
      colRef,
      (snap) => {
        const list: PlayConsoleApp[] = snap.docs
          .map((d) => {
            const raw = d.data() as Partial<PlayConsoleApp>;
            return {
              id: raw.id || d.id,
              slug: raw.slug || d.id,
              title: raw.title || 'Untitled App',
              phase: (raw.phase === 'live' || raw.phase === 'testing' || raw.phase === 'production'
                ? raw.phase
                : 'testing') as PlayAppPhase,
              shortDescription: raw.shortDescription || '',
              longDescription: raw.longDescription || '',
              logoUrl: raw.logoUrl || '',
              bannerUrl: raw.bannerUrl || '',
              screenshots: Array.isArray(raw.screenshots) ? raw.screenshots : [],
              category: raw.category || 'Productivity',
              platform: raw.platform || 'Android',
              version: raw.version || '1.0.0',
              packageName: raw.packageName || '',
              developedBy: raw.developedBy || 'Sandip Bhandari',
              contentRating: raw.contentRating || 'Everyone · Family Friendly',
              priceLabel: raw.priceLabel || 'Free · Non-Commercial',
              features: Array.isArray(raw.features) ? raw.features : [],
              releaseNotes: raw.releaseNotes || '',
              playStoreUrl: raw.playStoreUrl || '',
              appStoreUrl: raw.appStoreUrl || '',
              liveUrl: raw.liveUrl || '',
              demoType:
                raw.demoType === 'none' ||
                raw.demoType === 'interactive' ||
                raw.demoType === 'web' ||
                raw.demoType === 'barista'
                  ? raw.demoType
                  : raw.slug === 'barista-academy' || d.id === 'barista-academy'
                    ? 'barista'
                    : 'interactive',
              demoUrl: raw.demoUrl || '',
              showInSimpleView:
                typeof raw.showInSimpleView === 'boolean'
                  ? raw.showInSimpleView
                  : (raw.developedBy || 'Sandip Bhandari').toLowerCase().includes('sandip'),
              privacyNote: raw.privacyNote || '',
              accentColor: raw.accentColor || '#e11d48',
              order: typeof raw.order === 'number' ? raw.order : 0,
              createdAt: raw.createdAt || new Date().toISOString(),
              updatedAt: raw.updatedAt || new Date().toISOString(),
            };
          })
          .sort((a, b) => {
            if (a.order !== b.order) return a.order - b.order;
            return (b.updatedAt || '').localeCompare(a.updatedAt || '');
          });
        const existingIds = new Set(list.map((a) => a.id));
        const unseededDefaults = DEFAULT_PLAY_CONSOLE_APPS.filter(
          (d) => !existingIds.has(d.id) && !dismissedDefaultAppIdsRef.current.has(d.id),
        );
        const merged = [...list, ...unseededDefaults].sort((a, b) => {
          if (a.order !== b.order) return a.order - b.order;
          return (b.updatedAt || '').localeCompare(a.updatedAt || '');
        });
        hasFirestoreAppsRef.current = list.length > 0;
        setPlayConsoleApps(merged);
      },
      () => {
        // Keep current apps list if temporarily offline
      },
    );
    return () => unsub();
  }, []);

  const refreshCvs = useCallback(async () => {
    if (!isAdmin) return;
    setCvsLoading(true);
    try {
      const snap = await getDocs(collection(db, 'portfolio_cvs'));
      const list: CvRecord[] = snap.docs
        .map((d) => d.data() as CvRecord)
        .sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || ''));
      setCvs(list);
    } finally {
      setCvsLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      refreshCvs();
    } else {
      setCvs([]);
    }
  }, [isAdmin, refreshCvs]);

  const savePortfolio = useCallback(async (next: PortfolioData) => {
    const payload = cleanForFirestore({
      profile: next.profile,
      about: next.about,
      skillGroups: next.skillGroups,
      projects: next.projects,
      timeline: next.timeline,
      liveApps: next.liveApps,
      updatedAt: new Date().toISOString(),
    });
    await setDoc(doc(db, 'portfolio', 'main'), payload);
    setData(mergePortfolioWithDefaults(payload));
    setSyncSource('firebase');
  }, []);

  const savePlayConsoleProfile = useCallback(async (next: PlayConsoleProfile) => {
    const payload = cleanForFirestore({
      developerName: next.developerName.trim() || DEFAULT_PLAY_CONSOLE_PROFILE.developerName,
      developerId: (next.developerId || '').trim(),
      playStoreDevUrl: (next.playStoreDevUrl || '').trim(),
      tagline: (next.tagline || '').trim(),
      bio: (next.bio || '').trim(),
      logoUrl: next.logoUrl || DEFAULT_PLAY_CONSOLE_PROFILE.logoUrl,
      bannerUrl: next.bannerUrl || DEFAULT_PLAY_CONSOLE_PROFILE.bannerUrl,
      contactEmail: next.contactEmail.trim() || DEFAULT_PLAY_CONSOLE_PROFILE.contactEmail,
      secondaryEmail: (next.secondaryEmail ?? '').trim(),
      websiteUrl: (next.websiteUrl || '').trim(),
      developers: Array.isArray(next.developers)
        ? next.developers.slice(0, 20).map((d) => ({
            id: d.id,
            name: d.name.trim(),
            role: d.role.trim(),
            shortInfo: d.shortInfo.trim(),
            photoUrl: (d.photoUrl || '').trim(),
            websiteUrl: (d.websiteUrl || '').trim(),
            isOwner: Boolean(d.isOwner),
          }))
        : DEFAULT_PLAY_CONSOLE_PROFILE.developers || [],
      updatedAt: new Date().toISOString(),
    });
    await setDoc(doc(db, 'play_console', 'profile'), payload);
    setPlayConsoleProfile(payload);
  }, []);

  const savePlayConsoleApp = useCallback(async (app: PlayConsoleApp) => {
    const nowIso = new Date().toISOString();
    const payload = cleanForFirestore({
      ...app,
      id: app.id,
      slug: (app.slug || app.id)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-|-$/g, '') || app.id,
      title: app.title.trim() || 'Untitled App',
      shortDescription: app.shortDescription.trim(),
      longDescription: app.longDescription.trim(),
      category: app.category.trim() || 'Productivity',
      createdAt: app.createdAt || nowIso,
      updatedAt: nowIso,
    });
    // If Firestore collection hasn't been seeded yet and admin adds another app,
    // also persist unsaved default apps so they stay visible in Firestore.
    if (!hasFirestoreAppsRef.current) {
      const defaultsToSeed = DEFAULT_PLAY_CONSOLE_APPS.filter(
        (d) => d.id !== payload.id && !dismissedDefaultAppIdsRef.current.has(d.id),
      );
      for (const d of defaultsToSeed) {
        await setDoc(doc(db, 'play_console_apps', d.id), cleanForFirestore(d));
      }
    }
    await setDoc(doc(db, 'play_console_apps', payload.id), payload);
    hasFirestoreAppsRef.current = true;
  }, []);

  const updatePlayConsoleAppPhase = useCallback(
    async (appId: string, phase: PlayAppPhase) => {
      const existing = playConsoleApps.find((a) => a.id === appId);
      if (!existing) return;
      await savePlayConsoleApp({ ...existing, phase });
    },
    [playConsoleApps, savePlayConsoleApp],
  );

  const deletePlayConsoleApp = useCallback(async (appId: string) => {
    dismissedDefaultAppIdsRef.current.add(appId);
    await deleteDoc(doc(db, 'play_console_apps', appId));
    setPlayConsoleApps((prev) => prev.filter((a) => a.id !== appId));
  }, []);

  const uploadCvRecord = useCallback(
    async (cv: CvRecord, makeActive: boolean) => {
      const batch = writeBatch(db);
      if (makeActive) {
        const snap = await getDocs(collection(db, 'portfolio_cvs'));
        snap.docs.forEach((d) => {
          if (d.id !== cv.id && (d.data() as CvRecord).active) {
            batch.update(d.ref, { active: false });
          }
        });
      }
      const cleanCv = cleanForFirestore({ ...cv, active: makeActive });
      batch.set(doc(db, 'portfolio_cvs', cv.id), cleanCv);
      await batch.commit();

      if (makeActive) {
        const updated: PortfolioData = {
          ...data,
          profile: {
            ...data.profile,
            activeCvId: cv.id,
            cvFilename: cv.filename,
            cvSizeLabel: cv.sizeLabel,
            cvUrl: cv.externalUrl || data.profile.cvUrl,
          },
        };
        await savePortfolio(updated);
      }
      await refreshCvs();
    },
    [data, refreshCvs, savePortfolio],
  );

  const setActiveCv = useCallback(
    async (cvId: string) => {
      const snap = await getDocs(collection(db, 'portfolio_cvs'));
      const batch = writeBatch(db);
      let chosen: CvRecord | null = null;
      snap.docs.forEach((d) => {
        const rec = d.data() as CvRecord;
        const isTarget = d.id === cvId;
        if (isTarget) chosen = rec;
        if (rec.active !== isTarget) {
          batch.update(d.ref, { active: isTarget });
        }
      });
      await batch.commit();

      if (chosen) {
        const picked = chosen as CvRecord;
        await savePortfolio({
          ...data,
          profile: {
            ...data.profile,
            activeCvId: picked.id,
            cvFilename: picked.filename,
            cvSizeLabel: picked.sizeLabel,
            cvUrl: picked.externalUrl || PORTFOLIO.profile.cvUrl,
          },
        });
      }
      await refreshCvs();
    },
    [data, refreshCvs, savePortfolio],
  );

  const deleteCvRecord = useCallback(
    async (cvId: string) => {
      const target = cvs.find((c) => c.id === cvId);
      await deleteDoc(doc(db, 'portfolio_cvs', cvId));
      if (target?.active || data.profile.activeCvId === cvId) {
        await savePortfolio({
          ...data,
          profile: {
            ...data.profile,
            activeCvId: '',
            cvUrl: PORTFOLIO.profile.cvUrl,
            cvFilename: PORTFOLIO.profile.cvFilename,
            cvSizeLabel: PORTFOLIO.profile.cvSizeLabel,
          },
        });
      }
      await refreshCvs();
    },
    [cvs, data, refreshCvs, savePortfolio],
  );

  const resolveActiveCvSource = useCallback(async (): Promise<{
    url: string;
    filename: string;
    isBlob: boolean;
  }> => {
    const activeId = data.profile.activeCvId;
    if (activeId) {
      try {
        const snap = await getDoc(doc(db, 'portfolio_cvs', activeId));
        if (snap.exists()) {
          const rec = snap.data() as CvRecord;
          if (rec.dataUrl) {
            return {
              url: dataUrlToBlobUrl(rec.dataUrl),
              filename: rec.filename || data.profile.cvFilename,
              isBlob: true,
            };
          }
          if (rec.externalUrl) {
            return {
              url: rec.externalUrl,
              filename: rec.filename || data.profile.cvFilename,
              isBlob: false,
            };
          }
        }
      } catch {
        // Fall through to default bundled PDF
      }
    }
    return {
      url: data.profile.cvUrl || PORTFOLIO.profile.cvUrl,
      filename: data.profile.cvFilename || PORTFOLIO.profile.cvFilename,
      isBlob: false,
    };
  }, [data.profile]);

  const downloadActiveCv = useCallback(async () => {
    const src = await resolveActiveCvSource();
    const link = document.createElement('a');
    link.href = src.url;
    link.download = src.filename;
    if (!src.isBlob && src.url.startsWith('http')) {
      link.target = '_blank';
      link.rel = 'noreferrer';
    }
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (src.isBlob) {
      setTimeout(() => URL.revokeObjectURL(src.url), 10000);
    }
  }, [resolveActiveCvSource]);

  const previewActiveCv = useCallback(async () => {
    const src = await resolveActiveCvSource();
    window.open(src.url, '_blank', 'noopener,noreferrer');
    if (src.isBlob) {
      setTimeout(() => URL.revokeObjectURL(src.url), 60000);
    }
  }, [resolveActiveCvSource]);

  const logoutAdmin = useCallback(async () => {
    await signOut(auth);
  }, []);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      data,
      loading,
      syncSource,
      user,
      isAdmin,
      cvs,
      cvsLoading,
      playConsoleProfile,
      playConsoleApps,
      savePortfolio,
      savePlayConsoleProfile,
      savePlayConsoleApp,
      updatePlayConsoleAppPhase,
      deletePlayConsoleApp,
      refreshCvs,
      uploadCvRecord,
      setActiveCv,
      deleteCvRecord,
      downloadActiveCv,
      previewActiveCv,
      logoutAdmin,
    }),
    [
      data,
      loading,
      syncSource,
      user,
      isAdmin,
      cvs,
      cvsLoading,
      playConsoleProfile,
      playConsoleApps,
      savePortfolio,
      savePlayConsoleProfile,
      savePlayConsoleApp,
      updatePlayConsoleAppPhase,
      deletePlayConsoleApp,
      refreshCvs,
      uploadCvRecord,
      setActiveCv,
      deleteCvRecord,
      downloadActiveCv,
      previewActiveCv,
      logoutAdmin,
    ],
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
