import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { CINEMA_REELS, type ThemeMode } from '@/config/scene';
import {
  type PlayConsoleApp,
  type PlayConsoleProfile,
  type PortfolioData,
  type TheaterZoneId,
} from '@/data/portfolio';
import {
  SKILL_LOGO_META,
  createAdminVaultScreenTexture,
  createBookSpineTexture,
  createCodeScreenTexture,
  createContactLetterTexture,
  createJournalPageTexture,
  createLibraryBookPageTexture,
  createLibraryItemCardTexture,
  createMobileAppTexture,
  createProjectCardTexture,
  createResumeTexture,
  createRugTexture,
  createShelfLabelTexture,
  createShelfSignTexture,
  createSkillLogoTexture,
  createSkillMatrixTexture,
  createTopCertificateTexture,
  createWoodFloorTexture,
  type LibraryItemId,
  type SkillLogoId,
} from './dioramaTextures';
import { PersonalBelongings } from './PersonalBelongings';
import { ChairCat, SofaDog } from './RoomPets';
import { AthleteShelfShowcase } from './AthleteShelfShowcase';
import { GamingCpuTower } from './GamingCpuTower';
import { configureAsyncTexture, isMobilePhone } from '@/utils/mobilePerf';

interface TheaterArchitectureProps {
  portfolio: PortfolioData;
  playConsoleProfile: PlayConsoleProfile;
  playConsoleApps: PlayConsoleApp[];
  activeZone: TheaterZoneId;
  focusedZone: TheaterZoneId | null;
  activeProjectIndex: number;
  aboutSpread: number;
  aboutFlipNonce: number;
  aboutFlipDir: 1 | -1;
  selectedLibraryItem: LibraryItemId | null;
  skillGroupIndex: number;
  selectedSkillLogo: SkillLogoId | null;
  liveAppsPhoneOpen: boolean;
  theme: ThemeMode;
  hoveredZone?: TheaterZoneId | null;
  onHoverZone?: (zone: TheaterZoneId | null) => void;
  onSelectObject?: (zone: TheaterZoneId) => void;
  onSelectProjectIndex?: (index: number) => void;
  onFlipAboutPage?: (dir: 1 | -1) => void;
  onSelectLibraryItem?: (item: LibraryItemId | null) => void;
  onSelectSkillLogo?: (logo: SkillLogoId) => void;
  onToggleLiveAppsPhone: (open: boolean) => void;
  onOpenPlayConsole: () => void;
  onDownloadCv: () => void;
  onOpenAdmin: () => void;
  onNotifyHobby?: (msg: string) => void;
}

const FLOOR_Y = 0.26;
const FOLDER_COLORS = ['#f5a623', '#2dd4bf', '#38bdf8', '#a78bfa', '#fb7185', '#10b981', '#f97316'];
const WORK_BOOK_COLORS = ['#7c3aed', '#2563eb', '#0d9488', '#d97706', '#e11d48', '#4f46e5', '#059669'];
const EDU_BOOK_COLORS = ['#0284c7', '#0f766e', '#6d28d9', '#b45309'];
const SKILL_LOGOS: SkillLogoId[] = ['flutter', 'dart', 'java', 'django', 'laravel', 'firebase'];

interface WorkBookDef {
  id: LibraryItemId;
  title: string;
  sub: string;
  color: string;
  z: number;
  h: number;
  thickness: number;
}

interface HonourShelfItemDef {
  id: LibraryItemId;
  kind: 'trophy' | 'medal' | 'scroll';
  z: number;
  xOffset: number;
  scale: number;
  ribbonColor: string;
}

const PROJECTS_PER_DRAWER = 6;
const DRAWER_Y_LEVELS = [1.12, 0.79, 0.46] as const;
const HONOUR_RIBBON_COLORS = ['#dc2626', '#2563eb', '#059669', '#d97706', '#7c3aed', '#e11d48'];

