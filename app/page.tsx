"use client";

import { useCallback, useEffect, useState } from "react";
import LoadingSequence from "@/components/LoadingSequence";
import LandingPage from "@/components/LandingPage";

/**
 * Experience orchestrator.
 * Act 1 + 2 (Arrival / First Breach) → Act 3 (False Stability).
 */
export default function Home() {
  const [act, setAct] = useState<"breach" | "landing">("breach");

  // Lock scrolling during the loading/breach sequence, release for the landing
  useEffect(() => {
    document.body.style.overflow = act === "breach" ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [act]);

  const handleBreachComplete = useCallback(() => {
    // False stability: everything appears normal again
    document.title = "anas.dev";
    window.scrollTo(0, 0);
    setAct("landing");
  }, []);

  if (act === "breach") {
    return <LoadingSequence onComplete={handleBreachComplete} />;
  }

  return <LandingPage />;
}
