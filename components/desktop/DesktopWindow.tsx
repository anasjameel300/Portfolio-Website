"use client";

import { type ReactNode } from "react";
import { motion, useDragControls } from "framer-motion";
import { useDesktopStore, type AppId } from "@/lib/desktop-store";

/**
 * DesktopWindow — a draggable, frosted-glass floating window.
 *
 * Fixed size per app. Drag via title bar. Close button top-right.
 * Open/close animated with scale + opacity. Clicking brings to front.
 */

interface DesktopWindowProps {
  id: AppId;
  title: string;
  children: ReactNode;
}

export default function DesktopWindow({ id, title, children }: DesktopWindowProps) {
  const win = useDesktopStore((s) => s.windows[id]);
  const closeWindow = useDesktopStore((s) => s.closeWindow);
  const focusWindow = useDesktopStore((s) => s.focusWindow);
  const dragControls = useDragControls();

  if (!win) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
      transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
      drag
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      onPointerDown={() => focusWindow(id)}
      className="fixed flex flex-col overflow-hidden rounded-xl border border-white/[0.08] shadow-2xl shadow-black/50 backdrop-blur-xl"
      style={{
        width: `min(${win.width}px, 92vw)`,
        height: `min(${win.height}px, 80vh)`,
        left: win.x,
        top: win.y,
        zIndex: win.z,
        backgroundColor: "rgba(13, 17, 23, 0.88)",
      }}
    >
      {/* Title bar — drag handle */}
      <div
        onPointerDown={(e) => {
          e.preventDefault();
          dragControls.start(e);
        }}
        className="flex shrink-0 cursor-grab items-center justify-between px-4 py-2.5 active:cursor-grabbing"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <span className="text-xs font-medium tracking-wide text-zinc-400 select-none">
          {title}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            closeWindow(id);
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="group flex h-4 w-4 items-center justify-center rounded-full bg-zinc-700/60 transition-colors hover:bg-red-400/80"
          aria-label={`Close ${title}`}
        >
          <span className="text-[8px] leading-none text-zinc-500 opacity-0 transition-opacity group-hover:opacity-100 group-hover:text-white">
            ✕
          </span>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        {children}
      </div>
    </motion.div>
  );
}
