"use client";

import { useState } from "react";

/**
 * MemoryApp — memory fragments viewer.
 * A reflective collection of moments, quotes, and milestones.
 * Fits the narrative theme of identity and reconstruction.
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
    text: "\"The best way to predict the future is to build it.\" — Alan Kay",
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
    text: "\"Ship it. Perfection is the enemy of done.\" — every deadline ever",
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

const TYPE_ICONS: Record<MemoryFragment["type"], string> = {
  moment: "◈",
  quote: "❝",
  milestone: "◆",
};

const TYPE_COLORS: Record<MemoryFragment["type"], string> = {
  moment: "text-sky-500",
  quote: "text-violet-500",
  milestone: "text-amber-500",
};

export default function MemoryApp() {
  const [selected, setSelected] = useState<MemoryFragment | null>(null);
  const [filter, setFilter] = useState<"all" | MemoryFragment["type"]>("all");

  const filtered = filter === "all"
    ? FRAGMENTS
    : FRAGMENTS.filter((f) => f.type === filter);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="shrink-0 border-b border-black/[0.05] px-4 py-3">
        <h2 className="text-xs font-semibold text-zinc-700">Memory Fragments</h2>
        <div className="mt-2 flex gap-1.5">
          {(["all", "moment", "quote", "milestone"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium capitalize transition-colors ${
                filter === f
                  ? "bg-zinc-800 text-white"
                  : "bg-black/[0.04] text-zinc-500 hover:bg-black/[0.07]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Fragments grid */}
      <div className="flex-1 overflow-y-auto p-3">
        {selected ? (
          /* Detail view */
          <div className="flex h-full flex-col">
            <button
              onClick={() => setSelected(null)}
              className="mb-3 self-start text-[10px] font-medium text-zinc-400 transition-colors hover:text-zinc-700"
            >
              ← Back
            </button>
            <div className="flex-1 rounded-xl bg-black/[0.02] p-4">
              <div className="flex items-center gap-2">
                <span className={`text-sm ${TYPE_COLORS[selected.type]}`}>
                  {TYPE_ICONS[selected.type]}
                </span>
                <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                  {selected.type} · {selected.date}
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-700">
                {selected.text}
              </p>
              <p className="mt-4 text-[10px] italic text-zinc-400">
                mood: {selected.mood}
              </p>
            </div>
          </div>
        ) : (
          /* Grid view */
          <div className="grid grid-cols-2 gap-2">
            {filtered.map((frag) => (
              <button
                key={frag.id}
                onClick={() => setSelected(frag)}
                className="rounded-lg border border-black/[0.04] bg-white/50 p-3 text-left transition-all hover:border-black/[0.08] hover:shadow-sm"
              >
                <span className={`text-xs ${TYPE_COLORS[frag.type]}`}>
                  {TYPE_ICONS[frag.type]}
                </span>
                <p className="mt-1.5 line-clamp-3 text-[10px] leading-relaxed text-zinc-600">
                  {frag.text}
                </p>
                <p className="mt-2 text-[9px] text-zinc-300">{frag.date}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
