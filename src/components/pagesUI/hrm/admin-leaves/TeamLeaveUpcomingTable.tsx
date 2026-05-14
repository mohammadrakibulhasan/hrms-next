"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getImageUrl } from "@/lib/utils/imageUrl";
import { addDaysToYmd, minYmd, upcomingLeavesInRange, leaveStartYmdDhaka } from "@/lib/teamLeavesDashboard";
import { APP_TIMEZONE, parseBackendDate, todayYmdDhaka } from "@/lib/utils/calendarDate";
import TeamLeaveSelect from "./TeamLeaveSelect";

function formatRangeDdMmYyyy(
  start: string | undefined | null,
  end: string | undefined | null,
): string {
  const fmt = (input: string | null | undefined) => {
    const d = parseBackendDate(input);
    if (!d) return "";
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: APP_TIMEZONE,
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(d);
  };
  const a = fmt(start);
  const b = fmt(end);
  if (!a && !b) return "—";
  if (a && b && a !== b) return `${a}-${b}`;
  return a || b;
}

function daysLabel(row: any): string {
  const n = Number(row.total_days ?? row.days ?? 0) || 0;
  if (n <= 0) return "—";
  return `${n} Day${n === 1 ? "" : "s"}`;
}

const nameLinkClass =
  "truncate font-medium text-slate-800 underline-offset-2 hover:text-sky-500 hover:underline dark:text-slate-200 dark:hover:text-sky-300";

export type TeamLeaveUpcomingTableProps = {
  tableData: any[];
  rangeStartYmd: string;
  rangeEndYmd: string;
  /** When `self`, hide the employee column (My Leaves). */
  viewMode?: "team" | "self";
  /** Super Admin / Tenant Admin: sort upcoming rows by leave start date (soonest first). */
  adminLeaveJourneyUX?: boolean;
};

const TeamLeaveUpcomingTable: React.FC<TeamLeaveUpcomingTableProps> = ({
  tableData,
  rangeStartYmd,
  rangeEndYmd,
  viewMode = "team",
  adminLeaveJourneyUX = false,
}) => {
  const self = viewMode === "self";
  const [view, setView] = useState<"week" | "month">("week");

  const rows = useMemo(() => {
    if (!rangeStartYmd || !rangeEndYmd || rangeStartYmd > rangeEndYmd) return [];
    const today = todayYmdDhaka();
    const horizonCap = addDaysToYmd(today, view === "week" ? 7 : 30);
    const winEnd = minYmd(rangeEndYmd, horizonCap);
    let list = upcomingLeavesInRange(tableData || [], 8, rangeStartYmd, winEnd, !self);
    if (adminLeaveJourneyUX && list.length > 0) {
      list = [...list].sort((a, b) => {
        const sa = leaveStartYmdDhaka(a) ?? "";
        const sb = leaveStartYmdDhaka(b) ?? "";
        return sa.localeCompare(sb);
      });
    }
    return list;
  }, [tableData, rangeStartYmd, rangeEndYmd, view, self, adminLeaveJourneyUX]);

  return (
    <div className="card__wrapper flex h-full min-h-[280px] flex-col rounded-xl border border-borderLightest p-3 sm:min-h-[320px] sm:p-4 dark:border-borderLightest-dark">
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <h5 className="card__heading-title mb-0 shrink-0 text-heading dark:text-slate-100">
          {self ? "Your upcoming leave" : "Upcoming leaves"}
        </h5>
        <TeamLeaveSelect
          className="w-full sm:w-auto sm:min-w-[12rem]"
          id="team-leave-upcoming-view"
          label="View"
          value={view}
          onChange={(v) => setView(v as "week" | "month")}
          options={[
            { value: "week", label: "Weekly view" },
            { value: "month", label: "Monthly view" },
          ]}
        />
      </div>
      <div className="min-w-0 flex-1 overflow-x-auto">
        <table
          className={`w-full table-fixed border-collapse text-left text-sm ${self ? "min-w-[560px]" : "min-w-[640px]"}`}
        >
          <colgroup>
            {!self && <col className="w-[28%]" />}
            <col className={self ? "min-w-[11rem] w-[34%]" : "w-[18%]"} />
            <col className={self ? "min-w-[220px] w-[38%]" : "min-w-[220px] w-[36%]"} />
            <col className={self ? "w-[28%]" : "w-[18%]"} />
          </colgroup>
          <thead>
            <tr className="border-b border-borderLightest dark:border-borderLightest-dark">
              {!self && (
                <th className="whitespace-nowrap pb-2 pr-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  Employee
                </th>
              )}
              <th className="whitespace-nowrap pb-2 pr-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Leave type
              </th>
              <th className="whitespace-nowrap pb-2 pr-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                From &amp; to
              </th>
              <th
                className="whitespace-nowrap pb-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
                title="Number of days"
              >
                Days
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={self ? 3 : 4} className="py-8 text-center text-slate-500 dark:text-slate-400">
                  No upcoming leave requests.
                </td>
              </tr>
            ) : (
              rows.map((row: any) => {
                const name = row.employee?.first_name
                  ? `${row.employee.first_name} ${row.employee.last_name || ""}`.trim()
                  : row?.user?.name || "—";
                const avatar = row.employee?.avatar_url || row.avatar_url;
                const type = row.leave_category?.name || row.leaveType || "—";
                const uid = row?.user?.id ?? row?.user_id;
                return (
                  <tr
                    key={row.id ?? `${name}-${row.start_date}`}
                    className="border-b border-borderLightest/80 dark:border-borderLightest-dark/80"
                  >
                    {!self && (
                      <td className="py-2.5 pr-3 align-middle">
                        <div className="flex min-w-0 items-center gap-2">
                          <Image
                            src={getImageUrl(avatar) || "/assets/images/avatar/avatar.png"}
                            alt=""
                            width={32}
                            height={32}
                            className="shrink-0 rounded-full object-cover"
                          />
                          {uid ? (
                            <Link href={`/employee-profile/${uid}`} className={nameLinkClass}>
                              {name}
                            </Link>
                          ) : (
                            <span className="truncate font-medium text-slate-800 dark:text-slate-200">{name}</span>
                          )}
                        </div>
                      </td>
                    )}
                    <td className="whitespace-nowrap py-2.5 pr-3 align-middle text-slate-700 dark:text-slate-300">
                      {type}
                    </td>
                    <td className="break-words py-2.5 pr-3 align-top text-slate-700 dark:text-slate-300">
                      {formatRangeDdMmYyyy(row.start_date, row.end_date)}
                    </td>
                    <td className="whitespace-nowrap py-2.5 align-middle text-slate-700 dark:text-slate-300">
                      {daysLabel(row)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeamLeaveUpcomingTable;
