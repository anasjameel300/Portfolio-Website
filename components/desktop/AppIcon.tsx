"use client";

import { motion } from "framer-motion";
import { useDesktopStore, type AppId } from "@/lib/desktop-store";

/**
 * AppIcon — a dock-style icon with tooltip on hover,
 * active indicator dot, and smooth entrance animation.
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
      initial={{ opacity: 0, y: 20, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.5,
        delay: 1.0 + index * 0.08,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      onClick={handleClick}
      className="group relative flex flex-col items-center focus:outline-none"
    >
      {/* Tooltip */}
      <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/[0.08] bg-zinc-900/90 px-2.5 py-1 text-[10px] font-medium text-zinc-300 opacity-0 shadow-lg backdrop-blur-sm transition-all duration-200 group-hover:-top-10 group-hover:opacity-100">
        {label}
      </span>

      {/* Icon tile */}
      <div
        className={`dock-icon relative flex h-11 w-11 items-center justify-center transition-all duration-200 group-hover:-translate-y-1.5 group-hover:scale-[1.08] group-active:scale-95 ${
          isOpen && !isMinimized ? "text-zinc-200" : "text-zinc-400"
        }`}
      >
        {icon}
      </div>

      {/* Active indicator dot */}
      <span
        className={`mt-1 h-[3px] w-[3px] rounded-full transition-all duration-300 ${
          isOpen
            ? "bg-zinc-400/80"
            : "bg-transparent"
        }`}
      />
    </motion.button>
  );
}
