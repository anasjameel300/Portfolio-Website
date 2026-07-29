"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// The real favicon (stable identity) plus generic SVGs for the breach states
const FAVICON_URL = "/assets/favicon%20logo.jpg";

const ICONS = {
  normal: FAVICON_URL,
  warning: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">⚠️</text></svg>`,
  eye: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">👁️</text></svg>`,
  unknown: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">❓</text></svg>`,
  personal: FAVICON_URL
};

function setFavicon(source: string) {
  const existingLinks = document.querySelectorAll("link[rel~='icon']");
  existingLinks.forEach(link => link.remove());

  const link = document.createElement("link");
  link.rel = "icon";

  if (source.trimStart().startsWith("<")) {
    // Inline SVG (breach states)
    link.type = "image/svg+xml";
    link.href = `data:image/svg+xml,${encodeURIComponent(source)}`;
  } else {
    // Real image file (stable identity)
    link.type = "image/jpeg";
    link.href = source;
  }

  document.head.appendChild(link);
}

type Phase = "initializing" | "counting_up" | "waiting_continue" | "breach" | "fade_out";

interface LoadingSequenceProps {
  /** Called when the sequence ends. `true` = user waited for 100% (direct desktop boot). */
  onComplete: (directToDesktop?: boolean) => void;
}

