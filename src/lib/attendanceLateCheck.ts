import { APP_TIMEZONE, ymdInDhaka } from "@/lib/utils/calendarDate";

/** Bangladesh Standard Time (no DST) — matches backend `config('app.timezone')` default. */
const DHAKA_UTC_OFFSET = "+06:00";

/**
 * Department official start on the same **Asia/Dhaka** calendar day as `baseDate` (wall time in Dhaka).
 */
export function parseDepartmentDeadlineOnDate(baseDate: Date, departmentInTime: string): Date | null {
  if (!departmentInTime?.trim()) return null;
  const trimmed = departmentInTime.trim();
  const m = trimmed.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return null;
  const ymd = ymdInDhaka(baseDate);
  const hh = String(parseInt(m[1], 10)).padStart(2, "0");
  const mm = String(parseInt(m[2], 10)).padStart(2, "0");
  const ss = m[3] ? String(parseInt(m[3], 10)).padStart(2, "0") : "00";
  const inst = new Date(`${ymd}T${hh}:${mm}:${ss}${DHAKA_UTC_OFFSET}`);
  return Number.isNaN(inst.getTime()) ? null : inst;
}

/** True if `now` is after department official start on that calendar day in Asia/Dhaka. */
export function isCheckInLateVersusDepartment(
  now: Date,
  departmentInTime: string | null | undefined,
): boolean {
  const deadline = parseDepartmentDeadlineOnDate(now, departmentInTime || "");
  if (!deadline) return false;
  return now.getTime() > deadline.getTime();
}

/** True if the actual clock-in instant was after the department start on that day. */
export function wasCheckInLateVersusDepartment(
  checkInIso: string | null | undefined,
  departmentInTime: string | null | undefined,
): boolean {
  if (!checkInIso?.trim()) return false;
  const t = new Date(checkInIso);
  if (Number.isNaN(t.getTime())) return false;
  return isCheckInLateVersusDepartment(t, departmentInTime);
}

/** Short label for UI (12h) in Asia/Dhaka. */
export function formatDepartmentStartLabel(departmentInTime: string | null | undefined): string {
  if (!departmentInTime?.trim()) return "—";
  const d = parseDepartmentDeadlineOnDate(new Date(), departmentInTime);
  if (!d) return departmentInTime;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: APP_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}
