import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { configureAsyncTexture, isMobilePhone } from '@/utils/mobilePerf';

interface PortraitCropConfig {
  imageUrl: string;
  label: string;
  accentColor: string;
  /** Normalized face center inside source image (0..1) */
  focusX: number;
  focusY: number;
  /** Fraction of source image height to keep inside the portrait frame (smaller = tighter zoom on face!) */
  cropHeightFrac: number;
}

/**
 * Creates a crisp, face-centered portrait texture for the brushed-metal tabletop photo frames.
 * Explicitly crops and centers the athlete's face dead-center in the frame.
 */
function createAthletePortraitTexture({
  imageUrl,
  label,
  accentColor,
  focusX,
  focusY,
  cropHeightFrac,
}: PortraitCropConfig): THREE.CanvasTexture {
  const mobile = isMobilePhone();
  const s = mobile ? 0.55 : 1;
  const W = 512;
  const H = 640;
  const c = document.createElement('canvas');
  c.width = Math.round(W * s);
  c.height = Math.round(H * s);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.fillStyle = '#141822';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(18, 18, W - 36, H - 86);
  }

  const tex = configureAsyncTexture(c, 8);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = imageUrl;
  img.onload = () => {
    const context = c.getContext('2d');
    if (!context || img.naturalWidth === 0 || img.naturalHeight === 0) return;

    context.setTransform(s, 0, 0, s, 0, 0);
    // Rich dark metallic-graphite mat border
    context.fillStyle = '#121620';
    context.fillRect(0, 0, W, H);

    // Subtle inner silver mat hairline
    context.strokeStyle = 'rgba(226, 232, 240, 0.35)';
    context.lineWidth = 3;
    context.strokeRect(10, 10, W - 20, H - 20);

    const padX = 20;
    const padTop = 20;
    const photoW = W - padX * 2;
    const photoH = H - 92; // Leaves clean bottom metallic nameplate strip
    const boxRatio = photoW / photoH;

    // Compute tight face-centered source crop window
    let sh = img.naturalHeight * cropHeightFrac;
    let sw = sh * boxRatio;
    if (sw > img.naturalWidth) {
      sw = img.naturalWidth;
      sh = sw / boxRatio;
    }
    if (sh > img.naturalHeight) {
      sh = img.naturalHeight;
      sw = sh * boxRatio;
    }

    const sx = THREE.MathUtils.clamp(
      img.naturalWidth * focusX - sw / 2,
      0,
      Math.max(0, img.naturalWidth - sw),
    );
    const sy = THREE.MathUtils.clamp(
      img.naturalHeight * focusY - sh / 2,
      0,
      Math.max(0, img.naturalHeight - sh),
    );

    context.save();
    context.beginPath();
    context.rect(padX, padTop, photoW, photoH);
    context.clip();
    context.drawImage(img, sx, sy, sw, sh, padX, padTop, photoW, photoH);
    context.restore();

    // Subtle gold inner border around portrait photo
    context.strokeStyle = accentColor;
    context.lineWidth = 3;
    context.strokeRect(padX, padTop, photoW, photoH);

    // Bottom engraved metallic athlete plaque strip
    context.fillStyle = '#0c1018';
    context.fillRect(padX, padTop + photoH + 10, photoW, 46);
    context.strokeStyle = 'rgba(212, 175, 55, 0.55)';
    context.lineWidth = 2;
    context.strokeRect(padX, padTop + photoH + 10, photoW, 46);

    context.fillStyle = accentColor;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = 'bold 26px sans-serif';
    context.fillText(label, W / 2, padTop + photoH + 34);
    context.textAlign = 'left';

    tex.needsUpdate = true;
  };

  return tex;
}

/**
 * Brushed-Metal Tabletop Photo Frame with visible angled Metal Support Kickstand
 */
