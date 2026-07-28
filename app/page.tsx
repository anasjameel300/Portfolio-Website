"use client";

import { useCallback, useEffect, useState } from "react";
import LoadingSequence from "@/components/LoadingSequence";
import LandingPage from "@/components/LandingPage";
import CollapseSequence from "@/components/CollapseSequence";
import ReconstructionSequence from "@/components/ReconstructionSequence";
import { useNarrativeStore } from "@/lib/store";

/**
 * Experience orchestrator.
 * Act 1+2 (Arrival / First Breach) → Act 3+4 (Landing) → Act 5 (Collapse)
 * → Act 6 (Reconstruction) → Act 7 (Serenity, placeholder).
 */
export default function Home() {
  const [localPhase, setLocalPhase] = useState<
    "breach" | "landing" | "void" | "reconstruction" | "serenity"
  >("breach");
  const narrativeAct = useNarrativeStore((s) => s.act);
  const startAct6 = useNarrativeStore((s) => s.startAct6);

  // Derive the rendering phase: when the store hits Act 5 during landing, collapse.
  const phase = localPhase === "landing" && narrativeAct === 5 ? "collapse" : localPhase;

  // Lock scrolling during breach and collapse, release for the landing.
  useEffect(() => {
    document.body.style.overflow = phase === "landing" ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [phase]);

  const handleBreachComplete = useCallback(() => {
    document.title = "anas.dev";
    window.scrollTo(0, 0);
    setLocalPhase("landing");
  }, []);

  const handleCollapseComplete = useCallback(() => {
    setLocalPhase("reconstruction");
    startAct6();
  }, [startAct6]);

  const handleReconstructionComplete = useCallback(() => {
    setLocalPhase("serenity");
  }, []);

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
    // Act 7 (Serenity) will begin here.
    return <div className="fixed inset-0 bg-white" />;
  }

  return <LandingPage />;
}
