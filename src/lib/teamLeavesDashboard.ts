import { parseBackendDate, todayYmdDhaka, ymdInDhaka } from "@/lib/utils/calendarDate";

/** Group leave category names into dashboard buckets (English labels from tenant DB). */
export type LeaveCategoryBucket = "annual" | "sick" | "other";

export function bucketLeaveCategoryName(name: string | undefined | null): LeaveCategoryBucket {
  const n = String(name ?? "").toLowerCase();
  if (/(^|[^a-z])(annual|year\s*long|earned)([^a-z]|$)/i.test(n) || n.includes("annual")) {
    return "annual";
  }
  if (/(sick|medical|maternity|paternity)/i.test(n)) {
    return "sick";
  }
  return "other";
}

/** Matches backend `Leave::scopeWorkFromHome` — category name trimmed, case-insensitive. */
export function isWorkFromHomeCategoryName(name: string | undefined | null): boolean {
  return String(name ?? "")
    .trim()
    .toLowerCase() === "work from home";
}

export function isWorkFromHomeRow(row: any): boolean {
  const n = row?.leave_category?.name ?? row?.leaveType ?? "";
  return isWorkFromHomeCategoryName(n);
}

export function leaveStartYmdDhaka(row: { start_date?: unknown }): string | null {
  const d = parseBackendDate(row.start_date as string | number | Date | null | undefined);
  return d ? ymdInDhaka(d) : null;
}

export function parseYmd(d: unknown): Date | null {
  if (d == null) return null;
  const t = new Date(d as string);
  return Number.isNaN(t.getTime()) ? null : t;
}

export function leaveStartsInCalendarMonth(row: { start_date?: unknown }, year: number, month1to12: number): boolean {
  const t = parseYmd(row.start_date);
  if (!t) return false;
  return t.getFullYear() === year && t.getMonth() + 1 === month1to12;
}

export function statusOf(row: { status?: unknown }): string {
  return String(row?.status ?? "").toLowerCase();
}

