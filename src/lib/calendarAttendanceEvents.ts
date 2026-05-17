import { mapMyAttendanceApiStatusToLabel } from "@/lib/myAttendanceGrid";

export function statusLabelToEventColors(label: string): {
  backgroundColor: string;
  borderColor: string;
} {
  switch (label) {
    case "Present":
      return { backgroundColor: "#059669", borderColor: "#047857" };
    case "Absent":
      return { backgroundColor: "#dc2626", borderColor: "#b91c1c" };
    case "Late":
      return { backgroundColor: "#f97316", borderColor: "#ea580c" };
    case "Holiday":
    case "Day Off":
      return { backgroundColor: "#0ea5e9", borderColor: "#0284c7" };
    case "Weekend":
      return { backgroundColor: "#7c3aed", borderColor: "#6d28d9" };
    case "Half Day":
      return { backgroundColor: "#1e40af", borderColor: "#1e3a8a" };
    case "WFH":
      return { backgroundColor: "#0d9488", borderColor: "#0f766e" };
    case "On Leave":
      return { backgroundColor: "#db2777", borderColor: "#be185d" };
    case "On Meeting":
      return { backgroundColor: "#7c3aed", borderColor: "#6d28d9" };
    case "Upcoming":
      return { backgroundColor: "#334155", borderColor: "#1e293b" };
    default:
      return { backgroundColor: "#94a3b8", borderColor: "#64748b" };
  }
}

export type BuildMyAttendanceCalendarEventsOptions = {
  /** Omit weekend rows (e.g. when the calendar already shows weekend shading). */
  omitWeekend?: boolean;
  /** Omit generic "Holiday" status on these dates — named company holiday events already shown. */
  omitHolidayWhenDateIn?: Set<string>;
  /**
   * When true, never show attendance rows with status `holiday` (blue chip).
   * Use on the main calendar so public holidays come only from `GET /tenant/holidays/by-year/*`, not from my-attendance.
   */
  omitHolidayFromAttendance?: boolean;
};

/**
 * Maps `/user/my-attendence` day rows to FullCalendar event objects (same colors as My Attendance).
 */
export function buildMyAttendanceFullCalendarEvents(
  records: any[] | undefined | null,
  options?: BuildMyAttendanceCalendarEventsOptions,
): any[] {
  if (!Array.isArray(records)) return [];
  const skipHolidayDates = options?.omitHolidayWhenDateIn ?? null;
  const omitWeekend = options?.omitWeekend ?? false;
  const omitHolidayFromAttendance = options?.omitHolidayFromAttendance ?? false;

  return records
    .filter((r) => r?.date)
    .filter((r) => {
      const s = String(r.status ?? "").toLowerCase().replace(/-/g, "_");
      if (omitWeekend && s === "weekend") return false;
      if (omitHolidayFromAttendance && s === "holiday") return false;
      if (
        skipHolidayDates &&
        s === "holiday" &&
        skipHolidayDates.has(String(r.date))
      ) {
        return false;
      }
      return true;
    })
    .map((record) => {
      const label = mapMyAttendanceApiStatusToLabel(record.status);
      const { backgroundColor, borderColor } = statusLabelToEventColors(label);
        const checkIn = record.checkin_time ?? record.check_in ?? null;
        const checkOut = record.checkout_time ?? record.check_out ?? null;
        const location = record.location ?? record.attendance?.location ?? null;
        return {
          id: `att-${record.date}`,
          title: label || "—",
          start: record.date,
          allDay: true,
          backgroundColor,
          borderColor,
          extendedProps: {
            kind: "attendance",
            statusLabel: label,
            checkIn,
            checkOut: checkOut ?? null,
            location: location ? String(location) : null,
            record,
          },
        };
    });
}
