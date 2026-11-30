/**
 * Team leave dates: interpret backend ISO/datetime as an instant, then read the
 * calendar day in Asia/Dhaka (not browser local, not "date-only" UTC tricks).
 */

export const APP_TIMEZONE = "Asia/Dhaka";

/** Parse backend string/number to a Date (full instant, including time & offset). */
export function parseBackendDate(
  input: string | number | Date | undefined | null
): Date | null {
  if (input == null || input === "") return null;
  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : input;
  }
  if (typeof input === "number") {
    const d = new Date(input);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(String(input).trim());
  return Number.isNaN(d.getTime()) ? null : d;
}

/** YYYY-MM-DD in Asia/Dhaka for an instant (for comparisons). */
export function ymdInDhaka(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/** Civil `YYYY-MM-DD` in Asia/Dhaka from API field (date-only or ISO instant). */
export function ymdFromApiDateField(value: string | undefined | null): string | null {
  return ymdFromHolidayApiField(value);
}

/** Human-readable weekday + date in Asia/Dhaka (e.g. "Fri, 1 May 2026"). */
export function formatWeekdayDateInDhaka(input: string | undefined | null): string {
  const ymd = ymdFromApiDateField(input);
  if (!ymd) return "";
  const parts = ymd.split("-").map((n) => parseInt(n, 10));
  if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) return "";
  const [y, m, d] = parts;
  for (const utcH of [12, 6, 18, 0, 23]) {
    const inst = new Date(Date.UTC(y, m - 1, d, utcH, 0, 0));
    if (ymdInDhaka(inst) !== ymd) continue;
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: APP_TIMEZONE,
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(inst);
  }
  return ymd;
}

/** Human-readable date in Asia/Dhaka (e.g. "Apr 1, 2026"). */
export function formatDisplayInDhaka(input: string | undefined | null): string {
  const d = parseBackendDate(input);
  if (!d) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: APP_TIMEZONE,
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

/** Leave duration column: same calendar day in Dhaka → single label; else range. */
export function formatLeaveDurationDhaka(
  start: string | undefined | null,
  end: string | undefined | null
): string {
  const s = parseBackendDate(start);
  const e = parseBackendDate(end);
  if (!s && !e) return "";
  if (s && !e) return formatDisplayInDhaka(start);
  if (!s && e) return formatDisplayInDhaka(end);
  if (s && e) {
    if (ymdInDhaka(s) === ymdInDhaka(e)) {
      return formatDisplayInDhaka(start);
    }
    return `${formatDisplayInDhaka(start)} – ${formatDisplayInDhaka(end)}`;
  }
  return "";
}

export function todayYmdDhaka(): string {
  return ymdInDhaka(new Date());
}

/** Current wall-clock time in Asia/Dhaka as `HH:mm:ss` (24h) for `/user/punch` payloads. */
export function nowTimeHmsInDhaka(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: APP_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    hourCycle: "h23",
  }).formatToParts(new Date());
  const pad2 = (v: string) => String(v).padStart(2, "0");
  const hour = parts.find((p) => p.type === "hour")?.value ?? "00";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  const second = parts.find((p) => p.type === "second")?.value ?? "00";
  return `${pad2(hour)}:${pad2(minute)}:${pad2(second)}`;
}

/**
 * Holiday API value → `YYYY-MM-DD` in Asia/Dhaka.
 * - Pure `YYYY-MM-DD` is treated as that civil date (government / company calendar day).
 * - ISO datetimes are converted via the instant → Dhaka local date (avoids UTC date-line bugs).
 */
export function ymdFromHolidayApiField(value: string | undefined | null): string | null {
  if (value == null || value === "") return null;
  const s = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    return s;
  }
  const inst = parseBackendDate(s);
  return inst ? ymdInDhaka(inst) : null;
}

/** Inclusive holiday window in Dhaka calendar (`YYYY-MM-DD` lexicographic compare). */
export function holidayInclusiveRangeYmdDhaka(h: {
  start_date?: string;
  end_date?: string | null;
}): { start: string; end: string } | null {
  const a = ymdFromHolidayApiField(h.start_date);
  if (!a) return null;
  const b = ymdFromHolidayApiField(h.end_date ?? h.start_date) ?? a;
  const lo = a <= b ? a : b;
  const hi = a <= b ? b : a;
  return { start: lo, end: hi };
}

