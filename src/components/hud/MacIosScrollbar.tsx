import { useCallback, useEffect, useRef, useState } from 'react';

interface MacIosScrollbarProps {
  active: boolean;
  routeKey?: string;
}

/**
 * Floating macOS + iPhone Combo Overlay Scrollbar for Simple View, Play Console & App Details:
 * - Hides the chunky native Windows scrollbar while active.
 * - Rests as a whisper-thin translucent iPhone capsule along the right edge.
 * - Morphs smoothly into a thicker glossy macOS pill while scrolling, hovering, or dragging,
 *   paired with a subtle floating % progress bubble that gently fades out when idle.
 */
export function MacIosScrollbar({ active, routeKey = '' }: MacIosScrollbarProps) {
  const [thumbTop, setThumbTop] = useState(0);
  const [thumbHeight, setThumbHeight] = useState(56);
  const [percent, setPercent] = useState(0);
  const [visible, setVisible] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);

  const idleTimerRef = useRef<number | null>(null);
  const dragStartYRef = useRef(0);
  const dragStartScrollRef = useRef(0);

  const TRACK_TOP = 76;
  const TRACK_BOTTOM = 18;

  const syncMetrics = useCallback(() => {
    const docEl = document.documentElement;
    const scrollH = docEl.scrollHeight;
    const viewH = window.innerHeight;
    const maxScroll = Math.max(0, scrollH - viewH);

    if (maxScroll <= 4) {
      setVisible(false);
      return;
    }

    setVisible(true);
    const trackH = Math.max(80, viewH - TRACK_TOP - TRACK_BOTTOM);
    const ratio = viewH / scrollH;
    const h = Math.max(44, Math.min(trackH * 0.45, trackH * ratio));
    const prog = Math.min(1, Math.max(0, window.scrollY / maxScroll));

    setThumbHeight(h);
    setThumbTop(TRACK_TOP + prog * (trackH - h));
    setPercent(Math.round(prog * 100));
  }, []);

  // Toggle native scrollbar suppression on <html> only while in Simple View
  useEffect(() => {
    const root = document.documentElement;
    if (active) {
      root.classList.add('simple-custom-scroll');
    } else {
      root.classList.remove('simple-custom-scroll');
    }
    return () => {
      root.classList.remove('simple-custom-scroll');
    };
  }, [active]);

  useEffect(() => {
    if (!active) return;
    syncMetrics();
    const rafId = window.requestAnimationFrame(() => syncMetrics());
    const tId = window.setTimeout(() => syncMetrics(), 220);

    const onScroll = () => {
      syncMetrics();
      setScrolling(true);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => setScrolling(false), 950);
    };

    const onResize = () => syncMetrics();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    const ro = new ResizeObserver(() => syncMetrics());
    ro.observe(document.body);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(tId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [active, routeKey, syncMetrics]);

  // Smooth macOS-style thumb dragging
  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => {
      const docEl = document.documentElement;
      const viewH = window.innerHeight;
      const maxScroll = Math.max(1, docEl.scrollHeight - viewH);
      const trackH = Math.max(80, viewH - TRACK_TOP - TRACK_BOTTOM);
      const usableTrack = Math.max(1, trackH - thumbHeight);
      const dy = e.clientY - dragStartYRef.current;
      const nextScroll = dragStartScrollRef.current + (dy / usableTrack) * maxScroll;
      window.scrollTo({ top: Math.max(0, Math.min(maxScroll, nextScroll)), behavior: 'auto' });
    };
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [dragging, thumbHeight]);

  if (!active || !visible) return null;

  const isExpanded = scrolling || hovered || dragging;

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).dataset.thumb === '1') return;
    const docEl = document.documentElement;
    const viewH = window.innerHeight;
    const maxScroll = Math.max(0, docEl.scrollHeight - viewH);
    const trackH = Math.max(80, viewH - TRACK_TOP - TRACK_BOTTOM);
    const clickProg = Math.min(1, Math.max(0, (e.clientY - TRACK_TOP) / trackH));
    window.scrollTo({ top: clickProg * maxScroll, behavior: 'smooth' });
  };

  return (
    <div
      aria-hidden="true"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleTrackClick}
      className="pointer-events-none fixed bottom-0 right-0 top-0 z-40 w-6 select-none md:pointer-events-auto md:cursor-pointer"
    >
      {/* Subtle macOS frosted rail (only appears softly when hovered/dragging) */}
      <div
        className={`pointer-events-none absolute right-1.5 w-2.5 rounded-full transition-opacity duration-300 ${
          hovered || dragging
            ? 'bg-slate-900/8 opacity-100 dark:bg-white/8'
            : 'opacity-0'
        }`}
        style={{ top: TRACK_TOP, bottom: TRACK_BOTTOM }}
      />

      {/* Dynamic iPhone-style floating % pill next to thumb while scrolling/dragging (desktop/tablet only so it never overlaps mobile content) */}
      <div
        className={`pointer-events-none absolute right-6 hidden items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold shadow-md backdrop-blur-md transition-[opacity,transform] duration-250 md:flex ${
          scrolling || dragging
            ? 'translate-x-0 opacity-100'
            : 'translate-x-1.5 opacity-0'
        } border-slate-900/10 bg-white/80 text-slate-800 dark:border-white/15 dark:bg-slate-900/80 dark:text-teal-300`}
        style={{
          top: thumbTop + thumbHeight / 2 - 11,
        }}
      >
        {percent}%
      </div>

      {/* macOS + iPhone Morphing Capsule Thumb */}
      <div
        data-thumb="1"
        onMouseDown={(e) => {
          e.stopPropagation();
          e.preventDefault();
          dragStartYRef.current = e.clientY;
          dragStartScrollRef.current = window.scrollY;
          setDragging(true);
        }}
        className={`absolute right-[7px] rounded-full transition-[width,background-color,opacity,box-shadow] duration-250 ease-out ${
          dragging
            ? 'w-[9px] bg-[var(--accent)] opacity-100 shadow-[0_0_12px_var(--accent)] cursor-grabbing'
            : isExpanded
              ? 'w-[8px] bg-slate-600/75 opacity-95 shadow-sm hover:bg-[var(--accent)] dark:bg-slate-300/75 dark:hover:bg-[var(--accent)] cursor-grab'
              : 'w-[4px] bg-slate-500/45 opacity-55 dark:bg-slate-400/45'
        }`}
        style={{
          top: thumbTop,
          height: thumbHeight,
        }}
      />
    </div>
  );
}
