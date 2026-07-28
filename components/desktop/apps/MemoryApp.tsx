"use client";

import { useState } from "react";

/**
 * MemoryApp — memory fragments viewer.
 * Visual identity: dreamy reverie. Flowing vertical scroll, generous
 * whitespace, larger text for quotes, soft violet gradients.
 * Feels like reading someone's private journal by candlelight.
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
    date: "2019",
    mood: "wonder",
  },
  {
    id: "mem-2",
    type: "quote",
    text: "The best way to predict the future is to build it.",
    date: "2020",
    mood: "resolve",
  },
  {
    id: "mem-3",
    type: "moment",
    text: "Submitted my first Android app to the Play Store at 2 AM. Rejected twice. Approved on the third try. Felt invincible.",
    date: "2021",
    mood: "triumph",
  },
  {
    id: "mem-4",
    type: "moment",
    text: "Moved to a new city. One bag, one laptop, no plan. The train station smelled like rain and possibility.",
    date: "2022",
    mood: "uncertainty",
  },
  {
    id: "mem-5",
    type: "milestone",
    text: "First freelance client. Built a website for a local café. They paid me in coffee and cash. Both were needed.",
    date: "2023",
    mood: "gratitude",
  },
  {
    id: "mem-6",
    type: "quote",
    text: "Ship it. Perfection is the enemy of done.",
    date: "2024",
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

const TYPE_STYLES: Record<MemoryFragment["type"], { accent: string; bg: string }> = {
  moment: { accent: "text-sky-400", bg: "from-sky-50/60" },
  quote: { accent: "text-violet-400", bg: "from-violet-50/60" },
  milestone: { accent: "text-amber-400", bg: "from-amber-50/60" },
};

export default function MemoryApp() {
  const [selected, setSelected] = useState<MemoryFragment | null>(null);

  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-violet-50/40 to-white">
      {/* Header — minimal, ethereal */}
      <div className="shrink-0 px-5 pb-2 pt-4 text-center">
        <h2 className="text-[13px] font-light tracking-[0.15em] text-zinc-500">
          memory fragments
        </h2>
        <p className="mt-1 text-[9px] italic text-zinc-300">
          {FRAGMENTS.length} moments preserved
        </p>
      </div>

      {/* Flowing scroll */}
      <div className="flex-1 overflow-y-auto px-5 py-3">
        {selected ? (
          /* Detail — full immersion */
          <div className="flex h-full flex-col items-center justify-center">
            <button
              onClick={() => setSelected(null)}
              className="mb-6 text-[10px] text-zinc-300 transition-colors hover:text-zinc-600"
            >
              ← drift back
            </button>
            <div className="max-w-[280px] text-center">
              <span className={`text-lg ${TYPE_STYLES[selected.type].accent}`}>
                {selected.type === "quote" ? "❝" : selected.type === "milestone" ? "◆" : "◈"}
              </span>
              <p className="mt-4 text-[13px] font-light leading-[1.8] text-zinc-700">
                {selected.type === "quote" ? `"${selected.text}"` : selected.text}
              </p>
              <div className="mt-6 flex items-center justify-center gap-3 text-[9px] text-zinc-300">
                <span>{selected.date}</span>
                <span>·</span>
                <span className="italic">{selected.mood}</span>
              </div>
            </div>
          </div>
        ) : (
          /* Stream view — vertical flow, no grid */
          <div className="space-y-4">
            {FRAGMENTS.map((frag) => {
              const style = TYPE_STYLES[frag.type];
              const isQuote = frag.type === "quote";
              return (
                <button
                  key={frag.id}
                  onClick={() => setSelected(frag)}
                  className={`block w-full rounded-xl bg-gradient-to-r ${style.bg} to-transparent p-4 text-left transition-all hover:shadow-sm`}
                >
                  {isQuote ? (
                    <p className="text-center text-[12px] font-light italic leading-relaxed text-zinc-600">
                      &ldquo;{frag.text}&rdquo;
                    </p>
                  ) : (
                    <p className="text-[11px] leading-[1.7] text-zinc-600">
                      {frag.text}
                    </p>
                  )}
                  <div className={`mt-2 flex items-center gap-2 ${isQuote ? "justify-center" : ""}`}>
                    <span className={`text-[9px] ${style.accent}`}>
                      {frag.type === "quote" ? "❝" : frag.type === "milestone" ? "◆" : "◈"}
                    </span>
                    <span className="text-[8px] text-zinc-300">{frag.date}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
