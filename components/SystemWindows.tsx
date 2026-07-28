"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNarrativeStore, type SystemWindow } from "@/lib/store";

/**
 * Act 4 — Internal system windows.
 *
 * Small, ghost-like OS windows that appear at random positions. Each contains
 * an error title and a countdown. When the countdown reaches zero the window
 * dissolves and reality integrity drops. They are not browser tabs — they feel
 * like the system's own internal processes becoming visible.
 */

const WINDOW_TITLES = [
  "Archive Failure",
  "Memory Corruption",
  "Rendering Error",
  "Timeline Conflict",
  "Identity Missing",
  "Interface Exception",
];

let windowIdCounter = 0;

/** Generate a random position anywhere in the viewport. */
function randomPosition(): { x: number; y: number } {
  const x = 5 + Math.random() * 78; // 5-83%
  const y = 12 + Math.random() * 72; // 12-84%
  return { x, y };
}

function SystemWindowCard({ win }: { win: SystemWindow }) {
  const removeWindow = useNarrativeStore((s) => s.removeWindow);
  const dropIntegrity = useNarrativeStore((s) => s.dropIntegrity);
  const [display] = useCountdown(win.countdown);

  // When countdown hits zero: remove window + drop integrity.
  useEffect(() => {
    if (display <= 0) {
      const drop = 4 + Math.round(Math.random() * 4);
      dropIntegrity(drop);
      const t = setTimeout(() => removeWindow(win.id), 400);
      return () => clearTimeout(t);
    }
  }, [display, dropIntegrity, removeWindow, win.id]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed z-40 w-44 select-none"
      style={{ left: `${win.x}%`, top: `${win.y}%` }}
    >
      <div className="rounded border border-zinc-300/60 bg-white/40 backdrop-blur-sm dark:border-zinc-700/60 dark:bg-zinc-900/40">
        {/* Title bar */}
        <div className="flex items-center justify-between border-b border-zinc-200/50 px-3 py-1.5 dark:border-zinc-800/50">
          <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {win.title}
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
        </div>
        {/* Countdown body */}
        <div className="flex items-center justify-center px-3 py-3">
          <span className="font-mono text-xs tabular-nums text-zinc-400 dark:text-zinc-500">
            Integrity
          </span>
          <span className="ml-2 font-mono text-sm tabular-nums text-zinc-600 dark:text-zinc-300">
            {display}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

/** Simple 1s countdown hook. */
function useCountdown(from: number): [number] {
  const [value, setValue] = useState(from);
  const valueRef = useRef(from);

  useEffect(() => {
    const interval = setInterval(() => {
      valueRef.current = Math.max(0, valueRef.current - 1);
      setValue(valueRef.current);
      if (valueRef.current <= 0) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return [value];
}

export default function SystemWindows() {
  const act = useNarrativeStore((s) => s.act);
  const windows = useNarrativeStore((s) => s.windows);
  const addWindow = useNarrativeStore((s) => s.addWindow);

  // Spawn engine: creates a new window every 5-9s, max 3 at once.
  const spawn = useCallback(() => {
    const state = useNarrativeStore.getState();
    if (state.windows.length >= 3) return;

    const title = WINDOW_TITLES[Math.floor(Math.random() * WINDOW_TITLES.length)];
    const pos = randomPosition();
    const countdown = 10 + Math.floor(Math.random() * 6); // 10-15

    const win: SystemWindow = {
      id: `syswin-${++windowIdCounter}`,
      title,
      countdown,
      x: pos.x,
      y: pos.y,
    };

    addWindow(win);
  }, [addWindow]);

  useEffect(() => {
    if (act !== 4) return;

    let active = true;

    const schedule = () => {
      const delay = 5_000 + Math.random() * 4_000;
      setTimeout(() => {
        if (!active) return;
        // Only spawn windows once integrity drops below 75%.
        if (useNarrativeStore.getState().integrity < 75) {
          spawn();
        }
        schedule();
      }, delay);
    };

    // First window appears only after integrity has dropped.
    const initial = setTimeout(() => {
      if (!active) return;
      schedule();
    }, 4_000);

    return () => {
      active = false;
      clearTimeout(initial);
    };
  }, [act, spawn]);

  if (act !== 4) return null;

  return (
    <AnimatePresence>
      {windows.map((win) => (
        <SystemWindowCard key={win.id} win={win} />
      ))}
    </AnimatePresence>
  );
}
