import * as THREE from 'three';
import {
  DEFAULT_PLAY_CONSOLE_PROFILE,
  PORTFOLIO,
  type PlayConsoleApp,
  type PlayConsoleProfile,
  type PortfolioData,
  type ProjectItem,
} from '@/data/portfolio';
import {
  configureAsyncTexture,
  finalizeCanvasTexture,
  isMobilePhone,
} from '@/utils/mobilePerf';

export type LibraryItemId = string;

export type SkillLogoId = 'flutter' | 'dart' | 'java' | 'django' | 'laravel' | 'firebase';

export const SKILL_LOGO_META: Record<
  SkillLogoId,
  { name: string; color: string; groupIndex: number; summary: string }
> = {
  flutter: {
    name: 'Flutter',
    color: '#38bdf8',
    groupIndex: 1,
    summary: 'Cross-platform mobile apps — eCommerce, CRM & Suraksha emergency platform.',
  },
  dart: {
    name: 'Dart',
    color: '#2dd4bf',
    groupIndex: 0,
    summary: 'Primary strongly-typed language powering smooth 60fps Flutter apps.',
  },
  java: {
    name: 'Java',
    color: '#f97316',
    groupIndex: 0,
    summary: 'Native Android apps (GTBS Marketplace, Kid Learning App) & OOP architecture.',
  },
  django: {
    name: 'Django',
    color: '#10b981',
    groupIndex: 1,
    summary: 'Scalable Python backend APIs, ORM schemas, auth & admin dashboards.',
  },
  laravel: {
    name: 'Laravel',
    color: '#fb7185',
    groupIndex: 1,
    summary: 'Clean PHP backend services, RESTful endpoints & relational data workflows.',
  },
  firebase: {
    name: 'Firebase',
    color: '#f5a623',
    groupIndex: 1,
    summary: 'Real-time database sync, secure authentication & cloud messaging.',
  },
};

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawRoundedRect(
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

export function createWoodFloorTexture(isLight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isLight ? '#9c663b' : '#4a301e';
    ctx.fillRect(0, 0, 512, 512);

    const plankCount = 8;
    const plankH = 512 / plankCount;
    const shades = isLight
      ? ['#a46c40', '#986137', '#ac7447', '#925b32', '#a0683c']
      : ['#4e3320', '#442b1a', '#553823', '#3f2718', '#4a301d'];

    for (let i = 0; i < plankCount; i++) {
      const y = i * plankH;
      ctx.fillStyle = shades[i % shades.length];
      ctx.fillRect(0, y, 512, plankH - 2);

      ctx.strokeStyle = isLight ? 'rgba(62, 34, 14, 0.14)' : 'rgba(15, 8, 4, 0.28)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 6; g++) {
        ctx.beginPath();
        const gy = y + 8 + g * ((plankH - 14) / 6);
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(170, gy + ((i + g) % 2 === 0 ? 3 : -3), 340, gy - 2, 512, gy);
        ctx.stroke();
      }

      ctx.fillStyle = isLight ? 'rgba(54, 28, 12, 0.35)' : 'rgba(10, 5, 2, 0.55)';
      ctx.fillRect(0, y + plankH - 2, 512, 2);

      const jointX = ((i * 173 + 90) % 420) + 40;
      ctx.fillRect(jointX, y, 2, plankH);
    }
  }

  return finalizeCanvasTexture(canvas, {
    anisotropy: 4,
    repeat: [2, 2],
    mobileScale: 0.5,
  });
}

export function createRugTexture(isLight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isLight ? '#d8c5ae' : '#2c2930';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = isLight ? 'rgba(130, 96, 66, 0.11)' : 'rgba(255, 255, 255, 0.05)';
    for (let y = 0; y < 256; y += 6) ctx.fillRect(0, y, 256, 2);
    for (let x = 0; x < 256; x += 8) ctx.fillRect(x, 0, 2, 256);
  }
  return finalizeCanvasTexture(canvas, {
    anisotropy: 4,
    repeat: [3, 3],
    mobileScale: 0.5,
  });
}

/**
 * Draws an authentic sleek Windows 11 Desktop Home Screen inside the 3D PC monitor (1200x840).
 * - openFolder === null: Windows 11 Bloom wallpaper + 3 yellow desktop folders + Windows 11 taskbar.
 * - openFolder !== null: FULLSCREEN MAXIMIZED Windows 11 Explorer window covering 100% of the
 *   desktop area above the taskbar (so the desktop background/icons are NOT visible behind it!).
 */
