"use client";

import Link from "next/link";
import React from "react";
import { IAttendanceSummary } from "@/interface/table.interface";
import type { AttendanceSummaryDetailKind } from "./AttendanceSummaryDetailModal";

type CardDef = {
  key: string;
  label: string;
  value: number;
  subline: string;
  borderClass: string;
  bgClass: string;
  labelClass: string;
  valueClass: string;
  sublineClass: string;
  onOpen?: AttendanceSummaryDetailKind;
  href?: string;
};

const pct = (num: number, den: number, basisLabel: string) =>
  den > 0 ? `${((num / den) * 100).toFixed(1)}% ${basisLabel}` : "—";

interface AttendancePastelSummaryProps {
  data: IAttendanceSummary | null;
  onOpenDetail?: (kind: AttendanceSummaryDetailKind) => void;
  /** Shown after the percentage, e.g. `of team` (default) or `of days in range` for personal view. */
  percentBasisLabel?: string;
  /** Link target for the Pending card (default: team leaves). */
  pendingLeaveHref?: string;
}

/**
 * Pastel summary cards without icons (reference HRMS monthly report style).
 */
const AttendancePastelSummary = ({
  data,
  onOpenDetail,
  percentBasisLabel = "of team",
  pendingLeaveHref = "/admin-leaves?status=pending",
}: AttendancePastelSummaryProps) => {
  const team = data?.total_employee ?? 0;
  const present = data?.total_present_on_time ?? 0;
  const absent = data?.total_absent ?? 0;
  const late = data?.total_late ?? 0;
  const holidays = data?.total_holiday ?? 0;
  const pending = data?.pending_leave ?? 0;

  const cards: CardDef[] = [
    {
      key: "present",
      label: "Total Present",
      value: present,
      subline: pct(present, team, percentBasisLabel),
      borderClass: "border-emerald-300 dark:border-emerald-700",
      bgClass: "bg-emerald-50/90 dark:bg-emerald-950/40",
      labelClass: "text-emerald-900 dark:text-emerald-200",
      valueClass: "text-emerald-950 dark:text-emerald-50",
      sublineClass: "text-emerald-800/90 dark:text-emerald-300/90",
      onOpen: "present",
    },
    {
      key: "absent",
      label: "Total Absent",
      value: absent,
      subline: pct(absent, team, percentBasisLabel),
      borderClass: "border-red-300 dark:border-red-800",
      bgClass: "bg-red-50/90 dark:bg-red-950/35",
      labelClass: "text-red-900 dark:text-red-200",
      valueClass: "text-red-950 dark:text-red-50",
      sublineClass: "text-red-800/90 dark:text-red-300/90",
      onOpen: "absent",
    },
    {
      key: "late",
      label: "Late Arrivals",
      value: late,
      subline: pct(late, team, percentBasisLabel),
      borderClass: "border-amber-300 dark:border-amber-700",
      bgClass: "bg-amber-50/90 dark:bg-amber-950/35",
      labelClass: "text-amber-900 dark:text-amber-200",
      valueClass: "text-amber-950 dark:text-amber-50",
      sublineClass: "text-amber-900/80 dark:text-amber-300/85",
      onOpen: "late",
    },
    {
      key: "holiday",
      label: "Holidays",
      value: holidays,
      subline: pct(holidays, team, percentBasisLabel),
      borderClass: "border-sky-300 dark:border-sky-700",
      bgClass: "bg-sky-50/90 dark:bg-sky-950/35",
      labelClass: "text-sky-900 dark:text-sky-200",
      valueClass: "text-sky-950 dark:text-sky-50",
      sublineClass: "text-sky-900/85 dark:text-sky-300/85",
      onOpen: "holiday",
    },
    {
      key: "pending",
      label: "Pending",
      value: pending,
      subline: "Leave awaiting approval",
      borderClass: "border-violet-300 dark:border-violet-700",
      bgClass: "bg-violet-50/90 dark:bg-violet-950/35",
      labelClass: "text-violet-900 dark:text-violet-200",
      valueClass: "text-violet-950 dark:text-violet-50",
      sublineClass: "text-violet-900/85 dark:text-violet-300/85",
      href: pendingLeaveHref,
    },
  ];

  return (
    <div className="mb-8 grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map((c) => {
        const inner = (
          <>
            <p className={`mb-1 text-sm font-medium ${c.labelClass}`}>{c.label}</p>
            <p className={`text-3xl font-bold tabular-nums leading-tight ${c.valueClass}`}>{c.value}</p>
            <p className={`mt-1 text-xs ${c.sublineClass}`}>{c.subline}</p>
          </>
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
