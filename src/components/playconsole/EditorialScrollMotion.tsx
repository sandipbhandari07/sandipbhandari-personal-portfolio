import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

export interface ScrollDockFlightItem {
  heroRef: RefObject<HTMLElement | null>;
  dockRef: RefObject<HTMLElement | null>;
  flyerRef: RefObject<HTMLElement | null>;
  /**
   * Subtle timing offset in [-0.12..0.12].
   * Negative values lead slightly (e.g. app logo lifts off just ahead of title);
   * positive values trail slightly for natural choreographed motion.
   */
  stagger?: number;
  /** Subtle upward curve amplitude in px during mid-flight (default 14). */
  arcPx?: number;
}

interface UseScrollDockFlightOptions {
  items: ScrollDockFlightItem[];
  /** Scroll distance in px over which the flight runs (default 380). */
  flightDistance?: number;
  /** Exponential damping rate in 1/s — lower = slower, silkier inertia (default 3.8). */
  damping?: number;
  /** Optional element(s) whose opacity fades out as hero departs (e.g. eyebrow/desc/CTA). */
  fadeHeroRefs?: Array<RefObject<HTMLElement | null>>;
  /** Optional element whose opacity fades out faster (e.g. logo ambient halo). */
  fadeHaloRef?: RefObject<HTMLElement | null>;
  /** Optional element in topbar that fades in as flight docks (e.g. divider line). */
  fadeDockRef?: RefObject<HTMLElement | null>;
  /** Remeasure & reset cleanly when content identity changes (e.g. app.id). */
  resetKey?: string;
}

/**
 * Smooth, scroll-scrubbed + inertially damped FLIP flight engine.
 * Glides real hero elements (logo and/or title) slowly and smoothly into the
 * fixed topbar as you scroll down, and flies them right back to their exact
 * hero coordinates as you scroll up — at 60fps with zero React per-frame rerenders.
 */
