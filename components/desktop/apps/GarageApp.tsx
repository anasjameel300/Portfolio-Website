"use client";

/**
 * GarageApp — the workshop, drawn as a blueprint.
 *
 * Per the workspace PRD: Blueprint. Workshop. Progress bars. Sticky
 * notes. Version history. Build status. And failures included — not
 * everything should be successful. So the Garage is a real drafting
 * sheet: title block, grid paper, work orders on the bench, a rail of
 * sticky notes, a scrap heap for the builds that died, and a revision
 * table like the corner of an actual blueprint.
 */

type BenchStatus = "building" | "blocked" | "planning";

interface WorkOrder {
  id: string;
  name: string;
  version: string;
  status: BenchStatus;
  progress: number; // 0-100
  nextStep: string;
}

interface Scrap {
  id: string;
  name: string;
  diedAt: number; // progress % when it was scrapped
  reason: string;
}

interface StickyNote {
  id: string;
  text: string;
  tilt: string;
  tone: string;
}

interface Revision {
  rev: string;
  date: string;
  note: string;
}

const WORK_ORDERS: WorkOrder[] = [
  {
    id: "wo-1",
    name: "Portfolio OS v2",
    version: "v0.9.2",
    status: "building",
    progress: 72,
    nextStep: "window resize handles + snap layouts",
  },
  {
    id: "wo-2",
    name: "DevFlow CLI",
    version: "v0.3.1",
    status: "building",
    progress: 35,
    nextStep: "plugin system for custom commands",
  },
  {
    id: "wo-3",
    name: "Habitat",
    version: "v0.1.0",
    status: "planning",
    progress: 15,
    nextStep: "data model + sync strategy",
  },
  {
    id: "wo-4",
    name: "TypeSpeed",
    version: "v0.5.0",
    status: "blocked",
    progress: 50,
    nextStep: "mobile keyboard layout detection",
  },
];

const SCRAP_HEAP: Scrap[] = [
  {
    id: "sc-1",
    name: "Realtime Chess",
    diedAt: 40,
    reason: "WebSocket sync never felt right. Clock drifted, players desynced. Killed it rather than ship lag.",
  },
  {
    id: "sc-2",
    name: "Recipe Scaler 3000",
    diedAt: 65,
    reason: "Scope crept until it was a CMS. A recipe app should not need a CMS.",
  },
  {
    id: "sc-3",
    name: "LiDAR Visualizer (branch)",
    diedAt: 20,
    reason: "Cursed. Point cloud rendered upside-down and I never found why. Do not merge.",
  },
];

const STICKY_NOTES: StickyNote[] = [
  {
    id: "sn-1",
    text: "buy more RAM before the next training run",
    tilt: "-rotate-2",
    tone: "bg-[#f5d76e]",
  },
  {
    id: "sn-2",
    text: "ask Z about CRDT garbage collection",
    tilt: "rotate-1",
    tone: "bg-[#ffd9a0]",
  },
  {
    id: "sn-3",
    text: "the lidar branch is cursed. do not merge. — me, 2am",
    tilt: "-rotate-1",
    tone: "bg-[#c9e8a6]",
  },
];

const REVISIONS: Revision[] = [
  { rev: "C", date: "2026.07", note: "window snapping · settings app" },
  { rev: "B", date: "2026.05", note: "wallpaper system · accent engine" },
  { rev: "A", date: "2026.03", note: "first bootable desktop" },
];

const STATUS_META: Record<
  BenchStatus,
  { led: string; label: string; bar: string; pulse: boolean }
> = {
  building: { led: "bg-emerald-400", label: "BUILDING", bar: "bg-emerald-400", pulse: true },
  blocked: { led: "bg-red-400", label: "BLOCKED", bar: "bg-red-400", pulse: false },
  planning: { led: "bg-sky-300", label: "PLANNING", bar: "bg-sky-300", pulse: false },
};

const HAND = {
  fontFamily: "'Segoe Print', 'Bradley Hand', 'Marker Felt', 'Comic Sans MS', cursive",
} as const;

const MONO = { fontFamily: "'Courier New', Courier, monospace" } as const;

/** Blueprint grid — fine lines every 20px, bold every 100px. */
const GRID_STYLE = {
  backgroundImage:
    "linear-gradient(rgba(111,183,255,0.06) 1px, transparent 1px)," +
    "linear-gradient(90deg, rgba(111,183,255,0.06) 1px, transparent 1px)," +
    "linear-gradient(rgba(111,183,255,0.13) 1px, transparent 1px)," +
    "linear-gradient(90deg, rgba(111,183,255,0.13) 1px, transparent 1px)",
  backgroundSize: "20px 20px, 20px 20px, 100px 100px, 100px 100px",
} as const;

function SectionLabel({ children }: { children: string }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <span
        className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#6fb7ff]"
        style={MONO}
      >
        {children}
      </span>
      <div className="h-px flex-1 bg-[#6fb7ff]/25" />
    </div>
  );
}

