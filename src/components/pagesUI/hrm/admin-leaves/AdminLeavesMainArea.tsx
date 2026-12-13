"use client";
import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import AdminLeaveTable from "./AdminLeaveTable";
import TeamLeaveStatCards from "./TeamLeaveStatCards";
import TeamLeaveUpcomingTable from "./TeamLeaveUpcomingTable";
import TeamLeavePendingPanel from "./TeamLeavePendingPanel";
import TeamLeaveDashboardFilters from "./TeamLeaveDashboardFilters";
import TeamLeaveListFilterBar from "./TeamLeaveListFilterBar";
import {
  DEFAULT_TEAM_LEAVE_LIST_FILTERS,
  applyTeamLeaveListFilters,
  employeesFromRows,
  teamsFromRows,
  type TeamLeaveListFilters,
  type TeamOption,
} from "@/lib/teamLeaveListFilters";
import {
  defaultDashboardYearRangeYmd,
  filterRowsOverlappingDashboardRange,
  formatDashboardPeriodLabel,
  isWorkFromHomeCategoryName,
  pendingLeavesOverlappingRange,
  sumApprovedDaysForCategoryInRange,
  type LeaveCategoryRef,
} from "@/lib/teamLeavesDashboard";
import { ROLE_NAMES } from "@/lib/accessControl";
import { isAdminLeaveJourney as checkAdminLeaveJourney } from "@/lib/leaveAdminJourney";
import AddAdminLeaveModal from "./AddAdminLeaveModal";
import { apiService } from "@/services/apiService";
import { usePermission } from "@/hooks/usePermission";
import { useAuth } from "@/contexts/AuthContext";
import { isTeamSupervisor } from "@/lib/teamSupervisor";
import { toast } from "sonner";
import StorageImage from "@/components/common/StorageImage";
import PageBreadcrumb from "@/common/Breadcrumb/PageBreadcrumb";
import { isYmdInLeaveRangeDhaka, todayYmdDhaka } from "@/lib/utils/calendarDate";

function isApprovedLeaveActiveToday(row: any): boolean {
  const status = String(row?.status ?? "").toLowerCase();
  // Approved + pending count; rejected ignored.
  if (status !== "approved" && status !== "pending") return false;
  return isYmdInLeaveRangeDhaka(
    row.start_date,
    row.end_date,
    todayYmdDhaka()
  );
}

function normalizeCategoriesFromApi(raw: unknown): LeaveCategoryRef[] {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  return raw
    .map((r: any) => ({
      id: Number(r?.id),
      name: String(r?.name ?? "").trim(),
    }))
    .filter((c) => Number.isFinite(c.id) && c.name.length > 0)
    .sort((a, b) => a.name.localeCompare(b.name));
}

