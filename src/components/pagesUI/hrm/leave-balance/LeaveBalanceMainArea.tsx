"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import LeaveBalanceTable from "./LeaveBalanceTable";
import { ILeaveCategory } from "@/interface/table.interface";
import { isWorkFromHomeCategoryName } from "@/lib/teamLeavesDashboard";
import {
    buildLeaveBalanceYearOptions,
    isHalfDayCategoryName,
    LEAVE_BALANCE_MONTH_OPTIONS,
} from "@/lib/leaveBalance";
import { usePermission } from "@/hooks/usePermission";
import { isAdminLeaveJourney } from "@/lib/leaveAdminJourney";
import { todayYmdDhaka } from "@/lib/utils/calendarDate";

const filterSelectClassName =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 [color-scheme:light] dark:border-gray-300 dark:bg-white dark:text-gray-900";

const LeaveBalanceMainArea = () => {
    const { hasAnyRole } = usePermission();
    const adminLeaveJourneyUX = isAdminLeaveJourney(hasAnyRole);
    const [loading, setLoading] = useState(true);
    const [tableData, setTableData] = useState<any[]>([]);
    const [categories, setCategories] = useState<ILeaveCategory[]>([]);
    const appliedDefaults = useRef(false);
    const [selectedYear, setSelectedYear] = useState(() => Number(todayYmdDhaka().slice(0, 4)));
    const [selectedMonth, setSelectedMonth] = useState("");

    useEffect(() => {
        if (appliedDefaults.current) return;
        appliedDefaults.current = true;
        if (adminLeaveJourneyUX) {
            setSelectedYear(Number(todayYmdDhaka().slice(0, 4)));
        }
    }, [adminLeaveJourneyUX]);

    const yearOptions = useMemo(() => buildLeaveBalanceYearOptions(selectedYear), [selectedYear]);

    const fetchData = useCallback(async (year: number, month: string) => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ year: String(year) });
            if (month) params.set("month", month);
            const summaryRes = await apiService.get(`/tenant/leave-balances/summary?${params.toString()}`);

            if (!summaryRes?.success || !summaryRes.data) {
                toast.error(summaryRes?.message || "Failed to fetch leave balance summary");
                setTableData([]);
                setCategories([]);
                return;
            }

            const { categories: headerCategories, rows, year: effectiveYear } = summaryRes.data;
            if (typeof effectiveYear === "number" && effectiveYear !== year) {
                setSelectedYear(effectiveYear);
            }
            const balanceCategories: ILeaveCategory[] = (headerCategories || []).map((c: { id: number; name: string }) => ({
                id: c.id,
                name: c.name,
                is_paid: true,
                requires_documentation: false,
                is_active: true,
            }));

            setCategories(
                balanceCategories.filter(
                    (cat) => !isWorkFromHomeCategoryName(cat.name) && !isHalfDayCategoryName(cat.name),
                ),
            );

            const processedData = (rows || []).map((row: { user: any; balances: { categoryId: number; used: number; total: number }[] }) => ({
                user: row.user,
                balances: row.balances.map((b) => ({
                    categoryId: b.categoryId,
                    used: b.used,
                    total: b.total,
                    remaining: Math.max(0, b.total - b.used),
                })),
            }));

            setTableData(processedData);
        } catch (error: any) {
            console.error("Failed to fetch data:", error);
            toast.error(error?.message || "Failed to fetch leave balance data");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchData(selectedYear, selectedMonth);
    }, [selectedYear, selectedMonth, fetchData]);

    return (
        <div className="app__slide-wrapper">
            <div className="breadcrumb__wrapper mb-[25px]">
                <nav>
                    <ol className="breadcrumb flex items-center mb-0">
                        <li className="breadcrumb-item">
                            <Link href="/">Home</Link>
                        </li>
                        <li className="breadcrumb-item active" aria-current="page">
                            Leave Balance
                        </li>
                    </ol>
                </nav>
            </div>

            <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0">
                <div className="col-span-12">
                    <div className="card__wrapper mb-4">
                        <div className="flex flex-wrap items-end justify-between gap-4">
                            <div className="min-w-0">
                                <h6 className="text-base font-semibold text-title dark:text-title-dark">Period filter</h6>
                                <p className="text-xs text-body dark:text-body-dark">
                                    Choose year and month. Used days reflect the selected period; totals are annual entitlements.
                                </p>
                            </div>
                            <div
                                className="flex w-full min-w-0 flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-end sm:justify-end"
                                role="group"
                                aria-label="Leave balance period"
                            >
                                <div className="w-full sm:w-[min(100%,11rem)]">
                                    <label
                                        className="mb-1 block text-sm font-medium text-gray-900 dark:text-gray-100"
                                        htmlFor="leave-balance-month"
                                    >
                                        Month
                                    </label>
                                    <select
                                        id="leave-balance-month"
                                        className={filterSelectClassName}
                                        value={selectedMonth}
                                        onChange={(e) => setSelectedMonth(e.target.value)}
                                    >
                                        {LEAVE_BALANCE_MONTH_OPTIONS.map((opt) => (
                                            <option key={opt.value || "all"} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="w-full sm:w-[min(100%,8.5rem)]">
                                    <label
                                        className="mb-1 block text-sm font-medium text-gray-900 dark:text-gray-100"
                                        htmlFor="leave-balance-year"
                                    >
                                        Year
                                    </label>
                                    <select
                                        id="leave-balance-year"
                                        className={filterSelectClassName}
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
                    </div>
                    <LeaveBalanceTable
                        data={tableData}
                        categories={categories}
                        loading={loading}
                        year={selectedYear}
                        month={selectedMonth}
                        adminLeaveJourneyUX={adminLeaveJourneyUX}
                    />
                </div>
            </div>
        </div>
    );
};

export default LeaveBalanceMainArea;
