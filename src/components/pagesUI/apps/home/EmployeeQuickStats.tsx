"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiService } from "@/services/apiService";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import Avatar from '@mui/material/Avatar';
import { DEFAULT_AVATAR_SRC, resolveAvatarSrc } from "@/lib/utils/imageUrl";
import LinearProgress from '@mui/material/LinearProgress';
import { ILeaveCategory, IEmployeeLeave } from "@/interface/table.interface";
import {
    usedDaysForLeaveCategory,
    formatBalanceNumber,
    isHalfDayCategoryName,
    isCasualCategoryName,
    approvedHalfDaySummary,
  isCountedLeaveStatus,
} from "@/lib/leaveBalance";
import { useNonWorkingDay } from "@/hooks/useNonWorkingDay";
import { isCheckInLateVersusDepartment } from "@/lib/attendanceLateCheck";
import LateCheckInModal from "@/components/common/LateCheckInModal";
import {
    formatAttendanceClock,
    getFirstCheckInOfDay,
    getLastCompletedCheckout,
    getOpenLog,
    hasPriorCheckInToday,
    isAttendancePunchResponseOk,
    isIdempotentPunchMessage,
} from "@/lib/todayAttendance";
import { nowTimeHmsInDhaka, todayYmdDhaka } from "@/lib/utils/calendarDate";
import { isWorkFromHomeCategoryName } from "@/lib/teamLeavesDashboard";

interface EmployeeQuickStatsProps {
    isCheckedInProp?: boolean;
    todayAttendanceProp?: any;
    refetchAttendance?: () => void;
}

