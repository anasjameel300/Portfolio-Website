"use client";

import { useState } from "react";
import { PROJECTS } from "@/lib/projects";
import { useAmbientStore } from "@/lib/ambient-store";

/**
 * WorkspaceApp — the studio index.
 *
 * The central showcase. Editorial and confident: oversized project names,
 * hairline rules, hover to reveal the story and the stack. Reads like a
 * design studio's selected-works index — never a card grid.
 */

export default function WorkspaceApp() {
  const [active, setActive] = useState<string | null>(null);
  const bumpProjectOpen = useAmbientStore((s) => s.bumpProjectOpen);

  const firstYear = PROJECTS[PROJECTS.length - 1]?.year ?? "—";
  const lastYear = PROJECTS[0]?.year ?? "—";

  return (
    <div className="flex h-full flex-col bg-[#faf8f4]">
      {/* ——— Masthead ——— */}
      <div className="shrink-0 border-b border-zinc-200 px-5 pb-4 pt-5">
        <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-zinc-400">
          Anas Jameel — Selected Works
        </p>
        <div className="mt-2 flex items-baseline justify-between">
          <h2 className="text-[22px] font-semibold tracking-tight text-zinc-900">
            Workspace
          </h2>
          <span className="font-mono text-[10px] tabular-nums text-zinc-400">
            {String(PROJECTS.length).padStart(2, "0")} projects · {firstYear}—{lastYear}
          </span>
        </div>
      </div>

      {/* ——— The index ——— */}
      <div className="flex-1 overflow-y-auto px-5 py-1">
        {PROJECTS.map((project) => {
          const isActive = active === project.index;
          return (
            <a
              key={project.index}
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => setActive(project.index)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(project.index)}
              onBlur={() => setActive(null)}
              onClick={() => bumpProjectOpen()}
              className="group block border-b border-zinc-200/70 py-3.5 outline-none last:border-b-0"
            >
              {/* Index · name · year · arrow */}
              <div className="flex items-baseline gap-3">
                <span
                  className="font-mono text-[10px] tabular-nums text-zinc-400 transition-colors"
                  style={isActive ? { color: "var(--accent)" } : undefined}
                >
                  {project.index}
                </span>
                <h3
                  className="flex-1 truncate text-[16px] font-semibold tracking-tight text-zinc-700 transition-colors"
                  style={isActive ? { color: "var(--accent)" } : undefined}
                >
                  {project.name}
                </h3>
                <span className="font-mono text-[10px] tabular-nums text-zinc-400">
                  {project.year}
                </span>
                <span
                  className={`text-zinc-300 transition-all duration-300 ${
                    isActive ? "translate-x-0.5 text-zinc-700" : ""
                  }`}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 17L17 7M17 7H7M17 7v10" />
                  </svg>
                </span>
              </div>

              {/* Reveal — the story and the stack */}
              <div
                className={`grid transition-all duration-300 ease-out ${
                  isActive ? "mt-2 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="pl-7 pr-6 text-[11px] leading-relaxed text-zinc-500">
                    {project.description}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5 pl-7">
                    <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-wider text-white">
                      {project.category}
                    </span>
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-zinc-300 px-2 py-0.5 text-[8px] font-medium tracking-wide text-zinc-500"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </a>
          );
        })}
      </div>

      {/* ——— Colophon ——— */}
      <div className="shrink-0 border-t border-zinc-200 px-5 py-2.5">
        <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-zinc-400">
          hover a row for the story · click to open
        </p>
      </div>
    </div>
  );
}
