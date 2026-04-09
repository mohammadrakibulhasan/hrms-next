/**
 * Parse API date strings (YYYY-MM-DD) as local calendar dates.
 * `new Date("2026-05-01")` is UTC midnight and can show as the prior day in local time.
 */
export function parseCalendarDay(ymd: string | undefined | null): Date | null {
  if (ymd == null || ymd === "") return null;
  const part = String(ymd).split("T")[0];
  const nums = part.split("-").map((n) => parseInt(n, 10));
  if (nums.length < 3 || nums.some((n) => Number.isNaN(n))) return null;
  const [y, m, d] = nums;
  return new Date(y, m - 1, d);
}

/** Local calendar day as `YYYY-MM-DD` (no timezone; safe for FullCalendar all-day events). */
export function formatYmdLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * FullCalendar all-day events should use date strings, not `Date` objects — otherwise
 * midnight can be interpreted in UTC and the event shifts to the wrong cell.
 * FullCalendar `end` is exclusive; API dates are inclusive.
 */
export function toFullCalendarAllDayRange(holiday: {
  start_date?: string;
  end_date?: string | null;
}): { start: string; end: string } | null {
  const start = parseCalendarDay(holiday.start_date);
  if (!start) return null;
  let endInclusive = parseCalendarDay(holiday.end_date ?? undefined) ?? start;
  if (endInclusive < start) {
    endInclusive = new Date(start);
  }
  const endExclusive = new Date(
    endInclusive.getFullYear(),
    endInclusive.getMonth(),
    endInclusive.getDate() + 1,
  );
  return {
    start: formatYmdLocal(start),
    end: formatYmdLocal(endExclusive),
  };
}