function deriveCategoriesFromRows(tableData: any[]): LeaveCategoryRef[] {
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

const ORG_WIDE_LEAVE_ROLES = [
  ROLE_NAMES.SUPER_ADMIN,
  ROLE_NAMES.TENANT_ADMIN,
  ROLE_NAMES.HR,
] as const;
const AdminLeavesMainArea = () => {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { hasAnyRole } = usePermission();
  const isTenantAdmin = hasAnyRole([ROLE_NAMES.TENANT_ADMIN]);
  const canViewOrgWideLeaves = hasAnyRole([...ORG_WIDE_LEAVE_ROLES]);
  const isLeaveTeamSupervisor = isTeamSupervisor(user);
  const showLeaveReportingFilter = canViewOrgWideLeaves || isLeaveTeamSupervisor;
  const adminLeaveJourneyUX = checkAdminLeaveJourney(hasAnyRole);

  const onLeaveToday = searchParams.get("onLeaveToday") === "1";

  const [modalOpen, setModalOpen] = useState(false);
  const [reportingScope, setReportingScope] = useState<"all" | "my_team">("all");
  const [tableData, setTableData] = useState<any[]>([]);
  const [leaveCategoriesFromApi, setLeaveCategoriesFromApi] = useState<LeaveCategoryRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [listFilters, setListFilters] = useState<TeamLeaveListFilters>(() => ({
    ...DEFAULT_TEAM_LEAVE_LIST_FILTERS,
    status: ["pending", "approved", "rejected"].includes(
      (searchParams.get("status") || "").toLowerCase(),
    )
      ? (searchParams.get("status") || "").toLowerCase()
      : "",
  }));
  const [teamsFromApi, setTeamsFromApi] = useState<TeamOption[]>([]);

  // Org-wide roles can filter by any team; supervisors see teams present in their rows.
  useEffect(() => {
    if (!canViewOrgWideLeaves) return;
    let alive = true;
    void (async () => {
      try {
        const res = await apiService.get("/tenant/departments");
        const list = Array.isArray(res) ? res : res?.data ?? [];
        if (!alive || !Array.isArray(list)) return;
        setTeamsFromApi(
          list
            .map((d: any) => ({ id: Number(d?.id), name: String(d?.name ?? "").trim() }))
            .filter((d: TeamOption) => Number.isFinite(d.id) && d.name)
            .sort((a: TeamOption, b: TeamOption) => a.name.localeCompare(b.name)),
        );
      } catch {
        /* fall back to teams found in rows */
      }
    })();
    return () => {
      alive = false;
    };
  }, [canViewOrgWideLeaves]);

  const initialRange = useMemo(() => defaultDashboardYearRangeYmd(), []);
  const [rangeStart, setRangeStart] = useState(initialRange.start);
  const [rangeEnd, setRangeEnd] = useState(initialRange.end);

  const dashboardYear = useMemo(() => {
    const y = Number(String(rangeStart).slice(0, 4));
    if (Number.isFinite(y) && y >= 1970 && y <= 2100) return y;
    return Number(todayYmdDhaka().slice(0, 4));
  }, [rangeStart]);

  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");
  const appliedAdminTodayDefault = useRef(false);

  useEffect(() => {
    if (appliedAdminTodayDefault.current) return;
    if (
      fromParam &&
      toParam &&
      /^\d{4}-\d{2}-\d{2}$/.test(fromParam) &&
      /^\d{4}-\d{2}-\d{2}$/.test(toParam)
    ) {
      appliedAdminTodayDefault.current = true;
      return;
    }
    if (onLeaveToday) {
      appliedAdminTodayDefault.current = true;
      return;
    }
    if (adminLeaveJourneyUX) {
      const t = todayYmdDhaka();
      setRangeStart(t);
      setRangeEnd(t);
    }
    appliedAdminTodayDefault.current = true;
  }, [fromParam, toParam, adminLeaveJourneyUX, onLeaveToday]);

  useEffect(() => {
    if (!fromParam || !toParam) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fromParam) || !/^\d{4}-\d{2}-\d{2}$/.test(toParam)) return;
    const lo = fromParam <= toParam ? fromParam : toParam;
    const hi = fromParam <= toParam ? toParam : fromParam;
    setRangeStart(lo);
    setRangeEnd(hi);
  }, [fromParam, toParam]);

  /** Rows after team / search / status / leave-type filters — feeds every widget on the page. */
  const visibleRows = useMemo(
    () => applyTeamLeaveListFilters(tableData || [], listFilters),
    [tableData, listFilters],
  );

  const teamOptions = useMemo(() => {
    const fromRows = teamsFromRows(tableData || []);
    if (teamsFromApi.length === 0) return fromRows;
    const ids = new Set(teamsFromApi.map((t) => t.id));
    return [...teamsFromApi, ...fromRows.filter((t) => !ids.has(t.id))];
  }, [teamsFromApi, tableData]);

  /** Employees present in the loaded rows (respects the team filter) — search suggestions. */
  const employeeOptions = useMemo(() => {
    const scoped = listFilters.department
      ? applyTeamLeaveListFilters(tableData || [], {
          ...DEFAULT_TEAM_LEAVE_LIST_FILTERS,
          department: listFilters.department,
        })
      : tableData || [];
    return employeesFromRows(scoped);
  }, [tableData, listFilters.department]);

  /** Normalised [lo, hi] so a reversed picker never empties the cards. */
  const [rangeLo, rangeHi] = useMemo(
    () => (rangeStart <= rangeEnd ? [rangeStart, rangeEnd] : [rangeEnd, rangeStart]),
    [rangeStart, rangeEnd],
  );

  const filteredTableData = useMemo(() => {
    const rows = visibleRows;
    if (onLeaveToday) {
      return rows.filter(isApprovedLeaveActiveToday);
    }
    return rows;
  }, [visibleRows, onLeaveToday]);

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
      filterRowsOverlappingDashboardRange(visibleRows, rangeLo, rangeHi, {
        excludeWorkFromHome: true,
      }),
    [visibleRows, rangeLo, rangeHi],
  );

  const categoryKpis = useMemo(() => {
    return leaveCategoriesExWfh.map((c) => ({
      id: c.id,
      name: c.name,
      daysInRange: sumApprovedDaysForCategoryInRange(dashboardRowsNoWfh, c.id, rangeLo, rangeHi),
    }));
  }, [leaveCategoriesExWfh, dashboardRowsNoWfh, rangeLo, rangeHi]);

  const pendingInRange = useMemo(
    () => pendingLeavesOverlappingRange(visibleRows, rangeLo, rangeHi, false).length,
    [visibleRows, rangeLo, rangeHi],
  );

  const periodLabel = useMemo(
    () => (rangeStart && rangeEnd ? formatDashboardPeriodLabel(rangeStart, rangeEnd) : "—"),
    [rangeStart, rangeEnd],
  );

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const effectiveScope =
        !canViewOrgWideLeaves && isLeaveTeamSupervisor ? "my_team" : reportingScope;
      const params = new URLSearchParams();
      params.set("year", String(dashboardYear));
      if (
        isTenantAdmin &&
        rangeStart &&
        rangeEnd &&
        /^\d{4}-\d{2}-\d{2}$/.test(rangeStart) &&
        /^\d{4}-\d{2}-\d{2}$/.test(rangeEnd)
      ) {
        const lo = rangeStart <= rangeEnd ? rangeStart : rangeEnd;
        const hi = rangeStart <= rangeEnd ? rangeEnd : rangeStart;
        params.set("from", lo);
        params.set("to", hi);
      }
      if (effectiveScope === "my_team") {
        params.set("reporting_scope", "my_team");
      }
      const result = await apiService.get(`/tenant/leaves/leave-data?${params.toString()}`);
      if (result.success) {
        setTableData(result.data.leave_requests);
        setLeaveCategoriesFromApi(normalizeCategoriesFromApi(result.data.leave_categories));
      }
    } catch (error: any) {
      console.error("Failed to fetch admin leave data:", error);
      toast.error(error?.message || "Failed to fetch admin leave data");
    } finally {
      setLoading(false);
    }
  }, [
    dashboardYear,
    reportingScope,
    canViewOrgWideLeaves,
    isLeaveTeamSupervisor,
    isTenantAdmin,
    rangeStart,
    rangeEnd,
  ]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  return (
    <>
      <div className="admin-leaves-page app__slide-wrapper w-full min-w-0 max-w-full">
        <div className="mb-6 min-w-0 space-y-4 sm:mb-8">
          <PageBreadcrumb wrapperClassName="mb-0" olClassName="breadcrumb flex items-center mb-0" />
          <div className="rounded-xl border border-slate-200 bg-white px-3 py-3 shadow-sm dark:border-slate-600 dark:bg-slate-900/90 sm:px-5 sm:py-4">
            <TeamLeaveDashboardFilters
              variant="inline"
              preset={isTenantAdmin ? "month-range" : "year"}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              onRangeChange={({ rangeStart: rs, rangeEnd: re }) => {
                setRangeStart(rs);
                setRangeEnd(re);
              }}
              reportingScopeFilter={
                showLeaveReportingFilter
                  ? {
                      value: reportingScope,
                      onChange: setReportingScope,
                      allowOrgWideChoice: canViewOrgWideLeaves,
                    }
                  : undefined
              }
            />
          </div>
          <TeamLeaveListFilterBar
            filters={listFilters}
            onChange={setListFilters}
            teams={teamOptions}
            categories={leaveCategories}
            employees={employeeOptions}
            hideTeam={!canViewOrgWideLeaves && teamOptions.length <= 1}
            resultCount={visibleRows.length}
            totalCount={(tableData || []).length}
          />
        </div>
        <div className="grid min-w-0 grid-cols-12 gap-x-4 gap-y-6 sm:gap-x-6">
          {onLeaveToday && !loading && filteredTableData.length > 0 && (
            <div className="col-span-12 mb-4">
              <div className="card__wrapper border border-primary/30 bg-primary/5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h5 className="card__heading-title mb-2">
                      On leave today ({filteredTableData.length})
                    </h5>
                    <p className="text-body dark:text-body-dark text-sm mb-3">
                      Approved and pending leave requests that include today&apos;s date. Open Team Leaves from the dashboard to see this list.
                    </p>
                    <ul className="space-y-2 max-h-[220px] overflow-y-auto">
                      {filteredTableData.map((row: any) => {
                        const name = row.employee?.first_name
                          ? `${row.employee.first_name} ${row.employee.last_name || ""}`.trim()
                          : row?.user?.name || "—";
                        const avatar =
                          row.employee?.avatar_url || row.avatar_url;
                        const type =
                          row.leave_category?.name || row.leaveType || "—";
                        return (
                          <li
                            key={row.id}
                            className="flex items-center gap-3 text-sm"
                          >
                            <StorageImage
                              src={avatar}
                              alt=""
                              width={36}
                              height={36}
                              className="rounded-full object-cover shrink-0"
                            />
                            <div>
                              <span className="font-medium text-heading block">
                                {name}
                              </span>
                              <span className="text-muted text-xs">{type}</span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                  <Link
                    href="/admin-leaves"
                    className="btn btn-outline-primary btn-sm shrink-0"
                  >
                    View all leave records
                  </Link>
                </div>
              </div>
            </div>
          )}
          {onLeaveToday &&
            !loading &&
            filteredTableData.length === 0 &&
            tableData.length > 0 && (
            <div className="col-span-12 mb-4">
              <div className="card__wrapper border border-borderLightest dark:border-borderLightest-dark">
                <p className="mb-2 text-body dark:text-body-dark">
                  No approved or pending leave requests include today&apos;s date.
                </p>
                <Link href="/admin-leaves" className="btn btn-outline-primary btn-sm">
                  View all leave records
                </Link>
              </div>
            </div>
          )}
          <>
            <TeamLeaveStatCards
              categories={categoryKpis}
              pendingCount={pendingInRange}
              periodLabel={periodLabel}
            />
            <div className="col-span-12 mb-6 min-w-0">
              <TeamLeaveUpcomingTable
                tableData={visibleRows}
                rangeStartYmd={rangeStart}
                rangeEndYmd={rangeEnd}
                adminLeaveJourneyUX={adminLeaveJourneyUX}
              />
            </div>
            <TeamLeavePendingPanel
              tableData={visibleRows}
              refetch={fetchData}
              rangeStartYmd={rangeStart}
              rangeEndYmd={rangeEnd}
              adminLeaveJourneyUX={adminLeaveJourneyUX}
            />
          </>
          <div className="col-span-12 min-w-0 pt-2">
            <h5 className="card__heading-title mb-3 text-center sm:mb-4">All leave requests</h5>
            <AdminLeaveTable
              data={filteredTableData}
              refetch={fetchData}
              adminLeaveJourneyUX={adminLeaveJourneyUX}
            />
          </div>
        </div>
        {modalOpen && (
          <AddAdminLeaveModal
            open={modalOpen}
            setOpen={setModalOpen}
            refetch={fetchData}
          />
        )}
      </div>
    </>
  );
};

export default AdminLeavesMainArea;
