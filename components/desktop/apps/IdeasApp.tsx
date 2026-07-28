"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * IdeasApp — sticky-note idea board.
 * Visual identity: physical cork board. Notes have slight random rotation,
 * deeper shadows, a warm board background. Feels tactile and playful.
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
  { name: "yellow", bg: "bg-amber-100", border: "border-amber-300/60", shadow: "shadow-amber-200/40" },
  { name: "blue", bg: "bg-sky-100", border: "border-sky-300/60", shadow: "shadow-sky-200/40" },
  { name: "green", bg: "bg-emerald-100", border: "border-emerald-300/60", shadow: "shadow-emerald-200/40" },
  { name: "pink", bg: "bg-rose-100", border: "border-rose-300/60", shadow: "shadow-rose-200/40" },
  { name: "purple", bg: "bg-violet-100", border: "border-violet-300/60", shadow: "shadow-violet-200/40" },
];

/** Deterministic slight rotation per note index for physical feel. */
const ROTATIONS = [-1.5, 1, -0.5, 2, -2, 0.5, 1.5, -1];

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
  const [undoIdea, setUndoIdea] = useState<Idea | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    setIdeas((prev) => {
      const deleted = prev.find((i) => i.id === id);
      if (deleted) {
        setUndoIdea(deleted);
        if (undoTimer.current) clearTimeout(undoTimer.current);
        undoTimer.current = setTimeout(() => setUndoIdea(null), 3000);
      }
      return prev.filter((i) => i.id !== id);
    });
  }, []);

  const undoDeleteIdea = useCallback(() => {
    if (!undoIdea) return;
    setIdeas((prev) => [undoIdea, ...prev]);
    setUndoIdea(null);
    if (undoTimer.current) clearTimeout(undoTimer.current);
  }, [undoIdea]);

  const getColorClasses = (colorName: string) => {
    return COLORS.find((c) => c.name === colorName) ?? COLORS[0];
  };

  return (
    <div className="flex h-full flex-col bg-orange-50/40">
      {/* Header + input — pin board header */}
      <div className="shrink-0 border-b border-orange-200/40 px-4 py-3">
        <h2 className="text-[11px] font-bold uppercase tracking-wider text-orange-900/60">📌 Ideas</h2>
        <div className="mt-2 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addIdea()}
            placeholder="Pin a thought..."
            className="flex-1 rounded-lg border border-orange-200/60 bg-white/80 px-3 py-1.5 text-[11px] text-zinc-700 placeholder:text-zinc-300 focus:border-orange-300 focus:outline-none"
          />
          <button
            onClick={addIdea}
            className="rounded-lg bg-orange-600 px-3 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-orange-500"
          >
            Pin
          </button>
        </div>
        {/* Color picker */}
        <div className="mt-2 flex gap-1.5">
          {COLORS.map((c, i) => (
            <button
              key={c.name}
              onClick={() => setColorIdx(i)}
              className={`h-4 w-4 rounded-full border-2 transition-transform ${c.bg} ${
                colorIdx === i ? "scale-125 border-zinc-500" : "border-transparent"
              }`}
              aria-label={c.name}
            />
          ))}
        </div>
      </div>

      {/* Ideas board — cork board */}
      <div className="relative flex-1 overflow-y-auto p-3">
        {ideas.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-[10px] italic text-orange-300">
              The board is empty. Pin something above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {ideas.map((idea, idx) => {
              const color = getColorClasses(idea.color);
              const rotation = ROTATIONS[idx % ROTATIONS.length];
              return (
                <div
                  key={idea.id}
                  className={`group relative rounded-sm border p-3 shadow-md ${color.bg} ${color.border} ${color.shadow}`}
                  style={{ transform: `rotate(${rotation}deg)` }}
                >
                  {/* Pin dot */}
                  <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-zinc-400 shadow-sm" />
                  <button
                    onClick={() => deleteIdea(idea.id)}
                    className="absolute right-1 top-1 hidden h-4 w-4 items-center justify-center rounded-full bg-black/[0.08] text-[9px] text-zinc-500 transition-colors hover:bg-black/[0.15] hover:text-zinc-700 group-hover:flex"
                    aria-label="Delete idea"
                  >
                    ×
                  </button>
                  <p className="mt-1 text-[10px] font-medium leading-relaxed text-zinc-700">
                    {idea.text}
                  </p>
                  <p className="mt-2 text-[8px] text-zinc-400">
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

        {/* Undo toast */}
        <AnimatePresence>
          {undoIdea && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-lg bg-zinc-800 px-3 py-1.5 shadow-lg"
            >
              <span className="text-[10px] text-white/70">Idea deleted</span>
              <button
                onClick={undoDeleteIdea}
                className="text-[10px] font-semibold text-emerald-400 transition-colors hover:text-emerald-300"
              >
                Undo
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
