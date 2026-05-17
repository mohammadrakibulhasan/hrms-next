import React from "react";

const LEGEND: { code: string; label: string; swatch: string }[] = [
  { code: "P", label: "Present", swatch: "bg-emerald-600" },
  { code: "A", label: "Absent", swatch: "bg-red-600" },
  { code: "L", label: "Late", swatch: "bg-orange-500" },
  { code: "H", label: "Holiday / day off", swatch: "bg-sky-500" },
  { code: "WO", label: "Weekend / week off", swatch: "bg-amber-800" },
  { code: "HD", label: "Half day", swatch: "bg-blue-800" },
  { code: "WF", label: "Work from home", swatch: "bg-teal-600" },
  { code: "LV", label: "On leave", swatch: "bg-pink-600" },
  { code: "MT", label: "On meeting", swatch: "bg-violet-600" },
  { code: "NA", label: "Upcoming / not applicable", swatch: "bg-slate-800 ring-1 ring-white/20" },
];

interface AttendanceStatusLegendProps {
  /** Section heading (e.g. `Key` to match the grid). */
  title?: string;
}

/**
 * Letter codes match `attendanceLabelToBadge` circles in the attendance grid.
 */
const AttendanceStatusLegend = ({ title = "Key" }: AttendanceStatusLegendProps) => {
  return (
    <section
      className="attendance-status-legend rounded-xl border border-borderLightest bg-white/80 px-4 py-4 dark:border-white/10 dark:bg-card-dark/80"
      aria-label="Attendance status legend"
    >
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-headingLight dark:text-headingLight-dark sm:text-sm">
        {title}
      </h3>
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {LEGEND.map(({ code, label, swatch }) => (
          <li key={code + label} className="flex min-w-0 items-center gap-2.5">
            <span
              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold !text-white shadow-sm ${swatch}`}
              aria-hidden
            >
              {code}
            </span>
            <span className="min-w-0 text-sm leading-snug text-body dark:text-body-dark">
              <span className="font-medium">{code}</span> {label}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default AttendanceStatusLegend;
