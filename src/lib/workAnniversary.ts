/**
 * Work anniversary copy derived from date of join (same month/day each year).
 */

/** Parse API date strings as local calendar date (avoids UTC midnight shifting the day). */
export function parseJoinDate(input: string | Date): Date {
  if (input instanceof Date) {
    return new Date(input.getFullYear(), input.getMonth(), input.getDate());
  }
  const s = String(input).trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) {
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  const d = new Date(s);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function diffCalendarDays(later: Date, earlier: Date): number {
  const a = startOfDay(later).getTime();
  const b = startOfDay(earlier).getTime();
  return Math.round((a - b) / (24 * 60 * 60 * 1000));
}

/** Anniversary calendar date in a given year (handles Feb 29 → Feb 28 in non-leap years). */
export function anniversaryInYear(join: Date, year: number): Date {
  const month = join.getMonth();
  const day = join.getDate();
  const lastDayOfMonth = new Date(year, month + 1, 0).getDate();
  const safeDay = Math.min(day, lastDayOfMonth);
  return new Date(year, month, safeDay);
}

export type WorkAnniversaryLines = {
  primary: string;
  secondary?: string;
};

/**
 * Build user-facing lines for the work anniversary card from date of join.
 */
export function getWorkAnniversaryLines(dateOfJoin: string | Date | null | undefined): WorkAnniversaryLines | null {
  if (dateOfJoin === null || dateOfJoin === undefined || dateOfJoin === "") {
    return null;
  }

  const join = parseJoinDate(typeof dateOfJoin === "string" || dateOfJoin instanceof Date ? dateOfJoin : String(dateOfJoin));
  if (Number.isNaN(join.getTime())) {
    return null;
  }

  const today = startOfDay(new Date());
  const joinDay = join;

  if (joinDay > today) {
    return { primary: "Join date is in the future" };
  }

  const y = today.getFullYear();
  const thisYearAnniv = anniversaryInYear(join, y);

  if (thisYearAnniv.getTime() === today.getTime()) {
    return { primary: "Work anniversary is today" };
  }

  if (thisYearAnniv > today) {
    const span = formatMonthsAndDaysBetween(today, thisYearAnniv);
    if (!span) {
      return { primary: "Work anniversary is today" };
    }
    return { primary: `Work anniversary in ${span}` };
  }

  // Last anniversary was this year (already passed)
  const daysAgo = diffCalendarDays(today, thisYearAnniv);
  const nextYear = y + 1;
  const nextAnniv = anniversaryInYear(join, nextYear);

  const ago =
    daysAgo === 1 ? "Work anniversary was 1 day ago" : `Work anniversary was ${daysAgo} days ago`;

  const until = formatMonthsAndDaysBetween(today, nextAnniv);
  const secondary = until ? `Next anniversary in ${until}` : undefined;

  return { primary: ago, secondary };
}

/**
 * Human-readable span from `from` to `to` (calendar-based), e.g. "10 months and 2 days".
 */
function formatMonthsAndDaysBetween(from: Date, to: Date): string {
  const start = startOfDay(from);
  const end = startOfDay(to);
  if (end <= start) return "";

  let months = 0;
  let cursor = new Date(start);

  while (true) {
    const next = new Date(cursor.getFullYear(), cursor.getMonth() + 1, cursor.getDate());
    if (next <= end) {
      months++;
      cursor = next;
    } else {
      break;
    }
  }

  const remainingDays = diffCalendarDays(end, cursor);

  const parts: string[] = [];
  if (months > 0) {
    parts.push(`${months} month${months === 1 ? "" : "s"}`);
  }
  if (remainingDays > 0) {
    parts.push(`${remainingDays} day${remainingDays === 1 ? "" : "s"}`);
  }

  if (parts.length === 0) {
    return "";
  }
  if (parts.length === 1) {
    return parts[0];
  }
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}
