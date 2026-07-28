"use client";

import { motion } from "framer-motion";
import { useDesktopStore, type AppId } from "@/lib/desktop-store";

/**
 * AppIcon — a single desktop icon with minimal line-art SVG,
 * label, hover glow, and staggered entrance animation.
 */

interface AppIconProps {
  id: AppId;
  label: string;
  index: number;
  icon: React.ReactNode;
}

export default function AppIcon({ id, label, index, icon }: AppIconProps) {
  const openWindow = useDesktopStore((s) => s.openWindow);

  return (
    <motion.button
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.6,
        delay: 0.8 + index * 0.12,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      onClick={() => openWindow(id)}
      className="group flex flex-col items-center gap-2 rounded-xl px-3 py-3 transition-colors hover:bg-white/[0.04] focus:outline-none focus-visible:ring-1 focus-visible:ring-zinc-600"
    >
      {/* Icon container with hover glow */}
      <div className="relative flex h-11 w-11 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition-all duration-300 group-hover:scale-[1.04] group-hover:border-white/[0.15] group-hover:text-zinc-200 group-hover:shadow-[0_0_16px_rgba(160,180,220,0.12)]">
        {icon}
      </div>

      {/* Label */}
      <span className="text-[10px] font-medium tracking-wide text-zinc-500 transition-colors duration-300 group-hover:text-zinc-300 select-none">
        {label}
      </span>
    </motion.button>
  );
}
