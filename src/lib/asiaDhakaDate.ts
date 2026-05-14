/** Business calendar for SDE / tenant operations (Bangladesh). */
export const ASIA_DHAKA = "Asia/Dhaka";

/**
 * Today's calendar date in Asia/Dhaka as `YYYY-MM-DD` (for `<input type="date" max>` and comparisons).
 */
export function todayYmdAsiaDhaka(at: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: ASIA_DHAKA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(at);
  const y = parts.find((p) => p.type === "year")?.value;
  const m = parts.find((p) => p.type === "month")?.value;
  const d = parts.find((p) => p.type === "day")?.value;
  if (y && m && d) return `${y}-${m}-${d}`;
  return new Intl.DateTimeFormat("en-CA", { timeZone: ASIA_DHAKA }).format(at);
}

/** Calendar `YYYY-MM-DD` in Dhaka for an absolute instant (e.g. Laravel JSON datetime). */
export function calendarYmdAsiaDhakaFromDate(d: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: ASIA_DHAKA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const y = parts.find((p) => p.type === "year")?.value;
  const m = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;
  if (y && m && day) return `${y}-${m}-${day}`;
  return new Intl.DateTimeFormat("en-CA", { timeZone: ASIA_DHAKA }).format(d);
}

/**
 * Normalize API `date` to `YYYY-MM-DD` for `<input type="date">`.
 * - Strict `YYYY-MM-DD` → unchanged (already a civil date).
 * - ISO datetime (e.g. `…T18:00:00.000000Z`) → calendar day in Asia/Dhaka (avoids slicing UTC prefix).
 */
export function ymdInDhakaFromStored(value: string | null | undefined): string {
  if (value == null || value === "") return "";
  const s = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const t = Date.parse(s);
  if (Number.isNaN(t)) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
    return m ? `${m[1]}-${m[2]}-${m[3]}` : "";
  }
  return calendarYmdAsiaDhakaFromDate(new Date(t));
}

/**
 * Format stored API date for tables.
 * - Strict `YYYY-MM-DD` → M/D/Y from digits (no timezone).
 * - ISO datetime → calendar date in Asia/Dhaka (Laravel often serializes DATE as UTC midnight shifted).
 */
export function formatStoredDateForDisplay(value: string | null | undefined): string {
  if (value == null || value === "") return "—";
  const s = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return s;
    const [, y, mo, d] = m;
    return `${Number(mo)}/${Number(d)}/${Number(y)}`;
  }
  const t = Date.parse(s);
  if (!Number.isNaN(t)) {
    return new Date(t).toLocaleDateString("en-US", { timeZone: ASIA_DHAKA });
  }
  return s;
}
