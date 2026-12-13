import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { CINEMA_REELS, type ThemeMode } from '@/config/scene';
import { PORTFOLIO, type ProjectItem, type TheaterZoneId } from '@/data/portfolio';

interface CinemaScreenProps {
  activeZone: TheaterZoneId;
  activeProject: ProjectItem;
  theme: ThemeMode;
  demoPlaying: boolean;
  demoProgress: number;
  onScreenClick: () => void;
}

function createCurvedScreenGeometry(
  width = 13.8,
  height = 6.2,
  radius = 24,
  segments = 48,
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, segments, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const angle = x / radius;
    const zCurve = radius - Math.cos(angle) * radius;
    pos.setZ(i, zCurve);
  }
  geo.computeVertexNormals();
  return geo;
}

export function CinemaScreen({
  activeZone,
  activeProject,
  theme,
  demoPlaying,
  demoProgress,
  onScreenClick,
}: CinemaScreenProps) {
  const portraitRef = useRef<HTMLImageElement | null>(null);
  const rimMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const fadeRef = useRef(0);

  const screenGeo = useMemo(() => createCurvedScreenGeometry(13.8, 6.2, 24, 48), []);

  const { canvas, texture } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1600;
    c.height = 720;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return { canvas: c, texture: tex };
  }, []);

  const reel = CINEMA_REELS.find((r) => r.id === activeZone) || CINEMA_REELS[0];
  const isLight = theme === 'light';
  const accent =
    activeZone === 'projects'
      ? isLight
        ? activeProject.accentLight
        : activeProject.accentDark
      : isLight
        ? reel.accentLight
        : reel.accentDark;

  const drawFrame = (progress: number, alpha: number) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;

    // 1. Clean, properly exposed canvas background
    const grad = ctx.createRadialGradient(W * 0.5, H * 0.4, 80, W * 0.5, H * 0.5, W * 0.65);
    if (isLight) {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.7, '#f5f8fc');
      grad.addColorStop(1, '#eaf0f7');
    } else {
      grad.addColorStop(0, '#0e1b30');
      grad.addColorStop(0.6, '#070c17');
      grad.addColorStop(1, '#04060c');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle futuristic dot-matrix accent (clean & minimal)
    ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.035)' : 'rgba(255, 255, 255, 0.03)';
    for (let x = 90; x < W - 80; x += 48) {
      for (let y = 96; y < H - 80; y += 48) {
        ctx.fillRect(x, y, 2, 2);
      }
    }

    const ink = isLight ? '#0f172a' : '#f8fafc';
    const inkSoft = isLight ? '#334155' : '#cbd5e1';
    const inkMuted = isLight ? '#64748b' : '#94a3b8';
    const cardFill = isLight ? '#ffffff' : 'rgba(15, 23, 42, 0.72)';
    const cardStroke = isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(148, 163, 184, 0.22)';
    const pillFill = isLight ? 'rgba(15, 118, 110, 0.09)' : 'rgba(45, 212, 191, 0.12)';

    // Clean top & bottom frame dividers
    ctx.fillStyle = cardStroke;
    ctx.fillRect(84, 68, W - 168, 1.5);
    ctx.fillRect(84, H - 62, W - 168, 1.5);

    // Top minimal header
    ctx.font = '600 17px "JetBrains Mono", monospace';
    ctx.fillStyle = accent;
    ctx.fillText(`${reel.reelNumber} / 06  ·  ${reel.label.toUpperCase()}`, 84, 46);

    ctx.textAlign = 'right';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.fillText(
      demoPlaying ? '● DEMO PLAYING' : 'SCROLL TO SWITCH SCREEN',
      W - 84,
      46,
    );
    ctx.textAlign = 'left';

    ctx.save();
    ctx.globalAlpha = Math.max(0.2, Math.min(1, alpha));

    // ─────────────────────────────────────────────────────────────────────────
    // 01. INTRO — Clean, Spacious Hero
    // ─────────────────────────────────────────────────────────────────────────
    if (activeZone === 'lobby') {
      // Status pill
      ctx.fillStyle = pillFill;
      roundRect(ctx, 84, 134, 340, 38, 19);
      ctx.fill();
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(108, 153, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.fillStyle = accent;
      ctx.fillText('OPEN TO OPPORTUNITIES', 124, 158);

      // Name & Role
      ctx.font = '700 88px "Space Grotesk", "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = ink;
      ctx.fillText(PORTFOLIO.profile.name, 84, 268);

      ctx.font = '600 34px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = accent;
      ctx.fillText(PORTFOLIO.profile.title, 84, 326);

      // Clean 2-line intro
      ctx.font = '400 25px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = inkSoft;
      wrapText(ctx, PORTFOLIO.profile.shortIntro, 820)
        .slice(0, 2)
        .forEach((line, idx) => ctx.fillText(line, 84, 404 + idx * 40));

      // 4 crisp focus tags (generous spacing)
      const tags = ['Flutter & Android', 'REST APIs', 'Django & Laravel', 'Kathmandu, Nepal'];
      let tx = 84;
      ctx.font = '500 17px "JetBrains Mono", monospace';
      tags.forEach((tag) => {
        const tw = ctx.measureText(tag).width + 32;
        ctx.fillStyle = cardFill;
        ctx.strokeStyle = cardStroke;
        ctx.lineWidth = 1.4;
        roundRect(ctx, tx, 524, tw, 44, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ink;
        ctx.fillText(tag, tx + 16, 552);
        tx += tw + 14;
      });

      // Actual portrait on right
      drawPortraitFrame(ctx, portraitRef.current, W - 444, 122, 360, 472, accent, cardStroke);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 02. ABOUT — Clean 2-Column Editorial (Zero clutter)
    // ─────────────────────────────────────────────────────────────────────────
    if (activeZone === 'about') {
      // Left: Headline + short bio
      ctx.font = '700 54px "Space Grotesk", sans-serif';
      ctx.fillStyle = ink;
      wrapText(ctx, PORTFOLIO.about.headline, 620)
        .slice(0, 2)
        .forEach((line, i) => ctx.fillText(line, 84, 188 + i * 64));

      ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = inkSoft;
      wrapText(ctx, PORTFOLIO.about.intro, 620)
        .slice(0, 4)
        .forEach((line, i) => ctx.fillText(line, 84, 356 + i * 38));

      ctx.font = '500 17px "JetBrains Mono", monospace';
      ctx.fillStyle = accent;
      ctx.fillText('BLACKBOARD NEPAL PVT. LTD.  ·  BCA GRADUATE', 84, 560);

      // Right: 3 spacious futuristic pillar cards
      const rx = 776;
      const rw = W - rx - 84;
      PORTFOLIO.about.pillars.forEach((pillar, idx) => {
        const y = 132 + idx * 158;
        ctx.fillStyle = cardFill;
        ctx.strokeStyle = cardStroke;
        ctx.lineWidth = 1.5;
        roundRect(ctx, rx, y, rw, 134, 18);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = accent;
        ctx.fillRect(rx + 26, y + 28, 5, 22);

        ctx.font = '600 16px "JetBrains Mono", monospace';
        ctx.fillStyle = accent;
        ctx.fillText(pillar.label.toUpperCase(), rx + 44, y + 45);

        ctx.font = '400 21px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = inkSoft;
        wrapText(ctx, pillar.text, rw - 56)
          .slice(0, 2)
          .forEach((line, li) => ctx.fillText(line, rx + 26, y + 84 + li * 30));
      });
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 03. SKILLS — Spacious 3-Column Clean Grid
    // ─────────────────────────────────────────────────────────────────────────
    if (activeZone === 'skills') {
      ctx.font = '700 50px "Space Grotesk", sans-serif';
      ctx.fillStyle = ink;
      ctx.fillText('Core Technologies', 84, 152);

      ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = inkMuted;
      ctx.fillText('Tools and stacks used to build mobile apps and scalable APIs.', 84, 194);

      const columns = [
        {
          title: 'Mobile & Languages',
          items: ['Flutter', 'Dart', 'Java', 'JavaScript', 'PHP', 'SQL'],
        },
        {
          title: 'Backend & Data',
          items: ['REST APIs', 'Django', 'Laravel', 'Firebase', 'MySQL', 'WordPress'],
        },
        {
          title: 'Tools & Delivery',
          items: ['Android Studio', 'VS Code', 'Git & GitHub', 'Postman', 'Agile Teamwork'],
        },
      ];

      const gap = 28;
      const colW = (W - 168 - gap * 2) / 3;
      columns.forEach((col, cIdx) => {
        const x = 84 + cIdx * (colW + gap);
        const y = 240;
        const h = 360;

        ctx.fillStyle = cardFill;
        ctx.strokeStyle = cardStroke;
        ctx.lineWidth = 1.5;
        roundRect(ctx, x, y, colW, h, 20);
        ctx.fill();
        ctx.stroke();

        ctx.font = '600 16px "JetBrains Mono", monospace';
        ctx.fillStyle = accent;
        ctx.fillText(`0${cIdx + 1}  ${col.title.toUpperCase()}`, x + 28, y + 48);

        // Clean generous skill badges (2 per row max, roomy!)
        let px = x + 28;
        let py = y + 86;
        ctx.font = '500 19px "Plus Jakarta Sans", sans-serif';
        col.items.forEach((item) => {
          const pw = ctx.measureText(item).width + 34;
          if (px + pw > x + colW - 24) {
            px = x + 28;
            py += 58;
          }
          ctx.fillStyle = pillFill;
          roundRect(ctx, px, py, pw, 44, 10);
          ctx.fill();
          ctx.fillStyle = ink;
          ctx.fillText(item, px + 17, py + 29);
          px += pw + 12;
        });
      });
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 04. PROJECTS — Clean Cinematic Spotlight
    // ─────────────────────────────────────────────────────────────────────────
    if (activeZone === 'projects') {
      const proj = activeProject;
      const pIdx = PORTFOLIO.projects.findIndex((p) => p.id === proj.id);

      // Clean accent bar
      ctx.fillStyle = accent;
      roundRect(ctx, 84, 146, 8, 420, 4);
      ctx.fill();

      ctx.font = '600 17px "JetBrains Mono", monospace';
      ctx.fillStyle = accent;
      ctx.fillText(
        `PROJECT 0${pIdx + 1} / 0${PORTFOLIO.projects.length}  ·  ${proj.category.toUpperCase()}  ·  ${proj.period}`,
        120,
        172,
      );

      ctx.font = '700 68px "Space Grotesk", sans-serif';
      ctx.fillStyle = ink;
      ctx.fillText(proj.shortTitle, 120, 258);

      ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = accent;
      ctx.fillText(proj.subtitle, 120, 306);

      ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = inkSoft;
      wrapText(ctx, proj.summary, 840)
        .slice(0, 3)
        .forEach((line, idx) => ctx.fillText(line, 120, 376 + idx * 38));

      // Clean tech chips
      let tx = 120;
      ctx.font = '500 17px "JetBrains Mono", monospace';
      proj.technologies.slice(0, 5).forEach((tech) => {
        const tw = ctx.measureText(tech).width + 32;
        if (tx + tw > 1060) return;
        ctx.fillStyle = cardFill;
        ctx.strokeStyle = cardStroke;
        ctx.lineWidth = 1.4;
        roundRect(ctx, tx, 518, tw, 44, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ink;
        ctx.fillText(tech, tx + 16, 546);
        tx += tw + 12;
      });

      // Right futuristic poster ring card (minimal & spacious)
      const cardX = W - 420;
      ctx.fillStyle = cardFill;
      ctx.strokeStyle = cardStroke;
      ctx.lineWidth = 1.6;
      roundRect(ctx, cardX, 146, 336, 420, 22);
      ctx.fill();
      ctx.stroke();

      const cx = cardX + 168;
      const cy = 304;
      ctx.strokeStyle = cardStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 94, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, 76, -0.6 + progress * Math.PI * 2, 2.0 + progress * Math.PI * 2);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = '700 40px "Space Grotesk", sans-serif';
      ctx.fillStyle = ink;
      ctx.fillText(`0${pIdx + 1}`, cx, cy + 14);
      ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = ink;
      ctx.fillText('Click Screen for Details', cx, 466);
      ctx.font = '500 14px "JetBrains Mono", monospace';
      ctx.fillStyle = accent;
      ctx.fillText('FULL OVERVIEW & STACK', cx, 496);
      ctx.textAlign = 'left';
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 05. EXPERIENCE — Spacious 2-Column Clean Timeline
    // ─────────────────────────────────────────────────────────────────────────
    if (activeZone === 'experience') {
      ctx.font = '700 48px "Space Grotesk", sans-serif';
      ctx.fillStyle = ink;
      ctx.fillText('Experience & Education', 84, 146);

      // Left column: 4 clean career rows
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.fillStyle = accent;
      ctx.fillText('WORK & INTERNSHIPS', 84, 198);

      const roles = PORTFOLIO.timeline.filter(
        (t) => t.kind === 'Work' || t.kind === 'Internship',
      );
      roles.slice(0, 4).forEach((role, i) => {
        const y = 220 + i * 98;
        ctx.fillStyle = cardFill;
        ctx.strokeStyle = cardStroke;
        ctx.lineWidth = 1.3;
        roundRect(ctx, 84, y, 710, 82, 14);
        ctx.fill();
        ctx.stroke();

        ctx.font = '700 21px "Space Grotesk", sans-serif';
        ctx.fillStyle = ink;
        ctx.fillText(role.title, 108, y + 34);

        ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = inkSoft;
        ctx.fillText(
          `${role.organization}${role.location ? ` · ${role.location}` : ''}`,
          108,
          y + 62,
        );

        ctx.textAlign = 'right';
        ctx.font = '500 14px "JetBrains Mono", monospace';
        ctx.fillStyle = accent;
        ctx.fillText(role.period, 770, y + 34);
        ctx.textAlign = 'left';
      });

      // Right column: Education + Honours (clean 2 cards)
      const rx = 836;
      const rw = W - rx - 84;
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.fillStyle = accent;
      ctx.fillText('EDUCATION & CREDENTIALS', rx, 198);

      // Card 1: BCA
      ctx.fillStyle = cardFill;
      ctx.strokeStyle = cardStroke;
      roundRect(ctx, rx, 220, rw, 178, 16);
      ctx.fill();
      ctx.stroke();

      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillStyle = accent;
      ctx.fillText('2019 — 2024', rx + 26, 258);
      ctx.font = '700 24px "Space Grotesk", sans-serif';
      ctx.fillStyle = ink;
      ctx.fillText('Bachelor of Computer Application', rx + 26, 298);
      ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = inkSoft;
      ctx.fillText('Kathmandu BernHardt College', rx + 26, 334);
      ctx.font = '500 15px "JetBrains Mono", monospace';
      ctx.fillStyle = inkMuted;
      ctx.fillText('Tribhuvan University · Kathmandu', rx + 26, 368);

      // Card 2: Certifications & Honours summary
      ctx.fillStyle = cardFill;
      ctx.strokeStyle = cardStroke;
      roundRect(ctx, rx, 422, rw, 178, 16);
      ctx.fill();
      ctx.stroke();

      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillStyle = accent;
      ctx.fillText('CERTIFICATIONS & HONOURS', rx + 26, 460);
      ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = inkSoft;
      ctx.fillText('•  Graphic Design Essentials (2026)', rx + 26, 502);
      ctx.fillText('•  Black Belt 1st Poom — Taekwondo', rx + 26, 536);
      ctx.fillText('•  College Sports & Esports Awards', rx + 26, 570);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 06. CONTACT & CV — Clean Centered Minimal Pass
    // ─────────────────────────────────────────────────────────────────────────
    if (activeZone === 'contact') {
      ctx.textAlign = 'center';
      ctx.font = '600 17px "JetBrains Mono", monospace';
      ctx.fillStyle = accent;
      ctx.fillText('GET IN TOUCH  ·  OFFICIAL RESUME', W / 2, 168);

      ctx.font = '700 68px "Space Grotesk", sans-serif';
      ctx.fillStyle = ink;
      ctx.fillText("Let's build something great.", W / 2, 248);

      ctx.font = '400 23px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = inkSoft;
      ctx.fillText(
        'Available for Android, Flutter, and REST API software engineering opportunities.',
        W / 2,
        302,
      );

      // 3 clean horizontal info cards
      const items = [
        ['EMAIL', PORTFOLIO.profile.email],
        ['PHONE', PORTFOLIO.profile.phone],
        ['LOCATION', PORTFOLIO.profile.location],
      ];
      const cw = 430;
      const gap = 24;
      const startX = (W - (cw * 3 + gap * 2)) / 2;

      ctx.textAlign = 'left';
      items.forEach(([label, val], i) => {
        const cx = startX + i * (cw + gap);
        ctx.fillStyle = cardFill;
        ctx.strokeStyle = cardStroke;
        ctx.lineWidth = 1.4;
        roundRect(ctx, cx, 354, cw, 112, 16);
        ctx.fill();
        ctx.stroke();

        ctx.font = '600 14px "JetBrains Mono", monospace';
        ctx.fillStyle = accent;
        ctx.fillText(label, cx + 26, 396);
        ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = ink;
        ctx.fillText(val, cx + 26, 434);
      });

      // Clean Download CV pill CTA
      const btnW = 460;
      const btnX = (W - btnW) / 2;
      ctx.fillStyle = accent;
      roundRect(ctx, btnX, 514, btnW, 68, 16);
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = isLight ? '#ffffff' : '#05070c';
      ctx.fillText(`Download CV  ·  ${PORTFOLIO.profile.cvFilename}`, W / 2, 555);
      ctx.textAlign = 'left';
    }

    ctx.restore();

    // Clean bottom progress line
    const barX = 84;
    const barW = W - 168;
    const barY = H - 32;
    ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.1)' : 'rgba(255, 255, 255, 0.1)';
    roundRect(ctx, barX, barY, barW, 5, 3);
    ctx.fill();

    const fillW = demoPlaying ? barW * Math.max(0.02, Math.min(1, progress)) : barW;
    ctx.fillStyle = accent;
    roundRect(ctx, barX, barY, fillW, 5, 3);
    ctx.fill();

    texture.needsUpdate = true;
  };

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = PORTFOLIO.profile.photoUrl;
    img.onload = () => {
      portraitRef.current = img;
      drawFrame(demoProgress, 1);
    };
  }, []);

  useEffect(() => {
    fadeRef.current = 0.25;
    drawFrame(demoProgress, 0.25);
  }, [activeZone, activeProject.id, theme]);

  useFrame(({ clock }, delta) => {
    if (rimMatRef.current) {
      const baseGlow = isLight ? 0.45 : 1.15;
      rimMatRef.current.emissiveIntensity = baseGlow + Math.sin(clock.elapsedTime * 1.8) * 0.12;
    }

    if (fadeRef.current < 1) {
      fadeRef.current = Math.min(1, fadeRef.current + delta * 3.6);
      drawFrame(demoProgress, fadeRef.current);
    } else if (demoPlaying) {
      drawFrame(demoProgress, 1);
    }
  });

  useEffect(() => {
    drawFrame(demoProgress, 1);
  }, [demoPlaying, demoProgress]);

  useEffect(() => {
    return () => {
      texture.dispose();
      screenGeo.dispose();
    };
  }, [texture, screenGeo]);

  return (
    <group position={[0, 3.35, -7.45]}>
      {/* Giant Curved IMAX Screen — balanced emissive so Light Mode is razor-sharp with ZERO glare */}
      <mesh
        geometry={screenGeo}
        onClick={(e) => {
          e.stopPropagation();
          onScreenClick();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <meshStandardMaterial
          map={texture}
          emissive="#ffffff"
          emissiveMap={texture}
          emissiveIntensity={isLight ? 0.42 : 0.88}
          roughness={isLight ? 0.55 : 0.4}
          metalness={0.04}
        />
      </mesh>

      {/* Architectural Screen Frame */}
      <mesh position={[0, 0, -0.22]}>
        <boxGeometry args={[14.5, 6.85, 0.3]} />
        <meshStandardMaterial
          color={isLight ? '#1e293b' : '#060911'}
          roughness={0.5}
          metalness={0.45}
        />
      </mesh>

      {/* Top & Bottom Futuristic Accent Trim */}
      <mesh position={[0, 3.24, 0.03]}>
        <boxGeometry args={[14.1, 0.05, 0.06]} />
        <meshStandardMaterial
          ref={rimMatRef}
          color={accent}
          emissive={accent}
          emissiveIntensity={isLight ? 0.45 : 1.15}
          toneMapped={isLight}
        />
      </mesh>
      <mesh position={[0, -3.24, 0.03]}>
        <boxGeometry args={[14.1, 0.05, 0.06]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={isLight ? 0.45 : 1.15}
          toneMapped={isLight}
        />
      </mesh>

      {/* Gentle screen bounce light onto front seats */}
      <pointLight
        position={[0, 0.2, 2.8]}
        intensity={isLight ? 2.2 : 14}
        distance={18}
        color={accent}
      />
    </group>
  );
}

function drawPortraitFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
  fallbackStroke: string,
) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 22);
  ctx.clip();
  if (img && img.complete && img.naturalWidth > 0) {
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = w / h;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    if (imgRatio > boxRatio) {
      sw = img.naturalHeight * boxRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / boxRatio;
      sy = (img.naturalHeight - sh) * 0.2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  } else {
    ctx.fillStyle = fallbackStroke;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 22);
  ctx.stroke();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
