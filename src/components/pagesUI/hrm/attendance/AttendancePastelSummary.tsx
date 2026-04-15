"use client";

import Link from "next/link";
import React, { useMemo } from "react";
import { IAttendanceSummary } from "@/interface/table.interface";
import type { AttendanceSummaryDetailKind } from "./AttendanceSummaryDetailModal";
import { buildAdminLeavesHref, buildTeamAttendanceHref } from "@/lib/teamLeavesDashboard";

type CardDef = {
  key: string;
  /** Card title (top). */
  title: string;
  /** Optional line under the big number (e.g. team ratio). */
  subtitle?: string;
  value: number;
  borderClass: string;
  bgClass: string;
  labelClass: string;
  valueClass: string;
  onOpen?: AttendanceSummaryDetailKind;
  href?: string;
};

export type AttendancePastelSummaryVariant = "default" | "hrLeadership";

export type LeaveDashboardRangeYmd = { start: string; end: string };

interface AttendancePastelSummaryProps {
  data: IAttendanceSummary | null;
  onOpenDetail?: (kind: AttendanceSummaryDetailKind) => void;
  /** Link target for the Pending card when `leaveDashboardRange` is not set. */
  pendingLeaveHref?: string;
  /**
   * Highlighted attendance range as YYYY-MM-DD; appended as `from`/`to` on `/admin-leaves` when clicking cards.
   */
  leaveDashboardRange?: LeaveDashboardRangeYmd | null;
  /**
   * Super Admin, Tenant Admin, HR, Line Manager: five cards (incl. Total Leave); hides Absent, Late, Holidays.
   * Counts follow the highlighted day range (single day or multi-day month slice).
   */
  variant?: AttendancePastelSummaryVariant;
}

function CardInner({
  value,
  title,
  subtitle,
  labelClass,
  valueClass,
}: {
  value: number;
  title: string;
  subtitle?: string;
  labelClass: string;
  valueClass: string;
}) {
  return (
    <>
      <p className={`mb-2 text-sm font-medium leading-snug ${labelClass}`}>{title}</p>
      <p className={`text-3xl font-bold tabular-nums leading-tight ${valueClass}`}>{value}</p>
      {subtitle ? (
        <p className={`mt-2 text-xs font-normal leading-snug opacity-90 ${labelClass}`}>{subtitle}</p>
      ) : null}
    </>
  );
}

/**
 * Pastel summary cards without icons (reference HRMS monthly report style).
 */
