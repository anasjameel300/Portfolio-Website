"use client";

import { useState, useCallback, type ReactNode } from "react";

/**
 * DevToolsApp — a bench unit of genuinely useful utilities.
 *
 * Refactored to feature tools frontend developers use often:
 * JSON Formatter, Color Picker, Base64, URL Encoder, and PX/REM converter.
 */

type ToolId = "json" | "color" | "base64" | "url" | "pxrem";

const TOOLS: { id: ToolId; label: string }[] = [
  { id: "json", label: "JSON" },
  { id: "color", label: "COLOR" },
  { id: "base64", label: "BASE64" },
  { id: "url", label: "URL" },
  { id: "pxrem", label: "PX/REM" },
];

const MONO = { fontFamily: "'JetBrains Mono', 'Courier New', Courier, monospace" } as const;

/* ————— shared bits ————— */

function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  return Promise.reject(new Error("clipboard unavailable"));
}

function CopyButton({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  const onCopy = useCallback(() => {
    copyText(value)
      .then(() => {
        setDone(true);
        setTimeout(() => setDone(false), 1200);
      })
      .catch(() => {});
  }, [value]);
  return (
    <button
      onClick={onCopy}
      className="shrink-0 rounded border border-[#c9c5bc] bg-[#f4f2ee] px-1.5 py-0.5 text-[8px] font-bold tracking-[0.12em] text-[#6b675e] transition-colors hover:border-[#e8590c] hover:text-[#e8590c]"
      style={MONO}
    >
      {done ? "✓ COPIED" : "COPY"}
    </button>
  );
}

/** LCD-style readout panel. */
function Lcd({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-sm border border-[#b9c4ae] bg-[#dfe5d2] px-2.5 py-1.5 shadow-[inset_0_1px_3px_rgba(60,70,50,0.25)] ${className}`}
    >
      {children}
    </div>
  );
}

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <p className="mb-1 text-[8px] font-bold uppercase tracking-[0.18em] text-[#8a857b]" style={MONO}>
      {children}
    </p>
  );
}

/* ————— 1 · JSON Formatter — validate / format / minify ————— */

function JsonTool() {
  const [input, setInput] = useState('{"name":"anas","shipped":7,"stack":["ts","next.js"]}');
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const run = useCallback((mode: "format" | "minify") => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, mode === "format" ? 2 : 0));
      setStatus({ ok: true, msg: mode === "format" ? "formatted · valid JSON" : "minified · valid JSON" });
    } catch (e) {
      setOutput("");
      setStatus({ ok: false, msg: e instanceof Error ? e.message : "invalid JSON" });
    }
  }, [input]);

  const liveValid = (() => {
    try { JSON.parse(input); return true; } catch { return false; }
  })();

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => run("format")}
          className="rounded-sm bg-[#2b2e33] px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] text-[#f4f2ee] transition-colors hover:bg-[#e8590c]"
          style={MONO}
        >
          FORMAT
        </button>
        <button
          onClick={() => run("minify")}
          className="rounded-sm border border-[#c9c5bc] bg-[#f4f2ee] px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] text-[#6b675e] transition-colors hover:border-[#e8590c] hover:text-[#e8590c]"
          style={MONO}
        >
          MINIFY
        </button>
        <span
          className={`ml-auto text-[9px] font-bold tracking-[0.1em] ${liveValid ? "text-[#3f7d3a]" : "text-[#c0392b]"}`}
          style={MONO}
        >
          {liveValid ? "● VALID" : "○ INVALID"}
        </span>
      </div>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        spellCheck={false}
        placeholder="paste JSON…"
        className="h-24 w-full resize-none rounded-sm border border-[#c9c5bc] bg-[#fbfaf8] p-2 text-[10.5px] leading-relaxed text-[#2b2e33] focus:border-[#e8590c] focus:outline-none"
        style={MONO}
      />

      {status && !status.ok && (
        <p className="text-[9.5px] text-[#c0392b]" style={MONO}>✗ {status.msg}</p>
      )}

      {output && (
        <>
          <div className="flex items-center justify-between">
            <FieldLabel>output</FieldLabel>
            <CopyButton value={output} />
          </div>
          <pre
            className="flex-1 overflow-auto whitespace-pre-wrap rounded-sm border border-[#b9c4ae] bg-[#dfe5d2] p-2 text-[10.5px] leading-relaxed text-[#2f3a28] shadow-[inset_0_1px_3px_rgba(60,70,50,0.25)]"
            style={MONO}
          >
            {output}
          </pre>
        </>
      )}
    </div>
  );
}

