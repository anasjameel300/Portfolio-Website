"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Act 6 — Reconstruction.
 *
 * Silence after collapse. A calm video breathes beneath a white veil.
 * The system quietly rebuilds itself — messages appear one at a time.
 * Typography becomes cleaner with every line.
 * The white overlay slowly lifts, revealing the scene beneath.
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
  { text: "Recovering Memory...", clarity: 0.3, duration: 2400 },
  { text: "Restoring Interface...", clarity: 0.5, duration: 2400 },
  { text: "Repairing Timeline...", clarity: 0.7, duration: 2400 },
  { text: "Synchronizing...", clarity: 0.85, duration: 2200 },
  { text: "Reality Stable.", clarity: 1.0, duration: 3000 },
];

/** Silence gap between messages (ms) */
const GAP = 700;
/** Final silence after last message (ms) */
const FINAL_SILENCE = 2600;

export default function ReconstructionSequence({
  onComplete,
}: ReconstructionSequenceProps) {
  const [index, setIndex] = useState(-1);
  const [finished, setFinished] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const advance = useCallback(() => {
    setIndex((prev) => {
      const next = prev + 1;
      if (next >= MESSAGES.length) {
        setFinished(true);
        return prev;
      }
      return next;
    });
  }, []);

  // Kick off the first message after a brief initial silence.
  useEffect(() => {
    const t = setTimeout(advance, 1400);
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

  // Overall progress 0→1 drives the white veil lifting off the video.
  const progress = current
    ? current.clarity
    : finished
      ? 1
      : 0;

  // White overlay opacity: starts nearly opaque, lifts as reconstruction proceeds.
  const veilOpacity = finished ? 0 : 0.92 - progress * 0.72; // 0.92 → 0.20

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: finished ? 0 : 1 }}
      transition={{ duration: finished ? 2.0 : 1.4, ease: "easeInOut" }}
      className="fixed inset-0 z-[110] flex items-center justify-center overflow-hidden bg-black"
    >
      {/* Background video — portrait source, cover-cropped to fill landscape */}
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
        style={{
          // Gentle slow zoom for a breathing, cinematic feel.
          animation: "act6-slow-zoom 30s ease-in-out infinite alternate",
        }}
      >
        <source src="/assets/act%206%20background.mp4" type="video/mp4" />
      </video>

      {/* White veil — lifts progressively to reveal the video beneath */}
      <div
        className="absolute inset-0 bg-white transition-opacity duration-[2000ms] ease-out"
        style={{ opacity: veilOpacity }}
      />

      {/* Soft vignette to keep focus centered on text */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.25) 100%)",
        }}
      />

      {/* Reconstruction messages */}
      <AnimatePresence mode="wait">
        {current && (
          <motion.p
            key={index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.9, ease: [0.25, 0.1, 0.25, 1] }}
            className="relative z-10 select-none text-center font-mono"
            style={{
              fontSize: "clamp(0.9rem, 1.8vw, 1.15rem)",
              letterSpacing: `${(1 - current.clarity) * 0.14}em`,
              filter: `blur(${(1 - current.clarity) * 1.4}px)`,
              color: `rgba(255, 255, 255, ${0.6 + current.clarity * 0.4})`,
              fontWeight: current.clarity >= 1 ? 500 : 400,
              textShadow: "0 1px 8px rgba(0,0,0,0.4)",
            }}
          >
            {current.text}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
