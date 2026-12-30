import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface GlassSelectOption {
  value: string;
  label: string;
  subtitle?: string;
  dotClass?: string;
  icon?: ReactNode;
}

interface AdminGlassSelectProps {
  value: string;
  options: GlassSelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  accent?: 'teal' | 'rose' | 'emerald' | 'amber' | 'sky';
  searchable?: boolean;
  searchPlaceholder?: string;
  ariaLabel?: string;
}

interface MenuPosition {
  top: number;
  left: number;
  width: number;
  openUp: boolean;
  maxHeight: number;
}

const ACCENT_MAP = {
  teal: {
    ring: 'border-teal-400/70 shadow-[0_0_0_3px_rgba(45,212,191,0.15)]',
    chevron: 'text-teal-300',
    activeItem: 'bg-teal-400/16 text-teal-100 ring-1 ring-teal-400/35',
    check: 'text-teal-300',
    beam: 'from-transparent via-teal-400/75 to-transparent',
  },
  rose: {
    ring: 'border-rose-400/70 shadow-[0_0_0_3px_rgba(244,63,94,0.16)]',
    chevron: 'text-rose-300',
    activeItem: 'bg-rose-500/18 text-rose-100 ring-1 ring-rose-400/40',
    check: 'text-rose-300',
    beam: 'from-transparent via-rose-400/80 to-transparent',
  },
  emerald: {
    ring: 'border-emerald-400/70 shadow-[0_0_0_3px_rgba(16,185,129,0.16)]',
    chevron: 'text-emerald-300',
    activeItem: 'bg-emerald-500/18 text-emerald-100 ring-1 ring-emerald-400/40',
    check: 'text-emerald-300',
    beam: 'from-transparent via-emerald-400/80 to-transparent',
  },
  amber: {
    ring: 'border-amber-400/70 shadow-[0_0_0_3px_rgba(251,191,36,0.16)]',
    chevron: 'text-amber-300',
    activeItem: 'bg-amber-500/18 text-amber-100 ring-1 ring-amber-400/40',
    check: 'text-amber-300',
    beam: 'from-transparent via-amber-400/80 to-transparent',
  },
  sky: {
    ring: 'border-sky-400/70 shadow-[0_0_0_3px_rgba(56,189,248,0.16)]',
    chevron: 'text-sky-300',
    activeItem: 'bg-sky-500/18 text-sky-100 ring-1 ring-sky-400/40',
    check: 'text-sky-300',
    beam: 'from-transparent via-sky-400/80 to-transparent',
  },
} as const;

/**
 * Custom Futuristic Frosted-Glass Select Dropdown for the entire Admin Panel.
 * - Pixel-aligned with .admin-input fields via Portal positioning (never clipped by overflow-hidden)
 * - Auto-flips upward cleanly when near the bottom of the viewport
 * - Magnetic gliding hover highlight + spring-animated open + keyboard navigation + optional search
 */
