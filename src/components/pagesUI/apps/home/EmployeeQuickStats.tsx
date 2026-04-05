"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiService } from "@/services/apiService";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import Avatar from '@mui/material/Avatar';
import avatarImg from '../../../../../public/assets/images/avatar/avatar.png'; // Fallback
import LinearProgress from '@mui/material/LinearProgress';
import { ILeaveCategory, IEmployeeLeave } from "@/interface/table.interface";
import {
    usedDaysForLeaveCategory,
    formatBalanceNumber,
    isHalfDayCategoryName,
    isCasualCategoryName,
    approvedHalfDaySummary,
} from "@/lib/leaveBalance";
import { useCompanyWeeklyHoliday } from "@/hooks/useCompanyWeeklyHoliday";
import { isCheckInLateVersusDepartment } from "@/lib/attendanceLateCheck";
import LateCheckInModal from "@/components/common/LateCheckInModal";
import {
    formatAttendanceClock,
    getFirstCheckInOfDay,
    getLastCompletedCheckout,
    getOpenLog,
    hasPriorCheckInToday,
    sortLogsByStart,
} from "@/lib/todayAttendance";

interface EmployeeQuickStatsProps {
    isCheckedInProp?: boolean;
    todayAttendanceProp?: any;
    refetchAttendance?: () => void;
}

