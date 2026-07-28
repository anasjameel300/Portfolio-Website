"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useNarrativeStore } from "@/lib/store";

/**
 * Act 4 — Reality Integrity meter.
 *
 * A quiet, fixed indicator in the top-right corner. It fades in when Act 4
 * begins and slowly counts down — giving the visitor something to watch
 * as reality quietly falls apart.
 */

export default function RealityIntegrity() {
  const act = useNarrativeStore((s) => s.act);
  const integrity = useNarrativeStore((s) => s.integrity);
  const dropIntegrity = useNarrativeStore((s) => s.dropIntegrity);
  const [flickering, setFlickering] = useState(false);
  const prevIntegrity = useRef(integrity);

  // Flicker the number briefly whenever integrity drops.
  useEffect(() => {
    if (integrity < prevIntegrity.current) {
      setFlickering(true);
      const t = setTimeout(() => setFlickering(false), 320);
      prevIntegrity.current = integrity;
      return () => clearTimeout(t);
    }
    prevIntegrity.current = integrity;
  }, [integrity]);

  // Passive integrity decay engine: irregular drops on a loose rhythm.
  useEffect(() => {
    if (act !== 4) return;

    let active = true;

    const schedule = () => {
      // Below 15%, drops accelerate — setting up Act 5 collapse.
      const current = useNarrativeStore.getState().integrity;
      const baseDelay = current <= 15 ? 1_800 : current <= 40 ? 3_200 : 4_500;
      const jitter = Math.random() * 2_500;
      const delay = baseDelay + jitter;

      setTimeout(() => {
        if (!active) return;
        const drop = current <= 15 ? 3 + Math.random() * 4 : 2 + Math.random() * 4;
        dropIntegrity(Math.round(drop));
        schedule();
      }, delay);
    };

    // Initial pause before the first drop — let the meter breathe.
    const initial = setTimeout(schedule, 2_000);

    return () => {
      active = false;
      clearTimeout(initial);
    };
  }, [act, dropIntegrity]);

  if (act !== 4) return null;

  // Color shifts as integrity degrades.
  const colorClass =
    integrity <= 30
      ? "text-red-400 dark:text-red-500"
      : integrity <= 60
        ? "text-amber-500 dark:text-amber-400"
        : "text-zinc-500 dark:text-zinc-400";

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      className="fixed right-6 top-20 z-50 flex flex-col items-end gap-1"
    >
      <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-zinc-400 dark:text-zinc-500">
        Reality Integrity
      </span>
      <span
        className={`font-mono text-lg tabular-nums tracking-tight transition-colors duration-700 ${colorClass} ${
          flickering ? "animate-nav-glitch" : ""
        }`}
      >
        {integrity}%
      </span>
    </motion.div>
  );
}
