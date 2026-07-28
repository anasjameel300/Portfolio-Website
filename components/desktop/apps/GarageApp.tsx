"use client";

import { useState } from "react";

/**
 * GarageApp — work-in-progress project tracker.
 * Shows current builds with progress bars, status, and next steps.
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

const STATUS_STYLES: Record<WipProject["status"], { label: string; class: string }> = {
  building: { label: "Building", class: "bg-emerald-100 text-emerald-700" },
  planning: { label: "Planning", class: "bg-sky-100 text-sky-700" },
  blocked: { label: "Blocked", class: "bg-red-100 text-red-600" },
};

export default function GarageApp() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="shrink-0 border-b border-black/[0.05] px-4 py-3">
        <h2 className="text-xs font-semibold text-zinc-700">Garage</h2>
        <p className="mt-0.5 text-[10px] text-zinc-400">
          {WIP_PROJECTS.length} projects in progress
        </p>
      </div>

      {/* Project list */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {WIP_PROJECTS.map((project) => {
          const status = STATUS_STYLES[project.status];
          const isExpanded = expandedId === project.id;

          return (
            <div
              key={project.id}
              className="mb-3 rounded-lg border border-black/[0.05] bg-white/50 p-3 last:mb-0"
            >
              <button
                onClick={() => setExpandedId(isExpanded ? null : project.id)}
                className="w-full text-left"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-zinc-700">
                    {project.name}
                  </span>
                  <span className={`rounded-full px-2 py-px text-[9px] font-medium ${status.class}`}>
                    {status.label}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/[0.06]">
                    <div
                      className="h-full rounded-full bg-zinc-700 transition-all"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-medium tabular-nums text-zinc-400">
                    {project.progress}%
                  </span>
                </div>
              </button>

              {/* Expanded details */}
              {isExpanded && (
                <div className="mt-3 border-t border-black/[0.04] pt-3">
                  <p className="text-[10px] leading-relaxed text-zinc-500">
                    {project.description}
                  </p>
                  <div className="mt-2">
                    <span className="text-[9px] font-medium uppercase tracking-wider text-zinc-400">
                      Next step
                    </span>
                    <p className="mt-0.5 text-[10px] text-zinc-600">
                      {project.nextStep}
                    </p>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded bg-black/[0.04] px-1.5 py-0.5 text-[9px] text-zinc-400"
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
  );
}
