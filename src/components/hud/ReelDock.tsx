import { ChevronLeft, ChevronRight, Mouse, Pause, Play } from 'lucide-react';
import { CINEMA_REELS } from '@/config/scene';
import type { TheaterZoneId } from '@/data/portfolio';

interface ReelDockProps {
  activeZone: TheaterZoneId;
  demoPlaying: boolean;
  demoProgress: number;
  onToggleDemo: () => void;
  onSelectZone: (zone: TheaterZoneId) => void;
}

export function ReelDock({
  activeZone,
  demoPlaying,
  demoProgress,
  onToggleDemo,
  onSelectZone,
}: ReelDockProps) {
  const currentIdx = CINEMA_REELS.findIndex((z) => z.id === activeZone);

  const goPrev = () => {
    const next = (currentIdx - 1 + CINEMA_REELS.length) % CINEMA_REELS.length;
    onSelectZone(CINEMA_REELS[next].id);
  };

  const goNext = () => {
    const next = (currentIdx + 1) % CINEMA_REELS.length;
    onSelectZone(CINEMA_REELS[next].id);
  };

  return (
    <div className="pointer-events-auto flex max-w-full flex-col items-center gap-2">
      {/* Subtle scroll/swipe prompt */}
      <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-[10px] text-[var(--ink-muted)] backdrop-blur-md">
        <Mouse className="h-3 w-3 text-[var(--accent-ink)]" />
        <span className="hidden sm:inline">SCROLL TO ZOOM · DRAG TO ORBIT · CLICK ROOM OBJECTS FOR DETAILS</span>
        <span className="sm:hidden">PINCH TO ZOOM · DRAG TO ORBIT · TAP OBJECTS FOR DETAILS</span>
      </div>

      {/* Main Futuristic Reel Scrubber */}
      <nav
        aria-label="Cinema reels"
        className="cinema-glass flex max-w-[calc(100vw-1.25rem)] items-center gap-1 rounded-2xl p-1.5 sm:max-w-none sm:gap-1.5 sm:p-2"
      >
        {/* Play / Pause Cinema Demo Toggle */}
        <button
          type="button"
          onClick={onToggleDemo}
          aria-label={demoPlaying ? 'Pause cinema demo' : 'Play cinema demo'}
          title={demoPlaying ? 'Pause Auto-Play Demo (Space)' : 'Play Auto-Play Demo (Space)'}
          className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-all cursor-pointer ${
            demoPlaying
              ? 'bg-[var(--accent)] text-white dark:text-slate-950'
              : 'bg-[var(--surface-subtle)] text-[var(--ink)] hover:bg-[var(--border)]'
          }`}
        >
          {demoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span className="hidden md:inline">{demoPlaying ? 'Demo On' : 'Demo Off'}</span>
        </button>

        <div className="mx-0.5 h-5 w-px bg-[var(--border)]" />

        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous screen"
          className="flex h-9 w-8 items-center justify-center rounded-xl text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)] cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1 overflow-x-auto">
          {CINEMA_REELS.map((reel) => {
            const isActive = reel.id === activeZone;
            return (
              <button
                key={reel.id}
                type="button"
                onClick={() => onSelectZone(reel.id)}
                className={`relative overflow-hidden rounded-xl px-2.5 py-2 text-xs font-medium transition-all cursor-pointer whitespace-nowrap sm:px-3.5 ${
                  isActive
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)] font-semibold ring-1 ring-[var(--accent)]/40'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                }`}
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  <span className="font-mono text-[10px] opacity-75">{reel.reelNumber}</span>
                  <span>{reel.shortLabel}</span>
                </span>

                {/* Live progress underline when Demo is active on this reel */}
                {isActive && demoPlaying && (
                  <span
                    className="absolute bottom-0 left-0 h-0.5 bg-[var(--accent)] transition-none"
                    style={{ width: `${Math.round(demoProgress * 100)}%` }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next screen"
          className="flex h-9 w-8 items-center justify-center rounded-xl text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)] cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}
