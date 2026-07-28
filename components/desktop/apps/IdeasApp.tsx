"use client";

import { useState, useEffect, useCallback } from "react";

/**
 * IdeasApp — sticky-note idea board.
 * Create, edit, delete, and color-code ideas. Persists to localStorage.
 */

interface Idea {
  id: string;
  text: string;
  color: string;
  createdAt: number;
}

const STORAGE_KEY = "anas-os-ideas";

const COLORS = [
  { name: "yellow", bg: "bg-amber-50", border: "border-amber-200" },
  { name: "blue", bg: "bg-sky-50", border: "border-sky-200" },
  { name: "green", bg: "bg-emerald-50", border: "border-emerald-200" },
  { name: "pink", bg: "bg-rose-50", border: "border-rose-200" },
  { name: "purple", bg: "bg-violet-50", border: "border-violet-200" },
];

function loadIdeas(): Idea[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveIdeas(ideas: Idea[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
}

export default function IdeasApp() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [input, setInput] = useState("");
  const [colorIdx, setColorIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setIdeas(loadIdeas());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveIdeas(ideas);
  }, [ideas, loaded]);

  const addIdea = useCallback(() => {
    const text = input.trim();
    if (!text) return;
    const idea: Idea = {
      id: `idea-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      color: COLORS[colorIdx].name,
      createdAt: Date.now(),
    };
    setIdeas((prev) => [idea, ...prev]);
    setInput("");
    setColorIdx((prev) => (prev + 1) % COLORS.length);
  }, [input, colorIdx]);

  const deleteIdea = useCallback((id: string) => {
    setIdeas((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const getColorClasses = (colorName: string) => {
    return COLORS.find((c) => c.name === colorName) ?? COLORS[0];
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header + input */}
      <div className="shrink-0 border-b border-black/[0.05] px-4 py-3">
        <h2 className="text-xs font-semibold text-zinc-700">Ideas</h2>
        <div className="mt-2 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addIdea()}
            placeholder="Capture a thought..."
            className="flex-1 rounded-lg border border-black/[0.08] bg-white/60 px-3 py-1.5 text-[11px] text-zinc-700 placeholder:text-zinc-300 focus:border-zinc-300 focus:outline-none"
          />
          <button
            onClick={addIdea}
            className="rounded-lg bg-zinc-800 px-3 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-zinc-700"
          >
            Add
          </button>
        </div>
        {/* Color picker */}
        <div className="mt-2 flex gap-1.5">
          {COLORS.map((c, i) => (
            <button
              key={c.name}
              onClick={() => setColorIdx(i)}
              className={`h-4 w-4 rounded-full border-2 transition-transform ${c.bg} ${
                colorIdx === i ? "scale-110 border-zinc-400" : "border-transparent"
              }`}
              aria-label={c.name}
            />
          ))}
        </div>
      </div>

      {/* Ideas board */}
      <div className="flex-1 overflow-y-auto p-3">
        {ideas.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-[10px] italic text-zinc-400">
              No ideas yet. Type above to plant a seed.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {ideas.map((idea) => {
              const color = getColorClasses(idea.color);
              return (
                <div
                  key={idea.id}
                  className={`group relative rounded-lg border p-3 ${color.bg} ${color.border}`}
                >
                  <button
                    onClick={() => deleteIdea(idea.id)}
                    className="absolute right-1.5 top-1.5 hidden h-4 w-4 items-center justify-center rounded-full bg-black/[0.06] text-[9px] text-zinc-400 transition-colors hover:bg-black/[0.12] hover:text-zinc-600 group-hover:flex"
                    aria-label="Delete idea"
                  >
                    ×
                  </button>
                  <p className="text-[10px] leading-relaxed text-zinc-700">
                    {idea.text}
                  </p>
                  <p className="mt-2 text-[8px] text-zinc-300">
                    {new Date(idea.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
