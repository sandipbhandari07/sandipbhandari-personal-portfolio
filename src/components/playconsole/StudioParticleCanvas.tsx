import { useEffect, useRef } from 'react';
import type { ThemeMode } from '@/config/scene';

interface StudioParticleCanvasProps {
  theme: ThemeMode;
  /** True while user presses & holds the hero stage (fractures/expands like Resn + morphs like ILAB) */
  holding?: boolean;
  /** 0..1 scroll progress — disperses the sphere into drifting stardust as you scroll down (ILAB-inspired) */
  scrollProgress?: number;
  /** 0..1 footer arrival progress — smoothly re-condenses particles into a glowing 3D orb behind the footer (ILAB signature!) */
  footerReform?: number;
  accentHex?: string;
}

interface SpherePoint {
  bx: number;
  by: number;
  bz: number;
  seed: number;
  size: number;
  hueType: 0 | 1 | 2;
}

/**
 * Lightweight 60fps 3D-projected morphing particle sphere + chromatic crystal facets.
 * Inspired by ilabsolutions.it (dotted morphing sphere that disperses on scroll)
 * and resn.co.nz (click-and-hold kinetic fracture with subtle crimson/teal refraction).
 * Uses zero WebGL contexts so it never conflicts with Three.js and stays featherlight on mobile.
 */
