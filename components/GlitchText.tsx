"use client";

import { useEffect, useRef, useState } from "react";
import { useScrambleText } from "@/lib/scramble";

/**
 * Act 3/4 — a title that corrupts into an uncanny alternate phrase.
 *
 * Act 3: only when the visitor is STILL and LOOKING — then repairs.
 * Act 4: titles glitch aggressively and get STUCK on questions, unable
 * to revert. The lower the integrity, the more titles stay broken.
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
  /** Current narrative act. */
  act?: 3 | 4 | 5 | 6 | 7 | 8;
  /** Reality integrity (100–0). Drives stuck probability in Act 4. */
  integrity?: number;
  className?: string;
}

export default function GlitchText({
  text,
  alternates,
  active,
  idle,
  act = 3,
  integrity = 100,
  className = "",
}: GlitchTextProps) {
  const { segments, scrambleTo } = useScrambleText(text);
  const spanRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [inView, setInView] = useState(false);
  const [stuck, setStuck] = useState(false);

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

  // Act 4: aggressive glitching that gets stuck on questions.
  // Fires regardless of idle state. Once stuck, stays broken.
  useEffect(() => {
    if (act !== 4 || !active || stuck || alternates.length === 0) return;

    let alive = true;

    const schedule = () => {
      // More frequent glitches as integrity drops.
      const delay = 2_000 + Math.random() * (integrity > 50 ? 6_000 : 3_000);
      timerRef.current = setTimeout(() => {
        if (!alive) return;
        const alt = alternates[Math.floor(Math.random() * alternates.length)];
        scrambleTo(alt);

        // Probability of getting stuck increases as integrity drops.
        // At 70%: ~20% chance. At 40%: ~55%. At 15%: ~80%.
        const stuckChance = Math.min(0.85, 0.2 + (100 - integrity) * 0.008);

        if (Math.random() < stuckChance) {
          // Stuck — the title cannot repair itself.
          setStuck(true);
        } else {
          // Temporary — repairs after a hold.
          timerRef.current = setTimeout(() => {
            if (!alive) return;
            scrambleTo(text);
            schedule();
          }, 2_000 + Math.random() * 2_000);
        }
      }, delay);
    };

    schedule();

    return () => {
      alive = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [act, active, stuck, integrity, text, alternates, scrambleTo]);

  // Act 3: original behavior — only when idle + in view, always repairs.
  useEffect(() => {
    if (act !== 3) return;

    const shouldGlitch = active && idle && inView && alternates.length > 0;

    if (!shouldGlitch) {
      if (timerRef.current) clearTimeout(timerRef.current);
      scrambleTo(text);
      return;
    }

    let alive = true;

    timerRef.current = setTimeout(() => {
      if (!alive) return;
      const alt = alternates[Math.floor(Math.random() * alternates.length)];
      scrambleTo(alt);

      timerRef.current = setTimeout(() => {
        if (!alive) return;
        scrambleTo(text);
      }, 2_600 + Math.random() * 1_800);
    }, 900);

    return () => {
      alive = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [act, active, idle, inView, text, alternates, scrambleTo]);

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
