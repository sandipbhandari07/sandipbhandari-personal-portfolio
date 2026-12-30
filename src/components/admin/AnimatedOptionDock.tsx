import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';

export type DockAccent = 'teal' | 'rose' | 'sky' | 'amber';

export interface DockOptionItem {
  id: string;
  label: string;
  icon: LucideIcon;
  count?: number;
  accent?: DockAccent;
  dividerBefore?: boolean;
}

interface AnimatedOptionDockProps {
  items: DockOptionItem[];
  activeId: string;
  onSelect: (id: string) => void;
  size?: 'md' | 'sm';
  ariaLabel?: string;
}

interface PillBox {
  left: number;
  width: number;
  ready: boolean;
}

const ACTIVE_PILL_STYLES: Record<DockAccent, { bg: string; beam: string; beamV: string; icon: string; badge: string }> = {
  teal: {
    bg: 'bg-gradient-to-b from-teal-400/24 via-cyan-400/14 to-teal-500/18 border border-teal-400/45 shadow-[0_6px_22px_rgba(45,212,191,0.22),inset_0_1px_0_rgba(255,255,255,0.16)]',
    beam: 'bg-gradient-to-r from-transparent via-teal-300 to-transparent shadow-[0_0_10px_rgba(45,212,191,0.9)]',
    beamV: 'bg-gradient-to-b from-transparent via-teal-300 to-transparent shadow-[0_0_10px_rgba(45,212,191,0.9)]',
    icon: 'text-teal-300',
    badge: 'bg-teal-400/25 text-teal-100 ring-1 ring-teal-300/35',
  },
  sky: {
    bg: 'bg-gradient-to-b from-sky-400/24 via-blue-400/14 to-sky-500/18 border border-sky-400/45 shadow-[0_6px_22px_rgba(56,189,248,0.22),inset_0_1px_0_rgba(255,255,255,0.16)]',
    beam: 'bg-gradient-to-r from-transparent via-sky-300 to-transparent shadow-[0_0_10px_rgba(56,189,248,0.9)]',
    beamV: 'bg-gradient-to-b from-transparent via-sky-300 to-transparent shadow-[0_0_10px_rgba(56,189,248,0.9)]',
    icon: 'text-sky-300',
    badge: 'bg-sky-400/25 text-sky-100 ring-1 ring-sky-300/35',
  },
  amber: {
    bg: 'bg-gradient-to-b from-amber-400/24 via-orange-400/14 to-amber-500/18 border border-amber-400/45 shadow-[0_6px_22px_rgba(251,191,36,0.22),inset_0_1px_0_rgba(255,255,255,0.16)]',
    beam: 'bg-gradient-to-r from-transparent via-amber-300 to-transparent shadow-[0_0_10px_rgba(251,191,36,0.9)]',
    beamV: 'bg-gradient-to-b from-transparent via-amber-300 to-transparent shadow-[0_0_10px_rgba(251,191,36,0.9)]',
    icon: 'text-amber-300',
    badge: 'bg-amber-400/25 text-amber-100 ring-1 ring-amber-300/35',
  },
  rose: {
    bg: 'bg-gradient-to-b from-rose-500/32 via-red-500/20 to-rose-600/24 border border-rose-400/50 shadow-[0_6px_22px_rgba(244,63,94,0.28),inset_0_1px_0_rgba(255,255,255,0.18)]',
    beam: 'bg-gradient-to-r from-transparent via-rose-300 to-transparent shadow-[0_0_10px_rgba(251,113,133,0.95)]',
    beamV: 'bg-gradient-to-b from-transparent via-rose-300 to-transparent shadow-[0_0_10px_rgba(251,113,133,0.95)]',
    icon: 'text-rose-300',
    badge: 'bg-rose-400/30 text-rose-50 ring-1 ring-rose-300/40',
  },
};

