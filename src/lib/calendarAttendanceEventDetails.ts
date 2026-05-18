import { parseCalendarDay } from "@/lib/calendarHolidayRange";

export type CalendarDetailRow = { label: string; value: string };

export type CalendarLeaveDetails = {
  heading: string;
  rows: CalendarDetailRow[];
};

export type CalendarMeetingDetails = {
  heading: string;
  rows: CalendarDetailRow[];
};

function pickStr(value: unknown): string | null {
  if (value == null) return null;
  const s = String(value).trim();
  return s.length > 0 ? s : null;
}

function leaveCategoryName(leave: Record<string, unknown>): string | null {
  const cat =
    (leave.leave_category as Record<string, unknown> | undefined) ??
    (leave.leaveCategory as Record<string, unknown> | undefined);
  return pickStr(cat?.name ?? cat?.title);
}

function formatCalendarDayLong(value: unknown): string | null {
  if (value == null) return null;
  const raw = String(value).split("T")[0];
  const d = parseCalendarDay(raw);
  if (!d || Number.isNaN(d.getTime())) return pickStr(value);
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatDateRange(start: unknown, end: unknown): string | null {
  const startStr = formatCalendarDayLong(start);
  const endStr = formatCalendarDayLong(end);
  if (!startStr && !endStr) return null;
  if (!startStr) return endStr;
  if (!endStr || startStr === endStr) return startStr;
  return `${startStr} – ${endStr}`;
}

function formatApprovalStatus(status: unknown): string | null {
  const s = pickStr(status);
  if (!s) return null;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function buildLeaveRows(leave: Record<string, unknown>, heading: string): CalendarLeaveDetails | null {
  const category = leaveCategoryName(leave);
  const dateRange = formatDateRange(leave.start_date, leave.end_date);
  const reason = pickStr(leave.reason);
  const totalDays = leave.total_days;
  const status = formatApprovalStatus(leave.status);

  const rows: CalendarDetailRow[] = [];
  if (category) rows.push({ label: "Category", value: category });
  if (dateRange) rows.push({ label: "Period", value: dateRange });
  if (totalDays != null && totalDays !== "") {
    rows.push({ label: "Total days", value: String(totalDays) });
  }
  if (reason) rows.push({ label: "Reason", value: reason });
  if (status) rows.push({ label: "Status", value: status });

  if (rows.length === 0 && !category) return null;
  return { heading, rows };
}

/** Extract leave block from a my-attendance day row. */
export function extractLeaveDetailsFromRecord(
  record: Record<string, unknown> | undefined | null,
): CalendarLeaveDetails | null {
  if (!record) return null;
  const leave = record.leave as Record<string, unknown> | undefined;
  if (!leave) return null;
  return buildLeaveRows(leave, "Leave");
}

/** Extract WFH block from a my-attendance day row. */
export function extractWfhDetailsFromRecord(
  record: Record<string, unknown> | undefined | null,
): CalendarLeaveDetails | null {
  if (!record) return null;
  const wfh = record.work_from_home as Record<string, unknown> | undefined;
  if (!wfh) return null;
  return buildLeaveRows(wfh, "Work from home");
}

/** Extract meeting block from a my-attendance day row. */
export function extractMeetingDetailsFromRecord(
  record: Record<string, unknown> | undefined | null,
): CalendarMeetingDetails | null {
  if (!record) return null;
  const meeting = record.meeting as Record<string, unknown> | undefined;
  if (!meeting) return null;

  const title = pickStr(meeting.title);
  const client = pickStr(meeting.client_organization);
  const location = pickStr(meeting.location);
  const startTime = pickStr(meeting.start_time);
  const endTime = pickStr(meeting.end_time);

  const rows: CalendarDetailRow[] = [];
  if (title) rows.push({ label: "Title", value: title });
  if (client) rows.push({ label: "Client", value: client });
  if (location) rows.push({ label: "Location", value: location });
  if (startTime) rows.push({ label: "Start time", value: startTime });
  if (endTime) rows.push({ label: "End time", value: endTime });

  if (rows.length === 0) return null;
  return { heading: "Meeting", rows };
}

export function extractAttendanceDayDetails(record: Record<string, unknown> | undefined | null) {
  return {
    leave: extractLeaveDetailsFromRecord(record),
    wfh: extractWfhDetailsFromRecord(record),
    meeting: extractMeetingDetailsFromRecord(record),
  };
}

/** Format a single calendar day YMD for modal headers. */
export function formatAttendanceDayLong(dateStr: string): string {
  const d = parseCalendarDay(dateStr.split("T")[0]);
  if (!d || Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
