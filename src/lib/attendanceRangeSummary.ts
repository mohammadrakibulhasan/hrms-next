import type { IAdminAttendance } from "@/interface/table.interface";
import type { IAttendanceSummary } from "@/interface/table.interface";
import { parseBackendDate, ymdInDhaka } from "@/lib/utils/calendarDate";
import { isWorkFromHomeRow } from "@/lib/teamLeavesDashboard";

const normLeaveStatus = (s: string | undefined): string => (s ?? "").toLowerCase().trim();

function toFiniteUserId(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (raw != null && raw !== "") {
    const n = Number(raw);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

/** Resolve Laravel leave row → auth user id (matches attendance grid `row.id`). */
function leaveUserId(row: {
  user_id?: unknown;
  user?: { id?: unknown };
  employee?: { user_id?: unknown };
}): number | null {
  return (
    toFiniteUserId(row.user_id) ??
    toFiniteUserId(row.user?.id) ??
    toFiniteUserId(row.employee?.user_id) ??
    null
  );
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

/** Inclusive YYYY-MM-DD range overlap (string compare valid for ISO dates). */
function ymdRangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return aStart <= bEnd && aEnd >= bStart;
}

export type PendingLeaveOverlapOptions = {
  /**
   * When set, only count leaves for these user ids (e.g. attendance grid with dept/search filter).
   * When omitted, count all pending rows returned by the leave API (matches Leave Admin scope).
   */
  restrictToUserIds?: Set<number>;
  /** Match Leave Admin KPI: exclude Work From Home category pending (default true). */
  excludeWorkFromHome?: boolean;
};

export type PendingLeaveOverlapStats = {
  /** Pending requests with any day in range */
  requestCount: number;
  /** Distinct employees with ≥1 such request */
  uniqueEmployees: number;
};

/**
 * Pending leave requests overlapping [fromDay–toDay] in (rangeYear, rangeMonth), using Asia/Dhaka calendar
 * (same as Leave Admin). Optionally restricted to user ids when the attendance grid is filtered.
 */
export function getPendingLeaveOverlapStats(
  leaveRows: Array<{
    status?: string;
    user_id?: unknown;
    user?: { id?: unknown };
    employee?: { user_id?: unknown };
    start_date?: string;
    end_date?: string;
  }>,
  rangeYear: number,
  rangeMonth: number,
  fromDay: number,
  toDay: number,
  options?: PendingLeaveOverlapOptions,
): PendingLeaveOverlapStats {
  if (!leaveRows.length) {
    return { requestCount: 0, uniqueEmployees: 0 };
  }

  const restrict = options?.restrictToUserIds;
  if (restrict != null && restrict.size === 0) {
    return { requestCount: 0, uniqueEmployees: 0 };
  }

  const excludeWfh = options?.excludeWorkFromHome !== false;

  const lo = Math.min(fromDay, toDay);
  const hi = Math.max(fromDay, toDay);
  const rangeStartYmd = `${rangeYear}-${pad2(rangeMonth)}-${pad2(lo)}`;
  const rangeEndYmd = `${rangeYear}-${pad2(rangeMonth)}-${pad2(hi)}`;

  let requestCount = 0;
  const employeeIds = new Set<number>();
  for (const l of leaveRows) {
    if (normLeaveStatus(l.status) !== "pending") continue;
    if (excludeWfh && isWorkFromHomeRow(l)) continue;

    const uid = leaveUserId(l);
    if (uid == null) continue;
    if (restrict != null && !restrict.has(uid)) continue;

    const s = parseBackendDate(l.start_date);
    const e = parseBackendDate(l.end_date ?? l.start_date);
    if (!s || !e) continue;
    const leaveStartYmd = ymdInDhaka(s);
    const leaveEndYmd = ymdInDhaka(e);

    if (ymdRangesOverlap(leaveStartYmd, leaveEndYmd, rangeStartYmd, rangeEndYmd)) {
      requestCount++;
      employeeIds.add(uid);
    }
  }
  return { requestCount, uniqueEmployees: employeeIds.size };
}

/**
 * Aggregates cell counts across day columns in [fromDay, toDay] (inclusive).
 * Each cell is one employee-day (matches typical monthly report totals).
 */
export function summarizeAttendanceGridRange(
  rows: IAdminAttendance[],
  fromDay: number,
  toDay: number,
  totalEmployee: number,
  pendingLeave: number,
): IAttendanceSummary {
  let present = 0;
  let absent = 0;
  let late = 0;
  let holiday = 0;
  let wfh = 0;
  let halfDay = 0;
  let onLeave = 0;
  let upcoming = 0;

  const checkedInEmployeeIds = new Set<number>();
  const onTimeEmployeeIds = new Set<number>();
  const onLeaveEmployeeIds = new Set<number>();
  const wfhOnlyEmployeeIds = new Set<number>();

  const lo = Math.min(fromDay, toDay);
  const hi = Math.max(fromDay, toDay);

  for (let d = lo; d <= hi; d++) {
    const key = `date${d}`;
    for (const row of rows) {
      const uid = Number(row.id);
      const hasUid = Number.isFinite(uid);
      const cell = row[key] as { status?: string } | undefined;
      const st = typeof cell === "object" && cell?.status ? String(cell.status) : "";
      switch (st) {
        case "Present":
          present++;
          if (hasUid) {
            onTimeEmployeeIds.add(uid);
            checkedInEmployeeIds.add(uid);
          }
          break;
        case "Absent":
          absent++;
          break;
        case "Late":
          late++;
          if (hasUid) checkedInEmployeeIds.add(uid);
          break;
        case "Holiday":
        case "Weekend":
        case "Day Off":
          holiday++;
          break;
        case "WFH":
          wfh++;
          if (hasUid) {
            checkedInEmployeeIds.add(uid);
            wfhOnlyEmployeeIds.add(uid);
          }
          break;
        case "Half Day":
          halfDay++;
          if (hasUid) checkedInEmployeeIds.add(uid);
          break;
        case "On Leave":
          onLeave++;
          if (hasUid) onLeaveEmployeeIds.add(uid);
          break;
        case "Upcoming":
          upcoming++;
          break;
        default:
          break;
      }
    }
  }

  const checkedIn = present + late + wfh + halfDay;

  return {
    total_employee: totalEmployee,
    total_present: checkedIn,
    total_present_on_time: present,
    total_late: late,
    total_checked_in: checkedIn,
    total_work_from_home: wfh,
    total_half_day: halfDay,
    total_leaves: onLeave,
    total_absent: absent,
    total_holiday: holiday,
    total_upcoming: upcoming,
    pending_leave: pendingLeave,
    unique_checked_in_employees: checkedInEmployeeIds.size,
    unique_on_time_employees: onTimeEmployeeIds.size,
    unique_on_leave_employees: onLeaveEmployeeIds.size,
    unique_wfh_employees: wfhOnlyEmployeeIds.size,
  };
}
