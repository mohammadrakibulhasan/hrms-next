"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Pagination from "@mui/material/Pagination";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { getImageUrl } from "@/lib/utils/imageUrl";
import { pendingLeavesInRange, leaveStartYmdDhaka } from "@/lib/teamLeavesDashboard";
import { APP_TIMEZONE, parseBackendDate } from "@/lib/utils/calendarDate";
import { usePermission } from "@/hooks/usePermission";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";

const nameLinkClass =
  "truncate font-medium text-slate-800 underline-offset-2 hover:text-sky-500 hover:underline dark:text-slate-200 dark:hover:text-sky-300";

const ROWS_PER_PAGE = 10;

/** Same badge classes as `useTableStatusHook` for leave statuses (not a hook — safe in loops). */
function leaveStatusBadgeClass(status: string | undefined): string {
  const key = status
    ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
    : "";
  switch (key) {
    case "Pending":
      return "bg-warning";
    case "Approved":
      return "bg-success";
    case "Rejected":
      return "bg-danger";
    default:
      return "bg-warning";
  }
}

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

export type TeamLeavePendingPanelProps = {
  tableData: any[];
  refetch: () => void;
  rangeStartYmd: string;
  rangeEndYmd: string;
  /** My Leaves: hide employee column; status is read-only unless user can approve. */
  viewMode?: "team" | "self";
  /** Super Admin / Tenant Admin: date order control + sort pending rows by start date. */
  adminLeaveJourneyUX?: boolean;
};

