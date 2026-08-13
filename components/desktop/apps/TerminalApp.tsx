"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { PROJECTS, PROFILE } from "@/lib/projects";

/**
 * TerminalApp — a shell that actually works.
 *
 * Per the workspace PRD: no fake hacking. Every command does something
 * real. Supports help, about/whoami, projects/ls, skills, timeline,
 * resume, contact, theme (cycles color phosphor), clear — and coffee.
 */

interface Line {
  type: "input" | "output" | "neofetch";
  text: string;
}

type ThemeId = "dark" | "phosphor" | "amber";

interface Theme {
  bg: string;
  prompt: string;
  text: string;
  input: string;
  cursor: string;
  next: ThemeId;
  label: string;
}

const THEMES: Record<ThemeId, Theme> = {
  dark: {
    bg: "bg-[#1a1d23]",
    prompt: "text-emerald-400/80",
    text: "text-zinc-400",
    input: "text-zinc-200",
    cursor: "bg-zinc-300/80",
    next: "phosphor",
    label: "dark",
  },
  phosphor: {
    bg: "bg-[#0a1408]",
    prompt: "text-green-400/90",
    text: "text-green-300/70",
    input: "text-green-200",
    cursor: "bg-green-300/80",
    next: "amber",
    label: "green phosphor",
  },
  amber: {
    bg: "bg-[#1c1408]",
    prompt: "text-amber-400/90",
    text: "text-amber-200/70",
    input: "text-amber-100",
    cursor: "bg-amber-300/80",
    next: "dark",
    label: "amber",
  },
};

const HELP_TEXT = [
  "Available commands:",
  "  help      — show this message",
  "  about     — who is anas?",
  "  projects  — list shipped projects (alias: ls)",
  "  skills    — the toolbox",
  "  timeline  — the journey so far",
  "  resume    — the one-pager",
  "  contact   — reach out",
  "  theme     — cycle terminal phosphor",
  "  clear     — clear the terminal",
].join("\n");

const ABOUT_TEXT = [
  "anas.dev",
  "Software Engineer — Jamshedpur, India",
  "",
  "Mobile ecosystems, machine learning, and products that ship.",
  "I build things people actually use.",
].join("\n");

const SKILLS_TEXT = [
  "Languages   TypeScript · Python · Kotlin · SQL",
  "Frontend    Next.js · React · Framer Motion · Tailwind",
  "Mobile      Android · React Native · Expo",
  "ML / Data   XGBoost · LSTM · PyTorch · LiDAR · GIS",
  "Tooling     Git · Node.js · Zustand · Vercel",
].join("\n");

const TIMELINE_TEXT = [
  "2024  First line of code — Intro to AI and a Hello World on a borrowed laptop",
  "2024  First Android app — rejected twice, shipped on the third try",
  "2025  First freelance client — a café, paid in coffee and cash",
  "2025  CalmAi — a compassionate AI companion for Android",
  "2026  CareerPolished · NexusCrawl · EV predictor · GeoSpatial pipeline",
  "now   Building this workspace, and whatever's next",
].join("\n");

const RESUME_TEXT = [
  "anas.dev — Software Engineer",
  "Jamshedpur, India · IST",
  "",
  "Shipped 7 projects across web, mobile, and ML.",
  "Highlights: CareerPolished (AI career suite), NexusCrawl (RAG",
  "knowledge bases), EV charging predictor (99% accuracy).",
  "",
  "Full details: see 'projects' and 'contact'.",
].join("\n");

const CONTACT_TEXT = [
  `GitHub    ${PROFILE.github}`,
  `X         ${PROFILE.x}`,
  `LinkedIn  ${PROFILE.linkedin}`,
].join("\n");

const COFFEE_TEXT = [
  "      ( (",
  "       ) )",
  "    ┌─────┐",
  "    │     │]",
  "    └─────┘",
  "  fresh brew. anas is probably caffeinated.",
].join("\n");

function getProjectsText(): string {
  return PROJECTS.map((p) => `  ${p.index}  ${p.name} (${p.year}) — ${p.category}`).join("\n");
}

function processCommand(input: string): string {
  const cmd = input.trim().toLowerCase();

  switch (cmd) {
    case "help":
      return HELP_TEXT;
    case "about":
    case "whoami":
      return ABOUT_TEXT;
    case "projects":
    case "ls":
      return getProjectsText();
    case "skills":
      return SKILLS_TEXT;
    case "timeline":
      return TIMELINE_TEXT;
    case "resume":
      return RESUME_TEXT;
    case "contact":
      return CONTACT_TEXT;
    case "coffee":
      return COFFEE_TEXT;
    case "theme":
      return "__THEME__";
    case "clear":
      return "__CLEAR__";
    case "":
      return "";
    default:
      return `command not found: ${input.trim()} — try 'help'`;
  }
}

