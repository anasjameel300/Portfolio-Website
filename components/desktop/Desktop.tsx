"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { useDesktopStore, type AppId } from "@/lib/desktop-store";
import { getWallpaper, type Wallpaper } from "@/lib/wallpapers";
import { APP_OBJECTS } from "./DesktopObject";
import AppIcon from "./AppIcon";
import DesktopWindow from "./DesktopWindow";
import WorkspaceApp from "./apps/WorkspaceApp";
import TerminalApp from "./apps/TerminalApp";
import ContactApp from "./apps/ContactApp";
import JournalApp from "./apps/JournalApp";
import ArchivesApp from "./apps/ArchivesApp";
import ExperimentsApp from "./apps/ExperimentsApp";
import MemoryApp from "./apps/MemoryApp";
import IdeasApp from "./apps/IdeasApp";
import GarageApp from "./apps/GarageApp";
import SettingsApp from "./apps/SettingsApp";
import DevToolsApp from "./apps/DevToolsApp";
import { useAmbientStore } from "@/lib/ambient-store";
import { ambientAudio } from "@/lib/ambient-audio";
import { StatusStrip, AudioControl, DevOverlay, AchievementToast } from "./Ambient";

/**
 * Act 8 — The Desktop.
 *
 * A digital workspace, not a fake OS. Japanese-inspired minimalism.
 * Wallpaper video background. Applications are tangible desk objects
 * resting on a shelf — never generic icons. Top navigation uses
 * purposeful menus: Workspace / Explore / Build / Radio / Settings.
 * Light glassmorphism floating windows with dark text.
 */

/* ——— App registry ——— */

interface AppDef {
  id: AppId;
  label: string;
  title: string;
  /** The real-world object illustration for this app. */
  Object: React.ComponentType<{ size?: number; className?: string }>;
}

const APPS: AppDef[] = [
  { id: "workspace", label: "Workspace", title: "Workspace", Object: APP_OBJECTS.workspace },
  { id: "terminal", label: "Terminal", title: "Terminal", Object: APP_OBJECTS.terminal },
  { id: "journal", label: "Journal", title: "Journal", Object: APP_OBJECTS.journal },
  { id: "contact", label: "Contact", title: "Contact", Object: APP_OBJECTS.contact },
  { id: "archives", label: "Archives", title: "Archives", Object: APP_OBJECTS.archives },
  { id: "experiments", label: "Experiments", title: "Experiments", Object: APP_OBJECTS.experiments },
  { id: "memory", label: "Memory", title: "Memory", Object: APP_OBJECTS.memory },
  { id: "ideas", label: "Ideas", title: "Ideas", Object: APP_OBJECTS.ideas },
  { id: "garage", label: "Garage", title: "Garage", Object: APP_OBJECTS.garage },
  { id: "settings", label: "Settings", title: "Settings", Object: APP_OBJECTS.settings },
  { id: "devtools", label: "Dev Tools", title: "Dev Tools", Object: APP_OBJECTS.devtools },
];

/** Core apps shown in the dock. */
const DOCK_APPS: AppId[] = ["workspace", "terminal", "journal", "contact"];
/** Secondary apps shown as desktop icons. */
const DESKTOP_APPS: AppId[] = ["archives", "experiments", "memory", "ideas", "garage", "settings", "devtools"];

/* ——— Window content renderer ——— */
function WindowContent({ app }: { app: AppDef }) {
  switch (app.id) {
    case "workspace":
      return <WorkspaceApp />;
    case "terminal":
      return <TerminalApp />;
    case "contact":
      return <ContactApp />;
    case "journal":
      return <JournalApp />;
    case "archives":
      return <ArchivesApp />;
    case "experiments":
      return <ExperimentsApp />;
    case "memory":
      return <MemoryApp />;
    case "ideas":
      return <IdeasApp />;
    case "garage":
      return <GarageApp />;
    case "settings":
      return <SettingsApp />;
    case "devtools":
      return <DevToolsApp />;
    default:
      return null;
  }
}