/* ————— 2 · Color Picker — hex / rgb / hsl ————— */

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function rgbToHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");
}
function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function ColorTool() {
  const [hex, setHex] = useState("#e8590c");
  const rgb = hexToRgb(hex);
  const hsl = rgb ? rgbToHsl(rgb.r, rgb.g, rgb.b) : null;
  const norm = rgb ? rgbToHex(rgb.r, rgb.g, rgb.b) : "#000000";

  const values: { label: string; value: string }[] = [
    { label: "HEX", value: rgb ? norm : "invalid" },
    { label: "RGB", value: rgb ? `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` : "—" },
    { label: "HSL", value: hsl ? `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` : "—" },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2.5">
        <label className="relative h-11 w-14 shrink-0 cursor-pointer overflow-hidden rounded-sm border border-[#c9c5bc] shadow-[inset_0_1px_2px_rgba(0,0,0,0.15)]">
          <input
            type="color"
            value={rgb ? norm : "#000000"}
            onChange={(e) => setHex(e.target.value)}
            className="absolute -inset-2 h-[150%] w-[150%] cursor-pointer border-0 p-0"
          />
        </label>
        <div className="flex-1">
          <FieldLabel>hex value</FieldLabel>
          <input
            value={hex}
            onChange={(e) => setHex(e.target.value)}
            spellCheck={false}
            autoComplete="off"
            className="w-full rounded-sm border border-[#c9c5bc] bg-[#fbfaf8] px-2.5 py-1.5 text-[12px] text-[#2b2e33] focus:border-[#e8590c] focus:outline-none"
            style={MONO}
          />
        </div>
      </div>

      {!rgb && (
        <p className="text-[10px] text-[#c0392b]" style={MONO}>✗ enter a 6-digit hex like #3a86ff</p>
      )}

      <div className="space-y-1.5">
        {values.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-2">
            <Lcd className="flex-1">
              <span className="mr-2 text-[8px] font-bold text-[#7a8468]" style={MONO}>{row.label}</span>
              <span className="text-[11.5px] font-bold text-[#2f3a28]" style={MONO}>{row.value}</span>
            </Lcd>
            {rgb && <CopyButton value={row.value} />}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ————— 3 · Base64 Tool ————— */

function Base64Tool() {
  const [input, setInput] = useState("Hello World!");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  
  const result = (() => {
    if (!input) return "";
    try {
      return mode === "encode" ? btoa(input) : atob(input);
    } catch {
      return "invalid input";
    }
  })();

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setMode("encode")}
          className={`rounded-sm px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] transition-colors ${
            mode === "encode"
              ? "bg-[#2b2e33] text-[#f4f2ee]"
              : "border border-[#c9c5bc] bg-[#f4f2ee] text-[#6b675e] hover:border-[#e8590c] hover:text-[#e8590c]"
          }`}
          style={MONO}
        >
          ENCODE
        </button>
        <button
          onClick={() => setMode("decode")}
          className={`rounded-sm px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] transition-colors ${
            mode === "decode"
              ? "bg-[#2b2e33] text-[#f4f2ee]"
              : "border border-[#c9c5bc] bg-[#f4f2ee] text-[#6b675e] hover:border-[#e8590c] hover:text-[#e8590c]"
          }`}
          style={MONO}
        >
          DECODE
        </button>
      </div>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        spellCheck={false}
        placeholder={mode === "encode" ? "text to encode…" : "base64 to decode…"}
        className="h-24 w-full resize-none rounded-sm border border-[#c9c5bc] bg-[#fbfaf8] p-2 text-[10.5px] leading-relaxed text-[#2b2e33] focus:border-[#e8590c] focus:outline-none"
        style={MONO}
      />

      <div className="mt-2 flex items-center justify-between">
        <FieldLabel>output</FieldLabel>
        {result && result !== "invalid input" && <CopyButton value={result} />}
      </div>
      <Lcd className="flex-1 overflow-auto">
        <p className={`whitespace-pre-wrap break-all text-[10.5px] leading-relaxed ${result === "invalid input" ? "text-[#c0392b]" : "text-[#2f3a28]"}`} style={MONO}>
          {result}
        </p>
      </Lcd>
    </div>
  );
}

/* ————— 4 · URL Encoder/Decoder ————— */

function UrlTool() {
  const [input, setInput] = useState("https://anas.dev/?q=hello world");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  
  const result = (() => {
    if (!input) return "";
    try {
      return mode === "encode" ? encodeURIComponent(input) : decodeURIComponent(input);
    } catch {
      return "invalid input";
    }
  })();

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setMode("encode")}
          className={`rounded-sm px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] transition-colors ${
            mode === "encode"
              ? "bg-[#2b2e33] text-[#f4f2ee]"
              : "border border-[#c9c5bc] bg-[#f4f2ee] text-[#6b675e] hover:border-[#e8590c] hover:text-[#e8590c]"
          }`}
          style={MONO}
        >
          ENCODE
        </button>
        <button
          onClick={() => setMode("decode")}
          className={`rounded-sm px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] transition-colors ${
            mode === "decode"
              ? "bg-[#2b2e33] text-[#f4f2ee]"
              : "border border-[#c9c5bc] bg-[#f4f2ee] text-[#6b675e] hover:border-[#e8590c] hover:text-[#e8590c]"
          }`}
          style={MONO}
        >
          DECODE
        </button>
      </div>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        spellCheck={false}
        placeholder={mode === "encode" ? "URL to encode…" : "URL to decode…"}
        className="h-24 w-full resize-none rounded-sm border border-[#c9c5bc] bg-[#fbfaf8] p-2 text-[10.5px] leading-relaxed text-[#2b2e33] focus:border-[#e8590c] focus:outline-none"
        style={MONO}
      />

      <div className="mt-2 flex items-center justify-between">
        <FieldLabel>output</FieldLabel>
        {result && result !== "invalid input" && <CopyButton value={result} />}
      </div>
      <Lcd className="flex-1 overflow-auto">
        <p className={`whitespace-pre-wrap break-all text-[10.5px] leading-relaxed ${result === "invalid input" ? "text-[#c0392b]" : "text-[#2f3a28]"}`} style={MONO}>
          {result}
        </p>
      </Lcd>
    </div>
  );
}

