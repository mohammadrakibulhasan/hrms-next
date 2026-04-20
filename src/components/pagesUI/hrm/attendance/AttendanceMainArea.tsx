"use client";
import Breadcrumb from "@/common/Breadcrumb/breadcrumb";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import AttendancePastelSummary from "./AttendancePastelSummary";
import AdminAttendanceTable from "./AdminAttendanceTable";
import AttendanceStatusLegend from "./AttendanceStatusLegend";
import AttendanceFilter, {
  getDefaultTeamAttendanceFilters,
  type TeamAttendanceFilters,
} from "./AttendanceFilter";
import AttendanceSummaryDetailModal, {
  type AttendanceSummaryDetailKind,
} from "./AttendanceSummaryDetailModal";
import { buildAttendanceSummaryDetailRows } from "./attendanceSummaryDetailRows";
import { apiService } from "@/services/apiService";
import { IAdminAttendance, IAttendanceSummary } from "@/interface/table.interface";
import { dateKeysForMonth, clampDayToMonth, parseIsoDateParts } from "@/lib/attendanceMonthUtils";
import {
  summarizeAttendanceGridRange,
  getPendingLeaveOverlapStats,
} from "@/lib/attendanceRangeSummary";
import { usePermission } from "@/hooks/usePermission";

const YMD_PARAM = /^\d{4}-\d{2}-\d{2}$/;

