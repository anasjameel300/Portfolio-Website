"use client";

import { useState } from "react";
import { PROJECTS } from "@/lib/projects";

/**
 * ArchivesApp — project history timeline.
 * Browse shipped projects chronologically with expandable details.
 */

export default function ArchivesApp() {
  const [expanded, setExpanded] = useState<string | null>(null);

  // Sort by year descending.
  const sorted = [...PROJECTS].sort((a, b) => b.year.localeCompare(a.year));

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="shrink-0 border-b border-black/[0.05] px-4 py-3">
        <h2 className="text-xs font-semibold text-zinc-700">Project Archives</h2>
        <p className="mt-0.5 text-[10px] text-zinc-400">
          {PROJECTS.length} shipped projects · {sorted[0]?.year}–{sorted[sorted.length - 1]?.year}
        </p>
      </div>

      {/* Timeline */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        <div className="relative ml-2 border-l border-zinc-200">
          {sorted.map((project) => (
            <div key={project.index} className="relative mb-4 pl-5 last:mb-0">
              {/* Timeline dot */}
              <span className="absolute -left-[5px] top-1.5 h-[9px] w-[9px] rounded-full border-2 border-zinc-300 bg-white" />

              <button
                onClick={() => setExpanded(expanded === project.index ? null : project.index)}
                className="w-full text-left"
              >
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-zinc-700">
                    {project.name}
                  </span>
                  <span className="rounded-full bg-zinc-100 px-1.5 py-px text-[9px] font-medium text-zinc-400">
                    {project.year}
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] text-zinc-400">
                  {project.category}
                </p>
              </button>

              {/* Expanded details */}
              {expanded === project.index && (
                <div className="mt-2 rounded-lg bg-black/[0.03] p-3">
                  <p className="text-[11px] leading-relaxed text-zinc-600">
                    {project.description}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-zinc-800 px-1.5 py-0.5 text-[9px] font-medium text-white/80"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-[10px] font-medium text-zinc-500 underline decoration-zinc-300 underline-offset-2 transition-colors hover:text-zinc-800"
                  >
                    View project →
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
