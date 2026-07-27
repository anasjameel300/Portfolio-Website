"use client";

import { useEffect, useState } from "react";

export default function Home() {
  // Phase 1: loading
  // Phase 2: frozen
  const [phase, setPhase] = useState<"loading" | "frozen">("loading");

  useEffect(() => {
    // The spinner freezes after 0.5 - 1.5 seconds.
    // Let's pick 1.2 seconds for the initial freeze.
    const freezeTimer = setTimeout(() => {
      setPhase("frozen");
    }, 1200);

    return () => clearTimeout(freezeTimer);
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-white dark:bg-[#0a0a0a]">
      {/* 
        A minimal CSS spinner.
        We always keep 'animate-spin' but pause the animation state when frozen
        so it stops exactly where it is.
      */}
      <div 
        className="h-6 w-6 rounded-full border-[2px] border-zinc-200 border-t-zinc-900 dark:border-zinc-800 dark:border-t-zinc-100 animate-spin"
        style={{ animationPlayState: phase === "frozen" ? "paused" : "running" }}
      />
    </main>
  );
}
