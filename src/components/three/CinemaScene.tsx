import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls, Sparkles, useGLTF } from '@react-three/drei';
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, Folder, Monitor, Smartphone, X } from 'lucide-react';
import { CINEMA_REELS, SCENE_CONFIG, type ThemeMode } from '@/config/scene';
import { type ProjectItem, type TheaterZoneId } from '@/data/portfolio';
import { usePortfolio } from '@/context/PortfolioContext';
import { CinemaScreen } from './CinemaScreen';
import { isMobilePhone } from '@/utils/mobilePerf';
import { TheaterArchitecture } from './TheaterArchitecture';
import { SKILL_LOGO_META, type LibraryItemId, type SkillLogoId } from './dioramaTextures';

interface CinemaSceneProps {
  activeZone: TheaterZoneId;
  focusedZone: TheaterZoneId | null;
  activeProject: ProjectItem;
  activeProjectIndex: number;
  resetNonce: number;
  theme: ThemeMode;
  onSelectObject: (zone: TheaterZoneId | null) => void;
  onSelectProjectIndex: (index: number) => void;
  onOpenProjectModal: (project: ProjectItem) => void;
  onOpenAdmin: () => void;
  onOpenPlayConsole: () => void;
}

const ISO_CAM_DESKTOP: [number, number, number] = [9.7, 7.1, 9.7];
const ISO_CAM_MOBILE: [number, number, number] = [11.8, 8.6, 11.8];
const ISO_TARGET: [number, number, number] = [-0.15, 1.52, -0.15];

const FOCUS_VIEWS: Record<
  TheaterZoneId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  lobby: {
    pos: [0.42, 2.34, 1.24],
    target: [-2.52, 2.22, 0.72],
  },
  skills: {
    pos: [2.4, 3.1, 2.55],
    target: [-1.25, 2.38, -0.25],
  },
  projects: {
    pos: [2.15, 2.85, 1.85],
    target: [-1.15, 1.92, -0.62],
  },
  about: {
    pos: [-0.32, 2.94, 0.72],
    target: [-0.95, 2.38, -1.58],
  },
  experience: {
    pos: [1.95, 2.95, 2.0],
    target: [-1.62, 2.42, -2.08],
  },
  contact: {
    pos: [1.74, 1.88, 0.68],
    target: [1.66, 1.66, -1.78],
  },
};

const PHONE_FOCUS_VIEW: {
  desktopPos: [number, number, number];
  mobilePos: [number, number, number];
  target: [number, number, number];
} = {
  desktopPos: [1.42, 2.86, 2.66],
  mobilePos: [1.24, 2.84, 2.49],
  target: [-1.18, 2.46, 0.44],
};

interface RoomHotspotDef {
  zone: TheaterZoneId;
  label: string;
  worldPos: [number, number, number];
}

const ROOM_HOTSPOTS: RoomHotspotDef[] = [
  { zone: 'lobby', label: 'Intro', worldPos: [-2.56, 3.04, 0.72] },
  { zone: 'experience', label: 'Experience', worldPos: [-2.42, 4.18, -1.94] },
  { zone: 'skills', label: 'Skills', worldPos: [-2.05, 1.98, -0.35] },
  { zone: 'projects', label: 'Projects', worldPos: [-1.32, 1.18, -0.44] },
  { zone: 'about', label: 'About Me', worldPos: [-0.72, 1.72, -2.18] },
  { zone: 'contact', label: 'Contact & CV', worldPos: [1.72, 1.56, -1.86] },
];

const BG_DAY = new THREE.Color('#dfd0be');
const BG_NIGHT = new THREE.Color('#0a0e18');
const AMB_DAY = new THREE.Color('#fff6eb');
const AMB_NIGHT = new THREE.Color('#cbd5e1');
const SUN_COLOR = new THREE.Color('#ffe5be');
const MOON_COLOR = new THREE.Color('#93c5fd');
const FILL_DAY = new THREE.Color('#dbeafe');
const FILL_NIGHT = new THREE.Color('#c4b5fd');

function CustomBlenderTheaterModel() {
  const { scene } = useGLTF(SCENE_CONFIG.CUSTOM_GLB_PATH);
  return <primitive object={scene} />;
}