const EmployeeQuickStats = ({ isCheckedInProp, todayAttendanceProp, refetchAttendance }: EmployeeQuickStatsProps) => {
    const { user } = useAuth();
    const { isNonWorkingDay, isWeekend, isWeekendWorkException, weekendWorkDayTitle, publicHolidayTitle } =
        useNonWorkingDay();
    const [attendanceLoading, setAttendanceLoading] = useState(false);
    const [leaveStats, setLeaveStats] = useState<
        {
            category: string;
            used: number;
            total: number;
            remaining: number;
            entitlementCap: number;
            halfDayDetail?: string;
        }[]
    >([]);
    const [loadingStats, setLoadingStats] = useState(true);
    const [lateModalOpen, setLateModalOpen] = useState(false);

    const fetchData = async () => {
        try {
            setLoadingStats(true);

            const [categoriesResponse, leaveDataResponse] = await Promise.all([
                apiService.get("/user/leave-categories/available"),
                apiService.get("/user/leave-data"),
            ]);

            const categories: ILeaveCategory[] = categoriesResponse?.success ? categoriesResponse.data : [];
            const leaveRequests: IEmployeeLeave[] = leaveDataResponse?.success ? leaveDataResponse.data.leave_requests : [];

            // Approved + pending count as used; rejected ignored.
      const approved = leaveRequests.filter((req) => isCountedLeaveStatus(req.status));
            const halfDayYtd = approvedHalfDaySummary(approved);

            const stats = categories
                .filter(
                    (cat: ILeaveCategory) =>
                        !isHalfDayCategoryName(cat.name) && !isWorkFromHomeCategoryName(cat.name),
                )
                .map((cat: ILeaveCategory) => {
                    // API: days_per_year = this year's entitlement (pro rata); effective_policy = user's annual cap (override or category default).
                    const entitlementCap = cat.days_per_year ?? 0;
                    const policyTotal =
                        cat.effective_policy_days_per_year ??
                        cat.policy_days_per_year ??
                        entitlementCap;
                    const apiUsed = cat.used_days;
                    const apiRemaining = cat.remaining_days;

                    let row: {
                        category: string;
                        used: number;
                        total: number;
                        remaining: number;
                        entitlementCap: number;
                        halfDayDetail?: string;
                    };

                    if (apiUsed !== undefined && apiRemaining !== undefined) {
                        row = {
                            category: cat.name,
                            used: apiUsed,
                            total: policyTotal,
                            remaining: Math.max(0, apiRemaining ?? 0),
                            entitlementCap,
                        };
                    } else {
                        const used = usedDaysForLeaveCategory(approved, cat);
                        row = {
                            category: cat.name,
                            used,
                            total: policyTotal,
                            remaining: Math.max(0, entitlementCap - used),
                            entitlementCap,
                        };
                    }

                    if (isCasualCategoryName(cat.name) && halfDayYtd.requestCount > 0) {
                        const n = halfDayYtd.requestCount;
                        const eq = formatBalanceNumber(halfDayYtd.casualEquivalentDays);
                        row.halfDayDetail = `${n} half-day leave${n === 1 ? "" : "s"} this year → ${eq} casual day${halfDayYtd.casualEquivalentDays === 1 ? "" : "s"} from those`;
                    }

                    return row;
                });
            setLeaveStats(stats);

        } catch (error) {
            console.error("Error loading stats", error);
        } finally {
            setLoadingStats(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleMarkAttendance = async (
        type: "clock_in" | "clock_out",
        lateReason?: string,
    ) => {
        setAttendanceLoading(true);
        try {
            const payload: Record<string, string> = {
                type,
                date: todayYmdDhaka(),
                time: nowTimeHmsInDhaka(),
            };
            if (type === "clock_in" && lateReason?.trim()) {
                payload.late_reason = lateReason.trim();
            }

            const response = await apiService.post("/user/punch", payload);

            if (isAttendancePunchResponseOk(response)) {
                const msg = response?.message;
                setLateModalOpen(false);
                if (refetchAttendance) void refetchAttendance();
                if (!isIdempotentPunchMessage(type, msg)) {
                    toast.success(
                        msg ||
                            `Successfully marked ${type === "clock_in" ? "Clock In" : "Clock Out"}!`,
                    );
                }
            } else {
                toast.error(
                    response?.message ||
                        `Failed to mark ${type === "clock_in" ? "Clock In" : "Clock Out"}!`,
                );
            }
        } catch (error: any) {
            const status = error?.response?.status;
            const data = error?.response?.data;
            if (status === 422 && data?.errors?.requires_late_reason) {
                setLateModalOpen(true);
                toast.error(data?.message || "Please provide a reason for late check-in.");
            } else {
                toast.error(error?.message || "An error occurred while marking attendance.");
            }
        } finally {
            setAttendanceLoading(false);
        }
    };

    const userImage = resolveAvatarSrc(user?.avatar_url);
    const isCheckedIn = isCheckedInProp ?? false;
    const dayAttendance = todayAttendanceProp?.attendance;

    const onCheckInClick = () => {
        const now = new Date();
        const inTime = user?.effective_in_time ?? user?.department?.in_time;
        const skipLateModal = hasPriorCheckInToday(dayAttendance);
        if (!isNonWorkingDay && !skipLateModal && isCheckInLateVersusDepartment(now, inTime)) {
            setLateModalOpen(true);
            return;
        }
        void handleMarkAttendance("clock_in");
    };
    const openLog = getOpenLog(dayAttendance?.logs);
    const lastOutIso = getLastCompletedCheckout(dayAttendance?.logs);
    const firstInIso = getFirstCheckInOfDay(dayAttendance);
    /** Weekend/holiday & not clocked in → only profile link */
    const hidePunchButton = isNonWorkingDay && !isCheckedIn;

    /**
     * Grid at all breakpoints when two actions show: same row height for both cells.
     * Solid buttons use a transparent border so total box matches 1px outline buttons.
     */
    const actionRowClass = hidePunchButton
        ? "grid w-full grid-cols-1 gap-2 md:flex md:w-auto md:gap-3"
        : "grid w-full grid-cols-2 gap-2 md:grid md:w-auto md:grid-cols-2 md:gap-3";

    const actionBtnCore =
        "box-border !inline-flex !h-11 !max-h-11 !min-h-0 !py-0 w-full items-center justify-center gap-1.5 whitespace-nowrap px-3 text-center text-sm font-medium leading-none md:text-base md:font-normal";
    /** Matches outline button outer box (1px border) so heights align with `.btn-outline-secondary`. */
    const actionBtnSolid = `${actionBtnCore} border border-transparent`;

    const attendanceSubtitle = (() => {
        if (isWeekendWorkException) {
            return weekendWorkDayTitle
                ? `Scheduled work day: ${weekendWorkDayTitle}. Check-in is required.`
                : "Scheduled work day (weekend exception). Check-in is required.";
        }
        if (isNonWorkingDay) {
            if (publicHolidayTitle) {
                return isWeekend
                    ? `Weekend & holiday: ${publicHolidayTitle}. No check-in required.`
                    : `Public holiday: ${publicHolidayTitle}. No check-in required.`;
            }
            return "Today is your weekend. No check-in required.";
        }
        if (isCheckedIn && openLog) {
            return `Checked in at ${formatAttendanceClock(openLog.start_time)}`;
        }
        if (dayAttendance && (firstInIso || lastOutIso)) {
            const parts: string[] = [];
            if (firstInIso) {
                parts.push(`Checked in at ${formatAttendanceClock(firstInIso)}`);
            }
            if (lastOutIso) {
                parts.push(`Checked out at ${formatAttendanceClock(lastOutIso)}`);
            }
            return parts.join(" · ");
        }
        return "Welcome to your dashboard";
    })();

    return (
        <div className="card__wrapper mb-6 min-w-0 overflow-hidden">
            <div className="flex flex-col gap-6 min-w-0">
                {/* md+ only: avatar row beside buttons. Below md: stack so actions get full width (avoids clipped second button ~576–767px). */}
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-4">
                    {/* Profile Snapshot */}
                    <div className="flex min-w-0 flex-1 items-start gap-3 md:min-w-[12rem] md:gap-4">
                        <Avatar
                            src={userImage}
                            alt="Profile"
                            className="shrink-0"
                            sx={{ width: 56, height: 56 }}
                            imgProps={{
                                onError: (event) => {
                                    (event.currentTarget as HTMLImageElement).src = DEFAULT_AVATAR_SRC;
                                },
                            }}
                        />
                        <div className="min-w-0 flex-1">
                            <h4 className="card__title text-lg break-words">
                                {user?.first_name || user?.last_name
                                    ? `${user.first_name || ''} ${user.last_name || ''}`.trim()
                                    : (typeof user?.name === 'object' ? (user.name as any)?.name : user?.name) || 'User'}
                            </h4>
                            <p className="text-gray-500 dark:text-gray-400 text-sm break-words leading-relaxed mt-0.5">
                                {attendanceSubtitle}
                            </p>
                        </div>
                    </div>

                    {/* Quick Actions — full width when stacked; md+ natural width but min-w-0 so flex can shrink if needed */}
                    <div className={`w-full min-w-0 md:w-auto md:min-w-0 ${actionRowClass}`}>
                        {isNonWorkingDay ? (
                            isCheckedIn ? (
                                <button
                                    type="button"
                                    className={`btn btn-danger btn-sm ${actionBtnSolid}`}
                                    onClick={() => handleMarkAttendance("clock_out")}
                                    disabled={attendanceLoading}
                                >
                                    <i className="fa-light fa-clock shrink-0 md:mr-2" aria-hidden /> Check Out
                                </button>
                            ) : null
                        ) : !isCheckedIn ? (
                            <button
                                type="button"
                                className={`btn btn-primary btn-sm ${actionBtnSolid} max-md:whitespace-normal max-md:text-[12px]`}
                                onClick={onCheckInClick}
                                disabled={attendanceLoading}
                            >
                                <i className="fa-light fa-clock shrink-0 md:mr-2" aria-hidden />
                                Check In
                            </button>
                        ) : (
                            <button
                                type="button"
                                className={`btn btn-danger btn-sm ${actionBtnSolid}`}
                                onClick={() => handleMarkAttendance("clock_out")}
                                disabled={attendanceLoading}
                            >
                                <i className="fa-light fa-clock shrink-0 md:mr-2" aria-hidden /> Check Out
                            </button>
                        )}

                        <Link
                            href="/my-profile"
                            className={`btn btn-outline-secondary btn-sm ${actionBtnCore}`}
                        >
                            View Profile
                        </Link>
                    </div>
                </div>

                <div className="border-t border-gray-200 dark:border-border-dark pt-4 min-w-0">
                    <h5 className="text-base font-semibold mb-1 break-words">Leave Balance</h5>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 break-words leading-relaxed">
                        Half-day leave shares your casual balance (each half-day = 0.5 casual day).
                    </p>
                    {loadingStats ? (
                        <p className="text-sm text-gray-500">Loading leave data...</p>
                    ) : (
                        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-2 xxl:grid-cols-3 sm:gap-4">
                            {leaveStats.map((stat, index) => (
                                <div
                                    key={index}
                                    className="bg-gray-50 dark:bg-black/20 p-3 rounded-lg min-w-0 border border-gray-100/80 dark:border-border-dark"
                                >
                                    <div className="mb-2 flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                                        <span className="min-w-0 flex-1 pr-2 text-sm font-medium break-words text-gray-700 dark:text-gray-200">
                                            {stat.category}
                                        </span>
                                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 shrink-0 tabular-nums">
                                            {formatBalanceNumber(stat.used)} / {formatBalanceNumber(stat.total)} days
                                        </span>
                                    </div>
                                    <LinearProgress
                                        variant="determinate"
                                        value={
                                            stat.entitlementCap > 0
                                                ? Math.min((stat.used / stat.entitlementCap) * 100, 100)
                                                : 0
                                        }
                                        sx={{
                                            height: 6,
                                            borderRadius: 3,
                                            backgroundColor: '#e0e0e0',
                                            '& .MuiLinearProgress-bar': {
                                                backgroundColor:
                                                    stat.used > stat.entitlementCap ? '#ef4444' : '#3b82f6',
                                            },
                                        }}
                                    />
                                    {stat.entitlementCap < stat.total ? (
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 leading-snug break-words">
                                            Pro rata this year: {formatBalanceNumber(stat.entitlementCap)} days usable
                                            (policy {formatBalanceNumber(stat.total)} days/year after a full year).
                                        </p>
                                    ) : null}
                                    {stat.halfDayDetail ? (
                                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 leading-snug break-words">
                                            {stat.halfDayDetail}
                                        </p>
                                    ) : null}
                                </div>
                            ))}
                            {leaveStats.length === 0 && (
                                <p className="text-sm text-gray-500">No leave categories found.</p>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <LateCheckInModal
                open={lateModalOpen}
                onClose={() => !attendanceLoading && setLateModalOpen(false)}
                onConfirm={(reason) => void handleMarkAttendance("clock_in", reason)}
                loading={attendanceLoading}
                departmentInTime={user?.effective_in_time ?? user?.department?.in_time}
            />
        </div>
    );
};

export default EmployeeQuickStats;
