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
  const startAct5 = useNarrativeStore((s) => s.startAct5);
  const [flickering, setFlickering] = useState(false);
  const prevIntegrity = useRef(integrity);

  // When integrity reaches 0, trigger the collapse.
  useEffect(() => {
    if (act === 4 && integrity <= 0) {
      startAct5();
    }
  }, [act, integrity, startAct5]);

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
      const current = useNarrativeStore.getState().integrity;
      // Faster decay: shorter delays, bigger drops as it falls.
      const baseDelay = current <= 15 ? 900 : current <= 40 ? 1_800 : current <= 70 ? 2_800 : 3_500;
      const jitter = Math.random() * 1_500;
      const delay = baseDelay + jitter;

      setTimeout(() => {
        if (!active) return;
        const drop = current <= 15 ? 4 + Math.random() * 5 : current <= 40 ? 3 + Math.random() * 4 : 2 + Math.random() * 3;
        dropIntegrity(Math.round(drop));
        schedule();
      }, delay);
    };

    // Brief pause before the first drop.
    const initial = setTimeout(schedule, 1_500);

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
