"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Shared split-flap / "decode" scramble engine.
 *
 * Characters cycle through random glyphs before locking into place, left to
 * right — the airport departure-board feel used across the identity morph and
 * the glitching section titles.
 */

export const SCRAMBLE_CHARS = "!<>-_\\/[]{}—=+*^?#@$%&0123456789";

export interface Segment {
  char: string;
  dud: boolean;
}

export const toSegments = (text: string): Segment[] =>
  text.split("").map(char => ({ char, dud: false }));

interface QueueItem {
  from: string;
  to: string;
  start: number;
  end: number;
  char: string;
}

export function useScrambleText(initial: string) {
  const [segments, setSegments] = useState<Segment[]>(() => toSegments(initial));
  const textRef = useRef(initial);
  const rafRef = useRef<number | null>(null);

  const randomChar = useCallback(
    () => SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)],
    []
  );

  const scrambleTo = useCallback(
    (newText: string) => {
      const oldText = textRef.current;
      const length = Math.max(oldText.length, newText.length);
      const queue: QueueItem[] = [];

      for (let i = 0; i < length; i++) {
        const from = oldText[i] ?? "";
        const to = newText[i] ?? "";
        const startFrame = Math.floor(Math.random() * 18);
        const endFrame = startFrame + Math.floor(Math.random() * 18) + 8;
        queue.push({ from, to, start: startFrame, end: endFrame, char: "" });
      }

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      textRef.current = newText;

      let frame = 0;
      const update = () => {
        const out: Segment[] = [];
        let complete = 0;

        for (const item of queue) {
          if (frame >= item.end) {
            complete++;
            out.push({ char: item.to, dud: false });
          } else if (frame >= item.start) {
            if (!item.char || Math.random() < 0.28) item.char = randomChar();
            out.push({ char: item.char, dud: true });
          } else {
            out.push({ char: item.from, dud: false });
          }
        }

        setSegments(out);

        if (complete < queue.length) {
          frame++;
          rafRef.current = requestAnimationFrame(update);
        } else {
          rafRef.current = null;
        }
      };

      update();
    },
    [randomChar]
  );

  useEffect(() => () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
  }, []);

  return { segments, scrambleTo, textRef };
}
