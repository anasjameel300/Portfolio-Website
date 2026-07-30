"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { PROFILE } from "@/lib/projects";
import { useDesktopStore } from "@/lib/desktop-store";

/**
 * ContactApp — "Radio." A conversation over the airwaves.
 *
 * Per the workspace PRD, Radio replaces the chatbot. It should feel like
 * tuning into a late-night transmission and talking to Anas directly —
 * never a generic assistant.
 *
 * Phase 4 deepens the hardware: a canvas of soft static that breathes
 * (and brightens while transmitting), a VU signal meter that comes alive
 * on air, a "tuning in" burst of static before each reply lands, and a
 * speaker-grille + tube-glow warmth. Replies still arrive slowly, typed
 * out like a voice coming through the speaker — driven by a lightweight
 * keyword engine written in a real voice.
 */

interface Transmission {
  id: string;
  from: "you" | "anas";
  text: string;
}

/* ——— The reply engine — keyword matched, written in a real voice ——— */
const RULES: { match: RegExp; replies: string[] }[] = [
  {
    match: /\b(hello|hi|hey|yo|sup)\b/i,
    replies: [
      "Hey. You're coming through clear. Ask me about the work, the failures, or how any of it started.",
      "Signal received. What do you want to know — the projects, the stack, or the story behind them?",
    ],
  },
  {
    match: /(project|building|working on|what.*(made|built)|show me|portfolio)/i,
    replies: [
      "Lately it's CareerPolished — an AI career suite built to outsmart ATS filters. Before that, NexusCrawl, which turns any site or PDF into something you can chat with. The Workspace app has the full shelf.",
      "Seven shipped, a few still warm. CareerPolished and NexusCrawl are the recent ones — open the Workspace app for the whole catalog with links.",
    ],
  },
  {
    match: /(fail|failure|mistake|went wrong|rejected|broke|struggle)/i,
    replies: [
      "My first Android app got rejected from the Play Store. Twice. Approved on the third try. That taught me more than any course — shipping is a skill separate from coding.",
      "Plenty. A whole graveyard of half-built ideas. The useful ones taught me to ship smaller and sooner. Perfection is the enemy of done.",
    ],
  },
  {
    match: /(stack|tech|language|framework|tool|what do you use)/i,
    replies: [
      "TypeScript and Next.js are home base. Kotlin when it's Android, Python when it's data or ML. Framer Motion for the feel, Zustand for the state. Boring tools, used well.",
      "The short version: TypeScript, Next.js, React. The long version depends on the problem — Kotlin for mobile, Python and XGBoost for ML.",
    ],
  },
  {
    match: /(journey|story|start|began|how did|background|about you|who are you)/i,
    replies: [
      "Started in 2019 with a Hello World on a borrowed laptop. First real client was a café — they paid in coffee and cash. Been shipping ever since.",
      "Anas Jameel, software engineer from Jamshedpur, India. From a borrowed laptop in 2019 to a shelf of products. The throughline: I'd rather build the thing than talk about building it.",
    ],
  },
  {
    match: /(career|job|hire|work with|freelance|available|recruit)/i,
    replies: [
      "I build products end to end — mobile, web, ML. If you're making something and want someone who actually ships, the links at the top of this dial are the fastest way to me.",
      "Open to the right thing. I care about building products people use, not padding a resume. Reach me through the links up top.",
    ],
  },
  {
    match: /(contact|reach|email|connect|social|github|linkedin)/i,
    replies: [
      "GitHub, X, and LinkedIn are pinned to the top of this dial — one click and you're through. That's the fastest way to actually reach me.",
    ],
  },
  {
    match: /\b(coffee|tea)\b/i,
    replies: [
      "Coffee. Black. A café client once paid me in it, and honestly the exchange rate was fair.",
    ],
  },
  {
    match: /(this (site|portfolio|workspace|desktop)|the desktop|this os|cool)/i,
    replies: [
      "This whole workspace is one of the projects — a reality breach that reconstructs into a desktop. Next.js, Framer Motion, Zustand. Meta, I know.",
    ],
  },
];

const FALLBACK: string[] = [
  "You're breaking up a little. Try asking about my projects, my stack, a failure, or how I got started.",
  "Static on that one. I'm better at building than small talk — ask me about the work, the journey, or the tech.",
];

const SUGGESTIONS = [
  "What are you building?",
  "Tell me about a failure",
  "What's your stack?",
  "How did you start?",
];

function getReply(input: string): string {
  for (const rule of RULES) {
    if (rule.match.test(input)) {
      return rule.replies[Math.floor(Math.random() * rule.replies.length)];
    }
  }
  return FALLBACK[Math.floor(Math.random() * FALLBACK.length)];
}