/**
 * Smooth Cinematic Day ↔ Night Atmosphere Transition:
 * Instead of snapping abruptly on Light/Dark toggle, smoothly glides sky/studio
 * background, fog, golden sunlight, cool moonlight, interior ambient lights,
 * and exposure in sync with the slow parting/closing curtains and dimming desk lamp!
 */
function DayNightAtmosphere({ isLight, isMobile }: { isLight: boolean; isMobile: boolean }) {
  const { scene, gl } = useThree();
  const initLight = useRef(isLight).current;
  const mixRef = useRef(initLight ? 1 : 0);

  const ambRef = useRef<THREE.AmbientLight | null>(null);
  const hemiRef = useRef<THREE.HemisphereLight | null>(null);
  const mainDirRef = useRef<THREE.DirectionalLight | null>(null);
  const rimDirRef = useRef<THREE.DirectionalLight | null>(null);
  const windowBounceRef = useRef<THREE.PointLight | null>(null);
  const nightCozyARef = useRef<THREE.PointLight | null>(null);
  const nightCozyBRef = useRef<THREE.PointLight | null>(null);

  const tmpColor = useRef(new THREE.Color());
  const hemiSkyDay = useRef(new THREE.Color('#fff2dc'));
  const hemiSkyNight = useRef(new THREE.Color('#60a5fa'));
  const hemiGndDay = useRef(new THREE.Color('#8c694b'));
  const hemiGndNight = useRef(new THREE.Color('#1e2536'));

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    if (!scene.background || !(scene.background instanceof THREE.Color)) {
      scene.background = (initLight ? BG_DAY : BG_NIGHT).clone();
    }
    if (!scene.fog || !(scene.fog instanceof THREE.Fog)) {
      scene.fog = new THREE.Fog(initLight ? '#dfd0be' : '#0a0e18', 22, 46);
    }
  }, [gl, scene, initLight]);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = isLight ? 1 : 0;
    // Ultra-smooth slow cinematic ~3s bidirectional Day ↔ Night transition synced with curtains & lamp!
    mixRef.current = THREE.MathUtils.damp(mixRef.current, target, 0.82, dt);
    const m = mixRef.current;

    gl.toneMappingExposure = THREE.MathUtils.lerp(1.08, 1.02, m);

    tmpColor.current.copy(BG_NIGHT).lerp(BG_DAY, m);
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(tmpColor.current);
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(tmpColor.current);
    }

    if (ambRef.current) {
      ambRef.current.intensity = THREE.MathUtils.lerp(0.44, 0.56, m);
      ambRef.current.color.copy(AMB_NIGHT).lerp(AMB_DAY, m);
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(0.46, 0.62, m);
      hemiRef.current.color.copy(hemiSkyNight.current).lerp(hemiSkyDay.current, m);
      hemiRef.current.groundColor.copy(hemiGndNight.current).lerp(hemiGndDay.current, m);
    }
    if (mainDirRef.current) {
      mainDirRef.current.intensity = THREE.MathUtils.lerp(0.95, 1.55, m);
      mainDirRef.current.color.copy(MOON_COLOR).lerp(SUN_COLOR, m);
    }
    if (rimDirRef.current) {
      rimDirRef.current.intensity = 0.48;
      rimDirRef.current.color.copy(FILL_NIGHT).lerp(FILL_DAY, m);
    }
    if (windowBounceRef.current) {
      windowBounceRef.current.intensity = m * 3.2;
    }
    if (nightCozyARef.current) {
      nightCozyARef.current.intensity = (1 - m) * 6.2;
    }
    if (nightCozyBRef.current) {
      nightCozyBRef.current.intensity = (1 - m) * 2.6;
    }
  });

  // IMPORTANT: Use initLight (initial value only!) so React NEVER overwrites useFrame's smooth lerp on toggle!
  return (
    <>
      <ambientLight ref={ambRef} intensity={initLight ? 0.56 : 0.44} color={initLight ? '#fff6eb' : '#cbd5e1'} />
      <hemisphereLight
        ref={hemiRef}
        args={[
          initLight ? '#fff2dc' : '#60a5fa',
          initLight ? '#8c694b' : '#1e2536',
          initLight ? 0.62 : 0.46,
        ]}
      />
      <directionalLight
        ref={mainDirRef}
        position={[7.5, 11.5, 5.5]}
        intensity={initLight ? 1.55 : 0.95}
        color={initLight ? '#ffe5be' : '#93c5fd'}
        castShadow
        shadow-mapSize-width={isMobile ? 512 : 2048}
        shadow-mapSize-height={isMobile ? 512 : 2048}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0004}
      />
      <directionalLight
        ref={rimDirRef}
        position={[-6.5, 6.0, 7.5]}
        intensity={0.48}
        color={initLight ? '#dbeafe' : '#c4b5fd'}
      />
      <pointLight
        ref={windowBounceRef}
        position={[0.6, 2.5, -2.0]}
        intensity={initLight ? 3.2 : 0}
        distance={9}
        decay={2}
        color="#ffd599"
      />
      <pointLight
        ref={nightCozyARef}
        position={[-0.4, 3.2, -0.2]}
        intensity={initLight ? 0 : 6.2}
        distance={12}
        decay={2}
        color="#ffd394"
      />
      <pointLight
        ref={nightCozyBRef}
        position={[0.8, 2.2, 1.6]}
        intensity={initLight ? 0 : 2.6}
        distance={9}
        decay={2}
        color="#fde68a"
      />
    </>
  );
}