function MetalStandPhotoFrame({
  position,
  rotation = [0, 0, 0],
  texture,
  isLight,
  accentTrim = '#d4af37',
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  texture: THREE.CanvasTexture;
  isLight: boolean;
  accentTrim?: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Sleek Brushed Metal Support Base Rail resting solidly on the shelf */}
      <RoundedBox args={[0.19, 0.012, 0.11]} radius={0.004} position={[0, 0.006, -0.025]} castShadow receiveShadow>
        <meshStandardMaterial color="#94a3b8" roughness={0.26} metalness={0.86} />
      </RoundedBox>
      {/* Rear Angled Brushed-Steel Kickstand Easel Strut */}
      <mesh position={[0, 0.1, -0.068]} rotation={[0.42, 0, 0]} castShadow>
        <boxGeometry args={[0.024, 0.21, 0.01]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.24} metalness={0.88} />
      </mesh>
      {/* Secondary Slim Metal Hinge Bar */}
      <mesh position={[0, 0.048, -0.046]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.004, 0.004, 0.075, 10]} />
        <meshStandardMaterial color="#64748b" roughness={0.28} metalness={0.88} />
      </mesh>

      {/* Tilted Brushed-Steel Metallic Photo Frame Body */}
      <group position={[0, 0.145, 0.002]} rotation={[-0.18, 0, 0]}>
        {/* Outer Brushed Chrome / Titanium Metal Bezel */}
        <RoundedBox args={[0.22, 0.275, 0.018]} radius={0.007} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color="#cbd5e1" roughness={0.22} metalness={0.88} />
        </RoundedBox>
        {/* Subtle Gold Inner Accent Rim */}
        <mesh position={[0, 0, 0.0096]}>
          <planeGeometry args={[0.202, 0.256]} />
          <meshStandardMaterial color={accentTrim} roughness={0.28} metalness={0.82} />
        </mesh>
        {/* Crisp Face-Centered Athlete Portrait Photo */}
        <mesh position={[0, 0, 0.0108]}>
          <planeGeometry args={[0.192, 0.244]} />
          <meshStandardMaterial
            map={texture}
            emissive="#ffffff"
            emissiveMap={texture}
            emissiveIntensity={isLight ? 0.22 : 0.42}
            roughness={0.32}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Realistic Sculpted 3D CR7 Nike Mercurial Superfly Football Boot
 * Built using anatomical curved ExtrudeGeometry side-profile + sculpted gold soleplate +
 * 11 conical speed studs + ribbed Dynamic Fit knit collar + metallic gold speed swoosh + laces!
 */
