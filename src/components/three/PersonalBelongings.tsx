import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import {
  createBasketballTexture,
  createCR7JerseyTexture,
  createDota2EmblemTexture,
  createDota2StatsTexture,
  createFootballTexture,
  createRealMadridFrameTexture,
  createSiuuuTextTexture,
  createSpotifyIUTexture,
  createVinylCDTexture,
} from './dioramaTextures';
import { iuMusicPlayer } from '@/lib/iuMusicPlayer';
import { isMobilePhone } from '@/utils/mobilePerf';

const FLOOR_Y = 0.26;

interface PersonalBelongingsProps {
  isLight: boolean;
  dotaCardOpen: boolean;
  onToggleDotaCard: (open: boolean) => void;
  onNotifyHobby?: (msg: string) => void;
}

/**
 * Sandip's Clean, Realistic & Interactive Personal Belongings inside the 3D Developer Studio:
 * 1. CR7 (#7 Real Madrid White & Gold) Figurine on PC desk in iconic "SIUUUUU!" wide-arm hand gesture pose!
 * 2. Real Madrid #7 Collector Jersey Frame on the right wall beside the window!
 * 3. Compact IU Music Spotify Tabletop Stand + spinning mini 3D CD on the left corner of the PC desk!
 * 4. Minimalist Walnut 2-Tier Ball Stand (Football & Basketball cleanly racked, click to juggle/dribble!)
 * 5. Tidy Trekking & Hiking Gear Station (Backpack + Trekking Poles + Aligned Hiking Boots on gear mat, off the rug!)
 * 6. Dota 2 Gamer Shrine featuring the sculpted 3D Dota 2 Logo in the center + Archon ring + Spectre 80% WR hologram!
 */
