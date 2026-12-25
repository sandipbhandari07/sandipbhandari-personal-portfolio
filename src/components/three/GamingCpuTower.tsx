import { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';

interface GamingCpuTowerProps {
  position: [number, number, number];
  isLight: boolean;
  scale?: number;
}

const RGB_PRESETS = [
  { primary: '#2dd4bf', secondary: '#a855f7', gpu: '#38bdf8' }, // Cyber Teal & Violet
  { primary: '#f43f5e', secondary: '#fb923c', gpu: '#fbbf24' }, // Crimson Sunset
  { primary: '#38bdf8', secondary: '#6366f1', gpu: '#818cf8' }, // Deep Ice Blue
  { primary: '#22c55e', secondary: '#14b8a6', gpu: '#4ade80' }, // Emerald Matrix
];

/**
 * Realistic Mid-Tower ATX RGB Gaming PC (CPU) tucked neatly under the right side of the desk:
 * - Matte-obsidian steel chassis on 4 brushed-aluminum feet
 * - Front mesh intake (+X facing the room) with 3 spinning ARGB 120mm fans + chamfer LED strip
 * - Tempered-glass side window (+Z facing viewer) revealing glowing AIO CPU pump block,
 *   braided coolant tubes, dual RGB RAM sticks, chunky RTX-style RGB GPU, PSU shroud & rear fan
 * - Clickable to smoothly cycle ARGB lighting presets!
 */
export function GamingCpuTower({ position, isLight, scale = 1.66 }: GamingCpuTowerProps) {
  const [rgbIdx, setRgbIdx] = useState(0);
  const frontFansRef = useRef<Array<THREE.Group | null>>([]);
  const rearFanRef = useRef<THREE.Group | null>(null);
  const aioRingRef = useRef<THREE.Mesh | null>(null);

  const preset = RGB_PRESETS[rgbIdx];
  const glowIntensity = isLight ? 1.05 : 1.75;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;

    frontFansRef.current.forEach((fan, idx) => {
      if (fan) fan.rotation.x += dt * (6.2 + idx * 0.4);
    });
    if (rearFanRef.current) {
      rearFanRef.current.rotation.x -= dt * 5.8;
    }
    if (aioRingRef.current) {
      aioRingRef.current.rotation.z = t * 1.2;
    }
  });

  return (
    <group
      position={position}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        setRgbIdx((i) => (i + 1) % RGB_PRESETS.length);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* 4 Brushed-Aluminum Case Feet lifting chassis cleanly off the hardwood floor */}
      {[
        [-0.2, -0.095],
        [0.2, -0.095],
        [-0.2, 0.095],
        [0.2, 0.095],
      ].map(([fx, fz], idx) => (
        <mesh key={`pc-foot-${idx}`} position={[fx, 0.014, fz]} castShadow>
          <cylinderGeometry args={[0.022, 0.026, 0.028, 14]} />
          <meshStandardMaterial color="#64748b" roughness={0.35} metalness={0.78} />
        </mesh>
      ))}

      {/* Main Chassis Frame (Length X = 0.52, Height Y = 0.54, Width Z = 0.25) */}
      <group position={[0, 0.298, 0]}>
        {/* Back/Right Solid Metal Shell (leaves +Z tempered glass side cavity cleanly recessed!) */}
        <RoundedBox args={[0.52, 0.54, 0.21]} radius={0.014} smoothness={3} position={[0, 0, -0.02]} castShadow receiveShadow>
          <meshStandardMaterial color="#141822" roughness={0.44} metalness={0.48} />
        </RoundedBox>

        {/* Top Magnetic Mesh Exhaust Filter + Front I/O Bar */}
        <RoundedBox args={[0.38, 0.012, 0.18]} radius={0.004} position={[-0.02, 0.273, -0.01]}>
          <meshStandardMaterial color="#0f131c" roughness={0.78} metalness={0.25} />
        </RoundedBox>
        {/* Glowing Top-Front Power Button & USB Ports */}
        <mesh position={[0.215, 0.272, 0.04]}>
          <cylinderGeometry args={[0.011, 0.011, 0.008, 14]} />
          <meshStandardMaterial color={preset.primary} emissive={preset.primary} emissiveIntensity={glowIntensity} />
        </mesh>
        {[-0.01, -0.045].map((uz, ui) => (
          <mesh key={`pc-usb-${ui}`} position={[0.215, 0.272, uz]}>
            <boxGeometry args={[0.014, 0.006, 0.022]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.35} metalness={0.7} />
          </mesh>
        ))}

        {/* ═══ FRONT MESH PANEL (+X facing out into the room!) with 3 Spinning ARGB Fans ═══ */}
        <group position={[0.262, 0, 0]}>
          {/* Dark Front Mesh Grill Frame */}
          <RoundedBox args={[0.022, 0.51, 0.23]} radius={0.008} castShadow>
            <meshStandardMaterial color="#181e2b" roughness={0.55} metalness={0.4} />
          </RoundedBox>
          {/* Sleek Vertical RGB Accent Edge Strip */}
          <mesh position={[0.012, 0, 0.108]}>
            <boxGeometry args={[0.006, 0.47, 0.009]} />
            <meshStandardMaterial color={preset.secondary} emissive={preset.secondary} emissiveIntensity={glowIntensity} />
          </mesh>

          {/* 3 Stacked 120mm Spinning ARGB Intake Fans */}
          {[0.145, 0.0, -0.145].map((fy, fi) => {
            const ringCol = fi === 1 ? preset.secondary : preset.primary;
            return (
              <group key={`front-fan-${fi}`} position={[0.013, fy, -0.005]}>
                {/* Glowing Outer ARGB Halo Ring */}
                <mesh rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[0.056, 0.007, 10, 24]} />
                  <meshStandardMaterial color={ringCol} emissive={ringCol} emissiveIntensity={glowIntensity} />
                </mesh>
                {/* Dark Fan Shroud Recess */}
                <mesh position={[-0.003, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <circleGeometry args={[0.053, 20]} />
                  <meshStandardMaterial color="#090c12" roughness={0.85} />
                </mesh>
                {/* Spinning Fan Hub + 5 Angled Blades */}
                <group
                  ref={(el) => {
                    frontFansRef.current[fi] = el;
                  }}
                >
                  <mesh rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.015, 0.015, 0.01, 14]} />
                    <meshStandardMaterial color={ringCol} emissive={ringCol} emissiveIntensity={glowIntensity * 0.7} />
                  </mesh>
                  {[0, 1, 2, 3, 4].map((bi) => {
                    const ang = (bi * Math.PI * 2) / 5;
                    return (
                      <mesh
                        key={`blade-${bi}`}
                        position={[0, Math.cos(ang) * 0.032, Math.sin(ang) * 0.032]}
                        rotation={[ang + 0.35, 0.25, 0]}
                      >
                        <boxGeometry args={[0.004, 0.034, 0.014]} />
                        <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.5} />
                      </mesh>
                    );
                  })}
                </group>
              </group>
            );
          })}
        </group>

        {/* ═══ TEMPERED GLASS SIDE WINDOW (+Z facing room camera!) — VISIBLE GAMING HARDWARE! ═══ */}
        {/* Interior Dark Motherboard Backplate */}
        <mesh position={[-0.01, 0.04, 0.086]}>
          <planeGeometry args={[0.44, 0.36]} />
          <meshStandardMaterial color="#0b0f19" roughness={0.7} />
        </mesh>

        {/* Bottom PSU Shroud Chamber */}
        <RoundedBox args={[0.46, 0.11, 0.04]} radius={0.006} position={[0, -0.195, 0.095]}>
          <meshStandardMaterial color="#181e2b" roughness={0.5} metalness={0.45} />
        </RoundedBox>
        {/* Subtle Glowing PSU Shroud Accent Line */}
        <mesh position={[0.02, -0.145, 0.116]}>
          <boxGeometry args={[0.38, 0.007, 0.004]} />
          <meshStandardMaterial color={preset.primary} emissive={preset.primary} emissiveIntensity={glowIntensity * 0.85} />
        </mesh>

        {/* Dual Glowing RGB DDR5 RAM Sticks */}
        {[0.055, 0.075].map((rx, ri) => (
          <mesh key={`pc-ram-${ri}`} position={[rx, 0.11, 0.098]}>
            <boxGeometry args={[0.01, 0.115, 0.012]} />
            <meshStandardMaterial
              color={ri === 0 ? preset.primary : preset.secondary}
              emissive={ri === 0 ? preset.primary : preset.secondary}
              emissiveIntensity={glowIntensity}
            />
          </mesh>
        ))}

        {/* AIO Liquid-Cooled CPU Pump Block (Glowing Infinity Ring + Braided Coolant Tubes!) */}
        <group position={[-0.035, 0.11, 0.098]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.024, 20]} />
            <meshStandardMaterial color="#111622" roughness={0.28} metalness={0.65} />
          </mesh>
          <mesh ref={aioRingRef} position={[0, 0, 0.013]}>
            <torusGeometry args={[0.027, 0.0055, 10, 22]} />
            <meshStandardMaterial color={preset.primary} emissive={preset.primary} emissiveIntensity={glowIntensity * 1.15} />
          </mesh>
          {/* Braided AIO Tubes curving cleanly up to top radiator */}
          <mesh position={[0.035, 0.068, 0.004]} rotation={[0, 0, -0.45]}>
            <cylinderGeometry args={[0.006, 0.006, 0.125, 10]} />
            <meshStandardMaterial color="#1e2433" roughness={0.72} />
          </mesh>
          <mesh position={[0.052, 0.072, 0.002]} rotation={[0, 0, -0.52]}>
            <cylinderGeometry args={[0.006, 0.006, 0.125, 10]} />
            <meshStandardMaterial color="#1e2433" roughness={0.72} />
          </mesh>
        </group>

        {/* Chunky Triple-Fan RTX-Style Gaming GPU with Glowing RGB Side Logo Bar */}
        <group position={[0.01, -0.025, 0.102]}>
          <RoundedBox args={[0.31, 0.058, 0.034]} radius={0.007} castShadow>
            <meshStandardMaterial color="#1e2536" roughness={0.38} metalness={0.62} />
          </RoundedBox>
          {/* Glowing GPU Edge Accent Strip */}
          <mesh position={[0, 0.006, 0.018]}>
            <boxGeometry args={[0.25, 0.012, 0.004]} />
            <meshStandardMaterial color={preset.gpu} emissive={preset.gpu} emissiveIntensity={glowIntensity * 1.1} />
          </mesh>
          {/* Silver GPU Backplate Accent */}
          <mesh position={[0, 0.03, 0]}>
            <boxGeometry args={[0.3, 0.005, 0.032]} />
            <meshStandardMaterial color="#475569" roughness={0.32} metalness={0.72} />
          </mesh>
        </group>

        {/* Rear 120mm Spinning RGB Exhaust Fan */}
        <group position={[-0.185, 0.125, 0.098]}>
          <mesh>
            <torusGeometry args={[0.044, 0.0055, 10, 20]} />
            <meshStandardMaterial color={preset.secondary} emissive={preset.secondary} emissiveIntensity={glowIntensity} />
          </mesh>
          <group ref={rearFanRef} rotation={[0, Math.PI / 2, 0]}>
            {[0, 1, 2, 3].map((bi) => {
              const ang = (bi * Math.PI) / 2;
              return (
                <mesh
                  key={`rblade-${bi}`}
                  position={[0, Math.cos(ang) * 0.024, Math.sin(ang) * 0.024]}
                  rotation={[ang + 0.3, 0, 0]}
                >
                  <boxGeometry args={[0.004, 0.028, 0.011]} />
                  <meshStandardMaterial color="#334155" roughness={0.4} />
                </mesh>
              );
            })}
          </group>
        </group>

        {/* Tinted Tempered-Glass Side Window Pane + Black Bezel Frame + 4 Silver Thumbscrews */}
        <mesh position={[0, 0, 0.123]}>
          <planeGeometry args={[0.48, 0.5]} />
          <meshStandardMaterial
            color="#0f172a"
            transparent
            opacity={0.28}
            roughness={0.08}
            metalness={0.85}
          />
        </mesh>
        {/* Crisp Outer Glass Bezel Borders */}
        <mesh position={[0, 0.258, 0.124]}>
          <boxGeometry args={[0.52, 0.024, 0.008]} />
          <meshStandardMaterial color="#11151f" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0, -0.258, 0.124]}>
          <boxGeometry args={[0.52, 0.024, 0.008]} />
          <meshStandardMaterial color="#11151f" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[-0.248, 0, 0.124]}>
          <boxGeometry args={[0.024, 0.54, 0.008]} />
          <meshStandardMaterial color="#11151f" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0.248, 0, 0.124]}>
          <boxGeometry args={[0.024, 0.54, 0.008]} />
          <meshStandardMaterial color="#11151f" roughness={0.4} metalness={0.5} />
        </mesh>
        {/* 4 Silver Tempered-Glass Corner Thumbscrews */}
        {[
          [-0.228, 0.238],
          [0.228, 0.238],
          [-0.228, -0.238],
          [0.228, -0.238],
        ].map(([tx, ty], ti) => (
          <mesh key={`pc-screw-${ti}`} position={[tx, ty, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.007, 0.007, 0.008, 10]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.22} metalness={0.88} />
          </mesh>
        ))}

        {/* Subtle Soft Interior RGB Under-Desk Ambient Glow */}
        <pointLight
          position={[0.14, 0.02, 0.16]}
          intensity={isLight ? 0.38 : 1.05}
          distance={2.2}
          decay={2}
          color={preset.primary}
        />
      </group>
    </group>
  );
}