/** Public holiday title if `ymdDhaka` falls on that holiday (inclusive range), else null. */
export function findPublicHolidayTitleForYmdDhaka(
  holidays: { start_date: string; end_date?: string | null; title?: string; holidayName?: string }[],
  ymdDhaka: string,
): string | null {
  for (const h of holidays) {
    const range = holidayInclusiveRangeYmdDhaka(h);
    if (!range) continue;
    if (ymdDhaka >= range.start && ymdDhaka <= range.end) {
      return (h.title || h.holidayName || "Holiday").trim() || "Holiday";
    }
  }
  return null;
}

/** Sunday = 0 … Saturday = 6 for the Asia/Dhaka civil day `ymd` (`YYYY-MM-DD`). */
export function dayOfWeekSun0Dhaka(ymd: string): number {
  const parts = ymd.split("-").map((n) => parseInt(n, 10));
  if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) return 0;
  const [y, m, d] = parts;
  for (const utcH of [12, 6, 18, 0, 23]) {
    const inst = new Date(Date.UTC(y, m - 1, d, utcH, 0, 0));
    if (ymdInDhaka(inst) !== ymd) continue;
    const wd = new Intl.DateTimeFormat("en-US", {
      timeZone: APP_TIMEZONE,
      weekday: "long",
    }).format(inst);
    const map: Record<string, number> = {
      Sunday: 0,
      Monday: 1,
      Tuesday: 2,
      Wednesday: 3,
      Thursday: 4,
      Friday: 5,
      Saturday: 6,
    };
    return map[wd] ?? 0;
  }
  return 0;
}

/**
 * Weekend day-of-week set (Sunday = 0 … Saturday = 6) for the logged-in employee.
 * Defaults to Friday & Saturday until `/user/attendance/my-weekend-days` loads
 * (resolved server-side: employee -> department/team -> company default).
 */
let activeWeekendDows: Set<number> = new Set([5, 6]);

export function setActiveWeekendDows(dows: Iterable<number>): void {
  activeWeekendDows = new Set(dows);
}

export function getActiveWeekendDows(): Set<number> {
  return activeWeekendDows;
}

/** True when JS day-of-week `dow` is a weekend for the logged-in employee (or the given set). */
export function isWeekendDow(dow: number, weekendDows?: Set<number>): boolean {
  return (weekendDows ?? activeWeekendDows).has(dow);
}

/**
 * Weekend in Asia/Dhaka for the given civil day.
 * Uses the logged-in employee's weekend days unless `weekendDows` is given.
 */
export function isCompanyWeekendYmdDhaka(ymd: string, weekendDows?: Set<number>): boolean {
  return isWeekendDow(dayOfWeekSun0Dhaka(ymd), weekendDows);
}

/** Whether `ymd` (YYYY-MM-DD) falls between start/end inclusive in Dhaka calendar. */
export function isYmdInLeaveRangeDhaka(
  startInput: string | undefined | null,
  endInput: string | undefined | null,
  ymd: string
): boolean {
  const s = parseBackendDate(startInput);
  const e = parseBackendDate(endInput);
  if (!s || !e) return false;
  const a = ymdInDhaka(s);
  const b = ymdInDhaka(e);
  return ymd >= a && ymd <= b;
}

/**
 * DatePicker value: calendar (y,m,d) as seen in Dhaka, stored as local Date(y,m-1,d)
 * so the picked day matches the Dhaka calendar of the backend instant.
 */
export function datePickerDateFromBackend(
  value: string | undefined | null
): Date | null {
  const d = parseBackendDate(value);
  if (!d) return null;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(d);
  const y = Number(parts.find((p) => p.type === "year")?.value);
  const m = Number(parts.find((p) => p.type === "month")?.value);
  const day = Number(parts.find((p) => p.type === "day")?.value);
  if (!y || !m || !day) return null;
  return new Date(y, m - 1, day);
}
