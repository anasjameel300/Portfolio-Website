"use client";

import { useState, useEffect, useCallback, type ReactNode } from "react";

/**
 * DevToolsApp — a bench unit of genuinely useful utilities.
 *
 * Per the workspace PRD: Developer Tools are small utilities — a dev
 * calculator, color picker, JSON formatter, regex tester, and timestamp
 * converter. "Useful. Not gimmicks." So every tool here actually works:
 * a real expression parser (no eval), live base conversion, hex/rgb/hsl,
 * JSON validate/format/minify, regex match highlighting with groups, and
 * two-way timestamp conversion. Styled as a light instrument enclosure
 * with LCD readouts — the only light utility panel on the desktop.
 */

type ToolId = "calc" | "color" | "json" | "regex" | "time";

const TOOLS: { id: ToolId; label: string }[] = [
  { id: "calc", label: "CALC" },
  { id: "color", label: "COLOR" },
  { id: "json", label: "JSON" },
  { id: "regex", label: "REGEX" },
  { id: "time", label: "TIME" },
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

/* ————— 1 · Dev Calculator — safe expression parser + base readouts ————— */

function evalExpr(src: string): number {
  const s = src.replace(/\s+/g, "");
  if (!s) throw new Error("empty");
  let i = 0;
  const peek = () => s[i];

  function parseOr(): number {
    let v = parseXor();
    while (peek() === "|") { i++; v = v | parseXor(); }
    return v;
  }
  function parseXor(): number {
    let v = parseAnd();
    while (peek() === "^") { i++; v = v ^ parseAnd(); }
    return v;
  }
  function parseAnd(): number {
    let v = parseShift();
    while (peek() === "&") { i++; v = v & parseShift(); }
    return v;
  }
  function parseShift(): number {
    let v = parseAdd();
    for (;;) {
      if (s.startsWith("<<", i)) { i += 2; v = v << parseAdd(); }
      else if (s.startsWith(">>", i)) { i += 2; v = v >> parseAdd(); }
      else return v;
    }
  }
  function parseAdd(): number {
    let v = parseMul();
    while (peek() === "+" || peek() === "-") {
      const op = s[i++];
      const r = parseMul();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }
  function parseMul(): number {
    let v = parseUnary();
    while (peek() === "*" || peek() === "/" || peek() === "%") {
      const op = s[i++];
      const r = parseUnary();
      if (op === "*") v = v * r;
      else if (op === "/") v = v / r;
      else v = v % r;
    }
    return v;
  }
  function parseUnary(): number {
    if (peek() === "-") { i++; return -parseUnary(); }
    if (peek() === "+") { i++; return parseUnary(); }
    if (peek() === "~") { i++; return ~parseUnary(); }
    return parsePrimary();
  }
  function parsePrimary(): number {
    if (peek() === "(") {
      i++;
      const v = parseOr();
      if (peek() !== ")") throw new Error("expected )");
      i++;
      return v;
    }
    const m = /^0[xX][0-9a-fA-F]+|^0[bB][01]+|^0[oO][0-7]+|^\d+(\.\d+)?/.exec(s.slice(i));
    if (!m) throw new Error("bad token");
    const tok = m[0];
    i += tok.length;
    if (/^0[xX]/.test(tok)) return parseInt(tok, 16);
    if (/^0[bB]/.test(tok)) return parseInt(tok.slice(2), 2);
    if (/^0[oO]/.test(tok)) return parseInt(tok.slice(2), 8);
    return parseFloat(tok);
  }

  const v = parseOr();
  if (i < s.length) throw new Error(`unexpected "${s[i]}"`);
  return v;
}

function CalcTool() {
  const [expr, setExpr] = useState("0xFF & 0b1010 | 4 << 2");
  const [result, setResult] = useState<{ ok: true; value: number } | { ok: false; error: string } | null>(null);

  useEffect(() => {
    try {
      setResult({ ok: true, value: evalExpr(expr) });
    } catch (e) {
      setResult({ ok: false, error: e instanceof Error ? e.message : "error" });
    }
  }, [expr]);

  const v = result?.ok ? result.value : null;
  const isInt = v !== null && Number.isInteger(v);
  const rows: { label: string; value: string }[] = [
    { label: "DEC", value: v === null ? "—" : String(v) },
    { label: "HEX", value: isInt ? "0x" + (v! >>> 0).toString(16).toUpperCase() : "—" },
    { label: "OCT", value: isInt ? "0o" + (v! >>> 0).toString(8) : "—" },
    { label: "BIN", value: isInt ? "0b" + (v! >>> 0).toString(2) : "—" },
  ];

  return (
    <div className="space-y-3">
      <div>
        <FieldLabel>expression · supports + − * / % &amp; | ^ ~ &lt;&lt; &gt;&gt; ( ) · 0x 0b 0o</FieldLabel>
        <input
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          spellCheck={false}
          autoComplete="off"
          className="w-full rounded-sm border border-[#c9c5bc] bg-[#fbfaf8] px-2.5 py-2 text-[12px] text-[#2b2e33] focus:border-[#e8590c] focus:outline-none"
          style={MONO}
        />
      </div>

      {result && !result.ok && (
        <p className="text-[10px] text-[#c0392b]" style={MONO}>
          ✗ {result.error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-2">
            <Lcd className="flex-1">
              <span className="mr-2 text-[8px] font-bold text-[#7a8468]" style={MONO}>{r.label}</span>
              <span className="break-all text-[12px] font-bold text-[#2f3a28]" style={MONO}>{r.value}</span>
            </Lcd>
            {r.value !== "—" && <CopyButton value={r.value} />}
          </div>
        ))}
      </div>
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
        {/* Native swatch picker */}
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

/* ————— 3 · JSON Formatter — validate / format / minify ————— */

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

  // Live validity check.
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

/* ————— 4 · Regex Tester — live matches + groups ————— */

interface RegexMatch {
  start: number;
  end: number;
  text: string;
  groups: string[];
}

function collectMatches(pattern: string, flags: string, text: string): RegexMatch[] {
  const f = flags.includes("g") ? flags : flags + "g";
  const re = new RegExp(pattern, f);
  const out: RegexMatch[] = [];
  let m: RegExpExecArray | null;
  let guard = 0;
  while ((m = re.exec(text)) && guard < 500) {
    guard++;
    if (m[0] === "") { re.lastIndex++; continue; }
    out.push({ start: m.index, end: m.index + m[0].length, text: m[0], groups: m.slice(1) });
  }
  return out;
}

function RegexTool() {
  const [pattern, setPattern] = useState("\\b\\w+@\\w+\\.(com|dev)\\b");
  const [flags, setFlags] = useState("gi");
  const [text, setText] = useState("Reach me at anas@example.dev or hello@site.com — uppercase ANAS@EXAMPLE.DEV too.");
  const [error, setError] = useState<string | null>(null);
  const [matches, setMatches] = useState<RegexMatch[]>([]);

  useEffect(() => {
    if (!pattern) { setMatches([]); setError(null); return; }
    try {
      setMatches(collectMatches(pattern, flags, text));
      setError(null);
    } catch (e) {
      setMatches([]);
      setError(e instanceof Error ? e.message : "invalid pattern");
    }
  }, [pattern, flags, text]);

  // Build highlighted segments from matches.
  const segments: { text: string; hit: boolean }[] = [];
  let cursor = 0;
  for (const m of matches) {
    if (m.start > cursor) segments.push({ text: text.slice(cursor, m.start), hit: false });
    segments.push({ text: text.slice(m.start, m.end), hit: true });
    cursor = m.end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), hit: false });

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-center gap-1.5">
        <span className="text-[12px] text-[#8a857b]" style={MONO}>/</span>
        <input
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
          spellCheck={false}
          autoComplete="off"
          placeholder="pattern"
          className="min-w-0 flex-1 rounded-sm border border-[#c9c5bc] bg-[#fbfaf8] px-2 py-1.5 text-[11.5px] text-[#2b2e33] focus:border-[#e8590c] focus:outline-none"
          style={MONO}
        />
        <span className="text-[12px] text-[#8a857b]" style={MONO}>/</span>
        <input
          value={flags}
          onChange={(e) => setFlags(e.target.value)}
          spellCheck={false}
          autoComplete="off"
          placeholder="gi"
          className="w-11 rounded-sm border border-[#c9c5bc] bg-[#fbfaf8] px-1.5 py-1.5 text-[11.5px] text-[#2b2e33] focus:border-[#e8590c] focus:outline-none"
          style={MONO}
        />
      </div>

      {error && <p className="text-[9.5px] text-[#c0392b]" style={MONO}>✗ {error}</p>}

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        placeholder="test string…"
        className="h-20 w-full resize-none rounded-sm border border-[#c9c5bc] bg-[#fbfaf8] p-2 text-[10.5px] leading-relaxed text-[#2b2e33] focus:border-[#e8590c] focus:outline-none"
        style={MONO}
      />

      <Lcd>
        <p className="mb-1 text-[8px] font-bold text-[#7a8468]" style={MONO}>
          {matches.length} MATCH{matches.length === 1 ? "" : "ES"}
        </p>
        <p className="break-all text-[10.5px] leading-relaxed text-[#2f3a28]" style={MONO}>
          {segments.map((seg, i) =>
            seg.hit ? (
              <mark key={i} className="rounded-[2px] bg-[#e8590c]/30 px-px font-bold text-[#1f2a18]">
                {seg.text}
              </mark>
            ) : (
              <span key={i}>{seg.text}</span>
            ),
          )}
        </p>
      </Lcd>

      {matches.some((m) => m.groups.length > 0) && (
        <div className="overflow-auto">
          <FieldLabel>capture groups</FieldLabel>
          <div className="space-y-0.5">
            {matches.slice(0, 8).map((m, i) => (
              <p key={i} className="text-[9.5px] text-[#6b675e]" style={MONO}>
                <span className="font-bold text-[#e8590c]">#{i + 1}</span>{" "}
                {m.groups.map((g, gi) => (
                  <span key={gi} className="mr-2">
                    <span className="text-[#8a857b]">${gi + 1}:</span> {g ?? "∅"}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ————— 5 · Timestamp Converter — unix ↔ date, live clock ————— */

function TimeTool() {
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  const [unix, setUnix] = useState("");
  const [dateStr, setDateStr] = useState("");

  useEffect(() => {
    const iv = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(iv);
  }, []);

  // unix → date (auto-detect seconds vs milliseconds).
  const unixParsed = (() => {
    const n = Number(unix.trim());
    if (!unix.trim() || !Number.isFinite(n)) return null;
    const ms = Math.abs(n) > 1e12 ? n : n * 1000;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return null;
    return { d, unit: Math.abs(n) > 1e12 ? "ms" : "s" };
  })();

  // date → unix.
  const dateParsed = (() => {
    if (!dateStr) return null;
    const t = new Date(dateStr).getTime();
    if (Number.isNaN(t)) return null;
    return { sec: Math.floor(t / 1000), ms: t };
  })();

  return (
    <div className="space-y-3">
      {/* Live clock */}
      <div className="flex items-center justify-between gap-2">
        <Lcd className="flex-1">
          <span className="mr-2 text-[8px] font-bold text-[#7a8468]" style={MONO}>NOW</span>
          <span className="text-[14px] font-bold tabular-nums text-[#2f3a28]" style={MONO}>{now}</span>
          <span className="ml-1.5 text-[8px] text-[#7a8468]" style={MONO}>unix sec</span>
        </Lcd>
        <CopyButton value={String(now)} />
      </div>

      {/* unix → date */}
      <div>
        <FieldLabel>unix → date · auto-detects s / ms</FieldLabel>
        <input
          value={unix}
          onChange={(e) => setUnix(e.target.value)}
          placeholder="e.g. 1767225600"
          spellCheck={false}
          autoComplete="off"
          className="w-full rounded-sm border border-[#c9c5bc] bg-[#fbfaf8] px-2.5 py-1.5 text-[11.5px] tabular-nums text-[#2b2e33] focus:border-[#e8590c] focus:outline-none"
          style={MONO}
        />
        {unixParsed && (
          <Lcd className="mt-1.5">
            <p className="text-[10.5px] text-[#2f3a28]" style={MONO}>
              <span className="mr-2 text-[8px] font-bold text-[#7a8468]">UTC</span>
              {unixParsed.d.toISOString()}
            </p>
            <p className="mt-0.5 text-[10.5px] text-[#2f3a28]" style={MONO}>
              <span className="mr-2 text-[8px] font-bold text-[#7a8468]">LOCAL</span>
              {unixParsed.d.toLocaleString()}
            </p>
          </Lcd>
        )}
      </div>

      {/* date → unix */}
      <div>
        <FieldLabel>date → unix</FieldLabel>
        <input
          type="datetime-local"
          value={dateStr}
          onChange={(e) => setDateStr(e.target.value)}
          className="w-full rounded-sm border border-[#c9c5bc] bg-[#fbfaf8] px-2.5 py-1.5 text-[11.5px] text-[#2b2e33] focus:border-[#e8590c] focus:outline-none"
          style={MONO}
        />
        {dateParsed && (
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <Lcd className="flex-1">
              <span className="mr-2 text-[8px] font-bold text-[#7a8468]" style={MONO}>SEC</span>
              <span className="text-[11.5px] font-bold tabular-nums text-[#2f3a28]" style={MONO}>{dateParsed.sec}</span>
              <span className="ml-3 mr-2 text-[8px] font-bold text-[#7a8468]" style={MONO}>MS</span>
              <span className="text-[11.5px] font-bold tabular-nums text-[#2f3a28]" style={MONO}>{dateParsed.ms}</span>
            </Lcd>
            <CopyButton value={String(dateParsed.sec)} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ————— shell — instrument enclosure with a tool tab bar ————— */

export default function DevToolsApp() {
  const [tool, setTool] = useState<ToolId>("calc");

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
            DT-5 · BENCH UNIT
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
        {tool === "calc" && <CalcTool />}
        {tool === "color" && <ColorTool />}
        {tool === "json" && <JsonTool />}
        {tool === "regex" && <RegexTool />}
        {tool === "time" && <TimeTool />}
      </div>
    </div>
  );
}
