"use client";

import { type ReactNode } from "react";
import { motion, useDragControls } from "framer-motion";
import { useDesktopStore, type AppId } from "@/lib/desktop-store";

/**
 * DesktopWindow — a draggable, glassmorphism floating window.
 *
 * Fixed size per app. Drag via title bar. Single close button (×)
 * on the right. Open/close animated with scale + opacity.
 * Clicking brings to front.
 */

interface DesktopWindowProps {
  id: AppId;
  title: string;
  children: ReactNode;
}

export default function DesktopWindow({ id, title, children }: DesktopWindowProps) {
  const win = useDesktopStore((s) => s.windows[id]);
  const windows = useDesktopStore((s) => s.windows);
  const closeWindow = useDesktopStore((s) => s.closeWindow);
  const focusWindow = useDesktopStore((s) => s.focusWindow);
  const dragControls = useDragControls();

  if (!win || win.minimized) return null;

  // The frontmost window carries the accent indicator in its title bar.
  const topZ = Math.max(...Object.values(windows).filter((w) => !w.minimized).map((w) => w.z));
  const isFocused = win.z === topZ;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: 4, transition: { duration: 0.18 } }}
      transition={{ duration: 0.28, ease: [0.25, 0.1, 0.25, 1] }}
      drag
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      onPointerDown={() => focusWindow(id)}
      className="desktop-window fixed flex flex-col overflow-hidden"
      style={{
        width: `min(${win.width}px, 92vw)`,
        height: `min(${win.height}px, 78vh)`,
        left: win.x,
        top: win.y,
        zIndex: win.z,
      }}
    >
      {/* Title bar — drag handle */}
      <div
        onPointerDown={(e) => {
          e.preventDefault();
          dragControls.start(e);
        }}
        className="desktop-titlebar flex shrink-0 cursor-grab items-center justify-between px-4 py-2 active:cursor-grabbing"
      >
        {/* Title */}
        <span className="pointer-events-none flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-zinc-600/90 select-none">
          <span
            className={`h-1.5 w-1.5 rounded-full transition-opacity duration-300 ${
              isFocused ? "opacity-100" : "opacity-0"
            }`}
            style={{ background: "var(--accent)" }}
          />
          {title}
        </span>

        {/* Close button */}
        <button
          onClick={(e) => { e.stopPropagation(); closeWindow(id); }}
          onPointerDown={(e) => e.stopPropagation()}
          className="flex h-5 w-5 items-center justify-center rounded-md text-zinc-400 transition-all hover:bg-black/[0.06] hover:text-zinc-700 active:scale-90"
          aria-label={`Close ${title}`}
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <line x1="1" y1="1" x2="9" y2="9" />
            <line x1="9" y1="1" x2="1" y2="9" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        {children}
      </div>
    </motion.div>
  );
}
