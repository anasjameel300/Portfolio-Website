"use client";

import { PROFILE } from "@/lib/projects";

/**
 * ContactApp — profile card with social links.
 * Centered, minimal, elegant. Links open in new tab.
 */

const LINKS = [
  {
    label: "GitHub",
    href: PROFILE.github,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
      </svg>
    ),
  },
  {
    label: "X / Twitter",
    href: PROFILE.x,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4l11.733 16h4.267l-11.733-16zM4 20l6.768-6.768M13.228 10.772L20 4" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: PROFILE.linkedin,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM6 9H2v12h4zM4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
      </svg>
    ),
  },
];

export default function ContactApp() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 p-6">
      {/* Profile */}
      <div className="text-center">
        <h2 className="text-base font-medium text-zinc-800">{PROFILE.name}</h2>
        <p className="mt-1 text-xs text-zinc-500">
          {PROFILE.location} · {PROFILE.timezoneLabel}
        </p>
      </div>

      {/* Divider */}
      <div className="h-px w-16 bg-black/[0.08]" />

      {/* Links */}
      <div className="flex w-full max-w-[240px] flex-col gap-2">
        {LINKS.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3 rounded-lg border border-black/[0.06] bg-white/[0.45] px-4 py-2.5 transition-all duration-300 hover:border-black/[0.1] hover:bg-white/[0.7] hover:shadow-sm"
          >
            <span className="text-zinc-400 transition-colors group-hover:text-zinc-700">
              {link.icon}
            </span>
            <span className="flex-1 text-xs font-medium text-zinc-600 transition-colors group-hover:text-zinc-900">
              {link.label}
            </span>
            <span className="text-zinc-300 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-zinc-600">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17L17 7M17 7H7M17 7v10" />
              </svg>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
