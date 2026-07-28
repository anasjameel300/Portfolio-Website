"use client";

import { useEffect, useRef, useState } from "react";
import { useScrambleText } from "@/lib/scramble";

/**
 * Act 3 — a title that corrupts into an uncanny alternate phrase (a quiet,
 * unsettling question) only when the visitor is STILL and LOOKING at it.
 * The moment they move or scroll away, it repairs itself — as if it knows
 * it was caught.
 */

interface GlitchTextProps {
  /** The stable, "real" label. */
  text: string;
  /** Uncanny phrases it can briefly become. */
  alternates: string[];
  /** Glitching stays dormant until this flips true (corruption has begun). */
  active: boolean;
  /** True when the visitor has stopped moving (reading / staring). */
  idle: boolean;
  className?: string;
}

export default function GlitchText({ text, alternates, active, idle, className = "" }: GlitchTextProps) {
  const { segments, scrambleTo } = useScrambleText(text);
  const spanRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [inView, setInView] = useState(false);

  // Track whether this title is currently visible in the viewport.
  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The corruption only surfaces when ALL conditions align: the breach has
  // begun, the visitor is still, and this title is on screen. The instant
  // any condition breaks, the title snaps back to normal.
  useEffect(() => {
    const shouldGlitch = active && idle && inView && alternates.length > 0;

    if (!shouldGlitch) {
      // Repair immediately when the user moves or scrolls away.
      if (timerRef.current) clearTimeout(timerRef.current);
      scrambleTo(text);
      return;
    }

    let alive = true;

    // Brief pause so it feels like the page "notices" you stopped.
    timerRef.current = setTimeout(() => {
      if (!alive) return;
      const alt = alternates[Math.floor(Math.random() * alternates.length)];
      scrambleTo(alt);

      // Hold the question long enough to be read, then quietly repair.
      timerRef.current = setTimeout(() => {
        if (!alive) return;
        scrambleTo(text);
      }, 2_600 + Math.random() * 1_800);
    }, 900);

    return () => {
      alive = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [active, idle, inView, text, alternates, scrambleTo]);

  return (
    <span ref={spanRef} className={className} aria-label={text}>
      {segments.map((seg, i) => (
        <span key={i} className={seg.dud ? "opacity-40" : undefined}>
          {seg.char === "" ? "\u00A0" : seg.char}
        </span>
      ))}
    </span>
  );
}
