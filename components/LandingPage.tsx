"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { ArrowUpRight, MapPin, Clock } from "lucide-react";
import IdentityMorph from "./IdentityMorph";
import GlitchText from "./GlitchText";
import RealityIntegrity from "./RealityIntegrity";
import SystemWindows from "./SystemWindows";
import SystemLogs from "./SystemLogs";
import CorruptText from "./CorruptText";
import { PROJECTS, PROFILE } from "@/lib/projects";
import { useNarrativeStore } from "@/lib/store";

// Uncanny phrases section titles can briefly corrupt into before repairing
// themselves — quiet, unsettling questions rather than random noise.
const TITLE_GLITCHES = {
  about: ["Who is Anas?", "Does this matter?", "Who are you?"],
  capabilities: ["What is real?", "Can you build me?", "What do you want?"],
  journey: ["Where does it end?", "Was it worth it?", "How much is left?"],
  work: ["Who made this?", "Is this yours?", "Are you still there?"],
  contact: ["Can you hear me?", "Don't leave.", "Will you stay?"],
};

const EASE = [0.22, 1, 0.36, 1] as const;

const CLOCK_CORRUPTIONS = ["??:??", "when?", "never", "00:00", "who?", "--:--", "why?", "now?"];

/**
 * Act 4 collapse: elements "fall" into random broken positions and GET STUCK.
 * No oscillation, no repair. Every few seconds a new break snaps into place.
 * Returns Framer Motion animate targets.
 */
function useBreakTransform(seed: number, active: boolean, intensity: number) {
  const [transform, setTransform] = useState({ x: 0, y: 0, rotate: 0, scale: 1 });

  useEffect(() => {
    if (!active || intensity === 0) return;

    let alive = true;
    const rand = () => Math.random() * 2 - 1; // -1 to 1

    // Multipliers grow with intensity.
    const px = intensity === 1 ? 4 : intensity === 2 ? 12 : 24;
    const deg = intensity === 1 ? 0.4 : intensity === 2 ? 1.2 : 2.5;
    const sc = intensity === 1 ? 0.006 : intensity === 2 ? 0.02 : 0.045;

    const breakNow = () => {
      if (!alive) return;
      setTransform({
        x: rand() * px * (0.5 + Math.random()),
        y: rand() * px * (0.5 + Math.random()),
        rotate: rand() * deg * (0.5 + Math.random()),
        scale: 1 + rand() * sc * (0.5 + Math.random()),
      });
      // Next break in 2-7s — unpredictable.
      const next = 2_000 + Math.random() * 5_000;
      setTimeout(breakNow, next);
    };

    // First break after a short stagger based on seed.
    const initial = setTimeout(breakNow, 400 + seed * 600);
    return () => {
      alive = false;
      clearTimeout(initial);
    };
  }, [active, intensity, seed]);

  // When not active, return zero without triggering state updates.
  if (!active || intensity === 0) return { x: 0, y: 0, rotate: 0, scale: 1 };
  return transform;
}

const fadeUp = {
  hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 1, ease: EASE, delay },
  }),
};

function useLocalTime() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: PROFILE.timezone,
    });

    const update = () => setTime(formatter.format(new Date()));
    update();
    const interval = setInterval(update, 30_000);
    return () => clearInterval(interval);
  }, []);

  return time;
}