const SOCIALS = [
  { label: "github", href: PROFILE.github },
  { label: "x", href: PROFILE.x },
  { label: "linkedin", href: PROFILE.linkedin },
];

/* ——— Soft static — a small canvas of gentle noise, scaled up ——— */
function SoftStatic({ active, calm }: { active: boolean; calm: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 110;
    const h = 80;
    canvas.width = w;
    canvas.height = h;

    const draw = () => {
      const img = ctx.createImageData(w, h);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255;
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    };

    draw();
    // Calm mode: a single still frame of grain, no flicker.
    if (calm) return;

    const iv = setInterval(draw, 90);
    return () => clearInterval(iv);
  }, [calm]);

  return (
    <canvas
      ref={ref}
      className="pointer-events-none absolute inset-0 z-10 h-full w-full transition-opacity duration-500"
      style={{
        opacity: active ? 0.075 : 0.035,
        mixBlendMode: "screen",
        imageRendering: "pixelated",
      }}
    />
  );
}

/* ——— VU signal meter — bars that breathe while on air ——— */
function VuMeter({ live, calm }: { live: boolean; calm: boolean }) {
  const [levels, setLevels] = useState<number[]>(() => Array(7).fill(0.16));

  useEffect(() => {
    if (!live || calm) {
      setLevels(Array(7).fill(0.16));
      return;
    }
    const iv = setInterval(() => {
      setLevels(Array(7).fill(0).map(() => 0.22 + Math.random() * 0.78));
    }, 320);
    return () => clearInterval(iv);
  }, [live, calm]);

  return (
    <div className="flex items-end gap-1.5">
      <span className="font-mono text-[7px] tracking-[0.18em] text-amber-100/30">SIG</span>
      <div className="flex h-3.5 items-end gap-[3px]">
        {levels.map((lv, i) => (
          <span
            key={i}
            className="w-[3px] rounded-sm bg-amber-400 transition-all duration-300 ease-out"
            style={{ height: `${lv * 100}%`, opacity: live ? 0.85 : 0.3 }}
          />
        ))}
      </div>
    </div>
  );
}