export function rowLeaveCategoryId(row: any): number | null {
  const raw = row?.leave_category_id ?? row?.leave_category?.id;
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export function minYmd(a: string, b: string): string {
  return a <= b ? a : b;
}

export function addDaysToYmd(ymd: string, deltaDays: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

/** Every calendar YYYY-MM-DD from start through end inclusive (local date arithmetic). */
export function eachYmdInclusive(startYmd: string, endYmd: string): string[] {
  if (!startYmd || !endYmd || startYmd > endYmd) return [];
  const [y1, m1, d1] = startYmd.split("-").map(Number);
  const [y2, m2, d2] = endYmd.split("-").map(Number);
  const out: string[] = [];
  const cur = new Date(y1, m1 - 1, d1);
  const end = new Date(y2, m2 - 1, d2);
  while (cur <= end) {
    out.push(
      `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, "0")}-${String(cur.getDate()).padStart(2, "0")}`,
    );
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}

/** Default dashboard range: full current calendar month in Asia/Dhaka. */
export function defaultDashboardMonthRangeYmd(): { start: string; end: string } {
  const t = todayYmdDhaka();
  const [y, m] = t.split("-").map(Number);
  const start = `${y}-${String(m).padStart(2, "0")}-01`;
  const last = new Date(y, m, 0).getDate();
  const end = `${y}-${String(m).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
  return { start, end };
}

/** Default dashboard range: full current calendar year (Jan 1 – Dec 31) in Asia/Dhaka. */
export function defaultDashboardYearRangeYmd(): { start: string; end: string } {
  const t = todayYmdDhaka();
  const y = Number(t.slice(0, 4));
  return { start: `${y}-01-01`, end: `${y}-12-31` };
}

/** YMD range for a calendar year, optionally narrowed to one month (1–12). */
export function dashboardRangeForYearMonth(
  year: number,
  month1to12: number | null | undefined,
): { start: string; end: string } {
  if (month1to12 == null || month1to12 < 1 || month1to12 > 12) {
    return { start: `${year}-01-01`, end: `${year}-12-31` };
  }
  const start = `${year}-${String(month1to12).padStart(2, "0")}-01`;
  const last = new Date(year, month1to12, 0).getDate();
  const end = `${year}-${String(month1to12).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
  return { start, end };
}

/**
 * Month selected in year-preset dashboards: `""` = full year, `"1"`–`"12"` = that month only.
 */
export function monthValueFromYearDashboardRange(startYmd: string, endYmd: string): string {
  const [ys, ms, ds] = startYmd.split("-").map(Number);
  const [ye, me, de] = endYmd.split("-").map(Number);
  if (!Number.isFinite(ys) || !Number.isFinite(ye) || ys !== ye) return "";
  if (ms === 1 && ds === 1 && me === 12 && de === 31) return "";
  const lastDay = new Date(ys, ms, 0).getDate();
  if (ds === 1 && me === ms && de === lastDay) return String(ms);
  return "";
}

const YMD_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * `/admin-leaves` URL with optional `from`/`to` (YYYY-MM-DD) and extra query pairs (e.g. status=pending).
 * Used from Team attendance summary cards so Leave Admin opens on the same highlighted range.
 */
export function buildAdminLeavesHref(
  range: { start: string; end: string } | null | undefined,
  extraParams?: Record<string, string>,
): string {
  const p = new URLSearchParams();
  if (range?.start && range?.end && YMD_RE.test(range.start) && YMD_RE.test(range.end)) {
    const lo = range.start <= range.end ? range.start : range.end;
    const hi = range.start <= range.end ? range.end : range.start;
    p.set("from", lo);
    p.set("to", hi);
  }
  if (extraParams) {
    for (const [k, v] of Object.entries(extraParams)) {
      if (v != null && v !== "") p.set(k, v);
    }
  }
  const qs = p.toString();
  return qs ? `/admin-leaves?${qs}` : "/admin-leaves";
}

/**
 * `/admin-attendance` with optional `from`/`to` (YYYY-MM-DD, same calendar month) and `tab=summary|detail`.
 */
export function buildTeamAttendanceHref(
  range: { start: string; end: string } | null | undefined,
  extra?: { tab?: "summary" | "detail" },
): string {
  const p = new URLSearchParams();
  if (range?.start && range?.end && YMD_RE.test(range.start) && YMD_RE.test(range.end)) {
    const lo = range.start <= range.end ? range.start : range.end;
    const hi = range.start <= range.end ? range.end : range.start;
    p.set("from", lo);
    p.set("to", hi);
  }
  if (extra?.tab) {
    p.set("tab", extra.tab);
  }
  const qs = p.toString();
  return qs ? `/admin-attendance?${qs}` : "/admin-attendance";
}

/** Short label for KPI footers, e.g. "1 Apr – 30 Apr 2026" or full calendar year. */
export function formatDashboardPeriodLabel(startYmd: string, endYmd: string): string {
  const [ys, ms, ds] = startYmd.split("-").map(Number);
  const [ye, me, de] = endYmd.split("-").map(Number);
  if (
    Number.isFinite(ys) &&
    Number.isFinite(ms) &&
    Number.isFinite(ds) &&
    Number.isFinite(ye) &&
    Number.isFinite(me) &&
    Number.isFinite(de) &&
    ys === ye &&
    ms === 1 &&
    ds === 1 &&
    me === 12 &&
    de === 31
  ) {
    return `Jan 1 – Dec 31, ${ys}`;
  }
  const parse = (ymd: string) => {
    const [y, mo, d] = ymd.split("-").map(Number);
    return new Date(y, mo - 1, d);
  };
  const a = parse(startYmd);
  const b = parse(endYmd);
  const sameYear = a.getFullYear() === b.getFullYear();
  const o1: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
  const o2: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
  if (sameYear) {
    return `${a.toLocaleDateString(undefined, o1)} – ${b.toLocaleDateString(undefined, o2)}`;
  }
  return `${a.toLocaleDateString(undefined, o2)} – ${b.toLocaleDateString(undefined, o2)}`;
}

/** Rows whose leave **start** (Dhaka YMD) falls in [startYmd, endYmd], optionally excluding Work From Home. */
export function filterRowsByDashboardRange(
  rows: any[],
  startYmd: string,
  endYmd: string,
  options: { excludeWorkFromHome: boolean },
): any[] {
  return (rows || []).filter((row) => {
    if (options.excludeWorkFromHome && isWorkFromHomeRow(row)) return false;
    const ymd = leaveStartYmdDhaka(row);
    if (!ymd) return false;
    return ymd >= startYmd && ymd <= endYmd;
  });
}

/** Leave end (Dhaka YMD); falls back to the start date for single-day rows. */
export function leaveEndYmdDhaka(row: { start_date?: unknown; end_date?: unknown }): string | null {
  const d = parseBackendDate(row.end_date as string | number | Date | null | undefined);
  return d ? ymdInDhaka(d) : leaveStartYmdDhaka(row);
}

/** Calendar days of the leave that fall inside [startYmd, endYmd] (0 when no overlap). */
function overlapCalendarDays(row: any, startYmd: string, endYmd: string): { overlap: number; span: number } {
  const s = leaveStartYmdDhaka(row);
  const e = leaveEndYmdDhaka(row);
  if (!s || !e) return { overlap: 0, span: 0 };
  const lo = s <= e ? s : e;
  const hi = s <= e ? e : s;
  const span = eachYmdInclusive(lo, hi).length;
  const from = lo > startYmd ? lo : startYmd;
  const to = hi < endYmd ? hi : endYmd;
  return { overlap: from <= to ? eachYmdInclusive(from, to).length : 0, span };
}

/**
 * Rows whose leave period **overlaps** [startYmd, endYmd] (a leave from the 8th to the 12th
 * counts for a "today = 10th" range), optionally excluding Work From Home.
 */
export function filterRowsOverlappingDashboardRange(
  rows: any[],
  startYmd: string,
  endYmd: string,
  options: { excludeWorkFromHome: boolean },
): any[] {
  if (!startYmd || !endYmd) return [];
  return (rows || []).filter((row) => {
    if (options.excludeWorkFromHome && isWorkFromHomeRow(row)) return false;
    return overlapCalendarDays(row, startYmd, endYmd).overlap > 0;
  });
}

/**
 * Approved leave days for one category that fall inside the range. Leaves crossing the range
 * edges are prorated by calendar days (`total_days × overlap / span`), so half-days and
 * weekend-excluded totals stay consistent with what the backend stored.
 */
export function sumApprovedDaysForCategoryInRange(
  rows: any[],
  categoryId: number,
  startYmd: string,
  endYmd: string,
): number {
  let sum = 0;
  for (const row of rows) {
    if (statusOf(row) !== "approved") continue;
    if (rowLeaveCategoryId(row) !== categoryId) continue;
    const total = Number(row.total_days ?? row.days ?? 0) || 0;
    if (!total) continue;
    const { overlap, span } = overlapCalendarDays(row, startYmd, endYmd);
    if (!overlap || !span) continue;
    sum += overlap >= span ? total : (total * overlap) / span;
  }
  return Math.round(sum * 10) / 10;
}

/** Pending requests whose leave period overlaps the range; optionally exclude Work From Home. */
export function pendingLeavesOverlappingRange(
  rows: any[],
  startYmd: string,
  endYmd: string,
  excludeWorkFromHome: boolean,
): any[] {
  return filterRowsOverlappingDashboardRange(
    (rows || []).filter((r) => statusOf(r) === "pending"),
    startYmd,
    endYmd,
    { excludeWorkFromHome },
  );
}

/** Sum `total_days` for approved leaves in `rows` (already range-/WFH-filtered) for one category id. */
export function sumApprovedDaysForCategoryInFilteredRows(rows: any[], categoryId: number): number {
  let sum = 0;
  for (const row of rows) {
    if (statusOf(row) !== "approved") continue;
    const cid = rowLeaveCategoryId(row);
    if (cid == null || cid !== categoryId) continue;
    sum += Number(row.total_days ?? row.days ?? 0) || 0;
  }
  return Math.round(sum * 10) / 10;
}

/** Sum `total_days` for approved leaves whose start falls in the month, by bucket. */
export function sumApprovedDaysThisMonthByBucket(
  rows: any[],
  year: number,
  month1to12: number,
): Record<LeaveCategoryBucket, number> {
  const out: Record<LeaveCategoryBucket, number> = { annual: 0, sick: 0, other: 0 };
  for (const row of rows) {
    if (statusOf(row) !== "approved") continue;
    if (!leaveStartsInCalendarMonth(row, year, month1to12)) continue;
    const name = row.leave_category?.name ?? row.leaveType ?? "";
    const b = bucketLeaveCategoryName(name);
    const days = Number(row.total_days ?? row.days ?? 0) || 0;
    out[b] += days;
  }
  return out;
}

/** Approved leave days this calendar month for a specific leave category id. */
export function sumApprovedDaysThisMonthByCategoryId(
  rows: any[],
  categoryId: number,
  year: number,
  month1to12: number,
): number {
  let sum = 0;
  for (const row of rows) {
    if (statusOf(row) !== "approved") continue;
    if (!leaveStartsInCalendarMonth(row, year, month1to12)) continue;
    const cid = rowLeaveCategoryId(row);
    if (cid == null || cid !== categoryId) continue;
    sum += Number(row.total_days ?? row.days ?? 0) || 0;
  }
  return Math.round(sum * 10) / 10;
}

/** Count pending requests whose start date falls in the calendar month. */
export function countPendingThisMonth(rows: any[], year: number, month1to12: number): number {
  return rows.filter((r) => statusOf(r) === "pending" && leaveStartsInCalendarMonth(r, year, month1to12)).length;
}

export type TrendView = "week" | "month";

export type LeaveCategoryRef = { id: number; name: string };

/** Colors for stacked trend (cycles if there are more categories than entries). */
export const LEAVE_TREND_COLOR_PALETTE = [
  "#1d4ed8",
  "#0d9488",
  "#38bdf8",
  "#a855f7",
  "#f59e0b",
  "#ec4899",
  "#22c55e",
  "#f97316",
  "#6366f1",
  "#14b8a6",
];

function formatTrendDayLabel(ymd: string): string {
  const [yy, mm, dd] = ymd.split("-").map(Number);
  const d = new Date(yy, mm - 1, dd);
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

/** Single-day or multi-day bucket label for the x-axis. */
function formatTrendBucketLabel(startYmd: string, endYmd: string): string {
  if (startYmd === endYmd) {
    return formatTrendDayLabel(startYmd);
  }
  const [y1, m1, d1] = startYmd.split("-").map(Number);
  const [y2, m2, d2] = endYmd.split("-").map(Number);
  const a = new Date(y1, m1 - 1, d1);
  const b = new Date(y2, m2 - 1, d2);
  const oShort: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  const oYear: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" };
  const sameYear = a.getFullYear() === b.getFullYear();
  return `${a.toLocaleDateString(undefined, sameYear ? oShort : oYear)}–${b.toLocaleDateString(undefined, oYear)}`;
}

/**
 * Stacked bars for approved leave volume by **start date** (`total_days` per row).
 * - If the selected range has at most 7 (weekly) or 14 (14-day mode) calendar days: **one bar per day**.
 * - If the range is longer: it is split into **7 or 14 contiguous buckets covering the full range** (not only the last week),
 *   so totals across bars match KPIs for the same period (each approved leave is counted once in the bucket where its start falls).
 * `rows` should be **approved** only; categories should exclude WFH if you hide that type from the chart.
 */
export function buildLeaveStartTrend(
  rows: any[],
  view: TrendView,
  categories: LeaveCategoryRef[],
  rangeStartYmd: string,
  rangeEndYmd: string,
): {
  labels: string[];
  series: { name: string; data: number[] }[];
} {
  if (!rangeStartYmd || !rangeEndYmd || rangeStartYmd > rangeEndYmd || !categories.length) {
    return { labels: [], series: categories.map((c) => ({ name: c.name, data: [] })) };
  }

  const allDays = eachYmdInclusive(rangeStartYmd, rangeEndYmd);
  const n = allDays.length;
  if (n === 0) {
    return { labels: [], series: categories.map((c) => ({ name: c.name, data: [] })) };
  }

  const maxBars = view === "week" ? 7 : 14;
  const useDailyBars = n <= maxBars;
  const bucketCount = useDailyBars ? n : maxBars;

  const labels: string[] = [];
  const seriesData: number[][] = categories.map(() => []);

  for (let b = 0; b < bucketCount; b++) {
    let yStart: string;
    let yEnd: string;
    if (useDailyBars) {
      yStart = allDays[b];
      yEnd = allDays[b];
      labels.push(formatTrendDayLabel(yStart));
    } else {
      const i0 = Math.floor((b * n) / bucketCount);
      const i1 = Math.floor(((b + 1) * n) / bucketCount) - 1;
      yStart = allDays[i0];
      yEnd = allDays[i1];
      labels.push(formatTrendBucketLabel(yStart, yEnd));
    }

    const dayTotals = categories.map(() => 0);
    for (const row of rows) {
      if (statusOf(row) !== "approved") continue;
      const ymd = leaveStartYmdDhaka(row);
      if (!ymd || ymd < yStart || ymd > yEnd) continue;
      const cid = rowLeaveCategoryId(row);
      if (cid == null) continue;
      const idx = categories.findIndex((c) => c.id === cid);
      if (idx < 0) continue;
      const days = Number(row.total_days ?? row.days ?? 0) || 0;
      dayTotals[idx] += days;
    }
    for (let c = 0; c < categories.length; c++) {
      seriesData[c].push(Math.round(dayTotals[c] * 10) / 10);
    }
  }

  return {
    labels,
    series: categories.map((c, idx) => ({
      name: c.name,
      data: seriesData[idx] ?? [],
    })),
  };
}

export function upcomingLeaves(rows: any[], limit = 8): any[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return rows
    .filter((r) => {
      const st = statusOf(r);
      if (st !== "approved" && st !== "pending") return false;
      const t = parseYmd(r.start_date);
      if (!t) return false;
      t.setHours(0, 0, 0, 0);
      return t.getTime() >= today.getTime();
    })
    .sort((a, b) => {
      const ta = parseYmd(a.start_date)?.getTime() ?? 0;
      const tb = parseYmd(b.start_date)?.getTime() ?? 0;
      return ta - tb;
    })
    .slice(0, limit);
}

/** Upcoming leaves (start ≥ today Dhaka) with start in [rangeStartYmd, rangeEndYmd]. */
export function upcomingLeavesInRange(
  rows: any[],
  limit: number,
  rangeStartYmd: string,
  rangeEndYmd: string,
  excludeWorkFromHome: boolean,
): any[] {
  const today = todayYmdDhaka();
  return (rows || [])
    .filter((r) => {
      if (excludeWorkFromHome && isWorkFromHomeRow(r)) return false;
      const st = statusOf(r);
      if (st !== "approved" && st !== "pending") return false;
      const ymd = leaveStartYmdDhaka(r);
      if (!ymd) return false;
      if (ymd < today) return false;
      if (ymd < rangeStartYmd || ymd > rangeEndYmd) return false;
      return true;
    })
    .sort((a, b) => {
      const ta = parseBackendDate(a.start_date)?.getTime() ?? 0;
      const tb = parseBackendDate(b.start_date)?.getTime() ?? 0;
      return ta - tb;
    })
    .slice(0, limit);
}

export function pendingLeaves(rows: any[]): any[] {
  return rows.filter((r) => statusOf(r) === "pending");
}

/** Pending with start (Dhaka) in range; optionally exclude Work From Home. */
export function pendingLeavesInRange(
  rows: any[],
  rangeStartYmd: string,
  rangeEndYmd: string,
  excludeWorkFromHome: boolean,
): any[] {
  return (rows || []).filter((r) => {
    if (statusOf(r) !== "pending") return false;
    if (excludeWorkFromHome && isWorkFromHomeRow(r)) return false;
    const ymd = leaveStartYmdDhaka(r);
    if (!ymd) return false;
    return ymd >= rangeStartYmd && ymd <= rangeEndYmd;
  });
}
