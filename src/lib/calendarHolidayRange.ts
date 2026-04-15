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

/** Each calendar day from `startYmd` (inclusive) to `endExclusiveYmd` (exclusive), as `YYYY-MM-DD`. */
export function eachYmdInHalfOpenRange(
  startYmd: string,
  endExclusiveYmd: string,
): string[] {
  const start = parseCalendarDay(startYmd);
  const endEx = parseCalendarDay(endExclusiveYmd);
  if (!start || !endEx) return [];
  const out: string[] = [];
  const cur = new Date(start.getTime());
  while (cur < endEx) {
    out.push(formatYmdLocal(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}

/** All dates covered by company holidays (for deduping generic "Holiday" attendance chips). */
export function holidayNamedDatesSet(holidays: unknown[]): Set<string> {
  const set = new Set<string>();
  if (!Array.isArray(holidays)) return set;
  for (const h of holidays) {
    const range = toFullCalendarAllDayRange(
      h as { start_date?: string; end_date?: string | null },
    );
    if (!range) continue;
    for (const ymd of eachYmdInHalfOpenRange(range.start, range.end)) {
      set.add(ymd);
    }
  }
  return set;
}