export default function ContactApp() {
  const calm = useDesktopStore((s) => s.reducedMotion);

  const [messages, setMessages] = useState<Transmission[]>([
    {
      id: "boot",
      from: "anas",
      text: "You've found my frequency. Ask me about the projects, the failures, the stack — or how any of it started. I'm listening.",
    },
  ]);
  const [input, setInput] = useState("");
  const [incoming, setIncoming] = useState("");
  const [onAir, setOnAir] = useState(false);
  const [tuning, setTuning] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const typingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pendingRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep the log pinned to the latest transmission.
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, incoming, tuning]);

  // Clear timers on unmount.
  useEffect(
    () => () => {
      if (typingRef.current) clearInterval(typingRef.current);
      if (pendingRef.current) clearTimeout(pendingRef.current);
    },
    [],
  );

  const transmit = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text || onAir) return;
      setInput("");
      setMessages((prev) => [...prev, { id: `you-${Date.now()}`, from: "you", text }]);
      setOnAir(true);
      setTuning(true);

      const reply = getReply(text);
      // A beat of static while we tune in, then the reply types itself in.
      pendingRef.current = setTimeout(() => {
        setTuning(false);
        let i = 0;
        typingRef.current = setInterval(() => {
          i += 1;
          setIncoming(reply.slice(0, i));
          if (i >= reply.length) {
            if (typingRef.current) clearInterval(typingRef.current);
            typingRef.current = null;
            setIncoming("");
            setMessages((prev) => [...prev, { id: `anas-${Date.now()}`, from: "anas", text: reply }]);
            setOnAir(false);
          }
        }, 20);
      }, 750);
    },
    [onAir],
  );

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#17120d] text-amber-100/80">
      {/* Soft static — breathes, brightens while transmitting. */}
      <SoftStatic active={onAir} calm={calm} />

      {/* Scanlines + warm tube vignette (glow deepens on air). */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{ background: "repeating-linear-gradient(0deg, transparent 0 2px, #fff 2px 3px)" }}
      />
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: onAir ? 1 : 0.6,
          background: "radial-gradient(ellipse at 50% 0%, rgba(240,160,92,0.14) 0%, transparent 60%)",
        }}
      />

      {/* ——— Tuner header — speaker-grille warmth behind the dial ——— */}
      <div
        className="relative shrink-0 border-b border-amber-500/15 px-4 pb-3 pt-3.5"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(240,160,92,0.03) 0 1px, transparent 1px 4px)",
        }}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="font-mono text-[13px] font-bold tracking-[0.25em] text-amber-300">
              ANAS.FM
            </p>
            <p className="mt-0.5 font-mono text-[8px] tracking-[0.2em] text-amber-100/40">
              88.7 MHz · {PROFILE.timezoneLabel} · late-night broadcast
            </p>
          </div>
          {/* ON AIR lamp */}
          <div className="flex items-center gap-2 pt-0.5">
            <span
              className={`h-2 w-2 rounded-full transition-all duration-500 ${
                onAir ? "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]" : "bg-amber-900/60"
              }`}
            />
            <span
              className={`font-mono text-[9px] font-bold tracking-[0.2em] ${
                onAir ? "text-red-400" : "text-amber-100/30"
              }`}
            >
              {onAir ? "ON AIR" : "STANDBY"}
            </span>
          </div>
        </div>

        {/* Frequency ticks with a lit needle at 88.7 */}
        <div className="mt-3 flex h-3 items-end gap-[3px]">
          {Array.from({ length: 40 }).map((_, i) => (
            <span
              key={i}
              className={`w-px ${i === 27 ? "bg-amber-300" : "bg-amber-500/25"}`}
              style={{
                height: i % 5 === 0 ? "100%" : "45%",
                boxShadow: i === 27 ? "0 0 6px rgba(252,211,77,0.8)" : undefined,
              }}
            />
          ))}
          <span className="ml-1 -translate-y-0.5 font-mono text-[8px] text-amber-400/70">◉ 88.7</span>
        </div>

        {/* Socials on the dial + live VU meter */}
        <div className="mt-2.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[9px] tracking-[0.15em] text-amber-200/45 underline decoration-amber-500/30 underline-offset-2 transition-colors hover:text-amber-200"
              >
                {s.label}
              </a>
            ))}
          </div>
          <VuMeter live={onAir} calm={calm} />
        </div>
      </div>

      {/* ——— Transmission log ——— */}
      <div ref={scrollRef} className="relative z-20 flex-1 space-y-3.5 overflow-y-auto px-4 py-4">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.from === "you" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[82%] ${m.from === "you" ? "text-right" : "text-left"}`}>
              <p
                className={`mb-1 font-mono text-[8px] tracking-[0.2em] ${
                  m.from === "you" ? "text-amber-100/35" : "text-amber-400/60"
                }`}
              >
                {m.from === "you" ? "YOU ▸" : "◂ ANAS"}
              </p>
              <p
                className={`inline-block rounded-lg px-3 py-2 text-left text-[11px] leading-relaxed ${
                  m.from === "you"
                    ? "bg-amber-100/10 text-amber-100/85"
                    : "border border-amber-500/15 bg-amber-500/[0.07] text-amber-100/90"
                }`}
              >
                {m.text}
              </p>
            </div>
          </div>
        ))}

        {/* Incoming transmission — tunes in, then types itself out. */}
        {onAir && (
          <div className="flex justify-start">
            <div className="max-w-[82%] text-left">
              <p className="mb-1 font-mono text-[8px] tracking-[0.2em] text-amber-400/60">◂ ANAS</p>
              <p className="inline-block rounded-lg border border-amber-500/15 bg-amber-500/[0.07] px-3 py-2 text-[11px] leading-relaxed text-amber-100/90">
                {tuning ? (
                  <span className="tracking-[0.2em] text-amber-400/60">· · tuning in · ·</span>
                ) : (
                  <>
                    {incoming || <span className="text-amber-400/50">· · ·</span>}
                    <span className="ml-0.5 inline-block h-3 w-[5px] animate-pulse bg-amber-400/70 align-middle" />
                  </>
                )}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ——— Tune-in suggestions ——— */}
      <div className="relative z-20 shrink-0 px-4 pb-2">
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => transmit(s)}
              disabled={onAir}
              className="rounded-full border border-amber-500/20 bg-amber-500/[0.05] px-2.5 py-1 font-mono text-[9px] text-amber-200/60 transition-colors hover:border-amber-500/40 hover:text-amber-200 disabled:opacity-40"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* ——— Transmit input ——— */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          transmit(input);
        }}
        className="relative z-20 flex shrink-0 items-center gap-2 border-t border-amber-500/15 px-4 py-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={onAir ? "receiving…" : "transmit a message…"}
          disabled={onAir}
          className="flex-1 bg-transparent font-mono text-[11px] text-amber-100/90 placeholder:text-amber-100/25 focus:outline-none disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={onAir || !input.trim()}
          className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 font-mono text-[9px] font-bold tracking-[0.15em] text-amber-300 transition-colors hover:bg-amber-500/20 disabled:opacity-40"
        >
          SEND
        </button>
      </form>
    </div>
  );
}
