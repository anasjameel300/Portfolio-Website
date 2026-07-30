"use client";

import type { AudioScene } from "./ambient-store";

/**
 * ambient-audio — a tiny procedural sound engine.
 *
 * No audio files: every texture is synthesized with the Web Audio API so
 * the layer costs nothing to ship. Rain and wind are filtered noise, the
 * keyboard is scheduled click bursts, paper is an occasional rustle, and
 * UI moments are soft sine blips. A single master gain makes "mute" truly
 * always-available.
 *
 * The AudioContext is created lazily on the first user gesture (autoplay
 * policy), so nothing ever plays before the visitor asks for it.
 */

type UiSound = "open" | "close" | "click" | "achievement";

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private layerStop: (() => void) | null = null;
  private timers: number[] = [];
  private scene: AudioScene = "off";
  private muted = true;

  /** Create/resume the context. Must be called from a user gesture. */
  ensure(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.6;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  get ready(): boolean {
    return this.ctx !== null;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.master) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(muted ? 0 : 0.6, t, 0.05);
    }
  }

  setScene(scene: AudioScene) {
    if (scene === this.scene) return;
    this.scene = scene;
    this.stopLayer();
    if (scene === "off" || this.muted) return;
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    switch (scene) {
      case "rain":
        this.layerRain(ctx);
        break;
      case "wind":
        this.layerWind(ctx);
        break;
      case "keyboard":
        this.layerKeyboard(ctx);
        break;
      case "paper":
        this.layerPaper(ctx);
        break;
    }
  }

  /** Re-apply the current scene after an unmute (layers pause while muted). */
  refresh() {
    const s = this.scene;
    this.scene = "off";
    this.setScene(s);
  }

  /** Short UI blips. Silent unless audio is already running and unmuted. */
  playUi(kind: UiSound) {
    if (this.muted || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    switch (kind) {
      case "open":
        this.blip(ctx, 480, 640, 0.09, "sine", 0.05);
        break;
      case "close":
        this.blip(ctx, 460, 320, 0.09, "sine", 0.045);
        break;
      case "click":
        this.blip(ctx, 900, 900, 0.03, "triangle", 0.028);
        break;
      case "achievement":
        this.blip(ctx, 523, 523, 0.1, "sine", 0.05, 0);
        this.blip(ctx, 659, 659, 0.1, "sine", 0.05, 0.11);
        this.blip(ctx, 784, 784, 0.16, "sine", 0.055, 0.22);
        break;
    }
  }

  // ——— internals ———

  private clearTimers() {
    this.timers.forEach((t) => window.clearTimeout(t));
    this.timers = [];
  }

  private stopLayer() {
    this.clearTimers();
    if (this.layerStop) {
      this.layerStop();
      this.layerStop = null;
    }
  }

  private makeNoise(ctx: AudioContext, kind: "white" | "brown"): AudioBuffer {
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    if (kind === "white") {
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    } else {
      let last = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      }
    }
    return buffer;
  }

  private noiseSource(ctx: AudioContext, kind: "white" | "brown") {
    const src = ctx.createBufferSource();
    src.buffer = this.makeNoise(ctx, kind);
    src.loop = true;
    return src;
  }

  private layerRain(ctx: AudioContext) {
    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(this.master!);

    // High, shimmery hiss.
    const hiss = this.noiseSource(ctx, "white");
    const hissFilter = ctx.createBiquadFilter();
    hissFilter.type = "lowpass";
    hissFilter.frequency.value = 4200;
    const hissGain = ctx.createGain();
    hissGain.gain.value = 0.05;
    hiss.connect(hissFilter).connect(hissGain).connect(out);

    // Low, distant rumble.
    const rumble = this.noiseSource(ctx, "brown");
    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = "lowpass";
    rumbleFilter.frequency.value = 320;
    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.05;
    rumble.connect(rumbleFilter).connect(rumbleGain).connect(out);

    // Slow swell so it breathes instead of hissing flatly.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.11;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.018;
    lfo.connect(lfoGain).connect(out.gain);

    hiss.start();
    rumble.start();
    lfo.start();
    out.gain.setTargetAtTime(0.9, ctx.currentTime, 0.4);

    this.layerStop = () => {
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
      window.setTimeout(() => {
        try {
          hiss.stop();
          rumble.stop();
          lfo.stop();
          out.disconnect();
        } catch {
          /* already stopped */
        }
      }, 400);
    };
  }

  private layerWind(ctx: AudioContext) {
    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(this.master!);

    const noise = this.noiseSource(ctx, "brown");
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 420;
    band.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.value = 0.12;
    noise.connect(band).connect(g).connect(out);

    // A very slow gust sweeping the band up and down.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 260;
    lfo.connect(lfoGain).connect(band.frequency);

    noise.start();
    lfo.start();
    out.gain.setTargetAtTime(0.9, ctx.currentTime, 0.5);

    this.layerStop = () => {
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
      window.setTimeout(() => {
        try {
          noise.stop();
          lfo.stop();
          out.disconnect();
        } catch {
          /* already stopped */
        }
      }, 500);
    };
  }

  private layerKeyboard(ctx: AudioContext) {
    const out = ctx.createGain();
    out.gain.value = 0.9;
    out.connect(this.master!);

    const click = () => {
      if (this.scene !== "keyboard" || this.muted) return;
      const src = this.noiseSource(ctx, "white");
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1600 + Math.random() * 900;
      const env = ctx.createGain();
      const t = ctx.currentTime;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(0.05, t + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
      src.connect(hp).connect(env).connect(out);
      src.start(t);
      src.stop(t + 0.05);
    };

    // Type in bursts, then pause — like someone actually working.
    const burst = () => {
      if (this.scene !== "keyboard") return;
      const n = 3 + Math.floor(Math.random() * 7);
      for (let i = 0; i < n; i++) {
        const id = window.setTimeout(click, i * (60 + Math.random() * 90));
        this.timers.push(id);
      }
      const next = window.setTimeout(burst, 500 + Math.random() * 1100);
      this.timers.push(next);
    };
    burst();

    this.layerStop = () => {
      window.setTimeout(() => out.disconnect(), 200);
    };
  }

  private layerPaper(ctx: AudioContext) {
    const out = ctx.createGain();
    out.gain.value = 0.9;
    out.connect(this.master!);

    const rustle = () => {
      if (this.scene !== "paper" || this.muted) return;
      const src = this.noiseSource(ctx, "white");
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 900 + Math.random() * 1400;
      bp.Q.value = 0.8;
      const env = ctx.createGain();
      const t = ctx.currentTime;
      const dur = 0.1 + Math.random() * 0.12;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(0.045, t + dur * 0.3);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(bp).connect(env).connect(out);
      src.start(t);
      src.stop(t + dur + 0.02);
    };

    const loop = () => {
      if (this.scene !== "paper") return;
      rustle();
      const id = window.setTimeout(loop, 2200 + Math.random() * 3800);
      this.timers.push(id);
    };
    loop();

    this.layerStop = () => {
      window.setTimeout(() => out.disconnect(), 200);
    };
  }

  private blip(
    ctx: AudioContext,
    from: number,
    to: number,
    dur: number,
    type: OscillatorType,
    peak: number,
    delay = 0
  ) {
    const osc = ctx.createOscillator();
    osc.type = type;
    const t0 = ctx.currentTime + delay;
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(peak, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(this.master!);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }
}

/** Shared singleton — one context for the whole desktop. */
export const ambientAudio = new AmbientAudioEngine();
