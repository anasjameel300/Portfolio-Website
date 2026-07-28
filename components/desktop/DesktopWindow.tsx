"use client";

import { type ReactNode } from "react";
import { motion, useDragControls } from "framer-motion";
import { useDesktopStore, type AppId } from "@/lib/desktop-store";

/**
 * DesktopWindow — a draggable, glassmorphism floating window.
 *
 * Fixed size per app. Drag via title bar. Three window controls
 * (minimize, maximize, close) in the top-right corner.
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
  const minimizeWindow = useDesktopStore((s) => s.minimizeWindow);
  const focusWindow = useDesktopStore((s) => s.focusWindow);
  const dragControls = useDragControls();

  if (!win || win.minimized) return null;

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
        {/* Window controls (left side, macOS-style) */}
        <div className="flex items-center gap-[7px]">
          {/* Close */}
          <button
            onClick={(e) => { e.stopPropagation(); closeWindow(id); }}
            onPointerDown={(e) => e.stopPropagation()}
            className="window-dot window-dot-close"
            aria-label={`Close ${title}`}
          />
          {/* Minimize */}
          <button
            onClick={(e) => { e.stopPropagation(); minimizeWindow(id); }}
            onPointerDown={(e) => e.stopPropagation()}
            className="window-dot window-dot-minimize"
            aria-label={`Minimize ${title}`}
          />
          {/* Maximize (decorative) */}
          <button
            onPointerDown={(e) => e.stopPropagation()}
            className="window-dot window-dot-maximize"
            aria-label={`Maximize ${title}`}
          />
        </div>

        {/* Title */}
        <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-[11px] font-medium tracking-wide text-zinc-600/90 select-none">
          {title}
        </span>

        {/* Right spacer for symmetry */}
        <div className="w-[52px]" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        {children}
      </div>
    </motion.div>
  );
}