function HotspotProjector({
  pinRefs,
  pinLayerRef,
  hidePins,
  controlsRef,
}: {
  pinRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
  pinLayerRef: React.MutableRefObject<HTMLDivElement | null>;
  hidePins: boolean;
  controlsRef: React.MutableRefObject<ComponentRef<typeof OrbitControls> | null>;
}) {
  const { camera, size } = useThree();
  const projected = useRef(new THREE.Vector3());

  useFrame(() => {
    // Auto-hide room pins whenever focused on a zone, Dota 2 card is open, OR user zooms in close to inspect any object!
    const dist = controlsRef.current
      ? camera.position.distanceTo(controlsRef.current.target)
      : camera.position.length();
    const shouldHide = hidePins || dist < 7.6;

    if (pinLayerRef.current) {
      pinLayerRef.current.style.opacity = shouldHide ? '0' : '1';
      pinLayerRef.current.style.pointerEvents = 'none';
    }

    for (const spot of ROOM_HOTSPOTS) {
      const el = pinRefs.current[spot.zone];
      if (!el) continue;

      if (shouldHide) {
        el.style.pointerEvents = 'none';
        continue;
      }

      projected.current.set(spot.worldPos[0], spot.worldPos[1], spot.worldPos[2]);
      projected.current.project(camera);

      const isBehind = projected.current.z > 1;
      const x = (projected.current.x * 0.5 + 0.5) * size.width;
      const y = (-projected.current.y * 0.5 + 0.5) * size.height;

      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.style.visibility = isBehind ? 'hidden' : 'visible';
      el.style.pointerEvents = isBehind ? 'none' : 'auto';
    }
  });

  return null;
}

