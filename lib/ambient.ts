/**
 * ambient — the "living workspace" constants.
 *
 * Build version + changelog feed the status strip, and the date helpers
 * keep the daily counters (visitors, projects opened) honest across
 * midnight without a backend.
 */

export const BUILD_VERSION = "v0.9.2";

export interface ChangelogEntry {
  version: string;
  date: string;
  notes: string;
}

export const CHANGELOG: ChangelogEntry[] = [
  { version: "v0.9.2", date: "2026.08.04", notes: "dev tools · ambient audio · living workspace" },
  { version: "v0.9.1", date: "2026.08.03", notes: "radio deep-dive · soft static · tuning" },
  { version: "v0.9.0", date: "2026.08.03", notes: "app personalities · journal · garage · archives" },
  { version: "v0.8.0", date: "2026.08.02", notes: "wallpapers · accent engine · settings" },
  { version: "v0.7.0", date: "2026.08.01", notes: "first bootable desktop" },
];

/** Today's date as a stable YYYY-MM-DD key (local time). */
export function todayKey(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Format a millisecond duration as "3m 12s" / "1h 04m". */
export function formatUptime(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, "0")}s`;
  return `${s}s`;
}