export default function LandingPage({ collapsing = false }: { collapsing?: boolean }) {
  const [projectsLabel, setProjectsLabel] = useState("Projects");
  const [navGlitch, setNavGlitch] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [clockGlitch, setClockGlitch] = useState(false);
  const [clockCorrupt, setClockCorrupt] = useState<string | null>(null);
  const [corruptionStarted, setCorruptionStarted] = useState(false);
  const [glitchTick, setGlitchTick] = useState(0);
  const [idle, setIdle] = useState(false);
  const timeoutRefs = useRef<NodeJS.Timeout[]>([]);
  const corruptionStartedRef = useRef(false);
  const localTime = useLocalTime();

  // Act 4 state from the narrative store.
  const act = useNarrativeStore((s) => s.act);
  const integrity = useNarrativeStore((s) => s.integrity);
  const startAct4 = useNarrativeStore((s) => s.startAct4);

  // Derive drift intensity from integrity (Act 4 layout degradation).
  const driftIntensity = act === 4
    ? integrity > 70 ? 1 : integrity > 40 ? 2 : 3
    : 0;
  const isBreaking = act === 4;
  // Stagger: layout breaks start below 85%, text corruption below 65%.
  const breakActive = isBreaking && integrity < 85;
  const corruptActive = isBreaking && integrity < 65;

  // Act 4 clock corruption: the time dissolves into questions (starts below 70%).
  useEffect(() => {
    if (!isBreaking) return;
    let alive = true;
    const cycle = () => {
      if (!alive) return;
      // Only corrupt the clock once integrity drops below 70%.
      if (useNarrativeStore.getState().integrity >= 70) {
        setTimeout(cycle, 2_000);
        return;
      }
      const show = CLOCK_CORRUPTIONS[Math.floor(Math.random() * CLOCK_CORRUPTIONS.length)];
      setClockCorrupt(show);
      setTimeout(() => {
        if (!alive) return;
        setClockCorrupt(null);
        setTimeout(cycle, 800 + Math.random() * 1_200);
      }, 1_500 + Math.random() * 2_500);
    };
    const initial = setTimeout(cycle, 1_000);
    return () => { alive = false; clearTimeout(initial); };
  }, [isBreaking]);

  // Per-element collapse transforms — each breaks independently and stays stuck.
  const breakCaps = useBreakTransform(1, breakActive, driftIntensity);
  const breakJourney = useBreakTransform(2, breakActive, driftIntensity);
  const breakProjects = useBreakTransform(3, breakActive, driftIntensity);
  const breakPanel = useBreakTransform(4, breakActive, driftIntensity);
  const breakImage = useBreakTransform(7, breakActive, driftIntensity);

  // ————— Idle detection —————
  // The uncanny questions only surface when the visitor stops moving — the
  // page waits until you're reading, then whispers.
  useEffect(() => {
    let timer: NodeJS.Timeout;
    const onActivity = () => {
      setIdle(false);
      clearTimeout(timer);
      timer = setTimeout(() => setIdle(true), 3_200);
    };
    // Start the first idle countdown immediately.
    timer = setTimeout(() => setIdle(true), 3_200);
    const events: (keyof WindowEventMap)[] = ["scroll", "mousemove", "wheel", "keydown", "touchstart", "pointerdown"];
    events.forEach(evt => window.addEventListener(evt, onActivity, { passive: true }));
    return () => {
      clearTimeout(timer);
      events.forEach(evt => window.removeEventListener(evt, onActivity));
    };
  }, []);

  // ————— Corruption primitives —————
  // Each one is a small, self-repairing glitch.

  const runShake = useCallback(() => {
    setShaking(false);
    timeoutRefs.current.push(setTimeout(() => setShaking(true), 30));
    timeoutRefs.current.push(setTimeout(() => setShaking(false), 800));
  }, []);

  const runClockGlitch = useCallback((duration = 1600) => {
    setClockGlitch(true);
    timeoutRefs.current.push(setTimeout(() => setClockGlitch(false), duration));
  }, []);

  const runNavFlicker = useCallback(() => {
    setNavGlitch(true);
    timeoutRefs.current.push(
      setTimeout(() => {
        setProjectsLabel("Archives");
        setNavGlitch(false);
        timeoutRefs.current.push(
          setTimeout(() => {
            setNavGlitch(true);
            timeoutRefs.current.push(
              setTimeout(() => {
                setProjectsLabel("Projects");
                setNavGlitch(false);
              }, 450)
            );
          }, 2_800)
        );
      }, 450)
    );
  }, []);

  // The moment the visitor reaches the work, reality starts to slip: the layout
  // shakes, the nav flickers to "Archives", the clock drops to 00:00, and the
  // identity begins scrambling. Everything repairs itself — for now.
  const triggerMainEvent = useCallback(() => {
    runShake();
    runNavFlicker();
    runClockGlitch(1800);
  }, [runShake, runNavFlicker, runClockGlitch]);

  // Before the visitor engages, the page nudges them once — a tiny self-scroll,
  // only if they're still resting at the very top.
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const timer = setTimeout(() => {
      if (window.scrollY < 120) {
        window.scrollTo({ top: window.scrollY + 90, behavior: "smooth" });
      }
    }, 14_000);
    timeoutRefs.current.push(timer);
  }, []);

  // Kick everything off when "Selected Work" scrolls into view.
  useEffect(() => {
    const el = document.getElementById("projects");
    if (!el) return;

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && !corruptionStartedRef.current) {
          corruptionStartedRef.current = true;
          setCorruptionStarted(true);
          triggerMainEvent();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [triggerMainEvent]);

  // ————— Act 4 trigger —————
  // Fires the moment IdentityMorph reaches "Problem Solver".
  const handleTerminalIdentity = useCallback(() => {
    startAct4();
  }, [startAct4]);

  // Ambient instability: once corruption has begun, random glitches keep firing
  // on a loose, unpredictable rhythm so the page never feels fully at rest.
  useEffect(() => {
    if (!corruptionStarted) return;

    let active = true;
    const schedule = () => {
      const delay = 6_000 + Math.random() * 11_000;
      timeoutRefs.current.push(
        setTimeout(() => {
          if (!active) return;
          const roll = Math.random();
          if (roll < 0.34) runClockGlitch(1_200 + Math.random() * 1_200);
          else if (roll < 0.62) runNavFlicker();
          else setGlitchTick(t => t + 1);
          schedule();
        }, delay)
      );
    };

    timeoutRefs.current.push(setTimeout(schedule, 4_000));
    return () => {
      active = false;
    };
  }, [corruptionStarted, runClockGlitch, runNavFlicker]);

  // Clear all pending timers on unmount.
  useEffect(() => {
    return () => {
      timeoutRefs.current.forEach(clearTimeout);
      timeoutRefs.current = [];
    };
  }, []);

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={
        collapsing
          ? { opacity: 0, scale: 0.92, rotate: 0.8, y: 30 }
          : { opacity: 1, scale: 1, rotate: 0, y: 0 }
      }
      transition={
        collapsing
          ? { duration: 3.5, ease: [0.55, 0, 0.1, 1] }
          : { duration: 1.4, ease: "easeOut" }
      }
      className={`min-h-screen bg-white text-zinc-900 dark:bg-[#0a0a0a] dark:text-zinc-100 selection:bg-zinc-900 selection:text-white dark:selection:bg-zinc-100 dark:selection:text-zinc-900 ${
        act === 4 ? "act4-hesitation" : ""
      }`}
    >
      {/* Act 4 overlays */}
      <RealityIntegrity />
      <SystemWindows />
      <SystemLogs />
      {/* ————— Navigation ————— */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-zinc-200/70 bg-white/70 backdrop-blur-md dark:border-zinc-800/70 dark:bg-[#0a0a0a]/70">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 lg:px-10">
          <a href="#top" className="font-mono text-sm tracking-widest text-zinc-900 dark:text-zinc-100">
            anas.dev
          </a>
          <div className="flex items-center gap-8 font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            <a href="#projects" className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
              <span className={`inline-block ${navGlitch ? "animate-nav-glitch" : ""}`}>
                {projectsLabel}
              </span>
            </a>
            <a href="#about" className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
              About
            </a>
            <a href="#contact" className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
              Contact
            </a>
          </div>
        </nav>
      </header>

      {/* Layout-shake wrapper: the whole content area jitters and settles */}
      <div className={shaking ? "animate-layout-shake" : undefined}>
        {/* ————— Hero ————— */}
        <section id="top" className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-6 pt-24 lg:px-10">
          <motion.p
            custom={0.2}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="mb-8 font-mono text-xs uppercase tracking-[0.3em] text-zinc-400 dark:text-zinc-500"
          >
            {PROFILE.location} — Portfolio
          </motion.p>

          <motion.h1
            custom={0.45}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="text-[clamp(3.5rem,10vw,8rem)] font-medium leading-[0.95] tracking-tight"
          >
            Hi.
            <br />
            I&rsquo;m Anas.
          </motion.h1>

          <motion.p
            custom={0.8}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="mt-8 text-xl tracking-tight text-zinc-500 dark:text-zinc-400 md:text-2xl"
          >
            Software Engineer
          </motion.p>

          {/* Scroll cue */}
          <motion.div
            custom={1.4}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="pointer-events-none absolute bottom-10 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-zinc-400 dark:text-zinc-500">
              Scroll
            </span>
            <motion.span
              animate={{ opacity: [0.2, 0.8, 0.2] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
              className="block h-10 w-px bg-zinc-300 dark:bg-zinc-700"
            />
          </motion.div>
        </section>

        {/* ————— Split: left scrolls, right stays pinned ————— */}
        <section className="mx-auto grid max-w-6xl grid-cols-1 gap-16 px-6 pb-32 lg:grid-cols-[1.2fr_1fr] lg:gap-12 lg:px-10">
          {/* Left — scrolling content */}
          <div>
            {/* About */}
            <motion.div
              id="about"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.9, ease: EASE }}
              className="scroll-mt-28"
            >
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-zinc-400 dark:text-zinc-500">
                <GlitchText text="About" alternates={TITLE_GLITCHES.about} active={corruptionStarted} idle={idle} act={act} integrity={integrity} />
              </p>
              <p className="mt-6 max-w-xl text-2xl leading-snug tracking-tight text-zinc-800 dark:text-zinc-200 md:text-3xl">
                <CorruptText active={corruptActive} integrity={integrity}>I prefer shipping products over just writing code.</CorruptText>
              </p>
              <p className="mt-6 max-w-xl leading-relaxed text-zinc-500 dark:text-zinc-400">
                <CorruptText active={corruptActive} integrity={integrity}>I build cross-platform mobile ecosystems and care about the business side of deployment — from Kotlin roots on native Android to a modern React Native, React, and Next.js stack. Lately I&rsquo;m fascinated by deep learning and model training, and I was shortlisted for the Smart India Hackathon.</CorruptText>
              </p>
            </motion.div>

            {/* Capabilities */}
            <motion.div
              id="capabilities"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.9, ease: EASE }}
              className="mt-24 scroll-mt-28"
            >
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-zinc-400 dark:text-zinc-500">
                <GlitchText text="Capabilities" alternates={TITLE_GLITCHES.capabilities} active={corruptionStarted} idle={idle} act={act} integrity={integrity} />
              </p>
              <motion.div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-3" animate={breakCaps} transition={{ duration: 0.4, ease: "easeOut" }}>
                {[
                  {
                    n: "01",
                    title: "Mobile Apps",
                    body: "Cross-platform products with React Native and Expo — from Kotlin roots to a modern stack that ships to the Play Store.",
                  },
                  {
                    n: "02",
                    title: "Web Experiences",
                    body: "Next.js and React interfaces with obsessive attention to motion and detail — from cinematic sites to AI-powered tools.",
                  },
                  {
                    n: "03",
                    title: "Machine Learning",
                    body: "Predictive models and deep learning pipelines — benchmarking XGBoost, Random Forest and LSTM on real-world data.",
                  },
                ].map(cap => (
                  <div key={cap.n}>
                    <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">{cap.n}</span>
                    <h3 className="mt-3 text-lg font-medium tracking-tight">{cap.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                      <CorruptText active={corruptActive} integrity={integrity}>{cap.body}</CorruptText>
                    </p>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Journey */}
            <motion.div
              id="journey"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.9, ease: EASE }}
              className="mt-24 scroll-mt-28"
            >
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-zinc-400 dark:text-zinc-500">
                <GlitchText text="Journey" alternates={TITLE_GLITCHES.journey} active={corruptionStarted} idle={idle} act={act} integrity={integrity} />
              </p>
              <motion.ol className="mt-8 space-y-8 border-l border-zinc-200 pl-6 dark:border-zinc-800" animate={breakJourney} transition={{ duration: 0.4, ease: "easeOut" }}>
                {[
                  { phase: "Native beginnings", body: "Kotlin and native Android — weather apps, habit trackers, and an AI companion for emotional support." },
                  { phase: "Going cross-platform", body: "React Native and Expo — structured codebases and production apps published to the Play Store." },
                  { phase: "Into AI / ML", body: "Deep learning and model training — shortlisted for the Smart India Hackathon, shipping ML pipelines." },
                  { phase: "Now", body: "Shipping products end to end — building CareerPolished and turning ideas into things people use." },
                ].map(item => (
                  <li key={item.phase} className="relative">
                    <span className="absolute -left-[29px] top-1.5 h-2 w-2 rounded-full border border-zinc-300 bg-white dark:border-zinc-600 dark:bg-[#0a0a0a]" />
                    <h3 className="text-base font-medium tracking-tight">{item.phase}</h3>
                    <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                      <CorruptText active={corruptActive} integrity={integrity}>{item.body}</CorruptText>
                    </p>
                  </li>
                ))}
              </motion.ol>
            </motion.div>

            {/* Projects */}
            <div id="projects" className="mt-24 scroll-mt-28">
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.8, ease: EASE }}
                className="font-mono text-xs uppercase tracking-[0.3em] text-zinc-400 dark:text-zinc-500"
              >
                <GlitchText text="Selected Work" alternates={TITLE_GLITCHES.work} active={corruptionStarted} idle={idle} act={act} integrity={integrity} />
              </motion.p>

              <motion.div className="mt-6" animate={breakProjects} transition={{ duration: 0.4, ease: "easeOut" }}>
                {PROJECTS.map((project, i) => (
                  <motion.a
                    key={project.name}
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.8, ease: EASE, delay: i * 0.05 }}
                    className="group block border-t border-zinc-200 py-8 transition-colors duration-300 last:border-b hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900/40"
                  >
                    <div className="flex items-baseline justify-between gap-4 px-2 md:px-4">
                      <div className="flex items-baseline gap-4 md:gap-6">
                        <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">{project.index}</span>
                        <h3 className="text-xl font-medium tracking-tight transition-transform duration-500 ease-out group-hover:translate-x-1 md:text-2xl">
                          {project.name}
                        </h3>
                      </div>
                      <div className="flex shrink-0 items-center gap-4">
                        <span className="hidden font-mono text-xs text-zinc-400 dark:text-zinc-500 md:block">
                          {project.category} — {project.year}
                        </span>
                        <ArrowUpRight
                          size={18}
                          className="text-zinc-300 transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:text-zinc-600 dark:group-hover:text-zinc-100"
                        />
                      </div>
                    </div>
                    <p className="mt-3 max-w-lg px-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400 md:px-4 md:pl-[4.5rem]">
                      <CorruptText active={corruptActive} integrity={integrity}>{project.description}</CorruptText>
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2 px-2 md:px-4 md:pl-[4.5rem]">
                      {project.stack.map(tech => (
                        <span
                          key={tech}
                          className="rounded-full border border-zinc-200 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400 dark:border-zinc-800 dark:text-zinc-500"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </motion.a>
                ))}
              </motion.div>
            </div>

            {/* Contact */}
            <motion.div
              id="contact"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.9, ease: EASE }}
              className="mt-32 scroll-mt-28"
            >
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-zinc-400 dark:text-zinc-500">
                <GlitchText text="Contact" alternates={TITLE_GLITCHES.contact} active={corruptionStarted} idle={idle} act={act} integrity={integrity} />
              </p>
              <p className="mt-6 max-w-xl text-2xl leading-snug tracking-tight text-zinc-800 dark:text-zinc-200 md:text-3xl">
                <CorruptText active={corruptActive} integrity={integrity}>Let&rsquo;s build something incredible together.</CorruptText>
              </p>
              <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 font-mono text-sm">
                {[
                  { label: "GitHub", href: PROFILE.github },
                  { label: "X / Twitter", href: PROFILE.x },
                  { label: "LinkedIn", href: PROFILE.linkedin },
                ].map(link => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-zinc-900 hover:decoration-zinc-900 dark:text-zinc-400 dark:decoration-zinc-700 dark:hover:text-zinc-100 dark:hover:decoration-zinc-100"
                  >
                    {link.label}
                    <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                ))}
              </div>
              <p className="mt-20 font-mono text-xs text-zinc-400 dark:text-zinc-600">
                © 2026 Anas Jameel — Jamshedpur, India
              </p>
            </motion.div>
          </div>

          {/* Right — pinned panel */}
          <aside className="lg:relative">
            <motion.div
              animate={breakPanel}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="lg:sticky lg:top-28"
            >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
              className="rounded-2xl border border-zinc-200 p-8 dark:border-zinc-800"
            >
              {/* Identity — portrait + the morphing role, always in view while scrolling */}
              <div className="flex items-center gap-4">
                <motion.div animate={breakImage} transition={{ duration: 0.5, ease: "easeOut" }}>
                  <Image
                    src="/assets/Photo.jpg"
                    alt="Anas Jameel"
                    width={96}
                    height={96}
                    className="h-20 w-20 shrink-0 rounded-xl border border-zinc-200 object-cover dark:border-zinc-800"
                  />
                </motion.div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-zinc-400 dark:text-zinc-500">Identity</p>
                  <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">Anas Jameel</p>
                </div>
              </div>

              <div className="mt-7 border-t border-zinc-100 pt-7 dark:border-zinc-800/70">
                <IdentityMorph
                  start={corruptionStarted}
                  glitchTick={glitchTick}
                  onTerminal={handleTerminalIdentity}
                  className="text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100 md:text-[28px]"
                />
              </div>

              <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-zinc-400 dark:text-zinc-500">Currently</p>

              <div className="mt-5 flex items-center gap-2.5">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span className="text-sm text-zinc-700 dark:text-zinc-300">Available for collaboration</span>
              </div>

              <dl className="mt-8 space-y-6">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Building</dt>
                  <dd className="mt-1.5 text-sm text-zinc-700 dark:text-zinc-300">
                    ClearSmoke — production-ready mobile app, Expo + React Native
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Exploring</dt>
                  <dd className="mt-1.5 text-sm text-zinc-700 dark:text-zinc-300">
                    Deep learning &amp; model training
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-zinc-100 pt-6 dark:border-zinc-800/70">
                  <span className="inline-flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
                    <MapPin size={14} />
                    {PROFILE.location}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 font-mono text-sm ${
                      clockGlitch || clockCorrupt
                        ? "animate-nav-glitch text-zinc-400 dark:text-zinc-600"
                        : "text-zinc-500 dark:text-zinc-400"
                    }`}
                  >
                    <Clock size={14} />
                    {clockCorrupt ?? (clockGlitch ? "00:00" : localTime)} {PROFILE.timezoneLabel}
                  </span>
                </div>
              </dl>

              <div className="mt-8 border-t border-zinc-100 pt-6 dark:border-zinc-800/70">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Stack</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["React Native", "TypeScript", "Kotlin", "Python", "Next.js", "Deep Learning"].map(tech => (
                    <span
                      key={tech}
                      className="rounded-full border border-zinc-200 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400 dark:border-zinc-800 dark:text-zinc-500"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
            </motion.div>
          </aside>
        </section>
      </div>
    </motion.main>
  );
}