/* ————— 5 · PX ↔ REM Converter ————— */

function PxRemTool() {
  const [base, setBase] = useState<number | "">(16);
  const [px, setPx] = useState("16");
  const [rem, setRem] = useState("1");

  const onPxChange = (val: string) => {
    setPx(val);
    const num = parseFloat(val);
    if (!Number.isNaN(num) && typeof base === "number" && base > 0) {
      setRem(String(num / base));
    } else {
      setRem("");
    }
  };

  const onRemChange = (val: string) => {
    setRem(val);
    const num = parseFloat(val);
    if (!Number.isNaN(num) && typeof base === "number" && base > 0) {
      setPx(String(num * base));
    } else {
      setPx("");
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <FieldLabel>base font size (px)</FieldLabel>
        <input
          type="number"
          value={base}
          onChange={(e) => {
            const val = e.target.value;
            const b = parseFloat(val);
            if (val === "" || Number.isNaN(b)) {
              setBase("");
              setRem("");
            } else {
              setBase(b);
              if (b > 0) {
                const p = parseFloat(px);
                if (!Number.isNaN(p)) setRem(String(p / b));
              }
            }
          }}
          className="w-full rounded-sm border border-[#c9c5bc] bg-[#fbfaf8] px-2.5 py-1.5 text-[12px] text-[#2b2e33] focus:border-[#e8590c] focus:outline-none"
          style={MONO}
        />
      </div>
      
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <FieldLabel>pixels (px)</FieldLabel>
          <input
            type="number"
            value={px}
            onChange={(e) => onPxChange(e.target.value)}
            className="w-full rounded-sm border border-[#c9c5bc] bg-[#fbfaf8] px-2.5 py-2 text-[14px] font-bold text-[#2b2e33] focus:border-[#e8590c] focus:outline-none"
            style={MONO}
          />
        </div>
        <span className="mt-4 text-[#8a857b]">↔</span>
        <div className="flex-1">
          <FieldLabel>rem</FieldLabel>
          <input
            type="number"
            value={rem}
            onChange={(e) => onRemChange(e.target.value)}
            className="w-full rounded-sm border border-[#c9c5bc] bg-[#fbfaf8] px-2.5 py-2 text-[14px] font-bold text-[#2b2e33] focus:border-[#e8590c] focus:outline-none"
            style={MONO}
          />
        </div>
      </div>
      
      <Lcd className="mt-2">
        <p className="text-[10.5px] font-bold text-[#2f3a28]" style={MONO}>
          1 rem = {base || "?"} px
        </p>
      </Lcd>
    </div>
  );
}

/* ————— shell — instrument enclosure with a tool tab bar ————— */

export default function DevToolsApp() {
  const [tool, setTool] = useState<ToolId>("json");

  return (
    <div
      className="flex h-full flex-col overflow-hidden bg-[#e9e7e2] text-[#2b2e33]"
      style={{
        backgroundImage: "linear-gradient(180deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 22%)",
      }}
    >
      {/* Nameplate + tab bar */}
      <div className="shrink-0 border-b border-[#d4d0c8] px-3.5 pb-2.5 pt-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[11px] font-bold tracking-[0.22em] text-[#2b2e33]" style={MONO}>
            DEV TOOLS
          </p>
          <p className="text-[8px] tracking-[0.16em] text-[#8a857b]" style={MONO}>
            DT-6 · BENCH UNIT
          </p>
        </div>
        <div className="flex gap-1">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTool(t.id)}
              className={`flex-1 rounded-sm px-1 py-1.5 text-[9px] font-bold tracking-[0.14em] transition-colors ${
                tool === t.id
                  ? "bg-[#2b2e33] text-[#f4f2ee] shadow-[inset_0_-2px_0_#e8590c]"
                  : "border border-[#d4d0c8] bg-[#f4f2ee] text-[#8a857b] hover:text-[#2b2e33]"
              }`}
              style={MONO}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active tool */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3">
        {tool === "json" && <JsonTool />}
        {tool === "color" && <ColorTool />}
        {tool === "base64" && <Base64Tool />}
        {tool === "url" && <UrlTool />}
        {tool === "pxrem" && <PxRemTool />}
      </div>
    </div>
  );
}