export function StudioParticleCanvas({
  theme,
  holding = false,
  scrollProgress = 0,
  footerReform = 0,
  accentHex = '#e11d48',
}: StudioParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const holdingRef = useRef(holding);
  const scrollRef = useRef(scrollProgress);
  const footerRef = useRef(footerReform);
  const themeRef = useRef(theme);
  const accentRef = useRef(accentHex);

  holdingRef.current = holding;
  scrollRef.current = scrollProgress;
  footerRef.current = footerReform;
  themeRef.current = theme;
  accentRef.current = accentHex;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isSmall = window.innerWidth < 768;
    const count = isSmall ? 120 : 240;

    // Generate Fibonacci sphere distribution for crisp geometric symmetry
    const points: SpherePoint[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      points.push({
        bx: Math.cos(theta) * radiusAtY,
        by: y,
        bz: Math.sin(theta) * radiusAtY,
        seed: (i * 0.6180339) % 1,
        size: 1.15 + ((i * 17) % 10) * 0.14,
        hueType: i % 9 === 0 ? 1 : i % 13 === 0 ? 2 : 0,
      });
    }

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.35 : 1.75);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;
    let holdEnergy = 0;
    let smoothScroll = 0;
    let smoothFooter = 0;
    let rotY = 0;
    let rotX = 0.25;
    let rafId = 0;
    let lastTs = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = now * 0.001;

      mx += (tx - mx) * Math.min(1, dt * 3.5);
      my += (ty - my) * Math.min(1, dt * 3.5);

      const targetHold = holdingRef.current ? 1 : 0;
      holdEnergy += (targetHold - holdEnergy) * Math.min(1, dt * 5.2);
      smoothScroll += (scrollRef.current - smoothScroll) * Math.min(1, dt * 4.5);
      smoothFooter += (footerRef.current - smoothFooter) * Math.min(1, dt * 4.0);

      // Effective dispersion: 0 at hero -> 1 in mid-scroll -> re-condenses back toward 0.15 at footer!
      const effectiveDisperse = Math.max(0, smoothScroll * (1 - smoothFooter * 0.88));

      const speed = 0.22 + holdEnergy * 1.45 + smoothFooter * 0.25;
      rotY += dt * speed + mx * dt * 0.45;
      rotX += ((0.22 + my * 0.45) - rotX) * Math.min(1, dt * 3.2);

      ctx.clearRect(0, 0, width, height);

      const isDark = themeRef.current === 'dark';
      const cx = width * 0.5;
      const cy = height * 0.5;
      const baseRadius = Math.min(width, height) * (isSmall ? 0.31 : 0.29) * (1 - smoothFooter * 0.08);

      // Subtle Resn-inspired chromatic refraction core aura behind the sphere
      const auraR = baseRadius * (1.38 + holdEnergy * 0.35 + smoothFooter * 0.22);
      const grad = ctx.createRadialGradient(
        cx - mx * 28,
        cy - my * 22,
        baseRadius * 0.1,
        cx,
        cy,
        auraR,
      );
      const alphaScale = Math.max(0.22, 1 - effectiveDisperse * 0.7);
      if (isDark) {
        grad.addColorStop(0, `rgba(225, 29, 72, ${(0.18 + holdEnergy * 0.18) * alphaScale})`);
        grad.addColorStop(0.5, `rgba(45, 212, 191, ${(0.08 + holdEnergy * 0.1) * alphaScale})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        grad.addColorStop(0, `rgba(225, 29, 72, ${(0.11 + holdEnergy * 0.12) * alphaScale})`);
        grad.addColorStop(0.55, `rgba(15, 118, 110, ${(0.06 + holdEnergy * 0.06) * alphaScale})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
      ctx.fill();

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const perspective = 680;

      // Project 3D morphing points
      const projected: Array<{ x: number; y: number; z: number; alpha: number; r: number; hueType: 0 | 1 | 2 }> =
        new Array(count);

      for (let i = 0; i < count; i++) {
        const p = points[i];
        // Organic morph wave + hold fracture + scroll dispersion
        const wave =
          1 +
          Math.sin(p.bx * 3.1 + t * 1.45) * 0.07 +
          Math.cos(p.by * 3.4 - t * 1.2) * 0.06 +
          holdEnergy * (0.18 + Math.sin(p.seed * 18 + t * 5) * 0.22);

        const disperse = 1 + effectiveDisperse * (0.85 + p.seed * 1.65);
        const rad = baseRadius * wave * disperse;

        let x = p.bx * rad;
        let y = p.by * rad + effectiveDisperse * (p.seed - 0.5) * 190;
        let z = p.bz * rad;

        // Rotate Y
        const rx = x * cosY - z * sinY;
        const rz = x * sinY + z * cosY;
        x = rx;
        z = rz;

        // Rotate X
        const ry = y * cosX - z * sinX;
        const rz2 = y * sinX + z * cosX;
        y = ry;
        z = rz2;

        const scale = perspective / (perspective + z + baseRadius * 0.5);
        const sx = cx + x * scale;
        const sy = cy + y * scale;
        const depthNorm = Math.max(0, Math.min(1, (z + baseRadius) / (baseRadius * 2)));
        const fadeScroll = Math.max(0.22, 1 - effectiveDisperse * 0.62);

        projected[i] = {
          x: sx,
          y: sy,
          z,
          alpha: (0.2 + (1 - depthNorm) * 0.78) * fadeScroll,
          r: Math.max(0.75, p.size * scale * (1 + holdEnergy * 0.35)),
          hueType: p.hueType,
        };
      }

      // Draw subtle faceted crystal wireframe threads between nearby front points (Hero + Re-formed Footer Orb!)
      if (effectiveDisperse < 0.72) {
        const lineOpacity = (0.11 + holdEnergy * 0.14 + smoothFooter * 0.08) * (1 - effectiveDisperse / 0.72);
        ctx.lineWidth = 0.75;
        const step = isSmall ? 3 : 2;
        const maxDistSq = (baseRadius * (0.34 + holdEnergy * 0.12)) ** 2;

        for (let i = 0; i < count; i += step) {
          const a = projected[i];
          if (a.z > baseRadius * 0.35) continue;
          for (let j = i + step; j < Math.min(count, i + 26); j += step) {
            const b = projected[j];
            if (b.z > baseRadius * 0.35) continue;
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < maxDistSq) {
              const fade = 1 - Math.sqrt(d2) / Math.sqrt(maxDistSq);
              ctx.strokeStyle = isDark
                ? `rgba(255, 255, 255, ${fade * lineOpacity})`
                : `rgba(15, 23, 42, ${fade * lineOpacity * 1.15})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      // Draw crisp luminous particles
      for (let i = 0; i < count; i++) {
        const pt = projected[i];
        if (pt.hueType === 1) {
          ctx.fillStyle = `rgba(244, 63, 94, ${Math.min(1, pt.alpha * 1.15)})`;
        } else if (pt.hueType === 2) {
          ctx.fillStyle = isDark
            ? `rgba(45, 212, 191, ${Math.min(1, pt.alpha * 1.1)})`
            : `rgba(15, 118, 110, ${Math.min(1, pt.alpha)})`;
        } else {
          ctx.fillStyle = isDark
            ? `rgba(248, 250, 252, ${pt.alpha})`
            : `rgba(15, 23, 42, ${pt.alpha * 0.85})`;
        }

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle chromatic orbital ring when holding
      if (holdEnergy > 0.03) {
        ctx.save();
        ctx.strokeStyle = accentRef.current;
        ctx.globalAlpha = holdEnergy * 0.45 * alphaScale;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(
          cx,
          cy,
          baseRadius * (1.18 + holdEnergy * 0.22),
          baseRadius * (0.42 + holdEnergy * 0.14),
          rotY * 0.5,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none h-full w-full block"
    />
  );
}
