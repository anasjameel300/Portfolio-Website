"use client";

import { useState } from "react";
import { PROJECTS } from "@/lib/projects";

/**
 * ArchivesApp — project history timeline.
 * Visual identity: warm archive, sepia tones, year section dividers.
 * Feels like browsing a physical catalog or library index.
 */

export default function ArchivesApp() {
  const [expanded, setExpanded] = useState<string | null>(null);

  // Sort by year descending and group by year.
  const sorted = [...PROJECTS].sort((a, b) => b.year.localeCompare(a.year));
  const years = [...new Set(sorted.map((p) => p.year))];

  return (
    <div className="flex h-full flex-col bg-amber-50/30">
      {/* Header — warm archive feel */}
      <div className="shrink-0 border-b border-amber-200/40 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm">🗂️</span>
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-900/70">
            Archives
          </h2>
        </div>
        <p className="mt-1 font-mono text-[9px] text-amber-700/50">
          {PROJECTS.length} records · {sorted[sorted.length - 1]?.year}—{sorted[0]?.year}
        </p>
      </div>

      {/* Timeline grouped by year */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {years.map((year) => {
          const yearProjects = sorted.filter((p) => p.year === year);
          return (
            <div key={year} className="mb-5 last:mb-0">
              {/* Year divider */}
              <div className="mb-3 flex items-center gap-2">
                <span className="font-mono text-[13px] font-bold tabular-nums text-amber-800/80">
                  {year}
                </span>
                <div className="h-px flex-1 bg-gradient-to-r from-amber-300/50 to-transparent" />
              </div>

              {/* Entries */}
              <div className="space-y-2 border-l-2 border-amber-200/50 pl-4">
                {yearProjects.map((project) => (
                  <div key={project.index} className="relative">
                    {/* Timeline node */}
                    <span className="absolute -left-[21px] top-2 h-2 w-2 rounded-full border-2 border-amber-400/60 bg-amber-50" />

                    <button
                      onClick={() => setExpanded(expanded === project.index ? null : project.index)}
                      className="w-full rounded-lg px-3 py-2 text-left transition-colors hover:bg-amber-100/40"
                    >
                      <span className="text-[11px] font-semibold text-zinc-700">
                        {project.name}
                      </span>
                      <span className="ml-2 text-[9px] text-amber-600/60">
                        {project.category}
                      </span>
                    </button>

                    {/* Expanded card */}
                    {expanded === project.index && (
                      <div className="mx-2 mb-2 rounded-lg border border-amber-200/40 bg-white/70 p-3 shadow-sm">
                        <p className="text-[10px] leading-relaxed text-zinc-600">
                          {project.description}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {project.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] text-amber-800/70"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                        <a
                          href={project.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-block text-[10px] font-medium text-amber-700 underline decoration-amber-300 underline-offset-2 transition-colors hover:text-amber-900"
                        >
                          View project →
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
