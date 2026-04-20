import type { IAdminAttendance } from "@/interface/table.interface";
import type {
  AttendanceSummaryDetailKind,
  AttendanceSummaryDetailRow,
} from "./AttendanceSummaryDetailModal";

const STATUS_BY_KIND: Record<AttendanceSummaryDetailKind, string[]> = {
  present: ["Present"],
  checked_in: ["Present", "Late", "WFH", "Half Day"],
  absent: ["Absent"],
  holiday: ["Holiday"],
  late: ["Late"],
  wfh: ["WFH"],
  half_day: ["Half Day"],
  leave: ["On Leave"],
};

type RowAcc = {
  row: IAdminAttendance;
  dayNumbers: number[];
  firstCheckIn: string | null;
  lastCheckOut: string | null;
  status: string;
};

function employeeKey(row: IAdminAttendance): string {
  return row.id != null && Number.isFinite(Number(row.id)) ? `id:${row.id}` : `name:${row.name}`;
}

function formatMatchingDays(dayNumbers: number[], year: number, month: number): string {
  const unique = Array.from(new Set(dayNumbers)).sort((a, b) => a - b);
  if (unique.length === 0) return "—";

  const opts: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: "numeric",
  };
  const dstr = (day: number) =>
    new Date(year, month - 1, day).toLocaleDateString(undefined, opts);

  if (unique.length === 1) return dstr(unique[0]);
  if (unique.length <= 6) return unique.map(dstr).join(", ");
  return `${dstr(unique[0])} – ${dstr(unique[unique.length - 1])} (${unique.length} days)`;
}

/**
 * Employees who match `kind` on any day in [fromDay, toDay] (inclusive).
 * One row per employee; `statusLabel` includes day count when &gt; 1.
 */
export function buildAttendanceSummaryDetailRows(
  tableData: IAdminAttendance[],
  fromDay: number,
  toDay: number,
  kind: AttendanceSummaryDetailKind,
  year: number,
  month: number,
): AttendanceSummaryDetailRow[] {
  const lo = Math.min(fromDay, toDay);
  const hi = Math.max(fromDay, toDay);
  const want = STATUS_BY_KIND[kind];
  const byKey = new Map<string, RowAcc>();

  for (let d = lo; d <= hi; d++) {
    const dateKey = `date${d}`;
    for (const row of tableData) {
      const cell = row[dateKey] as { status?: string; checkIn?: string; checkOut?: string | null } | undefined;
      const status = typeof cell === "object" && cell?.status ? cell.status : "";
      if (!want.includes(status)) continue;

      const k = employeeKey(row);
      const checkIn =
        typeof cell === "object" && cell.checkIn != null && cell.checkIn !== ""
          ? String(cell.checkIn)
          : null;
      const checkOut =
        typeof cell === "object" && cell.checkOut != null && cell.checkOut !== ""
          ? String(cell.checkOut)
          : null;

      const existing = byKey.get(k);
      if (!existing) {
        byKey.set(k, {
          row,
          dayNumbers: [d],
          firstCheckIn: checkIn,
          lastCheckOut: checkOut,
          status,
        });
      } else {
        existing.dayNumbers.push(d);
        if (checkOut) {
          existing.lastCheckOut = checkOut;
        }
      }
    }
  }

  const rows: AttendanceSummaryDetailRow[] = [];
  for (const acc of Array.from(byKey.values())) {
    const r = acc.row as IAdminAttendance & {
      employee_id?: string | null;
      email?: string | null;
      department?: string | null;
    };

    const n = acc.dayNumbers.length;
    const statusLabel = n > 1 ? `${acc.status} (${n} days in range)` : acc.status;
    const datesLabel = formatMatchingDays(acc.dayNumbers, year, month);

    rows.push({
      id: acc.row.id,
      name: acc.row.name,
      employeeId: r.employee_id ?? null,
      email: r.email ?? null,
      department: r.department ?? null,
      checkIn: acc.firstCheckIn,
      checkOut: acc.lastCheckOut,
      datesLabel,
      statusLabel,
    });
  }

  rows.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
  return rows;
}