const TeamLeavePendingPanel: React.FC<TeamLeavePendingPanelProps> = ({
  tableData,
  refetch,
  rangeStartYmd,
  rangeEndYmd,
  viewMode = "team",
  adminLeaveJourneyUX = false,
}) => {
  const self = viewMode === "self";
  const { checkPermission } = usePermission();
  const canApproveLeave = checkPermission("approve leave");
  const canRejectLeave = checkPermission("reject leave");

  const [page, setPage] = useState(1);
  const [pendingDateOrder, setPendingDateOrder] = useState<"desc" | "asc">("desc");

  const rows = useMemo(() => {
    if (!rangeStartYmd || !rangeEndYmd || rangeStartYmd > rangeEndYmd) return [];
    let list = pendingLeavesInRange(tableData || [], rangeStartYmd, rangeEndYmd, false);
    if (adminLeaveJourneyUX && list.length > 0) {
      list = [...list].sort((a, b) => {
        const sa = leaveStartYmdDhaka(a) ?? "";
        const sb = leaveStartYmdDhaka(b) ?? "";
        const cmp = sa.localeCompare(sb);
        return pendingDateOrder === "desc" ? -cmp : cmp;
      });
    }
    return list;
  }, [tableData, rangeStartYmd, rangeEndYmd, self, adminLeaveJourneyUX, pendingDateOrder]);

  const totalPages = Math.max(1, Math.ceil(rows.length / ROWS_PER_PAGE));

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  useEffect(() => {
    setPage(1);
  }, [rangeStartYmd, rangeEndYmd, pendingDateOrder]);

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * ROWS_PER_PAGE;
    return rows.slice(start, start + ROWS_PER_PAGE);
  }, [rows, page]);

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      const leaveRequest = (tableData || []).find(
        (item: any) => Number(item.item_id ?? item.id) === Number(id),
      );
      const payload = {
        status: newStatus,
        user_id: leaveRequest?.user_id ?? leaveRequest?.employee?.id,
      };
      const res = await apiService.put(`/tenant/leaves/${id}`, payload);
      if (res.success) {
        toast.success(`Leave request ${newStatus.toLowerCase()} successfully`);
        refetch();
      }
    } catch (err: any) {
      console.error("Status update failed:", err);
      toast.error(err?.message || "Failed to update status");
    }
  };

  return (
    <div className="col-span-12 mb-6 min-w-0">
      <div className="card__wrapper rounded-xl border border-borderLightest p-3 sm:p-4 dark:border-borderLightest-dark">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <h5 className="card__heading-title mb-0 text-heading dark:text-slate-100">
              {self ? "Your pending requests" : "Pending approvals"}
            </h5>
            <span
              className="inline-flex min-h-[22px] min-w-[22px] items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-semibold text-white"
              aria-label={`${rows.length} pending`}
            >
              {rows.length}
            </span>
          </div>
          {adminLeaveJourneyUX && !self ? (
            <div className="flex w-full min-w-0 flex-col gap-1 sm:w-auto sm:flex-row sm:items-center sm:gap-2">
              <label
                htmlFor="pending-leaves-date-order"
                className="shrink-0 text-sm font-medium text-heading dark:text-slate-100"
              >
                Sort by start date
              </label>
              <select
                id="pending-leaves-date-order"
                className="form-control !text-black !opacity-100 w-full min-w-[10rem] py-2 text-sm sm:w-auto"
                value={pendingDateOrder}
                onChange={(e) => setPendingDateOrder(e.target.value === "asc" ? "asc" : "desc")}
              >
                <option value="desc">Newest first</option>
                <option value="asc">Oldest first</option>
              </select>
            </div>
          ) : null}
        </div>
        <div className="min-w-0 overflow-x-auto">
          <table
            className={`w-full table-fixed border-collapse text-left text-sm ${self ? "min-w-[640px]" : "min-w-[740px]"}`}
          >
            <colgroup>
              {!self && <col className="w-[22%]" />}
              <col className={self ? "w-[18%]" : "w-[18%]"} />
              <col className={self ? "min-w-[220px] w-[32%]" : "min-w-[220px] w-[28%]"} />
              <col className={self ? "w-[12%]" : "w-[12%]"} />
              <col className={self ? "w-[22%]" : "w-[22%]"} />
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
                  className="whitespace-nowrap pb-2 pr-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
                  title="Number of days"
                >
                  Days
                </th>
                <th className="whitespace-nowrap pb-2 pr-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={self ? 4 : 5} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    No pending requests.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((row: any) => {
                  const name = row.employee?.first_name
                    ? `${row.employee.first_name} ${row.employee.last_name || ""}`.trim()
                    : row?.user?.name || "—";
                  const avatar = row.employee?.avatar_url || row.avatar_url;
                  const type = row.leave_category?.name || row.leaveType || "—";
                  const uid = row?.user?.id ?? row?.user_id;
                  const leaveId = row.item_id ?? row.id;
                  const stausClass = leaveStatusBadgeClass(row?.status);

                  return (
                    <tr
                      key={String(leaveId ?? row.id ?? `${name}-${row.start_date}`)}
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
                      <td className="py-2.5 pr-3 align-middle text-slate-700 dark:text-slate-300">{type}</td>
                      <td className="break-words py-2.5 pr-3 align-top text-slate-700 dark:text-slate-300">
                        {formatRangeDdMmYyyy(row.start_date, row.end_date)}
                      </td>
                      <td className="whitespace-nowrap py-2.5 pr-3 align-middle text-slate-700 dark:text-slate-300">
                        {daysLabel(row)}
                      </td>
                      <td className="py-2.5 pr-2 align-middle">
                        {!self && (canApproveLeave || canRejectLeave) ? (
                          <Select
                            value={row?.status ?? "pending"}
                            onChange={(e) => {
                              handleStatusChange(Number(leaveId), e.target.value as string);
                            }}
                            onClick={(e) => e.stopPropagation()}
                            size="small"
                            className={`bd-badge ${stausClass} !text-white min-h-[32px] max-w-full border-none`}
                            sx={{
                              borderRadius: "9999px",
                              minWidth: 118,
                              "& .MuiSelect-select": {
                                paddingRight: "28px !important",
                                paddingLeft: "12px !important",
                                color: "white !important",
                                fontWeight: 600,
                                fontSize: "11px",
                                letterSpacing: "0.04em",
                              },
                              "& .MuiOutlinedInput-notchedOutline": {
                                border: "none",
                              },
                              "& .MuiSvgIcon-root": {
                                color: "rgba(255,255,255,0.92)",
                              },
                            }}
                          >
                            <MenuItem value="pending">Pending</MenuItem>
                            <MenuItem value="approved">Approved</MenuItem>
                            <MenuItem value="rejected">Rejected</MenuItem>
                          </Select>
                        ) : (
                          <span className={`bd-badge ${stausClass} !text-white min-w-[96px]`}>
                            {String(row?.status ?? "pending")
                              .charAt(0)
                              .toUpperCase() + String(row?.status ?? "pending").slice(1).toLowerCase()}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {rows.length > 0 && (
          <div className="mt-4 border-t border-borderLightest px-0 pt-4 sm:px-1 dark:border-borderLightest-dark">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <p className="m-0 text-sm text-slate-600 dark:text-slate-400">
                {`Showing ${(page - 1) * ROWS_PER_PAGE + 1} to ${Math.min(page * ROWS_PER_PAGE, rows.length)} of ${rows.length} entries`}
              </p>
              <div className="flex shrink-0 justify-center sm:justify-end">
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={(_e, value) => setPage(value)}
                  variant="outlined"
                  shape="rounded"
                  className="manaz-pagination-button"
                  color="primary"
                  sx={{
                    "& .MuiPagination-ul": {
                      flexWrap: "nowrap",
                    },
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamLeavePendingPanel;
