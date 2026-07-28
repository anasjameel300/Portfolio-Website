"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Act 7 — Serenity.
 *
 * A peaceful Japanese-inspired rain scene. No UI. No buttons. No text.
 * Only ambience. The visitor finally breathes.
 *
 * After several seconds of pure rain…
 * A blinking cursor appears and types:
 *   boot...
 *   Initializing Workspace...
 *   Recovering Identity...
 *   Welcome back, Anas.
 *
 * The screen fades.
 */

interface SerenitySceneProps {
  onComplete: () => void;
}

/* ——— Rain configuration ——— */
const DROP_COUNT = 60;

interface Drop {
  left: number; // vw %
  delay: number; // s
  duration: number; // s
  opacity: number;
  height: number; // px
}

/* ——— Boot sequence lines ——— */
interface BootLine {
  text: string;
  /** Typing speed per character (ms) */
  speed: number;
  /** Pause after line finishes typing (ms) */
  pauseAfter: number;
}

const BOOT_LINES: BootLine[] = [
  { text: "boot...", speed: 90, pauseAfter: 1400 },
  { text: "Initializing Workspace...", speed: 55, pauseAfter: 1200 },
  { text: "Recovering Identity...", speed: 55, pauseAfter: 1400 },
  { text: "Welcome back, Anas.", speed: 70, pauseAfter: 2600 },
];

/** Pure ambience duration before boot text appears (ms) */
const AMBIENCE_DURATION = 5500;
/** Final fade-out duration (ms) */
const FADE_DURATION = 2200;

export default function SerenityScene({ onComplete }: SerenitySceneProps) {
  const [phase, setPhase] = useState<"ambience" | "boot" | "fade">("ambience");
  const [bootLineIndex, setBootLineIndex] = useState(0);
  const [typedChars, setTypedChars] = useState(0);
  const [cursorVisible, setCursorVisible] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Generate rain drops once.
  const drops: Drop[] = useMemo(
    () =>
      Array.from({ length: DROP_COUNT }, () => ({
        left: Math.random() * 100,
        delay: Math.random() * 4,
        duration: 1.8 + Math.random() * 1.4,
        opacity: 0.15 + Math.random() * 0.35,
        height: 14 + Math.random() * 22,
      })),
    [],
  );

  // Cursor blink.
  useEffect(() => {
    const iv = setInterval(() => setCursorVisible((v) => !v), 530);
    return () => clearInterval(iv);
  }, []);

  // After ambience, begin boot.
  useEffect(() => {
    const t = setTimeout(() => setPhase("boot"), AMBIENCE_DURATION);
    return () => clearTimeout(t);
  }, []);

  // Typing engine.
  useEffect(() => {
    if (phase !== "boot") return;
    if (bootLineIndex >= BOOT_LINES.length) {
      // All lines typed — fade out.
      timerRef.current = setTimeout(() => setPhase("fade"), 400);
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
      };
    }

    const line = BOOT_LINES[bootLineIndex];

    if (typedChars < line.text.length) {
      // Type next character.
      timerRef.current = setTimeout(() => {
        setTypedChars((c) => c + 1);
      }, line.speed);
    } else {
      // Line complete — pause, then advance.
      timerRef.current = setTimeout(() => {
        setBootLineIndex((i) => i + 1);
        setTypedChars(0);
      }, line.pauseAfter);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [phase, bootLineIndex, typedChars]);

  // Fade → complete.
  useEffect(() => {
    if (phase !== "fade") return;
    const t = setTimeout(onComplete, FADE_DURATION);
    return () => clearTimeout(t);
  }, [phase, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: phase === "fade" ? 0 : 1 }}
      transition={{ duration: phase === "fade" ? FADE_DURATION / 1000 : 1.6, ease: "easeInOut" }}
      className="fixed inset-0 z-[120] overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #0d1117 0%, #161b22 40%, #1a2030 70%, #0d1117 100%)",
      }}
    >
      {/* ——— Rain layer ——— */}
      <div className="absolute inset-0" aria-hidden>
        {drops.map((d, i) => (
          <span
            key={i}
            className="act7-raindrop"
            style={{
              left: `${d.left}%`,
              animationDelay: `${d.delay}s`,
              animationDuration: `${d.duration}s`,
              opacity: d.opacity,
              height: `${d.height}px`,
            }}
          />
        ))}
      </div>

      {/* ——— Soft ground mist ——— */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32"
        style={{
          background:
            "linear-gradient(to top, rgba(180,200,220,0.06) 0%, transparent 100%)",
        }}
      />

      {/* ——— Boot text ——— */}
      <AnimatePresence>
        {phase === "boot" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.0 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="font-mono text-sm leading-relaxed tracking-wide text-zinc-300/90 sm:text-base">
              {BOOT_LINES.slice(0, bootLineIndex + 1).map((line, i) => {
                const isCurrentLine = i === bootLineIndex;
                const visibleText = isCurrentLine
                  ? line.text.slice(0, typedChars)
                  : line.text;

                return (
                  <p key={i} className="min-h-[1.6em]">
                    {visibleText}
                    {isCurrentLine && (
                      <span
                        className="ml-0.5 inline-block w-[2px] translate-y-[2px] bg-zinc-300"
                        style={{
                          height: "1.1em",
                          opacity: cursorVisible ? 1 : 0,
                        }}
                      />
                    )}
                  </p>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
