"use client";

import { useState } from "react";

/**
 * GarageApp — work-in-progress project tracker.
 * Visual identity: industrial workshop. Bold progress bars, colored
 * status strips on the left edge, high-contrast labels.
 * Feels like a project board in a maker space.
 */

interface WipProject {
  id: string;
  name: string;
  description: string;
  progress: number; // 0-100
  status: "building" | "planning" | "blocked";
  nextStep: string;
  stack: string[];
}

const WIP_PROJECTS: WipProject[] = [
  {
    id: "wip-1",
    name: "Portfolio OS v2",
    description: "This desktop environment. Adding window snapping, multi-workspace, and snap layouts.",
    progress: 72,
    status: "building",
    nextStep: "Implement window resize handles",
    stack: ["Next.js", "Framer Motion", "Zustand"],
  },
  {
    id: "wip-2",
    name: "DevFlow CLI",
    description: "Terminal productivity suite — git shortcuts, project scaffolding, and daily standup notes.",
    progress: 35,
    status: "building",
    nextStep: "Add plugin system for custom commands",
    stack: ["Node.js", "Ink", "TypeScript"],
  },
  {
    id: "wip-3",
    name: "Habitat",
    description: "Minimal habit tracker with streaks, heatmaps, and gentle nudges. No gamification spam.",
    progress: 15,
    status: "planning",
    nextStep: "Design data model and sync strategy",
    stack: ["React Native", "Expo", "SQLite"],
  },
  {
    id: "wip-4",
    name: "TypeSpeed",
    description: "Typing speed test with code snippets instead of random words. Measure real-world WPM.",
    progress: 50,
    status: "blocked",
    nextStep: "Fix mobile keyboard layout detection",
    stack: ["Svelte", "Vite", "TypeScript"],
  },
];

const STATUS_CONFIG: Record<WipProject["status"], { strip: string; badge: string; bar: string }> = {
  building: { strip: "border-l-emerald-400", badge: "bg-emerald-500", bar: "bg-emerald-500" },
  planning: { strip: "border-l-sky-400", badge: "bg-sky-500", bar: "bg-sky-500" },
  blocked: { strip: "border-l-red-400", badge: "bg-red-500", bar: "bg-red-400" },
};

export default function GarageApp() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="flex h-full flex-col bg-zinc-50/80">
      {/* Header — bold, industrial */}
      <div className="shrink-0 border-b-2 border-zinc-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[12px] font-bold uppercase tracking-wider text-zinc-800">
            🔧 Garage
          </h2>
          <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[9px] font-bold text-white">
            {WIP_PROJECTS.length} WIP
          </span>
        </div>
      </div>

      {/* Project cards with status strips */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <div className="space-y-2.5">
          {WIP_PROJECTS.map((project) => {
            const cfg = STATUS_CONFIG[project.status];
            const isExpanded = expandedId === project.id;

            return (
              <div
                key={project.id}
                className={`rounded-lg border border-l-4 border-zinc-200/80 bg-white shadow-sm ${cfg.strip}`}
              >
                <button
                  onClick={() => setExpandedId(isExpanded ? null : project.id)}
                  className="w-full p-3 text-left"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-zinc-800">
                      {project.name}
                    </span>
                    {/* Status dot */}
                    <span className={`h-2.5 w-2.5 rounded-sm ${cfg.badge}`} />
                  </div>

                  {/* Bold progress bar */}
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-sm bg-zinc-100">
                      <div
                        className={`h-full rounded-sm ${cfg.bar} transition-all`}
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold tabular-nums text-zinc-600">
                      {project.progress}%
                    </span>
                  </div>
                </button>

                {/* Expanded details */}
                {isExpanded && (
                  <div className="border-t border-zinc-100 px-3 pb-3 pt-2.5">
                    <p className="text-[10px] leading-relaxed text-zinc-500">
                      {project.description}
                    </p>
                    <div className="mt-2.5 rounded-md bg-zinc-50 px-2.5 py-2">
                      <span className="text-[8px] font-bold uppercase tracking-wider text-zinc-400">
                        Next →
                      </span>
                      <p className="mt-0.5 text-[10px] font-medium text-zinc-700">
                        {project.nextStep}
                      </p>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-sm bg-zinc-800 px-1.5 py-0.5 text-[8px] font-bold text-white/80"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
