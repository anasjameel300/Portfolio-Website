"use client";

import { useEffect, useRef } from "react";
import { useScrambleText } from "@/lib/scramble";

/**
 * Act 4 — body text corruption.
 *
 * Unlike GlitchText (titles that briefly corrupt), CorruptText aggressively
 * scrambles body paragraphs into random glyphs. Occasionally an uncanny
 * question surfaces through the noise, then drowns again. The original text
 * is rarely visible — the content is dissolving.
 */

const CORRUPT_STRINGS = [
  "w̷h̶o̵ ̸i̶s̷ ̵t̸h̶i̷s̵",
  "c̶a̷n̸ ̵y̶o̷u̸ ̵s̶e̷e̸ ̵m̶e̷",
  "n̸o̵t̶ ̷r̵e̶a̷l̸",
  "s̵t̶i̷l̸l̵ ̶h̷e̸r̵e̶",
  "d̷o̸e̵s̶ ̷t̸h̵i̶s̷ ̸m̵a̶t̷t̸e̵r̶",
  "y̸o̵u̶ ̷s̸h̵o̶u̷l̸d̵n̶'̷t̸ ̵b̶e̷ ̸h̵e̶r̷e̸",
  "i̶ ̷d̸o̵n̶'̷t̸ ̵r̶e̷m̸e̵m̶b̷e̸r̵",
  "w̵h̶e̷r̸e̵ ̶d̷i̸d̵ ̶i̷t̸ ̵g̶o̷",
];

interface CorruptTextProps {
  /** The original text content. */
  children: string;
  /** Whether Act 4 corruption is active. */
  active: boolean;
  /** Integrity drives corruption frequency. */
  integrity?: number;
  className?: string;
}

export default function CorruptText({
  children,
  active,
  integrity = 100,
  className = "",
}: CorruptTextProps) {
  const { segments, scrambleTo } = useScrambleText(children);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!active) {
      scrambleTo(children);
      return;
    }

    let alive = true;

    const corrupt = () => {
      if (!alive) return;

      // Decide what to show: mostly random garbage, sometimes a question.
      const showQuestion = Math.random() < 0.25;
      const target = showQuestion
        ? CORRUPT_STRINGS[Math.floor(Math.random() * CORRUPT_STRINGS.length)]
        : generateGarbage(children.length);

      scrambleTo(target);

      // How long to hold this corruption before changing again.
      // Lower integrity = faster cycling.
      const holdTime = showQuestion
        ? 1_800 + Math.random() * 1_500
        : 1_200 + Math.random() * 2_000;
      const gapTime = integrity > 50
        ? 2_000 + Math.random() * 3_000
        : 800 + Math.random() * 1_500;

      timerRef.current = setTimeout(() => {
        if (!alive) return;
        // Brief flash of original before corrupting again (rare).
        if (Math.random() < 0.15) {
          scrambleTo(children);
          timerRef.current = setTimeout(() => {
            if (!alive) return;
            corrupt();
          }, 600 + Math.random() * 800);
        } else {
          setTimeout(corrupt, gapTime);
        }
      }, holdTime);
    };

    // First corruption after a short delay.
    timerRef.current = setTimeout(corrupt, 1_000 + Math.random() * 2_000);

    return () => {
      alive = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [active, integrity, children, scrambleTo]);

  return (
    <span className={className}>
      {segments.map((seg, i) => (
        <span key={i} className={seg.dud ? "opacity-50" : undefined}>
          {seg.char === "" ? "\u00A0" : seg.char}
        </span>
      ))}
    </span>
  );
}

/** Generate random garbage text of approximately the given length. */
function generateGarbage(length: number): string {
  const glyphs = "!<>-_\\/[]{}—=+*^?#@$%&01̷2̶3̵4̸5̷6̶7̵8̸9̷0̶abcxyz";
  let out = "";
  for (let i = 0; i < length; i++) {
    if (Math.random() < 0.12) {
      out += " ";
    } else {
      out += glyphs[Math.floor(Math.random() * glyphs.length)];
    }
  }
  return out;
}
