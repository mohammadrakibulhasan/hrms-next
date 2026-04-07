"use client";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNonWorkingDay } from "@/hooks/useNonWorkingDay";
import {
    formatAttendanceClock,
    getFirstCheckInOfDay,
    getLastCompletedCheckout,
    getOpenLog,
} from "@/lib/todayAttendance";

interface DailyStatusHeaderProps {
    isCheckedIn?: boolean;
    attendanceData?: any;
}

const DailyStatusHeader = ({ isCheckedIn, attendanceData }: DailyStatusHeaderProps) => {
    const { user } = useAuth();
    const { isNonWorkingDay, isWeekend, publicHolidayTitle, loadingHolidays } = useNonWorkingDay();
    const [statusMessage, setStatusMessage] = useState({
        title: "Welcome back!",
        subTitle: "Have a productive day.",
        colorClass: "text-primary"
    });

    useEffect(() => {
        const setStatus = () => {
            if (!isNonWorkingDay && loadingHolidays && !isWeekend) {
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

            if (isCheckedIn && attendanceData?.attendance) {
                const openLog = getOpenLog(attendanceData.attendance.logs);
                const sub = openLog
                    ? `You clocked in at ${formatAttendanceClock(openLog.start_time)}`
                    : attendanceData.checkin_time
                      ? `You clocked in at ${attendanceData.checkin_time}`
                      : "Have a productive day!";
                setStatusMessage({
                    title: "You are clocked in!",
                    subTitle: sub,
                    colorClass: "text-green-600"
                });
                return;
            }

            if (!isCheckedIn && attendanceData?.attendance) {
                const att = attendanceData.attendance;
                const lastOut = getLastCompletedCheckout(att.logs);
                const firstIn = getFirstCheckInOfDay(att);
                const parts: string[] = [];
                if (firstIn) {
                    parts.push(`First in ${formatAttendanceClock(firstIn)}`);
                }
                if (lastOut) {
                    parts.push(`Last out ${formatAttendanceClock(lastOut)}`);
                }
                setStatusMessage({
                    title: "You're clocked out",
                    subTitle:
                        parts.length > 0
                            ? parts.join(" · ")
                            : "You can check in again when you return.",
                    colorClass: "text-blue-600 dark:text-blue-400"
                });
                return;
            }

            const currentHour = new Date().getHours();
            if (currentHour >= 10) {
                setStatusMessage({
                    title: "You are late!",
                    subTitle: "Please clock in as soon as possible.",
                    colorClass: "text-red-500"
                });
            } else {
                setStatusMessage({
                    title: `Good Morning, ${user?.name || 'Employee'}!`,
                    subTitle: "Ready to start your day?",
                    colorClass: "text-blue-600"
                });
            }
        };

        if (user) {
            setStatus();
        }
    }, [user, isCheckedIn, attendanceData, isNonWorkingDay, isWeekend, publicHolidayTitle, loadingHolidays]);

    return (
        <div className="col-span-12 mb-6 min-w-0">
            <div
                className={`card__wrapper p-4 sm:p-6 bg-white dark:bg-card-dark rounded-lg shadow-sm border-l-4 min-w-0 overflow-hidden ${
                    isNonWorkingDay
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