export function AnimatedOptionDock({
  items,
  activeId,
  onSelect,
  size = 'md',
  ariaLabel = 'Admin section navigation',
}: AnimatedOptionDockProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [activePill, setActivePill] = useState<PillBox>({ left: 0, width: 0, ready: false });
  const [hoverPill, setHoverPill] = useState<PillBox & { visible: boolean }>({
    left: 0,
    width: 0,
    ready: false,
    visible: false,
  });

  const activeItem = items.find((i) => i.id === activeId) ?? items[0];
  const activeStyle = ACTIVE_PILL_STYLES[activeItem?.accent ?? 'teal'];

  const measureActive = useCallback(() => {
    const btn = btnRefs.current[activeId];
    if (!btn) return;
    setActivePill({
      left: btn.offsetLeft,
      width: btn.offsetWidth,
      ready: true,
    });
  }, [activeId]);

  useLayoutEffect(() => {
    measureActive();
    // Re-measure after fonts/layout settle
    const raf = requestAnimationFrame(measureActive);
    return () => cancelAnimationFrame(raf);
  }, [measureActive, items.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const ro = new ResizeObserver(() => measureActive());
    ro.observe(track);
    window.addEventListener('resize', measureActive);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureActive);
    };
  }, [measureActive]);

  // Smoothly center the active pill if horizontally overflowing on smaller screens
  useEffect(() => {
    const btn = btnRefs.current[activeId];
    const scroller = scrollRef.current;
    if (!btn || !scroller) return;
    if (scroller.scrollWidth > scroller.clientWidth + 4) {
      btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [activeId]);

  const handleHoverEnter = (id: string) => {
    const btn = btnRefs.current[id];
    if (!btn) return;
    setHoverPill({
      left: btn.offsetLeft,
      width: btn.offsetWidth,
      ready: true,
      visible: true,
    });
  };

  const isSmall = size === 'sm';

  return (
    <div
      ref={scrollRef}
      role="tablist"
      aria-label={ariaLabel}
      className="cinema-scroll flex w-full overflow-x-auto py-0.5"
    >
      <div
        ref={trackRef}
        onMouseLeave={() => setHoverPill((prev) => ({ ...prev, visible: false }))}
        className={`relative mx-auto flex w-max shrink-0 items-center rounded-2xl border border-white/12 bg-slate-950/80 shadow-[0_14px_36px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl ${
          isSmall ? 'gap-1 p-1.5' : 'gap-1 p-1.5'
        }`}
      >
        {/* Dynamic Gliding Hover Glass Pill */}
        <span
          aria-hidden="true"
          style={{
            transform: `translate3d(${hoverPill.left}px, 0, 0)`,
            width: `${hoverPill.width}px`,
            opacity: hoverPill.visible && hoverPill.ready ? 1 : 0,
          }}
          className="pointer-events-none absolute bottom-1.5 top-1.5 left-0 z-0 rounded-xl border border-white/10 bg-white/[0.07] transition-[transform,width,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
        />

        {/* Luminous Spring-Gliding Active Pill + Bottom Neon Laser Beam */}
        {activePill.ready && (
          <span
            aria-hidden="true"
            style={{
              transform: `translate3d(${activePill.left}px, 0, 0)`,
              width: `${activePill.width}px`,
            }}
            className={`pointer-events-none absolute bottom-1.5 top-1.5 left-0 z-0 rounded-xl transition-[transform,width,background-color,border-color,box-shadow] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${activeStyle.bg}`}
          >
            <span
              className={`absolute -bottom-px left-1/2 h-[2px] w-3/5 -translate-x-1/2 rounded-full ${activeStyle.beam}`}
            />
          </span>
        )}

        {/* Option Buttons (direct children of trackRef so offsetLeft is exact) */}
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeId;
          const style = ACTIVE_PILL_STYLES[item.accent ?? 'teal'];

          return (
            <Fragment key={item.id}>
              {item.dividerBefore && (
                <span
                  aria-hidden="true"
                  className="relative z-10 mx-1 hidden h-5 w-px shrink-0 bg-gradient-to-b from-transparent via-white/18 to-transparent sm:block"
                />
              )}
              <button
                ref={(el) => {
                  btnRefs.current[item.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                onMouseEnter={() => handleHoverEnter(item.id)}
                onFocus={() => handleHoverEnter(item.id)}
                onClick={() => onSelect(item.id)}
                className={`group relative z-10 flex shrink-0 items-center gap-2 rounded-xl font-semibold transition-all duration-200 active:scale-[0.96] cursor-pointer ${
                  isSmall ? 'h-9 px-3.5 text-xs' : 'h-10 px-3.5 text-xs'
                } ${
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    active
                      ? `${style.icon} scale-110`
                      : 'text-slate-500 group-hover:scale-110 group-hover:-translate-y-0.5 group-hover:text-slate-200'
                  }`}
                />
                <span className="whitespace-nowrap tracking-tight">{item.label}</span>
                {item.count !== undefined && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] leading-none transition-all duration-200 ${
                      active
                        ? style.badge
                        : 'bg-white/8 text-slate-400 group-hover:bg-white/14 group-hover:text-slate-200'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

export interface SidebarSection {
  groupLabel: string;
  items: DockOptionItem[];
}

interface VerticalGlassSidebarProps {
  sections: SidebarSection[];
  activeId: string;
  onSelect: (id: string) => void;
}

interface VerticalPillBox {
  top: number;
  height: number;
  ready: boolean;
}

/**
 * Grouped Left Sidebar with the exact same spring-gliding glassy active pill,
 * neon left beacon beam, and magnetic hover glass highlight — moving smoothly vertically!
 * On narrow screens (< md), switches to a clean no-scroll compact grid so nothing is hard to slide.
 */
export function VerticalGlassSidebar({
  sections,
  activeId,
  onSelect,
}: VerticalGlassSidebarProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [activePill, setActivePill] = useState<VerticalPillBox>({
    top: 0,
    height: 0,
    ready: false,
  });
  const [hoverPill, setHoverPill] = useState<VerticalPillBox & { visible: boolean }>({
    top: 0,
    height: 0,
    ready: false,
    visible: false,
  });

  const allItems = sections.flatMap((s) => s.items);
  const activeItem = allItems.find((i) => i.id === activeId) ?? allItems[0];
  const activeStyle = ACTIVE_PILL_STYLES[activeItem?.accent ?? 'teal'];

  const measureActive = useCallback(() => {
    const track = trackRef.current;
    const btn = btnRefs.current[activeId];
    if (!track || !btn) return;
    const trackRect = track.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    if (btnRect.height === 0) return;
    setActivePill({
      top: btnRect.top - trackRect.top,
      height: btnRect.height,
      ready: true,
    });
  }, [activeId]);

  useLayoutEffect(() => {
    measureActive();
    const raf = requestAnimationFrame(measureActive);
    return () => cancelAnimationFrame(raf);
  }, [measureActive, allItems.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const ro = new ResizeObserver(() => measureActive());
    ro.observe(track);
    window.addEventListener('resize', measureActive);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureActive);
    };
  }, [measureActive]);

  const handleHoverEnter = (id: string) => {
    const track = trackRef.current;
    const btn = btnRefs.current[id];
    if (!track || !btn) return;
    const trackRect = track.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    setHoverPill({
      top: btnRect.top - trackRect.top,
      height: btnRect.height,
      ready: true,
      visible: true,
    });
  };

  return (
    <nav
      aria-label="Admin Panel Sections"
      className="cinema-scroll shrink-0 border-b border-white/10 bg-slate-950/65 p-3 md:flex md:w-64 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r md:p-5"
    >
      {/* Mobile / Narrow: Clean No-Scroll Compact Grid (All options visible without sliding!) */}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 md:hidden">
        {allItems.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeId;
          const style = ACTIVE_PILL_STYLES[item.accent ?? 'teal'];
          return (
            <button
              key={`mob-${item.id}`}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`console-snappy flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold active:scale-[0.97] cursor-pointer ${
                active
                  ? `${style.bg} text-white`
                  : 'border border-white/6 bg-white/[0.03] text-slate-400 hover:bg-white/[0.07] hover:text-slate-100'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? style.icon : 'text-slate-500'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {item.count !== undefined && (
                <span
                  className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] leading-none ${
                    active ? style.badge : 'bg-white/8 text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Desktop: Vertically Centered Grouped Sidebar with Gliding Glassy Active & Hover Pills */}
      <div
        ref={trackRef}
        onMouseLeave={() => setHoverPill((prev) => ({ ...prev, visible: false }))}
        className="relative my-auto hidden flex-col gap-5 md:flex"
      >
        {/* Dynamic Gliding Hover Glass Pill */}
        <span
          aria-hidden="true"
          style={{
            transform: `translate3d(0, ${hoverPill.top}px, 0)`,
            height: `${hoverPill.height}px`,
            opacity: hoverPill.visible && hoverPill.ready ? 1 : 0,
          }}
          className="pointer-events-none absolute inset-x-0 top-0 z-0 rounded-xl border border-white/10 bg-white/[0.065] transition-[transform,height,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
        />

        {/* Luminous Spring-Gliding Active Glassy Pill + Vertical Left Neon Beam */}
        {activePill.ready && (
          <span
            aria-hidden="true"
            style={{
              transform: `translate3d(0, ${activePill.top}px, 0)`,
              height: `${activePill.height}px`,
            }}
            className={`pointer-events-none absolute inset-x-0 top-0 z-0 rounded-xl backdrop-blur-md transition-[transform,height,background-color,border-color,box-shadow] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${activeStyle.bg}`}
          >
            <span
              className={`absolute -left-px top-1/2 h-3/5 w-[2.5px] -translate-y-1/2 rounded-full ${activeStyle.beamV}`}
            />
          </span>
        )}

        {sections.map((sec) => (
          <div key={sec.groupLabel} className="relative z-10 flex flex-col gap-1">
            <p className="px-3 pb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
              {sec.groupLabel}
            </p>
            {sec.items.map((item) => {
              const Icon = item.icon;
              const active = item.id === activeId;
              const style = ACTIVE_PILL_STYLES[item.accent ?? 'teal'];
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    btnRefs.current[item.id] = el;
                  }}
                  type="button"
                  onMouseEnter={() => handleHoverEnter(item.id)}
                  onFocus={() => handleHoverEnter(item.id)}
                  onClick={() => onSelect(item.id)}
                  className={`group relative z-10 flex w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all duration-200 active:scale-[0.97] cursor-pointer ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        active
                          ? `${style.icon} scale-110`
                          : 'text-slate-500 group-hover:scale-110 group-hover:translate-x-0.5 group-hover:text-slate-200'
                      }`}
                    />
                    <span className="tracking-tight">{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-[10px] leading-none transition-all duration-200 ${
                        active
                          ? style.badge
                          : 'bg-white/8 text-slate-400 group-hover:bg-white/14 group-hover:text-slate-200'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}
