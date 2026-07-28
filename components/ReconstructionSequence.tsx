"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Act 6 — Reconstruction.
 *
 * White silence after collapse. The system quietly rebuilds itself.
 * Messages appear one at a time — no glitches, no chaos.
 * Typography becomes cleaner with every line.
 * The white background slowly brightens.
 * Then… nothing. Silence. Two seconds.
 */

interface ReconstructionSequenceProps {
  onComplete: () => void;
}

interface Message {
  text: string;
  /** 0 = most degraded, 1 = perfectly clean */
  clarity: number;
  /** How long the message stays visible (ms) */
  duration: number;
}

const MESSAGES: Message[] = [
  { text: "Recovering Memory...", clarity: 0.3, duration: 2200 },
  { text: "Restoring Interface...", clarity: 0.5, duration: 2200 },
  { text: "Repairing Timeline...", clarity: 0.7, duration: 2200 },
  { text: "Synchronizing...", clarity: 0.85, duration: 2000 },
  { text: "Reality Stable.", clarity: 1.0, duration: 2800 },
];

/** Silence gap between messages (ms) */
const GAP = 600;
/** Final silence after last message (ms) */
const FINAL_SILENCE = 2400;

export default function ReconstructionSequence({
  onComplete,
}: ReconstructionSequenceProps) {
  const [index, setIndex] = useState(-1);
  const [finished, setFinished] = useState(false);

  const advance = useCallback(() => {
    setIndex((prev) => {
      const next = prev + 1;
      if (next >= MESSAGES.length) {
        // All messages shown — enter final silence.
        setFinished(true);
        return prev;
      }
      return next;
    });
  }, []);

  // Kick off the first message after a brief initial silence.
  useEffect(() => {
    const t = setTimeout(advance, 1200);
    return () => clearTimeout(t);
  }, [advance]);

  // Progress through messages.
  useEffect(() => {
    if (index < 0 || index >= MESSAGES.length) return;
    const t = setTimeout(advance, MESSAGES[index].duration + GAP);
    return () => clearTimeout(t);
  }, [index, advance]);

  // After final silence, complete.
  useEffect(() => {
    if (!finished) return;
    const t = setTimeout(onComplete, FINAL_SILENCE);
    return () => clearTimeout(t);
  }, [finished, onComplete]);

  const current = index >= 0 && index < MESSAGES.length ? MESSAGES[index] : null;

  // Background brightens as clarity increases.
  const bgLightness = current
    ? 96 + current.clarity * 4 // 96% → 100%
    : finished
      ? 100
      : 96;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: finished ? 0 : 1 }}
      transition={{ duration: finished ? 1.8 : 1.2, ease: "easeInOut" }}
      className="fixed inset-0 z-[110] flex items-center justify-center"
      style={{ backgroundColor: `hsl(0, 0%, ${bgLightness}%)` }}
    >
      <AnimatePresence mode="wait">
        {current && (
          <motion.p
            key={index}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
            className="select-none text-center font-mono"
            style={{
              fontSize: "clamp(0.85rem, 1.6vw, 1.1rem)",
              letterSpacing: `${(1 - current.clarity) * 0.12}em`,
              filter: `blur(${(1 - current.clarity) * 1.2}px)`,
              color: `hsl(0, 0%, ${18 + current.clarity * 10}%)`,
              fontWeight: current.clarity >= 1 ? 500 : 400,
            }}
          >
            {current.text}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