export function PersonalBelongings({
  isLight,
  dotaCardOpen,
  onToggleDotaCard,
  onNotifyHobby,
}: PersonalBelongingsProps) {
  // Album CD starts neatly closed; clicking opens the CD and plays royalty-free IU-inspired music (3D mode only!)
  const [iuPlaying, setIuPlaying] = useState(false);

  // Audio refs (CR7 user-uploaded SIUUUUU! sound effect synced with 3D text fade-out)
  const cr7AudioRef = useRef<HTMLAudioElement | null>(null);
  const cr7AudioStartedRef = useRef(false);

  useEffect(() => {
    const audio = new Audio(`${import.meta.env.BASE_URL}audio/cr7-siuuu.mp4`);
    audio.preload = 'auto';
    audio.volume = 0.92;
    cr7AudioRef.current = audio;

    return () => {
      audio.pause();
      audio.currentTime = 0;
      cr7AudioRef.current = null;
      // Guarantee IU music stops immediately whenever 3D View unmounts (e.g. Simple View selected!)
      iuMusicPlayer.stop();
    };
  }, []);

  // Keep IU royalty-free music strictly tied to Album CD open/closed state
  useEffect(() => {
    if (iuPlaying) {
      iuMusicPlayer.start();
    } else {
      iuMusicPlayer.stop();
    }
  }, [iuPlaying]);

  // Animation refs
  const cr7GroupRef = useRef<THREE.Group | null>(null);
  const cr7LeftArmRef = useRef<THREE.Group | null>(null);
  const cr7RightArmRef = useRef<THREE.Group | null>(null);
  const cr7RingRef = useRef<THREE.Mesh | null>(null);
  const cr7SiuuuTextRef = useRef<THREE.Mesh | null>(null);
  const cr7SiuuuMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const cr7AnimTime = useRef(-1);

  const madridGlowRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const madridPulseT = useRef(0);

  const iuDiscRef = useRef<THREE.Group | null>(null);
  const iuNotesRef = useRef<THREE.Group | null>(null);

  const footballRef = useRef<THREE.Mesh | null>(null);
  const footballBounceT = useRef(-1);

  const basketballRef = useRef<THREE.Mesh | null>(null);
  const basketballBounceT = useRef(-1);

  const trekGroupRef = useRef<THREE.Group | null>(null);
  const trekCompassRef = useRef<THREE.Group | null>(null);
  const trekAnimT = useRef(-1);

  const dotaLogoRef = useRef<THREE.Group | null>(null);
  const dotaBladesRef = useRef<THREE.Group | null>(null);
  const dotaCardRef = useRef<THREE.Group | null>(null);
  const dotaBurstT = useRef(-1);

  const isMobile = useMemo(() => isMobilePhone(), []);
  const [dotaEverOpened, setDotaEverOpened] = useState(false);
  useEffect(() => {
    if (dotaCardOpen) setDotaEverOpened(true);
  }, [dotaCardOpen]);

  // High-DPI Textures (automatically downscaled on mobile; Dota 2 hologram card lazy-loaded on mobile!)
  const cr7JerseyTex = useMemo(() => createCR7JerseyTexture(), []);
  const realMadridFrameTex = useMemo(() => createRealMadridFrameTexture(), []);
  const spotifyIUTex = useMemo(() => createSpotifyIUTexture(iuPlaying), [iuPlaying]);
  const vinylCDTex = useMemo(() => createVinylCDTexture(), []);
  const footballTex = useMemo(() => createFootballTexture(), []);
  const basketballTex = useMemo(() => createBasketballTexture(), []);
  const dota2EmblemTex = useMemo(() => createDota2EmblemTexture(), []);
  const dota2StatsTex = useMemo(
    () => (!isMobile || dotaCardOpen || dotaEverOpened ? createDota2StatsTexture() : null),
    [isMobile, dotaCardOpen, dotaEverOpened],
  );
  const siuuuTextTex = useMemo(() => createSiuuuTextTexture(), []);

  useEffect(() => () => cr7JerseyTex.dispose(), [cr7JerseyTex]);
  useEffect(() => () => realMadridFrameTex.dispose(), [realMadridFrameTex]);
  useEffect(() => () => spotifyIUTex.dispose(), [spotifyIUTex]);
  useEffect(() => () => vinylCDTex.dispose(), [vinylCDTex]);
  useEffect(() => () => footballTex.dispose(), [footballTex]);
  useEffect(() => () => basketballTex.dispose(), [basketballTex]);
  useEffect(() => () => dota2EmblemTex.dispose(), [dota2EmblemTex]);
  useEffect(() => () => { dota2StatsTex?.dispose(); }, [dota2StatsTex]);
  useEffect(() => () => siuuuTextTex.dispose(), [siuuuTextTex]);

  // Resting CR7 SIUUU! iconic open-arm diagonal downward-and-back angle
  const SIUUU_REST_Z = 0.86;
  const SIUUU_REST_X = 0.28;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;

    // 1. CR7 Iconic "SIUUUUU!" Hand Gesture + Jump-Spin Celebration + Landing "SIUUUUU!!" 3D Text Pop-Up!
    if (cr7GroupRef.current && cr7LeftArmRef.current && cr7RightArmRef.current) {
      if (cr7AnimTime.current >= 0) {
        cr7AnimTime.current += dt * 1.0;
        const p = cr7AnimTime.current;
        if (p >= 2.05) {
          cr7AnimTime.current = -1;
          cr7GroupRef.current.position.y = 0.06;
          cr7GroupRef.current.rotation.y = 0;
          cr7LeftArmRef.current.rotation.set(SIUUU_REST_X, 0, SIUUU_REST_Z);
          cr7RightArmRef.current.rotation.set(SIUUU_REST_X, 0, -SIUUU_REST_Z);
        } else if (p < 0.72) {
          // Explosive mid-air 360° twist jump!
          const jp = p / 0.72;
          const arc = Math.sin(jp * Math.PI);
          cr7GroupRef.current.position.y = 0.06 + arc * 0.36;
          cr7GroupRef.current.rotation.y = jp * Math.PI * 2;
          const armZ = jp < 0.55 ? THREE.MathUtils.lerp(SIUUU_REST_Z, 2.35, jp / 0.55) : THREE.MathUtils.lerp(2.35, 1.18, (jp - 0.55) / 0.45);
          const armX = jp < 0.55 ? -0.35 : 0.42;
          cr7LeftArmRef.current.rotation.set(armX, 0, armZ);
          cr7RightArmRef.current.rotation.set(armX, 0, -armZ);
        } else {
          // Land wide & hold dramatic SIUUU! hand gesture with golden shockwave
          const hold = Math.min(1, (p - 0.72) / 0.9);
          cr7GroupRef.current.position.y = 0.06;
          cr7GroupRef.current.rotation.y = 0;
          const armZ = THREE.MathUtils.lerp(1.18, SIUUU_REST_Z, hold * hold);
          const armX = THREE.MathUtils.lerp(0.42, SIUUU_REST_X, hold * hold);
          cr7LeftArmRef.current.rotation.set(armX, 0, armZ);
          cr7RightArmRef.current.rotation.set(armX, 0, -armZ);
        }
      }
      if (cr7RingRef.current) {
        const ringMat = cr7RingRef.current.material as THREE.MeshBasicMaterial;
        if (cr7AnimTime.current >= 0.68 && cr7AnimTime.current < 1.48) {
          const rp = (cr7AnimTime.current - 0.68) / 0.8;
          cr7RingRef.current.visible = true;
          cr7RingRef.current.scale.setScalar(1 + rp * 2.0);
          ringMat.opacity = (1 - rp) * 0.85;
        } else {
          cr7RingRef.current.visible = false;
        }
      }
      // Animated "SIUUUUU!!" 3D floating text burst on landing + synced real SIUUU audio with matching fade-out!
      if (cr7SiuuuTextRef.current && cr7SiuuuMatRef.current) {
        const p = cr7AnimTime.current;
        const audio = cr7AudioRef.current;
        if (p >= 0.66 && p < 2.02) {
          const tp = (p - 0.66) / 1.36; // 0..1 across landing & fade
          cr7SiuuuTextRef.current.visible = true;
          // Trigger user's real CR7 SIUUU sound effect right when the text pops up!
          if (!cr7AudioStartedRef.current && audio) {
            cr7AudioStartedRef.current = true;
            audio.muted = false;
            audio.currentTime = 0;
            audio.volume = 0.92;
            audio.play().catch(() => {});
          }
          // Pop-in spring then gentle upward float
          const pop = tp < 0.16 ? THREE.MathUtils.lerp(0.2, 1.18, tp / 0.16) : tp < 0.3 ? THREE.MathUtils.lerp(1.18, 1.0, (tp - 0.16) / 0.14) : 1.0 + (tp - 0.3) * 0.08;
          cr7SiuuuTextRef.current.scale.setScalar(pop);
          cr7SiuuuTextRef.current.position.y = 0.68 + tp * 0.24;
          // Hold full opacity, then smoothly fade BOTH text AND audio volume out together over final 38%!
          const alpha = tp < 0.1 ? tp / 0.1 : tp < 0.62 ? 1.0 : Math.max(0, 1 - (tp - 0.62) / 0.38);
          cr7SiuuuMatRef.current.opacity = alpha;
          if (audio && !audio.paused) {
            const audioFade = tp < 0.62 ? 1.0 : Math.max(0, 1 - (tp - 0.62) / 0.38);
            audio.volume = Math.max(0, Math.min(1, 0.92 * audioFade));
          }
        } else {
          cr7SiuuuTextRef.current.visible = false;
          cr7SiuuuMatRef.current.opacity = 0;
          if (p < 0 && cr7AudioStartedRef.current && audio) {
            audio.pause();
            audio.currentTime = 0;
            cr7AudioStartedRef.current = false;
          }
        }
      }
    }

    // 2. Real Madrid Wall Jersey Frame Gold Shimmer Pulse
    if (madridGlowRef.current) {
      if (madridPulseT.current > 0) {
        madridPulseT.current = Math.max(0, madridPulseT.current - dt * 0.9);
      }
      madridGlowRef.current.emissiveIntensity = 0.22 + madridPulseT.current * 1.1;
    }

    // 3. Compact IU Spotify Desk Stand — Spinning Mini 3D Lilac CD (glides fully closed inside sleeve when stopped!)
    if (iuDiscRef.current) {
      const targetX = iuPlaying ? 0.16 : 0.03;
      iuDiscRef.current.position.x = THREE.MathUtils.damp(iuDiscRef.current.position.x, targetX, 5.5, dt);
      if (iuPlaying) {
        iuDiscRef.current.rotation.z -= dt * 2.5;
      }
    }
    if (iuNotesRef.current) {
      iuNotesRef.current.visible = iuPlaying;
      if (iuPlaying) {
        iuNotesRef.current.children.forEach((child, idx) => {
          const phase = (t * 0.58 + idx * 0.33) % 1;
          child.position.y = 0.22 + phase * 0.28;
          child.position.x = -0.07 + idx * 0.08 + Math.sin(t * 2.8 + idx * 2) * 0.025;
          const sc = Math.sin(phase * Math.PI) * 0.95;
          child.scale.setScalar(Math.max(0.01, sc));
        });
      }
    }

    // 4. Football Keepie-Uppie Juggle (launches off upper rack cradle and lands neatly back!)
    if (footballRef.current) {
      if (footballBounceT.current >= 0) {
        footballBounceT.current += dt * 1.2;
        const p = footballBounceT.current;
        if (p >= 1.5) {
          footballBounceT.current = -1;
          footballRef.current.position.set(0, 0.78, 0);
          footballRef.current.scale.set(1, 1, 1);
        } else {
          const seg = p * 2.0;
          const idx = Math.floor(seg);
          const frac = seg - idx;
          const h = Math.max(0.16, 0.65 * Math.pow(0.66, idx));
          const yOff = Math.sin(frac * Math.PI) * h;
          footballRef.current.position.set(0, 0.78 + yOff, 0);
          footballRef.current.rotation.x += dt * 7.5;
          footballRef.current.rotation.z += dt * 3.8;
          const squash = frac < 0.08 || frac > 0.92 ? 0.88 : 1.0;
          footballRef.current.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
        }
      }
    }

    // 5. Basketball High Crossover Dribble (bounces out slightly in front of rack, then rolls cleanly back!)
    if (basketballRef.current) {
      if (basketballBounceT.current >= 0) {
        basketballBounceT.current += dt * 1.3;
        const p = basketballBounceT.current;
        if (p >= 1.5) {
          basketballBounceT.current = -1;
          basketballRef.current.position.set(0, 0.26, 0);
          basketballRef.current.scale.set(1, 1, 1);
        } else {
          const seg = p * 2.0;
          const idx = Math.floor(seg);
          const frac = seg - idx;
          const h = Math.max(0.22, 0.86 * Math.pow(0.68, idx));
          const yOff = Math.sin(frac * Math.PI) * h;
          const outX = Math.sin((p / 1.5) * Math.PI) * -0.52;
          basketballRef.current.position.set(outX, 0.22 + yOff, 0);
          basketballRef.current.rotation.x -= dt * 9.5;
          basketballRef.current.rotation.y += dt * 4.2;
          const squash = frac < 0.08 || frac > 0.92 ? 0.85 : 1.0;
          basketballRef.current.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
        }
      }
    }

    // 6. Trekking & Hiking Bag (resting naturally on the sofa!) Bounce + Golden Compass Beacon
    if (trekGroupRef.current && trekCompassRef.current) {
      const baseSofaY = FLOOR_Y + 0.72;
      if (trekAnimT.current >= 0) {
        trekAnimT.current += dt * 1.1;
        const p = trekAnimT.current;
        if (p >= 1.6) {
          trekAnimT.current = -1;
          trekGroupRef.current.position.y = baseSofaY;
          trekGroupRef.current.rotation.z = 0;
          trekCompassRef.current.visible = false;
        } else {
          const hop = p < 0.55 ? Math.sin((p / 0.55) * Math.PI) * 0.16 : 0;
          trekGroupRef.current.position.y = baseSofaY + hop;
          trekGroupRef.current.rotation.z = Math.sin(p * Math.PI * 4) * 0.05 * (1 - p / 1.6);
          trekCompassRef.current.visible = true;
          trekCompassRef.current.position.y = 0.88 + Math.sin(p * Math.PI) * 0.2;
          trekCompassRef.current.rotation.y += dt * 4.2;
          const sc = Math.sin((p / 1.6) * Math.PI);
          trekCompassRef.current.scale.setScalar(Math.max(0.01, sc));
        }
      }
    }

    // 7. Dota 2 Shrine — Central Sculpted 3D Dota 2 Logo Spin + Spectre Blades + Hologram Card
    if (dotaLogoRef.current) {
      dotaLogoRef.current.position.y = 0.44 + Math.sin(t * 2.1) * 0.028;
      dotaLogoRef.current.rotation.y += dt * (dotaBurstT.current >= 0 ? 5.8 : 0.85);
    }
    if (dotaBladesRef.current) {
      if (dotaBurstT.current >= 0) {
        dotaBurstT.current += dt * 1.2;
        if (dotaBurstT.current >= 1.3) dotaBurstT.current = -1;
      }
      const speed = dotaBurstT.current >= 0 ? 7.5 : dotaCardOpen ? 2.4 : 1.05;
      dotaBladesRef.current.rotation.y -= dt * speed;
    }
    if (dotaCardRef.current) {
      const targetS = dotaCardOpen ? 1 : 0.001;
      const sc = THREE.MathUtils.damp(dotaCardRef.current.scale.x, targetS, 8, dt);
      dotaCardRef.current.scale.setScalar(sc);
      dotaCardRef.current.position.y = THREE.MathUtils.damp(
        dotaCardRef.current.position.y,
        dotaCardOpen ? 1.54 + Math.sin(t * 1.7) * 0.022 : 0.65,
        8,
        dt,
      );
      dotaCardRef.current.visible = sc > 0.02;
    }
  });

  const setPointer = (on: boolean) => {
    document.body.style.cursor = on ? 'pointer' : 'auto';
  };

  return (
    <group>
      {/* ═══════════════════════════════════════════════════════════════════════
          A. CR7 (#7 REAL MADRID) COLLECTIBLE FIGURINE IN ICONIC "SIUUUUU!" POSE
         ═══════════════════════════════════════════════════════════════════════ */}
      <group
        position={[-1.94, 1.38, 1.84]}
        rotation={[0, 0.92, 0]}
        onClick={(e) => {
          e.stopPropagation();
          cr7AnimTime.current = 0;
          cr7AudioStartedRef.current = false;
          // Unlock browser audio inside the click gesture so delayed landing playback always succeeds!
          const audio = cr7AudioRef.current;
          if (audio) {
            audio.pause();
            audio.muted = true;
            audio.currentTime = 0;
            audio
              .play()
              .then(() => {
                audio.pause();
                audio.muted = false;
                audio.currentTime = 0;
              })
              .catch(() => {
                audio.muted = false;
              });
          }
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointer(true);
        }}
        onPointerOut={() => setPointer(false)}
      >
        {/* Realistic Collector Display Plinth with Gold Trim */}
        <mesh position={[0, 0.026, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.145, 0.16, 0.052, 26]} />
          <meshStandardMaterial color="#141722" roughness={0.38} metalness={0.55} />
        </mesh>
        <mesh position={[0, 0.054, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.115, 0.144, 26]} />
          <meshStandardMaterial color="#d4af37" emissive="#d4af37" emissiveIntensity={0.42} roughness={0.28} metalness={0.85} />
        </mesh>

        {/* Golden Siuuu Shockwave Ring */}
        <mesh ref={cr7RingRef} position={[0, 0.062, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
          <ringGeometry args={[0.12, 0.16, 28]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>

        {/* Animated Stadium-Gold "SIUUUUU!!" 3D Floating Text Pop-Up on Landing (fades out cleanly!) */}
        <mesh ref={cr7SiuuuTextRef} position={[0, 0.68, 0.02]} visible={false}>
          <planeGeometry args={[0.62, 0.23]} />
          <meshBasicMaterial
            ref={cr7SiuuuMatRef}
            map={siuuuTextTex}
            transparent
            opacity={0}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Animated CR7 Figurine in Wide-Stance Iconic SIUUUUU! Hand Gesture */}
        <group ref={cr7GroupRef} position={[0, 0.06, 0]}>
          {/* Athletic Wide SIUUU! Power Stance Legs (splayed slightly outward!) */}
          {[
            { x: -0.048, rz: -0.14, ry: 0.18 },
            { x: 0.048, rz: 0.14, ry: -0.18 },
          ].map((leg, i) => (
            <group key={`cr7-leg-${i}`} position={[leg.x, 0, 0]} rotation={[0, leg.ry, leg.rz]}>
              {/* Sculpted Gold/White Football Cleat */}
              <RoundedBox args={[0.042, 0.026, 0.074]} radius={0.01} position={[0, 0.013, 0.014]} castShadow>
                <meshStandardMaterial color="#d4af37" roughness={0.32} metalness={0.68} />
              </RoundedBox>
              {/* Crisp White Real Madrid Socks with Gold Stripe */}
              <mesh position={[0, 0.064, 0]} castShadow>
                <cylinderGeometry args={[0.02, 0.017, 0.082, 12]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.65} />
              </mesh>
              <mesh position={[0, 0.095, 0]}>
                <cylinderGeometry args={[0.021, 0.021, 0.014, 12]} />
                <meshStandardMaterial color="#d4af37" roughness={0.4} metalness={0.5} />
              </mesh>
              {/* Athletic Upper Leg */}
              <mesh position={[0, 0.132, 0]} castShadow>
                <cylinderGeometry args={[0.024, 0.02, 0.064, 12]} />
                <meshStandardMaterial color="#e0ac84" roughness={0.72} />
              </mesh>
            </group>
          ))}

          {/* Real Madrid Crisp White Shorts */}
          <RoundedBox args={[0.128, 0.068, 0.084]} radius={0.018} position={[0, 0.182, 0]} castShadow>
            <meshStandardMaterial color="#f8fafc" roughness={0.72} />
          </RoundedBox>

          {/* Real Madrid White & Gold #7 Jersey Torso (Puffed Proudly Forward!) */}
          <group position={[0, 0.292, 0]} rotation={[-0.08, 0, 0]}>
            <RoundedBox args={[0.138, 0.158, 0.088]} radius={0.024} castShadow>
              <meshStandardMaterial color="#ffffff" roughness={0.6} />
            </RoundedBox>
            <mesh position={[0, 0, 0.046]}>
              <planeGeometry args={[0.112, 0.134]} />
              <meshStandardMaterial map={cr7JerseyTex} roughness={0.55} />
            </mesh>
            <mesh position={[0, 0, -0.046]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[0.112, 0.134]} />
              <meshStandardMaterial map={cr7JerseyTex} roughness={0.55} />
            </mesh>
          </group>

          {/* Left Arm — Swept Outward & Back Diagonally Downward with Open Splayed SIUUU! Hand */}
          <group ref={cr7LeftArmRef} position={[-0.082, 0.348, -0.008]} rotation={[SIUUU_REST_X, 0, SIUUU_REST_Z]}>
            {/* White Short Sleeve */}
            <mesh position={[0, -0.028, 0]} castShadow>
              <cylinderGeometry args={[0.023, 0.021, 0.06, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.62} />
            </mesh>
            {/* Forearm */}
            <mesh position={[0, -0.088, 0]} castShadow>
              <cylinderGeometry args={[0.017, 0.015, 0.084, 10]} />
              <meshStandardMaterial color="#e0ac84" roughness={0.72} />
            </mesh>
            {/* Open-Palm Splayed SIUUU! Hand & Fingers turned outward! */}
            <group position={[0, -0.142, 0.004]} rotation={[0.18, 0.25, -0.35]}>
              <RoundedBox args={[0.028, 0.03, 0.014]} radius={0.005} castShadow>
                <meshStandardMaterial color="#e5b38c" roughness={0.7} />
              </RoundedBox>
              {[-0.011, -0.003, 0.005, 0.013].map((fx, fi) => (
                <mesh key={`lf-${fi}`} position={[fx, -0.02, 0]} rotation={[0, 0, fx * 12]}>
                  <capsuleGeometry args={[0.0032, 0.016, 4, 6]} />
                  <meshStandardMaterial color="#e5b38c" roughness={0.7} />
                </mesh>
              ))}
            </group>
          </group>

          {/* Right Arm — Swept Outward & Back Diagonally Downward with Open Splayed SIUUU! Hand */}
          <group ref={cr7RightArmRef} position={[0.082, 0.348, -0.008]} rotation={[SIUUU_REST_X, 0, -SIUUU_REST_Z]}>
            <mesh position={[0, -0.028, 0]} castShadow>
              <cylinderGeometry args={[0.023, 0.021, 0.06, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.62} />
            </mesh>
            <mesh position={[0, -0.088, 0]} castShadow>
              <cylinderGeometry args={[0.017, 0.015, 0.084, 10]} />
              <meshStandardMaterial color="#e0ac84" roughness={0.72} />
            </mesh>
            <group position={[0, -0.142, 0.004]} rotation={[0.18, -0.25, 0.35]}>
              <RoundedBox args={[0.028, 0.03, 0.014]} radius={0.005} castShadow>
                <meshStandardMaterial color="#e5b38c" roughness={0.7} />
              </RoundedBox>
              {[-0.013, -0.005, 0.003, 0.011].map((fx, fi) => (
                <mesh key={`rf-${fi}`} position={[fx, -0.02, 0]} rotation={[0, 0, fx * 12]}>
                  <capsuleGeometry args={[0.0032, 0.016, 4, 6]} />
                  <meshStandardMaterial color="#e5b38c" roughness={0.7} />
                </mesh>
              ))}
            </group>
          </group>

          {/* Sculpted Head (Slightly Chin-Up Triumph Expression) + Iconic Fade Hair */}
          <group position={[0, 0.428, 0.006]} rotation={[-0.12, 0, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.055, 20, 20]} />
              <meshStandardMaterial color="#e5b38c" roughness={0.65} />
            </mesh>
            <RoundedBox args={[0.094, 0.044, 0.104]} radius={0.02} position={[0, 0.046, -0.005]} rotation={[0.14, 0, 0]} castShadow>
              <meshStandardMaterial color="#231812" roughness={0.78} />
            </RoundedBox>
          </group>
        </group>

        {/* Mini Golden Ballon d'Or Trophy at CR7's Feet */}
        <mesh position={[0.105, 0.084, 0.055]} castShadow>
          <sphereGeometry args={[0.03, 16, 16]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.22} metalness={0.88} />
        </mesh>
      </group>

      {/* ═══════════════════════════════════════════════════════════════════════
          B. REAL MADRID #7 COLLECTOR JERSEY FRAME — RIGHT SIDE OF THE WINDOW!
         ═══════════════════════════════════════════════════════════════════════ */}
      <group
        position={[2.32, 2.54, -2.93]}
        onClick={(e) => {
          e.stopPropagation();
          madridPulseT.current = 1;
          onNotifyHobby?.('👑 Hala Madrid! Real Madrid C.F. — Collector #7 Framed Jersey');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointer(true);
        }}
        onPointerOut={() => setPointer(false)}
      >
        {/* Museum-Grade Dark Mahogany Shadowbox Frame */}
        <RoundedBox args={[0.92, 1.14, 0.075]} radius={0.022} castShadow receiveShadow>
          <meshStandardMaterial color="#2b1b12" roughness={0.48} metalness={0.18} />
        </RoundedBox>
        {/* Brushed Gold Inner Frame Bezel */}
        <mesh position={[0, 0, 0.034]}>
          <planeGeometry args={[0.84, 1.06]} />
          <meshStandardMaterial
            ref={madridGlowRef}
            color="#d4af37"
            emissive="#f59e0b"
            emissiveIntensity={0.22}
            roughness={0.3}
            metalness={0.78}
          />
        </mesh>
        {/* High-DPI Framed Real Madrid #7 Jersey Art + Brass Nameplate */}
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[0.8, 1.02]} />
          <meshStandardMaterial
            map={realMadridFrameTex}
            emissive="#ffffff"
            emissiveMap={realMadridFrameTex}
            emissiveIntensity={isLight ? 0.24 : 0.42}
            roughness={0.34}
          />
        </mesh>
      </group>

      {/* ═══════════════════════════════════════════════════════════════════════
          C. COMPACT IU SPOTIFY TABLETOP STAND + MINI 3D CD ON THE PC DESK!
         ═══════════════════════════════════════════════════════════════════════ */}
      <group
        position={[-2.54, 1.38, 1.82]}
        rotation={[0, Math.PI / 2 - 0.34, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setIuPlaying((prev) => !prev);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointer(true);
        }}
        onPointerOut={() => setPointer(false)}
      >
        {/* Sleek Walnut & Acrylic Desk Stand Base */}
        <RoundedBox args={[0.26, 0.026, 0.14]} radius={0.008} position={[0, 0.013, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#2a1d17" roughness={0.55} />
        </RoundedBox>
        {/* Angled Compact Spotify Acrylic Plaque */}
        <group position={[0, 0.21, -0.01]} rotation={[-0.14, 0, 0]}>
          <RoundedBox args={[0.28, 0.37, 0.02]} radius={0.01} castShadow>
            <meshStandardMaterial color="#181526" roughness={0.38} metalness={0.3} />
          </RoundedBox>
          <mesh position={[0, 0, 0.0115]}>
            <planeGeometry args={[0.258, 0.346]} />
            <meshStandardMaterial
              map={spotifyIUTex}
              emissive="#ffffff"
              emissiveMap={spotifyIUTex}
              emissiveIntensity={iuPlaying ? (isLight ? 0.44 : 0.72) : 0.26}
              roughness={0.32}
            />
          </mesh>

          {/* Spinning Mini 3D Iridescent Lilac CD Disc (tucked inside sleeve when closed, slides out when playing!) */}
          <group ref={iuDiscRef} position={[0.03, 0.02, -0.006]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 0.008, 28]} />
              <meshStandardMaterial
                map={vinylCDTex}
                emissive="#c084fc"
                emissiveIntensity={iuPlaying ? 0.3 : 0.06}
                roughness={0.18}
                metalness={0.82}
              />
            </mesh>
            <mesh position={[0, 0, 0.005]}>
              <circleGeometry args={[0.018, 16]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>
          </group>

          {/* Floating Tiny Musical Notes above Desk Stand */}
          <group ref={iuNotesRef} position={[0, 0, 0.03]}>
            {[0, 1, 2].map((ni) => (
              <group key={`note-${ni}`} position={[0, 0.22, 0]}>
                <mesh>
                  <sphereGeometry args={[0.014, 10, 10]} />
                  <meshStandardMaterial
                    color={ni === 1 ? '#1db954' : '#e879f9'}
                    emissive={ni === 1 ? '#1db954' : '#e879f9'}
                    emissiveIntensity={1.5}
                  />
                </mesh>
                <mesh position={[0.011, 0.022, 0]}>
                  <boxGeometry args={[0.005, 0.044, 0.005]} />
                  <meshStandardMaterial
                    color={ni === 1 ? '#1db954' : '#e879f9'}
                    emissive={ni === 1 ? '#1db954' : '#e879f9'}
                    emissiveIntensity={1.4}
                  />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>

      {/* ═══════════════════════════════════════════════════════════════════════
          D. NEAT WALNUT 2-TIER SPORTS BALL RACK — BESIDE THE CONTACT & CV DESK!
         ═══════════════════════════════════════════════════════════════════════ */}
      <group position={[2.32, FLOOR_Y, -0.78]} rotation={[0, -0.24, 0]}>
        {/* Clean Weighted Walnut Base Plate */}
        <RoundedBox args={[0.52, 0.045, 0.52]} radius={0.015} position={[0, 0.022, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#593822" roughness={0.62} />
        </RoundedBox>
        {/* Dual Slim Brushed-Steel Vertical Rack Pillars */}
        {[-0.2, 0.2].map((px) => (
          <mesh key={`rack-post-${px}`} position={[px, 0.44, -0.14]} castShadow>
            <cylinderGeometry args={[0.018, 0.018, 0.84, 12]} />
            <meshStandardMaterial color="#272c38" roughness={0.35} metalness={0.75} />
          </mesh>
        ))}
        {/* Lower & Upper Padded Ring Cradles */}
        {[0.08, 0.6].map((ry) => (
          <mesh key={`cradle-${ry}`} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.17, 0.015, 10, 26]} />
            <meshStandardMaterial color="#3b4252" roughness={0.4} metalness={0.7} />
          </mesh>
        ))}

        {/* Lower Tier: Realistic Pebbled Orange Basketball (Click to Crossover Dribble!) */}
        <mesh
          ref={basketballRef}
          position={[0, 0.26, 0]}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            basketballBounceT.current = 0;
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setPointer(true);
          }}
          onPointerOut={() => setPointer(false)}
        >
          <sphereGeometry args={[0.21, 30, 30]} />
          <meshStandardMaterial map={basketballTex} roughness={0.64} metalness={0.02} />
        </mesh>

        {/* Upper Tier: Classic Black & White Football (Click to Keepie-Uppie Juggle!) */}
        <mesh
          ref={footballRef}
          position={[0, 0.78, 0]}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            footballBounceT.current = 0;
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setPointer(true);
          }}
          onPointerOut={() => setPointer(false)}
        >
          <sphereGeometry args={[0.195, 30, 30]} />
          <meshStandardMaterial map={footballTex} roughness={0.46} metalness={0.05} />
        </mesh>
      </group>

      {/* ═══════════════════════════════════════════════════════════════════════
          E. TREKKING BACKPACK COZILY PLACED ON THE SOFA + POLES & BOOTS BESIDE SOFA!
         ═══════════════════════════════════════════════════════════════════════ */}
      <group
        ref={trekGroupRef}
        position={[0.14, FLOOR_Y + 0.72, -2.24]}
        rotation={[-0.16, -0.32, 0]}
        onClick={(e) => {
          e.stopPropagation();
          trekAnimT.current = 0;
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointer(true);
        }}
        onPointerOut={() => setPointer(false)}
      >
        {/* Expedition Trekking Backpack leaning naturally against the right sofa cushion & armrest */}
        <RoundedBox args={[0.36, 0.54, 0.24]} radius={0.065} smoothness={4} position={[0, 0.27, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#2a5c4f" roughness={0.84} />
        </RoundedBox>
        <RoundedBox args={[0.37, 0.13, 0.26]} radius={0.055} smoothness={3} position={[0, 0.52, 0.01]} castShadow>
          <meshStandardMaterial color="#b85229" roughness={0.78} />
        </RoundedBox>
        <RoundedBox args={[0.24, 0.2, 0.068]} radius={0.026} position={[0, 0.2, 0.14]} castShadow>
          <meshStandardMaterial color="#1d4238" roughness={0.84} />
        </RoundedBox>
        {[-0.085, 0.085].map((sx) => (
          <group key={`strap-${sx}`} position={[sx, 0.38, 0.14]}>
            <mesh castShadow>
              <boxGeometry args={[0.03, 0.2, 0.018]} />
              <meshStandardMaterial color="#241b15" roughness={0.75} />
            </mesh>
            <mesh position={[0, -0.065, 0.008]}>
              <boxGeometry args={[0.04, 0.03, 0.022]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.35} metalness={0.7} />
            </mesh>
          </group>
        ))}
        {/* Rolled Ochre Sleeping Pad Strapped Across Top */}
        <mesh position={[0, 0.63, -0.02]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.072, 0.072, 0.42, 18]} />
          <meshStandardMaterial color="#d89738" roughness={0.86} />
        </mesh>
        {/* Insulated Trail Water Bottle in Side Pocket */}
        <mesh position={[0.2, 0.18, 0.01]} castShadow>
          <cylinderGeometry args={[0.038, 0.038, 0.18, 16]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.28} metalness={0.65} />
        </mesh>

        {/* Floating Golden Compass Beacon on Click (no bottom toast text!) */}
        <group ref={trekCompassRef} position={[0, 0.88, 0]} visible={false}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.026, 22]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.85} roughness={0.25} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <coneGeometry args={[0.04, 0.12, 4]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.9} />
          </mesh>
        </group>
      </group>

      {/* Hiking Boots & Trekking Poles tucked neatly beside the right side of the Sofa */}
      <group
        position={[0.68, FLOOR_Y, -2.28]}
        rotation={[0, -0.08, 0]}
        onClick={(e) => {
          e.stopPropagation();
          trekAnimT.current = 0;
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointer(true);
        }}
        onPointerOut={() => setPointer(false)}
      >
        {/* Crossed Trekking Poles leaning neatly against the sofa's right armrest */}
        {[-0.04, 0.02].map((px, pi) => (
          <group key={`pole-${pi}`} position={[px, 0.48, -0.18]} rotation={[0.08, 0, pi === 0 ? -0.05 : 0.05]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.009, 0.007, 0.94, 10]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.3} metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.42, 0]} castShadow>
              <cylinderGeometry args={[0.017, 0.015, 0.13, 10]} />
              <meshStandardMaterial color="#a8764a" roughness={0.85} />
            </mesh>
            <mesh position={[0, -0.38, 0]}>
              <cylinderGeometry args={[0.032, 0.032, 0.01, 14]} />
              <meshStandardMaterial color="#1e293b" roughness={0.6} />
            </mesh>
          </group>
        ))}

        {/* Pair of Tan-Leather Hiking Boots neatly parked side-by-side beside the sofa */}
        {[-0.08, 0.08].map((bx, bi) => (
          <group key={`boot-${bi}`} position={[bx, 0, 0.34]}>
            <RoundedBox args={[0.11, 0.036, 0.22]} radius={0.012} position={[0, 0.018, 0]} castShadow>
              <meshStandardMaterial color="#1c1917" roughness={0.92} />
            </RoundedBox>
            <RoundedBox args={[0.1, 0.11, 0.19]} radius={0.032} position={[0, 0.08, -0.01]} castShadow>
              <meshStandardMaterial color="#9e6638" roughness={0.76} />
            </RoundedBox>
            <RoundedBox args={[0.106, 0.044, 0.11]} radius={0.022} position={[0, 0.145, -0.045]} castShadow>
              <meshStandardMaterial color="#422818" roughness={0.82} />
            </RoundedBox>
            {[0.03, 0.06].map((lz, li) => (
              <mesh key={`lace-${li}`} position={[0, 0.13 - li * 0.02, lz]}>
                <boxGeometry args={[0.056, 0.008, 0.014]} />
                <meshStandardMaterial color="#eab308" roughness={0.6} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* ═══════════════════════════════════════════════════════════════════════
          F. DOTA 2 GAMER SHRINE — MOVED CLEANLY AWAY FROM THE DESK (FRONT-RIGHT CORNER!)
         ═══════════════════════════════════════════════════════════════════════ */}
      <group
        position={[2.16, FLOOR_Y, 1.56]}
        rotation={[0, -0.68, 0]}
        onClick={(e) => {
          e.stopPropagation();
          dotaBurstT.current = 0;
          const next = !dotaCardOpen;
          onToggleDotaCard(next);
          onNotifyHobby?.(
            next
              ? '⚔️ Dota 2 — Archon Rank · Spectre 80% WR (Offlaner & Safelaner)!'
              : '⚔️ Dota 2 Spectre Haunt Hologram minimized',
          );
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointer(true);
        }}
        onPointerOut={() => setPointer(false)}
      >
        {/* Obsidian Hexagonal Collector Pedestal with Glowing Crimson Rim */}
        <mesh position={[0, 0.075, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.3, 0.34, 0.15, 6]} />
          <meshStandardMaterial color="#141120" roughness={0.38} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.154, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.23, 0.29, 6]} />
          <meshStandardMaterial
            color="#e11d48"
            emissive="#e11d48"
            emissiveIntensity={dotaCardOpen ? 1.8 : 0.95}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Golden Archon Rank Halo Ring */}
        <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.22, 0.015, 10, 28]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={0.65}
            roughness={0.24}
            metalness={0.86}
          />
        </mesh>

        {/* AUTHENTIC SCULPTED 3D DOTA 2 LOGO CENTERPIECE (Beveled Metallic Slab + Raised Crimson 3-Shard Relief!) */}
        <group ref={dotaLogoRef} position={[0, 0.44, 0]}>
          {/* Main Beveled Obsidian & Crimson Block */}
          <RoundedBox args={[0.25, 0.25, 0.056]} radius={0.016} castShadow>
            <meshStandardMaterial color="#2a0a10" roughness={0.32} metalness={0.72} />
          </RoundedBox>
          {/* High-DPI Authentic Dota 2 Logo Front & Back Faces */}
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[0.225, 0.225]} />
            <meshStandardMaterial
              map={dota2EmblemTex}
              emissive="#ef4444"
              emissiveMap={dota2EmblemTex}
              emissiveIntensity={dotaCardOpen ? 1.25 : 0.72}
              roughness={0.28}
              metalness={0.4}
            />
          </mesh>
          <mesh position={[0, 0, -0.03]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.225, 0.225]} />
            <meshStandardMaterial
              map={dota2EmblemTex}
              emissive="#ef4444"
              emissiveMap={dota2EmblemTex}
              emissiveIntensity={dotaCardOpen ? 1.25 : 0.72}
              roughness={0.28}
              metalness={0.4}
            />
          </mesh>
          {/* Raised 3D Sculpted Crimson Relief Bars (Central River + Dire & Radiant Shards) */}
          {[0.033, -0.033].map((zFace, fi) => (
            <group key={`dota-relief-${fi}`} position={[0, 0, zFace]}>
              {/* Central Diagonal River Slash */}
              <mesh rotation={[0, 0, -Math.PI / 4]}>
                <boxGeometry args={[0.21, 0.038, 0.014]} />
                <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.1} roughness={0.25} metalness={0.6} />
              </mesh>
              {/* Top-Right Dire Shard */}
              <mesh position={[0.056, 0.056, 0]}>
                <boxGeometry args={[0.044, 0.044, 0.014]} />
                <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.1} roughness={0.25} metalness={0.6} />
              </mesh>
              {/* Bottom-Left Radiant Shard */}
              <mesh position={[-0.056, -0.056, 0]}>
                <boxGeometry args={[0.044, 0.044, 0.014]} />
                <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.1} roughness={0.25} metalness={0.6} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Orbiting Violet Spectre Spectral Dagger Blades */}
        <group ref={dotaBladesRef} position={[0, 0.44, 0]}>
          {[0, 1, 2].map((bi) => {
            const angle = (bi * Math.PI * 2) / 3;
            return (
              <mesh
                key={`sblade-${bi}`}
                position={[Math.cos(angle) * 0.26, 0, Math.sin(angle) * 0.26]}
                rotation={[0.35, -angle, 0.4]}
                castShadow
              >
                <coneGeometry args={[0.028, 0.2, 4]} />
                <meshStandardMaterial
                  color="#c084fc"
                  emissive="#a855f7"
                  emissiveIntensity={1.2}
                  roughness={0.22}
                  metalness={0.7}
                />
              </mesh>
            );
          })}
        </group>

        {/* Floating High-DPI Dota 2 Holographic Stats Board (angled cleanly toward viewer from front-right corner!) */}
        <group
          ref={dotaCardRef}
          position={[-0.28, 1.54, 0.08]}
          rotation={[0, 0.68 + 0.62, 0]}
          scale={[0.001, 0.001, 0.001]}
          visible={false}
        >
          <RoundedBox args={[1.64, 1.1, 0.045]} radius={0.025} smoothness={4} castShadow>
            <meshStandardMaterial color="#140d24" roughness={0.32} metalness={0.4} />
          </RoundedBox>
          <mesh position={[0, 0, 0.026]}>
            <planeGeometry args={[1.56, 1.03]} />
            <meshStandardMaterial
              map={dota2StatsTex}
              emissive="#ffffff"
              emissiveMap={dota2StatsTex}
              emissiveIntensity={isLight ? 0.55 : 0.85}
              roughness={0.32}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
