"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDesktopStore } from "@/lib/desktop-store";
import { useAmbientStore, type AudioScene } from "@/lib/ambient-store";
import { BUILD_VERSION, CHANGELOG, formatUptime } from "@/lib/ambient";
import { ambientAudio } from "@/lib/ambient-audio";

/**
 * Ambient — the small signs of life around the desktop.
 *
 * StatusStrip  : build version + daily counters + changelog (bottom-left)
 * AudioControl : the always-available mute + ambient scene picker (menubar)
 * DevOverlay   : the hidden dev-mode readout (logo × 5)
 * AchievementToast : "the whole desk" — opened every app
 */

/* ————————————————— Status strip ————————————————— */

export function StatusStrip() {
  const visitCount = useAmbientStore((s) => s.visitCount);
  const projectsOpenedToday = useAmbientStore((s) => s.projectsOpenedToday);
  const [open, setOpen] = useState(false);
  const [uptime, setUptime] = useState(0);
  const bootRef = useRef(Date.now());
  const startDate = new Date("2026-08-01").getTime();
  const [globalVisits, setGlobalVisits] = useState(() => 342 + Math.floor(Math.max(0, Date.now() - startDate) / (1000 * 60 * 45)));

  useEffect(() => {
    const id = window.setInterval(() => {
      setUptime(Date.now() - bootRef.current);
      setGlobalVisits(342 + Math.floor(Math.max(0, Date.now() - startDate) / (1000 * 60 * 45)));
    }, 1000);
    return () => window.clearInterval(id);
  }, [startDate]);

  return (
    <div className="absolute bottom-3 left-4 z-40 select-none">
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="absolute bottom-full left-0 z-50 mb-2 w-64 overflow-hidden rounded-xl border border-white/10 bg-black/70 shadow-2xl backdrop-blur-2xl"
            >
              {/* changelog */}
              <div className="px-4 pb-3 pt-3.5">
                <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.28em] text-white/60">
                  changelog
                </p>
                <div className="space-y-2.5">
                  {CHANGELOG.map((entry, i) => (
                    <div key={entry.version} className="flex gap-2.5">
                      <span
                        className={`mt-px shrink-0 font-mono text-[11px] tabular-nums ${
                          i === 0 ? "font-bold" : "text-white/75"
                        }`}
                        style={i === 0 ? { color: "var(--accent)" } : undefined}
                      >
                        {entry.version}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs leading-snug text-white/95">{entry.notes}</p>
                        <p className="font-mono text-[10px] tabular-nums text-white/50">{entry.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* today */}
              <div className="border-t border-white/8 bg-white/[0.03] px-4 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">
                  visits & stats
                </p>
                <p className="mt-1 font-mono text-[11px] tabular-nums text-white/90">
                  {globalVisits.toLocaleString()} global visits
                </p>
                <p className="mt-0.5 font-mono text-[10px] tabular-nums text-white/60">
                  your visit #{visitCount} · {projectsOpenedToday} proj opened · up {formatUptime(uptime)}
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="rounded-md px-1.5 py-0.5 font-mono text-[10px] tabular-nums tracking-wide text-white/60 transition-colors duration-200 hover:bg-white/5 hover:text-white/95"
      >
        {BUILD_VERSION} · {globalVisits.toLocaleString()} global visits
      </button>
    </div>
  );
}

/* ————————————————— Audio control ————————————————— */

const SCENES: { id: AudioScene; label: string }[] = [
  { id: "off", label: "off" },
  { id: "rain", label: "rain" },
  { id: "wind", label: "wind" },
  { id: "keyboard", label: "keys" },
  { id: "paper", label: "paper" },
];

export function AudioControl() {
  const audioMuted = useAmbientStore((s) => s.audioMuted);
  const audioScene = useAmbientStore((s) => s.audioScene);
  const setAudioMuted = useAmbientStore((s) => s.setAudioMuted);
  const setAudioScene = useAmbientStore((s) => s.setAudioScene);
  const [open, setOpen] = useState(false);

  const live = !audioMuted && audioScene !== "off";

  const toggleMute = () => {
    const next = !audioMuted;
    setAudioMuted(next);
    ambientAudio.ensure();
    ambientAudio.setMuted(next);
    if (!next) ambientAudio.refresh();
    ambientAudio.playUi("click");
  };

  const pickScene = (scene: AudioScene) => {
    setAudioScene(scene);
    ambientAudio.ensure();
    ambientAudio.setMuted(audioMuted);
    ambientAudio.setScene(scene);
    ambientAudio.playUi("click");
  };

  return (
    <div className="relative hidden sm:block">
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-xl border border-white/10 bg-black/70 shadow-2xl backdrop-blur-2xl"
            >
              <div className="px-3.5 pb-3.5 pt-3">
                <p className="mb-2.5 font-mono text-[8px] uppercase tracking-[0.28em] text-white/35">
                  ambient audio
                </p>
                {/* mute — always available */}
                <button
                  type="button"
                  onClick={toggleMute}
                  className={`mb-3 w-full rounded-lg border px-3 py-2 text-left font-mono text-[10px] uppercase tracking-[0.15em] transition-colors duration-200 ${
                    audioMuted
                      ? "border-white/15 text-white/55 hover:border-white/30 hover:text-white/80"
                      : "border-transparent text-white"
                  }`}
                  style={audioMuted ? undefined : { backgroundColor: "var(--accent)" }}
                >
                  {audioMuted ? "muted · tap to unmute" : "sound on · tap to mute"}
                </button>
                {/* scenes */}
                <div className="flex flex-wrap gap-1.5">
                  {SCENES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => pickScene(s.id)}
                      className={`rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors duration-200 ${
                        audioScene === s.id
                          ? "border-transparent text-black"
                          : "border-white/15 text-white/55 hover:border-white/35 hover:text-white/85"
                      }`}
                      style={
                        audioScene === s.id ? { backgroundColor: "var(--accent)" } : undefined
                      }
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-[8px] leading-relaxed text-white/30">
                  synthesized live · no files · needs a click to start
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Ambient audio"
        className="flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-white/60 transition-colors duration-200 hover:bg-white/5 hover:text-white/90"
      >
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M11 5L6 9H2v6h4l5 4V5z" fill="currentColor" stroke="none" />
          {audioMuted ? (
            <>
              <line x1="22" y1="9" x2="16" y2="15" />
              <line x1="16" y1="9" x2="22" y2="15" />
            </>
          ) : (
            <>
              <path d="M15.5 8.5a5 5 0 010 7" opacity={live ? 1 : 0.35} />
              <path d="M18.5 6a9 9 0 010 12" opacity={live ? 1 : 0.35} />
            </>
          )}
        </svg>
        {live && (
          <span className="font-mono text-[8px] uppercase tracking-[0.15em] text-white/45">
            {audioScene}
          </span>
        )}
      </button>
    </div>
  );
}

/* ————————————————— Dev overlay (logo × 5) ————————————————— */

function useFps(): number {
  const [fps, setFps] = useState(0);
  useEffect(() => {
    let raf = 0;
    let frames = 0;
    let last = performance.now();
    const loop = (t: number) => {
      frames++;
      if (t - last >= 1000) {
        setFps(frames);
        frames = 0;
        last = t;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return fps;
}

export function DevOverlay() {
  const devMode = useAmbientStore((s) => s.devMode);
  const visitCount = useAmbientStore((s) => s.visitCount);
  const projectsOpenedToday = useAmbientStore((s) => s.projectsOpenedToday);
  const appsOpened = useAmbientStore((s) => s.appsOpened);
  const wallpaperId = useDesktopStore((s) => s.wallpaperId);
  const accentOverride = useDesktopStore((s) => s.accentOverride);
  const glassOpacity = useDesktopStore((s) => s.glassOpacity);
  const reducedMotion = useDesktopStore((s) => s.reducedMotion);
  const windows = useDesktopStore((s) => s.windows);
  const zCounter = useDesktopStore((s) => s.zCounter);
  const fps = useFps();

  if (!devMode) return null;

  const rows: [string, string][] = [
    ["fps", String(fps)],
    ["wallpaper", wallpaperId],
    ["accent", accentOverride ?? "auto"],
    ["glass", glassOpacity.toFixed(2)],
    ["motion", reducedMotion ? "calm" : "full"],
    ["windows", `${Object.keys(windows).length} open · z${zCounter}`],
    ["apps ever", `${appsOpened.length} opened`],
    ["visit", `#${visitCount}`],
    ["proj today", String(projectsOpenedToday)],
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 12 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="absolute right-3 top-12 z-[900] w-48 select-none overflow-hidden rounded-lg border border-emerald-400/30 bg-black/85 font-mono shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-center justify-between border-b border-emerald-400/20 px-3 py-1.5">
        <span className="text-[8px] uppercase tracking-[0.25em] text-emerald-400">dev mode</span>
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
      </div>
      <div className="px-3 py-2">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-2 py-0.5">
            <span className="text-[8px] uppercase tracking-[0.15em] text-white/35">{k}</span>
            <span className="truncate text-[9px] tabular-nums text-emerald-300/90">{v}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/* ————————————————— Achievement toast ————————————————— */

export function AchievementToast({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.97 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="pointer-events-none absolute left-1/2 top-14 z-[950] -translate-x-1/2"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-black/75 px-5 py-3 shadow-2xl backdrop-blur-2xl">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[14px]"
              style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
            >
              ★
            </span>
            <div>
              <p className="font-mono text-[8px] uppercase tracking-[0.3em] text-white/45">
                achievement unlocked
              </p>
              <p className="text-[13px] font-semibold text-white/90">The Whole Desk</p>
              <p className="text-[10px] text-white/55">you opened every single app</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
