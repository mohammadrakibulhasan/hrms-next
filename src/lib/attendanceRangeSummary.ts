import type { IAdminAttendance } from "@/interface/table.interface";
import type { IAttendanceSummary } from "@/interface/table.interface";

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

  const lo = Math.min(fromDay, toDay);
  const hi = Math.max(fromDay, toDay);

  for (let d = lo; d <= hi; d++) {
    const key = `date${d}`;
    for (const row of rows) {
      const cell = row[key] as { status?: string } | undefined;
      const st = typeof cell === "object" && cell?.status ? String(cell.status) : "";
      switch (st) {
        case "Present":
          present++;
          break;
        case "Absent":
          absent++;
          break;
        case "Late":
          late++;
          break;
        case "Holiday":
        case "Weekend":
        case "Day Off":
          holiday++;
          break;
        case "WFH":
          wfh++;
          break;
        case "Half Day":
          halfDay++;
          break;
        case "On Leave":
          onLeave++;
          break;
        default:
          break;
      }
    }
  }

  const checkedIn = present + late;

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
    pending_leave: pendingLeave,
  };
}
