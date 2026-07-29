"use client";

import { useState } from "react";

/**
 * ExperimentsApp — an internal engineering dashboard.
 *
 * Per the workspace PRD: Dark. Dense. Technical. Running projects,
 * research, current experiments, progress, version numbers. Feels like
 * an internal dashboard the team checks over coffee — metrics strip,
 * status LEDs, build meters, and every experiment pinned to a version.
 */

type ExpStatus = "active" | "paused" | "archived";

interface Experiment {
  id: string;
  name: string;
  version: string;
  status: ExpStatus;
  progress: number; // 0-100
  lastRun: string;
  description: string;
  tags: string[];
}

const EXPERIMENTS: Experiment[] = [
  {
    id: "exp-1",
    name: "Neural Style Transfer CLI",
    version: "v1.2.0",
    status: "active",
    progress: 78,
    lastRun: "2h ago",
    description: "Batch artistic style transfer over image folders using PyTorch. Tuning content/style weight ratios.",
    tags: ["Python", "PyTorch", "CLI"],
  },
  {
    id: "exp-2",
    name: "Realtime Collab Canvas",
    version: "v0.6.3",
    status: "active",
    progress: 54,
    lastRun: "20m ago",
    description: "Multiplayer drawing with CRDTs for conflict-free sync. Exploring WebRTC data channels for low-latency strokes.",
    tags: ["TypeScript", "CRDT", "WebRTC"],
  },
  {
    id: "exp-3",
    name: "Ambient Sound Generator",
    version: "v0.4.1",
    status: "paused",
    progress: 40,
    lastRun: "6d ago",
    description: "Procedural rain, wind, and café noise via the Web Audio API. For focus sessions. Paused — needs a better noise buffer.",
    tags: ["Web Audio", "Procedural"],
  },
  {
    id: "exp-4",
    name: "LLM Commit Messages",
    version: "v0.2.0",
    status: "paused",
    progress: 30,
    lastRun: "12d ago",
    description: "Git hook that drafts conventional commit messages from staged diffs using a local LLM. Paused on token cost.",
    tags: ["LLM", "Git", "Tooling"],
  },
  {
    id: "exp-5",
    name: "Pixel Sort Visualizer",
    version: "v1.0.0",
    status: "archived",
    progress: 100,
    lastRun: "shipped",
    description: "Interactive glitch art — sort pixels by brightness/hue with adjustable thresholds. Done and released.",
    tags: ["Canvas", "Glitch Art"],
  },
];

const STATUS_META: Record<
  ExpStatus,
  { led: string; label: string; meter: string; pulse: boolean }
> = {
  active: { led: "bg-emerald-400", label: "RUNNING", meter: "bg-emerald-400", pulse: true },
  paused: { led: "bg-amber-400", label: "PAUSED", meter: "bg-amber-400", pulse: false },
  archived: { led: "bg-zinc-500", label: "DONE", meter: "bg-zinc-500", pulse: false },
};

const MONO = { fontFamily: "'JetBrains Mono', 'Courier New', Courier, monospace" } as const;

export default function ExperimentsApp() {
  const [filter, setFilter] = useState<"all" | ExpStatus>("all");

  const filtered =
    filter === "all" ? EXPERIMENTS : EXPERIMENTS.filter((e) => e.status === filter);

  const activeCount = EXPERIMENTS.filter((e) => e.status === "active").length;
  const avgProgress = Math.round(
    EXPERIMENTS.reduce((sum, e) => sum + e.progress, 0) / EXPERIMENTS.length,
  );

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#0d1117]">
      {/* Instrument header + metrics strip. */}
      <div className="shrink-0 border-b border-[#21262d] bg-[#10141a] px-4 pb-3 pt-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[12px] font-bold uppercase tracking-[0.2em] text-[#c9d1d9]" style={MONO}>
            ⚗ Lab
          </h2>
          <span className="text-[9px] tracking-[0.14em] text-[#586069]" style={MONO}>
            internal · engineering
          </span>
        </div>

        {/* Metrics strip. */}
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          <div className="border border-[#21262d] bg-[#0d1117] px-2 py-1.5">
            <p className="text-[8px] uppercase tracking-[0.16em] text-[#586069]" style={MONO}>
              active
            </p>
            <p className="text-[14px] font-bold text-emerald-400" style={MONO}>
              {activeCount}
            </p>
          </div>
          <div className="border border-[#21262d] bg-[#0d1117] px-2 py-1.5">
            <p className="text-[8px] uppercase tracking-[0.16em] text-[#586069]" style={MONO}>
              avg build
            </p>
            <p className="text-[14px] font-bold text-[#c9d1d9]" style={MONO}>
              {avgProgress}%
            </p>
          </div>
          <div className="border border-[#21262d] bg-[#0d1117] px-2 py-1.5">
            <p className="text-[8px] uppercase tracking-[0.16em] text-[#586069]" style={MONO}>
              uptime
            </p>
            <p className="text-[14px] font-bold text-[#c9d1d9]" style={MONO}>
              99.2%
            </p>
          </div>
        </div>

        {/* Filter segments. */}
        <div className="mt-2.5 flex gap-1">
          {(["all", "active", "paused", "archived"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] transition-colors ${
                filter === f
                  ? "bg-[#21262d] text-[#c9d1d9]"
                  : "text-[#586069] hover:bg-[#161b22] hover:text-[#8b949e]"
              }`}
              style={MONO}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Experiment panels. */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <div className="space-y-2">
          {filtered.map((exp) => {
            const meta = STATUS_META[exp.status];
            return (
              <div
                key={exp.id}
                className="border border-[#21262d] bg-[#10141a] px-3 py-2.5"
              >
                <div className="flex items-center gap-2">
                  {/* Status LED. */}
                  <span className="relative flex h-2 w-2 shrink-0">
                    {meta.pulse && (
                      <span
                        className={`absolute inline-flex h-full w-full animate-ping rounded-full ${meta.led} opacity-50`}
                      />
                    )}
                    <span className={`relative inline-flex h-2 w-2 rounded-full ${meta.led}`} />
                  </span>
                  <span className="text-[11.5px] font-bold text-[#c9d1d9]" style={MONO}>
                    {exp.name}
                  </span>
                  <span className="text-[9px] text-[#586069]" style={MONO}>
                    {exp.version}
                  </span>
                  <span className="ml-auto text-[8px] tracking-[0.16em] text-[#8b949e]" style={MONO}>
                    {meta.label}
                  </span>
                </div>

                {/* Build meter + last run. */}
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#21262d]">
                    <div
                      className={`h-full rounded-full ${meta.meter} transition-all`}
                      style={{ width: `${exp.progress}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-[9px] tabular-nums text-[#8b949e]" style={MONO}>
                    {exp.progress}%
                  </span>
                  <span className="text-[8px] text-[#586069]" style={MONO}>
                    {exp.lastRun}
                  </span>
                </div>

                <p className="mt-1.5 text-[9.5px] leading-relaxed text-[#8b949e]" style={MONO}>
                  {exp.description}
                </p>

                <div className="mt-2 flex flex-wrap gap-1">
                  {exp.tags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-[#21262d] bg-[#161b22] px-1.5 py-0.5 text-[8px] text-[#586069]"
                      style={MONO}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <p className="mt-8 text-center text-[10px] text-[#586069]" style={MONO}>
            // no experiments in this state
          </p>
        )}
      </div>
    </div>
  );
}
