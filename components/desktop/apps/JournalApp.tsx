"use client";

import { motion } from "framer-motion";

/**
 * JournalApp — a midnight diary.
 *
 * Per the workspace PRD, every app should feel designed by a different
 * person. The Journal is the private end-of-day log — dated entries
 * written at the desk, in a real voice, about the nights things broke
 * and the mornings they didn't. Deep indigo (the only cool-dark app),
 * serif prose, a date spine down the left edge. Read-only on purpose:
 * visitors read the diary, they don't write it.
 */

interface Entry {
  id: string;
  /** Big date block, e.g. "JUL 12". */
  date: string;
  /** Small meta line, e.g. "2026 · 11:42 PM". */
  meta: string;
  /** Moon phase glyph for the night it was written. */
  moon: string;
  /** One-line mood stamp. */
  mood: string;
  title: string;
  body: string[];
}

const ENTRIES: Entry[] = [
  {
    id: "j-06",
    date: "JUL 28",
    meta: "2026 · 1:12 AM",
    moon: "🌘",
    mood: "quietly pleased",
    title: "If they can see the desk, maybe they'll get it.",
    body: [
      "Spent the whole evening on this workspace. Not a project — the thing that holds the projects. A desktop you land in after the world breaks.",
      "It's indulgent. I know. But a portfolio that lists things always felt like a résumé read aloud. This one you walk around in.",
    ],
  },
  {
    id: "j-05",
    date: "JUN 03",
    meta: "2026 · 11:48 PM",
    moon: "🌕",
    mood: "wired",
    title: "99 percent.",
    body: [
      "The EV charging predictor finally hit 99% on the holdout set. I re-ran it three times because I was sure the fold was leaking.",
      "It wasn't. XGBoost, tuned patiently, beat the LSTM I'd babyed for a week. Note to self: the boring model, tuned well, keeps winning.",
    ],
  },
  {
    id: "j-04",
    date: "APR 19",
    meta: "2026 · 2:05 AM",
    moon: "🌗",
    mood: "frustrated, then not",
    title: "NexusCrawl kept eating its own context.",
    body: [
      "The RAG pipeline was retrieving its own summaries as sources. A snake eating its tail, very confidently, at high speed.",
      "Fixed it by fingerprinting chunks and refusing self-citations. Two lines of code, four hours of staring. The two lines were worth it.",
    ],
  },
  {
    id: "j-03",
    date: "FEB 08",
    meta: "2026 · 10:30 PM",
    moon: "🌒",
    mood: "grateful",
    title: "The café paid in coffee again.",
    body: [
      "White Heart Café. Third year, third site refresh. They paid in coffee and cash again and I let them, because the coffee is honestly excellent.",
      "First client I ever had. Longest client I've ever kept. Some projects you do for the portfolio. This one I do for the people.",
    ],
  },
  {
    id: "j-02",
    date: "NOV 21",
    meta: "2025 · 12:15 AM",
    moon: "🌑",
    mood: "stung",
    title: "Rejected. Again.",
    body: [
      "Second Play Store rejection for the Android app. Policy 4.3 — they said it was a duplicate. It isn't. It just looks like everything else because I followed their own template.",
      "Going to rebuild the listing, add the video, appeal with screenshots. Shipping, it turns out, is a separate skill from building. Nobody tells you that.",
    ],
  },
  {
    id: "j-01",
    date: "MAR 02",
    meta: "2024 · 9:00 PM",
    moon: "🌔",
    mood: "electric",
    title: "Hello, World.",
    body: [
      "Wrote my first line of code tonight on a borrowed laptop. It printed Hello, World and I ran it maybe twenty times.",
      "It's a small thing. But it's the first thing I ever made that did exactly what I told it to. I think I'm going to like this.",
    ],
  },
];

const SERIF = { fontFamily: "Georgia, 'Times New Roman', serif" } as const;

export default function JournalApp() {
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#161a26]">
      {/* Faint paper-grain vignette so the indigo isn't flat. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 0%, rgba(201,168,106,0.06) 0%, rgba(22,26,38,0) 55%)",
        }}
      />

      {/* Header — the diary's cover plate. */}
      <div className="relative shrink-0 border-b border-[#c9a86a]/15 px-5 pb-3.5 pt-4">
        <div className="flex items-baseline justify-between">
          <div>
            <h2
              className="text-[17px] italic tracking-wide text-[#e8e2d4]"
              style={SERIF}
            >
              Journal
            </h2>
            <p
              className="mt-0.5 text-[10px] italic text-[#8b90a3]"
              style={SERIF}
            >
              field notes, written after midnight
            </p>
          </div>
          <div className="text-right">
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#c9a86a]/70">
              private
            </span>
            <p className="font-mono text-[9px] text-[#5b6072]">
              {ENTRIES.length} entries · 2024—2026
            </p>
          </div>
        </div>
      </div>

      {/* Entries — a spine down the left, dates as nodes. */}
      <div className="relative flex-1 overflow-y-auto px-5 pb-6 pt-4">
        {/* The spine. */}
        <div className="absolute bottom-4 left-[31px] top-4 w-px bg-[#c9a86a]/15" />

        <div className="space-y-6">
          {ENTRIES.map((entry, i) => (
            <motion.article
              key={entry.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * i, duration: 0.45, ease: "easeOut" }}
              className="relative pl-10"
            >
              {/* Date node on the spine. */}
              <span className="absolute left-[27px] top-1.5 h-2 w-2 rounded-full border border-[#c9a86a]/50 bg-[#161a26]" />

              {/* Date block. */}
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#c9a86a]">
                  {entry.date}
                </span>
                <span className="font-mono text-[9px] text-[#5b6072]">
                  {entry.meta}
                </span>
                <span className="text-[10px] opacity-70">{entry.moon}</span>
              </div>

              {/* Title + mood. */}
              <h3
                className="mt-1.5 text-[13.5px] italic leading-snug text-[#e8e2d4]"
                style={SERIF}
              >
                {entry.title}
              </h3>
              <span className="mt-1 inline-block rounded-full border border-[#c9a86a]/20 px-2 py-px font-mono text-[8px] uppercase tracking-[0.14em] text-[#c9a86a]/60">
                {entry.mood}
              </span>

              {/* Prose. */}
              <div className="mt-2 space-y-2">
                {entry.body.map((para, pi) => (
                  <p
                    key={pi}
                    className="text-[11.5px] leading-[1.75] text-[#b9becd]"
                    style={SERIF}
                  >
                    {para}
                  </p>
                ))}
              </div>
            </motion.article>
          ))}
        </div>

        {/* Closing line. */}
        <p
          className="mt-7 pl-10 text-[10px] italic text-[#5b6072]"
          style={SERIF}
        >
          — written at the desk, always a little past midnight
        </p>
      </div>
    </div>
  );
}