export function TheaterArchitecture({
  portfolio,
  playConsoleProfile,
  playConsoleApps,
  activeZone,
  focusedZone,
  activeProjectIndex,
  aboutSpread,
  aboutFlipNonce,
  aboutFlipDir,
  selectedLibraryItem,
  skillGroupIndex,
  selectedSkillLogo,
  liveAppsPhoneOpen,
  theme,
  hoveredZone = null,
  onHoverZone,
  onSelectObject,
  onSelectProjectIndex,
  onFlipAboutPage,
  onSelectLibraryItem,
  onSelectSkillLogo,
  onToggleLiveAppsPhone,
  onOpenPlayConsole,
  onDownloadCv,
  onOpenAdmin,
  onNotifyHobby,
}: TheaterArchitectureProps) {
  const isLight = theme === 'light';
  const isMobile = useMemo(() => isMobilePhone(), []);
  const reel = CINEMA_REELS.find((r) => r.id === activeZone) || CINEMA_REELS[0];
  const accent = isLight ? reel.accentLight : reel.accentDark;

  const [emailCopied, setEmailCopied] = useState(false);
  // On mobile phones, lazily allocate large hidden popup textures ONLY when their zone is opened!
  const [openedZones, setOpenedZones] = useState<Record<string, boolean>>({});
  useEffect(() => {
    if (!focusedZone) return;
    setOpenedZones((prev) => (prev[focusedZone] ? prev : { ...prev, [focusedZone]: true }));
  }, [focusedZone]);

  // Dynamically build Work Books, Education & Honours/Certificates from live Firestore portfolio.timeline!
  // Medium-compact auto-scaling ensures future Admin Panel additions fit cleanly on every shelf!
  const workBooks = useMemo<WorkBookDef[]>(() => {
    const entries = portfolio.timeline.filter(
      (t) => t.kind === 'Work' || t.kind === 'Internship',
    );
    const list = entries.slice(0, 16);
    const count = Math.max(1, list.length);
    const usableSpan = 1.66;
    const step = count > 1 ? Math.min(0.27, usableSpan / count) : 0;
    const startZ = -1.94 - ((count - 1) * step) / 2;
    const thickness = Math.min(0.195, Math.max(0.085, step * 0.76));
    const baseH = Math.min(0.41, Math.max(0.32, 0.41 - Math.max(0, count - 6) * 0.01));
    return list.map((e, idx) => ({
      id: e.id,
      title: e.organization.split(' ').slice(0, 2).join(' ').slice(0, 14),
      sub: (e.kind === 'Internship' ? 'INTERNSHIP' : e.title.split(' ').slice(0, 2).join(' '))
        .toUpperCase()
        .slice(0, 14),
      color: WORK_BOOK_COLORS[idx % WORK_BOOK_COLORS.length],
      z: startZ + idx * step,
      h: baseH - (idx % 3) * 0.014,
      thickness,
    }));
  }, [portfolio.timeline]);

  const eduEntries = useMemo(
    () => portfolio.timeline.filter((t) => t.kind === 'Education'),
    [portfolio.timeline],
  );
  const topEduEntry = eduEntries[0];
  const stackedEduEntries = useMemo(() => eduEntries.slice(1, 9), [eduEntries]);

  // Dynamically map ALL Achievements & Certifications onto Shelf 3 as auto-scaled trophies, medals & scrolls!
  const honourShelfItems = useMemo<HonourShelfItemDef[]>(() => {
    const entries = portfolio.timeline
      .filter((t) => t.kind === 'Achievement' || t.kind === 'Certification')
      .slice(0, 14);
    const count = entries.length;
    if (count === 0) return [];
    const usableSpan = 1.42;
    const step = count > 1 ? Math.min(0.24, usableSpan / (count - 1)) : 0;
    const startZ = -2.02 - ((count - 1) * step) / 2;
    const scale = Math.min(0.84, Math.max(0.52, 0.96 - Math.max(0, count - 4) * 0.045));
    return entries.map((e, idx) => {
      const lower = `${e.title} ${e.organization}`.toLowerCase();
      let kind: 'trophy' | 'medal' | 'scroll' =
        e.kind === 'Certification' ? 'scroll' : 'trophy';
      if (
        lower.includes('taekwondo') ||
        lower.includes('black belt') ||
        lower.includes('poom') ||
        lower.includes('medal') ||
        lower.includes('marathon')
      ) {
        kind = 'medal';
      }
      return {
        id: e.id,
        kind,
        z: startZ + idx * step,
        xOffset: count > 7 ? (idx % 2 === 0 ? -0.04 : 0.04) : 0,
        scale,
        ribbonColor: HONOUR_RIBBON_COLORS[idx % HONOUR_RIBBON_COLORS.length],
      };
    });
  }, [portfolio.timeline]);

  // Split Projects across 3 drawers (max 6 projects per drawer -> up to 18 projects in 3D!)
  const projectDrawers = useMemo(
    () => [
      portfolio.projects.slice(0, PROJECTS_PER_DRAWER),
      portfolio.projects.slice(PROJECTS_PER_DRAWER, PROJECTS_PER_DRAWER * 2),
      portfolio.projects.slice(PROJECTS_PER_DRAWER * 2, PROJECTS_PER_DRAWER * 3),
    ],
    [portfolio.projects],
  );

  const openingBookIds = useMemo(() => {
    const set = new Set<string>();
    workBooks.forEach((b) => set.add(b.id));
    stackedEduEntries.forEach((e) => set.add(e.id));
    return set;
  }, [workBooks, stackedEduEntries]);

  const bookCoverColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    workBooks.forEach((b) => {
      map[b.id] = b.color;
    });
    stackedEduEntries.forEach((e, idx) => {
      map[e.id] = EDU_BOOK_COLORS[idx % EDU_BOOK_COLORS.length];
    });
    return map;
  }, [workBooks, stackedEduEntries]);

  // Smart Day / Night Desk Lamp + Smooth Theme Mix (0 = Dark/Night, 1 = Light/Day)
  const [lampOn, setLampOn] = useState(!isLight);
  useEffect(() => {
    setLampOn(!isLight);
  }, [isLight]);

  const themeMixRef = useRef(isLight ? 1 : 0);
  const lampPowerRef = useRef(isLight ? 0 : 1);
  const lampLightRef = useRef<THREE.PointLight | null>(null);
  const lampShadeMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  // Smoothly cross-faded room materials (so Dark ↔ Light animates slowly everywhere with ZERO 1-frame snap!)
  const roomMats = useMemo(() => {
    const mk = (hex: string, roughness: number, metalness = 0.04, extra?: THREE.MeshStandardMaterialParameters) =>
      new THREE.MeshStandardMaterial({ color: hex, roughness, metalness, ...extra });
    return {
      plinthDark: mk(isLight ? '#6f472b' : '#261811', 0.78, 0.06),
      plinthMid: mk(isLight ? '#8a5937' : '#372318', 0.72, 0.05),
      wallOuter: mk(isLight ? '#b67d52' : '#4c3222', 0.74, 0.04),
      wallCap: mk(isLight ? '#c48d61' : '#5c3d2a', 0.65, 0.04),
      wallInner: mk(isLight ? '#efe0cc' : '#2a2422', 0.88, 0.02),
      baseboard: mk(isLight ? '#9b6740' : '#3c271b', 0.7, 0.03),
      deskWood: mk(isLight ? '#c58b59' : '#6f482e', 0.65, 0.04),
      deskDark: mk(isLight ? '#9e683d' : '#523421', 0.68, 0.04),
      shelfWood: mk(isLight ? '#c99160' : '#754d32', 0.68, 0.04),
      sofaWood: mk(isLight ? '#8d5835' : '#4f3220', 0.7, 0.04),
      sofaFabric: mk(isLight ? '#f3e7d7' : '#3f3a38', 0.9, 0.0),
      pillowA: mk(isLight ? '#ecd9c2' : '#544a44', 0.92, 0.0),
      pillowB: mk(isLight ? '#e3c7a7' : '#665447', 0.92, 0.0),
      pillowC: mk(isLight ? '#f7efe3' : '#474345', 0.92, 0.0),
      ottomanFabric: mk(isLight ? '#8792a6' : '#3d485c', 0.88, 0.0),
      chairFabric: mk(isLight ? '#d7ccc0' : '#4c515c', 0.85, 0.0),
      chairFrame: mk(isLight ? '#4a4644' : '#1f242e', 0.45, 0.5),
      curtain: mk(isLight ? '#f7ecdc' : '#4a4340', 0.92, 0.0, { transparent: true, opacity: isLight ? 0.92 : 0.98 }),
      rugInset: mk(isLight ? '#e4d5c2' : '#35313a', 0.96, 0.0),
      windowSky: new THREE.MeshStandardMaterial({
        color: isLight ? '#ffdfad' : '#162542',
        emissive: isLight ? '#ffd28e' : '#38bdf8',
        emissiveIntensity: isLight ? 1.15 : 0.32,
        roughness: 0.5,
      }),
    };
  }, []);

  const matColorTargets = useMemo(
    () => ({
      plinthDark: [new THREE.Color('#261811'), new THREE.Color('#6f472b')] as const,
      plinthMid: [new THREE.Color('#372318'), new THREE.Color('#8a5937')] as const,
      wallOuter: [new THREE.Color('#4c3222'), new THREE.Color('#b67d52')] as const,
      wallCap: [new THREE.Color('#5c3d2a'), new THREE.Color('#c48d61')] as const,
      wallInner: [new THREE.Color('#2a2422'), new THREE.Color('#efe0cc')] as const,
      baseboard: [new THREE.Color('#3c271b'), new THREE.Color('#9b6740')] as const,
      deskWood: [new THREE.Color('#6f482e'), new THREE.Color('#c58b59')] as const,
      deskDark: [new THREE.Color('#523421'), new THREE.Color('#9e683d')] as const,
      shelfWood: [new THREE.Color('#754d32'), new THREE.Color('#c99160')] as const,
      sofaWood: [new THREE.Color('#4f3220'), new THREE.Color('#8d5835')] as const,
      sofaFabric: [new THREE.Color('#3f3a38'), new THREE.Color('#f3e7d7')] as const,
      pillowA: [new THREE.Color('#544a44'), new THREE.Color('#ecd9c2')] as const,
      pillowB: [new THREE.Color('#665447'), new THREE.Color('#e3c7a7')] as const,
      pillowC: [new THREE.Color('#474345'), new THREE.Color('#f7efe3')] as const,
      ottomanFabric: [new THREE.Color('#3d485c'), new THREE.Color('#8792a6')] as const,
      chairFabric: [new THREE.Color('#4c515c'), new THREE.Color('#d7ccc0')] as const,
      chairFrame: [new THREE.Color('#1f242e'), new THREE.Color('#4a4644')] as const,
      curtain: [new THREE.Color('#4a4340'), new THREE.Color('#f7ecdc')] as const,
      rugInset: [new THREE.Color('#35313a'), new THREE.Color('#e4d5c2')] as const,
      windowSkyCol: [new THREE.Color('#162542'), new THREE.Color('#ffdfad')] as const,
      windowSkyEm: [new THREE.Color('#38bdf8'), new THREE.Color('#ffd28e')] as const,
      floorTint: [new THREE.Color('#6c5b50'), new THREE.Color('#ffffff')] as const,
      rugTint: [new THREE.Color('#3f3b46'), new THREE.Color('#ffffff')] as const,
    }),
    [],
  );

  const floorMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const rugMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  useEffect(() => {
    return () => {
      Object.values(roomMats).forEach((m) => m.dispose());
    };
  }, [roomMats]);

  // Physics / animation refs
  const chairSpinVel = useRef(0);
  const chairAngle = useRef(-Math.PI / 2 + 0.42);
  const steamPulse = useRef(0);

  // About Me 3D Book real 180° paper flip refs
  const pageTurnProg = useRef(1);
  const pageTurnDirRef = useRef<1 | -1>(1);
  const lastFlipNonce = useRef(aboutFlipNonce);

  // Experience Opening 3D Hardcover Book refs
  const openBookProgress = useRef(0);
  const lastOpenedBookId = useRef<LibraryItemId | null>(null);
  const openLibBookRef = useRef<THREE.Group | null>(null);
  const libLeftCoverRef = useRef<THREE.Group | null>(null);
  const libRightCoverRef = useRef<THREE.Group | null>(null);

  // Skill board 3D flip spring
  const skillBoardFlipTarget = useRef(0);
  const lastSkillGroup = useRef(skillGroupIndex);

  // Slow cinematic Day/Night Curtain refs
  const leftCurtainRef = useRef<THREE.Group | null>(null);
  const rightCurtainRef = useRef<THREE.Group | null>(null);
  const sunbeamRef = useRef<THREE.Mesh | null>(null);

  // Interactive 3D Object refs
  const drawerRefs = useRef<Array<THREE.Group | null>>([null, null, null]);
  const projectCardRef = useRef<THREE.Group | null>(null);
  const folderRefs = useRef<Array<THREE.Group | null>>([]);
  const journalRef = useRef<THREE.Group | null>(null);
  const flippingPaperRef = useRef<THREE.Group | null>(null);
  const beltRef = useRef<THREE.Group | null>(null);
  const gradCapRef = useRef<THREE.Group | null>(null);
  const topTrophyRef = useRef<THREE.Group | null>(null);
  const topCertRef = useRef<THREE.Group | null>(null);
  const workBookRefs = useRef<Record<string, THREE.Group | null>>({});
  const eduBcaRef = useRef<THREE.Group | null>(null);
  const eduBookRefs = useRef<Record<string, THREE.Group | null>>({});
  const honourItemRefs = useRef<Record<string, THREE.Group | null>>({});
  const libraryItemCardRef = useRef<THREE.Group | null>(null);
  const clipboardRef = useRef<THREE.Group | null>(null);
  const envelopeFlapRef = useRef<THREE.Group | null>(null);
  const contactLetterRef = useRef<THREE.Group | null>(null);
  const sealGlowRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const chairRef = useRef<THREE.Group | null>(null);
  const steamGroupRef = useRef<THREE.Group | null>(null);
  const skillBoardRef = useRef<THREE.Group | null>(null);
  const skillBoardSpinRef = useRef<THREE.Group | null>(null);
  const skillLogoArcRef = useRef<THREE.Group | null>(null);
  const skillLogoRefs = useRef<Array<THREE.Group | null>>([]);
  const livePhonePopupRef = useRef<THREE.Group | null>(null);
  const adminLedRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const activeProject = portfolio.projects[activeProjectIndex] || portfolio.projects[0];
  const isSelectedItemBook = Boolean(selectedLibraryItem && openingBookIds.has(selectedLibraryItem));

  // Trigger real 180° paper flip on About Me 3D Book
  useEffect(() => {
    if (aboutFlipNonce !== lastFlipNonce.current) {
      lastFlipNonce.current = aboutFlipNonce;
      pageTurnDirRef.current = aboutFlipDir;
      pageTurnProg.current = 0;
    }
  }, [aboutFlipNonce, aboutFlipDir]);

  // Trigger physical book-opening hinge animation whenever a library book is selected!
  useEffect(() => {
    if (selectedLibraryItem && openingBookIds.has(selectedLibraryItem)) {
      if (selectedLibraryItem !== lastOpenedBookId.current) {
        lastOpenedBookId.current = selectedLibraryItem;
        openBookProgress.current = 0;
      }
    } else {
      lastOpenedBookId.current = null;
    }
  }, [selectedLibraryItem, openingBookIds]);

  // Trigger 3D flip animation on Skill Matrix Board ONLY when explicit category button changes
  useEffect(() => {
    if (skillGroupIndex !== lastSkillGroup.current) {
      lastSkillGroup.current = skillGroupIndex;
      skillBoardFlipTarget.current += Math.PI * 2;
    }
  }, [skillGroupIndex]);

  // High-DPI Procedural Textures (use light base for floor/rug & smoothly tint via themeMixRef!)
  const floorTex = useMemo(() => createWoodFloorTexture(true), []);
  const rugTex = useMemo(() => createRugTexture(true), []);

  // Hanging Wall Photo Frame — displays Sandip's real mountain portrait photo!
  const wallPortraitTex = useMemo(() => {
    const s = isMobile ? 0.55 : 1;
    const W = 768;
    const H = 616;
    const c = document.createElement('canvas');
    c.width = Math.round(W * s);
    c.height = Math.round(H * s);
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.setTransform(s, 0, 0, s, 0, 0);
      ctx.fillStyle = '#f8f5ef';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(28, 28, W - 56, H - 56);
    }
    const tex = configureAsyncTexture(c, 8);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = portfolio.profile.photoUrl;
    img.onload = () => {
      const context = c.getContext('2d');
      if (!context || img.naturalWidth === 0) return;
      context.setTransform(s, 0, 0, s, 0, 0);
      context.fillStyle = '#fbf8f2';
      context.fillRect(0, 0, W, H);
      const pad = 26;
      const bw = W - pad * 2;
      const bh = H - pad * 2;

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = bw / bh;
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;
      if (imgRatio > boxRatio) {
        sw = img.naturalHeight * boxRatio;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / boxRatio;
        const maxSy = Math.max(0, img.naturalHeight - sh);
        sy = Math.min(maxSy, img.naturalHeight * 0.28);
      }
      context.drawImage(img, sx, sy, sw, sh, pad, pad, bw, bh);
      context.strokeStyle = 'rgba(15, 23, 42, 0.16)';
      context.lineWidth = 3;
      context.strokeRect(pad, pad, bw, bh);
      tex.needsUpdate = true;
    };
    return tex;
  }, [portfolio.profile.photoUrl, isMobile]);

  const resumeTex = useMemo(() => createResumeTexture(portfolio), [portfolio]);
  const codeTex = useMemo(
    () => createCodeScreenTexture(skillGroupIndex, portfolio.skillGroups),
    [skillGroupIndex, portfolio.skillGroups],
  );
  const mobileTex = useMemo(
    () => createMobileAppTexture(playConsoleProfile, playConsoleApps),
    [playConsoleProfile, playConsoleApps],
  );
  const adminVaultTex = useMemo(() => createAdminVaultScreenTexture(), []);
  const projectCardTex = useMemo(
    () =>
      !isMobile || focusedZone === 'projects' || openedZones.projects
        ? createProjectCardTexture(
            activeProject,
            activeProjectIndex,
            portfolio.projects.length,
            isLight,
          )
        : null,
    [isMobile, focusedZone, openedZones.projects, activeProject, activeProjectIndex, portfolio.projects.length, isLight],
  );
  const journalLeftTex = useMemo(
    () => createJournalPageTexture('left', aboutSpread, portfolio),
    [aboutSpread, portfolio],
  );
  const journalRightTex = useMemo(
    () => createJournalPageTexture('right', aboutSpread, portfolio),
    [aboutSpread, portfolio],
  );

  // Open 3D Book left & right pages for Work Exp & Education books!
  const libBookLeftTex = useMemo(
    () =>
      selectedLibraryItem && openingBookIds.has(selectedLibraryItem)
        ? createLibraryBookPageTexture(selectedLibraryItem, 'left', portfolio)
        : null,
    [selectedLibraryItem, openingBookIds, portfolio],
  );
  const libBookRightTex = useMemo(
    () =>
      selectedLibraryItem && openingBookIds.has(selectedLibraryItem)
        ? createLibraryBookPageTexture(selectedLibraryItem, 'right', portfolio)
        : null,
    [selectedLibraryItem, openingBookIds, portfolio],
  );

  // Single-item 3D plaque for non-book items (Top Degree Diploma, Trophy, Medal, Scroll)
  const libraryItemCardTex = useMemo(
    () =>
      selectedLibraryItem && !openingBookIds.has(selectedLibraryItem)
        ? createLibraryItemCardTexture(selectedLibraryItem, isLight, portfolio)
        : null,
    [selectedLibraryItem, openingBookIds, isLight, portfolio],
  );

  const contactLetterTex = useMemo(
    () =>
      !isMobile || focusedZone === 'contact' || openedZones.contact
        ? createContactLetterTexture(emailCopied, portfolio)
        : null,
    [isMobile, focusedZone, openedZones.contact, emailCopied, portfolio],
  );
  const skillMatrixTex = useMemo(
    () =>
      !isMobile || focusedZone === 'skills' || openedZones.skills
        ? createSkillMatrixTexture(skillGroupIndex, selectedSkillLogo, isLight, portfolio.skillGroups)
        : null,
    [isMobile, focusedZone, openedZones.skills, skillGroupIndex, selectedSkillLogo, isLight, portfolio.skillGroups],
  );

  const workSignTex = useMemo(() => createShelfLabelTexture('WORK EXP & INTERNSHIPS'), []);
  const eduSignTex = useMemo(() => createShelfLabelTexture('EDUCATION'), []);
  const honoursSignTex = useMemo(() => createShelfLabelTexture('HONOURS & CERTIFICATES'), []);
  const topCertTex = useMemo(() => createTopCertificateTexture(), []);
  const workSpineTextures = useMemo(
    () => workBooks.map((b) => createBookSpineTexture(b.title, b.sub, b.color, '#fbbf24')),
    [workBooks],
  );
  const topEduPlaqueTex = useMemo(
    () =>
      createShelfSignTexture(
        topEduEntry
          ? `${topEduEntry.title.slice(0, 14).toUpperCase()} · ${(topEduEntry.subtitle || topEduEntry.organization).slice(0, 14).toUpperCase()}`
          : 'BCA · TRIBHUVAN UNIV',
        '#38bdf8',
      ),
    [topEduEntry],
  );
  const stackedEduSpineTextures = useMemo(
    () =>
      stackedEduEntries.map((e, idx) =>
        createShelfSignTexture(
          `${e.title.slice(0, 12).toUpperCase()} · ${e.organization.split(' ')[0].toUpperCase()}`,
          EDU_BOOK_COLORS[idx % EDU_BOOK_COLORS.length],
        ),
      ),
    [stackedEduEntries],
  );
  const skillLogoTextures = useMemo(() => SKILL_LOGOS.map((id) => createSkillLogoTexture(id)), []);

  useEffect(() => () => floorTex.dispose(), [floorTex]);
  useEffect(() => () => rugTex.dispose(), [rugTex]);
  useEffect(() => () => wallPortraitTex.dispose(), [wallPortraitTex]);
  useEffect(() => () => resumeTex.dispose(), [resumeTex]);
  useEffect(() => () => codeTex.dispose(), [codeTex]);
  useEffect(() => () => mobileTex.dispose(), [mobileTex]);
  useEffect(() => () => adminVaultTex.dispose(), [adminVaultTex]);
  useEffect(() => () => { projectCardTex?.dispose(); }, [projectCardTex]);
  useEffect(() => () => journalLeftTex.dispose(), [journalLeftTex]);
  useEffect(() => () => journalRightTex.dispose(), [journalRightTex]);
  useEffect(() => () => { libBookLeftTex?.dispose(); }, [libBookLeftTex]);
  useEffect(() => () => { libBookRightTex?.dispose(); }, [libBookRightTex]);
  useEffect(() => () => { libraryItemCardTex?.dispose(); }, [libraryItemCardTex]);
  useEffect(() => () => { contactLetterTex?.dispose(); }, [contactLetterTex]);
  useEffect(() => () => { skillMatrixTex?.dispose(); }, [skillMatrixTex]);
  useEffect(() => () => workSignTex.dispose(), [workSignTex]);
  useEffect(() => () => eduSignTex.dispose(), [eduSignTex]);
  useEffect(() => () => honoursSignTex.dispose(), [honoursSignTex]);
  useEffect(() => () => topCertTex.dispose(), [topCertTex]);
  useEffect(() => () => { workSpineTextures.forEach((t) => t.dispose()); }, [workSpineTextures]);
  useEffect(() => () => topEduPlaqueTex.dispose(), [topEduPlaqueTex]);
  useEffect(() => () => { stackedEduSpineTextures.forEach((t) => t.dispose()); }, [stackedEduSpineTextures]);
  useEffect(() => () => { skillLogoTextures.forEach((t) => t.dispose()); }, [skillLogoTextures]);

  const getZoneAccent = (zone: TheaterZoneId) => {
    const found = CINEMA_REELS.find((r) => r.id === zone) || CINEMA_REELS[0];
    return isLight ? found.accentLight : found.accentDark;
  };

  const handleDownloadCV = () => {
    onDownloadCv();
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(portfolio.profile.email);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2600);
    } catch {
      window.location.href = `mailto:${portfolio.profile.email}`;
    }
  };

  const toggleLibraryItem = (item: LibraryItemId) => {
    if (focusedZone !== 'experience') {
      onSelectObject?.('experience');
      onSelectLibraryItem?.(null);
      return;
    }
    onSelectLibraryItem?.(selectedLibraryItem === item ? null : item);
  };

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;

    // 1. ULTRA-SLOW, VELVETY BIDIRECTIONAL DAY ↔ NIGHT TRANSITION (Curtains + Lamp + All Room Surfaces!)
    themeMixRef.current = THREE.MathUtils.damp(themeMixRef.current, isLight ? 1 : 0, 0.82, dt);
    const m = themeMixRef.current;

    roomMats.plinthDark.color.copy(matColorTargets.plinthDark[0]).lerp(matColorTargets.plinthDark[1], m);
    roomMats.plinthMid.color.copy(matColorTargets.plinthMid[0]).lerp(matColorTargets.plinthMid[1], m);
    roomMats.wallOuter.color.copy(matColorTargets.wallOuter[0]).lerp(matColorTargets.wallOuter[1], m);
    roomMats.wallCap.color.copy(matColorTargets.wallCap[0]).lerp(matColorTargets.wallCap[1], m);
    roomMats.wallInner.color.copy(matColorTargets.wallInner[0]).lerp(matColorTargets.wallInner[1], m);
    roomMats.baseboard.color.copy(matColorTargets.baseboard[0]).lerp(matColorTargets.baseboard[1], m);
    roomMats.deskWood.color.copy(matColorTargets.deskWood[0]).lerp(matColorTargets.deskWood[1], m);
    roomMats.deskDark.color.copy(matColorTargets.deskDark[0]).lerp(matColorTargets.deskDark[1], m);
    roomMats.shelfWood.color.copy(matColorTargets.shelfWood[0]).lerp(matColorTargets.shelfWood[1], m);
    roomMats.sofaWood.color.copy(matColorTargets.sofaWood[0]).lerp(matColorTargets.sofaWood[1], m);
    roomMats.sofaFabric.color.copy(matColorTargets.sofaFabric[0]).lerp(matColorTargets.sofaFabric[1], m);
    roomMats.pillowA.color.copy(matColorTargets.pillowA[0]).lerp(matColorTargets.pillowA[1], m);
    roomMats.pillowB.color.copy(matColorTargets.pillowB[0]).lerp(matColorTargets.pillowB[1], m);
    roomMats.pillowC.color.copy(matColorTargets.pillowC[0]).lerp(matColorTargets.pillowC[1], m);
    roomMats.ottomanFabric.color.copy(matColorTargets.ottomanFabric[0]).lerp(matColorTargets.ottomanFabric[1], m);
    roomMats.chairFabric.color.copy(matColorTargets.chairFabric[0]).lerp(matColorTargets.chairFabric[1], m);
    roomMats.chairFrame.color.copy(matColorTargets.chairFrame[0]).lerp(matColorTargets.chairFrame[1], m);
    roomMats.curtain.color.copy(matColorTargets.curtain[0]).lerp(matColorTargets.curtain[1], m);
    roomMats.curtain.opacity = THREE.MathUtils.lerp(0.98, 0.92, m);
    roomMats.rugInset.color.copy(matColorTargets.rugInset[0]).lerp(matColorTargets.rugInset[1], m);
    roomMats.windowSky.color.copy(matColorTargets.windowSkyCol[0]).lerp(matColorTargets.windowSkyCol[1], m);
    roomMats.windowSky.emissive.copy(matColorTargets.windowSkyEm[0]).lerp(matColorTargets.windowSkyEm[1], m);
    roomMats.windowSky.emissiveIntensity = THREE.MathUtils.lerp(0.32, 1.15, m);

    if (floorMatRef.current) {
      floorMatRef.current.color.copy(matColorTargets.floorTint[0]).lerp(matColorTargets.floorTint[1], m);
    }
    if (rugMatRef.current) {
      rugMatRef.current.color.copy(matColorTargets.rugTint[0]).lerp(matColorTargets.rugTint[1], m);
    }

    // Slow graceful ~3s curtain draw open (Light/Day) & draw closed (Dark/Night) with gentle drape sway!
    if (leftCurtainRef.current && rightCurtainRef.current) {
      const targetX = isLight ? 1.18 : 0.6;
      const targetScaleX = isLight ? 0.96 : 2.22;
      const prevX = rightCurtainRef.current.position.x;
      leftCurtainRef.current.position.x = THREE.MathUtils.damp(leftCurtainRef.current.position.x, -targetX, 0.72, dt);
      rightCurtainRef.current.position.x = THREE.MathUtils.damp(rightCurtainRef.current.position.x, targetX, 0.72, dt);
      leftCurtainRef.current.scale.x = THREE.MathUtils.damp(leftCurtainRef.current.scale.x, targetScaleX, 0.72, dt);
      rightCurtainRef.current.scale.x = THREE.MathUtils.damp(rightCurtainRef.current.scale.x, targetScaleX, 0.72, dt);

      const velocity = (rightCurtainRef.current.position.x - prevX) / Math.max(dt, 0.001);
      const sway = THREE.MathUtils.clamp(velocity * 0.14, -0.09, 0.09);
      leftCurtainRef.current.rotation.z = THREE.MathUtils.damp(leftCurtainRef.current.rotation.z, sway, 5, dt);
      rightCurtainRef.current.rotation.z = THREE.MathUtils.damp(rightCurtainRef.current.rotation.z, -sway, 5, dt);
    }
    if (sunbeamRef.current) {
      const mat = sunbeamRef.current.material as THREE.MeshBasicMaterial;
      const targetOpacity = isLight ? 0.13 + Math.sin(t * 0.7) * 0.012 : 0.0;
      mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOpacity, 0.75, dt);
    }
    // Slow tungsten lamp fade ON (Night) ↔ fade OFF (Day)!
    // Gently dim the floor lamp while reading the About Me book so white pages have ZERO lamp glare!
    const lampTarget = lampOn ? (focusedZone === 'about' ? 0.14 : 1) : 0;
    lampPowerRef.current = THREE.MathUtils.damp(lampPowerRef.current, lampTarget, focusedZone === 'about' ? 4.5 : 0.8, dt);
    if (lampLightRef.current) {
      lampLightRef.current.intensity = lampPowerRef.current * 4.2;
    }
    if (lampShadeMatRef.current) {
      lampShadeMatRef.current.emissiveIntensity = lampPowerRef.current * 1.15;
    }

    // 2. MULTI-DRAWER PROJECTS CABINET (Max 6 per drawer -> Drawer 1, 2 & 3 open dynamically!)
    const projectsFocused = focusedZone === 'projects';
    const projectsHovered = hoveredZone === 'projects';
    const activeDrawerIdx = Math.min(2, Math.floor(activeProjectIndex / PROJECTS_PER_DRAWER));
    drawerRefs.current.forEach((drw, dIdx) => {
      if (!drw) return;
      const targetX = projectsFocused
        ? dIdx === activeDrawerIdx
          ? 0.56
          : 0.0
        : projectsHovered
          ? dIdx === 0
            ? 0.34
            : 0.0
          : dIdx === 0
            ? 0.14
            : 0.0;
      drw.position.x = THREE.MathUtils.damp(drw.position.x, targetX, 8, dt);
    });
    folderRefs.current.forEach((f, idx) => {
      if (!f) return;
      const drawerIdx = Math.floor(idx / PROJECTS_PER_DRAWER);
      const isSelected = idx === activeProjectIndex;
      const inOpenDrawer = projectsFocused && drawerIdx === activeDrawerIdx;
      const targetY = inOpenDrawer ? (isSelected ? 0.15 : 0.05) : 0.01;
      f.position.y = THREE.MathUtils.damp(f.position.y, targetY, 9, dt);
    });
    if (projectCardRef.current) {
      const sTarget = projectsFocused ? 1 : 0.001;
      const s = THREE.MathUtils.damp(projectCardRef.current.scale.x, sTarget, 8, dt);
      projectCardRef.current.scale.setScalar(s);
      projectCardRef.current.position.y = THREE.MathUtils.damp(
        projectCardRef.current.position.y,
        projectsFocused ? 2.18 + Math.sin(t * 1.9) * 0.025 : 1.15,
        8,
        dt,
      );
      projectCardRef.current.visible = s > 0.02;
    }

    // 3. SKILLS: 6 Branded 3D Logo Medallions (Click-only, ZERO hover!) + 3D Skill Matrix Board
    const skillsFocused = focusedZone === 'skills';
    if (skillLogoArcRef.current) {
      const sTarget = skillsFocused ? 1 : 0.001;
      const s = THREE.MathUtils.damp(skillLogoArcRef.current.scale.x, sTarget, 8, dt);
      skillLogoArcRef.current.scale.setScalar(s);
      skillLogoArcRef.current.visible = s > 0.02;
    }
    skillLogoRefs.current.forEach((medallion, idx) => {
      if (!medallion) return;
      const logoId = SKILL_LOGOS[idx];
      const isPicked = selectedSkillLogo === logoId;
      const bob = Math.sin(t * 2.2 + idx * 1.05) * 0.04;
      medallion.position.y = bob + (isPicked ? 0.09 : 0);
      const curSc = THREE.MathUtils.damp(medallion.scale.x, isPicked ? 1.24 : 1.0, 8, dt);
      medallion.scale.setScalar(curSc);
      medallion.rotation.y += dt * (isPicked ? 1.8 : 0.55);
    });
    if (skillBoardRef.current) {
      const sTarget = skillsFocused ? 1 : 0.001;
      const s = THREE.MathUtils.damp(skillBoardRef.current.scale.x, sTarget, 8, dt);
      skillBoardRef.current.scale.setScalar(s);
      skillBoardRef.current.position.y = THREE.MathUtils.damp(
        skillBoardRef.current.position.y,
        skillsFocused ? 2.22 + Math.sin(t * 1.6) * 0.02 : 1.35,
        8,
        dt,
      );
      skillBoardRef.current.visible = s > 0.02;
    }
    if (skillBoardSpinRef.current) {
      skillBoardSpinRef.current.rotation.y = THREE.MathUtils.damp(
        skillBoardSpinRef.current.rotation.y,
        skillBoardFlipTarget.current,
        8,
        dt,
      );
    }

    // 4. ABOUT ME (RESTORED 3D HARDCOVER BIO BOOK — RAISED HIGHER ABOVE LAMP FOR GLARE-FREE READING!)
    const aboutFocused = focusedZone === 'about';
    if (journalRef.current) {
      const targetY = aboutFocused ? 2.16 + Math.sin(t * 1.5) * 0.015 : 0.75;
      const targetZ = aboutFocused ? 0.56 : 0.22;
      const targetRotX = aboutFocused ? 1.24 : 0;
      const targetRotY = aboutFocused ? 0.22 : 0.18;
      const targetScale = aboutFocused ? 2.18 : 1.0;

      journalRef.current.position.y = THREE.MathUtils.damp(journalRef.current.position.y, targetY, 8, dt);
      journalRef.current.position.z = THREE.MathUtils.damp(journalRef.current.position.z, targetZ, 8, dt);
      journalRef.current.rotation.x = THREE.MathUtils.damp(journalRef.current.rotation.x, targetRotX, 8, dt);
      journalRef.current.rotation.y = THREE.MathUtils.damp(journalRef.current.rotation.y, targetRotY, 8, dt);
      const s = THREE.MathUtils.damp(journalRef.current.scale.x, targetScale, 8, dt);
      journalRef.current.scale.setScalar(s);
    }
    if (flippingPaperRef.current) {
      if (pageTurnProg.current < 1) {
        pageTurnProg.current = Math.min(1, pageTurnProg.current + dt * 2.1);
        const p = pageTurnProg.current;
        const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const angle = pageTurnDirRef.current === 1 ? eased * Math.PI : (1 - eased) * Math.PI;
        flippingPaperRef.current.visible = true;
        flippingPaperRef.current.rotation.z = angle;
        flippingPaperRef.current.position.y = 0.042 + Math.sin(eased * Math.PI) * 0.035;
      } else {
        flippingPaperRef.current.visible = false;
      }
    }
    if (beltRef.current) {
      const targetY = aboutFocused ? 0.86 + Math.sin(t * 2.2) * 0.015 : 0.76;
      beltRef.current.position.y = THREE.MathUtils.damp(beltRef.current.position.y, targetY, 7, dt);
    }

    // 5. EXPERIENCE 3-LAYER LIBRARY + REAL 3D OPENING HARDCOVER BOOK ANIMATION!
    const expFocused = focusedZone === 'experience';
    workBooks.forEach((bk) => {
      const g = workBookRefs.current[bk.id];
      if (!g) return;
      const picked = expFocused && selectedLibraryItem === bk.id;
      g.position.x = THREE.MathUtils.damp(g.position.x, picked ? 0.42 : 0, 8, dt);
      const sc = THREE.MathUtils.damp(g.scale.x, picked ? 0.01 : 1, 9, dt);
      g.scale.setScalar(sc);
      g.visible = sc > 0.05;
    });
    stackedEduEntries.forEach((edu) => {
      const g = eduBookRefs.current[edu.id];
      if (!g) return;
      const picked = expFocused && selectedLibraryItem === edu.id;
      g.position.x = THREE.MathUtils.damp(g.position.x, picked ? -2.22 : -2.56, 8, dt);
      const sc = THREE.MathUtils.damp(g.scale.x, picked ? 0.01 : 1, 9, dt);
      g.scale.setScalar(sc);
      g.visible = sc > 0.05;
    });

    // Live Apps Floating 3D Smartphone Showcase + Admin Vault LED Pulse
    if (livePhonePopupRef.current) {
      const s = THREE.MathUtils.damp(livePhonePopupRef.current.scale.x, liveAppsPhoneOpen ? 1 : 0.001, 8, dt);
      livePhonePopupRef.current.scale.setScalar(s);
      livePhonePopupRef.current.position.y = THREE.MathUtils.damp(
        livePhonePopupRef.current.position.y,
        liveAppsPhoneOpen ? 2.48 + Math.sin(t * 1.8) * 0.022 : 1.55,
        8,
        dt,
      );
      livePhonePopupRef.current.visible = s > 0.02;
    }
    if (adminLedRef.current) {
      adminLedRef.current.emissiveIntensity = 0.85 + Math.sin(t * 2.4) * 0.35;
    }

    // Physical 3D Opening Hardcover Book (left & right covers smoothly hinge open from closed!)
    if (openLibBookRef.current && libLeftCoverRef.current && libRightCoverRef.current) {
      const showBook = expFocused && isSelectedItemBook;
      const targetScale = showBook ? 1 : 0.001;
      const s = THREE.MathUtils.damp(openLibBookRef.current.scale.x, targetScale, 8, dt);
      openLibBookRef.current.scale.setScalar(s);
      openLibBookRef.current.position.y = THREE.MathUtils.damp(
        openLibBookRef.current.position.y,
        showBook ? 2.48 + Math.sin(t * 1.6) * 0.02 : 2.9,
        7,
        dt,
      );
      openLibBookRef.current.visible = s > 0.02;

      if (showBook) {
        openBookProgress.current = Math.min(1, openBookProgress.current + dt * 2.1);
      } else {
        openBookProgress.current = Math.max(0, openBookProgress.current - dt * 4.0);
      }
      const p = openBookProgress.current;
      // Ease-out cubic hinge opening: closed (+/- 1.52 rad) -> wide readable open (+/- 0.14 rad)!
      const eased = 1 - Math.pow(1 - p, 3);
      libLeftCoverRef.current.rotation.y = THREE.MathUtils.lerp(1.48, 0.14, eased);
      libRightCoverRef.current.rotation.y = THREE.MathUtils.lerp(-1.48, -0.14, eased);
    }

    // Non-book Library Objects (Top Degree Diploma, Trophy, Medal, Scroll)
    const topEduId = topEduEntry?.id || 'bca';
    if (gradCapRef.current) {
      const eduPicked = expFocused && selectedLibraryItem === topEduId;
      const targetY = eduPicked ? 3.86 + Math.sin(t * 2.8) * 0.05 : 3.56;
      gradCapRef.current.position.y = THREE.MathUtils.damp(gradCapRef.current.position.y, targetY, 8, dt);
      if (eduPicked) gradCapRef.current.rotation.y += dt * 1.3;
      else gradCapRef.current.rotation.y = THREE.MathUtils.damp(gradCapRef.current.rotation.y, 0.32, 5, dt);
    }
    if (topTrophyRef.current) {
      const trophyPicked = expFocused && selectedLibraryItem === 'honours-trophy';
      const targetY = trophyPicked ? 3.82 + Math.sin(t * 2.7) * 0.045 : 3.54;
      topTrophyRef.current.position.y = THREE.MathUtils.damp(topTrophyRef.current.position.y, targetY, 8, dt);
      if (trophyPicked) topTrophyRef.current.rotation.y += dt * 1.5;
      else topTrophyRef.current.rotation.y = THREE.MathUtils.damp(topTrophyRef.current.rotation.y, 0.35, 5, dt);
    }
    if (topCertRef.current) {
      const certPicked = expFocused && selectedLibraryItem === 'honours-certs';
      const targetY = certPicked ? 3.8 + Math.sin(t * 2.6) * 0.04 : 3.54;
      topCertRef.current.position.y = THREE.MathUtils.damp(topCertRef.current.position.y, targetY, 8, dt);
      const targetRy = certPicked ? Math.PI / 2 - 0.14 + Math.sin(t * 2.0) * 0.22 : Math.PI / 2 - 0.14;
      topCertRef.current.rotation.y = THREE.MathUtils.damp(topCertRef.current.rotation.y, targetRy, 6, dt);
    }
    if (eduBcaRef.current) {
      const picked = expFocused && selectedLibraryItem === topEduId;
      eduBcaRef.current.position.x = THREE.MathUtils.damp(eduBcaRef.current.position.x, picked ? -2.28 : -2.58, 8, dt);
    }
    honourShelfItems.forEach((item) => {
      const g = honourItemRefs.current[item.id];
      if (!g) return;
      const picked = expFocused && selectedLibraryItem === item.id;
      const baseY = item.kind === 'medal' ? 1.8 : item.kind === 'scroll' ? 1.74 : 1.68;
      const baseX = -2.5 + item.xOffset;
      g.position.y = THREE.MathUtils.damp(
        g.position.y,
        picked ? baseY + 0.14 + Math.sin(t * 2.6) * 0.025 : baseY,
        8,
        dt,
      );
      g.position.x = THREE.MathUtils.damp(g.position.x, picked ? baseX + 0.2 : baseX, 8, dt);
      if (picked && item.kind !== 'scroll') {
        g.rotation.y += dt * 2.1;
      } else {
        const restRy = item.kind === 'medal' ? Math.PI / 2 : item.kind === 'scroll' ? 0.14 : 0;
        g.rotation.y = THREE.MathUtils.damp(g.rotation.y, restRy, 6, dt);
      }
    });
    if (libraryItemCardRef.current) {
      const showPlaque = expFocused && Boolean(selectedLibraryItem) && !isSelectedItemBook;
      const s = THREE.MathUtils.damp(libraryItemCardRef.current.scale.x, showPlaque ? 1 : 0.001, 8, dt);
      libraryItemCardRef.current.scale.setScalar(s);
      libraryItemCardRef.current.position.y = THREE.MathUtils.damp(
        libraryItemCardRef.current.position.y,
        showPlaque ? 2.48 + Math.sin(t * 1.5) * 0.018 : 2.15,
        8,
        dt,
      );
      libraryItemCardRef.current.visible = s > 0.02;
    }

    // 6. CONTACT & CV OTTOMAN — Straight, Level, Centered & Large CV Clipboard + Direct Contact Card!
    const contactFocused = focusedZone === 'contact';
    if (clipboardRef.current) {
      const targetX = contactFocused ? -0.54 : -0.26;
      const targetY = contactFocused ? 1.42 + Math.sin(t * 1.5) * 0.01 : 0.652;
      const targetZ = contactFocused ? 0.06 : -0.02;
      const targetRotX = contactFocused ? Math.PI / 2 : 0;
      const targetRotY = contactFocused ? 0.06 : 0.12;
      const targetScale = contactFocused ? 1.32 : 1.0;

      clipboardRef.current.rotation.order = 'YXZ';
      clipboardRef.current.position.x = THREE.MathUtils.damp(clipboardRef.current.position.x, targetX, 8, dt);
      clipboardRef.current.position.y = THREE.MathUtils.damp(clipboardRef.current.position.y, targetY, 8, dt);
      clipboardRef.current.position.z = THREE.MathUtils.damp(clipboardRef.current.position.z, targetZ, 8, dt);
      clipboardRef.current.rotation.x = THREE.MathUtils.damp(clipboardRef.current.rotation.x, targetRotX, 8, dt);
      clipboardRef.current.rotation.y = THREE.MathUtils.damp(clipboardRef.current.rotation.y, targetRotY, 8, dt);
      clipboardRef.current.rotation.z = THREE.MathUtils.damp(clipboardRef.current.rotation.z, 0, 8, dt);
      const s = THREE.MathUtils.damp(clipboardRef.current.scale.x, targetScale, 8, dt);
      clipboardRef.current.scale.setScalar(s);
    }
    if (envelopeFlapRef.current) {
      envelopeFlapRef.current.rotation.x = THREE.MathUtils.damp(
        envelopeFlapRef.current.rotation.x,
        contactFocused ? -0.28 : 0,
        8,
        dt,
      );
    }
    if (contactLetterRef.current) {
      const s = THREE.MathUtils.damp(contactLetterRef.current.scale.x, contactFocused ? 1.08 : 0.001, 8, dt);
      contactLetterRef.current.scale.setScalar(s);
      contactLetterRef.current.position.x = THREE.MathUtils.damp(contactLetterRef.current.position.x, contactFocused ? 0.56 : 0.42, 8, dt);
      contactLetterRef.current.position.y = THREE.MathUtils.damp(
        contactLetterRef.current.position.y,
        contactFocused ? 1.42 + Math.sin(t * 1.5 + 0.8) * 0.01 : 0.72,
        8,
        dt,
      );
      contactLetterRef.current.position.z = THREE.MathUtils.damp(contactLetterRef.current.position.z, contactFocused ? 0.06 : 0.06, 8, dt);
      contactLetterRef.current.visible = s > 0.02;
    }
    if (sealGlowRef.current) {
      sealGlowRef.current.emissiveIntensity =
        (contactFocused || hoveredZone === 'contact' ? 1.0 : 0.35) + Math.sin(t * 2.2) * 0.12;
    }

    // 7. EASTER EGGS: Chair Spin & Coffee Mug Steam
    if (chairRef.current && Math.abs(chairSpinVel.current) > 0.01) {
      chairAngle.current += chairSpinVel.current * dt;
      chairSpinVel.current *= Math.pow(0.08, dt);
      chairRef.current.rotation.y = chairAngle.current;
    }
    if (steamGroupRef.current) {
      if (steamPulse.current > 0) steamPulse.current = Math.max(0, steamPulse.current - dt * 0.45);
      steamGroupRef.current.children.forEach((child, i) => {
        const phase = (t * 0.9 + i * 0.33) % 1;
        child.position.y = 0.08 + phase * 0.36;
        child.position.x = Math.sin(t * 2.5 + i * 2) * 0.025;
        child.scale.setScalar((0.5 + phase * 0.9) * (0.4 + steamPulse.current * 0.9));
        const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity = Math.sin(phase * Math.PI) * (0.22 + steamPulse.current * 0.45);
      });
    }
  });

  const palette = useMemo(
    () =>
      isLight
        ? {
            plinthDark: '#6f472b',
            plinthMid: '#8a5937',
            wallOuter: '#b67d52',
            wallCap: '#c48d61',
            wallInner: '#efe0cc',
            baseboard: '#9b6740',
            deskWood: '#c58b59',
            deskDark: '#9e683d',
            shelfWood: '#c99160',
            sofaWood: '#8d5835',
            sofaFabric: '#f3e7d7',
            pillowA: '#ecd9c2',
            pillowB: '#e3c7a7',
            pillowC: '#f7efe3',
            ottomanFabric: '#8792a6',
            chairFabric: '#d7ccc0',
            chairFrame: '#4a4644',
            curtain: '#f7ecdc',
            windowSky: '#ffdfad',
            windowGlow: '#ffd28e',
            plantLeafA: '#6f8b4e',
            plantLeafB: '#89a362',
            plantPot: '#d8b496',
            metal: '#c8cfd8',
            laptopBody: '#d4dae2',
            skateDeck: '#9f6338',
            lampShade: '#f8e6c8',
            envelope: '#fdf6eb',
          }
        : {
            plinthDark: '#261811',
            plinthMid: '#372318',
            wallOuter: '#4c3222',
            wallCap: '#5c3d2a',
            wallInner: '#2a2422',
            baseboard: '#3c271b',
            deskWood: '#6f482e',
            deskDark: '#523421',
            shelfWood: '#754d32',
            sofaWood: '#4f3220',
            sofaFabric: '#3f3a38',
            pillowA: '#544a44',
            pillowB: '#665447',
            pillowC: '#474345',
            ottomanFabric: '#3d485c',
            chairFabric: '#4c515c',
            chairFrame: '#1f242e',
            curtain: '#4a4340',
            windowSky: '#162542',
            windowGlow: '#38bdf8',
            plantLeafA: '#3f5935',
            plantLeafB: '#527044',
            plantPot: '#6c5242',
            metal: '#94a3b8',
            laptopBody: '#64748b',
            skateDeck: '#6e4228',
            lampShade: '#ffd89b',
            envelope: '#efe5d6',
          },
    [isLight],
  );

  const plantClusters = useMemo(
    () => [
      {
        pot: [-2.68, 3.44, 1.7] as [number, number, number],
        leaves: [
          [0.08, 0.14, 0.04, 0.14],
          [-0.04, 0.18, -0.06, 0.13],
          [0.14, 0.05, 0.1, 0.12],
          [0.18, -0.08, 0.12, 0.11],
          [0.2, -0.22, 0.06, 0.1],
          [0.18, -0.36, 0.12, 0.09],
          [0.14, -0.49, 0.04, 0.085],
          [0.12, -0.14, -0.1, 0.11],
          [0.16, -0.28, -0.14, 0.095],
          [0.15, -0.42, -0.09, 0.08],
          [0.06, 0.04, 0.16, 0.11],
          [0.08, -0.1, 0.2, 0.095],
        ] as Array<[number, number, number, number]>,
      },
      {
        pot: [-2.68, 3.44, -0.64] as [number, number, number],
        leaves: [
          [0.06, 0.16, 0.0, 0.14],
          [0.14, 0.08, -0.08, 0.13],
          [0.2, -0.05, -0.04, 0.11],
          [0.22, -0.2, 0.02, 0.105],
          [0.19, -0.35, -0.05, 0.095],
          [0.21, -0.5, 0.04, 0.085],
          [0.17, -0.64, -0.02, 0.075],
          [0.14, -0.12, 0.12, 0.11],
          [0.17, -0.26, 0.16, 0.095],
          [0.14, -0.4, 0.12, 0.08],
          [-0.02, 0.14, 0.1, 0.12],
        ] as Array<[number, number, number, number]>,
      },
    ],
    [],
  );

  const isSofaHighlighted = hoveredZone === 'about' || focusedZone === 'about';
  const isBookshelfHighlighted = hoveredZone === 'experience' || focusedZone === 'experience';
  const isDrawerHighlighted = hoveredZone === 'projects' || focusedZone === 'projects';
  const isLaptopHighlighted = hoveredZone === 'skills' || focusedZone === 'skills';
  const isContactHighlighted = hoveredZone === 'contact' || focusedZone === 'contact';
  const openBookCoverColor =
    (selectedLibraryItem && bookCoverColorMap[selectedLibraryItem]) || '#7c3aed';

  const initialIsLight = useRef(isLight).current;

  return (
    <group>
      {/* ═══════════════════════════════════════════════════════════════════════
          1. SOLID BEVELED BASE PLINTH & STEPPED FLOOR
         ═══════════════════════════════════════════════════════════════════════ */}
      <RoundedBox args={[7.0, 0.36, 7.0]} radius={0.07} smoothness={4} position={[0, -0.34, 0]} receiveShadow castShadow material={roomMats.plinthDark} />
      <RoundedBox args={[6.64, 0.24, 6.64]} radius={0.05} smoothness={4} position={[-0.14, -0.04, -0.14]} receiveShadow castShadow material={roomMats.plinthMid} />
      <RoundedBox args={[6.06, 0.18, 6.06]} radius={0.04} smoothness={3} position={[-0.17, 0.17, -0.17]} receiveShadow>
        <meshStandardMaterial ref={floorMatRef} map={floorTex} color={initialIsLight ? '#ffffff' : '#6c5b50'} roughness={0.68} metalness={0.04} />
      </RoundedBox>

      {/* Cozy Woven Area Rug */}
      <group position={[0.1, FLOOR_Y + 0.014, 0.22]}>
        <RoundedBox args={[3.35, 0.028, 3.25]} radius={0.012} smoothness={2} receiveShadow>
          <meshStandardMaterial ref={rugMatRef} map={rugTex} color={initialIsLight ? '#ffffff' : '#3f3b46'} roughness={0.95} metalness={0.0} />
        </RoundedBox>
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={roomMats.rugInset}>
          <planeGeometry args={[2.95, 2.85]} />
        </mesh>
      </group>

      {/* ═══════════════════════════════════════════════════════════════════════
          2. THICK CUTAWAY ARCHITECTURAL WALLS (Smooth Day ↔ Night Cross-Fade!)
         ═══════════════════════════════════════════════════════════════════════ */}
      <RoundedBox args={[0.36, 4.44, 6.42]} radius={0.04} smoothness={3} position={[-3.16, 2.06, -0.13]} castShadow receiveShadow material={roomMats.wallOuter} />
      <mesh position={[-2.97, 2.22, -0.06]} receiveShadow material={roomMats.wallInner}>
        <boxGeometry args={[0.025, 3.92, 5.84]} />
      </mesh>
      <mesh position={[-2.94, FLOOR_Y + 0.09, -0.06]} receiveShadow material={roomMats.baseboard}>
        <boxGeometry args={[0.05, 0.18, 5.82]} />
      </mesh>

      <RoundedBox args={[2.59, 4.44, 0.36]} radius={0.03} smoothness={3} position={[-2.045, 2.06, -3.16]} castShadow receiveShadow material={roomMats.wallOuter} />
      <RoundedBox args={[1.23, 4.44, 0.36]} radius={0.03} smoothness={3} position={[2.465, 2.06, -3.16]} castShadow receiveShadow material={roomMats.wallOuter} />
      <mesh position={[0.55, 0.68, -3.16]} castShadow receiveShadow material={roomMats.wallOuter}>
        <boxGeometry args={[2.62, 1.68, 0.36]} />
      </mesh>
      <mesh position={[0.55, 3.88, -3.16]} castShadow receiveShadow material={roomMats.wallOuter}>
        <boxGeometry args={[2.62, 0.8, 0.36]} />
      </mesh>

      <mesh position={[-1.86, 2.22, -2.97]} receiveShadow material={roomMats.wallInner}>
        <boxGeometry args={[2.22, 3.92, 0.025]} />
      </mesh>
      <mesh position={[2.35, 2.22, -2.97]} receiveShadow material={roomMats.wallInner}>
        <boxGeometry args={[1.0, 3.92, 0.025]} />
      </mesh>
      <mesh position={[0.55, 0.89, -2.97]} receiveShadow material={roomMats.wallInner}>
        <boxGeometry args={[2.62, 1.26, 0.025]} />
      </mesh>
      <mesh position={[0.55, 3.83, -2.97]} receiveShadow material={roomMats.wallInner}>
        <boxGeometry args={[2.62, 0.7, 0.025]} />
      </mesh>
      <mesh position={[-0.06, FLOOR_Y + 0.09, -2.94]} receiveShadow material={roomMats.baseboard}>
        <boxGeometry args={[5.82, 0.18, 0.05]} />
      </mesh>

      <RoundedBox args={[0.42, 0.14, 6.46]} radius={0.03} smoothness={3} position={[-3.16, 4.32, -0.13]} castShadow receiveShadow material={roomMats.wallCap} />
      <RoundedBox args={[6.46, 0.14, 0.42]} radius={0.03} smoothness={3} position={[-0.13, 4.32, -3.16]} castShadow receiveShadow material={roomMats.wallCap} />

      {/* ═══════════════════════════════════════════════════════════════════════
          3. RECESSED WINDOW + ULTRA-SLOW ANIMATED DAY ↔ NIGHT CURTAINS
         ═══════════════════════════════════════════════════════════════════════ */}
      <group position={[0.55, 2.5, -3.12]}>
        <mesh position={[0, 0, -0.18]} material={roomMats.windowSky}>
          <planeGeometry args={[2.56, 1.92]} />
        </mesh>
        <RoundedBox args={[2.76, 0.1, 0.42]} radius={0.02} position={[0, -0.98, 0.04]} castShadow receiveShadow material={roomMats.deskWood} />
        <mesh position={[0, 0.96, 0.02]} material={roomMats.deskWood}>
          <boxGeometry args={[2.68, 0.08, 0.36]} />
        </mesh>
        <mesh position={[-1.3, 0, 0.02]} material={roomMats.deskWood}>
          <boxGeometry args={[0.08, 1.96, 0.36]} />
        </mesh>
        <mesh position={[1.3, 0, 0.02]} material={roomMats.deskWood}>
          <boxGeometry args={[0.08, 1.96, 0.36]} />
        </mesh>
        <mesh position={[0, 0, -0.06]} material={roomMats.deskWood}>
          <boxGeometry args={[0.06, 1.9, 0.08]} />
        </mesh>
        <mesh position={[0, 0.05, -0.06]} material={roomMats.deskWood}>
          <boxGeometry args={[2.56, 0.05, 0.08]} />
        </mesh>
        {[0.82, 0.68, 0.54, 0.4, 0.26, 0.12].map((by, idx) => (
          <mesh key={`blind-${idx}`} position={[0, by, -0.01]} rotation={[0.35, 0, 0]} material={roomMats.curtain}>
            <boxGeometry args={[2.46, 0.05, 0.02]} />
          </mesh>
        ))}
        <mesh position={[0, 1.12, 0.26]} rotation={[0, 0, Math.PI / 2]} material={roomMats.deskDark}>
          <cylinderGeometry args={[0.026, 0.026, 3.04, 14]} />
        </mesh>
        {[-1.52, 1.52].map((fx) => (
          <mesh key={`finial-${fx}`} position={[fx, 1.12, 0.26]} material={roomMats.deskDark}>
            <sphereGeometry args={[0.05, 12, 12]} />
          </mesh>
        ))}

        {/* Slow Animated Left & Right Curtains (initial position/scale only — animated purely in useFrame!) */}
        <group
          ref={leftCurtainRef}
          position={[initialIsLight ? -1.18 : -0.6, 0.02, 0.26]}
          scale={[initialIsLight ? 0.96 : 2.22, 1, 1]}
        >
          {[-0.18, -0.06, 0.06, 0.18].map((px, pi) => (
            <mesh key={`lpleat-${pi}`} position={[px, 0, pi % 2 === 0 ? 0.025 : -0.02]} castShadow receiveShadow material={roomMats.curtain}>
              <cylinderGeometry args={[0.078, 0.092, 2.18, 12]} />
            </mesh>
          ))}
        </group>
        <group
          ref={rightCurtainRef}
          position={[initialIsLight ? 1.18 : 0.6, 0.02, 0.26]}
          scale={[initialIsLight ? 0.96 : 2.22, 1, 1]}
        >
          {[-0.18, -0.06, 0.06, 0.18].map((px, pi) => (
            <mesh key={`rpleat-${pi}`} position={[px, 0, pi % 2 === 0 ? 0.025 : -0.02]} castShadow receiveShadow material={roomMats.curtain}>
              <cylinderGeometry args={[0.078, 0.092, 2.18, 12]} />
            </mesh>
          ))}
        </group>

        <mesh ref={sunbeamRef} position={[0, -0.35, 1.25]} rotation={[-0.58, 0, 0]}>
          <boxGeometry args={[2.0, 2.6, 0.08]} />
          <meshBasicMaterial color="#ffe3ad" transparent opacity={initialIsLight ? 0.13 : 0} depthWrite={false} />
        </mesh>
      </group>

      {/* ═══════════════════════════════════════════════════════════════════════
          4. INTERACTIVE 3-LAYER PERSONAL LIBRARY WITH REAL 3D OPENING BOOKS!
         ═══════════════════════════════════════════════════════════════════════ */}
      <group
        onPointerOver={(e) => {
          e.stopPropagation();
          onHoverZone?.('experience');
        }}
        onPointerOut={() => onHoverZone?.(null)}
        onClick={(e) => {
          e.stopPropagation();
          if (focusedZone !== 'experience') onSelectObject?.('experience');
        }}
      >
        <mesh position={[-2.63, 1.9, -2.9]} castShadow receiveShadow material={roomMats.shelfWood}>
          <boxGeometry args={[0.64, 3.28, 0.08]} />
        </mesh>
        <mesh position={[-2.63, 1.9, -0.99]} castShadow receiveShadow material={roomMats.shelfWood}>
          <boxGeometry args={[0.64, 3.28, 0.08]} />
        </mesh>
        <RoundedBox args={[0.62, 1.06, 1.96]} radius={0.03} position={[-2.63, FLOOR_Y + 0.53, -1.94]} castShadow receiveShadow material={roomMats.deskWood} />
        {[1.64, 2.24, 2.84, 3.5].map((sy, idx) => (
          <RoundedBox key={`bshelf-${idx}`} args={[0.66, 0.08, 1.98]} radius={0.02} position={[-2.63, sy, -1.94]} castShadow receiveShadow material={roomMats.shelfWood} />
        ))}

        {/* SHELF 1: WORK EXP & INTERNSHIPS — Small background-free wood-lip text */}
        <mesh position={[-2.292, 2.84, -1.94]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.64, 0.068]} />
          <meshBasicMaterial map={workSignTex} transparent depthWrite={false} />
        </mesh>

        {workBooks.map((bk, bi) => (
          <group
            key={bk.id}
            ref={(el) => {
              workBookRefs.current[bk.id] = el;
            }}
            onClick={(e) => {
              e.stopPropagation();
              toggleLibraryItem(bk.id);
            }}
          >
            <RoundedBox args={[0.42, bk.h, bk.thickness]} radius={0.018} position={[-2.58, 2.88 + bk.h / 2, bk.z]} castShadow receiveShadow>
              <meshStandardMaterial color={bk.color} roughness={0.62} />
            </RoundedBox>
            <mesh position={[-2.365, 2.88 + bk.h / 2, bk.z]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[bk.thickness - 0.03, bk.h - 0.03]} />
              <meshStandardMaterial map={workSpineTextures[bi]} emissive="#ffffff" emissiveMap={workSpineTextures[bi]} emissiveIntensity={0.25} roughness={0.45} />
            </mesh>
          </group>
        ))}

        {/* SHELF 2: EDUCATION — Small background-free wood-lip text */}
        <mesh position={[-2.292, 2.24, -1.94]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.64, 0.068]} />
          <meshBasicMaterial map={eduSignTex} transparent depthWrite={false} />
        </mesh>

        {/* EXPERIENCE SHELF TOP SHOWCASE: Golden Trophy + Graduation Hat + Framed Certificate & Scroll */}
        {/* 1. Golden Championship Trophy Cup (Left — Honours & Awards) */}
        <group
          ref={topTrophyRef}
          position={[-2.58, 3.54, -2.56]}
          rotation={[0, 0.35, 0]}
          onClick={(e) => {
            e.stopPropagation();
            toggleLibraryItem('honours-trophy');
          }}
        >
          {/* Stepped Mahogany Pedestal + Brass Engraved Nameplate */}
          <RoundedBox args={[0.25, 0.06, 0.25]} radius={0.012} position={[0, 0.03, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#2b1b12" roughness={0.5} />
          </RoundedBox>
          <RoundedBox args={[0.19, 0.075, 0.19]} radius={0.01} position={[0, 0.095, 0]} castShadow>
            <meshStandardMaterial color="#3c2416" roughness={0.48} />
          </RoundedBox>
          <mesh position={[0.097, 0.095, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.13, 0.045]} />
            <meshStandardMaterial color="#f5c451" roughness={0.28} metalness={0.85} />
          </mesh>
          {/* Flared Golden Stem & Ring Collar */}
          <mesh position={[0, 0.165, 0]} castShadow>
            <cylinderGeometry args={[0.058, 0.082, 0.04, 18]} />
            <meshStandardMaterial color="#eab308" roughness={0.26} metalness={0.86} />
          </mesh>
          <mesh position={[0, 0.23, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.044, 0.11, 16]} />
            <meshStandardMaterial color="#f5c451" roughness={0.24} metalness={0.88} />
          </mesh>
          {/* Sculpted Championship Golden Cup Bowl */}
          <mesh position={[0, 0.37, 0]} castShadow>
            <cylinderGeometry args={[0.135, 0.064, 0.22, 22]} />
            <meshStandardMaterial
              color="#fbbf24"
              emissive="#f59e0b"
              emissiveIntensity={selectedLibraryItem === 'honours-trophy' ? 0.65 : isBookshelfHighlighted ? 0.28 : 0.14}
              roughness={0.22}
              metalness={0.88}
            />
          </mesh>
          {/* Polished Rim & Inner Cup Recess */}
          <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.132, 0.012, 10, 24]} />
            <meshStandardMaterial color="#fde047" roughness={0.2} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.478, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.122, 20]} />
            <meshStandardMaterial color="#854d0e" roughness={0.45} metalness={0.65} />
          </mesh>
          {/* Twin Ornate Curved Handles */}
          {[-0.145, 0.145].map((hx, hi) => (
            <mesh key={`top-th-${hi}`} position={[hx, 0.38, 0]} rotation={[0, 0, hi === 0 ? 0.15 : -0.15]} castShadow>
              <torusGeometry args={[0.056, 0.013, 10, 18]} />
              <meshStandardMaterial color="#fbbf24" roughness={0.24} metalness={0.88} />
            </mesh>
          ))}
          {/* Crowning Golden Star Emblem */}
          <mesh position={[0, 0.37, 0.112]} rotation={[0, 0, Math.PI / 4]}>
            <octahedronGeometry args={[0.03, 0]} />
            <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={0.55} roughness={0.2} metalness={0.85} />
          </mesh>
        </group>

        {/* 2. Graduation Cap (Center — Education) */}
        <group
          ref={gradCapRef}
          position={[-2.58, 3.56, -1.94]}
          rotation={[0, 0.32, 0]}
          onClick={(e) => {
            e.stopPropagation();
            toggleLibraryItem(topEduEntry?.id || 'bca');
          }}
        >
          <mesh position={[0, 0.1, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.27, 0.18, 20]} />
            <meshStandardMaterial color="#181e2c" roughness={0.72} />
          </mesh>
          <RoundedBox args={[0.64, 0.04, 0.64]} radius={0.01} position={[0, 0.21, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <meshStandardMaterial color="#1e2538" roughness={0.68} />
          </RoundedBox>
          <mesh position={[0, 0.24, 0]}>
            <sphereGeometry args={[0.035, 10, 10]} />
            <meshStandardMaterial color="#f5a623" roughness={0.35} metalness={0.65} />
          </mesh>
          <mesh position={[0.18, 0.22, 0.14]} rotation={[0, 0, -0.5]}>
            <cylinderGeometry args={[0.012, 0.012, 0.34, 8]} />
            <meshStandardMaterial color="#f5a623" roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh position={[0.31, 0.08, 0.24]} castShadow>
            <cylinderGeometry args={[0.024, 0.032, 0.16, 10]} />
            <meshStandardMaterial color="#f5a623" emissive="#f5a623" emissiveIntensity={isBookshelfHighlighted ? 0.55 : 0.15} roughness={0.4} metalness={0.55} />
          </mesh>
        </group>

        {/* 3. Framed Gold Certificate & Rolled Ribboned Diploma Scroll (Right — Certificates & Career) */}
        <group
          ref={topCertRef}
          position={[-2.58, 3.54, -1.32]}
          rotation={[0, Math.PI / 2 - 0.14, 0]}
          onClick={(e) => {
            e.stopPropagation();
            toggleLibraryItem('honours-certs');
          }}
        >
          {/* Mahogany Display Easel Base & Rear Prop Leg */}
          <RoundedBox args={[0.38, 0.026, 0.18]} radius={0.008} position={[0, 0.013, -0.02]} castShadow receiveShadow>
            <meshStandardMaterial color="#3b2314" roughness={0.55} />
          </RoundedBox>
          <mesh position={[0, 0.16, -0.1]} rotation={[0.36, 0, 0]} castShadow>
            <boxGeometry args={[0.04, 0.32, 0.022]} />
            <meshStandardMaterial color="#3b2314" roughness={0.55} />
          </mesh>
          {/* Angled Gold-Trimmed Museum Certificate Plaque */}
          <group position={[0, 0.23, -0.01]} rotation={[-0.16, 0, 0]}>
            <RoundedBox args={[0.46, 0.36, 0.034]} radius={0.012} castShadow receiveShadow>
              <meshStandardMaterial color="#3b2314" roughness={0.48} />
            </RoundedBox>
            <mesh position={[0, 0, 0.018]}>
              <planeGeometry args={[0.42, 0.32]} />
              <meshStandardMaterial
                color="#d4af37"
                emissive="#f59e0b"
                emissiveIntensity={selectedLibraryItem === 'honours-certs' ? 0.5 : isBookshelfHighlighted ? 0.25 : 0.1}
                roughness={0.3}
                metalness={0.8}
              />
            </mesh>
            <mesh position={[0, 0, 0.021]}>
              <planeGeometry args={[0.39, 0.29]} />
              <meshStandardMaterial
                map={topCertTex}
                emissive="#ffffff"
                emissiveMap={topCertTex}
                emissiveIntensity={isLight ? 0.22 : 0.42}
                roughness={0.45}
              />
            </mesh>
          </group>
          {/* Rolled Parchment Diploma Scroll tied with Crimson Silk Ribbon in front */}
          <group position={[0.02, 0.048, 0.125]} rotation={[0, 0.12, Math.PI / 2]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.042, 0.042, 0.38, 18]} />
              <meshStandardMaterial color="#fbf3e2" roughness={0.74} />
            </mesh>
            {/* Hollow scroll ends */}
            {[-0.191, 0.191].map((ey, ei) => (
              <mesh key={`scroll-end-${ei}`} position={[0, ey, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.024, 14]} />
                <meshStandardMaterial color="#d4c19e" roughness={0.85} />
              </mesh>
            ))}
            {/* Crimson Ribbon Band & Bow */}
            <mesh>
              <cylinderGeometry args={[0.046, 0.046, 0.056, 18]} />
              <meshStandardMaterial color="#be123c" roughness={0.48} />
            </mesh>
            <mesh position={[0.044, 0, 0.01]} rotation={[0, 0.3, 0]}>
              <sphereGeometry args={[0.018, 10, 10]} />
              <meshStandardMaterial color="#e11d48" roughness={0.45} />
            </mesh>
          </group>
        </group>

        <group
          ref={eduBcaRef}
          position={[-2.58, 2.5, stackedEduEntries.length > 4 ? -2.5 : -2.36]}
          rotation={[0, Math.PI / 2 - 0.1, -0.12]}
          scale={stackedEduEntries.length > 4 ? 0.8 : 0.88}
          onClick={(e) => {
            e.stopPropagation();
            toggleLibraryItem(topEduEntry?.id || 'bca');
          }}
        >
          <RoundedBox args={[0.72, 0.48, 0.045]} radius={0.014} castShadow>
            <meshStandardMaterial color="#b4833e" emissive="#38bdf8" emissiveIntensity={selectedLibraryItem === (topEduEntry?.id || 'bca') ? 0.35 : 0} roughness={0.38} metalness={0.58} />
          </RoundedBox>
          <mesh position={[0, 0, 0.025]}>
            <planeGeometry args={[0.64, 0.4]} />
            <meshStandardMaterial color="#fcf7ec" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.02, 0.028]}>
            <planeGeometry args={[0.58, 0.12]} />
            <meshStandardMaterial map={topEduPlaqueTex} emissive="#ffffff" emissiveMap={topEduPlaqueTex} emissiveIntensity={0.35} />
          </mesh>
        </group>

        {stackedEduEntries.map((edu, ei) => {
          const twoStacks = stackedEduEntries.length > 4;
          const stackCol = twoStacks && ei >= 4 ? 1 : 0;
          const idxInCol = twoStacks ? ei % 4 : ei;
          const colCount = twoStacks ? (stackCol === 0 ? 4 : stackedEduEntries.length - 4) : stackedEduEntries.length;
          const stackH = Math.min(0.135, Math.max(0.088, 0.46 / Math.max(1, colCount)));
          const bookWidthZ = twoStacks ? 0.48 : 0.58;
          const zPos = twoStacks ? (stackCol === 0 ? -1.84 : -1.3) : -1.48;
          const yPos = 2.33 + idxInCol * (stackH + 0.012);
          return (
            <group
              key={edu.id}
              ref={(el) => {
                eduBookRefs.current[edu.id] = el;
              }}
              position={[-2.56, yPos, zPos]}
              onClick={(e) => {
                e.stopPropagation();
                toggleLibraryItem(edu.id);
              }}
            >
              <RoundedBox args={[0.4, stackH, bookWidthZ]} radius={0.015} castShadow>
                <meshStandardMaterial color={EDU_BOOK_COLORS[ei % EDU_BOOK_COLORS.length]} roughness={0.65} />
              </RoundedBox>
              <mesh position={[0.204, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[bookWidthZ - 0.04, stackH - 0.024]} />
                <meshStandardMaterial map={stackedEduSpineTextures[ei]} emissive="#ffffff" emissiveMap={stackedEduSpineTextures[ei]} emissiveIntensity={0.35} />
              </mesh>
            </group>
          );
        })}

        {/* SHELF 3: HONOURS & CERTIFICATES — Dynamically Auto-Scaled Trophies, Medals & Certificate Scrolls! */}
        <mesh position={[-2.292, 1.64, -1.94]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.64, 0.068]} />
          <meshBasicMaterial map={honoursSignTex} transparent depthWrite={false} />
        </mesh>

        {honourShelfItems.map((item) => {
          const isPicked = selectedLibraryItem === item.id;
          const baseY = item.kind === 'medal' ? 1.8 : item.kind === 'scroll' ? 1.74 : 1.68;
          const restRy = item.kind === 'medal' ? Math.PI / 2 : item.kind === 'scroll' ? 0.14 : 0;
          return (
            <group
              key={item.id}
              ref={(el) => {
                honourItemRefs.current[item.id] = el;
              }}
              position={[-2.5 + item.xOffset, baseY, item.z]}
              rotation={[0, restRy, 0]}
              scale={item.scale}
              onClick={(e) => {
                e.stopPropagation();
                toggleLibraryItem(item.id);
              }}
            >
              {item.kind === 'trophy' && (
                <>
                  <mesh position={[0, 0.045, 0]} castShadow>
                    <boxGeometry args={[0.16, 0.09, 0.16]} />
                    <meshStandardMaterial color="#271c15" roughness={0.55} />
                  </mesh>
                  <mesh position={[0, 0.145, 0]} castShadow>
                    <cylinderGeometry args={[0.028, 0.044, 0.11, 14]} />
                    <meshStandardMaterial color="#f5b83d" roughness={0.28} metalness={0.82} />
                  </mesh>
                  <mesh position={[0, 0.275, 0]} castShadow>
                    <cylinderGeometry args={[0.105, 0.058, 0.17, 18]} />
                    <meshStandardMaterial
                      color="#fbbf24"
                      emissive="#f59e0b"
                      emissiveIntensity={isPicked ? 0.7 : 0.14}
                      roughness={0.24}
                      metalness={0.86}
                    />
                  </mesh>
                  {[-0.105, 0.105].map((hx) => (
                    <mesh key={`th-${hx}`} position={[hx, 0.275, 0]}>
                      <torusGeometry args={[0.04, 0.011, 8, 14]} />
                      <meshStandardMaterial color="#fbbf24" roughness={0.25} metalness={0.85} />
                    </mesh>
                  ))}
                </>
              )}

              {item.kind === 'medal' && (
                <>
                  <mesh position={[-0.036, 0.135, 0]} rotation={[0, 0, -0.24]}>
                    <boxGeometry args={[0.036, 0.21, 0.014]} />
                    <meshStandardMaterial color={item.ribbonColor} roughness={0.7} />
                  </mesh>
                  <mesh position={[0.036, 0.135, 0]} rotation={[0, 0, 0.24]}>
                    <boxGeometry args={[0.036, 0.21, 0.014]} />
                    <meshStandardMaterial color={item.ribbonColor} roughness={0.7} />
                  </mesh>
                  <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <cylinderGeometry args={[0.105, 0.105, 0.032, 22]} />
                    <meshStandardMaterial
                      color="#fbbf24"
                      emissive="#f59e0b"
                      emissiveIntensity={isPicked ? 0.72 : 0.16}
                      roughness={0.22}
                      metalness={0.88}
                    />
                  </mesh>
                </>
              )}

              {item.kind === 'scroll' && (
                <>
                  <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.055, 0.055, 0.36, 18]} />
                    <meshStandardMaterial
                      color="#fcf5e5"
                      emissive="#f5a623"
                      emissiveIntensity={isPicked ? 0.32 : 0}
                      roughness={0.72}
                    />
                  </mesh>
                  <mesh rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.061, 0.061, 0.068, 18]} />
                    <meshStandardMaterial color={item.ribbonColor} roughness={0.48} />
                  </mesh>
                </>
              )}
            </group>
          );
        })}

        <group
          position={[-2.18, FLOOR_Y + 0.28, -1.08]}
          rotation={[0, 0.36, 0]}
          onClick={(e) => {
            e.stopPropagation();
            toggleLibraryItem('blackboard');
          }}
        >
          <RoundedBox args={[0.18, 0.52, 0.68]} radius={0.03} castShadow receiveShadow>
            <meshStandardMaterial color="#5c351e" roughness={0.58} metalness={0.1} />
          </RoundedBox>
          <mesh position={[0, 0.3, 0]} castShadow>
            <torusGeometry args={[0.09, 0.018, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#3c2010" roughness={0.5} />
          </mesh>
          <mesh position={[0.095, 0.08, 0]}>
            <boxGeometry args={[0.02, 0.07, 0.09]} />
            <meshStandardMaterial color="#e0ad4f" roughness={0.3} metalness={0.75} />
          </mesh>
        </group>

        {/* 📖 PHYSICAL 3D OPENING HARDCOVER BOOK (for Work Exp & Education Books!) */}
        <group
          ref={openLibBookRef}
          position={[-0.74, 2.48, -2.28]}
          rotation={[0.06, 0.36, 0]}
          scale={[0.001, 0.001, 0.001]}
          visible={false}
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          {/* Central Leather Book Spine */}
          <RoundedBox args={[0.1, 1.38, 0.07]} radius={0.025} position={[0, 0, -0.02]} castShadow>
            <meshStandardMaterial color={openBookCoverColor} roughness={0.55} />
          </RoundedBox>

          {/* Left Hinged Hardcover + Left Printed Page (opens smoothly from closed!) */}
          <group ref={libLeftCoverRef} position={[-0.03, 0, 0]} rotation={[0, 1.48, 0]}>
            <RoundedBox args={[0.98, 1.38, 0.045]} radius={0.02} position={[-0.49, 0, -0.025]} castShadow>
              <meshStandardMaterial color={openBookCoverColor} roughness={0.58} />
            </RoundedBox>
            <RoundedBox args={[0.92, 1.3, 0.038]} radius={0.008} position={[-0.47, 0, 0.012]}>
              <meshStandardMaterial color="#f6efe2" roughness={0.85} />
            </RoundedBox>
            {libBookLeftTex && (
              <mesh position={[-0.47, 0, 0.034]}>
                <planeGeometry args={[0.88, 1.24]} />
                <meshStandardMaterial
                  map={libBookLeftTex}
                  emissive="#ffffff"
                  emissiveMap={libBookLeftTex}
                  emissiveIntensity={0.44}
                  roughness={0.52}
                />
              </mesh>
            )}
          </group>

          {/* Right Hinged Hardcover + Right Printed Page (opens smoothly from closed!) */}
          <group ref={libRightCoverRef} position={[0.03, 0, 0]} rotation={[0, -1.48, 0]}>
            <RoundedBox args={[0.98, 1.38, 0.045]} radius={0.02} position={[0.49, 0, -0.025]} castShadow>
              <meshStandardMaterial color={openBookCoverColor} roughness={0.58} />
            </RoundedBox>
            <RoundedBox args={[0.92, 1.3, 0.038]} radius={0.008} position={[0.47, 0, 0.012]}>
              <meshStandardMaterial color="#f6efe2" roughness={0.85} />
            </RoundedBox>
            {libBookRightTex && (
              <mesh position={[0.47, 0, 0.034]}>
                <planeGeometry args={[0.88, 1.24]} />
                <meshStandardMaterial
                  map={libBookRightTex}
                  emissive="#ffffff"
                  emissiveMap={libBookRightTex}
                  emissiveIntensity={0.44}
                  roughness={0.52}
                />
              </mesh>
            )}
          </group>
        </group>

        {/* Non-book Single-Item Plaque (BCA Diploma, Trophy, Medal, Scroll) */}
        <group
          ref={libraryItemCardRef}
          position={[-0.74, 2.48, -2.35]}
          rotation={[0, 0.38, 0]}
          scale={[0.001, 0.001, 0.001]}
          visible={false}
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <RoundedBox args={[1.96, 1.32, 0.05]} radius={0.028} smoothness={4} castShadow>
            <meshStandardMaterial color={isLight ? '#f4efe7' : '#131d33'} roughness={0.32} metalness={0.25} />
          </RoundedBox>
          {libraryItemCardTex && (
            <mesh position={[0, 0, 0.028]}>
              <planeGeometry args={[1.88, 1.24]} />
              <meshStandardMaterial
                map={libraryItemCardTex}
                emissive="#ffffff"
                emissiveMap={libraryItemCardTex}
                emissiveIntensity={isLight ? 0.26 : 0.65}
                roughness={0.4}
              />
            </mesh>
          )}
        </group>
      </group>

      {/* Overhead Floating Wall Shelf above PC Monitor — Realistic Sports & Gaming Collectibles! */}
      <group>
        <RoundedBox args={[0.48, 0.08, 2.66]} radius={0.02} position={[-2.71, 3.24, 0.54]} castShadow receiveShadow material={roomMats.shelfWood} />
        {[-0.4, 1.48].map((bz) => (
          <mesh key={`brk-${bz}`} position={[-2.82, 3.12, bz]} material={roomMats.deskDark}>
            <boxGeometry args={[0.24, 0.18, 0.04]} />
          </mesh>
        ))}

        {/* 1 & 4. Sculpted Realistic CR7 Mercurial Football Boots + LeBron Signature Basketball Shoes + Brushed-Metal Photo Frames! */}
        <AthleteShelfShowcase isLight={isLight} />

        {/* 2. Realistic RGB Mechanical Gaming Keyboard on Display Stand */}
        <group position={[-2.68, 3.28, 0.6]} rotation={[0, Math.PI / 2, 0]}>
          {/* Mini Display Stand Cradles */}
          {[-0.14, 0.14].map((sx) => (
            <RoundedBox key={`kbstand-${sx}`} args={[0.03, 0.09, 0.1]} radius={0.006} position={[sx, 0.045, -0.02]} castShadow>
              <meshStandardMaterial color="#1f2430" roughness={0.45} metalness={0.5} />
            </RoundedBox>
          ))}
          {/* Angled Mechanical TKL Keyboard */}
          <group position={[0, 0.12, 0.02]} rotation={[-0.58, 0, 0]}>
            <RoundedBox args={[0.42, 0.155, 0.026]} radius={0.008} castShadow>
              <meshStandardMaterial color="#141822" roughness={0.38} metalness={0.55} />
            </RoundedBox>
            {/* Glowing RGB Underglow Edge Strip */}
            <mesh position={[0, -0.078, 0.004]}>
              <boxGeometry args={[0.41, 0.01, 0.016]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.35} />
            </mesh>
            {/* Sculpted Keycap Rows + Red WASD & Cyan Esc/Enter Gaming Keys */}
            {[-0.042, -0.012, 0.018, 0.048].map((ky, ri) => (
              <mesh key={`gkb-row-${ri}`} position={[0, ky, 0.018]}>
                <boxGeometry args={[0.37, 0.02, 0.012]} />
                <meshStandardMaterial color={ri % 2 === 0 ? '#272f40' : '#333d52'} roughness={0.55} />
              </mesh>
            ))}
            <mesh position={[-0.115, 0.018, 0.021]}>
              <boxGeometry args={[0.055, 0.046, 0.01]} />
              <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={0.65} />
            </mesh>
            <mesh position={[0.145, -0.012, 0.021]}>
              <boxGeometry args={[0.046, 0.022, 0.01]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.7} />
            </mesh>
          </group>
        </group>

        {/* 3. Pro RGB Gaming Headset on Matte Black Stand */}
        <group position={[-2.68, 3.28, 0.25]} rotation={[0, Math.PI / 2 - 0.15, 0]}>
          <mesh position={[0, 0.012, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.085, 0.024, 18]} />
            <meshStandardMaterial color="#141822" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.15, -0.01]} castShadow>
            <cylinderGeometry args={[0.011, 0.011, 0.28, 10]} />
            <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.75} />
          </mesh>
          {/* Padded Arched Gaming Headband */}
          <mesh position={[0, 0.255, 0]} castShadow>
            <torusGeometry args={[0.088, 0.018, 12, 24, Math.PI]} />
            <meshStandardMaterial color="#181c26" roughness={0.55} />
          </mesh>
          {/* Over-Ear Cushioned Cups + Glowing RGB LED Rings */}
          {[-0.088, 0.088].map((ex) => (
            <group key={`gcup-${ex}`} position={[ex, 0.205, 0]} rotation={[0, 0, Math.PI / 2]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.06, 0.06, 0.048, 18]} />
                <meshStandardMaterial color="#1e2433" roughness={0.45} metalness={0.35} />
              </mesh>
              <mesh position={[0, ex > 0 ? 0.026 : -0.026, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.042, 0.006, 8, 20]} />
                <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.4} />
              </mesh>
            </group>
          ))}
          {/* Curved Gaming Boom Microphone */}
          <mesh position={[-0.095, 0.155, 0.055]} rotation={[0.85, 0, 0.25]}>
            <cylinderGeometry args={[0.005, 0.004, 0.12, 8]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
        </group>
      </group>

      {/* Lush Stylized Trailing Potted Plants */}
      {plantClusters.map((plant, pIdx) => (
        <group key={`plant-${pIdx}`} position={plant.pot}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.14, 0.11, 0.24, 16]} />
            <meshStandardMaterial color={palette.plantPot} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.11, 0]}>
            <cylinderGeometry args={[0.125, 0.125, 0.03, 16]} />
            <meshStandardMaterial color="#3d281b" roughness={0.95} />
          </mesh>
          {plant.leaves.map(([lx, ly, lz, r], lIdx) => (
            <mesh
              key={`leaf-${lIdx}`}
              position={[lx, ly, lz]}
              rotation={[0.35 + lIdx * 0.25, lIdx * 0.7, -0.25 + (lIdx % 3) * 0.2]}
              scale={[1.18, 0.58, 0.96]}
              castShadow
            >
              <dodecahedronGeometry args={[r, 1]} />
              <meshStandardMaterial color={lIdx % 2 === 0 ? palette.plantLeafA : palette.plantLeafB} roughness={0.85} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ═══════════════════════════════════════════════════════════════════════
          5. DEVELOPER DESK: PROJECTS DRAWER + SKILLS SHOWCASE (No Hover!)
         ═══════════════════════════════════════════════════════════════════════ */}
      <group>
        <RoundedBox args={[1.26, 0.1, 2.92]} radius={0.025} smoothness={3} position={[-2.31, 1.33, 0.62]} castShadow receiveShadow material={roomMats.deskWood} />
        <RoundedBox args={[1.18, 1.06, 0.1]} radius={0.02} position={[-2.31, FLOOR_Y + 0.53, 2.0]} castShadow receiveShadow material={roomMats.deskDark} />

        {/* 🖥️ Full-Tower RGB Gaming PC (CPU) tucked neatly under the right side of the desk (almost touching the underside!) */}
        <GamingCpuTower position={[-2.24, FLOOR_Y, 0.2]} isLight={isLight} scale={1.66} />

        {/* MULTI-DRAWER PROJECTS CABINET (6 Projects Max per Drawer -> Drawers 1, 2 & 3 Open Dynamically!) */}
        <group
          onClick={(e) => {
            e.stopPropagation();
            if (focusedZone !== 'projects') onSelectObject?.('projects');
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            onHoverZone?.('projects');
          }}
          onPointerOut={() => onHoverZone?.(null)}
        >
          <RoundedBox args={[1.16, 1.06, 0.74]} radius={0.025} position={[-2.31, FLOOR_Y + 0.53, -0.44]} castShadow receiveShadow>
            <meshStandardMaterial color={palette.deskDark} roughness={0.7} />
          </RoundedBox>

          {DRAWER_Y_LEVELS.map((dy, dIdx) => {
            const drawerProjs = projectDrawers[dIdx] || [];
            const hasProjects = drawerProjs.length > 0;
            const isDrawerActive =
              focusedZone === 'projects' &&
              Math.min(2, Math.floor(activeProjectIndex / PROJECTS_PER_DRAWER)) === dIdx;
            const folderStep =
              drawerProjs.length > 1
                ? Math.min(0.088, 0.44 / (drawerProjs.length - 1))
                : 0;

            return (
              <group
                key={`proj-drawer-${dIdx}`}
                ref={(el) => {
                  drawerRefs.current[dIdx] = el;
                }}
                position={[dIdx === 0 ? 0.14 : 0, dy, 0]}
                onClick={(e) => {
                  e.stopPropagation();
                  if (hasProjects) {
                    const startIdx = dIdx * PROJECTS_PER_DRAWER;
                    const endIdx = startIdx + drawerProjs.length - 1;
                    if (activeProjectIndex < startIdx || activeProjectIndex > endIdx) {
                      onSelectProjectIndex?.(startIdx);
                    }
                  }
                  if (focusedZone !== 'projects') onSelectObject?.('projects');
                }}
              >
                {/* Sliding Drawer Interior Tray */}
                <mesh position={[-2.04, -0.08, -0.44]} castShadow>
                  <boxGeometry args={[0.64, 0.16, 0.6]} />
                  <meshStandardMaterial color={palette.deskDark} roughness={0.75} />
                </mesh>

                {/* Up to 6 Color-Coded Project Folders inside this Drawer */}
                {drawerProjs.map((proj, slotIdx) => {
                  const globalIdx = dIdx * PROJECTS_PER_DRAWER + slotIdx;
                  const col = FOLDER_COLORS[globalIdx % FOLDER_COLORS.length];
                  const isSelected = globalIdx === activeProjectIndex;
                  return (
                    <group
                      key={proj.id}
                      ref={(el) => {
                        folderRefs.current[globalIdx] = el;
                      }}
                      position={[-1.8 - slotIdx * folderStep, 0.01, -0.44]}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectProjectIndex?.(globalIdx);
                        if (focusedZone !== 'projects') onSelectObject?.('projects');
                      }}
                    >
                      <mesh castShadow>
                        <boxGeometry args={[0.055, isSelected ? 0.24 : 0.19, 0.54]} />
                        <meshStandardMaterial
                          color={col}
                          emissive={col}
                          emissiveIntensity={
                            isSelected && focusedZone === 'projects'
                              ? 0.55
                              : isDrawerHighlighted
                                ? 0.25
                                : 0.08
                          }
                          roughness={0.48}
                        />
                      </mesh>
                      <mesh position={[0.015, 0.02, 0]}>
                        <boxGeometry args={[0.012, 0.16, 0.44]} />
                        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
                      </mesh>
                    </group>
                  );
                })}

                {/* Drawer Front Panel + Metallic Pull Handle */}
                <group position={[-1.72, 0, -0.44]}>
                  <RoundedBox args={[0.045, 0.27, 0.66]} radius={0.01} castShadow>
                    <meshStandardMaterial
                      color={palette.deskWood}
                      emissive={
                        isDrawerActive || (isDrawerHighlighted && hasProjects)
                          ? getZoneAccent('projects')
                          : '#000000'
                      }
                      emissiveIntensity={
                        isDrawerActive ? 0.28 : isDrawerHighlighted && hasProjects ? 0.16 : 0
                      }
                      roughness={0.62}
                    />
                  </RoundedBox>
                  <mesh position={[0.035, 0, 0]}>
                    <boxGeometry args={[0.028, 0.032, 0.2]} />
                    <meshStandardMaterial
                      color={
                        isDrawerActive || (isDrawerHighlighted && hasProjects)
                          ? getZoneAccent('projects')
                          : palette.metal
                      }
                      emissive={
                        isDrawerActive || (isDrawerHighlighted && hasProjects)
                          ? getZoneAccent('projects')
                          : '#000000'
                      }
                      emissiveIntensity={isDrawerActive ? 0.78 : hasProjects && isDrawerHighlighted ? 0.45 : 0}
                      roughness={0.32}
                      metalness={0.65}
                    />
                  </mesh>
                </group>
              </group>
            );
          })}

          <group
            ref={projectCardRef}
            position={[-1.08, 1.15, -0.66]}
            rotation={[0, Math.PI / 4, 0]}
            scale={[0.001, 0.001, 0.001]}
            visible={false}
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <RoundedBox args={[1.64, 1.16, 0.045]} radius={0.024} smoothness={4} castShadow>
              <meshStandardMaterial color={isLight ? '#f4efe7' : '#131d33'} roughness={0.35} metalness={0.2} />
            </RoundedBox>
            <mesh position={[0, 0, 0.025]}>
              <planeGeometry args={[1.56, 1.09]} />
              <meshStandardMaterial
                key={projectCardTex ? 'proj-tex' : 'proj-empty'}
                map={projectCardTex}
                emissive="#ffffff"
                emissiveMap={projectCardTex}
                emissiveIntensity={isLight ? 0.28 : 0.65}
                roughness={0.42}
              />
            </mesh>
          </group>
        </group>

        <mesh position={[-2.88, 0.92, 0.62]}>
          <boxGeometry args={[0.05, 0.66, 2.74]} />
          <meshStandardMaterial color={palette.deskDark} roughness={0.75} />
        </mesh>
        <mesh position={[-2.92, 1.37, 0.62]}>
          <boxGeometry args={[0.03, 0.03, 2.7]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={isLight ? 0.55 : 1.6} toneMapped={isLight} />
        </mesh>

        <RoundedBox args={[0.58, 0.012, 1.38]} radius={0.005} position={[-2.04, 1.386, 0.64]} receiveShadow>
          <meshStandardMaterial color={isLight ? '#82776c' : '#1e2430'} roughness={0.95} />
        </RoundedBox>

        {/* SKILLS SHOWCASE (No hover tooltip! Clean click-only logos + explicit category tabs) */}
        <group
          onPointerOver={(e) => {
            e.stopPropagation();
            if (focusedZone !== 'skills') onHoverZone?.('skills');
          }}
          onPointerOut={() => onHoverZone?.(null)}
        >
          <group
            position={[-2.02, 1.405, 0.62]}
            rotation={[0, 0, -0.05]}
            onClick={(e) => {
              e.stopPropagation();
              if (focusedZone !== 'skills') onSelectObject?.('skills');
            }}
          >
            <RoundedBox args={[0.24, 0.026, 0.68]} radius={0.008} castShadow>
              <meshStandardMaterial color={isLight ? '#f4efe8' : '#2c3444'} roughness={0.55} />
            </RoundedBox>
            {[-0.06, 0, 0.06].map((kx, idx) => (
              <mesh key={`krow-${idx}`} position={[kx, 0.016, 0]}>
                <boxGeometry args={[0.042, 0.012, 0.6]} />
                <meshStandardMaterial color={isLight ? '#e2d9cd' : '#475569'} roughness={0.65} />
              </mesh>
            ))}
          </group>

          <RoundedBox args={[0.14, 0.035, 0.095]} radius={0.016} position={[-2.02, 1.405, 1.15]} castShadow>
            <meshStandardMaterial color={isLight ? '#f4efe8' : '#334155'} roughness={0.45} />
          </RoundedBox>

          <group
            position={[-2.16, 1.39, -0.44]}
            rotation={[0, Math.PI / 2 - 0.36, 0]}
            onClick={(e) => {
              e.stopPropagation();
              if (focusedZone !== 'skills') onSelectObject?.('skills');
            }}
          >
            <RoundedBox args={[0.62, 0.024, 0.4]} radius={0.008} castShadow>
              <meshStandardMaterial color={palette.laptopBody} roughness={0.35} metalness={0.55} />
            </RoundedBox>
            <mesh position={[0, 0.014, -0.03]}>
              <boxGeometry args={[0.48, 0.005, 0.18]} />
              <meshStandardMaterial color="#334155" roughness={0.7} />
            </mesh>
            <group position={[0, 0.015, -0.195]} rotation={[-0.24, 0, 0]}>
              <RoundedBox args={[0.62, 0.4, 0.018]} radius={0.006} position={[0, 0.2, 0]} castShadow>
                <meshStandardMaterial color={palette.laptopBody} roughness={0.35} metalness={0.55} />
              </RoundedBox>
              <mesh position={[0, 0.2, 0.011]}>
                <planeGeometry args={[0.57, 0.35]} />
                <meshStandardMaterial
                  map={codeTex}
                  emissive="#ffffff"
                  emissiveMap={codeTex}
                  emissiveIntensity={isLaptopHighlighted ? 0.95 : 0.65}
                  roughness={0.35}
                />
              </mesh>
            </group>
          </group>

          {/* 📱 3D Desk Smartphone — Interactive SampadyaX Google Play Console Profile Showcase! */}
          <group
            position={[-1.92, 1.38, -0.02]}
            rotation={[0, Math.PI / 2 - 0.52, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'auto';
            }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleLiveAppsPhone(!liveAppsPhoneOpen);
            }}
          >
            <RoundedBox args={[0.14, 0.02, 0.16]} radius={0.006} position={[0, 0.01, 0]} castShadow>
              <meshStandardMaterial color={palette.metal} roughness={0.35} metalness={0.65} />
            </RoundedBox>
            <group position={[0, 0.16, -0.01]} rotation={[-0.22, 0, 0]}>
              <RoundedBox args={[0.16, 0.3, 0.02]} radius={0.012} castShadow>
                <meshStandardMaterial color="#181f2c" roughness={0.3} metalness={0.5} />
              </RoundedBox>
              <mesh position={[0, 0, 0.011]}>
                <planeGeometry args={[0.142, 0.27]} />
                <meshBasicMaterial map={mobileTex} />
              </mesh>
            </group>
          </group>

          {/* Enlarged Floating 3D Smartphone — Sleek Titanium Frame & Editorial SampadyaX Console Screen */}
          <group
            ref={livePhonePopupRef}
            position={[-1.18, 1.55, 0.44]}
            rotation={[0, Math.PI / 4 + 0.08, 0]}
            scale={[0.001, 0.001, 0.001]}
            visible={false}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'auto';
            }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleLiveAppsPhone(false);
              onOpenPlayConsole();
            }}
          >
            {/* Subtle Rounded Studio Rim Glow behind the Titanium Frame */}
            <RoundedBox args={[0.935, 1.635, 0.02]} radius={0.088} smoothness={4} position={[0, 0, -0.024]}>
              <meshBasicMaterial
                color="#f43f5e"
                transparent
                opacity={0.22}
                depthWrite={false}
              />
            </RoundedBox>
            {/* Brushed Titanium Chassis */}
            <RoundedBox args={[0.9, 1.6, 0.058]} radius={0.075} smoothness={4} castShadow>
              <meshStandardMaterial color="#1b2230" roughness={0.22} metalness={0.82} />
            </RoundedBox>
            {/* Side Hardware Buttons (Power + Volume) */}
            <mesh position={[0.456, 0.24, 0]}>
              <boxGeometry args={[0.014, 0.16, 0.022]} />
              <meshStandardMaterial color="#334155" roughness={0.25} metalness={0.85} />
            </mesh>
            <mesh position={[-0.456, 0.32, 0]}>
              <boxGeometry args={[0.014, 0.11, 0.022]} />
              <meshStandardMaterial color="#334155" roughness={0.25} metalness={0.85} />
            </mesh>
            <mesh position={[-0.456, 0.16, 0]}>
              <boxGeometry args={[0.014, 0.11, 0.022]} />
              <meshStandardMaterial color="#334155" roughness={0.25} metalness={0.85} />
            </mesh>
            {/* Ultra-Thin Deep Obsidian Bezel */}
            <RoundedBox args={[0.855, 1.545, 0.012]} radius={0.058} smoothness={4} position={[0, 0, 0.028]}>
              <meshStandardMaterial color="#05070b" roughness={0.15} metalness={0.4} />
            </RoundedBox>
            {/* Crisp Editorial SampadyaX Console Display */}
            <mesh position={[0, 0, 0.036]}>
              <planeGeometry args={[0.815, 1.47]} />
              <meshBasicMaterial map={mobileTex} />
            </mesh>
          </group>

          {/* 6 Branded 3D Skill Logo Medallions (Click-only spotlight, NO hover banner!) */}
          <group
            ref={skillLogoArcRef}
            position={[-1.24, 3.04, -0.25]}
            rotation={[0, Math.PI / 4 + 0.12, 0]}
            scale={[0.001, 0.001, 0.001]}
            visible={false}
          >
            {SKILL_LOGOS.map((logoId, idx) => {
              const meta = SKILL_LOGO_META[logoId];
              const xOffset = (idx - 2.5) * 0.36;
              const zCurve = Math.abs(idx - 2.5) * -0.06;
              const isPicked = selectedSkillLogo === logoId;
              return (
                <group
                  key={logoId}
                  position={[xOffset, 0, zCurve]}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectSkillLogo?.(logoId);
                  }}
                >
                  <group
                    ref={(el) => {
                      skillLogoRefs.current[idx] = el;
                    }}
                  >
                    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                      <cylinderGeometry args={[0.155, 0.155, 0.036, 28]} />
                      <meshStandardMaterial
                        color={meta.color}
                        emissive={meta.color}
                        emissiveIntensity={isPicked ? 0.95 : 0.35}
                        roughness={0.28}
                        metalness={0.65}
                      />
                    </mesh>
                    <mesh position={[0, 0, 0.02]}>
                      <circleGeometry args={[0.142, 28]} />
                      <meshStandardMaterial
                        map={skillLogoTextures[idx]}
                        emissive="#ffffff"
                        emissiveMap={skillLogoTextures[idx]}
                        emissiveIntensity={0.65}
                        roughness={0.35}
                      />
                    </mesh>
                    <mesh position={[0, 0, -0.02]} rotation={[0, Math.PI, 0]}>
                      <circleGeometry args={[0.142, 28]} />
                      <meshStandardMaterial
                        map={skillLogoTextures[idx]}
                        emissive="#ffffff"
                        emissiveMap={skillLogoTextures[idx]}
                        emissiveIntensity={0.65}
                        roughness={0.35}
                      />
                    </mesh>
                  </group>
                </group>
              );
            })}
          </group>

          {/* 3D Holographic Skill Matrix Board */}
          <group
            ref={skillBoardRef}
            position={[-1.24, 1.35, -0.25]}
            rotation={[0, Math.PI / 4 + 0.12, 0]}
            scale={[0.001, 0.001, 0.001]}
            visible={false}
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <group ref={skillBoardSpinRef}>
              <RoundedBox args={[1.92, 1.24, 0.05]} radius={0.028} smoothness={4} castShadow>
                <meshStandardMaterial color={isLight ? '#f4efe7' : '#131d33'} roughness={0.3} metalness={0.28} />
              </RoundedBox>
              <mesh position={[0, 0, 0.028]}>
                <planeGeometry args={[1.84, 1.17]} />
                <meshStandardMaterial
                  key={skillMatrixTex ? 'skill-tex' : 'skill-empty'}
                  map={skillMatrixTex}
                  emissive="#ffffff"
                  emissiveMap={skillMatrixTex}
                  emissiveIntensity={isLight ? 0.28 : 0.72}
                  roughness={0.38}
                />
              </mesh>
              <mesh position={[0, 0, -0.028]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[1.84, 1.17]} />
                <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.5} />
              </mesh>
            </group>
          </group>
        </group>

        {/* ☕ Coffee Mug */}
        <group
          position={[-1.92, 1.45, 1.48]}
          onClick={(e) => {
            e.stopPropagation();
            steamPulse.current = 1;
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <mesh castShadow>
            <cylinderGeometry args={[0.065, 0.058, 0.13, 16]} />
            <meshStandardMaterial color="#f6efe6" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.058, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.015, 16]} />
            <meshStandardMaterial color="#4e2e1b" roughness={0.25} />
          </mesh>
          <mesh position={[0.068, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.035, 0.01, 8, 14]} />
            <meshStandardMaterial color="#f6efe6" roughness={0.4} />
          </mesh>
          <group ref={steamGroupRef}>
            {[0, 1, 2].map((si) => (
              <mesh key={`steam-${si}`} position={[0, 0.1 + si * 0.1, 0]}>
                <sphereGeometry args={[0.032, 10, 10]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.22} depthWrite={false} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Studio Headphones on Stand */}
        <group position={[-2.62, 1.38, -0.74]} rotation={[0, 0.45, 0]}>
          <mesh position={[0, 0.018, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.11, 0.036, 16]} />
            <meshStandardMaterial color={palette.deskDark} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.44, 10]} />
            <meshStandardMaterial color={palette.metal} roughness={0.35} metalness={0.65} />
          </mesh>
          <mesh position={[0, 0.38, 0]} castShadow>
            <torusGeometry args={[0.11, 0.022, 12, 24, Math.PI]} />
            <meshStandardMaterial color="#f5ebe0" roughness={0.45} />
          </mesh>
          {[-0.11, 0.11].map((ex) => (
            <mesh key={`ear-${ex}`} position={[ex, 0.32, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.075, 0.075, 0.055, 16]} />
              <meshStandardMaterial color="#e6d6c3" roughness={0.5} />
            </mesh>
          ))}
        </group>

        {/* 💡 Slow Dimming Cozy Studio Tripod Floor Lamp — Relocated cleanly between the Drawer & Sofa!
            (Eliminates glare on the PC monitor while keeping slow Day OFF ↔ Night ON fade!) */}
        <group
          position={[-1.76, FLOOR_Y, -1.16]}
          onClick={(e) => {
            e.stopPropagation();
            setLampOn((v) => !v);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          {/* Sleek Walnut Tripod Legs */}
          {[0, 1, 2].map((li) => {
            const ang = (li * Math.PI * 2) / 3 + 0.4;
            return (
              <mesh
                key={`tleg-${li}`}
                position={[Math.cos(ang) * 0.12, 0.44, Math.sin(ang) * 0.12]}
                rotation={[Math.sin(ang) * 0.16, 0, -Math.cos(ang) * 0.16]}
                castShadow
                material={roomMats.deskDark}
              >
                <cylinderGeometry args={[0.014, 0.018, 0.92, 10]} />
              </mesh>
            );
          })}
          {/* Brass Collar & Upper Stem */}
          <mesh position={[0, 0.88, 0]} castShadow>
            <cylinderGeometry args={[0.032, 0.038, 0.06, 14]} />
            <meshStandardMaterial color="#d4a368" roughness={0.32} metalness={0.72} />
          </mesh>
          <mesh position={[0, 0.98, 0]} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.16, 12]} />
            <meshStandardMaterial color="#d4a368" roughness={0.32} metalness={0.72} />
          </mesh>
          {/* Warm Fabric Drum Shade (Slowly dims OFF in Day, smoothly warms ON at Night!) */}
          <mesh position={[0, 1.12, 0]} castShadow>
            <cylinderGeometry args={[0.17, 0.22, 0.24, 24, 1, false]} />
            <meshStandardMaterial
              ref={lampShadeMatRef}
              color="#f8e6c8"
              emissive="#ffcf87"
              emissiveIntensity={initialIsLight ? 0 : 1.15}
              roughness={0.62}
            />
          </mesh>
          {/* Soft Warm Ambient Glow placed cleanly between Drawer & Sofa (zero PC screen washout!) */}
          <pointLight
            ref={lampLightRef}
            position={[0.14, 1.02, 0.08]}
            intensity={initialIsLight ? 0 : 4.2}
            distance={5.2}
            decay={2}
            color="#ffd18a"
          />
        </group>
      </group>

      {/* ═══════════════════════════════════════════════════════════════════════
          6. INTERACTIVE ROLLING OFFICE CHAIR
         ═══════════════════════════════════════════════════════════════════════ */}
      <group
        ref={chairRef}
        position={[-0.68, FLOOR_Y, 0.72]}
        rotation={[0, -Math.PI / 2 + 0.42, 0]}
        onClick={(e) => {
          e.stopPropagation();
          chairSpinVel.current = 11.5;
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => {
          const angle = (i * Math.PI * 2) / 5;
          return (
            <group key={`leg-${i}`} rotation={[0, angle, 0]}>
              <mesh position={[0.2, 0.08, 0]} rotation={[0, 0, -0.14]} castShadow material={roomMats.chairFrame}>
                <boxGeometry args={[0.42, 0.045, 0.055]} />
              </mesh>
              <mesh position={[0.38, 0.04, 0]} castShadow>
                <sphereGeometry args={[0.042, 10, 10]} />
                <meshStandardMaterial color="#23262c" roughness={0.6} />
              </mesh>
            </group>
          );
        })}
        <mesh position={[0, 0.32, 0]} castShadow material={roomMats.chairFrame}>
          <cylinderGeometry args={[0.045, 0.055, 0.48, 14]} />
        </mesh>
        <RoundedBox args={[0.74, 0.14, 0.72]} radius={0.055} smoothness={4} position={[0, 0.58, 0]} castShadow receiveShadow material={roomMats.chairFabric} />
        <mesh position={[0, 0.92, -0.34]} rotation={[-0.14, 0, 0]} castShadow material={roomMats.chairFrame}>
          <boxGeometry args={[0.14, 0.62, 0.06]} />
        </mesh>
        <RoundedBox args={[0.66, 0.66, 0.13]} radius={0.05} smoothness={4} position={[0, 1.0, -0.29]} rotation={[-0.14, 0, 0]} castShadow receiveShadow material={roomMats.chairFabric} />
        <RoundedBox args={[0.42, 0.2, 0.11]} radius={0.045} smoothness={4} position={[0, 1.44, -0.34]} rotation={[-0.1, 0, 0]} castShadow material={roomMats.chairFabric} />
        {[-0.4, 0.4].map((ax) => (
          <group key={`arm-${ax}`} position={[ax, 0.74, -0.04]}>
            <mesh position={[0, -0.09, 0]} castShadow material={roomMats.chairFrame}>
              <boxGeometry args={[0.05, 0.22, 0.06]} />
            </mesh>
            <RoundedBox args={[0.09, 0.05, 0.44]} radius={0.02} position={[0, 0.04, 0.03]} castShadow material={roomMats.chairFrame} />
          </group>
        ))}

        {/* 🐱 Cozy Ginger-Cream Tabby Cat on the Office Chair (Light: Sitting Awake · Dark: Curled Sleeping!) */}
        <ChairCat isLight={isLight} position={[0.02, 0.65, 0.05]} rotation={[0, 1.98, 0]} />
      </group>

      {/* ═══════════════════════════════════════════════════════════════════════
          7. RESTORED ABOUT ME 3D HARDCOVER BIO BOOK WITH REAL 180° PAPER FLIP!
         ═══════════════════════════════════════════════════════════════════════ */}
      <group
        onPointerOver={(e) => {
          e.stopPropagation();
          onHoverZone?.('about');
        }}
        onPointerOut={() => onHoverZone?.(null)}
      >
        {/* Hanging Wall Photo Frame — Displays Sandip's Real Mountain Portrait Photo! */}
        <group
          position={[-1.42, 2.58, -2.93]}
          onClick={(e) => {
            e.stopPropagation();
            if (focusedZone !== 'about') onSelectObject?.('about');
          }}
        >
          <RoundedBox args={[1.04, 0.84, 0.055]} radius={0.018} castShadow material={roomMats.deskDark} />
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[0.92, 0.72]} />
            <meshStandardMaterial
              map={wallPortraitTex}
              emissive="#ffffff"
              emissiveMap={wallPortraitTex}
              emissiveIntensity={isSofaHighlighted ? 0.38 : 0.22}
              roughness={0.42}
            />
          </mesh>
        </group>

        <group
          position={[-0.78, FLOOR_Y, -2.14]}
          onClick={(e) => {
            e.stopPropagation();
            if (focusedZone !== 'about') onSelectObject?.('about');
          }}
        >
          <RoundedBox args={[2.56, 0.34, 1.48]} radius={0.04} position={[0, 0.26, 0]} castShadow receiveShadow material={roomMats.sofaWood} />
          {[[-1.14, 0.06, -0.6], [1.14, 0.06, -0.6], [-1.14, 0.06, 0.6], [1.14, 0.06, 0.6]].map(([lx, ly, lz], idx) => (
            <mesh key={`sleg-${idx}`} position={[lx, ly, lz]} castShadow material={roomMats.plinthDark}>
              <cylinderGeometry args={[0.045, 0.035, 0.14, 10]} />
            </mesh>
          ))}
          <RoundedBox args={[0.16, 0.56, 1.48]} radius={0.035} position={[-1.24, 0.5, 0]} castShadow receiveShadow material={roomMats.sofaWood} />
          <RoundedBox args={[0.16, 0.56, 1.48]} radius={0.035} position={[1.24, 0.5, 0]} castShadow receiveShadow material={roomMats.sofaWood} />
          <RoundedBox args={[2.34, 0.32, 1.38]} radius={0.11} smoothness={4} position={[0, 0.56, 0.02]} castShadow receiveShadow material={roomMats.sofaFabric} />

          <RoundedBox args={[0.78, 0.58, 0.26]} radius={0.1} smoothness={4} position={[-0.68, 0.94, -0.46]} rotation={[-0.22, 0.18, 0.06]} castShadow receiveShadow material={roomMats.pillowA} />
          <RoundedBox args={[0.76, 0.56, 0.25]} radius={0.1} smoothness={4} position={[0.12, 0.92, -0.48]} rotation={[-0.25, -0.12, -0.05]} castShadow receiveShadow material={roomMats.pillowB} />
          <RoundedBox args={[0.64, 0.52, 0.24]} radius={0.095} smoothness={4} position={[0.84, 0.9, -0.36]} rotation={[-0.18, -0.58, -0.08]} castShadow receiveShadow material={roomMats.pillowC} />

          {/* 🐶 Cozy Golden Retriever Companion Dog on the Sofa (Light: Sitting Awake · Dark: Lying Sleeping!) */}
          <SofaDog isLight={isLight} position={[-0.82, 0.72, 0.14]} rotation={[0, 0.42, 0]} />

          {/* 📖 Levitating 3D Hardcover Bio Book with Real 180° Turning Paper Sheet */}
          <group ref={journalRef} position={[-0.02, 0.75, 0.22]} rotation={[0, 0.18, 0]}>
            <RoundedBox args={[0.88, 0.028, 0.58]} radius={0.012} castShadow>
              <meshStandardMaterial color="#2c4460" roughness={0.62} />
            </RoundedBox>

            <group
              position={[-0.205, 0.026, 0]}
              rotation={[0, 0, -0.06]}
              onClick={(e) => {
                e.stopPropagation();
                if (focusedZone === 'about') onFlipAboutPage?.(-1);
                else onSelectObject?.('about');
              }}
            >
              <RoundedBox args={[0.39, 0.026, 0.52]} radius={0.006}>
                <meshStandardMaterial color="#f6efe2" roughness={0.85} />
              </RoundedBox>
              <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.37, 0.49]} />
                <meshBasicMaterial
                  map={journalLeftTex}
                  color={focusedZone === 'about' ? (isLight ? '#ffffff' : '#ede8de') : isLight ? '#ffffff' : '#c8c2b8'}
                />
              </mesh>
            </group>

            <group
              position={[0.205, 0.026, 0]}
              rotation={[0, 0, 0.06]}
              onClick={(e) => {
                e.stopPropagation();
                if (focusedZone === 'about') onFlipAboutPage?.(1);
                else onSelectObject?.('about');
              }}
            >
              <RoundedBox args={[0.39, 0.026, 0.52]} radius={0.006}>
                <meshStandardMaterial color="#f6efe2" roughness={0.85} />
              </RoundedBox>
              <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.37, 0.49]} />
                <meshBasicMaterial
                  map={journalRightTex}
                  color={focusedZone === 'about' ? (isLight ? '#ffffff' : '#ede8de') : isLight ? '#ffffff' : '#c8c2b8'}
                />
              </mesh>
            </group>

            {/* Real 3D Hinged Flipping Paper Sheet */}
            <group ref={flippingPaperRef} position={[0, 0.042, 0]} visible={false}>
              <mesh position={[0.195, 0, 0]} castShadow>
                <boxGeometry args={[0.38, 0.006, 0.5]} />
                <meshStandardMaterial color="#fffcf5" emissive="#fffcf5" emissiveIntensity={0.35} roughness={0.65} />
              </mesh>
            </group>

            <mesh position={[0.01, 0.038, 0.22]} rotation={[0, 0.1, 0]}>
              <boxGeometry args={[0.024, 0.006, 0.24]} />
              <meshStandardMaterial color={getZoneAccent('about')} roughness={0.5} />
            </mesh>
          </group>

          {/* 🥋 Taekwondo Black Belt */}
          <group ref={beltRef} position={[0.72, 0.76, 0.3]} rotation={[0, -0.35, 0]}>
            <RoundedBox args={[0.46, 0.075, 0.15]} radius={0.025} castShadow>
              <meshStandardMaterial color="#14171f" roughness={0.85} />
            </RoundedBox>
            <mesh position={[0.14, 0.039, 0]}>
              <boxGeometry args={[0.04, 0.006, 0.152]} />
              <meshStandardMaterial
                color="#f5b83d"
                emissive="#f5b83d"
                emissiveIntensity={focusedZone === 'about' ? 0.65 : 0.1}
                roughness={0.4}
                metalness={0.5}
              />
            </mesh>
          </group>
        </group>
      </group>

      {/* ═══════════════════════════════════════════════════════════════════════
          8. CONTACT & CV SIDE STATION
         ═══════════════════════════════════════════════════════════════════════ */}
      <group
        position={[1.64, FLOOR_Y, -1.86]}
        rotation={[0, -0.06, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (focusedZone !== 'contact') onSelectObject?.('contact');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHoverZone?.('contact');
        }}
        onPointerOut={() => onHoverZone?.(null)}
      >
        {[[-0.58, 0.12, -0.36], [0.58, 0.12, -0.36], [-0.58, 0.12, 0.36], [0.58, 0.12, 0.36]].map(([ox, oy, oz], idx) => (
          <mesh key={`oleg-${idx}`} position={[ox, oy, oz]} castShadow material={roomMats.sofaWood}>
            <cylinderGeometry args={[0.045, 0.032, 0.24, 12]} />
          </mesh>
        ))}
        <RoundedBox args={[1.5, 0.1, 1.02]} radius={0.03} position={[0, 0.27, 0]} castShadow material={roomMats.sofaWood} />
        <RoundedBox args={[1.54, 0.34, 1.06]} radius={0.12} smoothness={4} position={[0, 0.46, 0]} castShadow receiveShadow material={roomMats.ottomanFabric} />

        {/* Straight, Flush CV Clipboard (rests flat on ottoman, lifts upright & level when focused!) */}
        <group
          ref={clipboardRef}
          position={[-0.26, 0.652, -0.02]}
          rotation={[0, 0.12, 0]}
          onClick={(e) => {
            e.stopPropagation();
            if (focusedZone === 'contact') handleDownloadCV();
            else onSelectObject?.('contact');
          }}
        >
          <RoundedBox args={[0.64, 0.03, 0.86]} radius={0.015} castShadow receiveShadow>
            <meshStandardMaterial color="#3b2618" roughness={0.55} />
          </RoundedBox>
          <RoundedBox args={[0.24, 0.042, 0.075]} radius={0.012} position={[0, 0.03, -0.37]} castShadow>
            <meshStandardMaterial color={palette.metal} roughness={0.3} metalness={0.75} />
          </RoundedBox>
          <mesh position={[0, 0.018, 0.01]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.58, 0.8]} />
            <meshBasicMaterial map={resumeTex} color={isLight ? '#ffffff' : '#f1eee8'} />
          </mesh>
        </group>

        {/* Realistic Wax-Sealed Cream Envelope resting neatly flat on the ottoman */}
        <group position={[0.38, 0.65, 0.08]} rotation={[0, -0.14, 0]}>
          <RoundedBox args={[0.5, 0.032, 0.34]} radius={0.01} castShadow receiveShadow>
            <meshStandardMaterial color={palette.envelope} roughness={0.78} />
          </RoundedBox>
          {/* Thin gold trim border on envelope */}
          <mesh position={[0, 0.017, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.14, 0.15, 4]} />
            <meshStandardMaterial color="#d4af37" roughness={0.4} metalness={0.6} />
          </mesh>
          {/* Subtle triangular envelope flap */}
          <group ref={envelopeFlapRef} position={[0, 0.019, -0.16]}>
            <mesh position={[0, 0, 0.09]} rotation={[Math.PI / 2, 0, Math.PI]}>
              <coneGeometry args={[0.24, 0.18, 3]} />
              <meshStandardMaterial color="#f2e6d0" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.014, 0.15]} castShadow>
              <cylinderGeometry args={[0.048, 0.052, 0.016, 18]} />
              <meshStandardMaterial ref={sealGlowRef} color="#d97706" emissive="#f5a623" emissiveIntensity={0.35} roughness={0.35} />
            </mesh>
          </group>
        </group>

        {/* Floating Straight, Level Direct Contact Card (aligned side-by-side at same height as CV Clipboard!) */}
        <group
          ref={contactLetterRef}
          position={[0.42, 0.72, 0.06]}
          rotation={[0, 0.06, 0]}
          scale={[0.001, 0.001, 0.001]}
          visible={false}
          onClick={(e) => {
            e.stopPropagation();
            handleCopyEmail();
          }}
        >
          <RoundedBox args={[1.12, 0.78, 0.036]} radius={0.02} castShadow>
            <meshStandardMaterial color="#1e293b" roughness={0.42} metalness={0.3} />
          </RoundedBox>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[1.06, 0.72]} />
            <meshBasicMaterial
              key={contactLetterTex ? 'letter-tex' : 'letter-empty'}
              map={contactLetterTex}
              color={isLight ? '#ffffff' : '#f1eee8'}
            />
          </mesh>
        </group>

        {/* Sleek Metallic Executive Fountain Pen resting beside the Envelope */}
        <group position={[0.38, 0.646, -0.24]} rotation={[0, 0.18, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.34, 14]} />
            <meshStandardMaterial color="#181e2c" roughness={0.28} metalness={0.75} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.025, 14]} />
            <meshStandardMaterial color="#d4af37" roughness={0.25} metalness={0.88} />
          </mesh>
          <mesh position={[0, 0.185, 0]}>
            <coneGeometry args={[0.013, 0.045, 12]} />
            <meshStandardMaterial color="#d4af37" roughness={0.25} metalness={0.88} />
          </mesh>
        </group>
      </group>

      {/* 🔐 WALL-MOUNTED 3D BIOMETRIC ADMIN PORTAL VAULT TERMINAL (3D Model View ONLY!) */}
      <group
        position={[-2.94, 2.08, 2.28]}
        rotation={[0, Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenAdmin();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Brushed Anodized Titanium Security Housing */}
        <RoundedBox args={[0.42, 0.54, 0.065]} radius={0.022} castShadow receiveShadow>
          <meshStandardMaterial color="#161d2b" roughness={0.32} metalness={0.72} />
        </RoundedBox>
        {/* Glowing Teal Biometric Rim */}
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[0.37, 0.49]} />
          <meshStandardMaterial
            ref={adminLedRef}
            color="#2dd4bf"
            emissive="#2dd4bf"
            emissiveIntensity={0.95}
          />
        </mesh>
        {/* High-DPI Admin Portal Keypad Screen */}
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[0.34, 0.45]} />
          <meshBasicMaterial map={adminVaultTex} />
        </mesh>
      </group>

      {/* ═══════════════════════════════════════════════════════════════════════
          9. SANDIP'S PERSONAL BELONGINGS & INTERESTS
         ═══════════════════════════════════════════════════════════════════════ */}
      <PersonalBelongings
        isLight={isLight}
        onNotifyHobby={onNotifyHobby}
      />
    </group>
  );
}
