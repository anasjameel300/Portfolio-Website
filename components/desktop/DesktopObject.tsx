"use client";

/**
 * DesktopObject — real-world object illustrations for each application.
 *
 * Per the workspace PRD: no generic application icons. Each app is a
 * tangible object with its own color personality — filled shapes, not
 * thin line art — so every object reads clearly against the wallpaper.
 */

interface ObjectProps {
  size?: number;
  className?: string;
}

const base = {
  viewBox: "0 0 48 48",
  fill: "none",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/* ——— Workspace: brass desk lamp with a warm glow ——— */
export function LampObject({ size = 36, className }: ObjectProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      <defs>
        <radialGradient id="lamp-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,190,95,0.6)" />
          <stop offset="100%" stopColor="rgba(255,190,95,0)" />
        </radialGradient>
      </defs>
      {/* warm glow pool */}
      <ellipse cx="31" cy="33" rx="11" ry="7" fill="url(#lamp-glow)" />
      {/* base — brushed brass */}
      <path d="M11 40.5h15" stroke="#e0aa5c" strokeWidth="2.4" />
      <path d="M14.5 40.5c0-2.2 1.8-3.4 4.3-3.4s4.3 1.2 4.3 3.4" fill="rgba(180,120,50,0.7)" stroke="#e0aa5c" strokeWidth="1.4" />
      {/* arm */}
      <path d="M19 37l4.5-12.5 7.5-5.5" stroke="#ecbe78" strokeWidth="2.2" />
      <circle cx="23.5" cy="24.5" r="1.6" fill="#f5d096" />
      {/* head — filled brass shade */}
      <path d="M27.5 14.5l8 4.5-4.5 8-8-4.5 4.5-8z" fill="rgba(198,136,58,0.95)" stroke="#f0c484" strokeWidth="1.6" />
      {/* bulb light */}
      <path d="M32.5 24.5l3.5 6.5" stroke="rgba(255,215,145,0.95)" strokeWidth="1.6" />
      <path d="M29.5 26.5l2 7" stroke="rgba(255,215,145,0.65)" strokeWidth="1.4" />
    </svg>
  );
}

/* ——— Terminal: mechanical keyboard, slate body, mint LED ——— */
export function KeyboardObject({ size = 36, className }: ObjectProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      {/* body — dark slate */}
      <rect x="6.5" y="15.5" width="35" height="19" rx="3.2" fill="rgba(52,64,84,0.96)" stroke="rgba(175,195,220,0.9)" strokeWidth="1.6" />
      {/* key row 1 */}
      <rect x="10.5" y="19" width="4.4" height="4" rx="1" fill="rgba(225,238,250,0.95)" />
      <rect x="16.8" y="19" width="4.4" height="4" rx="1" fill="rgba(190,208,228,0.88)" />
      <rect x="23.1" y="19" width="4.4" height="4" rx="1" fill="rgba(225,238,250,0.95)" />
      <rect x="29.4" y="19" width="4.4" height="4" rx="1" fill="rgba(190,208,228,0.88)" />
      <rect x="35.7" y="19" width="3" height="4" rx="1" fill="rgba(160,180,205,0.8)" />
      {/* key row 2 */}
      <rect x="10.5" y="25" width="4.4" height="4" rx="1" fill="rgba(190,208,228,0.88)" />
      <rect x="16.8" y="25" width="4.4" height="4" rx="1" fill="rgba(225,238,250,0.95)" />
      <rect x="23.1" y="25" width="4.4" height="4" rx="1" fill="rgba(190,208,228,0.88)" />
      <rect x="29.4" y="25" width="9.3" height="4" rx="1" fill="rgba(160,180,205,0.8)" />
      {/* spacebar */}
      <rect x="15.5" y="31" width="17" height="2.6" rx="1.2" fill="rgba(225,238,250,0.92)" />
      {/* prompt LED — mint */}
      <circle cx="38.5" cy="17.8" r="1.2" fill="#7df5b2" />
    </svg>
  );
}