const AttendanceMainArea = () => {
  const searchParams = useSearchParams();
  const { checkRole, hasAnyRole } = usePermission();
  const isLineManager = checkRole("Line Manager");
  const hrLeadershipSummary = hasAnyRole(["Super Admin", "Tenant Admin", "HR", "Line Manager"]);
  const [filters, setFilters] = useState<TeamAttendanceFilters>(() => getDefaultTeamAttendanceFilters());
  const [tableData, setTableData] = useState<IAdminAttendance[]>([]);
  const [totalEmployee, setTotalEmployee] = useState(0);
  const [adminLeaveRequests, setAdminLeaveRequests] = useState<
    Array<{ status?: string; user_id?: number; user?: { id?: number }; start_date?: string; end_date?: string }>
  >([]);
  const [viewTab, setViewTab] = useState<"summary" | "detail">("summary");
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailKind, setDetailKind] = useState<AttendanceSummaryDetailKind | null>(null);

  const urlFrom = searchParams.get("from");
  const urlTo = searchParams.get("to");
  const urlTab = searchParams.get("tab");

  useEffect(() => {
    if (urlTab === "detail" || urlTab === "summary") {
      setViewTab(urlTab);
    }
    if (
      !urlFrom ||
      !urlTo ||
      !YMD_PARAM.test(urlFrom) ||
      !YMD_PARAM.test(urlTo)
    ) {
      return;
    }
    const lo = urlFrom <= urlTo ? urlFrom : urlTo;
    const hi = urlFrom <= urlTo ? urlTo : urlFrom;
    const [y1, m1, d1] = lo.split("-").map(Number);
    const [y2, m2, d2] = hi.split("-").map(Number);
    if (y1 !== y2 || m1 !== m2) {
      return;
    }
    setFilters((prev) => ({
      ...prev,
      year: String(y1),
      month: String(m1),
      highlightFromDay: String(d1),
      highlightEndDay: String(d2),
    }));
  }, [urlFrom, urlTo, urlTab]);

  const y = parseInt(filters.year, 10) || new Date().getFullYear();
  const m = parseInt(filters.month, 10) || 1;
  const monthDateKeys = useMemo(() => dateKeysForMonth(y, m), [y, m]);

  const fetchData = useCallback(async (currentFilters = filters) => {
    try {
      const params = new URLSearchParams();
      if (currentFilters.month) params.append("month", currentFilters.month);
      if (currentFilters.year) params.append("year", currentFilters.year);
      if (currentFilters.department && !isLineManager) {
        params.append("department_id", currentFilters.department);
      }
      if (currentFilters.search.trim()) params.append("search", currentFilters.search.trim());
      /* Omit `day` — full month grid per user. */

      const queryString = params.toString();
      const endpoint = queryString ? `/tenant/attendance-dashboard?${queryString}` : "/tenant/attendance-dashboard";

      const gridYear = parseInt(currentFilters.year, 10) || new Date().getFullYear();
      const gridMonth = parseInt(currentFilters.month, 10) || 1;

      const [result, leaveRes] = await Promise.all([
        apiService.get(endpoint),
        apiService.get(`/tenant/leaves/leave-data?year=${gridYear}`).catch(() => null),
      ]);

      if (leaveRes && typeof leaveRes === "object" && (leaveRes as any).success && (leaveRes as any).data) {
        const raw = (leaveRes as any).data.leave_requests;
        setAdminLeaveRequests(Array.isArray(raw) ? raw : []);
      } else {
        setAdminLeaveRequests([]);
      }

      if (result.success) {
        setTotalEmployee(result.data.counts?.total_employee ?? 0);

        const transformedData = result.data.attendences.map((employee: any) => {
          const employeeRow: any = {
            id: employee.user_id,
            name: employee.name,
            employee_id: employee.employee_id ?? null,
            email: employee.email ?? null,
            department: employee.department ?? null,
            employeeImg: employee.avatar_url || "/assets/images/avatar/avatar.png",
            avatar_url: employee.avatar_url,
          };

          employee.attendences.forEach((att: any) => {
            let status = att.status;

            let displayStatus = "";
            switch (status) {
              case "present":
                displayStatus = "Present";
                break;
              case "absent":
                displayStatus = "Absent";
                break;
              case "holiday":
                displayStatus = "Holiday";
                break;
              case "leave":
                displayStatus = "On Leave";
                break;
              case "late":
                displayStatus = "Late";
                break;
              case "work_from_home":
                displayStatus = "WFH";
                break;
              case "half_day":
                displayStatus = "Half Day";
                break;
              case "weekend":
                displayStatus = "Weekend";
                break;
              case "upcoming":
                displayStatus = "Upcoming";
                break;
              default:
                displayStatus = status || "";
            }

            let day: number | null = null;
            if (att.date) {
              const parts = parseIsoDateParts(att.date);
              if (parts && parts.y === gridYear && parts.m === gridMonth) {
                day = parts.d;
              } else {
                const fallback = new Date(att.date);
                if (!Number.isNaN(fallback.getTime())) {
                  if (fallback.getFullYear() === gridYear && fallback.getMonth() + 1 === gridMonth) {
                    day = fallback.getDate();
                  }
                }
              }
            }
            if (day == null || day < 1) return;

            employeeRow[`date${day}`] = {
              status: displayStatus,
              checkIn: att.checkin_time,
              checkOut: att.checkout_time ?? null,
              location: att.location ?? null,
              toString: () => displayStatus,
            };
          });

          return employeeRow;
        });

        setTableData(transformedData);
      }
    } catch (error) {
      console.error("Failed to fetch attendance data:", error);
    }
  }, [filters, isLineManager]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (isLineManager && filters.department) {
      setFilters((prev) => ({ ...prev, department: "" }));
    }
  }, [isLineManager, filters.department]);

  const handleFilterChange = (newFilters: TeamAttendanceFilters) => {
    setFilters(newFilters);
    fetchData(newFilters);
  };

  const hf = clampDayToMonth(parseInt(filters.highlightFromDay, 10) || 1, y, m);
  const ht =
    filters.highlightEndDay === ""
      ? hf
      : clampDayToMonth(parseInt(filters.highlightEndDay, 10) || hf, y, m);

  const visibleUserIds = useMemo(
    () => new Set(tableData.map((r) => Number(r.id)).filter((id) => Number.isFinite(id))),
    [tableData],
  );

  /** When the grid is narrowed, pending should match only people on the grid; otherwise match Leave Admin (full API scope). */
  const restrictPendingToAttendanceGrid =
    Boolean(filters.search.trim()) || (!isLineManager && Boolean(filters.department));

  const pendingLeaveOverlap = useMemo(
    () =>
      getPendingLeaveOverlapStats(adminLeaveRequests, y, m, Math.min(hf, ht), Math.max(hf, ht), {
        restrictToUserIds: restrictPendingToAttendanceGrid ? visibleUserIds : undefined,
        excludeWorkFromHome: true,
      }),
    [
      adminLeaveRequests,
      y,
      m,
      hf,
      ht,
      restrictPendingToAttendanceGrid,
      visibleUserIds,
    ],
  );

  const summaryData: IAttendanceSummary | null = useMemo(() => {
    const base = summarizeAttendanceGridRange(
      tableData,
      Math.min(hf, ht),
      Math.max(hf, ht),
      totalEmployee,
      pendingLeaveOverlap.requestCount,
    );
    return {
      ...base,
      unique_pending_leave_employees: pendingLeaveOverlap.uniqueEmployees,
    };
  }, [tableData, hf, ht, totalEmployee, pendingLeaveOverlap]);

  /** Same highlighted range as summary cards, for deep-linking to Leave Admin (`from` / `to`). */
  const leaveDashboardRange = useMemo(() => {
    const lo = Math.min(hf, ht);
    const hi = Math.max(hf, ht);
    const pad = (n: number) => String(n).padStart(2, "0");
    return {
      start: `${y}-${pad(m)}-${pad(lo)}`,
      end: `${y}-${pad(m)}-${pad(hi)}`,
    };
  }, [y, m, hf, ht]);

  const detailDateLabel = useMemo(() => {
    const a = new Date(y, m - 1, Math.min(hf, ht));
    const b = new Date(y, m - 1, Math.max(hf, ht));
    if (hf === ht) {
      return a.toLocaleDateString(undefined, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    }
    return `${a.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })} – ${b.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`;
  }, [hf, ht, y, m]);

  const detailRows = useMemo(() => {
    if (!detailKind) return [];
    return buildAttendanceSummaryDetailRows(
      tableData,
      Math.min(hf, ht),
      Math.max(hf, ht),
      detailKind,
      y,
      m,
    );
  }, [detailKind, tableData, hf, ht, y, m]);

  const openDetail = useCallback((kind: AttendanceSummaryDetailKind) => {
    setDetailKind(kind);
    setDetailOpen(true);
  }, []);

  const closeDetail = useCallback(() => {
    setDetailOpen(false);
    setDetailKind(null);
  }, []);

  return (
    <>
      <div className="app__slide-wrapper min-w-0">
        <Breadcrumb breadTitle="Team attendance" subTitle="Home" />
        <div className="mb-6 rounded-xl border border-borderLightest bg-card/60 px-4 py-4 dark:border-white/10 dark:bg-card-dark/50 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-xl font-semibold tracking-tight text-title dark:text-title-dark sm:text-2xl">
                Team attendance report
              </h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {viewTab === "summary"
                  ? "Set the month and highlighted days below. Summary totals use that range. Summary cards link to Team attendance (detail), Work from home, or Team leaves with the same date range where applicable."
                  : "Use the date picker for the month and days to highlight; the grid shows the full month. Summary totals use the highlighted days only."}
              </p>
            </div>
            <div
              className="inline-flex shrink-0 rounded-lg border border-borderLightest bg-bgLightest/80 p-1 dark:border-white/10 dark:bg-white/5"
              role="tablist"
              aria-label="Report view"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewTab === "summary"}
                className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                  viewTab === "summary"
                    ? "bg-white text-primary shadow-sm dark:bg-card-dark dark:text-sky-300"
                    : "text-gray-500 hover:text-title dark:text-gray-400 dark:hover:text-title-dark"
                }`}
                onClick={() => setViewTab("summary")}
              >
                Summary
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewTab === "detail"}
                className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                  viewTab === "detail"
                    ? "bg-white text-primary shadow-sm dark:bg-card-dark dark:text-sky-300"
                    : "text-gray-500 hover:text-title dark:text-gray-400 dark:hover:text-title-dark"
                }`}
                onClick={() => setViewTab("detail")}
              >
                Detail
              </button>
            </div>
          </div>
        </div>
        <AttendanceFilter
          filters={filters}
          onFilterChange={handleFilterChange}
          variant={viewTab === "summary" ? "summary" : "detail"}
          hideDepartment={isLineManager}
        />
        <div className="grid min-w-0 grid-cols-12 gap-x-6 maxXs:gap-x-0">
          {viewTab === "summary" ? (
            <div className="col-span-12">
              <AttendancePastelSummary
                data={summaryData}
                onOpenDetail={openDetail}
                leaveDashboardRange={leaveDashboardRange}
                variant={hrLeadershipSummary ? "hrLeadership" : "default"}
              />
              {hrLeadershipSummary ? (
                <p className="mt-2 max-w-3xl text-xs leading-relaxed text-muted">
                  The first four cards total person-days in the highlighted range (the same employee can add more than
                  one day). Subtitles are distinct employees with at least one matching day, out of the team. Click a
                  card to open Team attendance (detail), Work from home, or Team leaves with the same range where the
                  link supports it. Pending matches Leave Admin: overlapping pending requests in Asia/Dhaka (excluding
                  Work From Home). If you filter by department or search, pending is limited to people still shown in
                  the grid. Weekend, holiday, absent, and upcoming days are not counted as present.
                </p>
              ) : null}
            </div>
          ) : (
            <div className="col-span-12 flex flex-col gap-6">
              <AttendanceStatusLegend title="Key" />
              <AdminAttendanceTable
                data={tableData}
                year={y}
                month={m}
                highlightFromDay={Math.min(hf, ht)}
                highlightToDay={Math.max(hf, ht)}
                dateKeys={monthDateKeys}
              />
            </div>
          )}
        </div>
      </div>
      <AttendanceSummaryDetailModal
        open={detailOpen}
        onClose={closeDetail}
        kind={detailKind}
        dateLabel={detailDateLabel}
        rows={detailRows}
      />
    </>
  );
};

export default AttendanceMainArea;
