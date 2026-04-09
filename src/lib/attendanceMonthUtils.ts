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