/* ——— Clock with format cycling ——— */
type ClockFormat = "12h" | "24h" | "12h-sec" | "24h-sec";
const CLOCK_FORMATS: ClockFormat[] = ["12h", "24h", "12h-sec", "24h-sec"];

function useClock(format: ClockFormat) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const hour12 = format.startsWith("12h");
      const showSec = format.endsWith("sec");
      setTime(
        now.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          second: showSec ? "2-digit" : undefined,
          hour12,
        }),
      );
    };
    update();
    const iv = setInterval(update, 1000);
    return () => clearInterval(iv);
  }, [format]);

  return time;
}

/* ——— Menu bar dropdown ——— */
interface MenuItem {
  label: string;
  action?: () => void;
  separator?: boolean;
}

interface MenuDef {
  label: string;
  items: MenuItem[];
}

function MenuDropdown({
  menu,
  isOpen,
  onToggle,
  onClose,
}: {
  menu: MenuDef;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen, onClose]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={onToggle}
        className={`rounded-md px-2 py-0.5 text-[11px] transition-colors ${
          isOpen ? "text-white" : "text-white/55 hover:bg-white/[0.06] hover:text-white/85"
        }`}
        style={isOpen ? { background: "var(--accent-soft)" } : undefined}
      >
        {menu.label}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97, transition: { duration: 0.12 } }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-full z-[200] mt-1 min-w-[180px] rounded-lg border border-white/[0.08] bg-[#1e2128]/95 p-1 shadow-2xl backdrop-blur-xl"
          >
            {menu.items.map((item, i) =>
              item.separator ? (
                <div key={i} className="mx-2 my-1 h-px bg-white/[0.08]" />
              ) : (
                <button
                  key={i}
                  onClick={() => {
                    item.action?.();
                    onClose();
                  }}
                  className="block w-full rounded-md px-3 py-1.5 text-left text-[11px] text-white/75 transition-colors hover:bg-white/[0.08] hover:text-white"
                >
                  {item.label}
                </button>
              ),
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ——— Weather panel ——— */
function WeatherPanel({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  const forecast = [
    { day: "Mon", temp: "19°", icon: "☀️" },
    { day: "Tue", temp: "17°", icon: "⛅" },
    { day: "Wed", temp: "16°", icon: "🌧️" },
    { day: "Thu", temp: "18°", icon: "⛅" },
    { day: "Fri", temp: "20°", icon: "☀️" },
  ];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: -4, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -4, scale: 0.97, transition: { duration: 0.12 } }}
      transition={{ duration: 0.15 }}
      className="absolute right-0 top-full z-[200] mt-1 w-[220px] rounded-xl border border-white/[0.08] bg-[#1e2128]/95 p-3.5 shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-white/80">Jamshedpur, IN</span>
        <span className="text-[10px] text-white/40">IST</span>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <span className="text-2xl">🌧️</span>
        <div>
          <p className="text-lg font-light text-white/90">18°C</p>
          <p className="text-[10px] text-white/45">Light rain · Humidity 74%</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-5 gap-1 border-t border-white/[0.06] pt-2.5">
        {forecast.map((f) => (
          <div key={f.day} className="text-center">
            <p className="text-[9px] text-white/40">{f.day}</p>
            <p className="mt-0.5 text-xs">{f.icon}</p>
            <p className="mt-0.5 text-[9px] text-white/60">{f.temp}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/* ——— Boot whisper — poetic onboarding moment ——— */
function BootWhisper({ visitCount }: { visitCount: number }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 5000);
    return () => clearTimeout(t);
  }, []);

  const isReturn = visitCount > 1;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 1.2 } }}
          transition={{ delay: 2.2, duration: 1.0 }}
          className="pointer-events-none absolute inset-0 z-[100] flex items-center justify-center"
        >
          <p className="text-[13px] font-light tracking-[0.2em] text-white/60">
            {isReturn ? `welcome back · visit #${visitCount}` : "the system is yours"}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ——— Desktop object (for non-shelf apps) ——— */
function DesktopIcon({ app, index }: { app: AppDef; index: number }) {
  const openWindow = useDesktopStore((s) => s.openWindow);
  const win = useDesktopStore((s) => s.windows[app.id]);
  const isOpen = !!win && !win.minimized;

  return (
    <motion.button
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 1.2 + index * 0.1, duration: 0.5 }}
      onClick={() => openWindow(app.id)}
      className={`group flex w-[76px] flex-col items-center gap-0 rounded-xl p-2 transition-colors hover:bg-white/[0.05] ${
        isOpen ? "bg-white/[0.03]" : ""
      }`}
    >
      {/* The tangible object — lifts gently on hover */}
      <div
        className={`relative flex items-end justify-center transition-all duration-300 ease-out group-hover:-translate-y-1 ${
          isOpen ? "opacity-100" : "opacity-85 group-hover:opacity-100"
        }`}
        style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.45))" }}
      >
        {/* Soft dark aura — guarantees legibility over any wallpaper */}
        <span className="object-aura pointer-events-none absolute -inset-2" />
        <app.Object size={42} />
      </div>
      {/* Contact shadow */}
      <span className="mt-[2px] h-[4px] w-6 rounded-[50%] bg-black/25 blur-[3px] transition-all duration-300 group-hover:w-5 group-hover:bg-black/15" />
      <span
        className={`mt-1.5 rounded-md bg-black/45 px-1.5 py-px text-[10.5px] font-medium backdrop-blur-[2px] transition-colors duration-300 ${
          isOpen ? "" : "text-white/85 group-hover:text-white"
        }`}
        style={isOpen ? { color: "var(--accent)" } : undefined}
      >
        {app.label}
      </span>
    </motion.button>
  );
}

