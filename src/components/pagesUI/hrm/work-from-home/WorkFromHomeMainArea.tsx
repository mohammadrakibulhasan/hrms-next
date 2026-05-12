"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import AdminLeaveTable from "@/components/pagesUI/hrm/admin-leaves/AdminLeaveTable";
import TeamLeaveDashboardFilters from "@/components/pagesUI/hrm/admin-leaves/TeamLeaveDashboardFilters";
import AddWorkFromHomeModal from "./AddWorkFromHomeModal";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { usePermission } from "@/hooks/usePermission";
import { isAdminLeaveJourney } from "@/lib/leaveAdminJourney";
import { ROLE_NAMES } from "@/lib/accessControl";
import { defaultDashboardYearRangeYmd } from "@/lib/teamLeavesDashboard";
import { todayYmdDhaka } from "@/lib/utils/calendarDate";

const WorkFromHomeMainArea = () => {
  const { hasAnyRole, checkPermission } = usePermission();
  const adminLeaveJourneyUX = isAdminLeaveJourney(hasAnyRole);
  const isTenantAdmin = hasAnyRole([ROLE_NAMES.TENANT_ADMIN]);
  const [modalOpen, setModalOpen] = useState(false);
  const [tableData, setTableData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const appliedYearDefault = React.useRef(false);
  const [selectedYear, setSelectedYear] = useState(2026);
  const initialTaRange = useMemo(() => defaultDashboardYearRangeYmd(), []);
  const [wfhRangeStart, setWfhRangeStart] = useState(initialTaRange.start);
  const [wfhRangeEnd, setWfhRangeEnd] = useState(initialTaRange.end);
  const canManageLeave = checkPermission("manage leave");

  const wfhDashboardYear = useMemo(() => {
    const y = Number(String(wfhRangeStart).slice(0, 4));
    if (Number.isFinite(y) && y >= 1970 && y <= 2100) return y;
    return Number(todayYmdDhaka().slice(0, 4));
  }, [wfhRangeStart]);

  const yearOptions = useMemo(() => {
    const nowY = Number(todayYmdDhaka().slice(0, 4));
    const out: number[] = [];
    for (let y = nowY + 1; y >= nowY - 10; y -= 1) out.push(y);
    if (!out.includes(selectedYear)) {
      out.push(selectedYear);
      out.sort((a, b) => b - a);
    }
    return out;
  }, [selectedYear]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ only_work_from_home: "1" });
      if (isTenantAdmin) {
        params.set("year", String(wfhDashboardYear));
        if (
          wfhRangeStart &&
          wfhRangeEnd &&
          /^\d{4}-\d{2}-\d{2}$/.test(wfhRangeStart) &&
          /^\d{4}-\d{2}-\d{2}$/.test(wfhRangeEnd)
        ) {
          const lo = wfhRangeStart <= wfhRangeEnd ? wfhRangeStart : wfhRangeEnd;
          const hi = wfhRangeStart <= wfhRangeEnd ? wfhRangeEnd : wfhRangeStart;
          params.set("from", lo);
          params.set("to", hi);
        }
      } else {
        params.set("year", String(selectedYear));
      }
      const result = await apiService.get(`/tenant/leaves/leave-data?${params.toString()}`);
      if (result.success) {
        setTableData(result.data.leave_requests ?? []);
      }
    } catch (error: unknown) {
      console.error("Failed to fetch work from home data:", error);
      toast.error((error as Error)?.message || "Failed to load work from home requests");
    } finally {
      setLoading(false);
    }
  }, [isTenantAdmin, selectedYear, wfhDashboardYear, wfhRangeEnd, wfhRangeStart]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (appliedYearDefault.current) return;
    appliedYearDefault.current = true;
    if (!adminLeaveJourneyUX) return;
    if (isTenantAdmin) {
      const t = todayYmdDhaka();
      setWfhRangeStart(t);
      setWfhRangeEnd(t);
    } else {
      setSelectedYear(Number(todayYmdDhaka().slice(0, 4)));
    }
  }, [adminLeaveJourneyUX, isTenantAdmin]);

  return (
    <div className="app__slide-wrapper min-w-0">
      <div className="breadcrumb__wrapper mb-[25px]">
        <nav>
          <ol className="breadcrumb flex items-center mb-0">
            <li className="breadcrumb-item">
              <Link href="/">Home</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Work from home
            </li>
          </ol>
        </nav>
        {canManageLeave && (
          <div className="breadcrumb__btn">
            <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
              Add work from home
            </button>
          </div>
        )}
      </div>

      <div className="grid min-w-0 grid-cols-12 gap-x-6 maxXs:gap-x-0">
        <div className="col-span-12 mb-4">
          {isTenantAdmin ? (
            <p className="mb-0 text-xs text-body dark:text-body-dark">
              Tenant Admin: filter by date range using the controls next to Export below (requests that overlap the range).
            </p>
          ) : (
            <div className="card__wrapper">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h6 className="text-base font-semibold text-title dark:text-title-dark">Year filter</h6>
                  <p className="text-xs text-body dark:text-body-dark">
                    Showing work from home requests for the selected year.
                  </p>
                </div>
                <div className="w-[150px]">
                  <label
                    className="mb-1 block text-sm font-medium text-gray-900 dark:text-gray-100"
                    htmlFor="wfh-year"
                  >
                    Year
                  </label>
                  <select
                    id="wfh-year"
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-900 [color-scheme:light] dark:border-gray-300 dark:bg-white dark:text-gray-900"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                  >
                    {yearOptions.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="col-span-12">
          <h5 className="card__heading-title mb-4">
            Work from home requests
            {loading && <span className="text-muted text-sm ms-2">Loading…</span>}
          </h5>
          <AdminLeaveTable
            data={tableData}
            refetch={fetchData}
            exportFileBasename="work_from_home"
            pdfTitle="Work From Home Report"
            excelSheetName="Work From Home"
            adminLeaveJourneyUX={adminLeaveJourneyUX}
            toolbarBeforeExport={
              isTenantAdmin ? (
                <div className="admin-wfh-toolbar-filters max-w-[min(100%,520px)] min-w-0 [&_.team-leave-dashboard-datepicker]:max-w-[min(100%,17rem)]">
                  <TeamLeaveDashboardFilters
                    variant="inline"
                    preset="month-range"
                    rangeStart={wfhRangeStart}
                    rangeEnd={wfhRangeEnd}
                    onRangeChange={({ rangeStart: rs, rangeEnd: re }) => {
                      setWfhRangeStart(rs);
                      setWfhRangeEnd(re);
                    }}
                  />
                </div>
              ) : undefined
            }
          />
        </div>
      </div>

      {modalOpen && (
        <AddWorkFromHomeModal open={modalOpen} setOpen={setModalOpen} refetch={fetchData} />
      )}
    </div>
  );
};

export default WorkFromHomeMainArea;
