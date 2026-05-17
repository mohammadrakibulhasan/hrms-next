import type { IAdminAttendance } from "@/interface/table.interface";
import { getDaysInMonth } from "@/lib/attendanceMonthUtils";

/** Align with team attendance API → display labels (badges + summarizeAttendanceGridRange). */
export function mapMyAttendanceApiStatusToLabel(status: string | undefined): string {
  const s = String(status ?? "").toLowerCase().replace(/-/g, "_");
  switch (s) {
    case "present":
      return "Present";
    case "absent":
      return "Absent";
    case "holiday":
      return "Holiday";
    case "weekend":
      return "Weekend";
    case "leave":
      return "On Leave";
    case "late":
      return "Late";
    case "work_from_home":
      return "WFH";
    case "half_day":
      return "Half Day";
    case "on_meeting":
      return "On Meeting";
    case "upcoming":
      return "Upcoming";
    default:
      return status ? String(status) : "";
  }
}

/**
 * One synthetic row for the signed-in user (same shape as team grid rows).
 * Only fills `date1`…`dateN` for the requested calendar month.
 */
export function buildMyAttendanceGridRow(
  attendanceRecords: any[],
  year: number,
  month: number,
  userId: number,
  displayName?: string,
): IAdminAttendance {
  const row: Record<string, unknown> = {
    id: Number.isFinite(userId) ? userId : 0,
    name: displayName?.trim() || "My attendance",
    employeeImg: "/assets/images/user/user.png",
  };

  const maxDay = getDaysInMonth(year, month);

  attendanceRecords.forEach((record: any) => {
    if (!record?.date) return;
    const d = new Date(record.date);
    if (d.getFullYear() !== year || d.getMonth() + 1 !== month) return;
    const day = d.getDate();
    if (day < 1 || day > maxDay) return;

    const displayStatus = mapMyAttendanceApiStatusToLabel(record.status);
    const location =
      record.location ??
      record.attendance?.location ??
      null;
    row[`date${day}`] = {
      status: displayStatus,
      checkIn: record.checkin_time,
      location: location ? String(location) : null,
      toString: () => displayStatus,
    };
  });

  return row as unknown as IAdminAttendance;
}
