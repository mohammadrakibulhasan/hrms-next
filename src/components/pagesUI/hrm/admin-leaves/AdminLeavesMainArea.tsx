"use client";
import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import AdminLeaveTable from "./AdminLeaveTable";
import TeamLeaveStatCards from "./TeamLeaveStatCards";
import TeamLeaveTrendChart from "./TeamLeaveTrendChart";
import TeamLeaveUpcomingTable from "./TeamLeaveUpcomingTable";
import TeamLeavePendingPanel from "./TeamLeavePendingPanel";
import TeamLeaveDashboardFilters from "./TeamLeaveDashboardFilters";
import {
  defaultDashboardYearRangeYmd,
  filterRowsByDashboardRange,
  formatDashboardPeriodLabel,
  isWorkFromHomeCategoryName,
  statusOf,
  sumApprovedDaysForCategoryInFilteredRows,
  type LeaveCategoryRef,
} from "@/lib/teamLeavesDashboard";
import { ROLE_NAMES } from "@/lib/accessControl";
import { isAdminLeaveJourney as checkAdminLeaveJourney } from "@/lib/leaveAdminJourney";
import AddAdminLeaveModal from "./AddAdminLeaveModal";
import { apiService } from "@/services/apiService";
import { usePermission } from "@/hooks/usePermission";
import { toast } from "sonner";
import { getImageUrl } from "@/lib/utils/imageUrl";
import { isYmdInLeaveRangeDhaka, todayYmdDhaka } from "@/lib/utils/calendarDate";
import Image from "next/image";

function isApprovedLeaveActiveToday(row: any): boolean {
  const status = String(row?.status ?? "").toLowerCase();
  if (status !== "approved") return false;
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
const SUPERVISOR_LEAVE_ROLES = ["Line Manager", "Team Lead"] as const;

const AdminLeavesMainArea = () => {
  const searchParams = useSearchParams();
  const { hasAnyRole } = usePermission();
  const isTenantAdmin = hasAnyRole([ROLE_NAMES.TENANT_ADMIN]);
  const canViewOrgWideLeaves = hasAnyRole([...ORG_WIDE_LEAVE_ROLES]);
  const isLeaveTeamSupervisor = hasAnyRole([...SUPERVISOR_LEAVE_ROLES]);
  const showLeaveReportingFilter = canViewOrgWideLeaves || isLeaveTeamSupervisor;
  const adminLeaveJourneyUX = checkAdminLeaveJourney(hasAnyRole);

  const onLeaveToday = searchParams.get("onLeaveToday") === "1";
  const statusFilter = (searchParams.get("status") || "").toLowerCase();

  const [modalOpen, setModalOpen] = useState(false);
  const [reportingScope, setReportingScope] = useState<"all" | "my_team">("all");
  const [tableData, setTableData] = useState<any[]>([]);
  const [leaveCategoriesFromApi, setLeaveCategoriesFromApi] = useState<LeaveCategoryRef[]>([]);
  const [loading, setLoading] = useState(true);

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

  const filteredTableData = useMemo(() => {
    const rows = tableData || [];
    if (statusFilter && ["pending", "approved", "rejected"].includes(statusFilter)) {
      return rows.filter(
        (row: any) => String(row?.status ?? "").toLowerCase() === statusFilter,
      );
    }
    if (onLeaveToday) {
      return rows.filter(isApprovedLeaveActiveToday);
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

  const trendApprovedRows = useMemo(
    () => dashboardRowsNoWfh.filter((r) => statusOf(r) === "approved"),
    [dashboardRowsNoWfh],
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
          <div className="breadcrumb__wrapper mb-0">
            <nav>
              <ol className="breadcrumb flex items-center mb-0">
                <li className="breadcrumb-item">
                  <Link href="/">Home</Link>
                </li>
                <li className="breadcrumb-item active" aria-current="page">
                  Leave Admin
                </li>
              </ol>
            </nav>
          </div>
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
                      Approved leave requests that include today&apos;s date. Open Team Leaves from the dashboard to see this list.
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
                            <Image
                              src={
                                getImageUrl(avatar) ||
                                "/assets/images/avatar/avatar.png"
                              }
                              alt=""
                              width={36}
                              height={36}
                              className="rounded-full object-cover shrink-0"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "/assets/images/avatar/avatar.png";
                              }}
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
                  No approved leave requests include today&apos;s date.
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
            <div className="col-span-12 mb-6 grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="min-w-0">
                <TeamLeaveTrendChart
                  tableData={trendApprovedRows}
                  leaveCategories={leaveCategoriesExWfh}
                  rangeStartYmd={rangeStart}
                  rangeEndYmd={rangeEnd}
                />
              </div>
              <div className="min-w-0">
                <TeamLeaveUpcomingTable
                  tableData={tableData}
                  rangeStartYmd={rangeStart}
                  rangeEndYmd={rangeEnd}
                  adminLeaveJourneyUX={adminLeaveJourneyUX}
                />
              </div>
            </div>
            <TeamLeavePendingPanel
              tableData={tableData}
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
