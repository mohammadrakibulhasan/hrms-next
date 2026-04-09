"use client";
import Breadcrumb from "@/common/Breadcrumb/breadcrumb";
import React, { useEffect, useState, useCallback, useMemo } from "react";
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
import { dateKeysForMonth, clampDayToMonth } from "@/lib/attendanceMonthUtils";
import { summarizeAttendanceGridRange } from "@/lib/attendanceRangeSummary";

const AttendanceMainArea = () => {
  const [filters, setFilters] = useState<TeamAttendanceFilters>(() => getDefaultTeamAttendanceFilters());
  const [tableData, setTableData] = useState<IAdminAttendance[]>([]);
  const [totalEmployee, setTotalEmployee] = useState(0);
  const [pendingLeaveCount, setPendingLeaveCount] = useState(0);
  const [viewTab, setViewTab] = useState<"summary" | "detail">("summary");
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailKind, setDetailKind] = useState<AttendanceSummaryDetailKind | null>(null);

  const y = parseInt(filters.year, 10) || new Date().getFullYear();
  const m = parseInt(filters.month, 10) || 1;
  const monthDateKeys = useMemo(() => dateKeysForMonth(y, m), [y, m]);

  const fetchData = useCallback(async (currentFilters = filters) => {
    try {
      const params = new URLSearchParams();
      if (currentFilters.month) params.append("month", currentFilters.month);
      if (currentFilters.year) params.append("year", currentFilters.year);
      if (currentFilters.department) params.append("department_id", currentFilters.department);
      if (currentFilters.search.trim()) params.append("search", currentFilters.search.trim());
      /* Omit `day` — full month grid per user. */

      const queryString = params.toString();
      const endpoint = queryString ? `/tenant/attendance-dashboard?${queryString}` : "/tenant/attendance-dashboard";

      const [result, leaveRes] = await Promise.all([
        apiService.get(endpoint),
        apiService.get("/tenant/leaves/leave-data").catch(() => null),
      ]);

      let pending = 0;
      if (leaveRes && typeof leaveRes === "object" && (leaveRes as any).success && (leaveRes as any).data?.count) {
        pending = Number((leaveRes as any).data.count.pending_leave) || 0;
      }
      setPendingLeaveCount(pending);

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

            let day = 1;
            if (att.date) {
              day = new Date(att.date).getDate();
            }

            employeeRow[`date${day}`] = {
              status: displayStatus,
              checkIn: att.checkin_time,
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
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleFilterChange = (newFilters: TeamAttendanceFilters) => {
    setFilters(newFilters);
    fetchData(newFilters);
  };

  const hf = clampDayToMonth(parseInt(filters.highlightFromDay, 10) || 1, y, m);
  const ht =
    filters.highlightEndDay === ""
      ? hf
      : clampDayToMonth(parseInt(filters.highlightEndDay, 10) || hf, y, m);

  const summaryData: IAttendanceSummary | null = useMemo(() => {
    return summarizeAttendanceGridRange(
      tableData,
      Math.min(hf, ht),
      Math.max(hf, ht),
      totalEmployee,
      pendingLeaveCount,
    );
  }, [tableData, hf, ht, totalEmployee, pendingLeaveCount]);

  const selectedDayForModal = Math.min(hf, ht);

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
    return buildAttendanceSummaryDetailRows(tableData, selectedDayForModal, detailKind);
  }, [detailKind, tableData, selectedDayForModal]);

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
              <p className="mt-1 text-sm text-muted">
                Use the date picker to choose the month and the days to highlight; the grid always shows that full
                month. Summary totals use the highlighted days only.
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
                    : "text-muted hover:text-title dark:hover:text-title-dark"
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
                    : "text-muted hover:text-title dark:hover:text-title-dark"
                }`}
                onClick={() => setViewTab("detail")}
              >
                Detail
              </button>
            </div>
          </div>
        </div>
        <AttendanceFilter filters={filters} onFilterChange={handleFilterChange} />
        <div className="grid min-w-0 grid-cols-12 gap-x-6 maxXs:gap-x-0">
          {viewTab === "summary" ? (
            <div className="col-span-12">
              <AttendancePastelSummary data={summaryData} onOpenDetail={openDetail} />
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
