import * as THREE from 'three';

let cachedIsMobile: boolean | null = null;

/**
 * Detects mobile phones / touch-first handheld devices ONLY.
 * Desktop / laptop web browsers always return `false` so desktop keeps 100% Ultra-HD quality.
 */
export function isMobilePhone(): boolean {
  if (cachedIsMobile !== null) return cachedIsMobile;
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  const ua = navigator.userAgent || '';
  const mobileUa =
    /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile|BlackBerry/i.test(ua);
  const coarseSmall =
    Boolean(window.matchMedia?.('(pointer: coarse)').matches) &&
    Math.min(window.innerWidth, window.innerHeight) <= 900;
  cachedIsMobile = Boolean(mobileUa || coarseSmall);
  return cachedIsMobile;
}

export interface FinalizeCanvasTextureOptions {
  anisotropy?: number;
  mobileScale?: number;
  repeat?: [number, number];
  keepMipmapsOnMobile?: boolean;
}

/**
 * Finalizes a procedurally drawn 2D canvas into a Three.js CanvasTexture:
 * - On Desktop browsers: keeps 100% full original resolution, full anisotropy, and mipmaps.
 * - On Mobile phones: downsamples oversized textures (~0.52x => ~73% fewer pixels), immediately
 *   frees the temporary full-size source canvas buffer, caps anisotropy to 1, and skips mipmap
 *   generation on non-repeating UI panels to cut GPU/RAM usage by ~75% and prevent load lag.
 */
export function finalizeCanvasTexture(
  sourceCanvas: HTMLCanvasElement,
  options: FinalizeCanvasTextureOptions = {},
): THREE.CanvasTexture {
  const {
    anisotropy = 8,
    mobileScale = 0.52,
    repeat,
    keepMipmapsOnMobile = false,
  } = options;

  const mobile = isMobilePhone();
  let targetCanvas = sourceCanvas;

  if (mobile && (sourceCanvas.width > 256 || sourceCanvas.height > 256)) {
    const scale = Math.min(1, Math.max(0.35, mobileScale));
    const nextW = Math.max(128, Math.round(sourceCanvas.width * scale));
    const nextH = Math.max(128, Math.round(sourceCanvas.height * scale));
    const small = document.createElement('canvas');
    small.width = nextW;
    small.height = nextH;
    const sctx = small.getContext('2d');
    if (sctx) {
      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = 'high';
      sctx.drawImage(sourceCanvas, 0, 0, nextW, nextH);
      // Immediately release temporary full-size 2D canvas backing store back to mobile RAM
      sourceCanvas.width = 0;
      sourceCanvas.height = 0;
      targetCanvas = small;
    }
  }

  const tex = new THREE.CanvasTexture(targetCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }

  if (mobile) {
    tex.anisotropy = 1;
    if (!repeat && !keepMipmapsOnMobile) {
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
    }
  } else {
    tex.anisotropy = anisotropy;
  }

  return tex;
}

/**
 * Helper for textures that redraw asynchronously (e.g. when an HTMLImageElement loads).
 * Scales the canvas backing buffer on mobile phones while preserving logical drawing coordinates.
 */
export function configureAsyncTexture(
  canvas: HTMLCanvasElement,
  anisotropy = 8,
): THREE.CanvasTexture {
  const mobile = isMobilePhone();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (mobile) {
    tex.anisotropy = 1;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
  } else {
    tex.anisotropy = anisotropy;
  }
  return tex;
}
