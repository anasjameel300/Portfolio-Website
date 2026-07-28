"use client";

import { useMemo } from "react";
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
 * A calm, custom desktop environment. Japanese-inspired minimalism.
 * Rain continues quietly. Nine apps materialize one by one.
 * Each opens in a draggable floating window.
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
  width: 18,
  height: 18,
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
    title: "Workspace — Projects",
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

/* ——— Rain (reduced density for desktop) ——— */
const RAIN_COUNT = 25;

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

export default function Desktop() {
  const windows = useDesktopStore((s) => s.windows);

  // Generate rain drops once.
  const drops = useMemo(
    () =>
      Array.from({ length: RAIN_COUNT }, () => ({
        left: Math.random() * 100,
        delay: Math.random() * 5,
        duration: 2.2 + Math.random() * 1.6,
        opacity: 0.08 + Math.random() * 0.18,
        height: 12 + Math.random() * 18,
      })),
    [],
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.8, ease: "easeInOut" }}
      className="fixed inset-0 z-[130] overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #0d1117 0%, #161b22 45%, #1a2030 75%, #0d1117 100%)",
      }}
    >
      {/* ——— Rain layer (subtle) ——— */}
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

      {/* ——— Warm radial glow at bottom center ——— */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 85%, rgba(180,160,140,0.04) 0%, transparent 70%)",
        }}
      />

      {/* ——— Desktop icons (3x3 grid) ——— */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="grid grid-cols-3 gap-x-6 gap-y-4 sm:gap-x-10 sm:gap-y-6">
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
      </div>

      {/* ——— Window layer ——— */}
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

      {/* ——— Minimal status bar (bottom) ——— */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2, duration: 1.2 }}
        className="absolute bottom-4 left-0 right-0 flex justify-center"
      >
        <span className="text-[9px] font-medium tracking-[0.3em] text-zinc-700 uppercase select-none">
          anas.dev
        </span>
      </motion.div>
    </motion.div>
  );
}
