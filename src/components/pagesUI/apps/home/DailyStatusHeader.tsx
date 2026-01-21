"use client";
import React, { useEffect, useState } from "react";
import { apiService } from "@/services/apiService";
import { useAuth } from "@/contexts/AuthContext";

const DailyStatusHeader = () => {
    const { user } = useAuth();
    const [statusMessage, setStatusMessage] = useState({
        title: "Welcome back!",
        subTitle: "Have a productive day.",
        colorClass: "text-primary"
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                setLoading(true);
                const todayStr = new Date().toLocaleDateString('en-CA');

                // Check for attendance
                const attendanceResponse = await apiService.put('/user/my-attendence', {});
                const attendanceData = attendanceResponse?.data || [];
                const todayRecord = attendanceData.find((record: any) => record.date === todayStr);

                // Check for Leave - fetching from leave-data to see if there is an approved leave for today
                // This is a bit heavier, might want to optimize or just rely on attendance not being there + a flag
                // For now, let's implement basic attendance checks

                const currentHour = new Date().getHours();

                if (todayRecord?.attendance?.clock_in) {
                    setStatusMessage({
                        title: "You are clocked in!",
                        subTitle: `You clocked in at ${todayRecord.attendance.clock_in}`,
                        colorClass: "text-green-600"
                    });
                } else {
                    // Logic for "Late" - assuming 9 AM is start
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
                }

            } catch (error) {
                console.error("Failed to fetch daily status:", error);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchStatus();
        }
    }, [user]);

    return (
        <div className="col-span-12 mb-6">
            <div className="card__wrapper p-6 bg-white rounded-lg shadow-sm border-l-4 border-primary">
                <div className="flex flex-col">
                    <h2 className={`text-2xl font-bold mb-2 ${statusMessage.colorClass}`}>
                        {loading ? "Loading..." : statusMessage.title}
                    </h2>
                    <p className="text-gray-600 text-lg">
                        {loading ? "Checking status..." : statusMessage.subTitle}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default DailyStatusHeader;
