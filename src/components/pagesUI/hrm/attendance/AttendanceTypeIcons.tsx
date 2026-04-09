import React from "react";

type LegendItem = {
  icon: string;
  iconClass: string;
  label: string;
};

const LEGEND_ITEMS: LegendItem[] = [
  { icon: "fa-star", iconClass: "text-primary", label: "Day Off" },
  { icon: "fa-calendar-week", iconClass: "text-secondary", label: "Holiday" },
  { icon: "fa-check", iconClass: "text-success", label: "Present" },
  { icon: "fa-star-half-alt", iconClass: "text-info", label: "Half Day" },
  { icon: "fa-exclamation-circle", iconClass: "text-warning", label: "Late" },
  { icon: "fa-house-laptop", iconClass: "text-info", label: "WFH" },
  { icon: "fa-times", iconClass: "text-danger", label: "Absent" },
  { icon: "fa-plane-departure", iconClass: "text-link", label: "On Leave" },
  { icon: "fa-clock", iconClass: "text-muted", label: "Upcoming" },
];

const AttendanceTypeIcons = () => {
  return (
    <section
      className="attendance-legend mb-5 rounded-lg border border-solid border-borderLightest bg-light/40 px-3 py-3 dark:border-borderLightest-dark dark:bg-card-dark/60 sm:px-4 sm:py-3.5"
      aria-label="Attendance status legend"
    >
      <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-headingLight dark:text-headingLight-dark sm:mb-3">
        Key
      </p>
      <ul className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-2.5 p-0 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {LEGEND_ITEMS.map(({ icon, iconClass, label }) => (
          <li key={label} className="flex min-w-0 items-center gap-2">
            <span
              className={`fa ${icon} ${iconClass} inline-flex w-[1.125rem] shrink-0 justify-center text-[0.95rem] leading-none`}
              aria-hidden
            />
            <span className="min-w-0 break-words text-sm leading-snug text-body dark:text-body-dark">
              {label}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default AttendanceTypeIcons;
