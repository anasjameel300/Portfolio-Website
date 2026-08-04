"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { getWallpaper, nextWallpaper } from "./wallpapers";
import { ambientAudio } from "./ambient-audio";

/**
 * Desktop OS store — manages open windows, z-ordering, focus, and
 * persisted workspace preferences (wallpaper, accent, glass, motion)
 * for the Act 8 custom desktop environment.
 */

export type AppId =
  | "workspace"
  | "archives"
  | "experiments"
  | "journal"
  | "memory"
  | "ideas"
  | "terminal"
  | "garage"
  | "contact"
  | "settings"
  | "devtools";

export interface WindowState {
  id: AppId;
  /** Fixed pixel dimensions per app. */
  width: number;
  height: number;
  /** Current position (top-left). */
  x: number;
  y: number;
  /** Stacking order — higher = in front. */
  z: number;
  /** Minimized windows hide from the desktop but stay in the dock. */
  minimized: boolean;
}

interface DesktopState {
  /** Currently open windows keyed by app id. */
  windows: Record<string, WindowState>;
  /** Monotonically increasing z counter. */
  zCounter: number;
  /** Whether the desktop icons have finished their entrance animation. */
  iconsReady: boolean;
  /** Last closed window id + timestamp for dock bounce animation. */
  lastClosedId: AppId | null;
  lastClosedAt: number;

  /* ——— Persisted workspace preferences ——— */
  /** Active wallpaper id (see lib/wallpapers). */
  wallpaperId: string;
  /** Manual accent color override. Null = match the wallpaper. */
  accentOverride: string | null;
  /** Window glass opacity (alpha 0.55–0.95). */
  glassOpacity: number;
  /** Calm mode: disable non-essential animation. */
  reducedMotion: boolean;

  openWindow: (id: AppId) => void;
  closeWindow: (id: AppId) => void;
  minimizeWindow: (id: AppId) => void;
  restoreWindow: (id: AppId) => void;
  focusWindow: (id: AppId) => void;
  updateWindow: (id: AppId, data: Partial<WindowState>) => void;
  setIconsReady: () => void;
  setWallpaper: (id: string) => void;
  cycleWallpaper: () => void;
  setAccentOverride: (color: string | null) => void;
  setGlassOpacity: (v: number) => void;
  setReducedMotion: (v: boolean) => void;
}

/** Fixed sizes per app (width x height). */
const APP_SIZES: Record<AppId, { width: number; height: number }> = {
  workspace: { width: 640, height: 480 },
  archives: { width: 520, height: 420 },
  experiments: { width: 500, height: 400 },
  journal: { width: 520, height: 440 },
  memory: { width: 460, height: 380 },
  ideas: { width: 520, height: 420 },
  terminal: { width: 560, height: 400 },
  garage: { width: 500, height: 400 },
  contact: { width: 400, height: 360 },
  settings: { width: 500, height: 460 },
  devtools: { width: 580, height: 470 },
};

/** Cascade offset so multiple windows don't perfectly overlap. */
const CASCADE_OFFSET = 28;

export const useDesktopStore = create<DesktopState>()(
  persist(
    (set, get) => ({
      windows: {},
      zCounter: 10,
      iconsReady: false,
      lastClosedId: null,
      lastClosedAt: 0,

      wallpaperId: "firewatch",
      accentOverride: null,
      glassOpacity: 0.82,
      reducedMotion: false,

      openWindow: (id) => {
        const state = get();

        // Already open — just focus.
        if (state.windows[id]) {
          get().focusWindow(id);
          return;
        }

        const z = state.zCounter + 1;
        const openCount = Object.keys(state.windows).length;
        const size = APP_SIZES[id];

        // Center with cascade offset.
        const baseX = typeof window !== "undefined"
          ? (window.innerWidth - size.width) / 2
          : 200;
        const baseY = typeof window !== "undefined"
          ? (window.innerHeight - size.height) / 2
          : 150;

        const newWindow: WindowState = {
          id,
          width: size.width,
          height: size.height,
          x: baseX + openCount * CASCADE_OFFSET,
          y: baseY + openCount * CASCADE_OFFSET,
          z,
          minimized: false,
        };

        set({
          windows: { ...state.windows, [id]: newWindow },
          zCounter: z,
        });
        ambientAudio.playUi("open");
      },

      closeWindow: (id) => {
        const state = get();
        const { [id]: _, ...rest } = state.windows;
        set({ windows: rest, lastClosedId: id, lastClosedAt: Date.now() });
        ambientAudio.playUi("close");
      },

      minimizeWindow: (id) => {
        const state = get();
        const win = state.windows[id];
        if (!win) return;
        set({
          windows: {
            ...state.windows,
            [id]: { ...win, minimized: true },
          },
        });
      },

      restoreWindow: (id) => {
        const state = get();
        const win = state.windows[id];
        if (!win) return;
        const z = state.zCounter + 1;
        set({
          windows: {
            ...state.windows,
            [id]: { ...win, minimized: false, z },
          },
          zCounter: z,
        });
      },

      focusWindow: (id) => {
        const state = get();
        const win = state.windows[id];
        if (!win) return;

        const z = state.zCounter + 1;
        set({
          windows: {
            ...state.windows,
            [id]: { ...win, z },
          },
          zCounter: z,
        });
      },

      updateWindow: (id, data) => {
        set((state) => {
          const win = state.windows[id];
          if (!win) return state;
          return {
            windows: {
              ...state.windows,
              [id]: { ...win, ...data },
            },
          };
        });
      },

      setIconsReady: () => set({ iconsReady: true }),

      setWallpaper: (id) => {
        if (getWallpaper(id).id === id) set({ wallpaperId: id });
      },

      cycleWallpaper: () =>
        set((state) => ({ wallpaperId: nextWallpaper(state.wallpaperId).id })),

      setAccentOverride: (color) => set({ accentOverride: color }),

      setGlassOpacity: (v) =>
        set({ glassOpacity: Math.max(0.55, Math.min(0.95, v)) }),

      setReducedMotion: (v) => set({ reducedMotion: v }),
    }),
    {
      name: "anas-workspace-preferences",
      storage: createJSONStorage(() => localStorage),
      // Only persist user preferences — never window state.
      partialize: (state) => ({
        wallpaperId: state.wallpaperId,
        accentOverride: state.accentOverride,
        glassOpacity: state.glassOpacity,
        reducedMotion: state.reducedMotion,
      }),
    },
  ),
);
