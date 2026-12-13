import { Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles, useGLTF } from '@react-three/drei';
import {
  SCENE_CONFIG,
  VIP_SEAT_LOOK_AT,
  VIP_SEAT_POSITION,
  type ThemeMode,
} from '@/config/scene';
import type { ProjectItem, TheaterZoneId } from '@/data/portfolio';
import { CinemaScreen } from './CinemaScreen';
import { TheaterArchitecture } from './TheaterArchitecture';

interface CinemaSceneProps {
  activeZone: TheaterZoneId;
  activeProject: ProjectItem;
  theme: ThemeMode;
  demoPlaying: boolean;
  demoProgress: number;
  onScreenClick: () => void;
}

function CustomBlenderTheaterModel() {
  const { scene } = useGLTF(SCENE_CONFIG.CUSTOM_GLB_PATH);
  return <primitive object={scene} />;
}

function ExposureController({ isLight }: { isLight: boolean }) {
  const { gl } = useThree();
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = isLight ? 0.92 : 1.04;
  }, [gl, isLight]);
  return null;
}

function SeatedCameraRig() {
  const { camera, gl, size } = useThree();
  const isPortraitMobile = size.width < 768 && size.width < size.height;

  // Desktop stays 100% locked to VIP_SEAT_POSITION & fov 56;
  // Portrait mobile adjusts FOV & seat row back cleanly so the entire wide cinema screen is legible.
  const basePos = useRef(new THREE.Vector3(...VIP_SEAT_POSITION));
  const baseLook = useRef(new THREE.Vector3(...VIP_SEAT_LOOK_AT));
  const currentLook = useRef(new THREE.Vector3(...VIP_SEAT_LOOK_AT));

  const hoverOffset = useRef({ x: 0, y: 0 });
  const dragOffset = useRef({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    if (isPortraitMobile) {
      basePos.current.set(0, 2.75, 7.15);
      baseLook.current.set(0, 3.2, -7.45);
      if (persp.isPerspectiveCamera) {
        persp.fov = 74;
        persp.updateProjectionMatrix();
      }
    } else {
      basePos.current.set(...VIP_SEAT_POSITION);
      baseLook.current.set(...VIP_SEAT_LOOK_AT);
      if (persp.isPerspectiveCamera) {
        persp.fov = 56;
        persp.updateProjectionMatrix();
      }
    }
    camera.position.copy(basePos.current);
    camera.lookAt(baseLook.current);
  }, [camera, isPortraitMobile]);

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      hoverOffset.current.x = nx * 0.75;
      hoverOffset.current.y = -ny * 0.3;

      if (isDragging.current) {
        const dx = e.clientX - lastPointer.current.x;
        const dy = e.clientY - lastPointer.current.y;
        lastPointer.current = { x: e.clientX, y: e.clientY };
        dragOffset.current.x = THREE.MathUtils.clamp(dragOffset.current.x - dx * 0.015, -4.2, 4.2);
        dragOffset.current.y = THREE.MathUtils.clamp(dragOffset.current.y + dy * 0.008, -1.4, 1.6);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging.current = true;
      lastPointer.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = () => {
      isDragging.current = false;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [gl]);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    camera.position.copy(basePos.current);

    const targetX = baseLook.current.x + hoverOffset.current.x + dragOffset.current.x;
    const targetY = baseLook.current.y + hoverOffset.current.y + dragOffset.current.y;
    const targetZ = baseLook.current.z;

    currentLook.current.x = THREE.MathUtils.damp(currentLook.current.x, targetX, 5.5, dt);
    currentLook.current.y = THREE.MathUtils.damp(currentLook.current.y, targetY, 5.5, dt);
    currentLook.current.z = THREE.MathUtils.damp(currentLook.current.z, targetZ, 5.5, dt);

    camera.lookAt(currentLook.current);
  });

  return null;
}

export function CinemaScene({
  activeZone,
  activeProject,
  theme,
  demoPlaying,
  demoProgress,
  onScreenClick,
}: CinemaSceneProps) {
  const isLight = theme === 'light';
  const bgColor = isLight ? '#d8e1ec' : '#05070c';

  return (
    <div className="fixed inset-0 h-full w-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ fov: 56, near: 0.1, far: 60, position: VIP_SEAT_POSITION }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[bgColor, 15, 34]} />

        <ExposureController isLight={isLight} />

        {/* Calibrated Lighting: Zero washout in Light Mode, Rich depth in Dark Mode */}
        <ambientLight intensity={isLight ? 0.58 : 0.28} color={isLight ? '#f8fafc' : '#94a3b8'} />
        <hemisphereLight
          args={[
            isLight ? '#ffffff' : '#38bdf8',
            isLight ? '#94a3b8' : '#090d16',
            isLight ? 0.48 : 0.38,
          ]}
        />
        {isLight ? (
          <>
            <directionalLight position={[-4, 7.2, 5.5]} intensity={0.85} color="#ffffff" />
            <directionalLight position={[5, 5.5, 2]} intensity={0.4} color="#e2e8f0" />
          </>
        ) : (
          <>
            <spotLight
              position={[0, 7.2, 6.2]}
              angle={0.62}
              penumbra={0.85}
              intensity={15}
              distance={26}
              color="#e0f2fe"
            />
            <pointLight position={[-6.8, 4.6, 0.5]} intensity={4.5} distance={16} color="#2dd4bf" />
            <pointLight position={[6.8, 4.6, 0.5]} intensity={4.5} distance={16} color="#a78bfa" />
            <pointLight position={[0, 1.5, 4.5]} intensity={3} distance={12} color="#f5a623" />
          </>
        )}

        <Suspense fallback={null}>
          {SCENE_CONFIG.USE_CUSTOM_BLENDER_GLB ? (
            <CustomBlenderTheaterModel />
          ) : (
            <TheaterArchitecture activeZone={activeZone} theme={theme} />
          )}

          <CinemaScreen
            activeZone={activeZone}
            activeProject={activeProject}
            theme={theme}
            demoPlaying={demoPlaying}
            demoProgress={demoProgress}
            onScreenClick={onScreenClick}
          />

          {!isLight && (
            <Sparkles
              count={45}
              scale={[11, 5.2, 12]}
              position={[0, 3.4, -1.5]}
              size={1.4}
              speed={0.18}
              opacity={0.3}
              color="#99f6e4"
            />
          )}
        </Suspense>

        <SeatedCameraRig />
      </Canvas>
    </div>
  );
}
