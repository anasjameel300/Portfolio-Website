"use client";

import { create } from "zustand";

/**
 * Desktop OS store — manages open windows, z-ordering, and focus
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
  | "contact";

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

  openWindow: (id: AppId) => void;
  closeWindow: (id: AppId) => void;
  minimizeWindow: (id: AppId) => void;
  restoreWindow: (id: AppId) => void;
  focusWindow: (id: AppId) => void;
  setIconsReady: () => void;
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
};

/** Cascade offset so multiple windows don't perfectly overlap. */
const CASCADE_OFFSET = 28;

export const useDesktopStore = create<DesktopState>((set, get) => ({
  windows: {},
  zCounter: 10,
  iconsReady: false,
  lastClosedId: null,
  lastClosedAt: 0,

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
  },

  closeWindow: (id) => {
    const state = get();
    const { [id]: _, ...rest } = state.windows;
    set({ windows: rest, lastClosedId: id, lastClosedAt: Date.now() });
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

  setIconsReady: () => set({ iconsReady: true }),
}));
