/**
 * Letter badges for team attendance grid (no Font Awesome icons).
 * Maps UI labels produced by AttendanceMainArea from API statuses.
 */
export type AttendanceBadge = {
  code: string;
  /** Tailwind classes for the circular badge */
  className: string;
};

/** `!text-white` avoids MUI / table cell `color` inheritance washing out label text in dark mode. */
const W = "text-white !text-white";

export function attendanceLabelToBadge(status: string | undefined | null): AttendanceBadge {
  const s = String(status ?? "").trim();
  switch (s) {
    case "Present":
      return { code: "P", className: `bg-emerald-600 ${W}` };
    case "Absent":
      return { code: "A", className: `bg-red-600 ${W}` };
    case "Late":
      return { code: "L", className: `bg-orange-500 ${W}` };
    case "Holiday":
    case "Day Off":
      return { code: "H", className: `bg-sky-500 ${W}` };
    case "Weekend":
      return { code: "WO", className: `bg-amber-800 ${W} text-[0.65rem]` };
    case "Half Day":
      return { code: "HD", className: `bg-blue-800 ${W} text-[0.65rem]` };
    case "WFH":
      return { code: "WF", className: `bg-teal-600 ${W} text-[0.65rem]` };
    case "On Leave":
      return { code: "LV", className: `bg-pink-600 ${W} text-[0.65rem]` };
    case "On Meeting":
      return { code: "MT", className: `bg-violet-600 ${W} text-[0.65rem]` };
    case "on_meeting":
      return { code: "MT", className: `bg-violet-600 ${W} text-[0.65rem]` };
    case "Upcoming":
      return {
        code: "NA",
        className: `bg-slate-800 ${W} text-[0.65rem] ring-1 ring-white/25`,
      };
    default:
      return { code: "—", className: "bg-slate-300 text-slate-900 !text-slate-900 text-[0.65rem]" };
  }
}
