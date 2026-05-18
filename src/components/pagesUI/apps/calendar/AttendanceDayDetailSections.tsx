import React from "react";
import type { CalendarLeaveDetails, CalendarMeetingDetails } from "@/lib/calendarAttendanceEventDetails";

type SectionIcon = "leave" | "wfh" | "meeting";

const ICONS: Record<SectionIcon, string> = {
  leave: "fa-regular fa-calendar-xmark",
  wfh: "fa-solid fa-house-laptop",
  meeting: "fa-solid fa-handshake",
};

function DetailSection({
  heading,
  rows,
  icon,
  labelClass,
  valueClass,
  headingClass,
  iconWrapClass,
}: {
  heading: string;
  rows: { label: string; value: string }[];
  icon: SectionIcon;
  labelClass: string;
  valueClass: string;
  headingClass: string;
  iconWrapClass: string;
}) {
  if (rows.length === 0) return null;
  return (
    <div className="flex items-start gap-4">
      <div className={iconWrapClass}>
        <i className={`${ICONS[icon]} text-lg`} aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <h6 className={headingClass}>{heading}</h6>
        <dl className="mb-0 space-y-2">
          {rows.map((row) => (
            <div key={`${heading}-${row.label}`}>
              <dt className={labelClass}>{row.label}</dt>
              <dd className={valueClass}>{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

export type AttendanceDayDetailSectionsProps = {
  leave?: CalendarLeaveDetails | null;
  wfh?: CalendarLeaveDetails | null;
  meeting?: CalendarMeetingDetails | null;
  variant?: "modal" | "dashboard";
};

export function AttendanceDayDetailSections({
  leave,
  wfh,
  meeting,
  variant = "modal",
}: AttendanceDayDetailSectionsProps) {
  const labelClass =
    variant === "dashboard"
      ? "text-xs font-medium text-muted"
      : "text-xs font-medium text-gray-500";
  const valueClass =
    variant === "dashboard"
      ? "mb-0 whitespace-pre-wrap break-words font-medium text-title dark:text-title-dark"
      : "mb-0 whitespace-pre-wrap break-words font-medium text-gray-800 dark:text-gray-200";
  const headingClass =
    variant === "dashboard"
      ? "mb-2 text-sm font-semibold uppercase tracking-wider text-muted"
      : "mb-2 text-sm font-semibold uppercase tracking-wider text-gray-500";
  const iconWrapClass =
    variant === "dashboard"
      ? "mt-1 w-6 flex-shrink-0 text-center text-muted"
      : "mt-1 w-6 flex-shrink-0 text-center text-gray-400";

  const sectionProps = { labelClass, valueClass, headingClass, iconWrapClass };

  return (
    <>
      <DetailSection heading={leave?.heading ?? "Leave"} rows={leave?.rows ?? []} icon="leave" {...sectionProps} />
      <DetailSection heading={wfh?.heading ?? "Work from home"} rows={wfh?.rows ?? []} icon="wfh" {...sectionProps} />
      <DetailSection heading={meeting?.heading ?? "Meeting"} rows={meeting?.rows ?? []} icon="meeting" {...sectionProps} />
    </>
  );
}
