import { isWeekendDow } from "@/lib/utils/calendarDate";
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

/**
 * Weekend column check in the local calendar.
 * Uses the logged-in employee's weekend days (employee -> team -> company; Fri/Sat until loaded)
 * unless an explicit `weekendDows` set is passed. `Date#getDay()`: 0 Sun … 5 Fri, 6 Sat.
 */
export function isWeekendDay(
  year: number,
  month: number,
  day: number,
  weekendDows?: Set<number>,
): boolean {
  const d = new Date(year, month - 1, day);
  return isWeekendDow(d.getDay(), weekendDows);
}

/** Status string of a team-attendance row cell for `dayNum` (keys `date<N>` or `<N>`). */
function rowDayStatus(row: Record<string, unknown> | null | undefined, dayNum: number): string {
  if (!row) return "";
  const cell = (row[`date${dayNum}`] ?? row[String(dayNum)]) as unknown;
  const status =
    typeof cell === "object" && cell !== null ? (cell as { status?: unknown }).status : cell;
  return String(status ?? "").toLowerCase();
}

/**
 * Team report header tint: weekends differ per employee/team, so a day column is
 * tinted only when it is a weekend for every listed employee (server status).
 * Falls back to the logged-in employee's weekend when there are no rows.
 */
export function isWeekendForAllRows(
  rows: ReadonlyArray<Record<string, unknown>> | null | undefined,
  year: number,
  month: number,
  dayNum: number,
): boolean {
  if (!rows || rows.length === 0) return isWeekendDay(year, month, dayNum);
  return rows.every((row) => rowDayStatus(row, dayNum) === "weekend");
}

/** Background for team attendance day columns (weekend tint vs optional date-range highlight). */
export function attendanceDayColumnBackground(opts: {
  isDark: boolean;
  isWeekend: boolean;
  inHighlightRange: boolean;
  base: string;
  variant: "header" | "body";
}): string {
  const { isDark, isWeekend, inHighlightRange, base, variant } = opts;
  const hi =
    variant === "header"
      ? { dark: "rgba(14, 165, 233, 0.18)", light: "rgba(14, 165, 233, 0.14)" }
      : { dark: "rgba(14, 165, 233, 0.1)", light: "rgba(14, 165, 233, 0.12)" };
  const hiWk =
    variant === "header"
      ? { dark: "rgba(129, 140, 248, 0.24)", light: "rgba(165, 180, 252, 0.32)" }
      : { dark: "rgba(124, 58, 237, 0.16)", light: "rgba(167, 139, 250, 0.22)" };
  const wk =
    variant === "header"
      ? { dark: "rgba(139, 92, 246, 0.14)", light: "rgba(139, 92, 246, 0.09)" }
      : { dark: "rgba(139, 92, 246, 0.11)", light: "rgba(139, 92, 246, 0.075)" };

  if (inHighlightRange && isWeekend) return isDark ? hiWk.dark : hiWk.light;
  if (inHighlightRange) return isDark ? hi.dark : hi.light;
  if (isWeekend) return isDark ? wk.dark : wk.light;
  return base;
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
