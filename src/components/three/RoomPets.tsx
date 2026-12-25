import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { createSleepZTexture } from './dioramaTextures';
import { playCuteCatMeow, playCuteDogBark } from '@/lib/petSounds';

interface PetProps {
  isLight: boolean;
  position: [number, number, number];
  rotation?: [number, number, number];
}

/** Quintic C2-smooth easing (zero start/end jerk for silky organic motion) */
function smootherstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/**
 * Analytical 2-Bone Leg Inverse Kinematics in the sagittal (Y-Z) plane.
 * Keeps shoulders physically connected to the chest, bends elbows naturally backward
 * (like real cat & dog anatomy), and keeps paws 100% grounded flat on the cushion!
 */
function solveSagittalLegIK(
  sy: number,
  sz: number,
  py: number,
  pz: number,
  L1: number,
  L2: number,
) {
  const dy = py - sy;
  const dz = pz - sz;
  const rawDist = Math.hypot(dy, dz);
  const minD = Math.abs(L1 - L2) + 0.008;
  const maxD = L1 + L2 - 0.002;
  const d = THREE.MathUtils.clamp(rawDist, minD, maxD);

  // Angle from straight down (-Y) toward forward (+Z)
  const baseAngle = Math.atan2(dz, -dy);
  const cosAlpha = THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const alpha = Math.acos(cosAlpha);

  // Real feline & canine elbows always bend backward (-Z) relative to the shoulder->paw line
  const upperAngle = baseAngle - alpha;
  const ey = sy - L1 * Math.cos(upperAngle);
  const ez = sz + L1 * Math.sin(upperAngle);

  const lowerAngle = Math.atan2(pz - ez, -(py - ey));

  return {
    upperRotX: -upperAngle,
    elbowRotX: upperAngle - lowerAngle,
    pawRotX: lowerAngle,
  };
}

/**
 * Sleek Snow-White & Charcoal Tuxedo Cat sitting on the Office Chair:
 * - Real-world 2-bone IK articulated front legs (shoulder -> backward-bending elbow -> forearm -> flat paw):
 *   * Light Mode (Day): Poised upright sitting posture with paws planted squarely on the chair seat.
 *   * Dark Mode (Night): Elbows naturally fold back along the ribs as the chest lowers and white paws
 *     tuck cozily underneath the chin (classic cat "loaf / curled sleep" physics!), tail wraps smoothly.
 * - Cute meow sound ONLY when clicked in Light Mode (silent while sleeping in Dark Mode).
 */