export default function GarageApp() {
  return (
    <div
      className="flex h-full flex-col overflow-hidden bg-[#0e2a4f]"
      style={GRID_STYLE}
    >
      {/* Title block — like the corner of a real drafting sheet. */}
      <div className="shrink-0 border-b-2 border-[#6fb7ff]/30 px-4 pb-3 pt-3.5">
        <div className="flex items-start justify-between">
          <div>
            <h2
              className="text-[15px] font-bold uppercase tracking-[0.2em] text-[#cfe3ff]"
              style={MONO}
            >
              Garage
            </h2>
            <p className="mt-0.5 text-[9px] uppercase tracking-[0.16em] text-[#6fb7ff]/70" style={MONO}>
              work in progress · drafting sheet
            </p>
          </div>
          {/* Corner title-block table. */}
          <div className="border border-[#6fb7ff]/30 text-right" style={MONO}>
            <div className="border-b border-[#6fb7ff]/30 px-2 py-0.5 text-[8px] tracking-[0.14em] text-[#9fc3ef]">
              SHEET 1 / 1
            </div>
            <div className="px-2 py-0.5 text-[8px] tracking-[0.14em] text-[#6fb7ff]/70">
              SCALE · NONE
            </div>
          </div>
        </div>
      </div>

      {/* Rolling bench area. */}
      <div className="flex-1 overflow-y-auto px-4 pb-6 pt-4">
        {/* Sticky-note rail. */}
        <SectionLabel>Notes on the wall</SectionLabel>
        <div className="mb-5 flex gap-3">
          {STICKY_NOTES.map((note) => (
            <div
              key={note.id}
              className={`relative flex-1 ${note.tone} ${note.tilt} px-2.5 pb-2.5 pt-3 shadow-[2px_3px_8px_rgba(0,0,0,0.35)]`}
            >
              {/* Pin. */}
              <span className="absolute left-1/2 top-1 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#c0392b] shadow" />
              <p className="text-[10px] leading-snug text-[#3a3325]" style={HAND}>
                {note.text}
              </p>
            </div>
          ))}
        </div>

        {/* Work orders on the bench. */}
        <SectionLabel>On the bench</SectionLabel>
        <div className="mb-5 space-y-2.5">
          {WORK_ORDERS.map((wo) => {
            const meta = STATUS_META[wo.status];
            return (
              <div
                key={wo.id}
                className="border border-[#6fb7ff]/25 bg-[#0b2242]/70 px-3 py-2.5"
              >
                <div className="flex items-center gap-2">
                  {/* Build LED. */}
                  <span className="relative flex h-2 w-2 shrink-0">
                    {meta.pulse && (
                      <span
                        className={`absolute inline-flex h-full w-full animate-ping rounded-full ${meta.led} opacity-50`}
                      />
                    )}
                    <span className={`relative inline-flex h-2 w-2 rounded-full ${meta.led}`} />
                  </span>
                  <span className="text-[11.5px] font-bold tracking-wide text-[#cfe3ff]" style={MONO}>
                    {wo.name}
                  </span>
                  <span className="text-[9px] text-[#6fb7ff]/70" style={MONO}>
                    {wo.version}
                  </span>
                  <span className="ml-auto text-[8px] tracking-[0.16em] text-[#9fc3ef]" style={MONO}>
                    {meta.label}
                  </span>
                </div>

                {/* Progress bar. */}
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-2 flex-1 border border-[#6fb7ff]/30 bg-[#081b36]">
                    <div
                      className={`h-full ${meta.bar} transition-all`}
                      style={{ width: `${wo.progress}%` }}
                    />
                  </div>
                  <span className="w-9 text-right text-[10px] tabular-nums text-[#9fc3ef]" style={MONO}>
                    {wo.progress}%
                  </span>
                </div>

                <p className="mt-1.5 text-[9.5px] text-[#8fb4de]" style={MONO}>
                  next → {wo.nextStep}
                </p>
              </div>
            );
          })}
        </div>

        {/* Scrap heap — the builds that didn't make it. */}
        <SectionLabel>Scrap heap</SectionLabel>
        <div className="mb-5 space-y-2">
          {SCRAP_HEAP.map((sc) => (
            <div
              key={sc.id}
              className="relative border border-red-400/25 bg-[#2a1418]/50 px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#e8a0a0] line-through decoration-red-400/70 decoration-2" style={MONO}>
                  {sc.name}
                </span>
                <span className="text-[8px] text-[#8b6b6b]" style={MONO}>
                  died at {sc.diedAt}%
                </span>
                {/* Scrapped stamp. */}
                <span
                  className="ml-auto -rotate-6 border border-red-400/60 px-1.5 py-px text-[8px] font-bold tracking-[0.18em] text-red-400/80"
                  style={MONO}
                >
                  SCRAPPED
                </span>
              </div>
              <p className="mt-1 text-[9.5px] leading-relaxed text-[#c9a0a0]/80" style={MONO}>
                {sc.reason}
              </p>
            </div>
          ))}
        </div>

        {/* Revision table — bottom corner of the sheet. */}
        <SectionLabel>Revisions</SectionLabel>
        <table className="w-full border-collapse" style={MONO}>
          <tbody>
            {REVISIONS.map((r) => (
              <tr key={r.rev} className="border border-[#6fb7ff]/20">
                <td className="border-r border-[#6fb7ff]/20 px-2 py-1 text-[9px] font-bold text-[#6fb7ff]">
                  REV {r.rev}
                </td>
                <td className="border-r border-[#6fb7ff]/20 px-2 py-1 text-[9px] text-[#9fc3ef]">
                  {r.date}
                </td>
                <td className="px-2 py-1 text-[9px] text-[#8fb4de]">{r.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
