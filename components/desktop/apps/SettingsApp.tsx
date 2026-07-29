"use client";

import { motion } from "framer-motion";
import { useDesktopStore } from "@/lib/desktop-store";
import { WALLPAPERS, getWallpaper } from "@/lib/wallpapers";

/**
 * Settings — workspace customization.
 *
 * Personality: pocket tool kit. Clean utility panel, small-caps labels,
 * hairline dividers, tactile controls. No decoration without purpose.
 * Everything persists locally.
 */

const ACCENT_SWATCHES = [
  { color: "#f0b262", name: "Amber" },
  { color: "#e0685c", name: "Lantern" },
  { color: "#4fc3c7", name: "Lake" },
  { color: "#a78bda", name: "Wisteria" },
  { color: "#7db3e8", name: "Rain" },
  { color: "#9dc08b", name: "Moss" },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
      {children}
    </p>
  );
}

export default function SettingsApp() {
  const wallpaperId = useDesktopStore((s) => s.wallpaperId);
  const accentOverride = useDesktopStore((s) => s.accentOverride);
  const glassOpacity = useDesktopStore((s) => s.glassOpacity);
  const reducedMotion = useDesktopStore((s) => s.reducedMotion);
  const setWallpaper = useDesktopStore((s) => s.setWallpaper);
  const setAccentOverride = useDesktopStore((s) => s.setAccentOverride);
  const setGlassOpacity = useDesktopStore((s) => s.setGlassOpacity);
  const setReducedMotion = useDesktopStore((s) => s.setReducedMotion);

  const active = getWallpaper(wallpaperId);
  const accent = accentOverride ?? active.accent;

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#f7f6f3] text-zinc-800">
      <div className="flex flex-col gap-5 p-5">
        {/* ——— Wallpaper ——— */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between">
            <SectionLabel>Wallpaper</SectionLabel>
            <span className="text-[9px] text-zinc-400">double-click desktop to cycle</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {WALLPAPERS.map((w) => {
              const isActive = w.id === wallpaperId;
              return (
                <button
                  key={w.id}
                  onClick={() => setWallpaper(w.id)}
                  className={`group relative aspect-video overflow-hidden rounded-md border text-left transition-all duration-200 ${
                    isActive
                      ? "border-transparent shadow-md ring-2 ring-offset-1 ring-offset-[#f7f6f3]"
                      : "border-zinc-200 opacity-80 hover:opacity-100 hover:shadow-sm"
                  }`}
                  style={isActive ? ({ "--tw-ring-color": accent } as React.CSSProperties) : undefined}
                  title={w.name}
                >
                  {w.thumb ? (
                    <img
                      src={w.thumb}
                      alt={w.name}
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    /* Local video — stylized preview tile */
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2a3550] via-[#4a3a55] to-[#8a5a4a]">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="rgba(255,255,255,0.85)">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                  )}
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-1.5 pb-0.5 pt-3 text-[8px] font-medium text-white/90">
                    {w.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="h-px bg-zinc-200/80" />

        {/* ——— Accent ——— */}
        <section className="flex flex-col gap-2.5">
          <SectionLabel>Accent</SectionLabel>
          <div className="flex items-center gap-2">
            {/* Match wallpaper */}
            <button
              onClick={() => setAccentOverride(null)}
              className={`flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-medium transition-all duration-200 ${
                accentOverride === null
                  ? "border-zinc-300 bg-white text-zinc-700 shadow-sm"
                  : "border-zinc-200 text-zinc-400 hover:border-zinc-300 hover:text-zinc-600"
              }`}
              title="Use the wallpaper's own accent"
            >
              <span
                className="h-3 w-3 rounded-full"
                style={{ background: active.accent }}
              />
              Match wallpaper
            </button>

            <span className="mx-0.5 h-4 w-px bg-zinc-200" />

            {ACCENT_SWATCHES.map((s) => {
              const isActive = accentOverride === s.color;
              return (
                <button
                  key={s.color}
                  onClick={() => setAccentOverride(isActive ? null : s.color)}
                  className={`h-6 w-6 rounded-full border transition-all duration-200 ${
                    isActive
                      ? "scale-110 border-white shadow-[0_0_0_2px_rgba(0,0,0,0.25)]"
                      : "border-black/10 hover:scale-105"
                  }`}
                  style={{ background: s.color }}
                  title={s.name}
                />
              );
            })}
          </div>
        </section>

        <div className="h-px bg-zinc-200/80" />

        {/* ——— Glass ——— */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between">
            <SectionLabel>Window glass</SectionLabel>
            <span className="font-mono text-[10px] tabular-nums text-zinc-400">
              {Math.round(glassOpacity * 100)}%
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[9px] text-zinc-400">Clear</span>
            <input
              type="range"
              min={0.55}
              max={0.95}
              step={0.01}
              value={glassOpacity}
              onChange={(e) => setGlassOpacity(parseFloat(e.target.value))}
              className="glass-slider h-1 flex-1 cursor-pointer appearance-none rounded-full bg-zinc-200"
              style={{ accentColor: accent }}
            />
            <span className="text-[9px] text-zinc-400">Frosted</span>
          </div>
        </section>

        <div className="h-px bg-zinc-200/80" />

        {/* ——— Motion ——— */}
        <section className="flex items-center justify-between">
          <div>
            <SectionLabel>Reduced motion</SectionLabel>
            <p className="mt-1 text-[10px] text-zinc-400">Calms all animation across the workspace</p>
          </div>
          <button
            onClick={() => setReducedMotion(!reducedMotion)}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${
              reducedMotion ? "" : "bg-zinc-200"
            }`}
            style={reducedMotion ? { background: accent } : undefined}
            role="switch"
            aria-checked={reducedMotion}
          >
            <motion.span
              layout
              transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ${
                reducedMotion ? "left-[22px]" : "left-0.5"
              }`}
            />
          </button>
        </section>

        <p className="pb-1 text-center text-[9px] tracking-wide text-zinc-300">
          preferences persist locally
        </p>
      </div>
    </div>
  );
}