export function AdminGlassSelect({
  value,
  options,
  onChange,
  placeholder = 'Select an option',
  accent = 'teal',
  searchable,
  searchPlaceholder = 'Filter options...',
  ariaLabel,
}: AdminGlassSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [pos, setPos] = useState<MenuPosition | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number>(-1);
  const [hoverBox, setHoverBox] = useState({ top: 0, height: 0, visible: false });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const optRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const showSearch = searchable ?? options.length > 8;
  const styles = ACCENT_MAP[accent];

  const selectedOption = useMemo(
    () => options.find((o) => o.value === value) ?? null,
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.subtitle && o.subtitle.toLowerCase().includes(q)),
    );
  }, [options, query]);

  const computePosition = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 14;
    const spaceAbove = rect.top - 14;
    const desired = Math.min(310, Math.max(150, options.length * 46 + (showSearch ? 56 : 16)));
    const openUp = spaceBelow < Math.min(220, desired) && spaceAbove > spaceBelow;
    const maxHeight = Math.max(140, Math.min(310, openUp ? spaceAbove : spaceBelow));

    setPos({
      top: openUp ? rect.top - 8 : rect.bottom + 8,
      left: rect.left,
      width: rect.width,
      openUp,
      maxHeight,
    });
  }, [options.length, showSearch]);

  useLayoutEffect(() => {
    if (!open) return;
    computePosition();
  }, [open, computePosition]);

  // Run ONCE only when the dropdown opens (never re-runs on mouse hover or scroll!)
  useEffect(() => {
    if (!open) {
      setQuery('');
      setHoverBox((prev) => ({ ...prev, visible: false }));
      return;
    }

    const raf = requestAnimationFrame(() => {
      if (showSearch) searchInputRef.current?.focus();
      const selIdx = options.findIndex((o) => o.value === value);
      if (selIdx >= 0) {
        setHoverIdx(selIdx);
        optRefs.current[selIdx]?.scrollIntoView({ block: 'nearest' });
      }
    });

    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Reposition on window resize / outer scroll (explicitly ignoring inner dropdown scroll!)
  useEffect(() => {
    if (!open) return;

    const onResize = () => computePosition();
    const onScroll = (e: Event) => {
      if (menuRef.current?.contains(e.target as Node)) return;
      computePosition();
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, true);
    document.addEventListener('mousedown', onPointerDown);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll, true);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [open, computePosition]);

  // Keyboard navigation inside open menu
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHoverIdx((prev) => {
          const next = filteredOptions.length === 0 ? -1 : (prev + 1) % filteredOptions.length;
          if (next >= 0) optRefs.current[next]?.scrollIntoView({ block: 'nearest' });
          return next;
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHoverIdx((prev) => {
          const next =
            filteredOptions.length === 0
              ? -1
              : (prev - 1 + filteredOptions.length) % filteredOptions.length;
          if (next >= 0) optRefs.current[next]?.scrollIntoView({ block: 'nearest' });
          return next;
        });
      } else if (e.key === 'Enter' && hoverIdx >= 0 && filteredOptions[hoverIdx]) {
        e.preventDefault();
        onChange(filteredOptions[hoverIdx].value);
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, filteredOptions, hoverIdx, onChange]);

  // Smoothly glide hover pill when keyboard or mouse moves across options
  useEffect(() => {
    if (!open || hoverIdx < 0) return;
    const optEl = optRefs.current[hoverIdx];
    const listEl = listRef.current;
    if (!optEl || !listEl) return;
    setHoverBox({
      top: optEl.offsetTop,
      height: optEl.offsetHeight,
      visible: true,
    });
  }, [open, hoverIdx, filteredOptions.length]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((v) => !v)}
        className={`group flex h-[2.7rem] w-full items-center justify-between gap-2.5 rounded-[0.85rem] border bg-slate-900/85 px-3.5 text-left text-[0.8125rem] text-slate-100 outline-none transition-all duration-200 cursor-pointer ${
          open
            ? `${styles.ring} bg-slate-900/98`
            : 'border-white/11 hover:border-white/22 hover:bg-slate-900/95'
        }`}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2.5">
          {selectedOption?.dotClass && (
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${selectedOption.dotClass} shadow-[0_0_8px_currentColor]`}
            />
          )}
          {selectedOption?.icon && (
            <span className="flex shrink-0 items-center text-slate-300">
              {selectedOption.icon}
            </span>
          )}
          <span
            className={`truncate font-medium ${
              selectedOption ? 'text-slate-100' : 'text-slate-500'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>

        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open
              ? `rotate-180 ${styles.chevron}`
              : 'text-slate-400 group-hover:translate-y-0.5 group-hover:text-slate-200'
          }`}
        />
      </button>

      {open &&
        pos &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            onWheel={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: pos.top,
              left: pos.left,
              width: pos.width,
              transform: pos.openUp ? 'translateY(-100%)' : 'none',
              zIndex: 120,
            }}
            className={`overflow-hidden rounded-2xl border border-white/14 bg-[#081020]/96 text-slate-100 shadow-[0_24px_70px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.09)] backdrop-blur-2xl ${
              pos.openUp ? 'admin-select-pop-up' : 'admin-select-pop-down'
            }`}
          >
            {/* Subtle top accent laser line */}
            <div
              aria-hidden="true"
              className={`h-[1.5px] w-full bg-gradient-to-r ${styles.beam}`}
            />

            {showSearch && (
              <div className="border-b border-white/10 p-2.5">
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setHoverIdx(0);
                    }}
                    placeholder={searchPlaceholder}
                    className="h-9 w-full rounded-xl border border-white/10 bg-slate-950/80 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-teal-400/60"
                  />
                </div>
              </div>
            )}

            <div
              ref={listRef}
              onMouseLeave={() => setHoverBox((prev) => ({ ...prev, visible: false }))}
              style={{ maxHeight: pos.maxHeight - (showSearch ? 56 : 0) }}
              className="cinema-scroll relative overflow-y-auto overscroll-contain p-1.5"
            >
              {/* Magnetic Gliding Glass Hover Pill */}
              <span
                aria-hidden="true"
                style={{
                  transform: `translate3d(0, ${hoverBox.top}px, 0)`,
                  height: `${hoverBox.height}px`,
                  opacity: hoverBox.visible ? 1 : 0,
                }}
                className="pointer-events-none absolute inset-x-1.5 top-0 z-0 rounded-xl border border-white/10 bg-white/[0.07] transition-[transform,height,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />

              {filteredOptions.length === 0 ? (
                <p className="px-3 py-5 text-center text-xs text-slate-400">
                  No matching options
                </p>
              ) : (
                filteredOptions.map((opt, idx) => {
                  const isSelected = opt.value === value;
                  return (
                    <button
                      key={`${opt.value}-${idx}`}
                      ref={(el) => {
                        optRefs.current[idx] = el;
                      }}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setHoverIdx(idx)}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                        triggerRef.current?.focus();
                      }}
                      className={`group relative z-10 flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                        isSelected
                          ? styles.activeItem
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <span className="flex min-w-0 flex-1 items-center gap-2.5">
                        {opt.dotClass && (
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${opt.dotClass} ${
                              isSelected ? 'animate-pulse' : ''
                            }`}
                          />
                        )}
                        {opt.icon && (
                          <span className="flex shrink-0 items-center transition-transform duration-200 group-hover:scale-110">
                            {opt.icon}
                          </span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold">
                            {opt.label}
                          </span>
                          {opt.subtitle && (
                            <span className="mt-0.5 block truncate text-[10px] text-slate-400">
                              {opt.subtitle}
                            </span>
                          )}
                        </span>
                      </span>

                      {isSelected && (
                        <Check className={`h-3.5 w-3.5 shrink-0 ${styles.check}`} />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
