import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { CINEMA_REELS, type ThemeMode } from '@/config/scene';
import { type PortfolioData, type ProjectItem, type TheaterZoneId } from '@/data/portfolio';
import { drawWindowsIntroDesktop } from './dioramaTextures';
import { configureAsyncTexture, isMobilePhone } from '@/utils/mobilePerf';

interface CinemaScreenProps {
  portfolio: PortfolioData;
  activeZone: TheaterZoneId;
  focusedZone: TheaterZoneId | null;
  activeProject: ProjectItem;
  openDesktopFolder: number | null;
  theme: ThemeMode;
  hoveredZone?: TheaterZoneId | null;
  onHoverZone?: (zone: TheaterZoneId | null) => void;
  onSelectObject?: (zone: TheaterZoneId) => void;
  onSelectDesktopFolder?: (folder: number | null) => void;
}

/**
 * Hero Studio Monitor on the developer desk.
 * - Shows a sleek Windows 11 Desktop Home Screen (Bloom wallpaper + taskbar + 3 yellow folders).
 * - Clicking a folder opens a FULLSCREEN MAXIMIZED Windows 11 window covering 100% of the desktop
 *   so the desktop background/icons are completely hidden behind the opened folder!
 * - Sandip's mountain portrait photo now lives in the hanging wall photo frame.
 */
