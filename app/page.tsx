"use client";

import { useCallback, useEffect, useState } from "react";
import LoadingSequence from "@/components/LoadingSequence";
import LandingPage from "@/components/LandingPage";
import CollapseSequence from "@/components/CollapseSequence";
import ReconstructionSequence from "@/components/ReconstructionSequence";
import SerenityScene from "@/components/SerenityScene";
import Desktop from "@/components/desktop/Desktop";
import { useNarrativeStore } from "@/lib/store";

/**
 * Experience orchestrator.
 * Act 1+2 (Arrival / First Breach) → Act 3+4 (Landing) → Act 5 (Collapse)
 * → Act 6 (Reconstruction) → Act 7 (Serenity) → Act 8 (The Desktop).
 */
export default function Home() {
  const [localPhase, setLocalPhase] = useState<
    "breach" | "landing" | "reconstruction" | "serenity" | "desktop"
  >("breach");
  const narrativeAct = useNarrativeStore((s) => s.act);
  const startAct6 = useNarrativeStore((s) => s.startAct6);
  const startAct7 = useNarrativeStore((s) => s.startAct7);
  const startAct8 = useNarrativeStore((s) => s.startAct8);

  // Derive the rendering phase: when the store hits Act 5 during landing, collapse.
  const phase = localPhase === "landing" && narrativeAct === 5 ? "collapse" : localPhase;

  // Lock scrolling during breach and collapse, release for the landing.
  useEffect(() => {
    document.body.style.overflow = phase === "landing" ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [phase]);

  const handleBreachComplete = useCallback(
    (directToDesktop?: boolean) => {
      document.title = "anas.dev";
      window.scrollTo(0, 0);
      if (directToDesktop) {
        // Patient users who waited for 100% boot straight into the desktop
        setLocalPhase("desktop");
        startAct8();
      } else {
        setLocalPhase("landing");
      }
    },
    [startAct8]
  );

  const handleCollapseComplete = useCallback(() => {
    setLocalPhase("reconstruction");
    startAct6();
  }, [startAct6]);

  const handleReconstructionComplete = useCallback(() => {
    setLocalPhase("serenity");
    startAct7();
  }, [startAct7]);

  const handleSerenityComplete = useCallback(() => {
    setLocalPhase("desktop");
    startAct8();
  }, [startAct8]);

  if (phase === "breach") {
    return <LoadingSequence onComplete={handleBreachComplete} />;
  }

  if (phase === "collapse") {
    return (
      <>
        <LandingPage collapsing />
        <CollapseSequence onComplete={handleCollapseComplete} />
      </>
    );
  }

  if (phase === "reconstruction") {
    return <ReconstructionSequence onComplete={handleReconstructionComplete} />;
  }

  if (phase === "serenity") {
    return <SerenityScene onComplete={handleSerenityComplete} />;
  }

  if (phase === "desktop") {
    return <Desktop />;
  }

  return <LandingPage />;
}