/* ——— Journal: leather diary with gold fountain pen ——— */
export function JournalObject({ size = 36, className }: ObjectProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      {/* leather cover */}
      <rect x="10" y="11.5" width="22" height="28.5" rx="2.8" fill="rgba(132,80,46,0.96)" stroke="rgba(215,162,110,0.95)" strokeWidth="1.6" />
      {/* spine crease */}
      <path d="M14.5 11.5v28.5" stroke="rgba(80,45,24,0.85)" strokeWidth="1.4" />
      {/* elastic strap */}
      <path d="M27.5 11.5v28.5" stroke="rgba(58,34,20,0.85)" strokeWidth="1.8" />
      {/* page edges */}
      <path d="M32 14v24" stroke="rgba(248,236,212,0.75)" strokeWidth="1.2" />
      {/* gold pen resting diagonally */}
      <path d="M26.5 34.5L38.5 14" stroke="#e8ba70" strokeWidth="2.6" />
      <path d="M38.5 14l1.8-4-4 1.8 2.2 2.2z" fill="#f5d096" />
      <path d="M26.5 34.5l-1.2 3.4 2.8-1.6-1.6-1.8z" fill="rgba(248,238,218,0.95)" />
    </svg>
  );
}

/* ——— Contact: cream envelope with terracotta wax seal ——— */
export function EnvelopeObject({ size = 36, className }: ObjectProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      {/* envelope body — warm cream */}
      <rect x="7.5" y="14.5" width="33" height="21.5" rx="2.6" fill="rgba(248,236,214,0.97)" stroke="rgba(195,168,130,0.95)" strokeWidth="1.6" />
      {/* flap */}
      <path d="M7.5 16.5l16.5 11.5 16.5-11.5" stroke="rgba(165,138,102,0.9)" strokeWidth="1.5" fill="rgba(232,214,184,0.6)" />
      {/* wax seal — terracotta */}
      <circle cx="24" cy="28.5" r="4.2" fill="#d0704f" stroke="rgba(150,68,45,0.95)" strokeWidth="1.2" />
      <path d="M22.3 28.5l1.3 1.3 2.2-2.6" stroke="rgba(255,244,228,0.95)" strokeWidth="1.2" />
    </svg>
  );
}

/* ——— Archives: kraft cardboard archive box ——— */
export function ArchiveBoxObject({ size = 36, className }: ObjectProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      {/* lid — lighter kraft */}
      <path d="M8.5 15.5h31v5.5h-31z" fill="rgba(205,162,112,0.96)" stroke="rgba(145,105,65,0.95)" strokeWidth="1.6" />
      {/* box body — deeper kraft */}
      <path d="M11 21v17.5h26V21" fill="rgba(175,130,85,0.94)" stroke="rgba(135,95,58,0.95)" strokeWidth="1.6" />
      {/* label — cream card */}
      <rect x="17.5" y="25.5" width="13" height="7.5" rx="1.2" fill="rgba(252,243,224,0.96)" stroke="rgba(155,115,74,0.9)" strokeWidth="1.2" />
      <path d="M20 29.2h8" stroke="rgba(135,100,62,0.85)" strokeWidth="1.1" />
      {/* lid seam */}
      <path d="M24 15.5v-2.5" stroke="rgba(145,105,65,0.8)" strokeWidth="1.3" />
    </svg>
  );
}

/* ——— Experiments: deep teal laboratory notebook ——— */
export function LabNotebookObject({ size = 36, className }: ObjectProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      {/* cover — deep teal */}
      <rect x="11" y="9.5" width="24.5" height="30.5" rx="2.8" fill="rgba(24,88,102,0.96)" stroke="rgba(115,200,215,0.9)" strokeWidth="1.6" />
      {/* binding rings */}
      <circle cx="11" cy="15.5" r="1.5" stroke="rgba(180,230,240,0.9)" strokeWidth="1.1" />
      <circle cx="11" cy="24.8" r="1.5" stroke="rgba(180,230,240,0.9)" strokeWidth="1.1" />
      <circle cx="11" cy="34" r="1.5" stroke="rgba(180,230,240,0.9)" strokeWidth="1.1" />
      {/* flask sketch — cyan */}
      <path d="M21 16.5h6.5M22.8 16.5v5l-3.6 6.8a1.6 1.6 0 0 0 1.4 2.3h7.6a1.6 1.6 0 0 0 1.4-2.3l-3.6-6.8v-5" stroke="#8ce8f8" strokeWidth="1.5" />
      <path d="M20.5 27h7.5" stroke="rgba(140,232,248,0.8)" strokeWidth="1.2" />
      {/* data lines */}
      <path d="M17 34h12.5M17 37h8.5" stroke="rgba(170,225,235,0.65)" strokeWidth="1.2" />
    </svg>
  );
}

