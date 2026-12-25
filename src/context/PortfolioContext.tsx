import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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
  PORTFOLIO,
  type CvRecord,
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
  savePortfolio: (next: PortfolioData) => Promise<void>;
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
      savePortfolio,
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
      savePortfolio,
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