const AttendancePastelSummary = ({
  data,
  onOpenDetail,
  pendingLeaveHref = "/admin-leaves?status=pending",
  leaveDashboardRange = null,
  variant = "default",
}: AttendancePastelSummaryProps) => {
  const totalPresentSlots = data?.total_checked_in ?? data?.total_present ?? 0;
  const absent = data?.total_absent ?? 0;
  const late = data?.total_late ?? 0;
  const holidays = data?.total_holiday ?? 0;
  const pending = data?.pending_leave ?? 0;
  const onTimeSlots = data?.total_present_on_time ?? 0;
  const wfhSlots = data?.total_work_from_home ?? 0;
  const leaveSlots = data?.total_leaves ?? 0;

  const team = data?.total_employee ?? 0;
  const uChecked = data?.unique_checked_in_employees ?? 0;
  const uOnTime = data?.unique_on_time_employees ?? 0;
  const uOnLeave = data?.unique_on_leave_employees ?? 0;
  const uWfh = data?.unique_wfh_employees ?? 0;
  const uPending = data?.unique_pending_leave_employees ?? 0;

  const ratioLine = (numerator: number, denominator: number) =>
    `${numerator}/${denominator} of the team.`;

  const pendingHref = useMemo(
    () =>
      leaveDashboardRange
        ? buildAdminLeavesHref(leaveDashboardRange, { status: "pending" })
        : pendingLeaveHref,
    [leaveDashboardRange, pendingLeaveHref],
  );

  const cards: CardDef[] = useMemo(() => {
    if (variant === "hrLeadership") {
      const r = leaveDashboardRange ?? undefined;
      return [
        {
          key: "present",
          title: "Total Present",
          subtitle: ratioLine(uChecked, team),
          value: totalPresentSlots,
          borderClass: "border-emerald-300 dark:border-emerald-700",
          bgClass: "bg-emerald-50/90 dark:bg-emerald-950/40",
          labelClass: "text-emerald-900 dark:text-emerald-200",
          valueClass: "text-emerald-950 dark:text-emerald-50",
          href: buildTeamAttendanceHref(r, { tab: "detail" }),
        },
        {
          key: "on_time",
          title: "On Time Arrivals",
          subtitle: ratioLine(uOnTime, team),
          value: onTimeSlots,
          borderClass: "border-teal-300 dark:border-teal-700",
          bgClass: "bg-teal-50/90 dark:bg-teal-950/35",
          labelClass: "text-teal-900 dark:text-teal-200",
          valueClass: "text-teal-950 dark:text-teal-50",
          href: buildTeamAttendanceHref(r, { tab: "detail" }),
        },
        {
          key: "wfh",
          title: "WFH",
          subtitle: ratioLine(uWfh, team),
          value: wfhSlots,
          borderClass: "border-cyan-300 dark:border-cyan-700",
          bgClass: "bg-cyan-50/90 dark:bg-cyan-950/35",
          labelClass: "text-cyan-900 dark:text-cyan-200",
          valueClass: "text-cyan-950 dark:text-cyan-50",
          href: "/admin-work-from-home",
        },
        {
          key: "total_leave",
          title: "Total Leave",
          subtitle: ratioLine(uOnLeave, team),
          value: leaveSlots,
          borderClass: "border-indigo-300 dark:border-indigo-700",
          bgClass: "bg-indigo-50/90 dark:bg-indigo-950/35",
          labelClass: "text-indigo-900 dark:text-indigo-200",
          valueClass: "text-indigo-950 dark:text-indigo-50",
          href: buildAdminLeavesHref(r, { status: "approved" }),
        },
        {
          key: "pending",
          title: "Pending Request",
          subtitle:
            pending > uPending
              ? `${ratioLine(uPending, team)} · ${pending} open request${pending === 1 ? "" : "s"}`
              : ratioLine(uPending, team),
          /** People with ≥1 pending leave overlapping the range (matches subtitle). Request count can be higher. */
          value: uPending,
          borderClass: "border-violet-300 dark:border-violet-700",
          bgClass: "bg-violet-50/90 dark:bg-violet-950/35",
          labelClass: "text-violet-900 dark:text-violet-200",
          valueClass: "text-violet-950 dark:text-violet-50",
          href: pendingHref,
        },
      ];
    }

    return [
      {
        key: "present",
        title: "Total Present",
        value: totalPresentSlots,
        borderClass: "border-emerald-300 dark:border-emerald-700",
        bgClass: "bg-emerald-50/90 dark:bg-emerald-950/40",
        labelClass: "text-emerald-900 dark:text-emerald-200",
        valueClass: "text-emerald-950 dark:text-emerald-50",
        onOpen: "checked_in",
      },
      {
        key: "absent",
        title: "Total Absent",
        value: absent,
        borderClass: "border-red-300 dark:border-red-800",
        bgClass: "bg-red-50/90 dark:bg-red-950/35",
        labelClass: "text-red-900 dark:text-red-200",
        valueClass: "text-red-950 dark:text-red-50",
        onOpen: "absent",
      },
      {
        key: "late",
        title: "Late Arrivals",
        value: late,
        borderClass: "border-amber-300 dark:border-amber-700",
        bgClass: "bg-amber-50/90 dark:bg-amber-950/35",
        labelClass: "text-amber-900 dark:text-amber-200",
        valueClass: "text-amber-950 dark:text-amber-50",
        onOpen: "late",
      },
      {
        key: "holiday",
        title: "Holidays",
        value: holidays,
        borderClass: "border-sky-300 dark:border-sky-700",
        bgClass: "bg-sky-50/90 dark:bg-sky-950/35",
        labelClass: "text-sky-900 dark:text-sky-200",
        valueClass: "text-sky-950 dark:text-sky-50",
        onOpen: "holiday",
      },
      {
        key: "pending",
        title: "Pending Request",
        value: pending,
        borderClass: "border-violet-300 dark:border-violet-700",
        bgClass: "bg-violet-50/90 dark:bg-violet-950/35",
        labelClass: "text-violet-900 dark:text-violet-200",
        valueClass: "text-violet-950 dark:text-violet-50",
        href: pendingHref,
      },
    ];
  }, [
    variant,
    team,
    uChecked,
    uOnTime,
    uOnLeave,
    uWfh,
    uPending,
    totalPresentSlots,
    onTimeSlots,
    wfhSlots,
    leaveSlots,
    pending,
    absent,
    late,
    holidays,
    pendingHref,
    leaveDashboardRange,
  ]);

  const gridClass =
    variant === "hrLeadership"
      ? "mb-8 grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
      : "mb-8 grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5";

  return (
    <div className={gridClass}>
      {cards.map((c) => {
        const inner = (
          <CardInner
            value={c.value}
            title={c.title}
            subtitle={c.subtitle}
            labelClass={c.labelClass}
            valueClass={c.valueClass}
          />
        );
        const shellClass = `rounded-xl border-2 px-4 py-4 shadow-sm transition hover:shadow-md ${c.borderClass} ${c.bgClass}`;

        if (c.href) {
          return (
            <Link key={c.key} href={c.href} className={`block cursor-pointer no-underline ${shellClass}`}>
              {inner}
            </Link>
          );
        }
        if (c.onOpen && onOpenDetail) {
          return (
            <button
              key={c.key}
              type="button"
              className={`w-full cursor-pointer text-left ${shellClass}`}
              onClick={() => onOpenDetail(c.onOpen!)}
            >
              {inner}
            </button>
          );
        }
        return (
          <div key={c.key} className={shellClass}>
            {inner}
          </div>
        );
      })}
    </div>
  );
};

export default AttendancePastelSummary;