const EmployeeQuickStats = ({ isCheckedInProp, todayAttendanceProp, refetchAttendance }: EmployeeQuickStatsProps) => {
    const { user } = useAuth();
    const isWeeklyHoliday = useCompanyWeeklyHoliday();
    const [attendanceLoading, setAttendanceLoading] = useState(false);
    const [leaveStats, setLeaveStats] = useState<
        { category: string; used: number; total: number; remaining: number; halfDayDetail?: string }[]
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

            const approved = leaveRequests.filter((req) => req.status === "approved");
            const halfDayYtd = approvedHalfDaySummary(approved);

            const stats = categories
                .filter((cat: ILeaveCategory) => !isHalfDayCategoryName(cat.name))
                .map((cat: ILeaveCategory) => {
                    const total = cat.days_per_year ?? 0;
                    const apiUsed = cat.used_days;
                    const apiRemaining = cat.remaining_days;

                    let row: {
                        category: string;
                        used: number;
                        total: number;
                        remaining: number;
                        halfDayDetail?: string;
                    };

                    if (apiUsed !== undefined && apiRemaining !== undefined) {
                        row = {
                            category: cat.name,
                            used: apiUsed,
                            total,
                            remaining: apiRemaining,
                        };
                    } else {
                        const used = usedDaysForLeaveCategory(approved, cat);
                        row = {
                            category: cat.name,
                            used,
                            total,
                            remaining: Math.max(0, total - used),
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
            const now = new Date();
            const payload: Record<string, string> = {
                type,
                date: now.toLocaleDateString("en-CA"),
                time: now.toLocaleTimeString("en-GB", { hour12: false }),
            };
            if (type === "clock_in" && lateReason?.trim()) {
                payload.late_reason = lateReason.trim();
            }

            const response = await apiService.post("/user/punch", payload);

            if (response.success) {
                toast.success(
                    response?.message ||
                        `Successfully marked ${type === "clock_in" ? "Clock In" : "Clock Out"}!`,
                );
                setLateModalOpen(false);
                if (refetchAttendance) refetchAttendance();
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

    const userImage = user?.avatar_url || avatarImg.src;
    const isCheckedIn = isCheckedInProp ?? false;
    const dayAttendance = todayAttendanceProp?.attendance;

    const onCheckInClick = () => {
        const now = new Date();
        const inTime = user?.department?.in_time;
        const skipLateModal = hasPriorCheckInToday(dayAttendance);
        if (!isWeeklyHoliday && !skipLateModal && isCheckInLateVersusDepartment(now, inTime)) {
            setLateModalOpen(true);
            return;
        }
        void handleMarkAttendance("clock_in");
    };
    const openLog = getOpenLog(dayAttendance?.logs);
    const lastOutIso = getLastCompletedCheckout(dayAttendance?.logs);
    const firstInIso = getFirstCheckInOfDay(dayAttendance);
    const sortedLogs = sortLogsByStart(dayAttendance?.logs);

    const attendanceSubtitle = (() => {
        if (isWeeklyHoliday) {
            return "Today is a company holiday (Friday/Saturday). No check-in required.";
        }
        if (isCheckedIn && openLog) {
            return `Clocked in at ${formatAttendanceClock(openLog.start_time)}`;
        }
        if (dayAttendance && (firstInIso || lastOutIso)) {
            const parts: string[] = [];
            if (firstInIso) {
                parts.push(`First in ${formatAttendanceClock(firstInIso)}`);
            }
            if (lastOutIso) {
                parts.push(`Last out ${formatAttendanceClock(lastOutIso)}`);
            }
            return parts.join(" · ");
        }
        return "Welcome to your dashboard";
    })();

    return (
        <div className="card__wrapper mb-6">
            <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between gap-4 flex-wrap">

                    {/* Profile Snapshot */}
                    <div className="flex items-center gap-4">
                        <Avatar
                            src={userImage}
                            alt="Profile"
                            sx={{ width: 56, height: 56 }}
                        />
                        <div>
                            <h4 className="card__title text-lg">
                                {user?.first_name || user?.last_name
                                    ? `${user.first_name || ''} ${user.last_name || ''}`.trim()
                                    : (typeof user?.name === 'object' ? (user.name as any)?.name : user?.name) || 'User'}
                            </h4>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">
                                {attendanceSubtitle}
                            </p>
                            {!isWeeklyHoliday && sortedLogs.length > 1 ? (
                                <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">
                                    {sortedLogs.length} check-in blocks today — use Check In / Check Out for each visit.
                                </p>
                            ) : null}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex items-center gap-3">
                        {!isWeeklyHoliday ? (
                            !isCheckedIn ? (
                                <button
                                    className="btn btn-primary btn-sm"
                                    onClick={onCheckInClick}
                                    disabled={attendanceLoading}
                                >
                                    <i className="fa-light fa-clock mr-2"></i>
                                    {dayAttendance ? "Check In again" : "Check In"}
                                </button>
                            ) : (
                                <button
                                    className="btn btn-danger btn-sm"
                                    onClick={() => handleMarkAttendance("clock_out")}
                                    disabled={attendanceLoading}
                                >
                                    <i className="fa-light fa-clock mr-2"></i> Check Out
                                </button>
                            )
                        ) : null}

                        <Link href="/my-profile" className="btn btn-outline-secondary btn-sm">
                            View Profile
                        </Link>
                    </div>
                </div>

                <div className="border-t pt-4">
                    <h5 className="text-base font-semibold mb-1">Leave Balance</h5>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                        Half-day leave shares your casual balance (each half-day = 0.5 casual day).
                    </p>
                    {loadingStats ? (
                        <p className="text-sm text-gray-500">Loading leave data...</p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {leaveStats.map((stat, index) => (
                                <div key={index} className="bg-gray-50 p-3 rounded-md">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-sm font-medium text-gray-700">{stat.category}</span>
                                        <span className="text-xs font-semibold text-gray-500">
                                            {formatBalanceNumber(stat.used)} / {formatBalanceNumber(stat.total)} days
                                        </span>
                                    </div>
                                    <LinearProgress
                                        variant="determinate"
                                        value={stat.total > 0 ? Math.min((stat.used / stat.total) * 100, 100) : 0}
                                        sx={{
                                            height: 6,
                                            borderRadius: 3,
                                            backgroundColor: '#e0e0e0',
                                            '& .MuiLinearProgress-bar': {
                                                backgroundColor: stat.used > stat.total ? '#ef4444' : '#3b82f6'
                                            }
                                        }}
                                    />
                                    {stat.halfDayDetail ? (
                                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 leading-snug">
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
                departmentInTime={user?.department?.in_time}
            />
        </div>
    );
};

export default EmployeeQuickStats;
