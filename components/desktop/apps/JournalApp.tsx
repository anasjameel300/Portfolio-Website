"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * JournalApp — functional note-taking / journaling app.
 * Persists entries to localStorage. Create, edit, delete entries.
 */

interface JournalEntry {
  id: string;
  title: string;
  body: string;
  createdAt: number;
  updatedAt: number;
}

const STORAGE_KEY = "anas-os-journal";

function loadEntries(): JournalEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveEntries(entries: JournalEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function JournalApp() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [undoEntry, setUndoEntry] = useState<JournalEntry | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load from localStorage on mount.
  useEffect(() => {
    setEntries(loadEntries());
    setLoaded(true);
  }, []);

  // Persist on change.
  useEffect(() => {
    if (loaded) saveEntries(entries);
  }, [entries, loaded]);

  const createEntry = useCallback(() => {
    const now = Date.now();
    const entry: JournalEntry = {
      id: `j-${now}-${Math.random().toString(36).slice(2, 7)}`,
      title: "",
      body: "",
      createdAt: now,
      updatedAt: now,
    };
    setEntries((prev) => [entry, ...prev]);
    setActiveId(entry.id);
    setTitle("");
    setBody("");
  }, []);

  const selectEntry = useCallback((entry: JournalEntry) => {
    setActiveId(entry.id);
    setTitle(entry.title);
    setBody(entry.body);
  }, []);

  const updateActive = useCallback(
    (newTitle: string, newBody: string) => {
      setTitle(newTitle);
      setBody(newBody);
      if (!activeId) return;
      setEntries((prev) =>
        prev.map((e) =>
          e.id === activeId
            ? { ...e, title: newTitle, body: newBody, updatedAt: Date.now() }
            : e,
        ),
      );
    },
    [activeId],
  );

  const deleteEntry = useCallback(
    (id: string) => {
      const deleted = entries.find((e) => e.id === id);
      if (!deleted) return;
      setEntries((prev) => prev.filter((e) => e.id !== id));
      if (activeId === id) {
        setActiveId(null);
        setTitle("");
        setBody("");
      }
      // Show undo toast.
      setUndoEntry(deleted);
      if (undoTimer.current) clearTimeout(undoTimer.current);
      undoTimer.current = setTimeout(() => setUndoEntry(null), 3000);
    },
    [activeId, entries],
  );

  const undoDelete = useCallback(() => {
    if (!undoEntry) return;
    setEntries((prev) => [undoEntry, ...prev]);
    setUndoEntry(null);
    if (undoTimer.current) clearTimeout(undoTimer.current);
  }, [undoEntry]);

  return (
    <div className="relative flex h-full">
      {/* Sidebar — entry list */}
      <div className="flex w-[168px] shrink-0 flex-col border-r border-black/[0.06] bg-black/[0.02]">
        <div className="flex items-center justify-between px-3 py-2.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Entries
          </span>
          <button
            onClick={createEntry}
            className="flex h-5 w-5 items-center justify-center rounded-md bg-zinc-800 text-[13px] leading-none text-white transition-colors hover:bg-zinc-700"
            aria-label="New entry"
          >
            +
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-2 pb-2">
          {entries.length === 0 && (
            <p className="mt-6 px-2 text-center text-[10px] italic text-zinc-400">
              No entries yet.
            </p>
          )}
          {entries.map((entry) => (
            <button
              key={entry.id}
              onClick={() => selectEntry(entry)}
              className={`group mb-1 w-full rounded-lg px-2.5 py-2 text-left transition-colors ${
                activeId === entry.id
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-600 hover:bg-black/[0.04]"
              }`}
            >
              <p className="truncate text-[11px] font-medium">
                {entry.title || "Untitled"}
              </p>
              <p
                className={`mt-0.5 text-[9px] ${
                  activeId === entry.id ? "text-white/50" : "text-zinc-400"
                }`}
              >
                {formatDate(entry.updatedAt)}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Editor */}
      <div className="flex flex-1 flex-col">
        {activeId ? (
          <>
            <div className="flex items-center justify-between px-4 pt-3">
              <input
                value={title}
                onChange={(e) => updateActive(e.target.value, body)}
                placeholder="Title"
                className="w-full bg-transparent text-sm font-semibold text-zinc-800 placeholder:text-zinc-300 focus:outline-none"
              />
              <button
                onClick={() => deleteEntry(activeId)}
                className="ml-2 shrink-0 rounded-md px-1.5 py-0.5 text-[10px] text-red-400 transition-colors hover:bg-red-50 hover:text-red-500"
              >
                Delete
              </button>
            </div>
            <textarea
              value={body}
              onChange={(e) => updateActive(title, e.target.value)}
              placeholder="Write something..."
              className="flex-1 resize-none bg-transparent px-4 py-3 text-xs leading-relaxed text-zinc-700 placeholder:text-zinc-300 focus:outline-none"
            />
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-2">
            <p className="text-xs text-zinc-400">Select an entry or create a new one.</p>
            <button
              onClick={createEntry}
              className="rounded-lg bg-zinc-800 px-3 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-zinc-700"
            >
              New Entry
            </button>
          </div>
        )}
      </div>

      {/* Undo toast */}
      <AnimatePresence>
        {undoEntry && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-lg bg-zinc-800 px-3 py-1.5 shadow-lg"
          >
            <span className="text-[10px] text-white/70">Entry deleted</span>
            <button
              onClick={undoDelete}
              className="text-[10px] font-semibold text-emerald-400 transition-colors hover:text-emerald-300"
            >
              Undo
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
