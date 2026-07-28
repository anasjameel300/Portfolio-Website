"use client";

import { PROJECTS } from "@/lib/projects";

/**
 * WorkspaceApp — the projects portfolio.
 * Scrollable list of project cards with name, description, stack tags,
 * and external link. Hover: border brightens, slight lift.
 */

export default function WorkspaceApp() {
  return (
    <div className="flex flex-col gap-2 p-4">
      {/* Header */}
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
          Projects
        </h2>
        <span className="text-[10px] text-zinc-400">{PROJECTS.length} shipped</span>
      </div>

      {/* Project cards */}
      {PROJECTS.map((project) => (
        <a
          key={project.index}
          href={project.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group block rounded-lg border border-black/[0.06] bg-white/[0.45] p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-black/[0.1] hover:bg-white/[0.7] hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              {/* Name + year */}
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-[10px] text-zinc-400">
                  {project.index}
                </span>
                <h3 className="text-sm font-medium text-zinc-800 transition-colors group-hover:text-zinc-950">
                  {project.name}
                </h3>
                <span className="text-[10px] text-zinc-400">{project.year}</span>
              </div>

              {/* Description */}
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-500">
                {project.description}
              </p>

              {/* Stack tags */}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-black/[0.07] bg-white/[0.5] px-2 py-0.5 text-[9px] font-medium tracking-wide text-zinc-500"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* External link arrow */}
            <span className="mt-1 shrink-0 text-zinc-300 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-zinc-600">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17L17 7M17 7H7M17 7v10" />
              </svg>
            </span>
          </div>
        </a>
      ))}
    </div>
  );
}
