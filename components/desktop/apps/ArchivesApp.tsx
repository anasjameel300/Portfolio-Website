"use client";

import { useState } from "react";
import { PROJECTS } from "@/lib/projects";
import { useAmbientStore } from "@/lib/ambient-store";

/**
 * ArchivesApp — the project registry, kept like a historical ledger.
 *
 * Per the workspace PRD: Editorial. Clean. Warm. Cream background.
 * Timeline. Projects grouped by year. A scrolling vertical archive that
 * feels like opening historical records. So the Archives is a registry:
 * parchment, record numbers, file-folder year tabs, and an ACCESSIONED
 * stamp on every entry. The Workspace is the gallery; this is the vault.
 */

const SERIF = { fontFamily: "Georgia, 'Times New Roman', serif" } as const;
const MONO = { fontFamily: "'Courier New', Courier, monospace" } as const;

export default function ArchivesApp() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const bumpProjectOpen = useAmbientStore((s) => s.bumpProjectOpen);

  // Group by year, newest first.
  const sorted = [...PROJECTS].sort((a, b) => b.year.localeCompare(a.year));
  const years = [...new Set(sorted.map((p) => p.year))];

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#f2e8d5]">
      {/* Ledger cover plate — double rule, like a bound register. */}
      <div className="shrink-0 border-b-4 border-double border-[#a08c6b]/50 px-5 pb-3.5 pt-4">
        <div className="flex items-start justify-between">
          <div>
            <h2
              className="text-[16px] font-semibold uppercase tracking-[0.24em] text-[#4a3f30]"
              style={SERIF}
            >
              Archives
            </h2>
            <p className="mt-1 text-[10px] italic text-[#8a7c66]" style={SERIF}>
              the project registry · historical record
            </p>
          </div>
          <div className="text-right" style={MONO}>
            <p className="text-[9px] tracking-[0.14em] text-[#8a7c66]">
              {PROJECTS.length} RECORDS
            </p>
            <p className="text-[9px] tracking-[0.14em] text-[#a0522d]">
              EST. 2019
            </p>
          </div>
        </div>
      </div>

      {/* The vault — scrolling record shelves. */}
      <div className="flex-1 overflow-y-auto px-5 pb-6 pt-4">
        {years.map((year) => {
          const yearProjects = sorted.filter((p) => p.year === year);
          return (
            <div key={year} className="mb-5 last:mb-0">
              {/* File-folder tab for the year. */}
              <div className="mb-2 flex items-end">
                <span
                  className="rounded-t-md border border-b-0 border-[#c9b896] bg-[#e9dcc3] px-3 py-1 text-[11px] font-bold tabular-nums tracking-[0.18em] text-[#6b5b42]"
                  style={MONO}
                >
                  {year}
                </span>
                <div className="h-px flex-1 bg-[#c9b896]" />
                <span className="pb-0.5 pl-2 text-[8px] tracking-[0.14em] text-[#a08c66]" style={MONO}>
                  {yearProjects.length} FILE{yearProjects.length > 1 ? "S" : ""}
                </span>
              </div>

              {/* Records. */}
              <div className="space-y-1.5">
                {yearProjects.map((project) => {
                  const isOpen = expanded === project.index;
                  return (
                    <div
                      key={project.index}
                      className={`border bg-[#f7f0e1] transition-colors ${
                        isOpen ? "border-[#a0522d]/50" : "border-[#d4c4a8]"
                      }`}
                    >
                      <button
                        onClick={() => setExpanded(isOpen ? null : project.index)}
                        className="flex w-full items-center gap-3 px-3 py-2 text-left"
                      >
                        {/* Record number. */}
                        <span className="w-14 shrink-0 text-[9px] tabular-nums tracking-[0.1em] text-[#a08c66]" style={MONO}>
                          REC-{project.index}
                        </span>
                        {/* Name. */}
                        <span className="flex-1 text-[12.5px] font-medium text-[#4a3f30]" style={SERIF}>
                          {project.name}
                        </span>
                        {/* Category. */}
                        <span className="text-[9px] italic text-[#8a7c66]" style={SERIF}>
                          {project.category}
                        </span>
                        {/* Expand cue. */}
                        <span className="w-4 text-center text-[10px] text-[#a0522d]" style={MONO}>
                          {isOpen ? "−" : "+"}
                        </span>
                      </button>

                      {/* Opened record card. */}
                      {isOpen && (
                        <div className="border-t border-dashed border-[#c9b896] px-3 pb-3 pt-2.5">
                          <p className="text-[10.5px] leading-relaxed text-[#5c4f3d]" style={SERIF}>
                            {project.description}
                          </p>
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                            {project.stack.map((tech) => (
                              <span
                                key={tech}
                                className="border border-[#c9b896] bg-[#e9dcc3] px-1.5 py-0.5 text-[8.5px] text-[#6b5b42]"
                                style={MONO}
                              >
                                {tech}
                              </span>
                            ))}
                            {/* Accessioned stamp. */}
                            <span
                              className="ml-auto -rotate-3 border border-[#b0413e]/60 px-1.5 py-px text-[8px] font-bold tracking-[0.16em] text-[#b0413e]/80"
                              style={MONO}
                            >
                              ACCESSIONED {project.year}
                            </span>
                          </div>
                          <a
                            href={project.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => bumpProjectOpen()}
                            className="mt-2.5 inline-block text-[10px] font-medium text-[#a0522d] underline decoration-[#a0522d]/40 underline-offset-2 transition-colors hover:text-[#7c3d20]"
                            style={SERIF}
                          >
                            retrieve full record →
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* End of records. */}
        <div className="mt-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#c9b896]" />
          <span className="text-[9px] uppercase tracking-[0.2em] text-[#a08c66]" style={MONO}>
            end of records
          </span>
          <div className="h-px flex-1 bg-[#c9b896]" />
        </div>
      </div>
    </div>
  );
}
