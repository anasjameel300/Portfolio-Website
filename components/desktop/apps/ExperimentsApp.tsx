"use client";

import { useState } from "react";

/**
 * ExperimentsApp — experimental projects & prototypes.
 * Visual identity: lab notebook. Monospace type, pulsing status LEDs,
 * dark instrument-panel header. Feels like monitoring active processes.
 */

interface Experiment {
  id: string;
  name: string;
  status: "active" | "paused" | "archived";
  description: string;
  tags: string[];
}

const EXPERIMENTS: Experiment[] = [
  {
    id: "exp-1",
    name: "Neural Style Transfer CLI",
    status: "active",
    description: "Command-line tool applying artistic style transfer to image batches using PyTorch models.",
    tags: ["Python", "PyTorch", "CLI"],
  },
  {
    id: "exp-2",
    name: "Realtime Collab Canvas",
    status: "active",
    description: "Multiplayer drawing canvas with CRDTs for conflict-free sync. Exploring WebRTC data channels.",
    tags: ["TypeScript", "CRDT", "WebRTC"],
  },
  {
    id: "exp-3",
    name: "Ambient Sound Generator",
    status: "paused",
    description: "Procedural ambient audio using Web Audio API — rain, wind, café noise. For focus sessions.",
    tags: ["Web Audio", "Procedural"],
  },
  {
    id: "exp-4",
    name: "LLM Commit Messages",
    status: "paused",
    description: "Git hook that generates conventional commit messages from staged diffs using a local LLM.",
    tags: ["LLM", "Git", "Tooling"],
  },
  {
    id: "exp-5",
    name: "Pixel Sort Visualizer",
    status: "archived",
    description: "Interactive glitch art tool — sort pixels by brightness/hue with adjustable thresholds.",
    tags: ["Canvas", "Glitch Art"],
  },
];

const STATUS_CONFIG: Record<Experiment["status"], { dot: string; label: string; pulse: boolean }> = {
  active: { dot: "bg-emerald-400", label: "RUNNING", pulse: true },
  paused: { dot: "bg-amber-400", label: "PAUSED", pulse: false },
  archived: { dot: "bg-zinc-400", label: "DONE", pulse: false },
};

export default function ExperimentsApp() {
  const [filter, setFilter] = useState<"all" | Experiment["status"]>("all");

  const filtered = filter === "all"
    ? EXPERIMENTS
    : EXPERIMENTS.filter((e) => e.status === filter);

  return (
    <div className="flex h-full flex-col bg-slate-50/50">
      {/* Header — dark instrument panel */}
      <div className="shrink-0 bg-slate-800 px-4 py-3">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-200">
            ⚗ Lab
          </h2>
          <span className="font-mono text-[9px] text-slate-500">
            {EXPERIMENTS.filter((e) => e.status === "active").length} active
          </span>
        </div>
        {/* Filter tabs — terminal style */}
        <div className="mt-2 flex gap-1">
          {(["all", "active", "paused", "archived"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded px-2 py-0.5 font-mono text-[9px] uppercase tracking-wide transition-colors ${
                filter === f
                  ? "bg-slate-600 text-white"
                  : "text-slate-400 hover:bg-slate-700 hover:text-slate-200"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Experiment list — log entries */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        {filtered.map((exp) => {
          const cfg = STATUS_CONFIG[exp.status];
          return (
            <div
              key={exp.id}
              className="mb-2 rounded-lg border border-slate-200/60 bg-white/70 p-3 last:mb-0"
            >
              <div className="flex items-center gap-2">
                {/* Status LED */}
                <span className="relative flex h-2 w-2">
                  {cfg.pulse && (
                    <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${cfg.dot} opacity-60`} />
                  )}
                  <span className={`relative inline-flex h-2 w-2 rounded-full ${cfg.dot}`} />
                </span>
                <span className="font-mono text-[11px] font-semibold text-slate-700">
                  {exp.name}
                </span>
                <span className="ml-auto font-mono text-[8px] tracking-wider text-slate-400">
                  {cfg.label}
                </span>
              </div>
              <p className="mt-1.5 pl-4 text-[10px] leading-relaxed text-slate-500">
                {exp.description}
              </p>
              <div className="mt-2 flex flex-wrap gap-1 pl-4">
                {exp.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[8px] text-slate-500"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="mt-8 text-center font-mono text-[10px] text-slate-400">
            // no entries in this state
          </p>
        )}
      </div>
    </div>
  );
}
