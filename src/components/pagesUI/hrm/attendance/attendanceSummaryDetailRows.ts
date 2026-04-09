import type { IAdminAttendance } from "@/interface/table.interface";
import type {
  AttendanceSummaryDetailKind,
  AttendanceSummaryDetailRow,
} from "./AttendanceSummaryDetailModal";

const STATUS_BY_KIND: Record<AttendanceSummaryDetailKind, string[]> = {
  present: ["Present"],
  absent: ["Absent"],
  holiday: ["Holiday"],
  late: ["Late"],
  wfh: ["WFH"],
  half_day: ["Half Day"],
  leave: ["On Leave"],
};

export function buildAttendanceSummaryDetailRows(
  tableData: IAdminAttendance[],
  day: number,
  kind: AttendanceSummaryDetailKind
): AttendanceSummaryDetailRow[] {
  const key = `date${day}`;
  const want = STATUS_BY_KIND[kind];
  const rows: AttendanceSummaryDetailRow[] = [];

  for (const row of tableData) {
    const cell = row[key] as { status?: string; checkIn?: string } | undefined;
    const status = typeof cell === "object" && cell?.status ? cell.status : "";
    if (!want.includes(status)) continue;

    const r = row as IAdminAttendance & {
      employee_id?: string | null;
      email?: string | null;
      department?: string | null;
    };

    rows.push({
      id: row.id,
      name: row.name,
      employeeId: r.employee_id ?? null,
      email: r.email ?? null,
      department: r.department ?? null,
      checkIn:
        typeof cell === "object" && cell.checkIn != null && cell.checkIn !== ""
          ? String(cell.checkIn)
          : null,
      statusLabel: status,
    });
  }

  return rows;
}