export function CinemaScreen({
  portfolio,
  focusedZone,
  openDesktopFolder,
  theme,
  hoveredZone,
  onHoverZone,
  onSelectObject,
  onSelectDesktopFolder,
}: CinemaScreenProps) {
  const rimMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const bodyMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const standMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const themeMixRef = useRef(theme === 'light' ? 1 : 0);

  const isLight = theme === 'light';
  const isFocused = focusedZone === 'lobby';
  const isHovered = hoveredZone === 'lobby';
  const introReel = CINEMA_REELS[0];
  const accent = isLight ? introReel.accentLight : introReel.accentDark;

  const { canvas, texture, scale } = useMemo(() => {
    const mobile = isMobilePhone();
    const s = mobile ? 0.6 : 1;
    const c = document.createElement('canvas');
    c.width = Math.round(1200 * s);
    c.height = Math.round(840 * s);
    const tex = configureAsyncTexture(c, 8);
    return { canvas: c, texture: tex, scale: s };
  }, []);

  const bodyDark = useMemo(() => new THREE.Color('#1e2430'), []);
  const bodyLight = useMemo(() => new THREE.Color('#edeae4'), []);
  const standDark = useMemo(() => new THREE.Color('#475569'), []);
  const standLight = useMemo(() => new THREE.Color('#d4d8de'), []);

  useEffect(() => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawWindowsIntroDesktop(
      ctx,
      1200,
      840,
      isFocused ? openDesktopFolder : null,
      isFocused,
      portfolio,
    );
    texture.needsUpdate = true;
  }, [canvas, texture, scale, isFocused, openDesktopFolder, portfolio]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;

    themeMixRef.current = THREE.MathUtils.damp(themeMixRef.current, isLight ? 1 : 0, 0.85, dt);
    const m = themeMixRef.current;

    if (bodyMatRef.current) {
      bodyMatRef.current.color.copy(bodyDark).lerp(bodyLight, m);
    }
    if (standMatRef.current) {
      standMatRef.current.color.copy(standDark).lerp(standLight, m);
    }
    if (rimMatRef.current) {
      const baseGlow = isHovered || isFocused ? (isLight ? 0.95 : 1.85) : isLight ? 0.35 : 1.0;
      rimMatRef.current.emissiveIntensity = baseGlow + Math.sin(t * 2.0) * 0.12;
    }
  });

  useEffect(() => () => texture.dispose(), [texture]);

  // Direct 3D UV click handling for Windows 11 desktop folders & maximized window red Close 'X'
  const handleScreenMeshClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!isFocused) {
      onSelectObject?.('lobby');
      return;
    }
    if (!e.uv) return;
    const px = e.uv.x * canvas.width;
    const py = (1 - e.uv.y) * canvas.height;

    if (openDesktopFolder === null) {
      // 3 Golden Windows 11 Desktop Folders on the left column
      if (px >= 32 && px <= 228) {
        if (py >= 40 && py <= 205) {
          onSelectDesktopFolder?.(0);
          return;
        }
        if (py >= 218 && py <= 385) {
          onSelectDesktopFolder?.(1);
          return;
        }
        if (py >= 398 && py <= 565) {
          onSelectDesktopFolder?.(2);
          return;
        }
      }
    } else {
      // Maximized Windows 11 top-right Red Close 'X' button (x: 1132..1200, y: 0..64)
      if (px >= 1110 && px <= 1200 && py >= 0 && py <= 76) {
        onSelectDesktopFolder?.(null);
        return;
      }
    }
  };

  return (
    <group
      position={[-2.56, 2.26, 0.72]}
      rotation={[0, Math.PI / 2 - 0.12, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (!isFocused) onHoverZone?.('lobby');
        else document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        onHoverZone?.(null);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Sculpted Studio Monitor Aluminum Chassis */}
      <RoundedBox
        args={[1.76, 1.24, 0.08]}
        radius={0.032}
        smoothness={4}
        position={[0, 0, -0.045]}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          if (!isFocused) onSelectObject?.('lobby');
        }}
      >
        <meshStandardMaterial ref={bodyMatRef} color={isLight ? '#edeae4' : '#1e2430'} roughness={0.35} metalness={0.35} />
      </RoundedBox>

      {/* Slim Dark Inner Bezel Frame */}
      <mesh position={[0, 0, -0.002]}>
        <planeGeometry args={[1.68, 1.16]} />
        <meshStandardMaterial color="#0b0f18" roughness={0.45} metalness={0.2} />
      </mesh>

      {/* PC Screen — Authentic Windows 11 Home Screen & Maximized Folder Windows */}
      <mesh position={[0, 0, 0.003]} onClick={handleScreenMeshClick}>
        <planeGeometry args={[1.62, 1.13]} />
        <meshStandardMaterial
          map={texture}
          emissive="#ffffff"
          emissiveMap={texture}
          emissiveIntensity={isFocused ? 0.92 : isLight ? 0.56 : 0.86}
          roughness={0.32}
          metalness={0.02}
        />
      </mesh>

      {/* Windows Blue Accent Indicator Bar beneath Monitor Chin */}
      <mesh position={[0, -0.61, 0.004]}>
        <boxGeometry args={[0.38, 0.016, 0.012]} />
        <meshStandardMaterial
          ref={rimMatRef}
          color={isFocused ? '#38bdf8' : accent}
          emissive={isFocused ? '#38bdf8' : accent}
          emissiveIntensity={isLight ? 0.35 : 1.0}
          toneMapped={isLight}
        />
      </mesh>

      {/* Brushed Aluminum L-Stand Neck & Foot */}
      <RoundedBox
        args={[0.24, 0.34, 0.05]}
        radius={0.015}
        position={[0, -0.71, -0.09]}
        rotation={[0.08, 0, 0]}
        castShadow
      >
        <meshStandardMaterial ref={standMatRef} color={isLight ? '#d4d8de' : '#475569'} roughness={0.32} metalness={0.68} />
      </RoundedBox>
      <RoundedBox
        args={[0.54, 0.032, 0.34]}
        radius={0.012}
        position={[0, -0.864, -0.02]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={isLight ? '#d4d8de' : '#475569'} roughness={0.32} metalness={0.68} />
      </RoundedBox>

      {/* Soft Ambient Monitor Bounce Glow onto Desk */}
      <pointLight
        position={[0, 0.05, 0.65]}
        intensity={isLight ? 0.7 : 2.6}
        distance={3.8}
        decay={2}
        color="#38bdf8"
      />
    </group>
  );
}
