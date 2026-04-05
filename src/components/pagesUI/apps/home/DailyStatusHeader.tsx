"use client";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useCompanyWeeklyHoliday } from "@/hooks/useCompanyWeeklyHoliday";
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
    const isWeeklyHoliday = useCompanyWeeklyHoliday();
    const [statusMessage, setStatusMessage] = useState({
        title: "Welcome back!",
        subTitle: "Have a productive day.",
        colorClass: "text-primary"
    });

    useEffect(() => {
        const setStatus = () => {
            if (isWeeklyHoliday) {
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
    }, [user, isCheckedIn, attendanceData, isWeeklyHoliday]);

    if (isWeeklyHoliday) {
        return null;
    }

    return (
        <div className="col-span-12 mb-6">
            <div className="card__wrapper p-6 bg-white rounded-lg shadow-sm border-l-4 border-primary">
                <div className="flex flex-col">
                    <h2 className={`text-2xl font-bold mb-2 ${statusMessage.colorClass}`}>
                        {statusMessage.title}
                    </h2>
                    <p className="text-gray-600 text-lg">
                        {statusMessage.subTitle}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default DailyStatusHeader;
