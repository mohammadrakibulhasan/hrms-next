/** Days in month (1–12). */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function dateKeysForMonth(year: number, month: number): string[] {
  const n = getDaysInMonth(year, month);
  return Array.from({ length: n }, (_, i) => `date${i + 1}`);
}

/** Weekday short label for a calendar day in month (local). */
export function weekdayShortForDay(year: number, month: number, day: number): string {
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString(undefined, { weekday: "short" });
}

export function clampDayToMonth(day: number, year: number, month: number): number {
  const max = getDaysInMonth(year, month);
  return Math.min(Math.max(1, Math.floor(day)), max);
}

/** Calendar Y-M-D from an API date string (first 10 chars). Avoids `Date#getDate()` shifting the day across timezones. */
export function parseIsoDateParts(dateStr: string | undefined | null): { y: number; m: number; d: number } | null {
  if (dateStr == null || dateStr === "") return null;
  const m = String(dateStr).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const y = parseInt(m[1], 10);
  const mo = parseInt(m[2], 10);
  const d = parseInt(m[3], 10);
  if (!Number.isFinite(y) || !Number.isFinite(mo) || !Number.isFinite(d)) return null;
  return { y, m: mo, d };
}
