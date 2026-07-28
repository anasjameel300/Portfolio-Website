"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";

/**
 * Act 5 — Collapse overlay.
 *
 * Renders a white veil that slowly swallows the page while the
 * actual LandingPage content folds inward beneath it. No fake fragments —
 * the real interface dies. White. Silence.
 */

interface CollapseSequenceProps {
  onComplete: () => void;
}

export default function CollapseSequence({ onComplete }: CollapseSequenceProps) {
  useEffect(() => {
    // Give the page fold animation time, then complete.
    const t = setTimeout(onComplete, 5_000);
    return () => clearTimeout(t);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 3.5, ease: [0.4, 0, 0.2, 1], delay: 1.2 }}
      className="fixed inset-0 z-[100] bg-white"
    />
  );
}
