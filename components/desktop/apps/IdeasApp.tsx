"use client";

/**
 * IdeasApp — a page from the actual notebook.
 *
 * Per the workspace PRD: messy, crossed-out concepts, tiny drawings, some
 * ideas left unfinished. The visitor should feel like they're reading real
 * notes — not a clean idea board. Ruled paper, red margin, pencil doodles.
 */

interface Idea {
  id: string;
  text: string;
  /** live = still believed in · crossed = abandoned · unfinished = trailed off */
  state: "live" | "crossed" | "unfinished";
  doodle?: "bulb" | "spark" | "box" | "wave";
  /** A margin annotation, pencilled in later. */
  note?: string;
}

const IDEAS: Idea[] = [
  {
    id: "i1",
    text: "an app that turns meeting notes into action items, automatically",
    state: "live",
    doodle: "bulb",
  },
  {
    id: "i2",
    text: "spotify for ambient noise — but generative, endless, no loops",
    state: "crossed",
    note: "→ half-became the Ambient Sound experiment",
  },
  {
    id: "i3",
    text: "portfolio as a broken OS that repairs itself in front of you",
    state: "live",
    note: "wait. this one actually shipped.",
  },
  {
    id: "i4",
    text: "a habit tracker that guilt-trips you, but politely",
    state: "unfinished",
  },
  {
    id: "i5",
    text: "CLI tool that roasts your git commit messages",
    state: "crossed",
    note: "too mean. …maybe.",
  },
  {
    id: "i6",
    text: "teach my nephew to code with a game about",
    state: "unfinished",
  },
  {
    id: "i7",
    text: "LiDAR scans of houseplants → automatic watering schedule",
    state: "live",
    doodle: "spark",
  },
  {
    id: "i8",
    text: "a quiet social network. one post a week, no likes, no feed",
    state: "live",
    doodle: "box",
  },
  {
    id: "i9",
    text: "keyboard that sounds like rain when you type fast",
    state: "crossed",
    doodle: "wave",
    note: "my neighbors voted no",
  },
];

/** Handwritten voice — falls back through common script faces. */
const HAND: React.CSSProperties = {
  fontFamily: "'Segoe Print', 'Bradley Hand', 'Marker Felt', 'Comic Sans MS', cursive",
};

/* ——— Tiny pencil doodles ——— */
function Doodle({ kind }: { kind: NonNullable<Idea["doodle"]> }) {
  const common = {
    width: 15,
    height: 15,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "rgba(120,113,108,0.65)",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "ml-1.5 inline-block align-[-2px]",
  };
  switch (kind) {
    case "bulb":
      return (
        <svg {...common}>
          <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.8.6 1.5 1.6 1.5 2.6h4c0-1 .7-2 1.5-2.6A6 6 0 0 0 12 3z" />
        </svg>
      );
    case "spark":
      return (
        <svg {...common}>
          <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18" />
        </svg>
      );
    case "box":
      return (
        <svg {...common}>
          <path d="M4 8l8-4 8 4v8l-8 4-8-4V8zM4 8l8 4 8-4M12 12v8" />
        </svg>
      );
    case "wave":
      return (
        <svg {...common}>
          <path d="M2 12c2.5-4 5-4 7.5 0s5 4 7.5 0 3-3 5-2" />
        </svg>
      );
  }
}

export default function IdeasApp() {
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#fbf7ee]">
      {/* Ruled lines */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "repeating-linear-gradient(transparent 0 27px, rgba(110,140,190,0.16) 27px 28px)",
          backgroundPositionY: "12px",
        }}
      />
      {/* Red margin */}
      <div className="pointer-events-none absolute inset-y-0 left-10 w-px bg-red-300/50" />

      {/* ——— Page header ——— */}
      <div className="relative shrink-0 px-5 pb-1.5 pl-14 pt-4">
        <h2 className="text-[19px] leading-none text-stone-700" style={HAND}>
          ideas
        </h2>
        <p className="mt-1 text-[10px] text-stone-400" style={HAND}>
          (most of these go nowhere. that&apos;s the point.)
        </p>
      </div>

      {/* ——— The notes ——— */}
      <div className="relative flex-1 overflow-y-auto pb-5 pl-14 pr-5 pt-2">
        <ul className="space-y-4">
          {IDEAS.map((idea) => (
            <li key={idea.id}>
              <div className="flex items-start gap-2">
                <span className="mt-px shrink-0 text-[13px] text-stone-400" style={HAND}>
                  —
                </span>
                <p
                  className={`flex-1 text-[13px] leading-[1.55] ${
                    idea.state === "crossed"
                      ? "text-stone-400 line-through decoration-red-400/60 decoration-wavy decoration-2"
                      : idea.state === "unfinished"
                        ? "text-stone-500"
                        : "text-stone-700"
                  }`}
                  style={HAND}
                >
                  {idea.text}
                  {idea.state === "unfinished" && (
                    <span className="text-stone-300"> …</span>
                  )}
                  {idea.doodle && <Doodle kind={idea.doodle} />}
                </p>
              </div>
              {idea.note && (
                <p className="ml-7 mt-0.5 text-[10px] italic text-stone-400" style={HAND}>
                  {idea.note}
                </p>
              )}
            </li>
          ))}
        </ul>

        {/* Page footer scribble */}
        <p className="mt-6 text-right text-[10px] text-stone-300" style={HAND}>
          — page 47, still going
        </p>
      </div>
    </div>
  );
}