export function useScrollDockFlight({
  items,
  flightDistance = 380,
  damping = 3.8,
  fadeHeroRefs,
  fadeHaloRef,
  fadeDockRef,
  resetKey = '',
}: UseScrollDockFlightOptions): { isDocked: boolean } {
  const [isDocked, setIsDocked] = useState(false);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const fadeHeroRefsRef = useRef(fadeHeroRefs);
  fadeHeroRefsRef.current = fadeHeroRefs;

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();
    const initialP = Math.min(1, Math.max(0, window.scrollY / Math.max(1, flightDistance)));
    let currentP = initialP;
    let targetP = initialP;
    let dockedState = initialP > 0.85;
    setIsDocked(dockedState);

    const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

    const applyFrame = (p: number) => {
      const scrollY = window.scrollY;
      const list = itemsRef.current;

      for (const item of list) {
        const heroEl = item.heroRef.current;
        const dockEl = item.dockRef.current;
        const flyerEl = item.flyerRef.current;
        if (!heroEl || !dockEl || !flyerEl) continue;

        const heroRect = heroEl.getBoundingClientRect();
        const dockRect = dockEl.getBoundingClientRect();
        if (heroRect.width < 1 || heroRect.height < 1 || dockRect.width < 1 || dockRect.height < 1) {
          heroEl.style.opacity = '1';
          heroEl.style.visibility = 'visible';
          dockEl.style.opacity = p > 0.5 ? '1' : '0';
          flyerEl.style.visibility = 'hidden';
          flyerEl.style.opacity = '0';
          continue;
        }

        // Optional subtle stagger so logo & title glide in graceful choreography
        const stagger = item.stagger ?? 0;
        let lp = p;
        if (stagger < 0) {
          const lead = Math.min(0.18, -stagger);
          lp = clamp01(p / (1 - lead));
        } else if (stagger > 0) {
          const lag = Math.min(0.18, stagger);
          lp = clamp01((p - lag) / (1 - lag));
        }

        if (lp <= 0.002) {
          heroEl.style.opacity = '1';
          heroEl.style.visibility = 'visible';
          dockEl.style.opacity = '0';
          flyerEl.style.visibility = 'hidden';
          flyerEl.style.opacity = '0';
          continue;
        }

        if (lp >= 0.998) {
          heroEl.style.opacity = '0';
          heroEl.style.visibility = 'hidden';
          dockEl.style.opacity = '1';
          flyerEl.style.visibility = 'hidden';
          flyerEl.style.opacity = '0';
          continue;
        }

        // Responsive + silky S-curve easing (gentle lift-off, feather-soft landing)
        const smoothstep = lp * lp * (3 - 2 * lp);
        const e = 0.2 * lp + 0.8 * smoothstep;

        // Hero center at scrollY = 0 (invariant as page scrolls!)
        const cx0 = heroRect.left + heroRect.width / 2;
        const cy0 = heroRect.top + scrollY + heroRect.height / 2;

        // Dock center inside fixed topbar
        const cx1 = dockRect.left + dockRect.width / 2;
        const cy1 = dockRect.top + dockRect.height / 2;

        // Subtle curved arc for organic flight path
        const arcPx = item.arcPx ?? 14;
        const arcY = -Math.sin(Math.PI * e) * arcPx;

        const cx = cx0 + (cx1 - cx0) * e;
        const cy = cy0 + (cy1 - cy0) * e + arcY;

        const fw = flyerEl.offsetWidth || heroRect.width;
        const fh = flyerEl.offsetHeight || heroRect.height;

        // Uniform scale so typography and icons never stretch or distort
        const targetScale = Math.min(dockRect.width / Math.max(1, fw), dockRect.height / Math.max(1, fh));
        const scale = 1 + (targetScale - 1) * e;

        // Soft 8% cross-blend right as it settles into the topbar for seamless weight sharpening
        const dockBlend = lp > 0.92 ? (lp - 0.92) / 0.078 : 0;

        heroEl.style.opacity = '0';
        heroEl.style.visibility = 'hidden';
        dockEl.style.opacity = String(dockBlend);
        flyerEl.style.visibility = 'visible';
        flyerEl.style.opacity = String(1 - dockBlend);
        flyerEl.style.transform = `translate3d(${cx - fw / 2}px, ${cy - fh / 2}px, 0) scale(${scale})`;
      }

      const heroFadeList = fadeHeroRefsRef.current;
      if (heroFadeList && heroFadeList.length > 0) {
        const heroOpacity = clamp01(1 - p * 1.35);
        const shiftY = -p * 16;
        for (const r of heroFadeList) {
          if (r.current) {
            r.current.style.opacity = String(heroOpacity);
            r.current.style.transform = `translate3d(0, ${shiftY}px, 0)`;
          }
        }
      }

      if (fadeHaloRef?.current) {
        fadeHaloRef.current.style.opacity = String(clamp01(1 - p * 2.4));
      }

      if (fadeDockRef?.current) {
        fadeDockRef.current.style.opacity = String(clamp01((p - 0.48) / 0.48));
      }

      const nextDocked = p > 0.85;
      if (nextDocked !== dockedState) {
        dockedState = nextDocked;
        setIsDocked(nextDocked);
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (reducedMotion) {
        currentP = targetP;
      } else {
        const alpha = 1 - Math.exp(-damping * dt);
        currentP += (targetP - currentP) * alpha;
        if (Math.abs(targetP - currentP) < 0.0005) {
          currentP = targetP;
        }
      }

      applyFrame(currentP);

      if (Math.abs(targetP - currentP) >= 0.0005) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      targetP = clamp01(window.scrollY / Math.max(1, flightDistance));
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleResize = () => {
      targetP = clamp01(window.scrollY / Math.max(1, flightDistance));
      applyFrame(currentP);
      if (Math.abs(targetP - currentP) >= 0.0005 && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    applyFrame(currentP);
    const remeasureTimer = window.setTimeout(handleResize, 140);
    document.fonts?.ready?.then(handleResize).catch(() => {});

    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.clearTimeout(remeasureTimer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleTick);
      window.removeEventListener('resize', handleResize);
    };
  }, [flightDistance, damping, fadeHaloRef, fadeDockRef, resetKey]);

  return { isDocked };
}

interface ScrollRevealProps {
  children?: ReactNode;
  className?: string;
  delay?: number;
  variant?: 'up' | 'scale' | 'line' | 'left';
}

/**
 * ILAB-inspired butter-smooth GPU scroll reveal (IntersectionObserver, 60fps).
 * Supports rising editorial text ('up'), floating device zoom ('scale'),
 * self-drawing hairline rules ('line'), and horizontal row glides ('left').
 */
export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  variant = 'up',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            obs.unobserve(el);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (variant === 'line') {
    return (
      <div
        ref={ref}
        style={{ transitionDelay: `${delay}ms` }}
        className={`h-px w-full origin-left bg-[var(--border)] transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          shown ? 'scale-x-100' : 'scale-x-0'
        } ${className}`}
      />
    );
  }

  const hiddenClass =
    variant === 'scale'
      ? 'opacity-0 translate-y-10 scale-[0.93]'
      : variant === 'left'
        ? 'opacity-0 -translate-x-7'
        : 'opacity-0 translate-y-9';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-[opacity,transform] duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] ${
        shown ? 'opacity-100 translate-y-0 translate-x-0 scale-100' : hiddenClass
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface ScrollWordRevealProps {
  text: string;
  className?: string;
  as?: 'h2' | 'p';
}

/**
 * ILAB Signature Animation: Scroll-linked word-by-word opacity & crispness reveal.
 * As the user scrolls past the statement, each word smoothly illuminates from 0.15 -> 1.0!
 */
export function ScrollWordReveal({
  text,
  className = '',
  as = 'p',
}: ScrollWordRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Progress starts when element enters bottom 88% of viewport and finishes at top 34%
      const start = vh * 0.9;
      const end = vh * 0.34;
      let raw = (start - rect.top) / Math.max(1, start - end);
      // Footer elements near the bottom of the document can never scroll past vh * 0.34;
      // smoothly finish illuminating them to 100% crispness as the user reaches the bottom!
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
      if (maxScroll > 0 && rect.top < vh * 0.92) {
        const remaining = maxScroll - window.scrollY;
        const bottomRange = Math.max(1, vh * 0.34);
        const bottomProgress = 1 - Math.min(1, Math.max(0, remaining / bottomRange));
        raw = Math.max(raw, bottomProgress);
      }
      setProgress(Math.max(0, Math.min(1, raw)));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const words = text.split(/\s+/).filter(Boolean);
  const Tag = as;

  return (
    <div ref={containerRef}>
      <Tag className={className}>
        {words.map((word, idx) => {
          const total = Math.max(1, words.length);
          const wordStart = (idx / total) * 0.82;
          const wordEnd = wordStart + 0.24;
          const local = Math.max(
            0,
            Math.min(1, (progress - wordStart) / Math.max(0.01, wordEnd - wordStart)),
          );
          const opacity = 0.24 + local * 0.76;
          return (
            <span
              key={`${word}-${idx}`}
              style={{
                opacity,
                transform: `translate3d(0, ${(1 - local) * 6}px, 0)`,
              }}
              className="inline-block transition-[opacity,transform] duration-150 ease-out"
            >
              {word}
              {idx < words.length - 1 ? '\u00A0' : ''}
            </span>
          );
        })}
      </Tag>
    </div>
  );
}

interface RotatingStudioStampProps {
  ringText: string;
  centerIcon: ReactNode;
  onClick: () => void;
  title: string;
}

/**
 * ILAB-Inspired Floating Circular Rotating Stamp Badge (bottom-right corner on desktop).
 * Spins smoothly in an infinite orbit and scales tactilely on hover.
 */
export function RotatingStudioStamp({
  ringText,
  centerIcon,
  onClick,
  title,
}: RotatingStudioStampProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className="console-snappy group fixed bottom-6 right-7 z-30 hidden h-20 w-20 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/80 text-[var(--ink)] shadow-xl backdrop-blur-xl hover:scale-110 hover:border-rose-500/70 hover:text-rose-500 lg:flex cursor-pointer"
    >
      <svg
        viewBox="0 0 100 100"
        className="stamp-spin-slow h-full w-full p-1"
        aria-hidden="true"
      >
        <defs>
          <path
            id="studioStampPath"
            d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
          />
        </defs>
        <text
          fill="currentColor"
          fontSize="8.3"
          fontWeight="700"
          letterSpacing="2.3"
          className="font-mono uppercase opacity-80"
        >
          <textPath href="#studioStampPath">{ringText}</textPath>
        </text>
      </svg>
      <span className="absolute flex h-8 w-8 items-center justify-center rounded-full bg-[var(--ink)] text-[var(--bg)] transition-transform duration-300 group-hover:scale-110 group-hover:bg-rose-600 group-hover:text-white">
        {centerIcon}
      </span>
    </button>
  );
}
