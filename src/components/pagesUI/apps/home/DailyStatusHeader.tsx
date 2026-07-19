"use client";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNonWorkingDay } from "@/hooks/useNonWorkingDay";
import {
    formatAttendanceClock,
    getFirstCheckInOfDay,
    getLastCompletedCheckout,
    getOpenLog,
    sortLogsByStart,
} from "@/lib/todayAttendance";
import {
    formatDepartmentStartLabel,
    isCheckInLateVersusDepartment,
    wasCheckInLateVersusDepartment,
} from "@/lib/attendanceLateCheck";

interface DailyStatusHeaderProps {
    isCheckedIn?: boolean;
    attendanceData?: any;
    /** First attendance fetch has finished (so we do not infer “late” from the clock alone). */
    attendanceReady?: boolean;
}

function displayUserFirstName(user: ReturnType<typeof useAuth>["user"]): string {
    if (user?.first_name?.trim()) return user.first_name.trim();
    const n = user?.name;
    if (typeof n === "string" && n.trim()) return n.trim().split(/\s+/)[0] || "Employee";
    if (n && typeof n === "object" && "name" in n && typeof (n as { name?: string }).name === "string") {
        const s = (n as { name: string }).name.trim();
        return s.split(/\s+/)[0] || "Employee";
    }
    return "Employee";
}

const DailyStatusHeader = ({
    isCheckedIn,
    attendanceData,
    attendanceReady = false,
}: DailyStatusHeaderProps) => {
    const { user } = useAuth();
    const { isNonWorkingDay, isWeekend, isWeekendWorkException, weekendWorkDayTitle, publicHolidayTitle, loadingHolidays } =
        useNonWorkingDay();
    const [statusMessage, setStatusMessage] = useState({
        title: "Welcome back!",
        subTitle: "Have a productive day.",
        colorClass: "text-primary",
    });

    useEffect(() => {
        const setStatus = () => {
            if (!user) return;

            // Resolve public holidays before treating a weekday as a normal workday
            if (!isNonWorkingDay && loadingHolidays && !isWeekend) {
                return;
            }

            if (isWeekendWorkException) {
                setStatusMessage({
                    title: "Scheduled work day",
                    subTitle: weekendWorkDayTitle
                        ? `${weekendWorkDayTitle} — check-in is required today.`
                        : "Weekend work day — check-in is required today.",
                    colorClass: "text-amber-600 dark:text-amber-400",
                });
                return;
            }

            if (isNonWorkingDay) {
                if (publicHolidayTitle) {
                    if (isWeekend) {
                        setStatusMessage({
                            title: "Weekend & holiday",
                            subTitle: publicHolidayTitle,
                            colorClass: "text-violet-600 dark:text-violet-400",
                        });
                    } else {
                        setStatusMessage({
                            title: "Holiday",
                            subTitle: publicHolidayTitle,
                            colorClass: "text-violet-600 dark:text-violet-400",
                        });
                    }
                } else {
                    setStatusMessage({
                        title: "Weekend",
                        subTitle: "No regular workday — check-in is not required today.",
                        colorClass: "text-violet-600 dark:text-violet-400",
                    });
                }
                return;
            }

            const deptInTime = user?.effective_in_time ?? user?.department?.in_time;
            const firstName = displayUserFirstName(user);

            if (!attendanceReady) {
                setStatusMessage({
                    title: `Good morning, ${firstName}!`,
                    subTitle: "Loading your attendance for today…",
                    colorClass: "text-blue-600 dark:text-blue-400",
                });
                return;
            }

            if (isCheckedIn && attendanceData?.attendance) {
                const att = attendanceData.attendance;
                const logs = sortLogsByStart(att.logs);
                const openLog = getOpenLog(att.logs);
                const firstStart =
                    logs[0]?.start_time ?? getFirstCheckInOfDay(att) ?? openLog?.start_time ?? null;
                const displayClock = openLog?.start_time ?? firstStart;
                const subBase = displayClock
                    ? `You checked in at ${formatAttendanceClock(displayClock)}`
                    : "You are clocked in.";

                let subTitle = subBase;
                let colorClass = "text-green-600 dark:text-green-500";

                if (deptInTime?.trim() && firstStart) {
                    const late = wasCheckInLateVersusDepartment(firstStart, deptInTime);
                    const startLbl = formatDepartmentStartLabel(deptInTime);
                    if (late) {
                        subTitle = `${subBase} — late (after ${startLbl} start).`;
                        colorClass = "text-amber-600 dark:text-amber-400";
                    } else {
                        subTitle = `${subBase} — on time.`;
                    }
                }

                setStatusMessage({
                    title: "You are clocked in!",
                    subTitle,
                    colorClass,
                });
                return;
            }

            if (!isCheckedIn && attendanceData?.attendance) {
                const att = attendanceData.attendance;
                const lastOut = getLastCompletedCheckout(att.logs);
                const firstIn = getFirstCheckInOfDay(att);
                const parts: string[] = [];
                if (firstIn) {
                    parts.push(`Checked in at ${formatAttendanceClock(firstIn)}`);
                }
                if (lastOut) {
                    parts.push(`Checked out at ${formatAttendanceClock(lastOut)}`);
                }
                setStatusMessage({
                    title: "You're clocked out",
                    subTitle:
                        parts.length > 0
                            ? parts.join(" · ")
                            : "You can check in again when you return.",
                    colorClass: "text-blue-600 dark:text-blue-400",
                });
                return;
            }

            const now = new Date();
            const hasDeptDeadline = Boolean(deptInTime?.trim());
            const lateNow = hasDeptDeadline && isCheckInLateVersusDepartment(now, deptInTime);

            if (lateNow) {
                setStatusMessage({
                    title: "You are late!",
                    subTitle: hasDeptDeadline
                        ? `Please clock in as soon as possible. Expected from ${formatDepartmentStartLabel(deptInTime)}.`
                        : "Please clock in as soon as possible.",
                    colorClass: "text-red-500 dark:text-red-400",
                });
            } else {
                setStatusMessage({
                    title: `Good morning, ${firstName}!`,
                    subTitle: hasDeptDeadline
                        ? `Ready to start your day? Office hours from ${formatDepartmentStartLabel(deptInTime)}.`
                        : "Ready to start your day?",
                    colorClass: "text-blue-600 dark:text-blue-400",
                });
            }
        };

        setStatus();
    }, [
        user,
        isCheckedIn,
        attendanceData,
        attendanceReady,
        isNonWorkingDay,
        isWeekend,
        isWeekendWorkException,
        weekendWorkDayTitle,
        publicHolidayTitle,
        loadingHolidays,
    ]);

    return (
        <div className="col-span-12 mb-6 min-w-0">
            <div
                className={`card__wrapper p-4 sm:p-6 bg-white dark:bg-card-dark rounded-lg shadow-sm border-l-4 min-w-0 overflow-hidden ${
                    isWeekendWorkException
                        ? "border-amber-500 dark:border-amber-500/80"
                        : isNonWorkingDay
                          ? "border-violet-500 dark:border-violet-500/80"
                          : "border-primary"
                }`}
            >
                <div className="flex flex-col gap-2 min-w-0">
                    <h2
                        className={`text-xl sm:text-2xl font-bold break-words leading-tight ${statusMessage.colorClass}`}
                    >
                        {statusMessage.title}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-300 text-base sm:text-lg break-words leading-relaxed">
                        {statusMessage.subTitle}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default DailyStatusHeader;