/* ——— Memory: polaroid with a sunset inside ——— */
export function PolaroidObject({ size = 36, className }: ObjectProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      <defs>
        <linearGradient id="polaroid-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,198,130,0.98)" />
          <stop offset="100%" stopColor="rgba(235,125,105,0.95)" />
        </linearGradient>
      </defs>
      {/* frame — slightly tilted, lived-in */}
      <g transform="rotate(-4 24 24)">
        <rect x="11.5" y="8.5" width="25" height="29" rx="1.6" fill="rgba(253,251,247,0.98)" stroke="rgba(200,192,178,0.95)" strokeWidth="1.5" />
        {/* image area — sunset */}
        <rect x="14.5" y="11.5" width="19" height="17.5" rx="0.8" fill="url(#polaroid-sky)" stroke="rgba(160,150,135,0.6)" strokeWidth="0.9" />
        {/* sun */}
        <circle cx="21" cy="17.5" r="2.6" fill="rgba(255,242,200,0.98)" />
        {/* hills */}
        <path d="M14.5 26l5.5-5 4.5 4 3.5-3.5 5.5 4v3.5h-19z" fill="rgba(95,72,85,0.85)" />
        {/* handwriting below */}
        <path d="M16 33.5h10.5" stroke="rgba(120,110,100,0.7)" strokeWidth="1.1" />
      </g>
    </svg>
  );
}

/* ——— Ideas: warm paper spiral notebook, red ring, messy ——— */
export function NotebookObject({ size = 36, className }: ObjectProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      {/* paper cover */}
      <rect x="12" y="9.5" width="24.5" height="30.5" rx="2.6" fill="rgba(252,243,218,0.97)" stroke="rgba(198,178,138,0.95)" strokeWidth="1.6" />
      {/* spiral rings — red */}
      <path d="M12 14h-3M12 19.2h-3M12 24.4h-3M12 29.6h-3M12 34.8h-3" stroke="#d45858" strokeWidth="1.6" />
      {/* messy graphite sketch */}
      <path d="M17.5 16c3-1.8 6 1.8 9.5 0s4.5-1 6 0" stroke="rgba(90,84,72,0.85)" strokeWidth="1.3" />
      <path d="M17.5 21h12.5" stroke="rgba(90,84,72,0.7)" strokeWidth="1.2" />
      {/* crossed-out idea — red strike */}
      <path d="M17.5 26h11.5" stroke="rgba(90,84,72,0.7)" strokeWidth="1.2" />
      <path d="M16.5 24.2l13.5 3.4" stroke="#d45858" strokeWidth="1.4" />
      {/* tiny doodles */}
      <circle cx="20.5" cy="33.5" r="2.6" stroke="rgba(90,84,72,0.75)" strokeWidth="1.2" />
      <path d="M26 31.5l4.5 4.5M30.5 31.5l-4.5 4.5" stroke="rgba(90,84,72,0.65)" strokeWidth="1.1" />
    </svg>
  );
}

/* ——— Garage: blueprint roll with white grid ——— */
export function BlueprintObject({ size = 36, className }: ObjectProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      {/* rolled top — blueprint blue */}
      <path d="M13.5 11.5c-3.2 0-4.8 2-4.8 4.4s1.6 4.4 4.8 4.4h21c3.2 0 4.8-2 4.8-4.4s-1.6-4.4-4.8-4.4h-21z" fill="rgba(48,100,168,0.96)" stroke="rgba(150,195,245,0.9)" strokeWidth="1.5" />
      {/* unrolled sheet */}
      <path d="M13.5 20.3v16.2h21V20.3" fill="rgba(60,112,180,0.94)" stroke="rgba(150,195,245,0.85)" strokeWidth="1.5" />
      {/* inner curl */}
      <path d="M13.5 11.5c2.2 0 3.3 1.7 3.3 4.4s-1.1 4.4-3.3 4.4" stroke="rgba(180,215,250,0.7)" strokeWidth="1.2" />
      {/* rubber band — amber */}
      <path d="M22 11v9.3" stroke="#e8ba70" strokeWidth="2" />
      {/* white grid lines */}
      <path d="M17.5 25h13M17.5 29.2h13M17.5 33.4h8.5" stroke="rgba(255,255,255,0.8)" strokeWidth="1.1" />
      <path d="M22.5 23v12" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
    </svg>
  );
}