function IsometricCameraDirector({
  focusedZone,
  liveAppsPhoneOpen,
  resetNonce,
  controlsRef,
}: {
  focusedZone: TheaterZoneId | null;
  liveAppsPhoneOpen: boolean;
  resetNonce: number;
  controlsRef: React.MutableRefObject<ComponentRef<typeof OrbitControls> | null>;
}) {
  const { camera, size, gl } = useThree();
  const isPortraitMobile = size.width < 768 && size.width < size.height;

  const isTransitioning = useRef(false);
  const resetLockUntil = useRef(0);
  const scrollBackCount = useRef(0);
  const lastScrollBackAt = useRef(0);
  const goalPos = useRef(new THREE.Vector3(...ISO_CAM_DESKTOP));
  const goalTarget = useRef(new THREE.Vector3(...ISO_TARGET));

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    if (persp.isPerspectiveCamera) {
      persp.fov = isPortraitMobile ? 40 : 32;
      persp.updateProjectionMatrix();
    }
  }, [camera, isPortraitMobile]);

  useEffect(() => {
    if (focusedZone) {
      const view = FOCUS_VIEWS[focusedZone];
      goalPos.current.set(...view.pos);
      goalTarget.current.set(...view.target);
    } else if (liveAppsPhoneOpen) {
      goalPos.current.set(
        ...(isPortraitMobile ? PHONE_FOCUS_VIEW.mobilePos : PHONE_FOCUS_VIEW.desktopPos),
      );
      goalTarget.current.set(...PHONE_FOCUS_VIEW.target);
    } else {
      goalPos.current.set(...(isPortraitMobile ? ISO_CAM_MOBILE : ISO_CAM_DESKTOP));
      goalTarget.current.set(...ISO_TARGET);
    }
    scrollBackCount.current = 0;
    isTransitioning.current = true;
  }, [focusedZone, liveAppsPhoneOpen, resetNonce, isPortraitMobile]);

  // 2 consecutive scroll-back (zoom-out) wheel actions smoothly return the camera to the default room view!
  useEffect(() => {
    const dom = gl.domElement;
    const onWheel = (e: WheelEvent) => {
      if (focusedZone || liveAppsPhoneOpen) return;
      if (e.deltaY < -2) {
        // Scrolling IN resets the scroll-back counter
        scrollBackCount.current = 0;
        return;
      }
      if (e.deltaY <= 2) return;

      const now = performance.now();
      const elapsed = now - lastScrollBackAt.current;
      // Ignore sub-90ms duplicate trackpad micro-events from a single flick
      if (elapsed < 90) return;

      if (elapsed > 1800) {
        scrollBackCount.current = 1;
      } else {
        scrollBackCount.current += 1;
      }
      lastScrollBackAt.current = now;

      if (scrollBackCount.current >= 2) {
        const defPos = isPortraitMobile ? ISO_CAM_MOBILE : ISO_CAM_DESKTOP;
        const posVec = new THREE.Vector3(...defPos);
        const tgtVec = new THREE.Vector3(...ISO_TARGET);
        const curTgt = controlsRef.current ? controlsRef.current.target : tgtVec;

        // Only trigger smooth return if camera/target has moved away from default room overview
        if (camera.position.distanceTo(posVec) > 0.35 || curTgt.distanceTo(tgtVec) > 0.2) {
          e.preventDefault();
          e.stopPropagation();
          goalPos.current.copy(posVec);
          goalTarget.current.copy(tgtVec);
          isTransitioning.current = true;
          resetLockUntil.current = now + 450;
        }
        scrollBackCount.current = 0;
      }
    };

    dom.addEventListener('wheel', onWheel, { capture: true, passive: false });
    return () => dom.removeEventListener('wheel', onWheel, { capture: true });
  }, [gl, camera, controlsRef, focusedZone, liveAppsPhoneOpen, isPortraitMobile]);

  useFrame((_state, delta) => {
    if (!isTransitioning.current || !controlsRef.current) return;
    const dt = Math.min(delta, 0.05);

    camera.position.x = THREE.MathUtils.damp(camera.position.x, goalPos.current.x, 6.5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, goalPos.current.y, 6.5, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, goalPos.current.z, 6.5, dt);

    controlsRef.current.target.x = THREE.MathUtils.damp(
      controlsRef.current.target.x,
      goalTarget.current.x,
      6.5,
      dt,
    );
    controlsRef.current.target.y = THREE.MathUtils.damp(
      controlsRef.current.target.y,
      goalTarget.current.y,
      6.5,
      dt,
    );
    controlsRef.current.target.z = THREE.MathUtils.damp(
      controlsRef.current.target.z,
      goalTarget.current.z,
      6.5,
      dt,
    );
    controlsRef.current.update();

    if (
      camera.position.distanceTo(goalPos.current) < 0.03 &&
      controlsRef.current.target.distanceTo(goalTarget.current) < 0.03
    ) {
      isTransitioning.current = false;
    }
  });

  // Always allow zooming anywhere under cursor & panning up close to inspect ANY 3D object clearly!
  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={ISO_TARGET}
      enableDamping
      dampingFactor={0.07}
      enablePan
      screenSpacePanning
      enableZoom
      zoomToCursor
      zoomSpeed={0.95}
      minDistance={1.35}
      maxDistance={21.5}
      rotateSpeed={0.65}
      minPolarAngle={0.28}
      maxPolarAngle={Math.PI / 2 - 0.08}
      minAzimuthAngle={-0.45}
      maxAzimuthAngle={Math.PI / 2 + 0.45}
      onStart={() => {
        if (performance.now() < resetLockUntil.current) return;
        isTransitioning.current = false;
      }}
    />
  );
}