export default function LoadingSequence({ onComplete }: LoadingSequenceProps) {
  const [phase, setPhase] = useState<Phase>("initializing");
  const [percentage, setPercentage] = useState<string>("0%");
  const [loadingText, setLoadingText] = useState<string>("Initializing...");
  const [showContinue, setShowContinue] = useState(false);
  const [reached100, setReached100] = useState(false);

  const timeoutRefs = useRef<NodeJS.Timeout[]>([]);

  useEffect(() => {
    // Setup Phase 1: Arrival
    setFavicon(ICONS.normal);
    document.title = "anas.dev";

    const freezeTimer = setTimeout(() => {
      setPhase("counting_up");

      const countUpSequence = [
        { p: "0%", delay: 0 },
        { p: "11%", delay: 400 },
        { p: "23%", delay: 900 },
        { p: "31%", delay: 1300 },
        { p: "34%", delay: 1600, showButton: true }, // Button appears earlier!
        { p: "45%", delay: 2000 },
        { p: "58%", delay: 2500 },
        { p: "72%", delay: 3000 },
        { p: "79%", delay: 3500 },
        { p: "86%", delay: 4100 },
        { p: "94%", delay: 4800 },
        { p: "99%", delay: 5600 },
        { p: "100%", delay: 7600, complete: true }, // Patient users get direct entry
      ];

      countUpSequence.forEach(item => {
        timeoutRefs.current.push(setTimeout(() => {
          setPercentage(item.p);
          if (item.showButton) {
            setShowContinue(true);
          }
          if (item.complete) {
            setReached100(true);
          }
        }, item.delay));
      });

    }, 1200);

    timeoutRefs.current.push(freezeTimer);

    return () => {
      timeoutRefs.current.forEach(clearTimeout);
    };
  }, []);

  // Hand off once the fade-out completes.
  // Direct boot (waited for 100%) vs. narrative crash (clicked early).
  useEffect(() => {
    if (phase !== "fade_out") return;

    const handoffTimer = setTimeout(() => {
      onComplete(reached100);
    }, 1100); // matches the 1000ms opacity transition + a breath

    timeoutRefs.current.push(handoffTimer);
    return () => clearTimeout(handoffTimer);
  }, [phase, onComplete, reached100]);

  const handleContinue = () => {
    // Clear all counting up timeouts so they don't interrupt the breach!
    timeoutRefs.current.forEach(clearTimeout);
    timeoutRefs.current = [];

    // Patient users who waited for 100% skip straight to the desktop
    if (reached100) {
      setPhase("fade_out");
      return;
    }

    setPhase("breach");
    setShowContinue(false);

    // 1. Loading percentage moving backwards dynamically based on when they clicked
    const startVal = parseInt(percentage.replace('%', ''));
    const safeStart = isNaN(startVal) ? 99 : startVal;

    const dynamicCountDown = [
      { p: `${Math.max(1, Math.floor(safeStart * 0.85))}%`, delay: 600 },
      { p: `${Math.max(1, Math.floor(safeStart * 0.7))}%`, delay: 1400 },
      { p: `${Math.max(1, Math.floor(safeStart * 0.55))}%`, delay: 2200 },
      { p: `${Math.max(1, Math.floor(safeStart * 0.35))}%`, delay: 3000 },
      { p: `${Math.max(1, Math.floor(safeStart * 0.2))}%`, delay: 3900 },
      { p: `${Math.max(1, Math.floor(safeStart * 0.05))}%`, delay: 4600 },
      { p: "??", delay: 5200 }
    ];

    dynamicCountDown.forEach(item => {
      timeoutRefs.current.push(setTimeout(() => {
        setPercentage(item.p);
      }, item.delay));
    });

    // 2. Loading text changes with depth/morphing at medium pace
    const textSequence = [
      { t: "Loading...", delay: 0 },
      { t: "Searching...", delay: 1200 },
      { t: "Recovering...", delay: 2400 },
      { t: "Who are you?", delay: 3800 },
      { t: "...", delay: 5200 }
    ];

    textSequence.forEach(item => {
      timeoutRefs.current.push(setTimeout(() => {
        setLoadingText(item.t);
      }, item.delay));
    });

    // 3. Document Title changes
    const titleSequence = [
      { t: "Loading", delay: 1200 },
      { t: "Recovering", delay: 2400 },
      { t: "Identity Unknown", delay: 3800 },
      { t: "Continue", delay: 5200 },
      { t: "...", delay: 6000 }
    ];

    titleSequence.forEach(item => {
      timeoutRefs.current.push(setTimeout(() => {
        document.title = item.t;
      }, item.delay));
    });

    // 4. Favicon changes
    const faviconSequence = [
      { icon: ICONS.warning, delay: 1200 },
      { icon: ICONS.eye, delay: 2400 },
      { icon: ICONS.unknown, delay: 3800 },
      { icon: ICONS.personal, delay: 5200 }
    ];

    faviconSequence.forEach(item => {
      timeoutRefs.current.push(setTimeout(() => {
        setFavicon(item.icon);
      }, item.delay));
    });

    // Fade out screen after breach
    timeoutRefs.current.push(setTimeout(() => {
      setPhase("fade_out");
    }, 7000));
  };

  return (
    <main className={`flex min-h-screen flex-col items-center justify-center bg-white dark:bg-[#0a0a0a] transition-opacity duration-1000 ${phase === "fade_out" ? "opacity-0" : "opacity-100"}`}>
      <div className="flex flex-col items-center justify-center gap-6">

        {/* The Minimal Spinner */}
        <div
          className="h-6 w-6 rounded-full border-[2px] border-zinc-200 border-t-zinc-900 dark:border-zinc-800 dark:border-t-zinc-100 animate-spin"
          style={{ animationPlayState: phase === "initializing" ? "running" : "paused" }}
        />

        {/* Loading Text with Framer Motion Morphing */}
        <div className="relative h-6 flex items-center justify-center font-mono text-sm tracking-wide text-zinc-900 dark:text-zinc-100">
          <AnimatePresence mode="wait">
            <motion.span
              key={loadingText}
              initial={{ opacity: 0, y: 5, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -5, filter: "blur(4px)" }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
              className="absolute whitespace-nowrap"
            >
              {loadingText}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* The Loading Percentage (Fades in during counting_up) */}
        <div
          className={`h-6 flex items-center justify-center overflow-hidden font-mono text-base tracking-widest text-zinc-500 dark:text-zinc-500 transition-opacity duration-1000 ${
            phase === "initializing" ? "opacity-0" : "opacity-100"
          }`}
        >
          {percentage}
        </div>

        {/* Continue / Enter Button */}
        <div className="h-10 mt-4 flex items-center justify-center">
          <button
            onClick={handleContinue}
            className={`px-6 py-2 font-mono text-sm border border-zinc-300 dark:border-zinc-700 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-1000 ${
              showContinue ? "opacity-100 translate-y-0 cursor-pointer" : "opacity-0 translate-y-2 pointer-events-none"
            }`}
          >
            {reached100 ? "Enter" : "Continue"}
          </button>
        </div>

      </div>
    </main>
  );
}
