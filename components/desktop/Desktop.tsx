"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDesktopStore, type AppId } from "@/lib/desktop-store";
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

/**
 * Act 8 — The Desktop.
 *
 * A genuine custom OS environment. Japanese-inspired minimalism.
 * Wallpaper video background. Top menu bar with functional dropdowns.
 * Bottom dock with core apps. Desktop icons for secondary apps.
 * Light glassmorphism floating windows with dark text.
 */

/* ——— App registry ——— */

interface AppDef {
  id: AppId;
  label: string;
  title: string;
  icon: React.ReactNode;
}

const iconProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const APPS: AppDef[] = [
  {
    id: "workspace",
    label: "Workspace",
    title: "Workspace",
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    id: "terminal",
    label: "Terminal",
    title: "Terminal",
    icon: (
      <svg {...iconProps}>
        <polyline points="4 17 10 11 4 5" />
        <line x1="12" y1="19" x2="20" y2="19" />
      </svg>
    ),
  },
  {
    id: "journal",
    label: "Journal",
    title: "Journal",
    icon: (
      <svg {...iconProps}>
        <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
  },
  {
    id: "contact",
    label: "Contact",
    title: "Contact",
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="4" />
        <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94" />
      </svg>
    ),
  },
  {
    id: "archives",
    label: "Archives",
    title: "Archives",
    icon: (
      <svg {...iconProps}>
        <path d="M21 8v13H3V8M1 3h22v5H1zM10 12h4" />
      </svg>
    ),
  },
  {
    id: "experiments",
    label: "Experiments",
    title: "Experiments",
    icon: (
      <svg {...iconProps}>
        <path d="M9 3h6M10 3v6.3L4.7 18.1A2 2 0 0 0 6.4 21h11.2a2 2 0 0 0 1.7-2.9L14 9.3V3" />
        <path d="M7 15h10" />
      </svg>
    ),
  },
  {
    id: "memory",
    label: "Memory",
    title: "Memory",
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
  {
    id: "ideas",
    label: "Ideas",
    title: "Ideas",
    icon: (
      <svg {...iconProps}>
        <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.5.4.8 1 .9 1.6l.1.7h6l.1-.7c.1-.6.4-1.2.9-1.6A7 7 0 0 0 12 2z" />
      </svg>
    ),
  },
  {
    id: "garage",
    label: "Garage",
    title: "Garage",
    icon: (
      <svg {...iconProps}>
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    ),
  },
];

/** Core apps shown in the dock. */
const DOCK_APPS: AppId[] = ["workspace", "terminal", "journal", "contact"];
/** Secondary apps shown as desktop icons. */
const DESKTOP_APPS: AppId[] = ["archives", "experiments", "memory", "ideas", "garage"];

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
          isOpen ? "bg-white/15 text-white" : "text-white/55 hover:bg-white/[0.06] hover:text-white/85"
        }`}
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
function BootWhisper() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 5000);
    return () => clearTimeout(t);
  }, []);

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
            the system is yours
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ——— Desktop icon (for non-dock apps) ——— */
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
      className={`group flex w-[72px] flex-col items-center gap-1.5 rounded-xl p-2 transition-colors hover:bg-white/[0.06] ${
        isOpen ? "bg-white/[0.04]" : ""
      }`}
    >
      <div className="dock-icon flex h-11 w-11 items-center justify-center text-white/70 transition-all group-hover:scale-105 group-hover:text-white">
        {app.icon}
      </div>
      <span className="text-[9px] font-medium text-white/60 group-hover:text-white/85">
        {app.label}
      </span>
    </motion.button>
  );
}

/* ——— Main Desktop component ——— */
export default function Desktop() {
  const windows = useDesktopStore((s) => s.windows);
  const openWindow = useDesktopStore((s) => s.openWindow);
  const minimizeWindow = useDesktopStore((s) => s.minimizeWindow);

  const [clockFormat, setClockFormat] = useState<ClockFormat>("12h");
  const [showWeather, setShowWeather] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [hinted, setHinted] = useState(false);
  const clock = useClock(clockFormat);

  // One-time hint animation for interactive elements after 3.2s.
  useEffect(() => {
    const t = setTimeout(() => setHinted(true), 3200);
    return () => clearTimeout(t);
  }, []);

  const cycleClockFormat = useCallback(() => {
    setClockFormat((prev) => {
      const idx = CLOCK_FORMATS.indexOf(prev);
      return CLOCK_FORMATS[(idx + 1) % CLOCK_FORMATS.length];
    });
  }, []);

  // Build menu definitions.
  const menus: MenuDef[] = [
    {
      label: "File",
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
      ],
    },
    {
      label: "Edit",
      items: [
        { label: "Undo" },
        { label: "Redo" },
        { separator: true, label: "" },
        { label: "Cut" },
        { label: "Copy" },
        { label: "Paste" },
        { separator: true, label: "" },
        { label: "Select All" },
      ],
    },
    {
      label: "View",
      items: [
        { label: "Toggle Clock Format", action: cycleClockFormat },
        { label: "Weather Panel", action: () => setShowWeather((v) => !v) },
        { separator: true, label: "" },
        { label: "Enter Full Screen" },
      ],
    },
    {
      label: "Window",
      items: [
        { label: "Minimize", action: () => {
          const open = Object.values(windows).filter((w) => !w.minimized);
          if (open.length > 0) {
            const top = open.reduce((a, b) => (a.z > b.z ? a : b));
            minimizeWindow(top.id);
          }
        }},
        { label: "Minimize All", action: () => {
          Object.values(windows).forEach((w) => {
            if (!w.minimized) minimizeWindow(w.id);
          });
        }},
        { separator: true, label: "" },
        ...Object.values(windows).map((w) => ({
          label: APPS.find((a) => a.id === w.id)?.title ?? w.id,
          action: () => useDesktopStore.getState().restoreWindow(w.id),
        })),
      ],
    },
    {
      label: "Help",
      items: [
        { label: "About anas.os" },
        { label: "Keyboard Shortcuts" },
        { separator: true, label: "" },
        { label: "GitHub", action: () => window.open("https://github.com/anasjameel300", "_blank") },
        { label: "LinkedIn", action: () => window.open("https://www.linkedin.com/in/anas-jameel-167s", "_blank") },
      ],
    },
  ];

  const dockApps = APPS.filter((a) => DOCK_APPS.includes(a.id));
  const desktopApps = APPS.filter((a) => DESKTOP_APPS.includes(a.id));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.6, ease: "easeInOut" }}
      className="fixed inset-0 z-[130] flex flex-col overflow-hidden bg-[#1a1e24]"
    >
      {/* ——— Wallpaper video background ——— */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src="/assets/desktop%20wallpaper.mp4" type="video/mp4" />
      </video>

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
          <span className="mr-2 text-[11px] font-semibold tracking-wide text-white/90">
            anas<span className="text-white/50">.os</span>
          </span>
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

      {/* ——— Desktop area ——— */}
      <div className="relative flex-1">
        {/* Boot whisper */}
        <BootWhisper />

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

      {/* ——— Bottom dock ——— */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.9, ease: [0.25, 0.1, 0.25, 1] }}
        className="relative z-50 flex shrink-0 justify-center pb-4"
      >
        <div className="desktop-dock flex items-end gap-1.5 rounded-2xl px-4 py-2.5 sm:gap-2">
          {dockApps.map((app, i) => (
            <AppIcon
              key={app.id}
              id={app.id}
              label={app.label}
              index={i}
              icon={app.icon}
            />
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
