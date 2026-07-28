"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNarrativeStore } from "@/lib/store";

/**
 * Act 4 — System log fragments.
 *
 * Fleeting, quiet lines of system-recovery text that appear one at a time
 * in the lower portion of the viewport. They fade in, hold briefly, then
 * dissolve — like the system thinking out loud. Never loud. Never filling
 * the screen. Just whispers.
 */

const LOG_MESSAGES = [
  "Searching...",
  "Memory Missing...",
  "Visitor Detected...",
  "Loading Identity...",
  "Unknown...",
  "...",
  "Anas?",
  "...",
  "Recovering...",
];

interface Fragment {
  id: number;
  text: string;
  x: number; // viewport percentage
  y: number; // viewport percentage
}

let fragmentId = 0;

export default function SystemLogs() {
  const act = useNarrativeStore((s) => s.act);
  const [fragment, setFragment] = useState<Fragment | null>(null);
  const msgIndex = useRef(0);

  useEffect(() => {
    if (act !== 4) return;

    let active = true;

    const showNext = () => {
      if (!active) return;

      // Only show logs once integrity drops below 80%.
      if (useNarrativeStore.getState().integrity >= 80) {
        setTimeout(showNext, 2_000);
        return;
      }

      const text = LOG_MESSAGES[msgIndex.current % LOG_MESSAGES.length];
      msgIndex.current++;

      // Random position in the lower third, biased toward edges.
      const x = 8 + Math.random() * 75;
      const y = 62 + Math.random() * 28;

      setFragment({ id: ++fragmentId, text, x, y });

      // Hold, then clear, then schedule next.
      const holdTime = 1_500 + Math.random() * 1_000;
      const gapTime = 3_000 + Math.random() * 3_000;

      setTimeout(() => {
        if (!active) return;
        setFragment(null);
        setTimeout(() => {
          if (!active) return;
          showNext();
        }, gapTime);
      }, holdTime);
    };

    // Initial pause before the first fragment.
    const initial = setTimeout(showNext, 4_000);

    return () => {
      active = false;
      clearTimeout(initial);
    };
  }, [act]);

  if (act !== 4) return null;

  return (
    <AnimatePresence>
      {fragment && (
        <motion.p
          key={fragment.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="pointer-events-none fixed z-30 select-none font-mono text-sm tracking-wide text-zinc-500 dark:text-zinc-300"
          style={{ left: `${fragment.x}%`, top: `${fragment.y}%` }}
        >
          {fragment.text}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
