"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import LeavesTable from "./LeavesTable";
import AddLeavesModal from "./AddLeavesModal";
import TeamLeaveStatCards from "@/components/pagesUI/hrm/admin-leaves/TeamLeaveStatCards";
import TeamLeaveUpcomingTable from "@/components/pagesUI/hrm/admin-leaves/TeamLeaveUpcomingTable";
import TeamLeavePendingPanel from "@/components/pagesUI/hrm/admin-leaves/TeamLeavePendingPanel";
import TeamLeaveDashboardFilters from "@/components/pagesUI/hrm/admin-leaves/TeamLeaveDashboardFilters";
import {
  defaultDashboardYearRangeYmd,
  filterRowsByDashboardRange,
  formatDashboardPeriodLabel,
  isWorkFromHomeCategoryName,
  statusOf,
  sumApprovedDaysForCategoryInFilteredRows,
  type LeaveCategoryRef,
} from "@/lib/teamLeavesDashboard";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { isYmdInLeaveRangeDhaka, todayYmdDhaka } from "@/lib/utils/calendarDate";
import { usePermission } from "@/hooks/usePermission";

function isApprovedLeaveActiveToday(row: {
  status?: string;
  start_date?: string;
  end_date?: string;
  leave_category?: { name?: string };
}): boolean {
  const status = String(row?.status ?? "").toLowerCase();
  if (status !== "approved") return false;
  return isYmdInLeaveRangeDhaka(row.start_date, row.end_date, todayYmdDhaka());
}

function normalizeCategoriesFromApi(raw: unknown): LeaveCategoryRef[] {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  return raw
    .map((r: { id?: unknown; name?: unknown }) => ({
      id: Number(r?.id),
      name: String(r?.name ?? "").trim(),
    }))
    .filter((c) => Number.isFinite(c.id) && c.name.length > 0)
    .sort((a, b) => a.name.localeCompare(b.name));
}

