"use client";

import { create } from "zustand";

/**
 * Narrative store — coordinates act progression, reality integrity,
 * system windows, and log fragments across all Act 4 components.
 */

export interface SystemWindow {
  id: string;
  title: string;
  countdown: number;
  x: number; // viewport percentage (left)
  y: number; // viewport percentage (top)
}

interface NarrativeState {
  /** Current narrative act (post-landing). */
  act: 3 | 4 | 5 | 6 | 7 | 8;
  /** Reality integrity percentage (100 → 0). */
  integrity: number;
  /** Active system error windows. */
  windows: SystemWindow[];
  /** Currently visible log fragment message. */
  logFragment: string | null;

  startAct4: () => void;
  startAct5: () => void;
  startAct6: () => void;
  startAct7: () => void;
  startAct8: () => void;
  setIntegrity: (v: number) => void;
  dropIntegrity: (amount: number) => void;
  addWindow: (w: SystemWindow) => void;
  removeWindow: (id: string) => void;
  setLogFragment: (msg: string | null) => void;
}

export const useNarrativeStore = create<NarrativeState>((set) => ({
  act: 3,
  integrity: 100,
  windows: [],
  logFragment: null,

  startAct4: () => set({ act: 4 }),

  startAct5: () => set({ act: 5, windows: [], logFragment: null }),

  startAct6: () => set({ act: 6, integrity: 100 }),

  startAct7: () => set({ act: 7 }),

  startAct8: () => set({ act: 8 }),

  setIntegrity: (v) => set({ integrity: Math.max(0, Math.min(100, v)) }),

  dropIntegrity: (amount) =>
    set((state) => ({ integrity: Math.max(0, state.integrity - amount) })),

  addWindow: (w) =>
    set((state) => ({ windows: [...state.windows, w] })),

  removeWindow: (id) =>
    set((state) => ({ windows: state.windows.filter((win) => win.id !== id) })),

  setLogFragment: (msg) => set({ logFragment: msg }),
}));