export function ChairCat({ isLight, position, rotation = [0, 0, 0] }: PetProps) {
  const rawSleep = useRef(isLight ? 0 : 1);
  const reactPulse = useRef(0);

  const torsoRef = useRef<THREE.Group | null>(null);
  const headRef = useRef<THREE.Group | null>(null);
  const leftEarRef = useRef<THREE.Group | null>(null);
  const rightEarRef = useRef<THREE.Group | null>(null);

  // 2-bone articulated front legs (Shoulder -> Elbow -> Flat Paw)
  const leftShoulderRef = useRef<THREE.Group | null>(null);
  const leftElbowRef = useRef<THREE.Group | null>(null);
  const leftPawRef = useRef<THREE.Group | null>(null);
  const rightShoulderRef = useRef<THREE.Group | null>(null);
  const rightElbowRef = useRef<THREE.Group | null>(null);
  const rightPawRef = useRef<THREE.Group | null>(null);

  const leftHaunchRef = useRef<THREE.Group | null>(null);
  const rightHaunchRef = useRef<THREE.Group | null>(null);
  const tailRef = useRef<THREE.Group | null>(null);
  const openEyesRef = useRef<THREE.Group | null>(null);
  const closedEyesRef = useRef<THREE.Group | null>(null);
  const zzzGroupRef = useRef<THREE.Group | null>(null);

  const sleepZTex = useMemo(() => createSleepZTexture(), []);
  useEffect(() => () => sleepZTex.dispose(), [sleepZTex]);

  const CAT_L1 = 0.072;
  const CAT_L2 = 0.072;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;

    // Velvety 2.2s linear progress -> physically choreographed C2 quintic phases
    const target = isLight ? 0 : 1;
    const step = dt / 2.2;
    if (rawSleep.current < target) {
      rawSleep.current = Math.min(target, rawSleep.current + step);
    } else if (rawSleep.current > target) {
      rawSleep.current = Math.max(target, rawSleep.current - step);
    }
    const p = rawSleep.current;

    const eyePhase = smootherstep(0.06, 0.36, p);
    const earPhase = smootherstep(0.1, 0.62, p);
    const bodyPhase = smootherstep(0.14, 0.8, p);
    const headPhase = smootherstep(0.42, 0.98, p);
    const tailPhase = smootherstep(0.1, 0.88, p);
    const awakeMotion = 1 - smootherstep(0.0, 0.32, p);
    const sleepMotion = smootherstep(0.66, 1.0, p);
    const settleArc = Math.sin(bodyPhase * Math.PI);

    if (reactPulse.current > 0) {
      reactPulse.current = Math.max(0, reactPulse.current - dt * 1.15);
    }
    const react = Math.sin(reactPulse.current * Math.PI);

    const breathFreq = THREE.MathUtils.lerp(2.2, 1.35, bodyPhase);
    const breathAmp = THREE.MathUtils.lerp(0.01, 0.032, sleepMotion) + react * 0.018;
    const breath = Math.sin(t * breathFreq) * breathAmp;

    // 1. Torso lowers smoothly onto tucked paws & coils slightly into sleeping crescent
    const torsoY = THREE.MathUtils.lerp(0.155, 0.082, bodyPhase) + breath * 0.14;
    const torsoZ = THREE.MathUtils.lerp(-0.018, -0.014, bodyPhase);
    if (torsoRef.current) {
      torsoRef.current.position.set(THREE.MathUtils.lerp(0, -0.01, bodyPhase), torsoY, torsoZ);
      torsoRef.current.rotation.set(
        THREE.MathUtils.lerp(-0.24, 0.04, bodyPhase) - settleArc * 0.08,
        THREE.MathUtils.lerp(0, 0.16, bodyPhase),
        0,
      );
      torsoRef.current.scale.set(
        THREE.MathUtils.lerp(0.8, 1.14, bodyPhase) + breath * 0.36,
        THREE.MathUtils.lerp(1.16, 0.72, bodyPhase) + breath,
        THREE.MathUtils.lerp(0.92, 1.1, bodyPhase) + settleArc * 0.06 + breath * 0.28,
      );
    }

    // 2. Real-World 2-Bone IK Front Legs (Paws stay 100% grounded on chair cushion while elbows fold back!)
    const shoulderY = THREE.MathUtils.lerp(0.152, 0.072, bodyPhase) + breath * 0.1;
    const shoulderZ = THREE.MathUtils.lerp(0.056, 0.058, bodyPhase);
    const pawY = 0.016; // Permanently resting right on top of the chair cushion!
    const pawZ = THREE.MathUtils.lerp(0.076, 0.098, bodyPhase);
    const ik = solveSagittalLegIK(shoulderY, shoulderZ, pawY, pawZ, CAT_L1, CAT_L2);

    const shoulderX = THREE.MathUtils.lerp(0.042, 0.05, bodyPhase);
    const tuckInwardYaw = THREE.MathUtils.lerp(0.0, 0.28, bodyPhase);

    if (leftShoulderRef.current && leftElbowRef.current && leftPawRef.current) {
      leftShoulderRef.current.position.set(-shoulderX, shoulderY, shoulderZ);
      leftShoulderRef.current.rotation.set(ik.upperRotX, tuckInwardYaw, THREE.MathUtils.lerp(0, 0.08, bodyPhase));
      leftElbowRef.current.rotation.set(ik.elbowRotX, 0, 0);
      leftPawRef.current.rotation.set(ik.pawRotX, 0, 0);
    }
    if (rightShoulderRef.current && rightElbowRef.current && rightPawRef.current) {
      rightShoulderRef.current.position.set(shoulderX, shoulderY, shoulderZ);
      rightShoulderRef.current.rotation.set(ik.upperRotX, -tuckInwardYaw, THREE.MathUtils.lerp(0, -0.08, bodyPhase));
      rightElbowRef.current.rotation.set(ik.elbowRotX, 0, 0);
      rightPawRef.current.rotation.set(ik.pawRotX, 0, 0);
    }

    // 3. Hind haunches settle softly outward & flatter onto cushion when curled asleep
    if (leftHaunchRef.current && rightHaunchRef.current) {
      const hy = THREE.MathUtils.lerp(0.06, 0.052, bodyPhase);
      const hx = THREE.MathUtils.lerp(0.068, 0.082, bodyPhase);
      const hz = THREE.MathUtils.lerp(-0.025, -0.036, bodyPhase);
      const hScaleY = THREE.MathUtils.lerp(0.9, 0.72, bodyPhase);
      leftHaunchRef.current.position.set(-hx, hy, hz);
      leftHaunchRef.current.scale.set(0.75, hScaleY, 1.18);
      rightHaunchRef.current.position.set(hx, hy, hz);
      rightHaunchRef.current.scale.set(0.75, hScaleY, 1.18);
    }

    // 4. Head glides forward-down along a smooth arc onto tucked white paws
    if (headRef.current) {
      const headArc = Math.sin(headPhase * Math.PI);
      const curiousYaw = (Math.sin(t * 0.78) * 0.18 + Math.sin(t * 0.31) * 0.09) * awakeMotion;
      const curiousTilt = (Math.sin(t * 0.55 + 1.2) * 0.07 + react * 0.2) * awakeMotion;
      headRef.current.position.set(
        THREE.MathUtils.lerp(0, 0.03, headPhase),
        THREE.MathUtils.lerp(0.296, 0.088, headPhase) + headArc * 0.024 + breath * 0.16,
        THREE.MathUtils.lerp(0.052, 0.104, headPhase) + headArc * 0.028,
      );
      headRef.current.rotation.set(
        THREE.MathUtils.lerp(0.04 - react * 0.12, 0.32, headPhase) - headArc * 0.08,
        THREE.MathUtils.lerp(curiousYaw, -0.34, headPhase),
        THREE.MathUtils.lerp(curiousTilt, 0.26, headPhase),
      );
    }

    // 5. Ears relax smoothly when sleeping and perk cleanly on wake-up
    if (leftEarRef.current && rightEarRef.current) {
      const twitchCycle = t % 4.4;
      const earTwitch =
        twitchCycle > 4.18
          ? Math.sin(((twitchCycle - 4.18) / 0.22) * Math.PI) * 0.28 * awakeMotion
          : 0;
      const reactWiggle = Math.sin(reactPulse.current * Math.PI * 5) * 0.2 * react;
      leftEarRef.current.rotation.z =
        THREE.MathUtils.lerp(0.24, 0.44, earPhase) + earTwitch + reactWiggle;
      rightEarRef.current.rotation.z =
        THREE.MathUtils.lerp(-0.24, -0.44, earPhase) - reactWiggle;
    }

    // 6. Silky zero-pop eyes
    if (openEyesRef.current && closedEyesRef.current) {
      const blinkCycle = t % 3.9;
      const blink =
        blinkCycle > 3.74
          ? Math.sin(((blinkCycle - 3.74) / 0.16) * Math.PI) * awakeMotion
          : 0;
      const openFactor = (1 - eyePhase) * (1 - blink * 0.94);
      openEyesRef.current.visible = openFactor > 0.04;
      openEyesRef.current.scale.set(1, Math.max(0.001, openFactor), 1);

      const closedFactor = Math.max(eyePhase, blink);
      closedEyesRef.current.visible = closedFactor > 0.04;
      closedEyesRef.current.scale.setScalar(Math.max(0.001, closedFactor));
    }

    // 7. Tail sweeps smoothly down & wraps along the chair seat
    if (tailRef.current) {
      const sway = Math.sin(t * (2.1 + react * 4.5)) * (0.22 + react * 0.24) * awakeMotion;
      const sleepTwitch = Math.sin(t * 0.65) * 0.025 * sleepMotion;
      const tailArc = Math.sin(tailPhase * Math.PI);
      tailRef.current.position.set(
        THREE.MathUtils.lerp(0, 0.075, tailPhase),
        THREE.MathUtils.lerp(0.068, 0.028, tailPhase) + tailArc * 0.012,
        THREE.MathUtils.lerp(-0.095, -0.038, tailPhase),
      );
      tailRef.current.rotation.set(
        THREE.MathUtils.lerp(0.18, -1.34, tailPhase),
        THREE.MathUtils.lerp(0, 1.12, tailPhase),
        sway + sleepTwitch,
      );
    }

    // 8. Softly fading sleep "Z" motes
    if (zzzGroupRef.current) {
      const sleepAlpha = smootherstep(0.76, 1.0, p);
      zzzGroupRef.current.visible = sleepAlpha > 0.01;
      if (sleepAlpha > 0.01) {
        zzzGroupRef.current.children.forEach((child, idx) => {
          const phase = (t * 0.34 + idx * 0.33) % 1;
          child.position.set(
            0.06 + Math.sin(t * 1.4 + idx * 2.1) * 0.035 + phase * 0.04,
            0.2 + phase * 0.3,
            0.12,
          );
          const sc = Math.sin(phase * Math.PI) * (0.065 + idx * 0.012) * sleepAlpha;
          child.scale.setScalar(Math.max(0.001, sc));
          const mat = (child as THREE.Sprite).material as THREE.SpriteMaterial;
          mat.opacity = Math.sin(phase * Math.PI) * 0.72 * sleepAlpha;
        });
      }
    }
  });

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        e.stopPropagation();
        if (isLight && rawSleep.current < 0.45) {
          reactPulse.current = 1;
          playCuteCatMeow();
        }
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = isLight ? 'pointer' : 'auto';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Sleek Tuxedo-Snow Cat Body */}
      <group ref={torsoRef} position={[0, 0.155, -0.018]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.1, 22, 22]} />
          <meshStandardMaterial color="#f4f6f9" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.018, -0.046]} scale={[0.98, 0.94, 0.76]} castShadow>
          <sphereGeometry args={[0.088, 18, 18]} />
          <meshStandardMaterial color="#252c3b" roughness={0.84} />
        </mesh>
        {/* Cute Pastel-Teal Cat Collar + Silver Bell */}
        <group position={[0, 0.082, 0.032]} rotation={[0.55, 0, 0]}>
          <mesh castShadow>
            <torusGeometry args={[0.056, 0.009, 10, 20]} />
            <meshStandardMaterial color="#2dd4bf" roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.058, 0.012]} castShadow>
            <sphereGeometry args={[0.014, 12, 12]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.88} />
          </mesh>
        </group>
      </group>

      {/* Articulated Tucked Cat Haunches */}
      <group ref={leftHaunchRef} position={[-0.068, 0.06, -0.025]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.064, 16, 16]} />
          <meshStandardMaterial color="#252c3b" roughness={0.84} />
        </mesh>
        <mesh position={[0.006, -0.044, 0.054]} scale={[0.95, 0.62, 1.25]} castShadow>
          <sphereGeometry args={[0.023, 12, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.88} />
        </mesh>
      </group>
      <group ref={rightHaunchRef} position={[0.068, 0.06, -0.025]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.064, 16, 16]} />
          <meshStandardMaterial color="#252c3b" roughness={0.84} />
        </mesh>
        <mesh position={[-0.006, -0.044, 0.054]} scale={[0.95, 0.62, 1.25]} castShadow>
          <sphereGeometry args={[0.023, 12, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.88} />
        </mesh>
      </group>

      {/* 2-Bone IK Articulated Left Front Leg (Shoulder -> Elbow -> Forearm -> Grounded Flat Paw!) */}
      <group ref={leftShoulderRef} position={[-0.042, 0.152, 0.056]}>
        {/* Upper Arm (extends down -Y by CAT_L1 = 0.072) */}
        <mesh position={[0, -CAT_L1 / 2, 0]} castShadow>
          <capsuleGeometry args={[0.019, CAT_L1 - 0.018, 8, 12]} />
          <meshStandardMaterial color="#f4f6f9" roughness={0.86} />
        </mesh>
        {/* Elbow Joint at (0, -CAT_L1, 0) */}
        <group ref={leftElbowRef} position={[0, -CAT_L1, 0]}>
          <mesh>
            <sphereGeometry args={[0.018, 10, 10]} />
            <meshStandardMaterial color="#f4f6f9" roughness={0.86} />
          </mesh>
          {/* Forearm (extends down -Y by CAT_L2 = 0.072) */}
          <mesh position={[0, -CAT_L2 / 2, 0]} castShadow>
            <capsuleGeometry args={[0.0165, CAT_L2 - 0.018, 8, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.86} />
          </mesh>
          {/* Grounded Flat White Paw at (0, -CAT_L2, 0) */}
          <group ref={leftPawRef} position={[0, -CAT_L2, 0]}>
            <mesh position={[0, 0, 0.01]} scale={[1.05, 0.64, 1.32]} castShadow>
              <sphereGeometry args={[0.021, 12, 12]} />
              <meshStandardMaterial color="#ffffff" roughness={0.88} />
            </mesh>
          </group>
        </group>
      </group>

      {/* 2-Bone IK Articulated Right Front Leg */}
      <group ref={rightShoulderRef} position={[0.042, 0.152, 0.056]}>
        <mesh position={[0, -CAT_L1 / 2, 0]} castShadow>
          <capsuleGeometry args={[0.019, CAT_L1 - 0.018, 8, 12]} />
          <meshStandardMaterial color="#f4f6f9" roughness={0.86} />
        </mesh>
        <group ref={rightElbowRef} position={[0, -CAT_L1, 0]}>
          <mesh>
            <sphereGeometry args={[0.018, 10, 10]} />
            <meshStandardMaterial color="#f4f6f9" roughness={0.86} />
          </mesh>
          <mesh position={[0, -CAT_L2 / 2, 0]} castShadow>
            <capsuleGeometry args={[0.0165, CAT_L2 - 0.018, 8, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.86} />
          </mesh>
          <group ref={rightPawRef} position={[0, -CAT_L2, 0]}>
            <mesh position={[0, 0, 0.01]} scale={[1.05, 0.64, 1.32]} castShadow>
              <sphereGeometry args={[0.021, 12, 12]} />
              <meshStandardMaterial color="#ffffff" roughness={0.88} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Unmistakably Feline Cat Head */}
      <group ref={headRef} position={[0, 0.296, 0.052]}>
        <mesh scale={[1.14, 0.92, 0.94]} castShadow receiveShadow>
          <sphereGeometry args={[0.08, 22, 22]} />
          <meshStandardMaterial color="#f4f6f9" roughness={0.85} />
        </mesh>
        <mesh position={[-0.03, 0.038, 0.008]} scale={[0.72, 0.65, 0.9]} castShadow>
          <sphereGeometry args={[0.068, 16, 16]} />
          <meshStandardMaterial color="#252c3b" roughness={0.84} />
        </mesh>
        <mesh position={[0.03, 0.038, 0.008]} scale={[0.72, 0.65, 0.9]} castShadow>
          <sphereGeometry args={[0.068, 16, 16]} />
          <meshStandardMaterial color="#252c3b" roughness={0.84} />
        </mesh>
        {[-0.02, 0.02].map((cx, ci) => (
          <mesh key={`ccheek-${ci}`} position={[cx, -0.022, 0.064]} scale={[1.05, 0.78, 0.65]}>
            <sphereGeometry args={[0.022, 14, 14]} />
            <meshStandardMaterial color="#ffffff" roughness={0.88} />
          </mesh>
        ))}
        <mesh position={[0, -0.008, 0.078]} rotation={[0, 0, Math.PI]} scale={[1.1, 0.85, 0.6]}>
          <coneGeometry args={[0.011, 0.014, 3]} />
          <meshStandardMaterial color="#f48fb1" roughness={0.42} />
        </mesh>

        {[-1, 1].map((side) =>
          [-0.01, -0.022, -0.034].map((wy, wi) => (
            <mesh
              key={`whisker-${side}-${wi}`}
              position={[side * 0.072, wy, 0.056]}
              rotation={[0, side * -0.14, Math.PI / 2 + side * (0.14 - wi * 0.14)]}
            >
              <cylinderGeometry args={[0.0022, 0.0014, 0.095, 6]} />
              <meshStandardMaterial color="#1e293b" roughness={0.5} />
            </mesh>
          )),
        )}

        <group ref={leftEarRef} position={[-0.058, 0.078, 0.004]} rotation={[0.08, -0.14, 0.24]}>
          <mesh castShadow>
            <coneGeometry args={[0.04, 0.095, 4]} />
            <meshStandardMaterial color="#252c3b" roughness={0.84} />
          </mesh>
          <mesh position={[0, -0.005, 0.015]} scale={[0.62, 0.74, 0.42]}>
            <coneGeometry args={[0.034, 0.078, 4]} />
            <meshStandardMaterial color="#f4a4ba" roughness={0.8} />
          </mesh>
        </group>
        <group ref={rightEarRef} position={[0.058, 0.078, 0.004]} rotation={[0.08, 0.14, -0.24]}>
          <mesh castShadow>
            <coneGeometry args={[0.04, 0.095, 4]} />
            <meshStandardMaterial color="#252c3b" roughness={0.84} />
          </mesh>
          <mesh position={[0, -0.005, 0.015]} scale={[0.62, 0.74, 0.42]}>
            <coneGeometry args={[0.034, 0.078, 4]} />
            <meshStandardMaterial color="#f4a4ba" roughness={0.8} />
          </mesh>
        </group>

        <group ref={openEyesRef}>
          {[-0.034, 0.034].map((ex, ei) => (
            <group key={`ceye-${ei}`} position={[ex, 0.012, 0.068]} rotation={[0, ex * 2.2, 0]}>
              <mesh scale={[1.18, 0.92, 0.72]}>
                <sphereGeometry args={[0.016, 14, 14]} />
                <meshStandardMaterial
                  color="#34d399"
                  emissive="#10b981"
                  emissiveIntensity={0.45}
                  roughness={0.14}
                  metalness={0.1}
                />
              </mesh>
              <mesh position={[0, 0, 0.0115]}>
                <boxGeometry args={[0.0055, 0.02, 0.004]} />
                <meshBasicMaterial color="#090d14" />
              </mesh>
              <mesh position={[0.005, 0.005, 0.013]}>
                <sphereGeometry args={[0.0038, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
        </group>

        <group ref={closedEyesRef} visible={false}>
          {[-0.034, 0.034].map((ex, ei) => (
            <mesh key={`cclosed-${ei}`} position={[ex, 0.012, 0.074]} rotation={[0, 0, Math.PI]}>
              <torusGeometry args={[0.013, 0.0034, 8, 14, Math.PI]} />
              <meshStandardMaterial color="#1f2430" roughness={0.65} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Long Slender Graceful S-Curved Cat Tail */}
      <group ref={tailRef} position={[0, 0.068, -0.095]} rotation={[0.18, 0, 0]}>
        <mesh position={[0, 0.056, -0.016]} rotation={[-0.3, 0, 0]} castShadow>
          <capsuleGeometry args={[0.014, 0.115, 8, 12]} />
          <meshStandardMaterial color="#252c3b" roughness={0.84} />
        </mesh>
        <mesh position={[0, 0.155, -0.044]} rotation={[-0.08, 0, 0]} castShadow>
          <capsuleGeometry args={[0.013, 0.105, 8, 12]} />
          <meshStandardMaterial color="#252c3b" roughness={0.84} />
        </mesh>
        <mesh position={[0, 0.242, -0.022]} rotation={[0.52, 0, 0]} castShadow>
          <capsuleGeometry args={[0.013, 0.075, 8, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.88} />
        </mesh>
      </group>

      {/* Subtle Floating Sleep "Z" Motes */}
      <group ref={zzzGroupRef} visible={false}>
        {[0, 1, 2].map((zi) => (
          <sprite key={`cat-z-${zi}`} position={[0.06, 0.24, 0.12]}>
            <spriteMaterial map={sleepZTex} transparent opacity={0.7} depthWrite={false} />
          </sprite>
        ))}
      </group>
    </group>
  );
}

/**
 * Cozy Golden Retriever Companion Dog on the Sofa:
 * - Real-world 2-bone IK articulated front legs (shoulder -> backward-bending elbow -> forearm -> grounded paw):
 *   * Light Mode (Day): Upright happy sitting pose with straight supportive front legs planted on sofa.
 *   * Dark Mode (Night): Real dog lie-down biomechanics — front paws slide smoothly forward along the sofa
 *     surface while elbows bend backward & rest gently on the cushion, forearms lie flat, and chin settles
 *     softly between the paws! Waking up performs a natural foreleg push-up back into sitting!
 * - Cute friendly double bark ONLY when clicked in Light Mode (silent while sleeping in Dark Mode).
 */
export function SofaDog({ isLight, position, rotation = [0, 0, 0] }: PetProps) {
  const rawSleep = useRef(isLight ? 0 : 1);
  const reactPulse = useRef(0);

  const torsoRef = useRef<THREE.Group | null>(null);
  const headRef = useRef<THREE.Group | null>(null);
  const leftEarRef = useRef<THREE.Group | null>(null);
  const rightEarRef = useRef<THREE.Group | null>(null);

  // 2-bone IK articulated front legs (Shoulder -> Elbow -> Grounded Flat Paw)
  const leftShoulderRef = useRef<THREE.Group | null>(null);
  const leftElbowRef = useRef<THREE.Group | null>(null);
  const leftPawRef = useRef<THREE.Group | null>(null);
  const rightShoulderRef = useRef<THREE.Group | null>(null);
  const rightElbowRef = useRef<THREE.Group | null>(null);
  const rightPawRef = useRef<THREE.Group | null>(null);

  const leftHindRef = useRef<THREE.Group | null>(null);
  const rightHindRef = useRef<THREE.Group | null>(null);
  const tailRef = useRef<THREE.Group | null>(null);
  const openEyesRef = useRef<THREE.Group | null>(null);
  const closedEyesRef = useRef<THREE.Group | null>(null);
  const tongueRef = useRef<THREE.Mesh | null>(null);
  const zzzGroupRef = useRef<THREE.Group | null>(null);

  const sleepZTex = useMemo(() => createSleepZTexture(), []);
  useEffect(() => () => sleepZTex.dispose(), [sleepZTex]);

  const DOG_L1 = 0.086;
  const DOG_L2 = 0.086;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;

    const target = isLight ? 0 : 1;
    const step = dt / 2.35;
    if (rawSleep.current < target) {
      rawSleep.current = Math.min(target, rawSleep.current + step);
    } else if (rawSleep.current > target) {
      rawSleep.current = Math.max(target, rawSleep.current - step);
    }
    const p = rawSleep.current;

    const tongueOut = 1 - smootherstep(0.0, 0.24, p);
    const eyePhase = smootherstep(0.08, 0.38, p);
    const earPhase = smootherstep(0.12, 0.65, p);
    const bodyPhase = smootherstep(0.14, 0.8, p);
    const pawSlidePhase = smootherstep(0.12, 0.78, p);
    const headPhase = smootherstep(0.44, 0.98, p);
    const tailPhase = smootherstep(0.06, 0.82, p);
    const awakeMotion = 1 - smootherstep(0.0, 0.32, p);
    const sleepMotion = smootherstep(0.65, 1.0, p);
    const stretchArc = Math.sin(bodyPhase * Math.PI);

    if (reactPulse.current > 0) {
      reactPulse.current = Math.max(0, reactPulse.current - dt * 1.0);
    }
    const react = Math.sin(reactPulse.current * Math.PI);

    const breathFreq = THREE.MathUtils.lerp(2.6, 1.25, bodyPhase);
    const breathAmp = THREE.MathUtils.lerp(0.01, 0.032, sleepMotion) + react * 0.016;
    const breath = Math.sin(t * breathFreq) * breathAmp;

    // 1. Torso smoothly lowers from proud upright sitting -> sphinx lie-down on sofa
    if (torsoRef.current) {
      torsoRef.current.position.set(
        0,
        THREE.MathUtils.lerp(0.195, 0.11, bodyPhase) + breath * 0.16,
        THREE.MathUtils.lerp(-0.02, -0.018, bodyPhase) + stretchArc * 0.01,
      );
      torsoRef.current.rotation.set(
        THREE.MathUtils.lerp(-0.56, 0.04, bodyPhase) - stretchArc * 0.06,
        0,
        0,
      );
      torsoRef.current.scale.set(
        THREE.MathUtils.lerp(0.95, 1.05, bodyPhase) + breath * 0.3,
        THREE.MathUtils.lerp(1.0, 0.85, bodyPhase) + breath,
        THREE.MathUtils.lerp(1.32, 1.46, bodyPhase) + stretchArc * 0.05,
      );
    }

    // 2. Real-World 2-Bone IK Front Legs (Paws slide forward along sofa cushion y=0.02 while elbows lower smoothly!)
    const shoulderY = THREE.MathUtils.lerp(0.18, 0.094, bodyPhase) + breath * 0.1;
    const shoulderZ = THREE.MathUtils.lerp(0.088, 0.086, bodyPhase);
    const pawY = 0.02; // 100% locked onto sofa cushion top surface throughout the ENTIRE animation!
    const pawZ = THREE.MathUtils.lerp(0.108, 0.232, pawSlidePhase);
    const ik = solveSagittalLegIK(shoulderY, shoulderZ, pawY, pawZ, DOG_L1, DOG_L2);

    const shoulderX = THREE.MathUtils.lerp(0.064, 0.072, bodyPhase);

    if (leftShoulderRef.current && leftElbowRef.current && leftPawRef.current) {
      leftShoulderRef.current.position.set(-shoulderX, shoulderY, shoulderZ);
      leftShoulderRef.current.rotation.set(ik.upperRotX, THREE.MathUtils.lerp(0, 0.08, pawSlidePhase), 0);
      leftElbowRef.current.rotation.set(ik.elbowRotX, 0, 0);
      leftPawRef.current.rotation.set(ik.pawRotX, 0, 0);
    }
    if (rightShoulderRef.current && rightElbowRef.current && rightPawRef.current) {
      rightShoulderRef.current.position.set(shoulderX, shoulderY, shoulderZ);
      rightShoulderRef.current.rotation.set(ik.upperRotX, THREE.MathUtils.lerp(0, -0.08, pawSlidePhase), 0);
      rightElbowRef.current.rotation.set(ik.elbowRotX, 0, 0);
      rightPawRef.current.rotation.set(ik.pawRotX, 0, 0);
    }

    // 3. Hind legs settle softly onto sofa cushion
    if (leftHindRef.current && rightHindRef.current) {
      const hy = THREE.MathUtils.lerp(0.072, 0.058, bodyPhase);
      const hz = THREE.MathUtils.lerp(-0.105, -0.135, bodyPhase);
      const hScaleY = THREE.MathUtils.lerp(0.86, 0.72, bodyPhase);
      leftHindRef.current.position.set(-0.106, hy, hz);
      leftHindRef.current.scale.set(0.8, hScaleY, 1.15);
      rightHindRef.current.position.set(0.106, hy, hz);
      rightHindRef.current.scale.set(0.8, hScaleY, 1.15);
    }

    // 4. Head rests gently between & onto outstretched forearms when sleeping, lifts first when waking!
    if (headRef.current) {
      const headArc = Math.sin(headPhase * Math.PI);
      const friendlyYaw = Math.sin(t * 0.65) * 0.15 * awakeMotion;
      const friendlyTilt = (Math.sin(t * 0.9 + 0.8) * 0.075 + react * 0.22) * awakeMotion;
      headRef.current.position.set(
        THREE.MathUtils.lerp(0, 0.012, headPhase),
        THREE.MathUtils.lerp(0.362, 0.106, headPhase) + headArc * 0.028 + breath * 0.16,
        THREE.MathUtils.lerp(0.095, 0.195, headPhase) + headArc * 0.035,
      );
      headRef.current.rotation.set(
        THREE.MathUtils.lerp(0.06 - react * 0.1, 0.24, headPhase) - headArc * 0.08,
        THREE.MathUtils.lerp(friendlyYaw, -0.16, headPhase),
        THREE.MathUtils.lerp(friendlyTilt, 0.18, headPhase),
      );
    }

    // 5. Floppy Golden Ears
    if (leftEarRef.current && rightEarRef.current) {
      const perk = (0.14 + react * 0.22) * awakeMotion;
      leftEarRef.current.rotation.set(0.08, 0, THREE.MathUtils.lerp(0.24 + perk, 0.12, earPhase));
      rightEarRef.current.rotation.set(0.08, 0, THREE.MathUtils.lerp(-0.24 - perk, -0.12, earPhase));
    }

    // 6. Silky zero-pop eyes & smoothly retracting happy pink tongue
    if (openEyesRef.current && closedEyesRef.current) {
      const blinkCycle = t % 4.3;
      const blink =
        blinkCycle > 4.14
          ? Math.sin(((blinkCycle - 4.14) / 0.16) * Math.PI) * awakeMotion
          : 0;
      const openFactor = (1 - eyePhase) * (1 - blink * 0.94);
      openEyesRef.current.visible = openFactor > 0.04;
      openEyesRef.current.scale.set(1, Math.max(0.001, openFactor), 1);

      const closedFactor = Math.max(eyePhase, blink);
      closedEyesRef.current.visible = closedFactor > 0.04;
      closedEyesRef.current.scale.setScalar(Math.max(0.001, closedFactor));
    }
    if (tongueRef.current) {
      tongueRef.current.visible = tongueOut > 0.03;
      tongueRef.current.scale.set(
        Math.max(0.001, tongueOut * 0.9),
        Math.max(0.001, tongueOut * (1 + Math.sin(t * 7.2) * 0.09 * awakeMotion)),
        Math.max(0.001, tongueOut * 0.45),
      );
    }

    // 7. Tail slows its happy wag & settles smoothly onto sofa cushion
    if (tailRef.current) {
      const wagSpeed = 5.8 + react * 7.0;
      const wagAmp = (0.34 + react * 0.3) * awakeMotion;
      const wag = Math.sin(t * wagSpeed) * wagAmp;
      const dreamTwitch = Math.sin(t * 0.85) * 0.025 * sleepMotion;
      tailRef.current.position.set(
        0,
        THREE.MathUtils.lerp(0.088, 0.08, tailPhase),
        THREE.MathUtils.lerp(-0.185, -0.215, tailPhase),
      );
      tailRef.current.rotation.set(
        THREE.MathUtils.lerp(-0.58, 0.52, tailPhase),
        0,
        THREE.MathUtils.lerp(wag, 0.38 + dreamTwitch, tailPhase),
      );
    }

    // 8. Softly fading sleep "Z" motes
    if (zzzGroupRef.current) {
      const sleepAlpha = smootherstep(0.76, 1.0, p);
      zzzGroupRef.current.visible = sleepAlpha > 0.01;
      if (sleepAlpha > 0.01) {
        zzzGroupRef.current.children.forEach((child, idx) => {
          const phase = (t * 0.3 + idx * 0.33 + 0.18) % 1;
          child.position.set(
            0.05 + Math.sin(t * 1.2 + idx * 2.2) * 0.04 + phase * 0.04,
            0.22 + phase * 0.34,
            0.22,
          );
          const sc = Math.sin(phase * Math.PI) * (0.072 + idx * 0.014) * sleepAlpha;
          child.scale.setScalar(Math.max(0.001, sc));
          const mat = (child as THREE.Sprite).material as THREE.SpriteMaterial;
          mat.opacity = Math.sin(phase * Math.PI) * 0.72 * sleepAlpha;
        });
      }
    }
  });

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        e.stopPropagation();
        if (isLight && rawSleep.current < 0.45) {
          reactPulse.current = 1;
          playCuteDogBark();
        }
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = isLight ? 'pointer' : 'auto';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Golden-Honey Retriever Torso + Fluffy Cream Chest + Red Leather Collar */}
      <group ref={torsoRef} position={[0, 0.195, -0.02]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.124, 22, 22]} />
          <meshStandardMaterial color="#d89f56" roughness={0.86} />
        </mesh>
        <mesh position={[0, -0.008, 0.088]} scale={[0.85, 0.88, 0.62]} castShadow>
          <sphereGeometry args={[0.088, 16, 16]} />
          <meshStandardMaterial color="#f6ead6" roughness={0.9} />
        </mesh>
        <group position={[0, 0.072, 0.072]} rotation={[0.72, 0, 0]}>
          <mesh castShadow>
            <torusGeometry args={[0.078, 0.014, 10, 22]} />
            <meshStandardMaterial color="#b93838" roughness={0.52} />
          </mesh>
          <mesh position={[0, -0.082, 0.016]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.017, 0.017, 0.006, 14]} />
            <meshStandardMaterial color="#f5b83d" roughness={0.25} metalness={0.85} />
          </mesh>
        </group>
      </group>

      {/* Cozy Hind Haunches + Cream Back Paws */}
      <group ref={leftHindRef} position={[-0.106, 0.072, -0.105]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.082, 16, 16]} />
          <meshStandardMaterial color="#cf944a" roughness={0.86} />
        </mesh>
        <mesh position={[0.008, -0.048, 0.068]} scale={[1.0, 0.62, 1.35]} castShadow>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshStandardMaterial color="#f6ead6" roughness={0.88} />
        </mesh>
      </group>
      <group ref={rightHindRef} position={[0.106, 0.072, -0.105]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.082, 16, 16]} />
          <meshStandardMaterial color="#cf944a" roughness={0.86} />
        </mesh>
        <mesh position={[-0.008, -0.048, 0.068]} scale={[1.0, 0.62, 1.35]} castShadow>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshStandardMaterial color="#f6ead6" roughness={0.88} />
        </mesh>
      </group>

      {/* 2-Bone IK Articulated Left Front Leg (Shoulder -> Elbow -> Forearm -> Grounded Flat Paw!) */}
      <group ref={leftShoulderRef} position={[-0.064, 0.18, 0.088]}>
        <mesh position={[0, -DOG_L1 / 2, 0]} castShadow>
          <capsuleGeometry args={[0.028, DOG_L1 - 0.024, 8, 12]} />
          <meshStandardMaterial color="#d89f56" roughness={0.86} />
        </mesh>
        <group ref={leftElbowRef} position={[0, -DOG_L1, 0]}>
          <mesh>
            <sphereGeometry args={[0.026, 12, 12]} />
            <meshStandardMaterial color="#d89f56" roughness={0.86} />
          </mesh>
          <mesh position={[0, -DOG_L2 / 2, 0]} castShadow>
            <capsuleGeometry args={[0.024, DOG_L2 - 0.024, 8, 12]} />
            <meshStandardMaterial color="#e0aa64" roughness={0.86} />
          </mesh>
          <group ref={leftPawRef} position={[0, -DOG_L2, 0]}>
            <mesh position={[0, 0, 0.014]} scale={[1.1, 0.62, 1.38]} castShadow>
              <sphereGeometry args={[0.03, 12, 12]} />
              <meshStandardMaterial color="#f6ead6" roughness={0.88} />
            </mesh>
          </group>
        </group>
      </group>

      {/* 2-Bone IK Articulated Right Front Leg */}
      <group ref={rightShoulderRef} position={[0.064, 0.18, 0.088]}>
        <mesh position={[0, -DOG_L1 / 2, 0]} castShadow>
          <capsuleGeometry args={[0.028, DOG_L1 - 0.024, 8, 12]} />
          <meshStandardMaterial color="#d89f56" roughness={0.86} />
        </mesh>
        <group ref={rightElbowRef} position={[0, -DOG_L1, 0]}>
          <mesh>
            <sphereGeometry args={[0.026, 12, 12]} />
            <meshStandardMaterial color="#d89f56" roughness={0.86} />
          </mesh>
          <mesh position={[0, -DOG_L2 / 2, 0]} castShadow>
            <capsuleGeometry args={[0.024, DOG_L2 - 0.024, 8, 12]} />
            <meshStandardMaterial color="#e0aa64" roughness={0.86} />
          </mesh>
          <group ref={rightPawRef} position={[0, -DOG_L2, 0]}>
            <mesh position={[0, 0, 0.014]} scale={[1.1, 0.62, 1.38]} castShadow>
              <sphereGeometry args={[0.03, 12, 12]} />
              <meshStandardMaterial color="#f6ead6" roughness={0.88} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Friendly Golden Retriever Head */}
      <group ref={headRef} position={[0, 0.362, 0.095]}>
        <mesh scale={[1.04, 0.96, 1.05]} castShadow receiveShadow>
          <sphereGeometry args={[0.096, 22, 22]} />
          <meshStandardMaterial color="#dca35a" roughness={0.85} />
        </mesh>
        <RoundedBox args={[0.086, 0.066, 0.098]} radius={0.028} smoothness={3} position={[0, -0.024, 0.088]} castShadow>
          <meshStandardMaterial color="#f5e7d0" roughness={0.86} />
        </RoundedBox>
        <mesh position={[0, -0.004, 0.138]} scale={[1.22, 0.88, 0.8]}>
          <sphereGeometry args={[0.019, 14, 14]} />
          <meshStandardMaterial color="#211713" roughness={0.22} metalness={0.12} />
        </mesh>
        {[-0.038, 0.038].map((bx, bi) => (
          <mesh key={`dbrow-${bi}`} position={[bx, 0.044, 0.084]} scale={[1.25, 0.65, 0.6]}>
            <sphereGeometry args={[0.011, 10, 10]} />
            <meshStandardMaterial color="#f5e7d0" roughness={0.88} />
          </mesh>
        ))}

        <mesh ref={tongueRef} position={[0, -0.056, 0.114]} rotation={[0.25, 0, 0]} scale={[0.9, 1.0, 0.45]}>
          <capsuleGeometry args={[0.016, 0.026, 6, 10]} />
          <meshStandardMaterial color="#ec7a8d" roughness={0.42} />
        </mesh>

        <group ref={leftEarRef} position={[-0.086, 0.036, 0.005]} rotation={[0.08, 0, 0.28]}>
          <RoundedBox args={[0.042, 0.128, 0.074]} radius={0.018} smoothness={3} position={[-0.014, -0.056, 0]} castShadow>
            <meshStandardMaterial color="#b9793a" roughness={0.86} />
          </RoundedBox>
        </group>
        <group ref={rightEarRef} position={[0.086, 0.036, 0.005]} rotation={[0.08, 0, -0.28]}>
          <RoundedBox args={[0.042, 0.128, 0.074]} radius={0.018} smoothness={3} position={[0.014, -0.056, 0]} castShadow>
            <meshStandardMaterial color="#b9793a" roughness={0.86} />
          </RoundedBox>
        </group>

        <group ref={openEyesRef}>
          {[-0.041, 0.041].map((ex, ei) => (
            <group key={`deye-${ei}`} position={[ex, 0.022, 0.085]}>
              <mesh>
                <sphereGeometry args={[0.0155, 14, 14]} />
                <meshStandardMaterial color="#20150e" roughness={0.14} metalness={0.15} />
              </mesh>
              <mesh position={[0.0045, 0.0055, 0.012]}>
                <sphereGeometry args={[0.0046, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
        </group>

        <group ref={closedEyesRef} visible={false}>
          {[-0.041, 0.041].map((ex, ei) => (
            <mesh key={`dclosed-${ei}`} position={[ex, 0.02, 0.091]} rotation={[0, 0, Math.PI]}>
              <torusGeometry args={[0.014, 0.0036, 8, 14, Math.PI]} />
              <meshStandardMaterial color="#2b1b12" roughness={0.7} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Fluffy Feathered Tail */}
      <group ref={tailRef} position={[0, 0.088, -0.185]} rotation={[-0.58, 0, 0]}>
        <mesh position={[0, 0.068, -0.018]} rotation={[-0.25, 0, 0]} castShadow>
          <capsuleGeometry args={[0.028, 0.12, 8, 12]} />
          <meshStandardMaterial color="#d89f56" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.155, -0.025]} rotation={[0.18, 0, 0]} castShadow>
          <capsuleGeometry args={[0.026, 0.075, 8, 12]} />
          <meshStandardMaterial color="#f6ead6" roughness={0.9} />
        </mesh>
      </group>

      {/* Subtle Floating Sleep "Z" Motes */}
      <group ref={zzzGroupRef} visible={false}>
        {[0, 1, 2].map((zi) => (
          <sprite key={`dog-z-${zi}`} position={[0.05, 0.24, 0.22]}>
            <spriteMaterial map={sleepZTex} transparent opacity={0.7} depthWrite={false} />
          </sprite>
        ))}
      </group>
    </group>
  );
}