const ARCH_LOGO = `
                   -\`
                  .o+\`
                 \`ooo/
                \`+oooo:
               \`+oooooo:
               -+oooooo+:
             \`/:-:++oooo+:
            \`/++++/+++++++:
           \`/++++++++++++++:
          \`/+++ooooooooooooo/\`
         ./ooosssso++osssssso+\`
        .oossssso-\`\`\`\`/ossssss+\`
       -osssssso.      :ssssssso.
      :osssssss/        osssso+++.
     /ossssssss/        +ssssooo/-
   \`/ossssso+/:-        -:/+osssso+-
  \`+sso+:-\`                 \`.-/+oso:
 \`++:.                           \`-/+/
 .\`                                 \`/
`;

function NeofetchOutput({ themeClass }: { themeClass: string }) {
  return (
    <div className="flex flex-col sm:flex-row gap-6 mb-4">
      <div className="text-sky-400 font-bold whitespace-pre">
        {ARCH_LOGO.replace(/^\\n/, '')}
      </div>
      <div className={`flex flex-col justify-center ${themeClass}`}>
        <div className="mb-2">
          <span className="text-sky-400 font-bold">anas</span>@<span className="text-sky-400 font-bold">portfolio</span>
          <br/>
          <span>--------------</span>
        </div>
        <div><span className="text-sky-400 font-bold">OS:</span> anas.dev OS x86_64</div>
        <div><span className="text-sky-400 font-bold">Host:</span> Jamshedpur, India</div>
        <div><span className="text-sky-400 font-bold">Kernel:</span> Software Engineer</div>
        <div><span className="text-sky-400 font-bold">Uptime:</span> Since 2024</div>
        <div><span className="text-sky-400 font-bold">Packages:</span> 7 shipped</div>
        <div><span className="text-sky-400 font-bold">Shell:</span> zsh</div>
        <div><span className="text-sky-400 font-bold">Language:</span> TypeScript, Python, Kotlin</div>
        <div><span className="text-sky-400 font-bold">Framework:</span> Next.js, React Native</div>
        <div><span className="text-sky-400 font-bold">ML:</span> XGBoost, PyTorch</div>
        <div className="mt-3 flex gap-1">
          <div className="w-4 h-4 bg-zinc-800"></div>
          <div className="w-4 h-4 bg-red-500"></div>
          <div className="w-4 h-4 bg-green-500"></div>
          <div className="w-4 h-4 bg-yellow-500"></div>
          <div className="w-4 h-4 bg-blue-500"></div>
          <div className="w-4 h-4 bg-purple-500"></div>
          <div className="w-4 h-4 bg-cyan-500"></div>
          <div className="w-4 h-4 bg-zinc-200"></div>
        </div>
      </div>
    </div>
  );
}

export default function TerminalApp() {
  const [lines, setLines] = useState<Line[]>([
    { type: "neofetch", text: "" } as Line,
    { type: "output", text: "type 'help' to begin." },
    { type: "output", text: "" }
  ]);
  const [input, setInput] = useState("");
  const [theme, setTheme] = useState<ThemeId>("dark");
  const [cursorVisible, setCursorVisible] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const t = THEMES[theme];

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
      const newLines: Line[] = [...lines, { type: "input", text: value }];

      const result = processCommand(value);

      if (result === "__CLEAR__") {
        setLines([]);
        return;
      }

      if (result === "__THEME__") {
        const next = THEMES[theme].next;
        setTheme(next);
        newLines.push({ type: "output", text: `theme → ${THEMES[next].label}` });
        setLines(newLines);
        return;
      }

      if (result) {
        newLines.push({ type: "output", text: result });
      }

      setLines(newLines);
    },
    [input, lines, theme],
  );

  return (
    <div
      className="flex h-full flex-col p-2 font-mono text-xs"
      onClick={focusInput}
    >
      {/* Terminal surface inside the light window */}
      <div className={`flex flex-1 flex-col overflow-hidden rounded-lg ${t.bg} shadow-inner transition-colors duration-500`}>
        {/* Output area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5">
          {lines.map((line, i) => (
            <div key={i} className="whitespace-pre-wrap leading-relaxed">
              {line.type === "input" ? (
                <span>
                  <span className={t.prompt}>anas@portfolio</span>
                  <span className="text-zinc-600"> ~ % </span>
                  <span className={t.input}>{line.text}</span>
                </span>
              ) : line.type === "neofetch" ? (
                <NeofetchOutput themeClass={t.text} />
              ) : (
                <span className={t.text}>{line.text}</span>
              )}
            </div>
          ))}

          {/* Active prompt */}
          <form onSubmit={handleSubmit} className="flex items-center">
            <span className={t.prompt}>anas@portfolio</span>
            <span className="text-zinc-600">&nbsp;~ %&nbsp;</span>
            <span className="relative flex-1">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className={`w-full bg-transparent ${t.input} caret-transparent outline-none`}
                autoFocus
                spellCheck={false}
                autoComplete="off"
              />
              {/* Custom cursor */}
              <span
                className={`pointer-events-none absolute top-0 h-full w-[6px] ${t.cursor}`}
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
