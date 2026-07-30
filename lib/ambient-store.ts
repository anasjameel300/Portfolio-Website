"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { todayKey } from "./ambient";

/**
 * ambient-store — the workspace's quiet memory.
 *
 * Tracks the small signs of life (visits, projects opened today, which
 * apps have ever been opened), the open-all-apps achievement, dev mode,
 * and the ambient-audio preferences. Everything persists except devMode,
 * which is deliberately session-only so it never stays on by accident.
 */

export type AudioScene = "off" | "rain" | "wind" | "keyboard" | "paper";

interface AmbientState {
  /** Total visits from this browser (drives the return-visit greeting). */
  visitCount: number;
  /** Projects opened via external links, reset daily. */
  projectsOpenedToday: number;
  /** The day the projectsOpenedToday counter belongs to. */
  projectsDate: string;
  /** Every app id that has ever been opened (open-all achievement). */
  appsOpened: string[];
  /** Whether the open-all-apps achievement toast has been shown. */
  achievementShown: boolean;
  /** Hidden dev mode (logo × 5). Not persisted. */
  devMode: boolean;
  /** Ambient audio. */
  audioMuted: boolean;
  audioScene: AudioScene;

  registerVisit: () => void;
  bumpProjectOpen: () => void;
  markAppOpened: (id: string) => void;
  setAchievementShown: () => void;
  toggleDevMode: () => void;
  setAudioMuted: (muted: boolean) => void;
  setAudioScene: (scene: AudioScene) => void;
}

export const useAmbientStore = create<AmbientState>()(
  persist(
    (set) => ({
      visitCount: 0,
      projectsOpenedToday: 0,
      projectsDate: todayKey(),
      appsOpened: [],
      achievementShown: false,
      devMode: false,
      audioMuted: true,
      audioScene: "off",

      registerVisit: () =>
        set((s) => {
          const today = todayKey();
          // Roll the daily counter over if the day changed since last time.
          const rollover = s.projectsDate !== today;
          return {
            visitCount: s.visitCount + 1,
            projectsOpenedToday: rollover ? 0 : s.projectsOpenedToday,
            projectsDate: today,
          };
        }),

      bumpProjectOpen: () =>
        set((s) => {
          const today = todayKey();
          const rollover = s.projectsDate !== today;
          return {
            projectsOpenedToday: (rollover ? 0 : s.projectsOpenedToday) + 1,
            projectsDate: today,
          };
        }),

      markAppOpened: (id) =>
        set((s) =>
          s.appsOpened.includes(id) ? s : { appsOpened: [...s.appsOpened, id] }
        ),

      setAchievementShown: () => set({ achievementShown: true }),
      toggleDevMode: () => set((s) => ({ devMode: !s.devMode })),
      setAudioMuted: (muted) => set({ audioMuted: muted }),
      setAudioScene: (scene) => set({ audioScene: scene }),
    }),
    {
      name: "anas-ambient",
      partialize: (s) => ({
        visitCount: s.visitCount,
        projectsOpenedToday: s.projectsOpenedToday,
        projectsDate: s.projectsDate,
        appsOpened: s.appsOpened,
        achievementShown: s.achievementShown,
        audioMuted: s.audioMuted,
        audioScene: s.audioScene,
      }),
    }
  )
);