/* ——— Wallpaper layer — crossfades between scenes ——— */
function VideoWallpaper({ src, calm }: { src: string; calm: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  // Calm mode pauses the ambient loop; motion mode resumes it.
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (calm) v.pause();
    else v.play().catch(() => {});
  }, [calm, src]);

  return (
    <motion.video
      ref={ref}
      autoPlay={!calm}
      muted
      loop
      playsInline
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.4, ease: "easeInOut" }}
      className="absolute inset-0 h-full w-full object-cover"
    >
      <source src={src} type="video/mp4" />
    </motion.video>
  );
}

function WallpaperLayer({ wallpaper, calm }: { wallpaper: Wallpaper; calm: boolean }) {
  return (
    <AnimatePresence initial={false}>
      {wallpaper.type === "video" ? (
        <VideoWallpaper key={wallpaper.id} src={wallpaper.src} calm={calm} />
      ) : (
        <motion.img
          key={wallpaper.id}
          src={wallpaper.src}
          alt=""
          draggable={false}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: "easeInOut" }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </AnimatePresence>
  );
}

/* ——— Main Desktop component ——— */
export default function Desktop() {
  const windows = useDesktopStore((s) => s.windows);
  const openWindow = useDesktopStore((s) => s.openWindow);
  const minimizeWindow = useDesktopStore((s) => s.minimizeWindow);
  const wallpaperId = useDesktopStore((s) => s.wallpaperId);
  const accentOverride = useDesktopStore((s) => s.accentOverride);
  const glassOpacity = useDesktopStore((s) => s.glassOpacity);
  const reducedMotion = useDesktopStore((s) => s.reducedMotion);
  const cycleWallpaper = useDesktopStore((s) => s.cycleWallpaper);

  /* ——— Ambient (living workspace) ——— */
  const visitCount = useAmbientStore((s) => s.visitCount);
  const appsOpened = useAmbientStore((s) => s.appsOpened);
  const achievementShown = useAmbientStore((s) => s.achievementShown);
  const devMode = useAmbientStore((s) => s.devMode);
  const registerVisit = useAmbientStore((s) => s.registerVisit);
  const markAppOpened = useAmbientStore((s) => s.markAppOpened);
  const setAchievementShown = useAmbientStore((s) => s.setAchievementShown);
  const toggleDevMode = useAmbientStore((s) => s.toggleDevMode);

  const wallpaper = getWallpaper(wallpaperId);
  const accent = accentOverride ?? wallpaper.accent;
  // Manual overrides derive their own soft glow; wallpapers ship one.
  const accentSoft = accentOverride ? `${accentOverride}73` : wallpaper.accentSoft;

  const [clockFormat, setClockFormat] = useState<ClockFormat>("12h");
  const [showWeather, setShowWeather] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [hinted, setHinted] = useState(false);
  const [showAchievement, setShowAchievement] = useState(false);
  const clock = useClock(clockFormat);

  // One-time hint animation for interactive elements after 3.2s.
  useEffect(() => {
    const t = setTimeout(() => setHinted(true), 3200);
    return () => clearTimeout(t);
  }, []);

  // Register the visit once on mount (drives the return-visit greeting).
  // Also cycle the wallpaper if it's a return visit.
  useEffect(() => {
    const ambientState = useAmbientStore.getState();
    if (ambientState.visitCount >= 1) {
      cycleWallpaper();
    }
    registerVisit();
  }, [registerVisit, cycleWallpaper]);

  // Wake the audio engine on the first gesture and sync stored preferences.
  useEffect(() => {
    const wake = () => {
      ambientAudio.ensure();
      const { audioMuted, audioScene } = useAmbientStore.getState();
      ambientAudio.setMuted(audioMuted);
      ambientAudio.setScene(audioScene);
      window.removeEventListener("pointerdown", wake);
    };
    window.addEventListener("pointerdown", wake);
    return () => window.removeEventListener("pointerdown", wake);
  }, []);

  // Record every app that has ever been opened (open-all achievement).
  useEffect(() => {
    Object.keys(windows).forEach((id) => markAppOpened(id));
  }, [windows, markAppOpened]);

  // Opened every app → achievement toast (once ever).
  useEffect(() => {
    const allOpened = APPS.every((a) => appsOpened.includes(a.id));
    if (allOpened && !achievementShown) {
      setAchievementShown();
      setShowAchievement(true);
      ambientAudio.playUi("achievement");
      const t = window.setTimeout(() => setShowAchievement(false), 4600);
      return () => window.clearTimeout(t);
    }
  }, [appsOpened, achievementShown, setAchievementShown]);

  // Logo × 5 → hidden dev mode.
  const logoClicks = useRef(0);
  const logoTimer = useRef<number | null>(null);
  const handleLogoClick = useCallback(() => {
    logoClicks.current += 1;
    if (logoTimer.current) window.clearTimeout(logoTimer.current);
    logoTimer.current = window.setTimeout(() => {
      logoClicks.current = 0;
    }, 1800);
    if (logoClicks.current >= 5) {
      logoClicks.current = 0;
      toggleDevMode();
      ambientAudio.playUi("achievement");
    }
  }, [toggleDevMode]);

  const cycleClockFormat = useCallback(() => {
    setClockFormat((prev) => {
      const idx = CLOCK_FORMATS.indexOf(prev);
      return CLOCK_FORMATS[(idx + 1) % CLOCK_FORMATS.length];
    });
  }, []);

  // Build menu definitions — every item performs a meaningful action.
  const menus: MenuDef[] = [
    {
      label: "Workspace",
      items: [
        { label: "New Window", action: () => openWindow("workspace") },
        { label: "Open Terminal", action: () => openWindow("terminal") },
        { separator: true, label: "" },
        { label: "Close Window", action: () => {
          const open = Object.values(windows).filter((w) => !w.minimized);
          if (open.length > 0) {
            const top = open.reduce((a, b) => (a.z > b.z ? a : b));
            useDesktopStore.getState().closeWindow(top.id);
          }
        }},
        { label: "Minimize All", action: () => {
          Object.values(windows).forEach((w) => {
            if (!w.minimized) minimizeWindow(w.id);
          });
        }},
      ],
    },
    {
      label: "Explore",
      items: [
        { label: "Archives", action: () => openWindow("archives") },
        { label: "Memory", action: () => openWindow("memory") },
        { label: "Ideas", action: () => openWindow("ideas") },
        { separator: true, label: "" },
        { label: "Journal", action: () => openWindow("journal") },
      ],
    },
    {
      label: "Build",
      items: [
        { label: "Experiments", action: () => openWindow("experiments") },
        { label: "Garage", action: () => openWindow("garage") },
        { label: "Developer Tools", action: () => openWindow("devtools") },
        { separator: true, label: "" },
        { label: "Terminal", action: () => openWindow("terminal") },
      ],
    },
    {
      label: "Radio",
      items: [
        { label: "Start Conversation", action: () => openWindow("contact") },
      ],
    },
    {
      label: "Settings",
      items: [
        { label: "Open Settings", action: () => openWindow("settings") },
        { separator: true, label: "" },
        { label: "Toggle Clock Format", action: cycleClockFormat },
        { label: "Weather Panel", action: () => setShowWeather((v) => !v) },
        { separator: true, label: "" },
        { label: "Enter Full Screen", action: () => {
          if (document.fullscreenElement) {
            document.exitFullscreen();
          } else {
            document.documentElement.requestFullscreen();
          }
        }},
      ],
    },
  ];

  const dockApps = APPS.filter((a) => DOCK_APPS.includes(a.id));
  const desktopApps = APPS.filter((a) => DESKTOP_APPS.includes(a.id));

  return (
    <MotionConfig reducedMotion={reducedMotion ? "always" : "never"}>
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.6, ease: "easeInOut" }}
      className="fixed inset-0 z-[130] flex flex-col overflow-hidden bg-[#1a1e24]"
      style={{
        "--accent": accent,
        "--accent-soft": accentSoft,
        "--glass-opacity": glassOpacity,
      } as React.CSSProperties}
    >
      {/* ——— Wallpaper background — crossfades on change ——— */}
      <WallpaperLayer wallpaper={wallpaper} calm={reducedMotion} />

      {/* Soft overlay */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(15,18,24,0.18) 0%, transparent 35%, transparent 70%, rgba(15,18,24,0.1) 100%)",
        }}
      />

      {/* ——— Top menu bar ——— */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
        className="desktop-menubar relative z-50 flex shrink-0 items-center justify-between px-4 py-[7px]"
      >
        {/* Left: logo + menus */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleLogoClick}
            title="anas.os"
            className="mr-2 flex cursor-pointer select-none items-center gap-1.5 rounded-md px-1 py-0.5 text-[11px] font-semibold tracking-wide text-white/90 transition-colors hover:bg-white/[0.06]"
          >
            <span
              className="h-1.5 w-1.5 rounded-full transition-colors duration-500"
              style={{ background: "var(--accent)", boxShadow: "0 0 7px var(--accent-soft)" }}
            />
            anas<span className="text-white/50">.os</span>
            {devMode && (
              <span className="rounded bg-emerald-400/20 px-1 py-px font-mono text-[7px] uppercase tracking-widest text-emerald-300">
                dev
              </span>
            )}
          </button>
          <nav className="hidden items-center gap-0.5 sm:flex">
            {menus.map((menu) => (
              <MenuDropdown
                key={menu.label}
                menu={menu}
                isOpen={openMenu === menu.label}
                onToggle={() => setOpenMenu(openMenu === menu.label ? null : menu.label)}
                onClose={() => setOpenMenu(null)}
              />
            ))}
          </nav>
        </div>

        {/* Right: system indicators */}
        <div className="flex items-center gap-3">
          {/* Ambient audio — mute always available */}
          <AudioControl />

          {/* Weather */}
          <div className="relative hidden sm:block">
            <motion.button
              onClick={() => setShowWeather((v) => !v)}
              initial={{ rotate: 0 }}
              animate={hinted ? { rotate: [0, -8, 8, -4, 0] } : {}}
              transition={{ duration: 0.6 }}
              className="flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] text-white/55 transition-colors hover:bg-white/[0.08] hover:text-white/80"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25" />
                <line x1="8" y1="16" x2="8" y2="20" />
                <line x1="12" y1="18" x2="12" y2="22" />
                <line x1="16" y1="16" x2="16" y2="20" />
              </svg>
              18°C
            </motion.button>
            <AnimatePresence>
              {showWeather && <WeatherPanel onClose={() => setShowWeather(false)} />}
            </AnimatePresence>
          </div>

          {/* Clock */}
          <motion.button
            onClick={cycleClockFormat}
            initial={{ scale: 1 }}
            animate={hinted ? { scale: [1, 1.08, 1] } : {}}
            transition={{ duration: 0.5 }}
            className="cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium tabular-nums text-white/75 transition-colors hover:bg-white/[0.08] hover:text-white"
            title="Click to change format"
          >
            {clock}
          </motion.button>
        </div>
      </motion.div>

      {/* ——— Desktop area — double-click empty space to cycle wallpaper ——— */}
      <div
        className="relative flex-1"
        onDoubleClick={(e) => {
          if (e.target === e.currentTarget) cycleWallpaper();
        }}
      >
        {/* Boot whisper */}
        <BootWhisper visitCount={visitCount} />

        {/* Ambient status strip (bottom-left) */}
        <StatusStrip />

        {/* Hidden dev-mode readout */}
        <DevOverlay />

        {/* Open-all-apps achievement */}
        <AchievementToast show={showAchievement} />

        {/* Desktop icons (left side) */}
        <div className="absolute left-3 top-4 flex flex-col gap-1">
          {desktopApps.map((app, i) => (
            <DesktopIcon key={app.id} app={app} index={i} />
          ))}
        </div>

        {/* Windows */}
        <AnimatePresence>
          {Object.values(windows).map((win) => {
            const app = APPS.find((a) => a.id === win.id);
            if (!app) return null;
            return (
              <DesktopWindow key={win.id} id={win.id} title={app.title}>
                <WindowContent app={app} />
              </DesktopWindow>
            );
          })}
        </AnimatePresence>
      </div>

      {/* ——— Bottom shelf — objects resting on a physical ledge ——— */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.9, ease: [0.25, 0.1, 0.25, 1] }}
        className="relative z-50 flex shrink-0 justify-center pb-6"
      >
        <div className="relative">
          {/* Objects row — bottom-aligned so everything rests on the ledge */}
          <div className="relative z-10 flex items-end gap-3 px-8 sm:gap-5">
            {dockApps.map((app, i) => (
              <AppIcon
                key={app.id}
                id={app.id}
                label={app.label}
                index={i}
                icon={<app.Object size={36} />}
              />
            ))}
          </div>
          {/* Shelf assembly: lit top surface + frosted front face */}
          <div className="absolute -left-3 -right-3 bottom-[-8px] z-0">
            <div className="shelf-top h-[3px] rounded-t-[5px]" />
            <div className="shelf-face h-[11px] rounded-b-[7px]" />
          </div>
          {/* Cast shadow the shelf throws on the wall below */}
          <div className="absolute -left-1 -right-1 bottom-[-16px] h-[10px] rounded-[50%] bg-black/35 blur-[7px]" />
        </div>
      </motion.div>
    </motion.div>
    </MotionConfig>
  );
}
