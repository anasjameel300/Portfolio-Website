/**
 * Wallpaper system — the desktop supports multiple wallpapers.
 *
 * Per the workspace PRD: a wallpaper change drives the background,
 * the accent color, and the ambient mood of the workspace. Selection
 * is persisted locally (see desktop-store).
 *
 * Remote wallpapers are served from Unsplash's CDN (verified reachable
 * at 2560px). Each definition carries its own accent so the workspace
 * re-tints itself to match the scene.
 */

export interface Wallpaper {
  id: string;
  name: string;
  type: "video" | "image";
  /** Full-resolution source. */
  src: string;
  /** Small preview for the Settings picker. Null for local video. */
  thumb: string | null;
  /** Accent color driven by this wallpaper. */
  accent: string;
  /** Soft glow variant of the accent (open-app shadows, highlights). */
  accentSoft: string;
}

const unsplash = (id: string, w: number) =>
  `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;

export const WALLPAPERS: Wallpaper[] = [
  {
    id: "firewatch",
    name: "Firewatch",
    type: "video",
    src: "/assets/desktop%20wallpaper.mp4",
    thumb: null,
    accent: "#f0b262",
    accentSoft: "rgba(240, 178, 98, 0.45)",
  },
  {
    id: "kyoto-dusk",
    name: "Kyoto Dusk",
    type: "image",
    src: unsplash("photo-1493976040374-85c8e12f0c0e", 2560),
    thumb: unsplash("photo-1493976040374-85c8e12f0c0e", 400),
    accent: "#e8956a",
    accentSoft: "rgba(232, 149, 106, 0.45)",
  },
  {
    id: "japanese-alley",
    name: "Japanese Alley",
    type: "image",
    src: unsplash("photo-1528360983277-13d401cdc186", 2560),
    thumb: unsplash("photo-1528360983277-13d401cdc186", 400),
    accent: "#e0685c",
    accentSoft: "rgba(224, 104, 92, 0.45)",
  },
  {
    id: "mountain-lake",
    name: "Mountain Lake",
    type: "image",
    src: unsplash("photo-1501785888041-af3ef285b470", 2560),
    thumb: unsplash("photo-1501785888041-af3ef285b470", 400),
    accent: "#4fc3c7",
    accentSoft: "rgba(79, 195, 199, 0.45)",
  },
  {
    id: "studio-desk",
    name: "Studio Desk",
    type: "image",
    src: unsplash("photo-1517694712202-14dd9538aa97", 2560),
    thumb: unsplash("photo-1517694712202-14dd9538aa97", 400),
    accent: "#e8c46a",
    accentSoft: "rgba(232, 196, 106, 0.45)",
  },
  {
    id: "lakeside-cabin",
    name: "Lakeside Cabin",
    type: "image",
    src: "/assets/lakeside-cabin.webp",
    thumb: "/assets/lakeside-cabin.webp",
    accent: "#f2a65a",
    accentSoft: "rgba(242, 166, 90, 0.45)",
  },
];

export function getWallpaper(id: string): Wallpaper {
  return WALLPAPERS.find((w) => w.id === id) ?? WALLPAPERS[0];
}

export function nextWallpaper(id: string): Wallpaper {
  const idx = WALLPAPERS.findIndex((w) => w.id === id);
  return WALLPAPERS[(idx + 1) % WALLPAPERS.length];
}
