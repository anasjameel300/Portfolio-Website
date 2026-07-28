"use client";

import { useState } from "react";

/**
 * ExperimentsApp — experimental projects & prototypes.
 * A curated list of works-in-progress and explorations.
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

const STATUS_STYLES: Record<Experiment["status"], string> = {
  active: "bg-emerald-100 text-emerald-700",
  paused: "bg-amber-100 text-amber-700",
  archived: "bg-zinc-100 text-zinc-500",
};

export default function ExperimentsApp() {
  const [filter, setFilter] = useState<"all" | Experiment["status"]>("all");

  const filtered = filter === "all"
    ? EXPERIMENTS
    : EXPERIMENTS.filter((e) => e.status === filter);

  return (
    <div className="flex h-full flex-col">
      {/* Header + filters */}
      <div className="shrink-0 border-b border-black/[0.05] px-4 py-3">
        <h2 className="text-xs font-semibold text-zinc-700">Experiments</h2>
        <div className="mt-2 flex gap-1.5">
          {(["all", "active", "paused", "archived"] as const).map((f) => (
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

      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {filtered.map((exp) => (
          <div
            key={exp.id}
            className="mb-3 rounded-lg border border-black/[0.05] bg-white/50 p-3 last:mb-0"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-zinc-700">
                {exp.name}
              </span>
              <span
                className={`rounded-full px-2 py-px text-[9px] font-medium capitalize ${STATUS_STYLES[exp.status]}`}
              >
                {exp.status}
              </span>
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-500">
              {exp.description}
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {exp.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded bg-black/[0.04] px-1.5 py-0.5 text-[9px] text-zinc-400"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="mt-8 text-center text-[10px] italic text-zinc-400">
            Nothing in this category.
          </p>
        )}
      </div>
    </div>
  );
}
