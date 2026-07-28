"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { PROJECTS, PROFILE } from "@/lib/projects";

/**
 * TerminalApp — interactive fake shell.
 * Recognizes: help, projects/ls, whoami, contact, clear.
 * Unknown commands get a "command not found" response.
 */

interface Line {
  type: "input" | "output";
  text: string;
}

const HELP_TEXT = [
  "Available commands:",
  "  help      — show this message",
  "  projects  — list shipped projects",
  "  ls        — alias for projects",
  "  whoami    — who is anas?",
  "  contact   — reach out",
  "  clear     — clear the terminal",
].join("\n");

const WHOAMI_TEXT = [
  "Anas Jameel",
  "Software Engineer — Jamshedpur, India",
  "",
  "Mobile ecosystems, machine learning, and products that ship.",
  "I build things people actually use.",
].join("\n");

const CONTACT_TEXT = [
  `GitHub    ${PROFILE.github}`,
  `X         ${PROFILE.x}`,
  `LinkedIn  ${PROFILE.linkedin}`,
].join("\n");

function getProjectsText(): string {
  return PROJECTS.map((p) => `  ${p.index}  ${p.name} (${p.year}) — ${p.category}`).join("\n");
}

function processCommand(input: string): string {
  const cmd = input.trim().toLowerCase();

  switch (cmd) {
    case "help":
      return HELP_TEXT;
    case "projects":
    case "ls":
      return getProjectsText();
    case "whoami":
      return WHOAMI_TEXT;
    case "contact":
      return CONTACT_TEXT;
    case "clear":
      return "__CLEAR__";
    case "":
      return "";
    default:
      return `command not found: ${input.trim()}`;
  }
}

export default function TerminalApp() {
  const [lines, setLines] = useState<Line[]>([
    { type: "output", text: "anas terminal v1.0 — type 'help' to begin." },
    { type: "output", text: "" },
  ]);
  const [input, setInput] = useState("");
  const [cursorVisible, setCursorVisible] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Cursor blink.
  useEffect(() => {
    const iv = setInterval(() => setCursorVisible((v) => !v), 530);
    return () => clearInterval(iv);
  }, []);

  // Auto-scroll on new lines.
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  // Focus input when clicking anywhere in the terminal.
  const focusInput = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const value = input;
      setInput("");

      // Add the input line.
      const newLines: Line[] = [
        ...lines,
        { type: "input", text: value },
      ];

      const result = processCommand(value);

      if (result === "__CLEAR__") {
        setLines([]);
        return;
      }

      if (result) {
        newLines.push({ type: "output", text: result });
      }

      setLines(newLines);
    },
    [input, lines],
  );

  return (
    <div
      className="flex h-full flex-col p-2 font-mono text-xs"
      onClick={focusInput}
    >
      {/* Dark terminal surface inside the light window */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-lg bg-[#1a1d23] shadow-inner">
        {/* Output area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5">
        {lines.map((line, i) => (
          <div key={i} className="whitespace-pre-wrap leading-relaxed">
            {line.type === "input" ? (
              <span>
                <span className="text-emerald-400/80">anas@portfolio</span>
                <span className="text-zinc-600"> ~ % </span>
                <span className="text-zinc-200">{line.text}</span>
              </span>
            ) : (
              <span className="text-zinc-400">{line.text}</span>
            )}
          </div>
        ))}

        {/* Active prompt */}
        <form onSubmit={handleSubmit} className="flex items-center">
          <span className="text-emerald-400/80">anas@portfolio</span>
          <span className="text-zinc-600">&nbsp;~ %&nbsp;</span>
          <span className="relative flex-1">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full bg-transparent text-zinc-200 caret-transparent outline-none"
              autoFocus
              spellCheck={false}
              autoComplete="off"
            />
            {/* Custom cursor */}
            <span
              className="pointer-events-none absolute top-0 h-full w-[6px] bg-zinc-300/80"
              style={{
                left: `${input.length * 7.2}px`,
                opacity: cursorVisible ? 1 : 0,
              }}
            />
          </span>
        </form>
        </div>
      </div>
    </div>
  );
}