function CR7MercurialBoot({
  position,
  rotation = [0, 0, 0],
  mirror = false,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  mirror?: boolean;
}) {
  const { upperGeo, soleGeo, swooshGeo } = useMemo(() => {
    // 1. Sleek Aerodynamic Football Boot Upper Profile (X = heel -0.115 to toe +0.125, Y = height)
    const upper = new THREE.Shape();
    upper.moveTo(-0.105, 0.016);
    upper.quadraticCurveTo(-0.02, 0.012, 0.06, 0.014);
    upper.quadraticCurveTo(0.112, 0.016, 0.128, 0.028); // Sleek low upturned toe tip
    upper.bezierCurveTo(0.132, 0.044, 0.095, 0.056, 0.042, 0.066); // Tapered aerodynamic vamp
    upper.quadraticCurveTo(-0.008, 0.078, -0.032, 0.102); // Swept instep into ankle collar
    upper.lineTo(-0.088, 0.098); // Ankle opening lip
    upper.bezierCurveTo(-0.112, 0.082, -0.118, 0.045, -0.105, 0.016); // Sculpted curved heel counter

    const uGeo = new THREE.ExtrudeGeometry(upper, {
      depth: 0.046,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.012,
      bevelSegments: 5,
      curveSegments: 18,
    });
    uGeo.translate(0, 0, -0.023);

    // 2. Contoured Carbon-Gold Speed Soleplate hugging the underside
    const sole = new THREE.Shape();
    sole.moveTo(-0.112, 0.014);
    sole.quadraticCurveTo(-0.02, 0.008, 0.062, 0.011);
    sole.quadraticCurveTo(0.116, 0.013, 0.132, 0.024);
    sole.lineTo(0.128, 0.03);
    sole.quadraticCurveTo(0.06, 0.02, -0.02, 0.019);
    sole.lineTo(-0.108, 0.026);
    sole.closePath();

    const sGeo = new THREE.ExtrudeGeometry(sole, {
      depth: 0.052,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.005,
      bevelSegments: 3,
      curveSegments: 16,
    });
    sGeo.translate(0, 0, -0.026);

    // 3. Sculpted Metallic Gold Speed Wing / Swoosh Accent
    const wing = new THREE.Shape();
    wing.moveTo(-0.065, 0.048);
    wing.quadraticCurveTo(0.01, 0.034, 0.092, 0.042);
    wing.quadraticCurveTo(0.018, 0.024, -0.072, 0.036);
    wing.closePath();

    const wGeo = new THREE.ExtrudeGeometry(wing, {
      depth: 0.005,
      bevelEnabled: false,
      curveSegments: 12,
    });

    return { upperGeo: uGeo, soleGeo: sGeo, swooshGeo: wGeo };
  }, []);

  useEffect(() => {
    return () => {
      upperGeo.dispose();
      soleGeo.dispose();
      swooshGeo.dispose();
    };
  }, [upperGeo, soleGeo, swooshGeo]);

  const studCoords: Array<[number, number]> = [
    [-0.088, -0.018],
    [-0.088, 0.018],
    [-0.058, -0.016],
    [-0.058, 0.016],
    [0.028, -0.02],
    [0.028, 0.02],
    [0.068, -0.02],
    [0.068, 0.02],
    [0.104, -0.011],
    [0.104, 0.011],
  ];

  return (
    <group position={position} rotation={rotation} scale={[1, 1, mirror ? -1 : 1]}>
      {/* Pearl-White Sculpted Flyknit Boot Upper */}
      <mesh geometry={upperGeo} position={[0, 0.008, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#f8fafc" roughness={0.38} metalness={0.08} />
      </mesh>

      {/* Polished Metallic Gold CR7 Speed Soleplate */}
      <mesh geometry={soleGeo} position={[0, 0.008, 0]} castShadow>
        <meshStandardMaterial color="#d4af37" roughness={0.22} metalness={0.86} />
      </mesh>

      {/* Sculpted Metallic Gold Heel Counter Cup */}
      <mesh position={[-0.104, 0.046, 0]} scale={[0.75, 1.05, 1.04]} castShadow>
        <sphereGeometry args={[0.036, 16, 16]} />
        <meshStandardMaterial color="#d4af37" roughness={0.24} metalness={0.84} />
      </mesh>

      {/* Dynamic Fit Ribbed Obsidian Knit Sock Collar (Mercurial Superfly Signature!) */}
      <group position={[-0.062, 0.118, 0]} rotation={[0, 0, 0.14]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.033, 0.037, 0.046, 18]} />
          <meshStandardMaterial color="#161b26" roughness={0.78} />
        </mesh>
        {/* Gold Collar Trim Ring */}
        <mesh position={[0, 0.022, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.032, 0.0038, 8, 20]} />
          <meshStandardMaterial color="#e5b83b" roughness={0.25} metalness={0.85} />
        </mesh>
        {/* Dark Hollow Inner Ankle Recess */}
        <mesh position={[0, 0.0235, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.027, 16]} />
          <meshStandardMaterial color="#090c12" roughness={0.95} />
        </mesh>
      </group>

      {/* Metallic Gold Lateral & Medial Speed Swoosh Overlays */}
      <mesh geometry={swooshGeo} position={[0, 0.008, 0.037]}>
        <meshStandardMaterial color="#eab308" roughness={0.22} metalness={0.88} />
      </mesh>
      <mesh geometry={swooshGeo} position={[0, 0.008, -0.042]}>
        <meshStandardMaterial color="#eab308" roughness={0.22} metalness={0.88} />
      </mesh>

      {/* Crisp Diagonal Lace Cage climbing the Instep */}
      {[0, 1, 2, 3, 4].map((li) => (
        <mesh
          key={`clace-${li}`}
          position={[0.042 - li * 0.017, 0.068 + li * 0.007, 0]}
          rotation={[0, 0, -0.35]}
        >
          <boxGeometry args={[0.007, 0.005, 0.046]} />
          <meshStandardMaterial color={li === 0 ? '#eab308' : '#e2e8f0'} roughness={0.45} />
        </mesh>
      ))}

      {/* 10 Sculpted Conical Metallic-Gold Cleat Studs */}
      {studCoords.map(([sx, sz], si) => (
        <mesh key={`cstud-${si}`} position={[sx, 0.008, sz]} castShadow>
          <cylinderGeometry args={[0.006, 0.0038, 0.016, 10]} />
          <meshStandardMaterial color="#d4af37" roughness={0.24} metalness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Realistic Sculpted 3D LeBron James Signature Basketball Shoe
 * Contoured anatomical high-performance sneaker ExtrudeGeometry + flared Cushlon midsole +
 * translucent Air Zoom heel/forefoot pods + armored black/crimson upper + padded tongue +
 * championship gold Swoosh & King Crown heel emblem!
 */
function LeBronBasketballShoe({
  position,
  rotation = [0, 0, 0],
  mirror = false,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  mirror?: boolean;
}) {
  const { upperGeo, midsoleGeo, outsoleGeo, swooshGeo } = useMemo(() => {
    // 1. Sculpted Mid/High-Top Basketball Sneaker Upper Profile
    const upper = new THREE.Shape();
    upper.moveTo(-0.112, 0.036);
    upper.lineTo(0.116, 0.034);
    upper.bezierCurveTo(0.132, 0.048, 0.122, 0.074, 0.068, 0.082); // Rounded basketball toebox
    upper.quadraticCurveTo(0.015, 0.092, -0.018, 0.136); // Tall sculpted tongue & eyestay
    upper.quadraticCurveTo(-0.045, 0.138, -0.066, 0.122); // Sculpted ankle collar dip
    upper.quadraticCurveTo(-0.108, 0.128, -0.118, 0.098); // Supportive padded Achilles collar
    upper.quadraticCurveTo(-0.122, 0.064, -0.112, 0.036);

    const uGeo = new THREE.ExtrudeGeometry(upper, {
      depth: 0.056,
      bevelEnabled: true,
      bevelThickness: 0.017,
      bevelSize: 0.014,
      bevelSegments: 5,
      curveSegments: 18,
    });
    uGeo.translate(0, 0, -0.028);

    // 2. Sculpted Flared Cushlon Midsole
    const mid = new THREE.Shape();
    mid.moveTo(-0.124, 0.012);
    mid.quadraticCurveTo(-0.01, 0.008, 0.122, 0.014);
    mid.quadraticCurveTo(0.138, 0.024, 0.132, 0.04);
    mid.quadraticCurveTo(0.03, 0.046, -0.05, 0.048);
    mid.lineTo(-0.12, 0.046);
    mid.closePath();

    const mGeo = new THREE.ExtrudeGeometry(mid, {
      depth: 0.064,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.008,
      bevelSegments: 4,
      curveSegments: 16,
    });
    mGeo.translate(0, 0, -0.032);

    // 3. Grippy Sculpted Herringbone Rubber Outsole
    const out = new THREE.Shape();
    out.moveTo(-0.126, 0.0);
    out.lineTo(0.124, 0.0);
    out.quadraticCurveTo(0.136, 0.008, 0.132, 0.016);
    out.lineTo(-0.124, 0.014);
    out.closePath();

    const oGeo = new THREE.ExtrudeGeometry(out, {
      depth: 0.068,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.004,
      bevelSegments: 2,
      curveSegments: 12,
    });
    oGeo.translate(0, 0, -0.034);

    // 4. Championship Gold Lateral Swoosh / Crown Wing
    const wing = new THREE.Shape();
    wing.moveTo(-0.072, 0.076);
    wing.quadraticCurveTo(0.0, 0.052, 0.078, 0.066);
    wing.quadraticCurveTo(0.006, 0.04, -0.078, 0.06);
    wing.closePath();

    const wGeo = new THREE.ExtrudeGeometry(wing, {
      depth: 0.006,
      bevelEnabled: false,
      curveSegments: 12,
    });

    return { upperGeo: uGeo, midsoleGeo: mGeo, outsoleGeo: oGeo, swooshGeo: wGeo };
  }, []);

  useEffect(() => {
    return () => {
      upperGeo.dispose();
      midsoleGeo.dispose();
      outsoleGeo.dispose();
      swooshGeo.dispose();
    };
  }, [upperGeo, midsoleGeo, outsoleGeo, swooshGeo]);

  return (
    <group position={position} rotation={rotation} scale={[1, 1, mirror ? -1 : 1]}>
      {/* Dark Translucent-Style Basketball Outsole */}
      <mesh geometry={outsoleGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#141822" roughness={0.68} />
      </mesh>

      {/* Flared Crisp White Sculpted Midsole */}
      <mesh geometry={midsoleGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#f4f6f9" roughness={0.48} />
      </mesh>

      {/* Signature LeBron Visible Translucent Air Zoom Cushion Windows (Heel & Forefoot!) */}
      {[-0.068, 0.056].map((ax, ai) => (
        <group key={`airpod-${ai}`} position={[ax, 0.025, 0]}>
          <RoundedBox args={[ai === 0 ? 0.056 : 0.044, 0.017, 0.084]} radius={0.006}>
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0ea5e9"
              emissiveIntensity={0.45}
              roughness={0.14}
              metalness={0.3}
            />
          </RoundedBox>
        </group>
      ))}

      {/* Sculpted Championship Crimson & Obsidian Knit Upper */}
      <mesh geometry={upperGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#b91c2c" roughness={0.56} />
      </mesh>

      {/* Armored Matte-Black Heel Containment Cage & Padded Ankle Collar */}
      <RoundedBox args={[0.078, 0.062, 0.088]} radius={0.02} position={[-0.084, 0.086, 0]} castShadow>
        <meshStandardMaterial color="#141824" roughness={0.58} metalness={0.18} />
      </RoundedBox>
      {/* Hollow Dark Sockliner Collar Opening */}
      <mesh position={[-0.064, 0.132, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.032, 0.012, 16]} />
        <meshStandardMaterial color="#0b0e14" roughness={0.95} />
      </mesh>

      {/* Padded Basketball Tongue + Gold Pull-Tab Loop */}
      <RoundedBox args={[0.042, 0.058, 0.054]} radius={0.014} position={[-0.012, 0.138, 0]} rotation={[0, 0, -0.32]} castShadow>
        <meshStandardMaterial color="#181e2c" roughness={0.62} />
      </RoundedBox>
      {/* Rear Woven Gold Heel Pull-Tab */}
      <mesh position={[-0.122, 0.122, 0]} rotation={[0, 0, 0.35]}>
        <torusGeometry args={[0.014, 0.004, 8, 14]} />
        <meshStandardMaterial color="#eab308" roughness={0.3} metalness={0.82} />
      </mesh>

      {/* Championship Gold Lateral & Medial Swoosh Overlays */}
      <mesh geometry={swooshGeo} position={[0, 0, 0.044]}>
        <meshStandardMaterial color="#f5b83d" roughness={0.22} metalness={0.86} />
      </mesh>
      <mesh geometry={swooshGeo} position={[0, 0, -0.05]}>
        <meshStandardMaterial color="#f5b83d" roughness={0.22} metalness={0.86} />
      </mesh>

      {/* Gold King Crown Badge on Heel Collar */}
      <mesh position={[-0.124, 0.084, 0]} rotation={[0, 0, Math.PI / 4]}>
        <octahedronGeometry args={[0.012, 0]} />
        <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.35} roughness={0.22} metalness={0.9} />
      </mesh>

      {/* Crisp Criss-Cross Basketball Laces climbing up the Instep */}
      {[0, 1, 2, 3, 4].map((li) => (
        <mesh
          key={`lblace-${li}`}
          position={[0.052 - li * 0.016, 0.092 + li * 0.01, 0]}
          rotation={[0, 0, -0.42]}
        >
          <boxGeometry args={[0.008, 0.006, 0.056]} />
          <meshStandardMaterial color={li === 4 ? '#f5b83d' : '#111827'} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Full Overhead Showcase Displays:
 * - Left: CR7 Brushed-Metal Photo Frame + Sculpted CR7 Mercurial Superfly Boots Pair
 * - Right: Sculpted LeBron James Signature Basketball Shoes Pair + LeBron Brushed-Metal Photo Frame
 */
export function AthleteShelfShowcase({ isLight }: { isLight: boolean }) {
  const base = import.meta.env.BASE_URL;

  const cr7FrameTex = useMemo(
    () =>
      createAthletePortraitTexture({
        imageUrl: `${base}images/cr7-face.webp`,
        label: 'CR7 · RONALDO',
        accentColor: '#eab308',
        focusX: 0.5,
        focusY: 0.48,
        cropHeightFrac: 0.96,
      }),
    [base],
  );

  const lebronFrameTex = useMemo(
    () =>
      createAthletePortraitTexture({
        imageUrl: `${base}images/lebron-face.webp`,
        label: 'KING JAMES',
        accentColor: '#f5b83d',
        focusX: 0.505,
        focusY: 0.285,
        cropHeightFrac: 0.56,
      }),
    [base],
  );

  useEffect(() => () => cr7FrameTex.dispose(), [cr7FrameTex]);
  useEffect(() => () => lebronFrameTex.dispose(), [lebronFrameTex]);

  return (
    <group>
      {/* ═══════════════════════════════════════════════════════════════════════
          1. CR7 METAL-STAND PHOTO FRAME + REALISTIC CR7 MERCURIAL FOOTBALL BOOTS
         ═══════════════════════════════════════════════════════════════════════ */}
      <MetalStandPhotoFrame
        position={[-2.68, 3.28, 1.36]}
        rotation={[0, Math.PI / 2 - 0.18, 0]}
        texture={cr7FrameTex}
        isLight={isLight}
        accentTrim="#d4af37"
      />

      {/* Sculpted Pair of CR7 Mercurial Superfly Boots (hero 3/4 side-profile facing the room!) */}
      <group position={[-2.68, 3.28, 1.03]}>
        {/* Subtle Sleek Dark Collector Shoe Display Mat */}
        <RoundedBox args={[0.28, 0.008, 0.34]} radius={0.003} position={[0, 0.004, 0]} receiveShadow>
          <meshStandardMaterial color="#181c26" roughness={0.62} />
        </RoundedBox>
        {/* Front Hero Boot — Full sculpted side-profile showing gold soleplate, studs, swoosh & knit collar */}
        <CR7MercurialBoot position={[0.056, 0.008, 0.015]} rotation={[0, Math.PI / 2 - 0.22, 0]} />
        {/* Rear Companion Boot — Staggered behind in complementary angle */}
        <CR7MercurialBoot position={[-0.054, 0.008, -0.02]} rotation={[0, Math.PI / 2 + 0.16, 0]} mirror />
      </group>

      {/* ═══════════════════════════════════════════════════════════════════════
          2. REALISTIC LEBRON JAMES BASKETBALL SHOES + LEBRON METAL-STAND FRAME
         ═══════════════════════════════════════════════════════════════════════ */}
      <group position={[-2.68, 3.28, -0.05]}>
        {/* Subtle Sleek Dark Collector Shoe Display Mat */}
        <RoundedBox args={[0.29, 0.008, 0.35]} radius={0.003} position={[0, 0.004, 0]} receiveShadow>
          <meshStandardMaterial color="#181c26" roughness={0.62} />
        </RoundedBox>
        {/* Front Hero Shoe — Full 3/4 side-profile showing flared midsole, Air Zoom pods & gold crown */}
        <LeBronBasketballShoe position={[0.058, 0.008, 0.015]} rotation={[0, Math.PI / 2 - 0.22, 0]} />
        {/* Rear Companion Shoe */}
        <LeBronBasketballShoe position={[-0.056, 0.008, -0.02]} rotation={[0, Math.PI / 2 + 0.18, 0]} mirror />
      </group>

      <MetalStandPhotoFrame
        position={[-2.68, 3.28, -0.37]}
        rotation={[0, Math.PI / 2 + 0.16, 0]}
        texture={lebronFrameTex}
        isLight={isLight}
        accentTrim="#f5b83d"
      />
    </group>
  );
}
