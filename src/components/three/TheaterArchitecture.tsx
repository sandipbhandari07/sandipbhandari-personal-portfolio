import { useMemo } from 'react';
import { CINEMA_REELS, type ThemeMode } from '@/config/scene';
import type { TheaterZoneId } from '@/data/portfolio';

interface TheaterArchitectureProps {
  activeZone: TheaterZoneId;
  theme: ThemeMode;
}

/**
 * Interior-first Futuristic Movie Theater Architecture with calibrated
 * Dark Mode ("Screening Room") and Light Mode ("Architectural Studio Hall")
 * color grading so both modes have crisp depth, clear seats, and zero glare.
 */
export function TheaterArchitecture({ activeZone, theme }: TheaterArchitectureProps) {
  const isLight = theme === 'light';
  const reel = CINEMA_REELS.find((r) => r.id === activeZone) || CINEMA_REELS[0];
  const wallAccent = isLight ? reel.accentLight : reel.accentDark;

  const palette = useMemo(
    () =>
      isLight
        ? {
            // Balanced cool architectural stone + deep navy seats for crisp light-mode contrast
            floor: '#c8d3e0',
            riser: '#bcc8d7',
            stage: '#c2cedc',
            wall: '#dde4ee',
            ceiling: '#e6ecf3',
            rib: '#b2c0d2',
            seatFabric: '#1e293b',
            seatHeadrest: '#0f172a',
            seatMetal: '#64748b',
            aisleGlow: '#d97706',
            beamOpacity: 0.0,
          }
        : {
            floor: '#080c15',
            riser: '#0c111e',
            stage: '#0e1526',
            wall: '#070b14',
            ceiling: '#060911',
            rib: '#11192c',
            seatFabric: '#172136',
            seatHeadrest: '#22314f',
            seatMetal: '#0d1424',
            aisleGlow: '#f5a623',
            beamOpacity: 0.036,
          },
    [isLight],
  );

  const seats = useMemo(() => {
    const rows = [
      { r: 0, z: -1.7, y: 0.0, cols: [-5.4, -4.2, -3.0, -1.8, -0.6, 0.6, 1.8, 3.0, 4.2, 5.4] },
      { r: 1, z: 0.85, y: 0.42, cols: [-5.4, -4.2, -3.0, -1.8, -0.6, 0.6, 1.8, 3.0, 4.2, 5.4] },
      { r: 2, z: 2.65, y: 0.72, cols: [-5.4, -4.2, -3.0, -1.8, -0.6, 0.6, 1.8, 3.0, 4.2, 5.4] },
      { r: 3, z: 4.55, y: 1.05, cols: [-5.4, -4.2, -3.0, -1.8, 1.8, 3.0, 4.2, 5.4] },
      { r: 4, z: 6.75, y: 1.48, cols: [-5.4, -4.2, -3.0, -1.8, -0.6, 0.6, 1.8, 3.0, 4.2, 5.4] },
    ];
    const list: Array<{ x: number; y: number; z: number; key: string }> = [];
    for (const row of rows) {
      for (let c = 0; c < row.cols.length; c++) {
        list.push({ x: row.cols[c], y: row.y, z: row.z, key: `r${row.r}-c${c}` });
      }
    }
    return list;
  }, []);

  const wallRibs = useMemo(() => {
    const zs: number[] = [];
    for (let z = -6.4; z <= 8.2; z += 1.82) {
      zs.push(z);
    }
    return zs;
  }, []);

  return (
    <group>
      {/* Interior Floor */}
      <mesh position={[0, -0.1, 0.5]} receiveShadow>
        <boxGeometry args={[18.8, 0.2, 20]} />
        <meshStandardMaterial color={palette.floor} roughness={0.85} metalness={0.12} />
      </mesh>

      {/* Front Stage Apron */}
      <mesh position={[0, 0.14, -6.0]} receiveShadow>
        <boxGeometry args={[15.8, 0.28, 3.4]} />
        <meshStandardMaterial color={palette.stage} roughness={0.62} metalness={0.22} />
      </mesh>
      <mesh position={[0, 0.29, -4.3]}>
        <boxGeometry args={[15.8, 0.03, 0.05]} />
        <meshStandardMaterial
          color={wallAccent}
          emissive={wallAccent}
          emissiveIntensity={isLight ? 0.5 : 1.2}
          toneMapped={isLight}
        />
      </mesh>

      {/* Side Aisle Illuminated Guides */}
      {[-6.55, 6.55].map((ax) => (
        <mesh key={`aisle-${ax}`} position={[ax, 0.65, 2.2]} rotation={[-0.18, 0, 0]}>
          <boxGeometry args={[0.05, 0.025, 11.4]} />
          <meshStandardMaterial
            color={palette.aisleGlow}
            emissive={palette.aisleGlow}
            emissiveIntensity={isLight ? 0.45 : 1.1}
            toneMapped={isLight}
          />
        </mesh>
      ))}

      {/* Stadium Risers + Illuminated Step Edges */}
      {[
        { z: -1.7, y: 0.0, d: 2.4 },
        { z: 0.85, y: 0.42, d: 2.1 },
        { z: 2.65, y: 0.72, d: 1.85 },
        { z: 4.55, y: 1.05, d: 2.0 },
        { z: 6.75, y: 1.48, d: 2.4 },
      ].map((tier, idx) => (
        <group key={`tier-${idx}`}>
          <mesh position={[0, tier.y * 0.5, tier.z]} receiveShadow>
            <boxGeometry args={[13.6, Math.max(0.18, tier.y + 0.16), tier.d]} />
            <meshStandardMaterial color={palette.riser} roughness={0.82} metalness={0.14} />
          </mesh>
          <mesh position={[0, tier.y + 0.08, tier.z - tier.d * 0.5]}>
            <boxGeometry args={[12.6, 0.028, 0.03]} />
            <meshStandardMaterial
              color={palette.aisleGlow}
              emissive={palette.aisleGlow}
              emissiveIntensity={isLight ? 0.42 : 0.9}
              toneMapped={isLight}
            />
          </mesh>
        </group>
      ))}

      {/* Viewer's Own VIP Seat Armrests */}
      <group position={[0, 1.12, 4.55]}>
        <mesh position={[-0.58, 0.52, -0.18]}>
          <boxGeometry args={[0.12, 0.1, 0.68]} />
          <meshStandardMaterial color={palette.seatMetal} roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0.58, 0.52, -0.18]}>
          <boxGeometry args={[0.12, 0.1, 0.68]} />
          <meshStandardMaterial color={palette.seatMetal} roughness={0.4} metalness={0.6} />
        </mesh>
      </group>

      {/* Sculpted Futuristic Cinema Seats */}
      {seats.map((s) => (
        <group key={s.key} position={[s.x, s.y + 0.08, s.z]}>
          <mesh position={[0, 0.19, 0]}>
            <boxGeometry args={[0.62, 0.36, 0.56]} />
            <meshStandardMaterial color={palette.seatMetal} roughness={0.48} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.42, -0.04]}>
            <boxGeometry args={[0.84, 0.15, 0.66]} />
            <meshStandardMaterial color={palette.seatFabric} roughness={0.78} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0.82, 0.24]} rotation={[0.16, 0, 0]}>
            <boxGeometry args={[0.84, 0.74, 0.16]} />
            <meshStandardMaterial color={palette.seatFabric} roughness={0.75} metalness={0.12} />
          </mesh>
          <mesh position={[0, 1.16, 0.29]} rotation={[0.16, 0, 0]}>
            <boxGeometry args={[0.58, 0.16, 0.18]} />
            <meshStandardMaterial color={palette.seatHeadrest} roughness={0.6} metalness={0.2} />
          </mesh>
          <mesh position={[-0.46, 0.58, 0.02]}>
            <boxGeometry args={[0.1, 0.1, 0.58]} />
            <meshStandardMaterial color={palette.seatMetal} roughness={0.38} metalness={0.65} />
          </mesh>
          <mesh position={[0.46, 0.58, 0.02]}>
            <boxGeometry args={[0.1, 0.1, 0.58]} />
            <meshStandardMaterial color={palette.seatMetal} roughness={0.38} metalness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Enclosed Interior Walls & Ceiling */}
      <mesh position={[-9.2, 4.1, 0.5]}>
        <boxGeometry args={[0.4, 8.6, 20]} />
        <meshStandardMaterial color={palette.wall} roughness={0.86} metalness={0.1} />
      </mesh>
      <mesh position={[9.2, 4.1, 0.5]}>
        <boxGeometry args={[0.4, 8.6, 20]} />
        <meshStandardMaterial color={palette.wall} roughness={0.86} metalness={0.1} />
      </mesh>
      <mesh position={[0, 8.2, 0.5]}>
        <boxGeometry args={[18.8, 0.4, 20]} />
        <meshStandardMaterial color={palette.ceiling} roughness={0.88} metalness={0.08} />
      </mesh>
      <mesh position={[0, 4.1, -8.5]}>
        <boxGeometry args={[18.8, 8.6, 0.4]} />
        <meshStandardMaterial color={palette.wall} roughness={0.86} metalness={0.1} />
      </mesh>
      <mesh position={[0, 4.1, 10.2]}>
        <boxGeometry args={[18.8, 8.6, 0.4]} />
        <meshStandardMaterial color={palette.wall} roughness={0.86} metalness={0.1} />
      </mesh>

      {/* Converging Futuristic Acoustic Ribs & Accent Lighting */}
      {wallRibs.map((z, idx) => (
        <group key={`rib-${idx}`}>
          <mesh position={[-8.78, 4.0, z]} rotation={[0, 0.14, 0]}>
            <boxGeometry args={[0.38, 7.6, 0.58]} />
            <meshStandardMaterial color={palette.rib} roughness={0.62} metalness={0.28} />
          </mesh>
          <mesh position={[-8.58, 4.0, z + 0.29]}>
            <boxGeometry args={[0.045, 6.4, 0.045]} />
            <meshStandardMaterial
              color={wallAccent}
              emissive={wallAccent}
              emissiveIntensity={isLight ? 0.45 : 1.05}
              toneMapped={isLight}
            />
          </mesh>

          <mesh position={[8.78, 4.0, z]} rotation={[0, -0.14, 0]}>
            <boxGeometry args={[0.38, 7.6, 0.58]} />
            <meshStandardMaterial color={palette.rib} roughness={0.62} metalness={0.28} />
          </mesh>
          <mesh position={[8.58, 4.0, z + 0.29]}>
            <boxGeometry args={[0.045, 6.4, 0.045]} />
            <meshStandardMaterial
              color={wallAccent}
              emissive={wallAccent}
              emissiveIntensity={isLight ? 0.45 : 1.05}
              toneMapped={isLight}
            />
          </mesh>

          <mesh position={[0, 7.72, z]}>
            <boxGeometry args={[17.4, 0.26, 0.44]} />
            <meshStandardMaterial color={palette.rib} roughness={0.68} metalness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Soft Projector Light Beam (Dark Screening Mode only) */}
      {palette.beamOpacity > 0 && (
        <mesh position={[0, 4.85, 0.8]} rotation={[Math.PI / 2 - 0.12, 0, 0]}>
          <coneGeometry args={[4.6, 16.2, 28, 1, true]} />
          <meshBasicMaterial
            color={wallAccent}
            transparent
            opacity={palette.beamOpacity}
            depthWrite={false}
            side={2}
          />
        </mesh>
      )}
    </group>
  );
}
