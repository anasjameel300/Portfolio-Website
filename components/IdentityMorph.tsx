"use client";

import { useEffect, useRef, useState } from "react";
import { useScrambleText } from "@/lib/scramble";

/**
 * Act 3 — False Stability: the identity text corrupts.
 *
 * Uses the shared split-flap scramble. Sequence:
 * Software Engineer → Builder → Creator → Maker → Dreamer → ... → No. → Problem Solver
 * "Problem Solver" is terminal — but it keeps randomly re-scrambling so it
 * never feels fully stable.
 */

const MORPH_SEQUENCE: { text: string; hold: number }[] = [
  { text: "Software Engineer", hold: 3000 },
  { text: "Builder", hold: 2400 },
  { text: "Creator", hold: 2400 },
  { text: "Maker", hold: 2400 },
  { text: "Dreamer", hold: 2800 },
  { text: "...", hold: 2200 },
  { text: "No.", hold: 1600 },
  { text: "Problem Solver", hold: Number.POSITIVE_INFINITY },
];

interface IdentityMorphProps {
  className?: string;
  /** Corruption stays dormant until this flips true (triggered on scroll). */
  start?: boolean;
  /** Increment to force an external re-scramble of the current word. */
  glitchTick?: number;
  /** Fires once when the terminal word ("Problem Solver") is reached. */
  onTerminal?: () => void;
}

export default function IdentityMorph({
  className = "",
  start = false,
  glitchTick = 0,
  onTerminal,
}: IdentityMorphProps) {
  const { segments, scrambleTo, textRef } = useScrambleText(MORPH_SEQUENCE[0].text);
  const [index, setIndex] = useState(0);

  const terminalTimerRef = useRef<NodeJS.Timeout | null>(null);
  const startedRef = useRef(false);
  const terminalFiredRef = useRef(false);

  // Begin (once) and advance through the sequence after `start` flips true.
  useEffect(() => {
    if (!start) return;

    // First trigger: a gratuitous scramble on the current word so the moment
    // the visitor reaches the work, the identity visibly "turns on".
    if (!startedRef.current) {
      startedRef.current = true;
      scrambleTo(MORPH_SEQUENCE[0].text);
    }

    const current = MORPH_SEQUENCE[index];
    if (index >= MORPH_SEQUENCE.length - 1 || !Number.isFinite(current.hold)) return;

    // Slight random jitter so the rhythm never feels metronomic.
    const jitter = Math.floor(Math.random() * 700) - 350;
    const timer = setTimeout(() => {
      const next = index + 1;
      setIndex(next);
      scrambleTo(MORPH_SEQUENCE[next].text);
    }, current.hold + jitter);

    return () => clearTimeout(timer);
  }, [start, index, scrambleTo]);

  // Terminal state: "Problem Solver" keeps randomly re-scrambling.
  useEffect(() => {
    if (!start || index !== MORPH_SEQUENCE.length - 1) return;

    // Signal that the terminal identity has been reached (Act 4 trigger).
    if (!terminalFiredRef.current) {
      terminalFiredRef.current = true;
      onTerminal?.();
    }

    let active = true;
    const schedule = () => {
      const delay = 5000 + Math.random() * 8000;
      terminalTimerRef.current = setTimeout(() => {
        if (!active) return;
        scrambleTo(MORPH_SEQUENCE[MORPH_SEQUENCE.length - 1].text);
        schedule();
      }, delay);
    };
    schedule();

    return () => {
      active = false;
      if (terminalTimerRef.current) clearTimeout(terminalTimerRef.current);
    };
  }, [start, index, scrambleTo]);

  // External ambient glitch: re-scramble whatever is currently shown.
  useEffect(() => {
    if (glitchTick > 0 && startedRef.current) {
      scrambleTo(textRef.current);
    }
  }, [glitchTick, scrambleTo, textRef]);

  return (
    <span className={className} aria-label={MORPH_SEQUENCE[index].text}>
      {segments.map((seg, i) => (
        <span
          key={i}
          className={seg.dud ? "text-zinc-400/80 dark:text-zinc-600" : undefined}
        >
          {seg.char === "" ? "\u00A0" : seg.char}
        </span>
      ))}
    </span>
  );
}