export function drawWindowsIntroDesktop(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  openFolder: number | null,
  showFocusHint: boolean,
  portfolio: PortfolioData = PORTFOLIO,
) {
  const taskbarH = 62;
  const workH = H - taskbarH;

  if (openFolder === null) {
    // 1. Authentic Windows 11 Dark Bloom Abstract Wallpaper
    const bg = ctx.createLinearGradient(0, 0, W, workH);
    bg.addColorStop(0, '#071024');
    bg.addColorStop(0.5, '#0c214a');
    bg.addColorStop(1, '#07142b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, workH);

    // Iconic layered translucent blue/cyan Windows 11 Bloom petals in the center
    const petals: Array<[number, number, number, number, number, string, string]> = [
      [W * 0.56, workH * 0.54, 310, 175, -0.35, 'rgba(37, 99, 235, 0.55)', 'rgba(14, 165, 233, 0.08)'],
      [W * 0.52, workH * 0.48, 260, 150, 0.25, 'rgba(56, 189, 248, 0.62)', 'rgba(37, 99, 235, 0.05)'],
      [W * 0.6, workH * 0.44, 210, 120, -0.62, 'rgba(99, 102, 241, 0.58)', 'rgba(56, 189, 248, 0.05)'],
      [W * 0.49, workH * 0.56, 190, 115, 0.52, 'rgba(125, 211, 252, 0.5)', 'rgba(30, 64, 175, 0.04)'],
    ];
    petals.forEach(([cx, cy, rx, ry, rot, c0, c1]) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      const pg = ctx.createRadialGradient(-rx * 0.2, -ry * 0.15, 10, 0, 0, rx);
      pg.addColorStop(0, c0);
      pg.addColorStop(1, c1);
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Crisp subtle Windows desktop widgets / greeting card in top-right when focused
    if (showFocusHint) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, W - 504, 34, 468, 128, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('WINDOWS 11  ·  SANDIP-PC', W - 476, 72);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('Click any yellow folder to open', W - 476, 110);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '19px sans-serif';
      ctx.fillText('01_Profile · 02_What_I_Build · 03_Highlights', W - 476, 142);
    }

    // 2. Classic Golden-Yellow Windows 11 Desktop Folders on Left Column
    const folders = [
      { label: '01_Profile', x: 52, y: 54 },
      { label: '02_What_I_Build', x: 52, y: 234 },
      { label: '03_Highlights', x: 52, y: 414 },
    ];

    folders.forEach((f) => {
      // Back folder tab (warm amber)
      ctx.fillStyle = '#d98a16';
      drawRoundedRect(ctx, f.x + 18, f.y, 48, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#e69e24';
      drawRoundedRect(ctx, f.x + 14, f.y + 10, 114, 78, 10);
      ctx.fill();
      // White paper sheet peeking inside Windows 11 folder
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(f.x + 24, f.y + 16, 94, 10);
      // Front glossy golden Windows 11 folder flap
      const fg = ctx.createLinearGradient(f.x, f.y + 22, f.x, f.y + 92);
      fg.addColorStop(0, '#ffd15c');
      fg.addColorStop(1, '#f5a623');
      ctx.fillStyle = fg;
      drawRoundedRect(ctx, f.x + 14, f.y + 22, 114, 70, 10);
      ctx.fill();

      // Readable shadowed desktop label
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.font = 'bold 21px sans-serif';
      ctx.fillText(f.label, f.x + 72, f.y + 122);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(f.label, f.x + 71, f.y + 120);
      ctx.textAlign = 'left';
    });
  } else {
    // 3. MAXIMIZED FULLSCREEN WINDOWS 11 APP WINDOW (Covers 100% of desktop above taskbar!)
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, W, workH);

    // Subtle Windows 11 Mica ambient sheen
    const mica = ctx.createLinearGradient(0, 0, W, workH);
    mica.addColorStop(0, '#141d31');
    mica.addColorStop(1, '#0c1220');
    ctx.fillStyle = mica;
    ctx.fillRect(0, 0, W, workH);

    // Authentic Windows 11 Title Bar
    ctx.fillStyle = '#1b2538';
    ctx.fillRect(0, 0, W, 62);
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fillRect(0, 62, W, 1.5);

    // Mini Yellow Folder Icon in Title Bar
    ctx.fillStyle = '#fbbf24';
    drawRoundedRect(ctx, 24, 17, 30, 24, 4);
    ctx.fill();

    const winTitles = [
      'This PC  ›  Desktop  ›  01_Profile',
      'This PC  ›  Desktop  ›  02_What_I_Build',
      'This PC  ›  Desktop  ›  03_Highlights',
    ];
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(winTitles[openFolder % 3], 68, 38);

    // Windows 11 Top-Right Window Controls (Minimize, Maximize, Red Close X)
    // Minimize
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(W - 170, 31, 18, 2.5);
    // Restore / Maximize
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(W - 114, 22, 16, 16);
    // Red Close Button
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(W - 68, 0, 68, 62);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W - 43, 22);
    ctx.lineTo(W - 25, 40);
    ctx.moveTo(W - 25, 22);
    ctx.lineTo(W - 43, 40);
    ctx.stroke();

    // Address / Breadcrumb Bar inside Windows Explorer
    ctx.fillStyle = '#151e30';
    ctx.fillRect(0, 64, W, 52);
    ctx.fillStyle = '#0d1424';
    drawRoundedRect(ctx, 26, 74, W - 52, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(
      `C:\\Users\\Sandip\\Desktop\\${['01_Profile', '02_What_I_Build', '03_Highlights'][openFolder % 3]}`,
      44,
      97,
    );

    const mode = openFolder % 3;

    if (mode === 0) {
      // 01_Profile — Clean Fullscreen Profile (NO duplicate photo; photo now hangs in the wall frame!)
      // Left Hero Column
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      drawRoundedRect(ctx, 56, 152, 370, 46, 23);
      ctx.fill();
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(84, 175, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 21px monospace';
      ctx.fillText('OPEN TO OPPORTUNITIES', 106, 182);

      // Sleek Developer Emblem Badge (top-right inside window)
      ctx.fillStyle = '#18253f';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, W - 310, 152, 254, 240, 26);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.textAlign = 'center';
      ctx.font = 'bold 88px monospace';
      ctx.fillText('SB', W - 183, 272);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 21px monospace';
      ctx.fillText(portfolio.profile.location.toUpperCase().slice(0, 22), W - 183, 330);
      ctx.fillStyle = '#2dd4bf';
      ctx.font = 'bold 19px monospace';
      const topEdu = portfolio.timeline.find((t) => t.kind === 'Education');
      ctx.fillText(
        (topEdu?.subtitle || topEdu?.organization || 'BCA · TU').toUpperCase().slice(0, 22),
        W - 183,
        364,
      );
      ctx.textAlign = 'left';

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 74px sans-serif';
      ctx.fillText(portfolio.profile.name, 56, 286);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(portfolio.profile.title, 56, 338);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '29px sans-serif';
      wrapLines(ctx, portfolio.profile.shortIntro, 760)
        .slice(0, 3)
        .forEach((ln, i) => ctx.fillText(ln, 56, 404 + i * 44));

      // Bottom 3 Info Tiles across full width
      const curWork =
        portfolio.timeline.find((t) => (t.kind === 'Work' || t.kind === 'Internship') && t.current) ||
        portfolio.timeline.find((t) => t.kind === 'Work' || t.kind === 'Internship');
      const infoCards = [
        ['CURRENT COMPANY', curWork?.organization || 'BlackBoard Nepal Pvt. Ltd.', '#38bdf8'],
        ['CORE SPECIALTY', 'Flutter Mobile & REST APIs', '#2dd4bf'],
        ['PROJECTS SHIPPED', `${portfolio.projects.length} Portfolio Projects`, '#f5a623'],
      ];
      infoCards.forEach(([k, v, col], idx) => {
        const bx = 56 + idx * 372;
        ctx.fillStyle = '#162137';
        drawRoundedRect(ctx, bx, 566, 348, 134, 18);
        ctx.fill();
        ctx.fillStyle = col;
        ctx.fillRect(bx, 566, 348, 7);
        ctx.font = 'bold 20px monospace';
        ctx.fillText(k, bx + 24, 614);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText(v, bx + 24, 662);
      });
    } else if (mode === 1) {
      // 02_What_I_Build — Fullscreen 2x2 Windows Cards
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 52px sans-serif';
      ctx.fillText('What I Love Building', 56, 192);

      const items = [
        ['Flutter Mobile Apps', 'Smooth cross-platform UIs with offline reliability and clean architecture.', '#38bdf8'],
        ['Scalable REST APIs', 'Dependable Django & Laravel backends with secure JWT & AES encryption.', '#2dd4bf'],
        ['eCommerce & CRM Systems', 'Full order, inventory, lead tracking, user & admin commerce platforms.', '#f5a623'],
        ['Public Safety Tech', 'Real-time GPS SOS alerts, offline maps & disaster preparedness tools.', '#a78bfa'],
      ];
      items.forEach(([title, desc, col], idx) => {
        const colIdx = idx % 2;
        const rowIdx = Math.floor(idx / 2);
        const bx = 56 + colIdx * 556;
        const by = 228 + rowIdx * 246;
        ctx.fillStyle = '#162137';
        drawRoundedRect(ctx, bx, by, 530, 218, 20);
        ctx.fill();
        ctx.fillStyle = col;
        ctx.fillRect(bx + 24, by + 30, 10, 40);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 34px sans-serif';
        ctx.fillText(title, bx + 50, by + 62);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '25px sans-serif';
        wrapLines(ctx, desc, 476).forEach((ln, li) => ctx.fillText(ln, bx + 24, by + 116 + li * 36));
      });
    } else {
      // 03_Highlights — Fullscreen High-Contrast Highlight Rows
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 52px sans-serif';
      ctx.fillText('Quick Highlights', 56, 192);

      const stats = [
        ['CURRENT ROLE', 'Android & REST API Developer · BlackBoard Nepal Pvt. Ltd.', '#38bdf8'],
        ['EDUCATION', 'BCA Graduate · Kathmandu BernHardt College (Tribhuvan University)', '#2dd4bf'],
        ['SHIPPED APPS', '5+ Mobile, eCommerce, CRM, Learning & Web Platforms', '#f5a623'],
        ['BEYOND CODE', 'Taekwondo Black Belt · Dota 2 Archon (80% WR Spectre) · Trekking · CR7', '#a78bfa'],
      ];
      stats.forEach(([label, val, col], idx) => {
        const y = 228 + idx * 124;
        ctx.fillStyle = '#162137';
        drawRoundedRect(ctx, 56, y, 1088, 104, 16);
        ctx.fill();
        ctx.fillStyle = col;
        ctx.fillRect(56, y, 12, 104);
        ctx.font = 'bold 21px monospace';
        ctx.fillText(label, 88, y + 38);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 29px sans-serif';
        ctx.fillText(val, 88, y + 80);
      });
    }
  }

  // 4. Authentic Windows 11 Frosted Dark Taskbar (always pinned along bottom!)
  ctx.fillStyle = 'rgba(13, 19, 34, 0.96)';
  ctx.fillRect(0, workH, W, taskbarH);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(0, workH, W, 1.5);

  // Centered Windows 11 Start Button (4 glowing blue squares) + Pinned Icons
  const centerX = W / 2;
  const iconY = workH + 13;
  // Windows 11 Start Logo
  const sx = centerX - 150;
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(sx, iconY + 2, 15, 15);
  ctx.fillRect(sx + 18, iconY + 2, 15, 15);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(sx, iconY + 20, 15, 15);
  ctx.fillRect(sx + 18, iconY + 20, 15, 15);

  // Search Pill
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  drawRoundedRect(ctx, centerX - 96, iconY + 2, 114, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Search', centerX - 66, iconY + 25);

  // Pinned Taskbar Icons (File Explorer, VS Code, Terminal, Flutter)
  const pinned = [
    { x: centerX + 36, col: '#fbbf24', txt: 'FE', active: openFolder !== null },
    { x: centerX + 86, col: '#38bdf8', txt: '</>', active: false },
    { x: centerX + 136, col: '#1e293b', txt: '>_', active: false },
  ];
  pinned.forEach((p) => {
    ctx.fillStyle = p.col;
    drawRoundedRect(ctx, p.x, iconY + 1, 36, 36, 8);
    ctx.fill();
    ctx.fillStyle = p.col === '#fbbf24' ? '#1e293b' : '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(p.txt, p.x + 18, iconY + 24);
    if (p.active) {
      ctx.fillStyle = '#38bdf8';
      drawRoundedRect(ctx, p.x + 8, workH + taskbarH - 6, 20, 4, 2);
      ctx.fill();
    }
  });
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 17px monospace';
  ctx.fillText('Wi-Fi  Vol  2:33 PM', W - 26, workH + 38);
  ctx.textAlign = 'left';
}

/**
 * Custom Vector-Drawn Brand Logo Texture for 3D Floating Skill Medallions
 */
export function createSkillLogoTexture(brand: SkillLogoId): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 320;
  const ctx = c.getContext('2d');
  if (ctx) {
    const meta = SKILL_LOGO_META[brand];

    ctx.fillStyle = '#0c1424';
    ctx.fillRect(0, 0, 320, 320);

    ctx.strokeStyle = meta.color;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(160, 160, 142, 0, Math.PI * 2);
    ctx.stroke();

    const g = ctx.createRadialGradient(160, 130, 10, 160, 150, 130);
    g.addColorStop(0, `${meta.color}44`);
    g.addColorStop(1, 'rgba(12, 20, 36, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 320, 320);

    if (brand === 'flutter') {
      ctx.fillStyle = '#54c5f8';
      ctx.beginPath();
      ctx.moveTo(166, 48);
      ctx.lineTo(224, 48);
      ctx.lineTo(120, 152);
      ctx.lineTo(92, 124);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#29b6f6';
      ctx.beginPath();
      ctx.moveTo(166, 128);
      ctx.lineTo(224, 128);
      ctx.lineTo(148, 204);
      ctx.lineTo(120, 176);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#01579b';
      ctx.beginPath();
      ctx.moveTo(148, 176);
      ctx.lineTo(176, 148);
      ctx.lineTo(224, 196);
      ctx.lineTo(168, 196);
      ctx.closePath();
      ctx.fill();
    } else if (brand === 'dart') {
      ctx.fillStyle = '#2dd4bf';
      ctx.beginPath();
      ctx.moveTo(100, 96);
      ctx.lineTo(192, 62);
      ctx.lineTo(226, 96);
      ctx.lineTo(144, 178);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.moveTo(100, 96);
      ctx.lineTo(144, 178);
      ctx.lineTo(208, 206);
      ctx.lineTo(128, 206);
      ctx.lineTo(94, 152);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(144, 178);
      ctx.lineTo(226, 96);
      ctx.lineTo(226, 176);
      ctx.lineTo(208, 206);
      ctx.closePath();
      ctx.fill();
    } else if (brand === 'java') {
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(148, 108);
      ctx.quadraticCurveTo(132, 86, 154, 62);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(178, 106);
      ctx.quadraticCurveTo(196, 84, 174, 58);
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      drawRoundedRect(ctx, 102, 120, 104, 72, 18);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(208, 154, 22, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.fillStyle = '#f97316';
      drawRoundedRect(ctx, 88, 200, 144, 16, 8);
      ctx.fill();
    } else if (brand === 'django') {
      ctx.fillStyle = '#059669';
      drawRoundedRect(ctx, 78, 60, 164, 144, 28);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 104px sans-serif';
      ctx.fillText('dj', 160, 166);
      ctx.textAlign = 'left';
    } else if (brand === 'laravel') {
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 12;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(106, 82);
      ctx.lineTo(148, 62);
      ctx.lineTo(190, 82);
      ctx.lineTo(190, 144);
      ctx.lineTo(226, 128);
      ctx.lineTo(226, 174);
      ctx.lineTo(160, 206);
      ctx.lineTo(106, 176);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(106, 82);
      ctx.lineTo(148, 102);
      ctx.lineTo(148, 184);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(106, 194);
      ctx.lineTo(132, 62);
      ctx.lineTo(170, 128);
      ctx.lineTo(202, 92);
      ctx.lineTo(222, 194);
      ctx.lineTo(164, 218);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(106, 194);
      ctx.lineTo(188, 114);
      ctx.lineTo(222, 194);
      ctx.lineTo(164, 218);
      ctx.closePath();
      ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(meta.name, 160, 274);
    ctx.textAlign = 'left';
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

/**
 * Ultra-Crisp Cyber-Glass 3D Skill Matrix Board (1400×900)
 * Structured 2-column glowing skill cards + proficiency bars + high-contrast text!
 */
export function createSkillMatrixTexture(
  groupIndex: number,
  selectedLogo: SkillLogoId | null,
  _isLight: boolean,
  skillGroups = PORTFOLIO.skillGroups,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1400;
  c.height = 900;
  const ctx = c.getContext('2d');
  const groups = skillGroups.length > 0 ? skillGroups : PORTFOLIO.skillGroups;
  if (ctx) {
    const safeIdx = ((groupIndex % groups.length) + groups.length) % groups.length;
    const group = groups[safeIdx];
    const accents = ['#2dd4bf', '#38bdf8', '#f5a623', '#a78bfa', '#fb7185', '#34d399'];
    const accent = accents[safeIdx % accents.length];

    // Deep sleek cyber-navy panel for maximum text readability in BOTH Day & Night modes
    const bg = ctx.createLinearGradient(0, 0, 1400, 900);
    bg.addColorStop(0, '#091121');
    bg.addColorStop(1, '#0e1930');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1400, 900);

    // Subtle futuristic tech grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    ctx.lineWidth = 1.5;
    for (let gx = 0; gx < 1400; gx += 70) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, 900);
      ctx.stroke();
    }
    for (let gy = 0; gy < 900; gy += 70) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(1400, gy);
      ctx.stroke();
    }

    // Glowing top accent bar
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 1400, 16);

    // Crisp Dynamic Category Tabs (adapts automatically when categories are added/renamed!)
    const tabCount = Math.min(groups.length, 6);
    const totalW = 1292;
    const tabGap = 16;
    const tabW = Math.floor((totalW - tabGap * (tabCount - 1)) / tabCount);
    const tabFontPx = tabCount > 4 ? 20 : 25;
    const maxChars = tabCount > 4 ? 12 : 15;
    groups.slice(0, tabCount).forEach((g, idx) => {
      const tx = 54 + idx * (tabW + tabGap);
      const isCur = idx === safeIdx;
      const lbl = `0${idx + 1} ${g.name.toUpperCase().slice(0, maxChars)}`;
      ctx.fillStyle = isCur ? accent : '#15233d';
      drawRoundedRect(ctx, tx, 44, tabW, 60, 14);
      ctx.fill();
      if (!isCur) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.fillStyle = isCur ? '#050b16' : '#cbd5e1';
      ctx.textAlign = 'center';
      ctx.font = `bold ${tabFontPx}px monospace`;
      ctx.fillText(lbl, tx + tabW / 2, 83);
    });
    ctx.textAlign = 'left';

    // Category Title & Subtitle (extra big & sharp)
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText(group.name, 56, 184);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '32px sans-serif';
    ctx.fillText(group.description, 56, 234);

    // 2-Column Glowing Skill Cards with Segmented Proficiency Bars!
    const selectedName = selectedLogo ? SKILL_LOGO_META[selectedLogo].name.toLowerCase() : null;
    const levels: Record<string, number> = {
      Dart: 95,
      Java: 90,
      Python: 85,
      PHP: 82,
      JavaScript: 84,
      'C / C++': 78,
      Flutter: 96,
      'REST API': 94,
      Django: 88,
      Laravel: 85,
      Firebase: 90,
      MySQL: 86,
      WordPress: 80,
      Git: 92,
      GitHub: 92,
      Postman: 90,
      'VS Code': 95,
      'Android Studio': 92,
      Figma: 82,
    };

    const skills = group.skills.slice(0, 8);
    const cols = 2;
    const cardW = 630;
    const cardH = skills.length > 6 ? 88 : 102;
    const gapY = skills.length > 6 ? 16 : 20;

    skills.forEach((skill, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const bx = 56 + col * (cardW + 28);
      const by = 274 + row * (cardH + gapY);
      const isHi = Boolean(selectedName && skill.toLowerCase().includes(selectedName));
      const pct = levels[skill] ?? 90;

      ctx.fillStyle = isHi ? 'rgba(56, 189, 248, 0.22)' : '#122038';
      ctx.strokeStyle = isHi ? '#ffffff' : `${accent}99`;
      ctx.lineWidth = isHi ? 4 : 2.2;
      drawRoundedRect(ctx, bx, by, cardW, cardH, 16);
      ctx.fill();
      ctx.stroke();

      // Glowing accent indicator pill on left of card
      ctx.fillStyle = isHi ? '#ffffff' : accent;
      drawRoundedRect(ctx, bx + 18, by + 20, 10, cardH - 40, 5);
      ctx.fill();

      // Skill Name (super bold & legible!)
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(skill, bx + 44, by + 44);

      // Percentage badge on right
      ctx.textAlign = 'right';
      ctx.fillStyle = isHi ? '#ffffff' : accent;
      ctx.font = 'bold 26px monospace';
      ctx.fillText(`${pct}%`, bx + cardW - 24, by + 43);
      ctx.textAlign = 'left';

      // Sleek Glowing Progress Bar
      const barX = bx + 44;
      const barY = by + cardH - 28;
      const barW = cardW - 68;
      ctx.fillStyle = '#1f3152';
      drawRoundedRect(ctx, barX, barY, barW, 12, 6);
      ctx.fill();
      ctx.fillStyle = isHi ? '#ffffff' : accent;
      drawRoundedRect(ctx, barX, barY, Math.round((barW * pct) / 100), 12, 6);
      ctx.fill();
    });

    // Bottom Spotlight Callout Panel (crisp, bright & roomy)
    ctx.fillStyle = '#111d34';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 56, 704, 1288, 152, 20);
    ctx.fill();
    ctx.stroke();

    if (selectedLogo) {
      const meta = SKILL_LOGO_META[selectedLogo];
      ctx.fillStyle = meta.color;
      ctx.font = 'bold 30px monospace';
      ctx.fillText(`★ ${meta.name.toUpperCase()} — SKILL SPOTLIGHT`, 88, 756);
      ctx.fillStyle = '#ffffff';
      ctx.font = '32px sans-serif';
      wrapLines(ctx, meta.summary, 1210)
        .slice(0, 2)
        .forEach((ln, i) => ctx.fillText(ln, 88, 804 + i * 38));
    } else {
      ctx.fillStyle = accent;
      ctx.font = 'bold 28px monospace';
      ctx.fillText('CLICK ANY FLOATING 3D SKILL LOGO ABOVE OR CATEGORY BUTTON BELOW', 88, 756);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '31px sans-serif';
      ctx.fillText(
        'Explore Languages, Frameworks & Backend, Developer Tools, and Professional Skills.',
        88,
        808,
      );
    }
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

export function createCodeScreenTexture(
  tabIndex: number,
  skillGroups = PORTFOLIO.skillGroups,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 480;
  const ctx = c.getContext('2d');
  const groups = skillGroups.length > 0 ? skillGroups : PORTFOLIO.skillGroups;
  if (ctx) {
    const safeIdx = ((tabIndex % groups.length) + groups.length) % groups.length;
    const group = groups[safeIdx];
    const colors = ['#2dd4bf', '#38bdf8', '#f5a623', '#a78bfa', '#fb7185', '#34d399'];
    const accent = colors[safeIdx % colors.length];

    ctx.fillStyle = '#0b1220';
    ctx.fillRect(0, 0, 768, 480);

    ctx.fillStyle = '#141e33';
    ctx.fillRect(0, 0, 768, 44);
    ['#f87171', '#fbbf24', '#34d399'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(24 + i * 20, 22, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = accent;
    ctx.font = 'bold 24px monospace';
    ctx.fillText(`// ${group.name.toUpperCase()}`, 36, 98);

    let sx = 36;
    let sy = 140;
    ctx.font = 'bold 26px monospace';
    group.skills.slice(0, 8).forEach((skill) => {
      const w = ctx.measureText(skill).width + 44;
      if (sx + w > 732) {
        sx = 36;
        sy += 68;
      }
      ctx.fillStyle = '#17253d';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, sx, sy, w, 52, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(skill, sx + 22, sy + 35);
      sx += w + 14;
    });

    ctx.fillStyle = '#070c16';
    ctx.fillRect(0, 408, 768, 72);
    ctx.fillStyle = accent;
    ctx.font = 'bold 21px monospace';
    ctx.fillText('$ flutter run · REST API 200 OK', 36, 452);
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

/** 3D Desk Smartphone Screen — Editorial ILAB + Resn SampadyaX Console UI matching #/play-console! */
export function createMobileAppTexture(
  profile: PlayConsoleProfile = DEFAULT_PLAY_CONSOLE_PROFILE,
  apps: PlayConsoleApp[] = [],
): THREE.CanvasTexture {
  const s = isMobilePhone() ? 0.65 : 1;
  const c = document.createElement('canvas');
  c.width = Math.round(480 * s);
  c.height = Math.round(840 * s);
  const tex = configureAsyncTexture(c, 8);

  let logoImg: HTMLImageElement | null = null;
  const appLogoImgs: Record<string, HTMLImageElement> = {};

  const renderPhone = () => {
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(s, 0, 0, s, 0, 0);

    // 1. DEEP EDITORIAL OBSIDIAN CANVAS (matching PlayConsolePage)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 840);
    bgGrad.addColorStop(0, '#05070b');
    bgGrad.addColorStop(0.5, '#080b12');
    bgGrad.addColorStop(1, '#04060a');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 480, 840);

    // Subtle Resn/ILAB crimson + teal refraction aura behind the hero particle sphere
    const heroCx = 240;
    const heroCy = 205;
    const aura = ctx.createRadialGradient(heroCx - 24, heroCy - 18, 12, heroCx, heroCy, 185);
    aura.addColorStop(0, 'rgba(225, 29, 72, 0.28)');
    aura.addColorStop(0.52, 'rgba(45, 212, 191, 0.11)');
    aura.addColorStop(1, 'rgba(5, 7, 11, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 480, 420);

    // 2. LIVE-DRAWN 3D FIBONACCI PARTICLE SPHERE + CRYSTAL WIREFRAME FACETS (ILAB + RESN SIGNATURE)
    const spherePts: Array<{ x: number; y: number; z: number; hue: number }> = [];
    const totalPts = 96;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const sphereR = 118;
    for (let i = 0; i < totalPts; i++) {
      const py = 1 - (i / (totalPts - 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - py * py));
      const theta = golden * i + 0.5;
      const px = Math.cos(theta) * rAtY;
      const pz = Math.sin(theta) * rAtY;
      const scale = 380 / (380 + pz * sphereR + 50);
      spherePts.push({
        x: heroCx + px * sphereR * scale,
        y: heroCy + py * sphereR * scale,
        z: pz,
        hue: i % 8 === 0 ? 1 : i % 11 === 0 ? 2 : 0,
      });
    }

    // Faceted crystal wireframe lines on front hemisphere
    ctx.lineWidth = 0.8;
    for (let i = 0; i < totalPts; i += 2) {
      const a = spherePts[i];
      if (a.z > 0.28) continue;
      for (let j = i + 2; j < Math.min(totalPts, i + 18); j += 2) {
        const b = spherePts[j];
        if (b.z > 0.28) continue;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 46) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - dist / 46) * 0.14})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Luminous sphere particles + subtle scattered lower stardust
    for (const pt of spherePts) {
      const alpha = 0.22 + (1 - (pt.z + 1) * 0.5) * 0.72;
      ctx.fillStyle =
        pt.hue === 1
          ? `rgba(244, 63, 94, ${Math.min(1, alpha * 1.15)})`
          : pt.hue === 2
            ? `rgba(45, 212, 191, ${Math.min(1, alpha)})`
            : `rgba(248, 250, 252, ${alpha * 0.85})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.hue === 0 ? 1.5 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sparse drifting stardust across the lower editorial canvas
    for (let k = 0; k < 28; k++) {
      const sx = ((k * 173 + 37) % 440) + 20;
      const sy = 380 + ((k * 97 + 19) % 420);
      ctx.fillStyle =
        k % 5 === 0
          ? 'rgba(244, 63, 94, 0.36)'
          : k % 7 === 0
            ? 'rgba(45, 212, 191, 0.32)'
            : 'rgba(255, 255, 255, 0.18)';
      ctx.beginPath();
      ctx.arc(sx, sy, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. WHISPER-QUIET STATUS BAR & DYNAMIC ISLAND
    ctx.fillStyle = '#000000';
    drawRoundedRect(ctx, 174, 15, 132, 24, 12);
    ctx.fill();
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.font = '600 15px monospace';
    ctx.fillText('9:41', 28, 33);
    ctx.textAlign = 'right';
    ctx.fillText('5G · 100%', 452, 33);
    ctx.textAlign = 'left';

    // Top minimal perimeter bar hairline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 56);
    ctx.lineTo(480, 56);
    ctx.stroke();

    // 4. EDITORIAL HERO CENTERPIECE (MATCHING CONSOLE HERO)
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.font = '600 12px monospace';
    ctx.fillText('GOOGLE PLAY STUDIO  ·  NEPAL', 240, 88);

    // Centered minimalist studio logo squircle with soft glass ring
    ctx.save();
    drawRoundedRect(ctx, 206, 110, 68, 68, 18);
    ctx.fillStyle = '#d81134';
    ctx.fill();
    ctx.clip();
    if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
      ctx.drawImage(logoImg, 206, 110, 68, 68);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText((profile.developerName || 'SX').slice(0, 2).toUpperCase(), 240, 154);
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, 206, 110, 68, 68, 18);
    ctx.stroke();

    // Monumental light-weight editorial Studio Title
    ctx.fillStyle = '#ffffff';
    ctx.font = '300 48px "Space Grotesk", sans-serif';
    ctx.fillText((profile.developerName || 'SampadyaX').slice(0, 14), 240, 232);

    ctx.fillStyle = 'rgba(203, 213, 225, 0.78)';
    ctx.font = '600 12px monospace';
    ctx.fillText('PROBLEM-SOLVING APPS · FREE · ALL AGES', 240, 260);
    ctx.textAlign = 'left';

    // 5. RESN-STYLE HAIRLINE 3-COLUMN PHASE TELEMETRY STRIP (ZERO CHUNKY BOXES)
    const liveApps = apps.filter((a) => a.phase === 'live');
    const testApps = apps.filter((a) => a.phase === 'testing');
    const prodApps = apps.filter((a) => a.phase === 'production');

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(28, 288);
    ctx.lineTo(452, 288);
    ctx.moveTo(28, 354);
    ctx.lineTo(452, 354);
    ctx.stroke();

    const cols = [
      { label: 'PUBLISHED', count: liveApps.length, dot: '#34d399', cx: 99 },
      { label: 'TESTING', count: testApps.length, dot: '#38bdf8', cx: 240 },
      { label: 'PRODUCTION', count: prodApps.length, dot: '#fbbf24', cx: 381 },
    ];
    cols.forEach((col, i) => {
      if (i > 0) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.beginPath();
        ctx.moveTo(28 + i * 141, 298);
        ctx.lineTo(28 + i * 141, 344);
        ctx.stroke();
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '300 26px "Space Grotesk", sans-serif';
      ctx.fillText(String(col.count), col.cx, 322);

      // Colored status dot + micro uppercase label
      ctx.fillStyle = col.dot;
      ctx.beginPath();
      ctx.arc(col.cx - 42, 340, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
      ctx.font = '600 11px monospace';
      ctx.fillText(col.label, col.cx + 5, 344);
    });
    ctx.textAlign = 'left';

    // 6. EDITORIAL HAIRLINE APPS SHOWCASE (`01 / SELECTED WORK`)
    ctx.fillStyle = '#f43f5e';
    ctx.font = '700 11px monospace';
    ctx.fillText('01 / SELECTED APPS', 28, 390);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
    ctx.fillText(`${apps.length} STUDIO ${apps.length === 1 ? 'APP' : 'APPS'}`, 452, 390);
    ctx.textAlign = 'left';

    const showcaseList = apps.slice(0, 3);
    if (showcaseList.length === 0) {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
      ctx.font = '300 26px sans-serif';
      ctx.fillText('New apps launching soon.', 240, 520);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
      ctx.font = '15px sans-serif';
      ctx.fillText('Tap below to enter SampadyaX Studio', 240, 552);
      ctx.textAlign = 'left';
    } else {
      showcaseList.forEach((app, idx) => {
        const y = 410 + idx * 94;

        // Subtle hairline divider between editorial app rows
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(28, y);
        ctx.lineTo(452, y);
        ctx.stroke();

        // Crisp squircle app logo
        const appLogo = appLogoImgs[app.id];
        ctx.save();
        drawRoundedRect(ctx, 28, y + 19, 54, 54, 14);
        ctx.fillStyle = app.accentColor || '#e11d48';
        ctx.fill();
        ctx.clip();
        if (appLogo && appLogo.complete && appLogo.naturalWidth > 0) {
          ctx.drawImage(appLogo, 28, y + 19, 54, 54);
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.font = 'bold 20px sans-serif';
          ctx.fillText(app.title.slice(0, 2).toUpperCase(), 55, y + 53);
          ctx.textAlign = 'left';
        }
        ctx.restore();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 1;
        drawRoundedRect(ctx, 28, y + 19, 54, 54, 14);
        ctx.stroke();

        // App title + crisp meta line
        ctx.fillStyle = '#ffffff';
        ctx.font = '500 22px "Space Grotesk", sans-serif';
        ctx.fillText(app.title.slice(0, 17), 96, y + 42);

        const devLabel = (app.developedBy || 'Sandip Bhandari').split(/\s+/)[0];
        ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
        ctx.font = '500 13px monospace';
        ctx.fillText(`${(app.category || 'App').slice(0, 11)} · ${devLabel}`, 96, y + 66);

        // Minimal editorial status dot + label (no bulky solid rectangle!)
        const dotCol =
          app.phase === 'live' ? '#34d399' : app.phase === 'production' ? '#fbbf24' : '#38bdf8';
        const phaseTxt =
          app.phase === 'live' ? 'PUBLISHED' : app.phase === 'production' ? 'PRODUCTION' : 'TESTING';

        ctx.textAlign = 'right';
        ctx.fillStyle = dotCol;
        ctx.font = '700 11px monospace';
        ctx.fillText(`● ${phaseTxt}`, 452, y + 42);

        ctx.fillStyle = 'rgba(226, 232, 240, 0.6)';
        ctx.font = '600 12px monospace';
        ctx.fillText('LIVE DEMO ↗', 452, y + 66);
        ctx.textAlign = 'left';
      });

      // Bottom closing hairline
      const endY = 410 + showcaseList.length * 94;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.beginPath();
      ctx.moveTo(28, endY);
      ctx.lineTo(452, endY);
      ctx.stroke();
    }

    // 7. HIGH-CONTRAST INVERTED EDITORIAL PILL CTA (MATCHING CONSOLE HERO BUTTON)
    // Soft ambient crimson under-glow
    const btnGlow = ctx.createRadialGradient(240, 756, 16, 240, 756, 150);
    btnGlow.addColorStop(0, 'rgba(244, 63, 94, 0.32)');
    btnGlow.addColorStop(1, 'rgba(5, 7, 11, 0)');
    ctx.fillStyle = btnGlow;
    ctx.fillRect(40, 690, 400, 120);

    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 44, 718, 392, 66, 33);
    ctx.fill();

    ctx.fillStyle = '#06070a';
    ctx.textAlign = 'center';
    ctx.font = '700 18px monospace';
    ctx.fillText('OPEN SAMPADYAX CONSOLE  ↗', 240, 757);

    // Home indicator bar
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    drawRoundedRect(ctx, 178, 814, 124, 5, 3);
    ctx.fill();
    ctx.textAlign = 'left';

    tex.needsUpdate = true;
  };

  renderPhone();

  if (profile.logoUrl) {
    logoImg = new Image();
    logoImg.crossOrigin = 'anonymous';
    logoImg.onload = renderPhone;
    logoImg.src = profile.logoUrl;
  }
  apps.slice(0, 3).forEach((app) => {
    if (app.logoUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = renderPhone;
      img.src = app.logoUrl;
      appLogoImgs[app.id] = img;
    }
  });

  return tex;
}

/** Wall-Mounted 3D Biometric Admin Vault Keypad Screen Texture */
export function createAdminVaultScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 420;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#080e1a';
    ctx.fillRect(0, 0, 320, 420);

    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 300, 400);

    // Shield Lock Ring
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.45)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(160, 118, 56, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#2dd4bf';
    drawRoundedRect(ctx, 134, 110, 52, 42, 10);
    ctx.fill();
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(160, 106, 17, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#080e1a';
    ctx.beginPath();
    ctx.arc(160, 131, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#5eead4';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('ADMIN PORTAL', 160, 214);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 17px monospace';
    ctx.fillText('FIREBASE VAULT', 160, 246);

    // Mini glowing numeric keypad dots
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 3; col++) {
        ctx.fillStyle = '#17253e';
        drawRoundedRect(ctx, 64 + col * 68, 274 + r * 38, 52, 28, 7);
        ctx.fill();
        ctx.fillStyle = '#2dd4bf';
        ctx.beginPath();
        ctx.arc(90 + col * 68, 288 + r * 38, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.textAlign = 'left';
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

/** 3D Project Dossier Card Texture */
export function createProjectCardTexture(
  project: ProjectItem,
  index: number,
  total: number,
  isLight: boolean,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 540;
  const ctx = c.getContext('2d');
  if (ctx) {
    const accent = isLight ? project.accentLight : project.accentDark;

    ctx.fillStyle = isLight ? '#fffdf8' : '#0f172a';
    ctx.fillRect(0, 0, 768, 540);

    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 768, 18);

    ctx.fillStyle = accent;
    ctx.font = 'bold 20px monospace';
    ctx.fillText(
      `PROJECT 0${index + 1} / 0${total}  ·  ${project.category.toUpperCase()}  ·  ${project.period}`,
      40,
      64,
    );

    ctx.fillStyle = isLight ? '#0f172a' : '#f8fafc';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText(project.shortTitle, 40, 134);

    ctx.fillStyle = accent;
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(project.subtitle, 40, 174);

    ctx.fillStyle = isLight ? '#334155' : '#cbd5e1';
    ctx.font = '23px sans-serif';
    wrapLines(ctx, project.summary, 688)
      .slice(0, 3)
      .forEach((ln, i) => ctx.fillText(ln, 40, 224 + i * 34));

    if (project.highlights[0]) {
      ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
      ctx.font = '20px sans-serif';
      wrapLines(ctx, `★ ${project.highlights[0]}`, 688)
        .slice(0, 2)
        .forEach((ln, i) => ctx.fillText(ln, 40, 342 + i * 28));
    }

    let tx = 40;
    ctx.font = 'bold 18px monospace';
    project.technologies.slice(0, 4).forEach((tech) => {
      const tw = ctx.measureText(tech).width + 30;
      if (tx + tw > 728) return;
      ctx.fillStyle = isLight ? '#f1f5f9' : '#1e293b';
      drawRoundedRect(ctx, tx, 412, tw, 40, 10);
      ctx.fill();
      ctx.fillStyle = isLight ? '#0f172a' : '#f8fafc';
      ctx.fillText(tech, tx + 15, 438);
      tx += tw + 12;
    });

    ctx.fillStyle = isLight ? '#64748b' : '#94a3b8';
    ctx.font = 'bold 17px monospace';
    ctx.fillText('CLICK ANOTHER COLORED FOLDER IN THE DRAWER TO SWITCH PROJECT', 40, 502);
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

/**
 * Restored High-DPI 1024x1360 Open 3D Personal Bio Journal Page Texture (About Me 3D Book!)
 */
export function createJournalPageTexture(
  side: 'left' | 'right',
  spread: number,
  portfolio: PortfolioData = PORTFOLIO,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1360;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#fffcf5';
    ctx.fillRect(0, 0, 1024, 1360);

    const spineGrad =
      side === 'left'
        ? ctx.createLinearGradient(940, 0, 1024, 0)
        : ctx.createLinearGradient(0, 0, 84, 0);
    spineGrad.addColorStop(0, side === 'left' ? 'rgba(0,0,0,0)' : 'rgba(60, 42, 24, 0.16)');
    spineGrad.addColorStop(1, side === 'left' ? 'rgba(60, 42, 24, 0.16)' : 'rgba(0,0,0,0)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(side === 'left' ? 940 : 0, 0, 84, 1360);

    ctx.strokeStyle = 'rgba(148, 125, 96, 0.13)';
    ctx.lineWidth = 2;
    for (let y = 210; y < 1200; y += 72) {
      ctx.beginPath();
      ctx.moveTo(72, y);
      ctx.lineTo(952, y);
      ctx.stroke();
    }

    const pageIdx = spread % 2;
    const pageNum = pageIdx * 2 + (side === 'left' ? 1 : 2);

    ctx.fillStyle = '#0369a1';
    ctx.fillRect(72, 138, 880, 4);

    if (pageIdx === 0 && side === 'left') {
      ctx.fillStyle = '#0369a1';
      ctx.font = 'bold 34px monospace';
      ctx.fillText('CHAPTER 01 · WHO I AM', 72, 110);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 64px sans-serif';
      wrapLines(ctx, portfolio.about.headline, 860).forEach((ln, i) =>
        ctx.fillText(ln, 72, 232 + i * 78),
      );

      ctx.fillStyle = '#1e293b';
      ctx.font = '42px sans-serif';
      wrapLines(ctx, portfolio.about.intro, 870).forEach((ln, i) =>
        ctx.fillText(ln, 72, 468 + i * 64),
      );

      ctx.fillStyle = '#e0f2fe';
      drawRoundedRect(ctx, 72, 1020, 620, 78, 18);
      ctx.fill();
      ctx.fillStyle = '#0369a1';
      ctx.font = 'bold 34px monospace';
      ctx.fillText(`📍 ${portfolio.profile.location}`, 102, 1070);
    } else if (pageIdx === 0 && side === 'right') {
      ctx.fillStyle = '#0369a1';
      ctx.font = 'bold 34px monospace';
      ctx.fillText('CHAPTER 02 · WHAT I BUILD', 72, 110);

      portfolio.about.pillars.forEach((p, idx) => {
        const y = 204 + idx * 308;
        ctx.fillStyle = '#f1f6fb';
        drawRoundedRect(ctx, 72, y, 880, 272, 24);
        ctx.fill();
        ctx.fillStyle = '#0369a1';
        ctx.fillRect(72, y, 14, 272);

        ctx.fillStyle = '#0369a1';
        ctx.font = 'bold 36px monospace';
        ctx.fillText(`0${idx + 1} · ${p.label.toUpperCase()}`, 114, y + 66);

        ctx.fillStyle = '#0f172a';
        ctx.font = '40px sans-serif';
        wrapLines(ctx, p.text, 810)
          .slice(0, 3)
          .forEach((ln, li) => ctx.fillText(ln, 114, y + 132 + li * 54));
      });
    } else if (pageIdx === 1 && side === 'left') {
      ctx.fillStyle = '#0369a1';
      ctx.font = 'bold 34px monospace';
      ctx.fillText('CHAPTER 03 · PHILOSOPHY & GOALS', 72, 110);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 52px sans-serif';
      ctx.fillText('Engineering Philosophy', 72, 232);

      ctx.fillStyle = '#1e293b';
      ctx.font = '41px sans-serif';
      wrapLines(ctx, portfolio.about.philosophy, 876).forEach((ln, i) =>
        ctx.fillText(ln, 72, 310 + i * 60),
      );

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 52px sans-serif';
      ctx.fillText('Where I Am Headed', 72, 748);

      ctx.fillStyle = '#1e293b';
      ctx.font = '41px sans-serif';
      wrapLines(ctx, portfolio.about.goals, 876).forEach((ln, i) =>
        ctx.fillText(ln, 72, 826 + i * 60),
      );
    } else {
      ctx.fillStyle = '#0369a1';
      ctx.font = 'bold 34px monospace';
      ctx.fillText('CHAPTER 04 · STRENGTHS & GRIT', 72, 110);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 50px sans-serif';
      ctx.fillText('Core Strengths', 72, 224);

      ctx.font = 'bold 36px sans-serif';
      portfolio.about.strengths.slice(0, 6).forEach((st, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const bx = 72 + col * 448;
        const by = 272 + row * 126;
        ctx.fillStyle = '#f1f6fb';
        drawRoundedRect(ctx, bx, by, 424, 98, 18);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillText(`✓ ${st}`, bx + 26, by + 62);
      });

      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 4;
      drawRoundedRect(ctx, 72, 712, 880, 340, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#92400e';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText('🥋 Taekwondo Black Belt (1st Poom)', 110, 788);

      ctx.fillStyle = '#1e293b';
      ctx.font = '38px sans-serif';
      wrapLines(
        ctx,
        'Certified by Nepal Taekwondo Association — bringing martial-arts focus, leadership, and consistency into every software project.',
        804,
      ).forEach((ln, i) => ctx.fillText(ln, 110, 862 + i * 56));
    }

    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(72, 1216, 880, 3);

    ctx.fillStyle = '#0369a1';
    ctx.font = 'bold 30px monospace';
    if (side === 'left') {
      ctx.fillText(pageIdx === 1 ? '← CLICK LEFT PAGE: PREV' : `PAGE ${pageNum} OF 4`, 72, 1282);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#64748b';
      ctx.fillText(`0${pageNum}`, 952, 1282);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = '#64748b';
      ctx.fillText(`0${pageNum}`, 72, 1282);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#0369a1';
      ctx.fillText(pageIdx === 0 ? 'CLICK RIGHT PAGE: NEXT →' : 'CLICK TO FLIP BACK ↺', 952, 1282);
      ctx.textAlign = 'left';
    }
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

/**
 * High-DPI Left & Right Open-Book Page Textures for EVERY Library Book (Work Exp & Internships + Education!)
 * Used inside the physically opening 3D Hardcover Book animation!
 */
export function createLibraryBookPageTexture(
  itemId: LibraryItemId,
  side: 'left' | 'right',
  portfolio: PortfolioData = PORTFOLIO,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 1024;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Warm cream open book parchment
    ctx.fillStyle = '#fffdf7';
    ctx.fillRect(0, 0, 768, 1024);

    // Inner book spine shading
    const spineGrad =
      side === 'left'
        ? ctx.createLinearGradient(700, 0, 768, 0)
        : ctx.createLinearGradient(0, 0, 68, 0);
    spineGrad.addColorStop(0, side === 'left' ? 'rgba(0,0,0,0)' : 'rgba(40, 28, 16, 0.18)');
    spineGrad.addColorStop(1, side === 'left' ? 'rgba(40, 28, 16, 0.18)' : 'rgba(0,0,0,0)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(side === 'left' ? 700 : 0, 0, 68, 1024);

    const entry = portfolio.timeline.find((t) => t.id === itemId);
    const accent =
      entry?.kind === 'Education'
        ? '#0284c7'
        : entry?.kind === 'Work' || entry?.kind === 'Internship'
          ? '#6d28d9'
          : '#b45309';

    ctx.fillStyle = accent;
    ctx.fillRect(54, 112, 660, 4);

    if (entry) {
      if (side === 'left') {
        ctx.fillStyle = accent;
        ctx.font = 'bold 28px monospace';
        ctx.fillText(`${entry.kind.toUpperCase()} VOLUME`, 54, 86);

        // Period badge
        ctx.fillStyle = `${accent}18`;
        drawRoundedRect(ctx, 54, 152, 420, 56, 14);
        ctx.fill();
        ctx.fillStyle = accent;
        ctx.font = 'bold 26px monospace';
        ctx.fillText(`📅 ${entry.period}`, 78, 189);

        // Big role / degree title
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 58px sans-serif';
        wrapLines(ctx, entry.title, 650).forEach((ln, i) => ctx.fillText(ln, 54, 294 + i * 72));

        // Organization & location
        ctx.fillStyle = accent;
        ctx.font = 'bold 36px sans-serif';
        wrapLines(ctx, entry.organization, 650).forEach((ln, i) =>
          ctx.fillText(ln, 54, 574 + i * 48),
        );

        ctx.fillStyle = '#475569';
        ctx.font = 'bold 28px monospace';
        ctx.fillText(
          entry.location || entry.subtitle || 'Kathmandu, Nepal',
          54,
          712,
        );

        if (entry.current) {
          ctx.fillStyle = '#dcfce7';
          drawRoundedRect(ctx, 54, 780, 320, 54, 14);
          ctx.fill();
          ctx.fillStyle = '#15803d';
          ctx.font = 'bold 26px monospace';
          ctx.fillText('● CURRENT ROLE', 80, 816);
        }

        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 24px monospace';
        ctx.fillText('SANDIP BHANDARI LIBRARY', 54, 956);
      } else {
        ctx.fillStyle = accent;
        ctx.font = 'bold 28px monospace';
        ctx.fillText('KEY HIGHLIGHTS & IMPACT', 54, 86);

        const bullets = entry.highlights?.length
          ? entry.highlights
          : [
              `Completed ${entry.title} at ${entry.organization}.`,
              entry.subtitle ? `Affiliated with ${entry.subtitle}.` : `Period: ${entry.period}.`,
            ];

        bullets.slice(0, 3).forEach((b, i) => {
          const y = 164 + i * 246;
          ctx.fillStyle = '#f3efe6';
          drawRoundedRect(ctx, 54, y, 660, 214, 18);
          ctx.fill();
          ctx.fillStyle = accent;
          ctx.fillRect(54, y, 12, 214);

          ctx.fillStyle = accent;
          ctx.font = 'bold 26px monospace';
          ctx.fillText(`0${i + 1}`, 86, y + 46);

          ctx.fillStyle = '#0f172a';
          ctx.font = '32px sans-serif';
          wrapLines(ctx, b, 592)
            .slice(0, 4)
            .forEach((ln, li) => ctx.fillText(ln, 86, y + 92 + li * 42));
        });

        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 22px monospace';
        ctx.fillText('CLICK ANOTHER BOOK ON THE SHELF OR PUT BACK', 54, 956);
      }
    }
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

export function createBookSpineTexture(
  title: string,
  subtitle: string,
  bgColor: string,
  accentColor = '#ffffff',
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 160, 512);

    ctx.fillStyle = accentColor;
    ctx.fillRect(0, 26, 160, 14);
    ctx.fillRect(0, 472, 160, 14);

    ctx.save();
    ctx.translate(80, 256);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(title, 0, -6);
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(subtitle, 0, 28);
    ctx.restore();
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

export function createShelfSignTexture(label: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 104;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#171d2b';
    ctx.fillRect(0, 0, 640, 104);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 632, 96);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 36px monospace';
    ctx.fillText(label, 320, 66);
    ctx.textAlign = 'left';
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

/** Small, subtle transparent text label painted directly onto the wooden shelf edge (NO background box!) */
export function createShelfLabelTexture(label: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 768, 64);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 26px sans-serif';
    ctx.shadowColor = 'rgba(12, 8, 4, 0.78)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 1.5;
    ctx.fillStyle = '#fef6e4';
    ctx.fillText(label, 384, 34);
    ctx.textAlign = 'left';
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

/** Single-Item 3D Detail Plaque for Non-Book Library Items (BCA Diploma, Trophy, Medal, Scroll) */
export function createLibraryItemCardTexture(
  itemId: LibraryItemId,
  isLight: boolean,
  portfolio: PortfolioData = PORTFOLIO,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 640;
  const ctx = c.getContext('2d');
  if (ctx) {
    const ink = isLight ? '#0f172a' : '#f8fafc';
    const subInk = isLight ? '#334155' : '#cbd5e1';
    const cardBg = isLight ? '#f3ece2' : '#162238';

    ctx.fillStyle = isLight ? '#fffdf8' : '#0b1222';
    ctx.fillRect(0, 0, 960, 640);

    const entry = portfolio.timeline.find((t) => t.id === itemId);

    if (entry) {
      const isHonour = entry.kind === 'Achievement' || entry.kind === 'Certification';
      const accent = isHonour ? '#f5a623' : '#38bdf8';
      const badgeIcon =
        entry.kind === 'Achievement'
          ? '🏆'
          : entry.kind === 'Certification'
            ? '📜'
            : '🎓';
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, 960, 18);
      ctx.font = 'bold 24px monospace';
      ctx.fillText(`${badgeIcon} ${entry.kind.toUpperCase()}  ·  ${entry.period}`, 52, 74);

      ctx.fillStyle = ink;
      ctx.font = 'bold 46px sans-serif';
      wrapLines(ctx, entry.title, 856)
        .slice(0, 2)
        .forEach((ln, i) => ctx.fillText(ln, 52, 146 + i * 56));

      ctx.fillStyle = accent;
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(
        `${entry.organization}${entry.subtitle ? ` (${entry.subtitle})` : ''}`,
        52,
        262,
      );

      const bullets = entry.highlights?.length
        ? entry.highlights
        : [
            entry.kind === 'Achievement'
              ? `Awarded ${entry.title} at ${entry.organization} (${entry.period}).`
              : entry.kind === 'Certification'
                ? `Certified in ${entry.title} issued by ${entry.organization} (${entry.period}).`
                : `Completed ${entry.title} at ${entry.organization} (${entry.period}).`,
          ];

      bullets.slice(0, 3).forEach((b, i) => {
        const y = 304 + i * 96;
        ctx.fillStyle = cardBg;
        drawRoundedRect(ctx, 52, y, 856, 82, 14);
        ctx.fill();
        ctx.fillStyle = accent;
        ctx.fillRect(52, y, 10, 82);
        ctx.fillStyle = subInk;
        ctx.font = '24px sans-serif';
        wrapLines(ctx, b, 804)
          .slice(0, 2)
          .forEach((ln, li) => ctx.fillText(ln, 80, y + 34 + li * 30));
      });
    } else if (itemId === 'honours-trophy') {
      const accent = '#f5a623';
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, 960, 18);
      ctx.font = 'bold 24px monospace';
      ctx.fillText('🏆 HONOURS SHELF · SPORTS & ESPORTS TROPHIES', 52, 74);

      ctx.fillStyle = ink;
      ctx.font = 'bold 50px sans-serif';
      ctx.fillText('Trophies & Achievements', 52, 146);

      const achs = portfolio.timeline.filter((t) => t.kind === 'Achievement');
      achs.slice(0, 4).forEach((ac, i) => {
        const y = 186 + i * 102;
        ctx.fillStyle = cardBg;
        drawRoundedRect(ctx, 52, y, 856, 86, 14);
        ctx.fill();
        ctx.fillStyle = accent;
        ctx.fillRect(52, y, 10, 86);
        ctx.fillStyle = ink;
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText(ac.title, 80, y + 38);
        ctx.fillStyle = subInk;
        ctx.font = '22px sans-serif';
        ctx.fillText(`${ac.organization} · ${ac.period}`, 80, y + 70);
      });
    } else if (itemId === 'honours-taekwondo') {
      const accent = '#f5a623';
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, 960, 18);
      ctx.font = 'bold 24px monospace';
      ctx.fillText('🥇 HONOURS SHELF · MARTIAL ARTS MEDAL', 52, 74);

      ctx.fillStyle = ink;
      ctx.font = 'bold 52px sans-serif';
      ctx.fillText('Black Belt 1st Poom', 52, 150);

      ctx.fillStyle = accent;
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText('Nepal Taekwondo Association · MAY 2014', 52, 206);

      ctx.fillStyle = cardBg;
      drawRoundedRect(ctx, 52, 256, 856, 260, 18);
      ctx.fill();
      ctx.fillStyle = subInk;
      ctx.font = '30px sans-serif';
      wrapLines(
        ctx,
        'Awarded Black Belt 1st Poom certification by the Nepal Taekwondo Association. Built lifelong discipline, focus, leadership, and perseverance that carry directly into software engineering.',
        796,
      ).forEach((ln, i) => ctx.fillText(ln, 82, 326 + i * 48));
    } else {
      const accent = '#f5a623';
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, 960, 18);
      ctx.font = 'bold 24px monospace';
      ctx.fillText('📜 HONOURS SHELF · OFFICIAL CERTIFICATES', 52, 74);

      ctx.fillStyle = ink;
      ctx.font = 'bold 50px sans-serif';
      ctx.fillText('Certifications', 52, 146);

      const certs = portfolio.timeline.filter((t) => t.kind === 'Certification');
      certs.slice(0, 4).forEach((ct, i) => {
        const y = 186 + i * 102;
        ctx.fillStyle = cardBg;
        drawRoundedRect(ctx, 52, y, 856, 86, 14);
        ctx.fill();
        ctx.fillStyle = accent;
        ctx.fillRect(52, y, 10, 86);
        ctx.fillStyle = accent;
        ctx.font = 'bold 20px monospace';
        ctx.fillText(ct.period, 80, y + 32);
        ctx.fillStyle = ink;
        ctx.font = 'bold 27px sans-serif';
        ctx.fillText(ct.title, 80, y + 66);
      });
    }

    ctx.fillStyle = isLight ? '#64748b' : '#94a3b8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('CLICK ANOTHER BOOK, DIPLOMA, TROPHY, MEDAL OR SCROLL ON THE SHELVES', 52, 608);
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

export function createResumeTexture(portfolio: PortfolioData = PORTFOLIO): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 1320;
  const ctx = c.getContext('2d');
  if (ctx) {
    const curWork =
      portfolio.timeline.find((t) => (t.kind === 'Work' || t.kind === 'Internship') && t.current) ||
      portfolio.timeline.find((t) => t.kind === 'Work' || t.kind === 'Internship');
    const topEdu = portfolio.timeline.find((t) => t.kind === 'Education');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 960, 1320);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 960, 326);
    ctx.fillStyle = '#f5a623';
    ctx.fillRect(0, 312, 960, 14);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 74px sans-serif';
    ctx.fillText(portfolio.profile.name, 56, 204);
    ctx.fillStyle = '#2dd4bf';
    ctx.font = 'bold 34px monospace';
    ctx.fillText(portfolio.profile.title.toUpperCase(), 56, 268);

    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 32px monospace';
    ctx.fillText('EXPERIENCE', 56, 396);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(curWork?.organization || 'BlackBoard Nepal Pvt. Ltd.', 56, 456);
    ctx.fillStyle = '#1e293b';
    ctx.font = '34px sans-serif';
    ctx.fillText(curWork?.title || 'Android & REST API Developer', 56, 506);

    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(56, 542, 848, 3);

    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 32px monospace';
    ctx.fillText('EDUCATION', 56, 610);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText(
      topEdu ? `${topEdu.title.slice(0, 34)}` : 'BCA · Tribhuvan University',
      56,
      670,
    );
    ctx.fillStyle = '#1e293b';
    ctx.font = '32px sans-serif';
    ctx.fillText(
      topEdu ? `${topEdu.organization} (${topEdu.period})` : 'Kathmandu BernHardt College',
      56,
      720,
    );

    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(56, 756, 848, 3);

    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 32px monospace';
    ctx.fillText('CORE TECH STACK', 56, 824);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 35px monospace';
    ctx.fillText('Flutter · Dart · Java · Django', 56, 886);
    ctx.fillText('Laravel · Firebase · MySQL · Git', 56, 942);

    ctx.fillStyle = '#d97706';
    drawRoundedRect(ctx, 56, 1054, 848, 160, 28);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('⬇ CLICK CV TO DOWNLOAD PDF', 480, 1132);
    ctx.font = 'bold 24px monospace';
    ctx.fillText(portfolio.profile.cvFilename, 480, 1180);
    ctx.textAlign = 'left';
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

export function createContactLetterTexture(
  copied: boolean,
  portfolio: PortfolioData = PORTFOLIO,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1160;
  c.height = 800;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 1160, 800);

    ctx.strokeStyle = '#f5a623';
    ctx.lineWidth = 14;
    ctx.strokeRect(24, 24, 1112, 752);

    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 36px monospace';
    ctx.fillText('✉ DIRECT CONTACT CARD', 72, 116);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 68px sans-serif';
    ctx.fillText("Let's work together!", 72, 212);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 40px monospace';
    ctx.fillText(`Email: ${portfolio.profile.email}`, 72, 330);
    ctx.fillText(`Phone: ${portfolio.profile.phone}`, 72, 412);
    ctx.fillText(`City:  ${portfolio.profile.location}`, 72, 494);

    ctx.fillStyle = copied ? '#059669' : '#0f172a';
    drawRoundedRect(ctx, 72, 576, 1016, 128, 24);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 38px monospace';
    ctx.fillText(
      copied ? '✓ EMAIL COPIED TO CLIPBOARD!' : 'CLICK LETTER TO COPY EMAIL',
      580,
      654,
    );
    ctx.textAlign = 'left';
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

export function createHimalayaArtTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 240;
  const ctx = c.getContext('2d');
  if (ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 170);
    sky.addColorStop(0, '#1e3a5f');
    sky.addColorStop(0.6, '#38bdf8');
    sky.addColorStop(1, '#fde68a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 320, 240);
  }
  return finalizeCanvasTexture(c, { anisotropy: 4 });
}

/** CR7 #7 Iconic Real Madrid White & Gold Collectible Jersey Texture */
export function createCR7JerseyTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Crisp Real Madrid pristine white kit
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 256);
    // Iconic gold shoulder & hem trim
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(0, 0, 256, 14);
    ctx.fillRect(0, 232, 256, 24);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 224, 256, 8);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText('RONALDO', 128, 66);
    ctx.fillStyle = '#d4af37';
    ctx.font = 'bold 126px sans-serif';
    ctx.fillText('7', 128, 188);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    ctx.strokeText('7', 128, 188);
    ctx.textAlign = 'left';
  }
  return finalizeCanvasTexture(c, { anisotropy: 4 });
}

/** Framed Collector's Real Madrid #7 Jersey Shadowbox Texture (Mounted Right of Window!) */
export function createRealMadridFrameTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 960;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Deep velvet navy-charcoal museum backing inside shadowbox
    const bg = ctx.createRadialGradient(384, 420, 60, 384, 460, 540);
    bg.addColorStop(0, '#1e2942');
    bg.addColorStop(1, '#0b1120');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 768, 960);

    // Inner gold museum mat pinstripe
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, 720, 912);

    // Realistic Draped White Real Madrid Jersey Silhouette with Drop Shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 14;

    const jerseyGrad = ctx.createLinearGradient(130, 120, 640, 720);
    jerseyGrad.addColorStop(0, '#ffffff');
    jerseyGrad.addColorStop(0.55, '#f1f5f9');
    jerseyGrad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = jerseyGrad;

    ctx.beginPath();
    ctx.moveTo(270, 130); // left collar
    ctx.lineTo(140, 180); // left shoulder
    ctx.lineTo(76, 330); // left sleeve outer
    ctx.lineTo(176, 382); // left sleeve cuff
    ctx.lineTo(220, 304); // left underarm
    ctx.lineTo(212, 742); // left hem
    ctx.lineTo(556, 742); // right hem
    ctx.lineTo(548, 304); // right underarm
    ctx.lineTo(592, 382); // right sleeve cuff
    ctx.lineTo(692, 330); // right sleeve outer
    ctx.lineTo(628, 180); // right shoulder
    ctx.lineTo(498, 130); // right collar
    ctx.quadraticCurveTo(384, 186, 270, 130); // V-neck dip
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Subtle Realistic Fabric Vertical Drape Folds
    ctx.fillStyle = 'rgba(15, 23, 42, 0.045)';
    ctx.fillRect(256, 220, 26, 515);
    ctx.fillRect(486, 220, 28, 515);

    // Classic Gold & Navy Collar Trim
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(268, 132);
    ctx.quadraticCurveTo(384, 192, 500, 132);
    ctx.stroke();

    // Iconic 3 Gold Shoulder Stripes (Left & Right Sleeves)
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 10;
    [-16, 0, 16].forEach((off) => {
      ctx.beginPath();
      ctx.moveTo(246, 148 + off);
      ctx.lineTo(106, 268 + off);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(522, 148 + off);
      ctx.lineTo(662, 268 + off);
      ctx.stroke();
    });

    // Sleeve cuff gold trims
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(84, 326);
    ctx.lineTo(174, 374);
    ctx.moveTo(684, 326);
    ctx.lineTo(594, 374);
    ctx.stroke();

    // Stylized Golden Royal Crest Emblem (top-right chest)
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(478, 256, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(478, 256, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(464, 242);
    ctx.lineTo(492, 270);
    ctx.stroke();
    // Mini Royal Crown above crest
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.moveTo(460, 224);
    ctx.lineTo(466, 206);
    ctx.lineTo(478, 218);
    ctx.lineTo(490, 206);
    ctx.lineTo(496, 224);
    ctx.closePath();
    ctx.fill();

    // Bold Back/Collector Typography — RONALDO #7 + HALA MADRID
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText('RONALDO', 384, 382);

    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 260px sans-serif';
    ctx.fillText('7', 384, 622);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 8;
    ctx.strokeText('7', 384, 622);

    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('★ 15× UCL CHAMPIONS · HALA MADRID ★', 384, 704);

    // Bottom Brushed Brass Museum Nameplate
    const brass = ctx.createLinearGradient(154, 794, 614, 886);
    brass.addColorStop(0, '#b8860b');
    brass.addColorStop(0.5, '#f6d365');
    brass.addColorStop(1, '#a67c00');
    ctx.fillStyle = brass;
    drawRoundedRect(ctx, 154, 796, 460, 92, 10);
    ctx.fill();
    ctx.fillStyle = '#1a1207';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('REAL MADRID C.F.', 384, 838);
    ctx.font = 'bold 22px monospace';
    ctx.fillText('HALA MADRID  ·  CR7 #7', 384, 872);
    ctx.textAlign = 'left';
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

/** Authentic High-DPI Sculpted Dota 2 Crimson Emblem Texture */
export function createDota2EmblemTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Deep volcanic obsidian base
    const bg = ctx.createLinearGradient(0, 0, 512, 512);
    bg.addColorStop(0, '#1f080d');
    bg.addColorStop(1, '#0c0508');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);

    // Outer crimson metallic border
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 24;
    ctx.strokeRect(20, 20, 472, 472);

    const redGrad = ctx.createLinearGradient(60, 60, 450, 450);
    redGrad.addColorStop(0, '#ef4444');
    redGrad.addColorStop(0.55, '#dc2626');
    redGrad.addColorStop(1, '#991b1b');
    ctx.fillStyle = redGrad;

    // 1. Iconic Central Diagonal River Slash Shard (top-left -> bottom-right)
    ctx.beginPath();
    ctx.moveTo(86, 134);
    ctx.lineTo(148, 86);
    ctx.lineTo(426, 366);
    ctx.lineTo(368, 428);
    ctx.closePath();
    ctx.fill();

    // 2. Top-Right Dire Ancient Shard
    ctx.beginPath();
    ctx.moveTo(316, 94);
    ctx.lineTo(418, 94);
    ctx.lineTo(418, 198);
    ctx.lineTo(348, 162);
    ctx.closePath();
    ctx.fill();

    // 3. Bottom-Left Radiant Ancient Shard
    ctx.beginPath();
    ctx.moveTo(94, 316);
    ctx.lineTo(164, 352);
    ctx.lineTo(198, 418);
    ctx.lineTo(94, 418);
    ctx.closePath();
    ctx.fill();

    // Subtle fiery glow highlight along central slash
    ctx.strokeStyle = 'rgba(254, 202, 202, 0.45)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(146, 98);
    ctx.lineTo(414, 366);
    ctx.stroke();
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

/** Explosive Stadium-Gold "SIUUUUU!!" Transparent Floating 3D Text Texture for CR7 Landing */
export function createSiuuuTextTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 240;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 640, 240);

    // Subtle golden stadium energy burst glow behind text
    const glow = ctx.createRadialGradient(320, 122, 14, 320, 122, 240);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.55)');
    glow.addColorStop(0.5, 'rgba(245, 158, 11, 0.18)');
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 640, 240);

    // Subtle speed streaks radiating outward
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    [
      [42, 74, 92, 92],
      [26, 134, 82, 134],
      [598, 74, 548, 92],
      [614, 134, 558, 134],
    ].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 900 104px sans-serif';

    // Thick obsidian drop-outline for razor readability in both Light & Dark modes
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 18;
    ctx.strokeText('SIUUUUU!!', 320, 124);

    // Vibrant metallic gold-to-cream gradient fill
    const txtGrad = ctx.createLinearGradient(0, 62, 0, 178);
    txtGrad.addColorStop(0, '#fffbeb');
    txtGrad.addColorStop(0.45, '#fde047');
    txtGrad.addColorStop(1, '#d97706');
    ctx.fillStyle = txtGrad;
    ctx.fillText('SIUUUUU!!', 320, 124);

    // Crisp white specular top-edge highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2.5;
    ctx.strokeText('SIUUUUU!!', 320, 122);
    ctx.textAlign = 'left';
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

/** IU — Spotify "Now Playing" Wall Plaque Texture (Lilac / Palette Theme) */
export function createSpotifyIUTexture(isPlaying: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 840;
  const ctx = c.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 840);
    bg.addColorStop(0, '#2a163d');
    bg.addColorStop(0.55, '#171124');
    bg.addColorStop(1, '#0d0c14');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 640, 840);

    // Top Spotify Pill
    ctx.fillStyle = '#1db954';
    ctx.beginPath();
    ctx.arc(62, 54, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0d0c14';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(62, 62, 13, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(isPlaying ? 'NOW PLAYING ON SPOTIFY' : 'SPOTIFY FAVORITE', 94, 62);

    // Lilac Album Cover Art Card ("IU · LILAC")
    const ax = 68;
    const ay = 104;
    const asz = 504;
    const alb = ctx.createLinearGradient(ax, ay, ax + asz, ay + asz);
    alb.addColorStop(0, '#e9d5ff');
    alb.addColorStop(0.45, '#c084fc');
    alb.addColorStop(1, '#7e22ce');
    ctx.fillStyle = alb;
    drawRoundedRect(ctx, ax, ay, asz, asz, 26);
    ctx.fill();

    // Stylized floating lilac blossoms & dreamy bokeh rings
    [
      [190, 240, 85, 'rgba(255,255,255,0.28)'],
      [445, 210, 64, 'rgba(245, 208, 254, 0.34)'],
      [420, 440, 96, 'rgba(255,255,255,0.2)'],
      [210, 450, 56, 'rgba(233, 213, 255, 0.32)'],
    ].forEach(([cx, cy, r, col]) => {
      ctx.fillStyle = col as string;
      ctx.beginPath();
      ctx.arc(cx as number, cy as number, r as number, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 148px sans-serif';
    ctx.fillText('IU', 320, 382);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = 'bold 42px monospace';
    ctx.fillText('L I L A C  ·  5TH ALBUM', 320, 448);
    ctx.font = '28px sans-serif';
    ctx.fillText('아이유  ·  K-Pop & Ballad', 320, 498);
    ctx.textAlign = 'left';

    // Song Metadata & Heart
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText('LILAC (라일락)', 68, 672);
    ctx.fillStyle = '#c4b5fd';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('IU · Favorite Artist', 68, 712);

    ctx.fillStyle = '#1db954';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText('♥', 526, 686);

    // Progress Bar
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    drawRoundedRect(ctx, 68, 744, 504, 10, 5);
    ctx.fill();
    ctx.fillStyle = isPlaying ? '#1db954' : '#c084fc';
    drawRoundedRect(ctx, 68, 744, isPlaying ? 330 : 190, 10, 5);
    ctx.fill();

    // Play / Pause circle
    ctx.fillStyle = isPlaying ? '#1db954' : '#ffffff';
    ctx.beginPath();
    ctx.arc(320, 796, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0d0c14';
    if (isPlaying) {
      ctx.fillRect(310, 784, 7, 24);
      ctx.fillRect(323, 784, 7, 24);
    } else {
      ctx.beginPath();
      ctx.moveTo(312, 782);
      ctx.lineTo(312, 810);
      ctx.lineTo(336, 796);
      ctx.closePath();
      ctx.fill();
    }
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

/** Iridescent Lilac Music CD Disc Texture */
export function createVinylCDTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, '#f5d0fe');
    g.addColorStop(0.35, '#a855f7');
    g.addColorStop(0.65, '#38bdf8');
    g.addColorStop(1, '#e879f9');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    [116, 98, 80, 62].forEach((r) => {
      ctx.beginPath();
      ctx.arc(128, 128, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.arc(128, 128, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('IU', 128, 137);
    ctx.textAlign = 'left';
  }
  return finalizeCanvasTexture(c, { anisotropy: 4 });
}

/** Classic Black & White Football (Soccer Ball) Texture */
export function createFootballTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 256);

    // Subtle hexagonal seam lines
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    const drawPoly = (cx: number, cy: number, r: number, sides: number, fill: boolean) => {
      ctx.beginPath();
      for (let i = 0; i < sides; i++) {
        const a = (i * Math.PI * 2) / sides - Math.PI / 2;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = '#111827';
        ctx.fill();
      }
      ctx.stroke();
    };

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 7; col++) {
        const cx = col * 84 + (row % 2 === 0 ? 22 : 64);
        const cy = 24 + row * 68;
        drawPoly(cx, cy, 24, 5, true);
      }
    }
  }
  return finalizeCanvasTexture(c, { anisotropy: 4 });
}

/** Classic Orange Pebbled Basketball Texture with Black Rib Seams */
export function createBasketballTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(0, 0, 512, 256);

    // Subtle leather grain
    ctx.fillStyle = 'rgba(124, 45, 18, 0.22)';
    for (let i = 0; i < 650; i++) {
      const x = (i * 73) % 512;
      const y = (i * 139) % 256;
      ctx.fillRect(x, y, 3, 3);
    }

    // Classic black basketball seam ribs
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 7;
    // Equator
    ctx.beginPath();
    ctx.moveTo(0, 128);
    ctx.lineTo(512, 128);
    ctx.stroke();
    // Vertical meridians
    [128, 384].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    });
    // Curved side ribs
    ctx.beginPath();
    ctx.arc(0, 128, 86, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(256, 128, 86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(512, 128, 86, Math.PI / 2, (Math.PI * 3) / 2);
    ctx.stroke();
  }
  return finalizeCanvasTexture(c, { anisotropy: 4 });
}

/** Dota 2 Holographic Gamer Card — Archon Rank · Spectre 80% WR · Offlaner & Safelaner */
export function createDota2StatsTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 640;
  const ctx = c.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 960, 640);
    bg.addColorStop(0, '#120b1f');
    bg.addColorStop(0.55, '#190f2e');
    bg.addColorStop(1, '#240c18');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 960, 640);

    // Crimson Dota 2 top stripe + violet Spectre accent
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(0, 0, 960, 16);
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 28, 924, 594);

    // Stylized Dota 2 Red Emblem (top-left)
    ctx.fillStyle = '#dc2626';
    drawRoundedRect(ctx, 48, 56, 78, 78, 12);
    ctx.fill();
    ctx.strokeStyle = '#120b1f';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(64, 72);
    ctx.lineTo(110, 118);
    ctx.stroke();
    ctx.fillStyle = '#120b1f';
    ctx.fillRect(96, 68, 16, 16);
    ctx.fillRect(62, 102, 16, 16);

    ctx.fillStyle = '#f43f5e';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('DOTA 2  ·  GAMER PROFILE', 148, 86);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText('Offlaner & Safelaner', 148, 134);

    // Archon Rank Emblem Badge (top-right)
    ctx.fillStyle = '#1a2744';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 684, 54, 224, 110, 18);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('RANKED MEDAL', 796, 86);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('★ ARCHON', 796, 136);
    ctx.textAlign = 'left';

    // Signature Hero Card — SPECTRE 80% WIN RATE!
    ctx.fillStyle = 'rgba(168, 85, 247, 0.18)';
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 48, 198, 860, 232, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d8b4fe';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('SIGNATURE HERO  ·  HAUNT / SPECTRAL DAGGER', 80, 244);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('SPECTRE', 80, 318);

    // Huge Glowing 80% WIN RATE Pill
    ctx.fillStyle = '#10b981';
    drawRoundedRect(ctx, 560, 236, 314, 108, 20);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#052e16';
    ctx.font = 'bold 54px monospace';
    ctx.fillText('80% WR', 717, 304);
    ctx.font = 'bold 20px monospace';
    ctx.fillText('WIN RATE ON SPECTRE', 717, 334);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '26px sans-serif';
    ctx.fillText('Late-game carry dominance, global Haunt pickoffs & teamfight pressure.', 80, 396);

    // Bottom Role Tags
    const pills = [
      ['POS 1 · SAFELANER', '#38bdf8'],
      ['POS 3 · OFFLANER', '#f43f5e'],
      ['RANK · ARCHON', '#fbbf24'],
    ];
    pills.forEach(([txt, col], idx) => {
      const px = 48 + idx * 294;
      ctx.fillStyle = '#18142b';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, px, 466, 274, 86, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.textAlign = 'center';
      ctx.font = 'bold 24px monospace';
      ctx.fillText(txt, px + 137, 518);
    });
    ctx.textAlign = 'left';

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('CLICK THE DOTA 2 SHRINE AGAIN TO TOGGLE HAUNT HOLOGRAM', 48, 594);
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

/** Framed Certificate of Excellence Texture for the Experience Shelf Top */
export function createTopCertificateTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Rich ivory parchment background
    const grad = ctx.createLinearGradient(0, 0, 512, 384);
    grad.addColorStop(0, '#fffdf7');
    grad.addColorStop(1, '#f4ead5');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 384);

    // Ornate double gold filigree border
    ctx.strokeStyle = '#c5922e';
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, 476, 348);
    ctx.strokeStyle = '#d9b15f';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(30, 30, 452, 324);

    // Corner gold diamonds
    [
      [30, 30],
      [482, 30],
      [30, 354],
      [482, 354],
    ].forEach(([cx, cy]) => {
      ctx.fillStyle = '#b47b1e';
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#9a6816';
    ctx.font = 'bold 20px serif';
    ctx.fillText('★  HONOURS & RECOGNITION  ★', 256, 78);

    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 38px serif';
    ctx.fillText('CERTIFICATE', 256, 128);

    ctx.fillStyle = '#64748b';
    ctx.font = 'italic 18px serif';
    ctx.fillText('OF ACHIEVEMENT & EXCELLENCE', 256, 158);

    // Gold divider
    ctx.fillStyle = '#d4a13d';
    ctx.fillRect(116, 174, 280, 3);

    // Recipient name
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 30px serif';
    ctx.fillText('Sandip Bhandari', 256, 222);

    // Decorative text lines
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(92, 246, 328, 6);
    ctx.fillRect(126, 264, 260, 6);

    // Signature lines
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(82, 322);
    ctx.lineTo(196, 322);
    ctx.moveTo(316, 322);
    ctx.lineTo(430, 322);
    ctx.stroke();

    // Crimson ribbon tails & embossed gold seal
    ctx.fillStyle = '#be123c';
    ctx.beginPath();
    ctx.moveTo(240, 308);
    ctx.lineTo(226, 356);
    ctx.lineTo(244, 344);
    ctx.lineTo(256, 356);
    ctx.lineTo(256, 308);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(272, 308);
    ctx.lineTo(286, 356);
    ctx.lineTo(268, 344);
    ctx.lineTo(256, 356);
    ctx.lineTo(256, 308);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(256, 304, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(256, 304, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('★', 256, 311);

    ctx.textAlign = 'left';
  }
  return finalizeCanvasTexture(c, { anisotropy: 8 });
}

/** Cozy Soft Translucent "Z" Sprite Texture for Dark-Mode Sleeping Pets */
export function createSleepZTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 84px sans-serif';
    ctx.shadowColor = 'rgba(253, 230, 138, 0.7)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText('Z', 64, 66);
  }
  return finalizeCanvasTexture(c, { anisotropy: 1 });
}
