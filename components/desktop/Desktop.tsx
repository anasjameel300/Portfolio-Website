"use client";

import { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDesktopStore, type AppId } from "@/lib/desktop-store";
import AppIcon from "./AppIcon";
import DesktopWindow from "./DesktopWindow";
import WorkspaceApp from "./apps/WorkspaceApp";
import TerminalApp from "./apps/TerminalApp";
import ContactApp from "./apps/ContactApp";
import PlaceholderApp from "./apps/PlaceholderApp";

/**
 * Act 8 — The Desktop.
 *
 * A genuine custom OS environment. Japanese-inspired minimalism.
 * Top menu bar with system indicators. Bottom dock with app icons.
 * Rain continues quietly. Glassmorphism floating windows.
 */

/* ——— App registry ——— */

interface AppDef {
  id: AppId;
  label: string;
  title: string;
  icon: React.ReactNode;
  placeholder?: string;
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
    id: "archives",
    label: "Archives",
    title: "Archives",
    placeholder: "The past is still being recovered.",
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
    placeholder: "Some things aren't ready to be seen.",
    icon: (
      <svg {...iconProps}>
        <path d="M9 3h6M10 3v6.3L4.7 18.1A2 2 0 0 0 6.4 21h11.2a2 2 0 0 0 1.7-2.9L14 9.3V3" />
        <path d="M7 15h10" />
      </svg>
    ),
  },
  {
    id: "journal",
    label: "Journal",
    title: "Journal",
    placeholder: "Words come later.",
    icon: (
      <svg {...iconProps}>
        <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
  },
  {
    id: "memory",
    label: "Memory",
    title: "Memory",
    placeholder: "Fragments. Nothing whole yet.",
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
    placeholder: "Seeds. Not yet grown.",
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
    placeholder: "Under construction. Permanently.",
    icon: (
      <svg {...iconProps}>
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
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
];

/* ——— Rain (subtle desktop ambience) ——— */
const RAIN_COUNT = 30;

/* ——— Window content renderer ——— */
function WindowContent({ app }: { app: AppDef }) {
  switch (app.id) {
    case "workspace":
      return <WorkspaceApp />;
    case "terminal":
      return <TerminalApp />;
    case "contact":
      return <ContactApp />;
    default:
      return <PlaceholderApp message={app.placeholder ?? "Nothing here yet."} />;
  }
}

/* ——— Clock hook ——— */
function useClock() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => {
      setTime(
        new Date().toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }),
      );
    };
    update();
    const iv = setInterval(update, 10_000);
    return () => clearInterval(iv);
  }, []);

  return time;
}

export default function Desktop() {
  const windows = useDesktopStore((s) => s.windows);
  const clock = useClock();

  // Generate rain drops once.
  const drops = useMemo(
    () =>
      Array.from({ length: RAIN_COUNT }, () => ({
        left: Math.random() * 100,
        delay: Math.random() * 6,
        duration: 2.4 + Math.random() * 1.8,
        opacity: 0.06 + Math.random() * 0.14,
        height: 14 + Math.random() * 20,
      })),
    [],
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.6, ease: "easeInOut" }}
      className="fixed inset-0 z-[130] flex flex-col overflow-hidden"
      style={{
        background:
          "linear-gradient(165deg, #0f1318 0%, #141a22 30%, #1a2232 60%, #151d2a 85%, #0d1117 100%)",
      }}
    >
      {/* ——— Atmospheric layers ——— */}
      {/* Warm ambient glow bottom-center */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 90%, rgba(160,140,120,0.05) 0%, transparent 65%)",
        }}
      />
      {/* Cool top-left accent */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 40% 35% at 15% 10%, rgba(100,140,180,0.04) 0%, transparent 60%)",
        }}
      />

      {/* ——— Rain layer ——— */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {drops.map((d, i) => (
          <span
            key={i}
            className="act7-raindrop"
            style={{
              left: `${d.left}%`,
              animationDelay: `${d.delay}s`,
              animationDuration: `${d.duration}s`,
              opacity: d.opacity,
              height: `${d.height}px`,
            }}
          />
        ))}
      </div>

      {/* ——— Top menu bar ——— */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
        className="desktop-menubar relative z-50 flex shrink-0 items-center justify-between px-4 py-[7px]"
      >
        {/* Left: logo + menus */}
        <div className="flex items-center gap-4">
          <span className="text-[11px] font-semibold tracking-wide text-zinc-300">
            anas<span className="text-zinc-500">.os</span>
          </span>
          <nav className="hidden items-center gap-3 sm:flex">
            {["File", "Edit", "View", "Window"].map((item) => (
              <span
                key={item}
                className="cursor-default text-[11px] text-zinc-500 transition-colors hover:text-zinc-300"
              >
                {item}
              </span>
            ))}
          </nav>
        </div>

        {/* Right: system indicators */}
        <div className="flex items-center gap-3.5">
          {/* Weather */}
          <span className="hidden items-center gap-1 text-[10px] text-zinc-500 sm:flex">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25" />
              <line x1="8" y1="16" x2="8" y2="20" />
              <line x1="12" y1="18" x2="12" y2="22" />
              <line x1="16" y1="16" x2="16" y2="20" />
            </svg>
            18°C
          </span>
          {/* Clock */}
          <span className="text-[11px] font-medium tabular-nums text-zinc-400">
            {clock}
          </span>
        </div>
      </motion.div>

      {/* ——— Desktop area (windows render here) ——— */}
      <div className="relative flex-1">
        {/* Window layer */}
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
          {APPS.map((app, i) => (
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
