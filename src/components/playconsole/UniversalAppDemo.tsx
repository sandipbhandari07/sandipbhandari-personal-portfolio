import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Home,
  Info,
  Layers,
  Moon,
  Smartphone,
  Sparkles,
  Sun,
  UserCheck,
  Wifi,
  X,
} from 'lucide-react';
import type { PlayConsoleApp } from '@/data/portfolio';

interface UniversalAppDemoProps {
  app: PlayConsoleApp;
  developerStudio: string;
  onClose: () => void;
}

type SimTab = 'home' | 'screens' | 'features' | 'info';

/**
 * Universal Zero-Code Interactive Mobile Phone Simulator:
 * Automatically turns ANY app added in the Admin Panel (using its Logo, Banner,
 * Screenshots, Highlights, Version & Release Notes) into an interactive smartphone demo!
 */
export function UniversalAppDemo({
  app,
  developerStudio,
  onClose,
}: UniversalAppDemoProps) {
  const [phoneDark, setPhoneDark] = useState(true);
  const [tab, setTab] = useState<SimTab>('home');
  const [screenIdx, setScreenIdx] = useState(0);

  const shots = app.screenshots || [];
  const totalShots = shots.length;
  const safeIdx = totalShots > 0 ? screenIdx % totalShots : 0;
  const accent = app.accentColor || '#e11d48';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const cBg = phoneDark ? '#0d111a' : '#f8fafc';
  const cCard = phoneDark ? '#161d2b' : '#ffffff';
  const cSubtle = phoneDark ? '#1e2738' : '#f1f5f9';
  const cInk = phoneDark ? '#f8fafc' : '#0f172a';
  const cMuted = phoneDark ? '#94a3b8' : '#64748b';
  const cBorder = phoneDark ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.1)';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 backdrop-blur-xl animate-[fadeIn_220ms_ease-out] sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex flex-col items-center gap-3"
      >
        {/* Minimal Floating Top Control Bar (zero side text!) */}
        <div className="flex w-full max-w-[364px] items-center justify-between gap-2 px-1 text-xs text-white/90">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-950/70 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="truncate max-w-[180px]">{app.title} · Live</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white hover:bg-rose-600 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Close</span>
          </button>
        </div>

        {/* Realistic Interactive Smartphone Frame */}
        <div className="relative flex flex-col items-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-[60px] opacity-40 blur-3xl"
            style={{
              background: `radial-gradient(circle, ${accent}77, transparent 75%)`,
            }}
          />

          <div className="relative z-10 flex h-[710px] max-h-[86vh] w-[364px] max-w-[94vw] flex-col overflow-hidden rounded-[48px] border-[7px] border-slate-800 bg-slate-950 p-1.5 shadow-[0_32px_95px_rgba(0,0,0,0.75)] ring-1 ring-white/20">
            <div
              className="relative flex h-full w-full flex-col overflow-hidden rounded-[38px] transition-colors duration-300"
              style={{ backgroundColor: cBg, color: cInk }}
            >
              {/* Status Bar */}
              <div
                className="relative flex shrink-0 items-center justify-between px-6 pb-1.5 pt-2.5 text-[10px] font-bold"
                style={{ color: cInk }}
              >
                <span className="font-mono">9:41</span>
                <div className="h-4 w-22 rounded-full bg-black shadow-inner" />
                <span className="inline-flex items-center gap-1 font-mono">
                  <Wifi className="h-3 w-3 opacity-60" />
                  100%
                </span>
              </div>

              {/* In-Phone App Bar */}
              <div
                className="flex shrink-0 items-center justify-between border-b px-4 py-2"
                style={{ borderColor: cBorder }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {app.logoUrl ? (
                    <img
                      src={app.logoUrl}
                      alt={app.title}
                      className="h-7 w-7 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-black text-white"
                      style={{ backgroundColor: accent }}
                    >
                      {app.title.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold leading-tight" style={{ color: cInk }}>
                      {app.title}
                    </p>
                    <p className="truncate text-[9px]" style={{ color: cMuted }}>
                      {developerStudio} · v{app.version || '1.0.0'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPhoneDark((d) => !d)}
                  className="flex h-7 w-7 items-center justify-center rounded-full cursor-pointer"
                  style={{ backgroundColor: cSubtle, color: cInk }}
                >
                  {phoneDark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5" />}
                </button>
              </div>

              {/* Viewport */}
              <div className="cinema-scroll min-h-0 flex-1 overflow-y-auto px-3.5 py-3 space-y-3">
                {tab === 'home' && (
                  <>
                    {app.bannerUrl && (
                      <div className="overflow-hidden rounded-2xl border" style={{ borderColor: cBorder }}>
                        <img
                          src={app.bannerUrl}
                          alt={app.title}
                          className="h-32 w-full object-cover"
                        />
                      </div>
                    )}

                    <div
                      className="rounded-2xl border p-3.5 space-y-2"
                      style={{ backgroundColor: cCard, borderColor: cBorder }}
                    >
                      <span
                        className="inline-block rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold text-white"
                        style={{ backgroundColor: accent }}
                      >
                        {app.category} · {app.platform || 'Android'}
                      </span>
                      <h3 className="text-base font-extrabold" style={{ color: cInk }}>
                        {app.title}
                      </h3>
                      <p className="text-[11px] leading-relaxed" style={{ color: cMuted }}>
                        {app.shortDescription}
                      </p>
                    </div>

                    {totalShots > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] font-extrabold" style={{ color: cInk }}>
                            App Screens ({totalShots})
                          </p>
                          <button
                            type="button"
                            onClick={() => setTab('screens')}
                            className="text-[10px] font-bold cursor-pointer"
                            style={{ color: accent }}
                          >
                            Open Interactive View →
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {shots.slice(0, 3).map((s, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => {
                                setScreenIdx(i);
                                setTab('screens');
                              }}
                              className="aspect-[9/16] overflow-hidden rounded-xl border cursor-pointer"
                              style={{ borderColor: cBorder }}
                            >
                              <img src={s} alt="" className="h-full w-full object-cover" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {app.features.length > 0 && (
                      <div
                        className="rounded-2xl border p-3.5 space-y-2"
                        style={{ backgroundColor: cCard, borderColor: cBorder }}
                      >
                        <p className="text-[11px] font-extrabold" style={{ color: cInk }}>
                          Top Highlights
                        </p>
                        {app.features.slice(0, 3).map((f, i) => (
                          <p key={i} className="flex items-start gap-2 text-[11px]" style={{ color: cMuted }}>
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                            <span>{f}</span>
                          </p>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {tab === 'screens' && (
                  <div className="space-y-3">
                    {totalShots === 0 ? (
                      <div
                        className="rounded-2xl border p-6 text-center text-xs"
                        style={{ backgroundColor: cCard, borderColor: cBorder, color: cMuted }}
                      >
                        No screenshots uploaded for this app yet.
                      </div>
                    ) : (
                      <>
                        <div className="relative overflow-hidden rounded-2xl border bg-black" style={{ borderColor: cBorder }}>
                          <img
                            key={`u-shot-${safeIdx}`}
                            src={shots[safeIdx]}
                            alt={`${app.title} Screen ${safeIdx + 1}`}
                            className="console-screen-swap aspect-[9/16] w-full object-cover"
                          />
                        </div>
                        {totalShots > 1 && (
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => setScreenIdx((i) => (i - 1 + totalShots) % totalShots)}
                              className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer"
                              style={{ backgroundColor: cSubtle, color: cInk }}
                            >
                              <ChevronLeft className="h-3.5 w-3.5" />
                              <span>Prev</span>
                            </button>
                            <span className="font-mono text-[10px] font-bold" style={{ color: cMuted }}>
                              {safeIdx + 1} / {totalShots}
                            </span>
                            <button
                              type="button"
                              onClick={() => setScreenIdx((i) => (i + 1) % totalShots)}
                              className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-white cursor-pointer"
                              style={{ backgroundColor: accent }}
                            >
                              <span>Next</span>
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {tab === 'features' && (
                  <div className="space-y-2">
                    <p className="text-xs font-extrabold" style={{ color: cInk }}>
                      Key Capabilities ({app.features.length})
                    </p>
                    {app.features.length === 0 ? (
                      <p className="text-xs" style={{ color: cMuted }}>
                        {app.longDescription || app.shortDescription}
                      </p>
                    ) : (
                      app.features.map((feat, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2.5 rounded-2xl border p-3"
                          style={{ backgroundColor: cCard, borderColor: cBorder }}
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                          <p className="text-[11px] leading-relaxed" style={{ color: cInk }}>
                            {feat}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {tab === 'info' && (
                  <div className="space-y-3">
                    <div
                      className="rounded-2xl border p-3.5 space-y-2 text-[11px]"
                      style={{ backgroundColor: cCard, borderColor: cBorder }}
                    >
                      <p className="flex items-center gap-1.5 font-bold" style={{ color: cInk }}>
                        <UserCheck className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Developed by {app.developedBy || 'Sandip Bhandari'}</span>
                      </p>
                      <p style={{ color: cMuted }}>Studio: {developerStudio}</p>
                      <p style={{ color: cMuted }}>Version: v{app.version || '1.0.0'}</p>
                      {app.packageName && (
                        <p className="font-mono text-[10px]" style={{ color: cMuted }}>
                          {app.packageName}
                        </p>
                      )}
                      <p style={{ color: cMuted }}>{app.priceLabel || 'Free · Non-Commercial'}</p>
                    </div>

                    {app.releaseNotes && (
                      <div
                        className="rounded-2xl border p-3.5 space-y-1.5"
                        style={{ backgroundColor: cCard, borderColor: cBorder }}
                      >
                        <p className="font-mono text-[10px] font-bold uppercase" style={{ color: accent }}>
                          What&apos;s New
                        </p>
                        <p className="whitespace-pre-line text-[11px] leading-relaxed" style={{ color: cMuted }}>
                          {app.releaseNotes}
                        </p>
                      </div>
                    )}

                    {app.playStoreUrl && (
                      <a
                        href={app.playStoreUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white"
                      >
                        <Smartphone className="h-3.5 w-3.5" />
                        <span>Open on Google Play</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Tab Bar */}
              <nav
                className="grid shrink-0 grid-cols-4 border-t px-2 pb-3 pt-1.5"
                style={{ backgroundColor: cCard, borderColor: cBorder }}
              >
                {(
                  [
                    { id: 'home', label: 'Home', icon: Home },
                    { id: 'screens', label: 'Screens', icon: Layers },
                    { id: 'features', label: 'Features', icon: Sparkles },
                    { id: 'info', label: 'Info', icon: Info },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className="flex flex-col items-center gap-0.5 py-1 cursor-pointer"
                      style={{ color: active ? accent : cMuted }}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="text-[9px] font-bold">{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="flex shrink-0 justify-center pb-1.5" style={{ backgroundColor: cCard }}>
                <div className="h-1 w-28 rounded-full opacity-25" style={{ backgroundColor: cInk }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
