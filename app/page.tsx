"use client";

import { useEffect, useState, useRef } from "react";

// Generic base64 SVGs to use until actual favicons are provided
const ICONS = {
  normal: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="#27272a" /></svg>`,
  warning: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">⚠️</text></svg>`,
  eye: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">👁️</text></svg>`,
  personal: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#27272a" /><circle cx="50" cy="50" r="20" fill="#fff" /></svg>`
};

function setFavicon(svgString: string) {
  // Remove all existing favicons to ensure the browser updates
  const existingLinks = document.querySelectorAll("link[rel~='icon']");
  existingLinks.forEach(link => link.remove());

  const link = document.createElement("link");
  link.rel = "icon";
  link.type = "image/svg+xml";
  link.href = `data:image/svg+xml,${encodeURIComponent(svgString)}`;
  document.head.appendChild(link);
}

export default function Home() {
  const [phase, setPhase] = useState<"loading" | "frozen" | "breach">("loading");
  const [percentage, setPercentage] = useState<string>("47%");
  
  // Use a ref to store active timeouts so we can clean them up if the component unmounts
  const timeoutRefs = useRef<NodeJS.Timeout[]>([]);

  useEffect(() => {
    // Setup Phase 1
    setFavicon(ICONS.normal);
    document.title = "Loading...";

    const freezeTimer = setTimeout(() => {
      setPhase("frozen");
      
      // Give the freeze a moment to sink in, then begin Phase 2: First Breach
      timeoutRefs.current.push(setTimeout(() => {
        setPhase("breach");
        startBreachSequence();
      }, 1500)); 
    }, 1200);

    timeoutRefs.current.push(freezeTimer);

    return () => {
      timeoutRefs.current.forEach(clearTimeout);
    };
  }, []);

  const startBreachSequence = () => {
    // 1. Loading percentage moving backwards
    // Speeds up, then slows down for the last 5-10%
    const sequence = [
      { p: "47%", delay: 900 },
      { p: "44%", delay: 700 }, // start speeding up
      { p: "39%", delay: 450 },
      { p: "31%", delay: 250 },
      { p: "22%", delay: 250 }, // fast!
      { p: "14%", delay: 400 }, // slowing down...
      { p: "9%",  delay: 600 },
      { p: "6%",  delay: 850 },
      { p: "4%",  delay: 1100 },
      { p: "2%",  delay: 1500 }, // very slow and deliberate
      { p: "??",  delay: 0 }
    ];

    let pIdx = 0;
    const processPercentage = () => {
      if (pIdx < sequence.length) {
        setPercentage(sequence[pIdx].p);
        if (sequence[pIdx].delay > 0) {
          const t = setTimeout(processPercentage, sequence[pIdx].delay);
          timeoutRefs.current.push(t);
        }
        pIdx++;
      }
    };
    processPercentage(); // kick it off

    // 2. Document Title & Favicon Sequence
    // Slowed down to feel more deliberate and noticeable
    timeoutRefs.current.push(setTimeout(() => { 
      document.title = "..."; 
    }, 1500));
    
    timeoutRefs.current.push(setTimeout(() => {
      document.title = "Who are you?";
      setFavicon(ICONS.warning);
    }, 4000));
    
    timeoutRefs.current.push(setTimeout(() => {
      document.title = "...";
      setFavicon(ICONS.eye);
    }, 7000));
    
    timeoutRefs.current.push(setTimeout(() => {
      document.title = "Continue.";
      setFavicon(ICONS.personal);
    }, 9500));
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white dark:bg-[#0a0a0a] transition-colors duration-1000">
      <div className="flex flex-col items-center justify-center gap-6">
        
        {/* The Minimal Spinner */}
        <div 
          className="h-6 w-6 rounded-full border-[2px] border-zinc-200 border-t-zinc-900 dark:border-zinc-800 dark:border-t-zinc-100 animate-spin"
          style={{ animationPlayState: phase === "loading" ? "running" : "paused" }}
        />
        
        {/* The Backwards Loading Percentage (Phase 2) */}
        <div 
          className={`h-6 flex items-center justify-center overflow-hidden font-mono text-base tracking-widest text-zinc-500 dark:text-zinc-500 transition-opacity duration-1000 ${
            phase === "breach" ? "opacity-100" : "opacity-0"
          }`}
        >
          {percentage}
        </div>

      </div>
    </main>
  );
}
