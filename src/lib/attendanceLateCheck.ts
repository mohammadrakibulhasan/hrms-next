/**
 * Parse a time string (HH:mm or HH:mm:ss or DB datetime) against a calendar day for comparison.
 */
export function parseDepartmentDeadlineOnDate(baseDate: Date, departmentInTime: string): Date | null {
  if (!departmentInTime?.trim()) return null;
  const trimmed = departmentInTime.trim();
  const m = trimmed.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return null;
  const d = new Date(baseDate);
  d.setHours(parseInt(m[1], 10), parseInt(m[2], 10), m[3] ? parseInt(m[3], 10) : 0, 0);
  return d;
}

/** True if current time is after department official start on the same calendar day. */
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

/** Short label for UI (12h). */
export function formatDepartmentStartLabel(departmentInTime: string | null | undefined): string {
  if (!departmentInTime?.trim()) return "—";
  const d = parseDepartmentDeadlineOnDate(new Date(), departmentInTime);
  if (!d) return departmentInTime;
  return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", hour12: true });
}
