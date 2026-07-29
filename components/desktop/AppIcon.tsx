"use client";

import { useEffect, useRef } from "react";
import { motion, useAnimationControls } from "framer-motion";
import { useDesktopStore, type AppId } from "@/lib/desktop-store";

/**
 * AppIcon — a tangible object resting on the desk shelf.
 *
 * No generic icon tiles. The object sits on the shelf with a soft contact
 * shadow. On hover it lifts gently (never bounces). When its window closes,
 * it settles with a single calm ease.
 */

interface AppIconProps {
  id: AppId;
  label: string;
  index: number;
  icon: React.ReactNode;
}

export default function AppIcon({ id, label, index, icon }: AppIconProps) {
  const openWindow = useDesktopStore((s) => s.openWindow);
  const restoreWindow = useDesktopStore((s) => s.restoreWindow);
  const win = useDesktopStore((s) => s.windows[id]);
  const lastClosedId = useDesktopStore((s) => s.lastClosedId);
  const lastClosedAt = useDesktopStore((s) => s.lastClosedAt);
  const controls = useAnimationControls();
  const prevClosedAt = useRef(0);

  // Gentle settle when this app's window is closed — one calm lift, no bounce.
  useEffect(() => {
    if (lastClosedId === id && lastClosedAt !== prevClosedAt.current) {
      prevClosedAt.current = lastClosedAt;
      controls.start({
        y: [0, -6, 0],
        transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] },
      });
    }
  }, [lastClosedId, lastClosedAt, id, controls]);

  // Entrance: objects arrive on the shelf one by one.
  useEffect(() => {
    controls.start({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.5, delay: 1.0 + index * 0.08, ease: [0.25, 0.1, 0.25, 1] },
    });
  }, [controls, index]);

  const isOpen = !!win;
  const isMinimized = win?.minimized ?? false;

  const handleClick = () => {
    if (isMinimized) {
      restoreWindow(id);
    } else {
      openWindow(id);
    }
  };

  return (
    <motion.button
      initial={{ opacity: 0, y: 16, scale: 0.9 }}
      animate={controls}
      onClick={handleClick}
      className="group relative flex flex-col items-center focus:outline-none"
    >
      {/* Tooltip */}
      <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/[0.06] bg-black/70 px-2.5 py-1 text-[10px] font-medium text-white/85 opacity-0 shadow-xl backdrop-blur-md transition-all duration-300 group-hover:-top-10 group-hover:opacity-100">
        {label}
      </span>

      {/* The object itself — rests on the shelf, lifts gently on hover */}
      <div
        className={`shelf-object relative flex items-end justify-center transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-active:translate-y-0 group-active:scale-[0.97] ${
          isOpen && !isMinimized ? "opacity-100" : "opacity-90 group-hover:opacity-100"
        }`}
      >
        {/* Soft dark aura — guarantees legibility over any wallpaper */}
        <span className="object-aura pointer-events-none absolute -inset-2" />
        {icon}
      </div>

      {/* Contact shadow on the shelf — glows in the workspace accent while open */}
      <span
        className={`mt-[3px] h-[4px] w-7 rounded-[50%] transition-all duration-500 ${
          isOpen && !isMinimized
            ? "blur-[3px]"
            : "bg-black/35 blur-[3px] group-hover:w-6 group-hover:bg-black/25 group-hover:blur-[4px]"
        }`}
        style={
          isOpen && !isMinimized
            ? { background: "var(--accent-soft)", boxShadow: "0 0 10px var(--accent-soft)" }
            : undefined
        }
      />
    </motion.button>
  );
}