function deriveCategoriesFromRows(tableData: { leave_category?: { id?: number; name?: string }; leave_category_id?: number }[]): LeaveCategoryRef[] {
  const map = new Map<number, string>();
  for (const r of tableData || []) {
    const id = r?.leave_category?.id ?? r?.leave_category_id;
    if (id == null) continue;
    const name = r?.leave_category?.name ?? "Unknown";
    map.set(Number(id), String(name));
  }
  return Array.from(map.entries())
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

const LeavesEmployeeMainArea = () => {
  const searchParams = useSearchParams();
  const onLeaveToday = searchParams.get("onLeaveToday") === "1";
  const statusFilter = (searchParams.get("status") || "").toLowerCase();

  const [modalOpen, setModalOpen] = useState(false);
  const [tableData, setTableData] = useState<any[]>([]);
  const [leaveCategoriesFromApi, setLeaveCategoriesFromApi] = useState<LeaveCategoryRef[]>([]);
  const [loading, setLoading] = useState(true);
  const { checkPermission } = usePermission();
  const canViewMeetings = checkPermission("view own meetings");
  const [meetingSummary, setMeetingSummary] = useState<{
    pending: number;
    upcoming: number;
  } | null>(null);

  const initialRange = useMemo(() => defaultDashboardYearRangeYmd(), []);
  const [rangeStart, setRangeStart] = useState(initialRange.start);
  const [rangeEnd, setRangeEnd] = useState(initialRange.end);

  /** Calendar year for API + table; must stay in sync with the year filter range. */
  const dashboardYear = useMemo(() => {
    const y = Number(String(rangeStart).slice(0, 4));
    if (Number.isFinite(y) && y >= 1970 && y <= 2100) return y;
    return Number(todayYmdDhaka().slice(0, 4));
  }, [rangeStart]);

  const filteredTableData = useMemo(() => {
    const rows = tableData || [];
    if (statusFilter && ["pending", "approved", "rejected"].includes(statusFilter)) {
      return rows.filter((row: { status?: string }) => String(row?.status ?? "").toLowerCase() === statusFilter);
    }
    if (onLeaveToday) {
      return rows.filter(
        (row: { leave_category?: { name?: string } }) =>
          isApprovedLeaveActiveToday(row) && !isWorkFromHomeCategoryName(row?.leave_category?.name),
      );
    }
    return rows;
  }, [tableData, onLeaveToday, statusFilter]);

  const leaveCategories = useMemo((): LeaveCategoryRef[] => {
    const fromApi = normalizeCategoriesFromApi(leaveCategoriesFromApi);
    if (fromApi.length > 0) return fromApi;
    return deriveCategoriesFromRows(tableData || []);
  }, [leaveCategoriesFromApi, tableData]);

  const leaveCategoriesExWfh = useMemo(
    () => leaveCategories.filter((c) => !isWorkFromHomeCategoryName(c.name)),
    [leaveCategories],
  );

  const dashboardRowsNoWfh = useMemo(
    () =>
      filterRowsByDashboardRange(tableData || [], rangeStart, rangeEnd, {
        excludeWorkFromHome: true,
      }),
    [tableData, rangeStart, rangeEnd],
  );

  const categoryKpis = useMemo(() => {
    return leaveCategoriesExWfh.map((c) => ({
      id: c.id,
      name: c.name,
      daysInRange: sumApprovedDaysForCategoryInFilteredRows(dashboardRowsNoWfh, c.id),
    }));
  }, [leaveCategoriesExWfh, dashboardRowsNoWfh]);

  const pendingInRange = useMemo(
    () => dashboardRowsNoWfh.filter((r) => statusOf(r) === "pending").length,
    [dashboardRowsNoWfh],
  );

  const periodLabel = useMemo(
    () => (rangeStart && rangeEnd ? formatDashboardPeriodLabel(rangeStart, rangeEnd) : "—"),
    [rangeStart, rangeEnd],
  );

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const result = await apiService.get(`/user/leave-data?year=${dashboardYear}`);
      if (result.success) {
        setTableData(result.data.leave_requests ?? []);
        setLeaveCategoriesFromApi(normalizeCategoriesFromApi(result.data.leave_categories));
      }
    } catch (error: unknown) {
      console.error("Failed to fetch leave data:", error);
      toast.error((error as Error)?.message || "Failed to fetch leave data");
    } finally {
      setLoading(false);
    }
  }, [dashboardYear]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!canViewMeetings) return;
    apiService
      .get(`/user/meetings/summary?year=${dashboardYear}`)
      .then((res) => {
        if (res.success && res.data) {
          setMeetingSummary({
            pending: Number(res.data.pending ?? 0),
            upcoming: Number(res.data.upcoming ?? 0),
          });
        }
      })
      .catch(() => {});
  }, [canViewMeetings, dashboardYear]);

  return (
    <div className="app__slide-wrapper min-w-0">
      <div className="breadcrumb__wrapper mb-[25px]">
        <nav>
          <ol className="breadcrumb flex items-center mb-0">
            <li className="breadcrumb-item">
              <Link href="/">Home</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              My Leaves
            </li>
          </ol>
        </nav>
        <div className="breadcrumb__btn">
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            Request leave / WFH
          </button>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-12 gap-x-6 maxXs:gap-x-0">
        {onLeaveToday && !loading && filteredTableData.length > 0 && (
          <div className="col-span-12 mb-4">
            <div className="card__wrapper rounded-xl border border-primary/30 bg-primary/5 dark:border-primary/40">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h5 className="card__heading-title mb-2">On leave today ({filteredTableData.length})</h5>
                  <p className="text-body dark:text-body-dark text-sm mb-3">
                    Approved requests that include today&apos;s date (work from home is excluded from this list).
                  </p>
                  <ul className="space-y-2 max-h-[220px] overflow-y-auto">
                    {filteredTableData.map((row: any) => {
                      const type = row.leave_category?.name || "—";
                      return (
                        <li key={row.id} className="text-sm">
                          <span className="font-medium text-heading">{type}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <Link href="/my-leaves" className="btn btn-outline-primary btn-sm shrink-0">
                  View all my leave
                </Link>
              </div>
            </div>
          </div>
        )}
        {onLeaveToday && !loading && filteredTableData.length === 0 && tableData.length > 0 && (
          <div className="col-span-12 mb-4">
            <div className="card__wrapper rounded-xl border border-borderLightest dark:border-borderLightest-dark">
              <p className="mb-2 text-body dark:text-body-dark">No approved leave includes today&apos;s date.</p>
              <Link href="/my-leaves" className="btn btn-outline-primary btn-sm">
                View all my leave
              </Link>
            </div>
          </div>
        )}

        <TeamLeaveDashboardFilters
          preset="year"
          rangeStart={rangeStart}
          rangeEnd={rangeEnd}
          onRangeChange={({ rangeStart: rs, rangeEnd: re }) => {
            setRangeStart(rs);
            setRangeEnd(re);
          }}
        />
        <TeamLeaveStatCards categories={categoryKpis} pendingCount={pendingInRange} periodLabel={periodLabel} />
        {canViewMeetings && meetingSummary && (
          <div className="col-span-12 mb-6">
            <div className="card__wrapper flex flex-wrap items-center justify-between gap-4 rounded-xl border border-violet-200/60 bg-violet-50/50 p-4 dark:border-violet-900/40 dark:bg-violet-950/20">
              <div>
                <h5 className="card__heading-title mb-1">Meetings</h5>
                <p className="text-sm text-body dark:text-body-dark">
                  {meetingSummary.pending} pending · {meetingSummary.upcoming} upcoming approved
                </p>
              </div>
              <Link href="/my-meetings" className="btn btn-outline-primary btn-sm shrink-0">
                My meetings
              </Link>
            </div>
          </div>
        )}
        <div className="col-span-12 mb-6 min-w-0">
          <TeamLeaveUpcomingTable
            tableData={tableData}
            rangeStartYmd={rangeStart}
            rangeEndYmd={rangeEnd}
            viewMode="self"
          />
        </div>
        <TeamLeavePendingPanel
          tableData={tableData}
          refetch={fetchData}
          rangeStartYmd={rangeStart}
          rangeEndYmd={rangeEnd}
          viewMode="self"
        />

        <div className="col-span-12">
          <h5 className="card__heading-title mb-4">
            All my leave requests
            {loading && <span className="text-muted text-sm ms-2">Loading…</span>}
          </h5>
          <LeavesTable data={filteredTableData} refetch={fetchData} />
        </div>
      </div>

      {modalOpen && (
        <AddLeavesModal open={modalOpen} setOpen={setModalOpen} refetch={fetchData} />
      )}
    </div>
  );
};

export default LeavesEmployeeMainArea;