export function CinemaScene({
  activeZone,
  focusedZone,
  activeProject,
  activeProjectIndex,
  resetNonce,
  theme,
  onSelectObject,
  onSelectProjectIndex,
  onOpenProjectModal,
  onOpenAdmin,
  onOpenPlayConsole,
}: CinemaSceneProps) {
  const { data: portfolio, playConsoleProfile, playConsoleApps, downloadActiveCv } = usePortfolio();
  const isLight = theme === 'light';
  const isMobile = useMemo(() => isMobilePhone(), []);

  const [hoveredZone, setHoveredZone] = useState<TheaterZoneId | null>(null);
  const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pinLayerRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);

  // Interactive 3D sub-section states
  const [openDesktopFolder, setOpenDesktopFolder] = useState<number | null>(null);
  const [dotaCardOpen, setDotaCardOpen] = useState(false);
  const [liveAppsPhoneOpen, setLiveAppsPhoneOpen] = useState(false);
  const [hobbyToast, setHobbyToast] = useState<string | null>(null);
  const hobbyTimerRef = useRef<number | null>(null);
  const [aboutSpread, setAboutSpread] = useState(0);
  const [aboutFlipNonce, setAboutFlipNonce] = useState(0);
  const [aboutFlipDir, setAboutFlipDir] = useState<1 | -1>(1);
  const [selectedLibraryItem, setSelectedLibraryItem] = useState<LibraryItemId | null>(null);
  const [skillGroupIndex, setSkillGroupIndex] = useState(1);
  const [selectedSkillLogo, setSelectedSkillLogo] = useState<SkillLogoId | null>('flutter');

  const handleNotifyHobby = useCallback((msg: string) => {
    setHobbyToast(msg);
    if (hobbyTimerRef.current) window.clearTimeout(hobbyTimerRef.current);
    hobbyTimerRef.current = window.setTimeout(() => setHobbyToast(null), 3800);
  }, []);

  useEffect(() => {
    if (focusedZone !== 'experience') {
      setSelectedLibraryItem(null);
    }
    if (focusedZone !== 'lobby') {
      setOpenDesktopFolder(null);
    }
    if (focusedZone) {
      setDotaCardOpen(false);
      setLiveAppsPhoneOpen(false);
    }
  }, [focusedZone]);

  useEffect(() => {
    setDotaCardOpen(false);
    setLiveAppsPhoneOpen(false);
    setSelectedLibraryItem(null);
    setOpenDesktopFolder(null);
  }, [resetNonce]);

  const handleHoverZone = useCallback((zone: TheaterZoneId | null) => {
    setHoveredZone(zone);
    document.body.style.cursor = zone ? 'pointer' : 'auto';
  }, []);

  const handleFlipAboutPage = useCallback((dir: 1 | -1) => {
    setAboutFlipDir(dir);
    setAboutFlipNonce((n) => n + 1);
    setTimeout(() => {
      setAboutSpread((s) => (s + 1) % 2);
    }, 180);
  }, []);

  const handleSelectSkillLogo = useCallback((logo: SkillLogoId) => {
    setSelectedSkillLogo(logo);
    setSkillGroupIndex(SKILL_LOGO_META[logo].groupIndex);
  }, []);

  const handleSelectSkillGroup = useCallback((idx: number) => {
    setSkillGroupIndex(idx);
    setSelectedSkillLogo(null);
  }, []);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  const getZoneAccent = (zone: TheaterZoneId) => {
    const found = CINEMA_REELS.find((r) => r.id === zone) || CINEMA_REELS[0];
    return isLight ? found.accentLight : found.accentDark;
  };

  return (
    <div className="fixed inset-0 h-full w-full">
      <Canvas
        shadows={isMobile ? 'basic' : true}
        dpr={isMobile ? [1, 1.15] : [1, 2]}
        camera={{
          fov: isMobile ? 40 : 32,
          near: 0.1,
          far: 80,
          position: isMobile ? ISO_CAM_MOBILE : ISO_CAM_DESKTOP,
        }}
        gl={{
          antialias: !isMobile,
          powerPreference: isMobile ? 'default' : 'high-performance',
          stencil: false,
          depth: true,
        }}
        onPointerMissed={() => {
          if (focusedZone) {
            onSelectObject(null);
          } else if (dotaCardOpen) {
            setDotaCardOpen(false);
          } else if (liveAppsPhoneOpen) {
            setLiveAppsPhoneOpen(false);
          }
        }}
      >
        <DayNightAtmosphere isLight={isLight} isMobile={isMobile} />

        <Suspense fallback={null}>
          <group position={[0, -0.04, 0]}>
            {SCENE_CONFIG.USE_CUSTOM_BLENDER_GLB ? (
              <CustomBlenderTheaterModel />
            ) : (
              <TheaterArchitecture
                portfolio={portfolio}
                playConsoleProfile={playConsoleProfile}
                playConsoleApps={playConsoleApps}
                activeZone={activeZone}
                focusedZone={focusedZone}
                activeProjectIndex={activeProjectIndex}
                aboutSpread={aboutSpread}
                aboutFlipNonce={aboutFlipNonce}
                aboutFlipDir={aboutFlipDir}
                selectedLibraryItem={selectedLibraryItem}
                skillGroupIndex={skillGroupIndex}
                selectedSkillLogo={selectedSkillLogo}
                dotaCardOpen={dotaCardOpen}
                liveAppsPhoneOpen={liveAppsPhoneOpen}
                theme={theme}
                hoveredZone={hoveredZone}
                onHoverZone={handleHoverZone}
                onSelectObject={(z) => onSelectObject(z)}
                onSelectProjectIndex={onSelectProjectIndex}
                onFlipAboutPage={handleFlipAboutPage}
                onSelectLibraryItem={setSelectedLibraryItem}
                onSelectSkillLogo={handleSelectSkillLogo}
                onToggleDotaCard={(open) => {
                  setDotaCardOpen(open);
                  if (open) setLiveAppsPhoneOpen(false);
                }}
                onToggleLiveAppsPhone={(open) => {
                  setLiveAppsPhoneOpen(open);
                  if (open) setDotaCardOpen(false);
                }}
                onOpenPlayConsole={() => {
                  setLiveAppsPhoneOpen(false);
                  onOpenPlayConsole();
                }}
                onDownloadCv={() => downloadActiveCv()}
                onOpenAdmin={onOpenAdmin}
                onNotifyHobby={handleNotifyHobby}
              />
            )}

            <CinemaScreen
              portfolio={portfolio}
              activeZone={activeZone}
              focusedZone={focusedZone}
              activeProject={activeProject}
              openDesktopFolder={openDesktopFolder}
              theme={theme}
              hoveredZone={hoveredZone}
              onHoverZone={handleHoverZone}
              onSelectObject={(z) => onSelectObject(z)}
              onSelectDesktopFolder={setOpenDesktopFolder}
            />

            {!isMobile && (
              <ContactShadows
                frames={1}
                resolution={256}
                position={[0, -0.53, 0]}
                opacity={isLight ? 0.42 : 0.62}
                scale={14}
                blur={2.1}
                far={5}
                color={isLight ? '#3d2412' : '#020408'}
              />
            )}
          </group>

          {!isLight && (
            <Sparkles
              count={isMobile ? 10 : 32}
              scale={[5.4, 3.4, 5.4]}
              position={[0, 2.0, 0]}
              size={1.2}
              speed={0.14}
              opacity={0.28}
              color="#fde68a"
            />
          )}
        </Suspense>

        <HotspotProjector
          pinRefs={pinRefs}
          pinLayerRef={pinLayerRef}
          hidePins={Boolean(focusedZone) || dotaCardOpen || liveAppsPhoneOpen}
          controlsRef={controlsRef}
        />
        <IsometricCameraDirector
          focusedZone={focusedZone}
          liveAppsPhoneOpen={liveAppsPhoneOpen}
          resetNonce={resetNonce}
          controlsRef={controlsRef}
        />
      </Canvas>

      {/* Native Projected Room Discovery Pins (Auto-hidden when focused, viewing Dota 2 card, or zoomed in close!) */}
      <div
        ref={pinLayerRef}
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden transition-opacity duration-250"
      >
        {ROOM_HOTSPOTS.map((spot) => {
          const accent = getZoneAccent(spot.zone);
          const isHovered = hoveredZone === spot.zone;
          return (
            <button
              key={spot.zone}
              ref={(el) => {
                pinRefs.current[spot.zone] = el;
              }}
              type="button"
              onClick={() => onSelectObject(spot.zone)}
              onMouseEnter={() => handleHoverZone(spot.zone)}
              onMouseLeave={() => handleHoverZone(null)}
              style={{ visibility: 'hidden' }}
              className={`absolute left-0 top-0 flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[8.5px] font-medium tracking-wide shadow-sm backdrop-blur-md transition-[background-color,border-color,opacity] duration-150 cursor-pointer whitespace-nowrap sm:text-[9px] ${
                isHovered
                  ? 'border-[var(--accent)] bg-[var(--surface-strong)] text-[var(--ink)] opacity-100'
                  : 'border-white/20 bg-slate-950/60 text-white/95 opacity-85 hover:opacity-100'
              }`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: accent, boxShadow: `0 0 6px ${accent}` }}
              />
              <span>{spot.label}</span>
            </button>
          );
        })}
      </div>

      {/* Playful Micro-Toast, Close Dota 2 Pill & Live Apps 3D Phone Bar */}
      {!focusedZone && (hobbyToast || dotaCardOpen || liveAppsPhoneOpen) && (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4">
          <div
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="cinema-glass pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-full border border-[var(--accent)]/40 px-4 py-2 text-xs font-semibold text-[var(--ink)] shadow-lg backdrop-blur-md"
          >
            {liveAppsPhoneOpen ? (
              <>
                <span className="inline-flex items-center gap-2 text-[var(--ink)]">
                  <img
                    src={playConsoleProfile.logoUrl}
                    alt={playConsoleProfile.developerName}
                    className="h-5 w-5 rounded-md object-cover ring-1 ring-rose-500/50"
                  />
                  <span className="font-bold">{playConsoleProfile.developerName}</span>
                  <span className="hidden font-mono text-[10px] text-[var(--ink-muted)] sm:inline">
                    · Google Play Console
                  </span>
                </span>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLiveAppsPhoneOpen(false);
                    onOpenPlayConsole();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-600 to-red-600 px-3.5 py-1.5 text-[11px] font-bold text-white shadow-md shadow-rose-600/25 transition-all hover:brightness-110 cursor-pointer"
                >
                  <Smartphone className="h-3 w-3" />
                  <span>Open Profile</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLiveAppsPhoneOpen(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--ink)] cursor-pointer hover:border-rose-500/50"
                >
                  <X className="h-3 w-3" />
                  <span>Close</span>
                </button>
              </>
            ) : (
              <>
                {hobbyToast && <span>{hobbyToast}</span>}
                {dotaCardOpen && (
                  <button
                    type="button"
                    onClick={() => setDotaCardOpen(false)}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-white dark:text-slate-950 transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                    <span>Close Card</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Interactive 3D Object Sub-Controls Pill ONLY when focused on a 3D object */}
      {focusedZone && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-3">
          <div className="cinema-glass pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-2xl px-2.5 py-2 shadow-lg sm:gap-2 sm:px-3">
            <button
              type="button"
              onClick={() => onSelectObject(null)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white dark:text-slate-950 transition-opacity hover:opacity-90 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Room</span>
            </button>

            {/* 01 INTRO: Windows 11 Desktop Folder Controls */}
            {focusedZone === 'lobby' && (
              <>
                <button
                  type="button"
                  onClick={() => setOpenDesktopFolder(null)}
                  className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    openDesktopFolder === null
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)] font-semibold ring-1 ring-[var(--accent)]/40'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5 text-sky-400" />
                  <span>Desktop</span>
                </button>
                {['01_Profile', '02_What_I_Build', '03_Highlights'].map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setOpenDesktopFolder(idx)}
                    className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      openDesktopFolder === idx
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)] font-semibold ring-1 ring-[var(--accent)]/40'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <Folder className="h-3.5 w-3.5 text-amber-400" />
                    <span>{lbl}</span>
                  </button>
                ))}
              </>
            )}

            {/* 02 ABOUT ME: Restored 3D Book Page Turn Controls */}
            {focusedZone === 'about' && (
              <>
                <button
                  type="button"
                  onClick={() => handleFlipAboutPage(-1)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)] cursor-pointer hover:border-[var(--accent)]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev Page</span>
                </button>
                <span className="px-1.5 font-mono text-[11px] font-semibold text-[var(--accent-ink)]">
                  {aboutSpread === 0 ? 'Pages 1–2 / 4' : 'Pages 3–4 / 4'}
                </span>
                <button
                  type="button"
                  onClick={() => handleFlipAboutPage(1)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)] cursor-pointer hover:border-[var(--accent)]"
                >
                  <span>Next Page</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}

            {/* 03 SKILLS: Clean Category Buttons Only */}
            {focusedZone === 'skills' && (
              <>
                {portfolio.skillGroups.map((grp, idx) => (
                  <button
                    key={grp.name}
                    type="button"
                    onClick={() => handleSelectSkillGroup(idx)}
                    className={`rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      skillGroupIndex === idx
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)] font-semibold ring-1 ring-[var(--accent)]/40'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {grp.name}
                  </button>
                ))}
              </>
            )}

            {/* 04 PROJECTS (Dynamically supports unlimited projects added via Admin Portal!) */}
            {focusedZone === 'projects' && (
              <>
                {portfolio.projects.length > 5 && (
                  <button
                    type="button"
                    onClick={() =>
                      onSelectProjectIndex(
                        (activeProjectIndex - 1 + portfolio.projects.length) %
                          portfolio.projects.length,
                      )
                    }
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1.5 text-[var(--ink)] cursor-pointer hover:border-[var(--accent)]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                )}
                {portfolio.projects.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectProjectIndex(idx)}
                    className={`rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      idx === activeProjectIndex
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)] font-semibold ring-1 ring-[var(--accent)]/40'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {p.shortTitle}
                  </button>
                ))}
                {portfolio.projects.length > 5 && (
                  <button
                    type="button"
                    onClick={() =>
                      onSelectProjectIndex((activeProjectIndex + 1) % portfolio.projects.length)
                    }
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1.5 text-[var(--ink)] cursor-pointer hover:border-[var(--accent)]"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenProjectModal(activeProject)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] cursor-pointer"
                >
                  <span>More Info</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              </>
            )}

            {/* 05 EXPERIENCE: Opening Books & Individual Objects */}
            {focusedZone === 'experience' && (
              <>
                <span className="font-mono text-[11px] text-[var(--ink-secondary)]">
                  {selectedLibraryItem
                    ? 'Click another book or object on any shelf'
                    : 'Click any named book to open it, or click a diploma, trophy, medal or scroll'}
                </span>
                {selectedLibraryItem && (
                  <button
                    type="button"
                    onClick={() => setSelectedLibraryItem(null)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)] cursor-pointer hover:border-[var(--accent)]"
                  >
                    <X className="h-3 w-3" />
                    <span>Close & Put Back</span>
                  </button>
                )}
              </>
            )}

            {/* 06 CONTACT & CV */}
            {focusedZone === 'contact' && (
              <span className="hidden font-mono text-[11px] text-[var(--ink-secondary)] sm:inline">
                Click the 3D CV to download PDF · Click the Contact Letter to copy email · Scroll zooms to cursor
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