/* ——— Settings: canvas pocket tool kit, tools peeking out ——— */
export function ToolkitObject({ size = 36, className }: ObjectProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      {/* screwdriver — steel shaft, red handle */}
      <path d="M16.5 8v6.5" stroke="rgba(190,200,212,0.95)" strokeWidth="2.2" />
      <rect x="14.1" y="13.8" width="4.8" height="7.4" rx="1.7" fill="rgba(212,88,72,0.96)" stroke="rgba(150,55,45,0.9)" strokeWidth="1.1" />
      {/* hex key — steel L */}
      <path d="M29 10.5h4.6M33.6 10.5v10.7" stroke="rgba(170,182,196,0.95)" strokeWidth="2.3" />
      {/* roll body — olive canvas */}
      <rect x="8.5" y="21" width="31" height="17.5" rx="3" fill="rgba(112,120,84,0.96)" stroke="rgba(190,198,158,0.9)" strokeWidth="1.6" />
      {/* flap seam + stitching */}
      <path d="M8.5 26.5h31" stroke="rgba(70,76,52,0.85)" strokeWidth="1.3" />
      <path d="M12 24h24" stroke="rgba(210,216,182,0.5)" strokeWidth="0.9" strokeDasharray="2 2" />
      {/* buckle strap — amber */}
      <rect x="21.5" y="24" width="5" height="8.5" rx="1.2" fill="rgba(232,186,112,0.95)" stroke="rgba(160,120,60,0.9)" strokeWidth="1.1" />
      <rect x="22.8" y="27.2" width="2.4" height="2.4" rx="0.5" fill="rgba(120,88,44,0.9)" />
    </svg>
  );
}

/* ——— DevTools: yellow-jacket multimeter with LCD + dial ——— */
export function MultimeterObject({ size = 36, className }: ObjectProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      {/* rubber jacket — safety yellow */}
      <rect x="11" y="6.5" width="26" height="35" rx="4.2" fill="rgba(232,184,58,0.97)" stroke="rgba(176,132,28,0.95)" strokeWidth="1.6" />
      {/* inner body — charcoal */}
      <rect x="14" y="9.5" width="20" height="29" rx="2.4" fill="rgba(58,63,71,0.97)" stroke="rgba(120,126,138,0.9)" strokeWidth="1.2" />
      {/* LCD readout — pale green */}
      <rect x="16.5" y="12.5" width="15" height="7.5" rx="1" fill="rgba(207,232,200,0.97)" stroke="rgba(120,140,110,0.9)" strokeWidth="1" />
      <path d="M19 16.2h2.4M22.6 16.2h2.4M26.2 16.2h2.4" stroke="rgba(47,58,40,0.9)" strokeWidth="1.5" />
      {/* rotary dial */}
      <circle cx="24" cy="27.5" r="5" fill="rgba(42,46,53,0.97)" stroke="rgba(140,146,158,0.9)" strokeWidth="1.2" />
      <path d="M24 27.5l2.8-3.2" stroke="#e8b83a" strokeWidth="1.6" />
      <circle cx="24" cy="27.5" r="1" fill="rgba(160,166,178,0.95)" />
      {/* dial tick marks */}
      <path d="M24 20.8v1.4M17.8 27.5h1.4M28.8 27.5h1.4" stroke="rgba(160,166,178,0.8)" strokeWidth="1" />
      {/* probe jacks — red + black */}
      <circle cx="19.5" cy="35.5" r="1.6" fill="rgba(212,74,58,0.97)" stroke="rgba(150,48,38,0.9)" strokeWidth="0.9" />
      <circle cx="28.5" cy="35.5" r="1.6" fill="rgba(30,32,38,0.97)" stroke="rgba(120,126,138,0.9)" strokeWidth="0.9" />
    </svg>
  );
}

/* ——— Registry: app id → object illustration ——— */
export const APP_OBJECTS: Record<string, React.ComponentType<ObjectProps>> = {
  workspace: LampObject,
  terminal: KeyboardObject,
  journal: JournalObject,
  contact: EnvelopeObject,
  archives: ArchiveBoxObject,
  experiments: LabNotebookObject,
  memory: PolaroidObject,
  ideas: NotebookObject,
  garage: BlueprintObject,
  settings: ToolkitObject,
  devtools: MultimeterObject,
};
