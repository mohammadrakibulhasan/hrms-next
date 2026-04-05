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
