"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * MemoryApp — the polaroid wall.
 *
 * Per the workspace PRD: no resume, tell stories. Memories live here as
 * polaroids pinned to a plaster wall — taped, tilted, unpolished. Lift one
 * off the wall to read the whole moment.
 */

interface MemoryFragment {
  id: string;
  type: "moment" | "quote" | "milestone";
  text: string;
  date: string;
  mood: string;
}

const FRAGMENTS: MemoryFragment[] = [
  {
    id: "mem-1",
    type: "milestone",
    text: "First line of code. A Hello World in Python, on a borrowed laptop. The cursor blinked and I understood: I could make things exist.",
    date: "2024",
    mood: "wonder",
  },
  {
    id: "mem-2",
    type: "quote",
    text: "The best way to predict the future is to build it.",
    date: "2024",
    mood: "resolve",
  },
  {
    id: "mem-3",
    type: "moment",
    text: "Submitted my first Android app to the Play Store at 2 AM. Rejected twice. Approved on the third try. Felt invincible.",
    date: "2024",
    mood: "triumph",
  },
  {
    id: "mem-4",
    type: "moment",
    text: "Moved to a new city. One bag, one laptop, no plan. The train station smelled like rain and possibility.",
    date: "2025",
    mood: "uncertainty",
  },
  {
    id: "mem-5",
    type: "milestone",
    text: "First freelance client. Built a website for a local café. They paid me in coffee and cash. Both were needed.",
    date: "2025",
    mood: "gratitude",
  },
  {
    id: "mem-6",
    type: "quote",
    text: "Ship it. Perfection is the enemy of done.",
    date: "2026",
    mood: "acceptance",
  },
  {
    id: "mem-7",
    type: "milestone",
    text: "CareerPolished launched. Months of late nights, refactors, and self-doubt — compressed into a single deploy.",
    date: "2026",
    mood: "pride",
  },
  {
    id: "mem-8",
    type: "moment",
    text: "This portfolio. A system breach, a reconstruction, a desktop. The story of how things fall apart and come back together.",
    date: "2026",
    mood: "clarity",
  },
];

/** Mood → the "photo" gradient inside each polaroid. */
const MOOD_PALETTES: Record<string, string> = {
  wonder: "from-indigo-300 via-sky-200 to-amber-100",
  resolve: "from-slate-400 via-zinc-300 to-stone-200",
  triumph: "from-amber-300 via-orange-200 to-rose-200",
  uncertainty: "from-slate-300 via-blue-200 to-teal-100",
  gratitude: "from-emerald-200 via-teal-100 to-amber-100",
  acceptance: "from-violet-200 via-purple-100 to-rose-100",
  pride: "from-rose-300 via-amber-200 to-yellow-100",
  clarity: "from-sky-300 via-cyan-200 to-emerald-100",
};

const TYPE_SYMBOL: Record<MemoryFragment["type"], string> = {
  moment: "◈",
  quote: "❝",
  milestone: "◆",
};

/** Deterministic tilt per polaroid — nothing on a wall is perfectly straight. */
const ROTATIONS = [-2, 1.5, -1, 2.5, -1.5, 1, -2.5, 2];

export default function MemoryApp() {
  const [focused, setFocused] = useState<MemoryFragment | null>(null);

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#f0ebe1]">
      {/* Plaster-wall vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(120,100,80,0.10) 100%)" }}
      />

      {/* ——— Header ——— */}
      <div className="relative shrink-0 px-5 pb-3 pt-4 text-center">
        <h2 className="font-serif text-[16px] italic tracking-wide text-stone-600">the wall</h2>
        <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.2em] text-stone-400">
          {FRAGMENTS.length} moments · pinned, not polished
        </p>
      </div>

      {/* ——— The polaroid wall ——— */}
      <div className="relative flex-1 overflow-y-auto px-4 pb-5">
        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          {FRAGMENTS.map((frag, i) => {
            const rot = ROTATIONS[i % ROTATIONS.length];
            const palette = MOOD_PALETTES[frag.mood] ?? MOOD_PALETTES.clarity;
            return (
              <button
                key={frag.id}
                onClick={() => setFocused(frag)}
                className={`group relative block ${i % 2 === 1 ? "mt-3" : ""} focus:outline-none`}
                style={{ transform: `rotate(${rot}deg)` }}
              >
                {/* Tape strip */}
                <span
                  className="absolute -top-1.5 left-1/2 z-10 h-3 w-10 -translate-x-1/2 -rotate-2 bg-amber-100/80 shadow-sm"
                  style={{ clipPath: "polygon(3% 0, 97% 6%, 100% 100%, 0 94%)" }}
                />
                {/* Polaroid frame */}
                <div className="bg-white p-1.5 pb-2 shadow-[0_3px_10px_rgba(90,70,50,0.18)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_8px_20px_rgba(90,70,50,0.25)]">
                  {/* The "photo" */}
                  <div className={`flex h-16 items-center justify-center bg-gradient-to-br ${palette}`}>
                    <span className="text-xl text-white/80 drop-shadow-sm">{TYPE_SYMBOL[frag.type]}</span>
                  </div>
                  {/* Handwritten caption */}
                  <p className="mt-1.5 text-center font-serif text-[9px] italic text-stone-500">
                    {frag.date} · {frag.mood}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ——— Lifted off the wall — full moment ——— */}
      <AnimatePresence>
        {focused && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setFocused(null)}
            className="absolute inset-0 z-20 flex items-center justify-center bg-stone-900/45 p-5 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.85, rotate: 0 }}
              animate={{ opacity: 1, scale: 1, rotate: -1.5 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[270px] bg-white p-3 pb-4 shadow-2xl"
            >
              {/* Tape */}
              <div className="-mt-6 mb-3 flex justify-center">
                <span
                  className="h-4 w-14 -rotate-2 bg-amber-100/80 shadow-sm"
                  style={{ clipPath: "polygon(3% 0, 97% 6%, 100% 100%, 0 94%)" }}
                />
              </div>
              <div
                className={`flex h-28 items-center justify-center bg-gradient-to-br ${
                  MOOD_PALETTES[focused.mood] ?? MOOD_PALETTES.clarity
                }`}
              >
                <span className="text-3xl text-white/80 drop-shadow-sm">{TYPE_SYMBOL[focused.type]}</span>
              </div>
              <p className="mt-3.5 font-serif text-[12px] leading-[1.7] text-stone-700">
                {focused.type === "quote" ? `“${focused.text}”` : focused.text}
              </p>
              <div className="mt-3.5 flex items-center justify-between border-t border-stone-100 pt-2.5">
                <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-stone-400">
                  {focused.date}
                </span>
                <span className="font-serif text-[11px] italic text-stone-500">{focused.mood}</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
