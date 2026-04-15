"use client";
import React, { useEffect, useState } from "react";
import SummarySingleCard from "@/components/common/SummarySingleCard";
import { apiService } from "@/services/apiService";

const AdminStats = () => {
    const [stats, setStats] = useState({
        onTime: 0,
        checkedIn: 0,
        totalEmployees: 0,
        workFromHome: 0,
        pendingLeave: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                const attendanceResponse = await apiService.get("/tenant/attendance-dashboard");
                if (attendanceResponse?.success && attendanceResponse?.data?.counts) {
                    const c = attendanceResponse.data.counts;
                    setStats({
                        onTime: Number(c.total_present_on_time ?? 0) || 0,
                        checkedIn: Number(c.total_checked_in ?? 0) || 0,
                        totalEmployees: Number(c.total_employee ?? 0) || 0,
                        workFromHome: Number(c.total_work_from_home ?? 0) || 0,
                        pendingLeave: Number(c.pending_leave ?? 0) || 0,
                    });
                }
            } catch (error) {
                console.error("Failed to fetch admin stats", error);
            } finally {
                setLoading(false);
            }
        };

        void fetchStats();
    }, []);

    const presentFraction = loading ? "—" : `${stats.checkedIn}/${stats.totalEmployees}`;

    const cardsData = [
        {
            iconClass: "fa-regular fa-circle-check",
            title: "On time arrival",
            value: loading ? "—" : stats.onTime,
            href: "/admin-attendance",
        },
        {
            iconClass: "fa-regular fa-user-check",
            title: "Total present",
            value: presentFraction,
            href: "/admin-attendance",
        },
        {
            iconClass: "fa-regular fa-house-laptop",
            title: "Work from home",
            value: loading ? "—" : stats.workFromHome,
            href: "/admin-work-from-home",
        },
        {
            iconClass: "fa-regular fa-hourglass-half",
            title: "Pending requests",
            value: loading ? "—" : stats.pendingLeave,
            href: "/admin-leaves?status=pending",
        },
    ];

    /** Parent grid lives in `HomeMainArea` with `ManagerDashboardStats` — 3×2 at `lg+`. */
    const cellClass = "col-span-12 sm:col-span-6 lg:col-span-4";

    return (
        <>
            {cardsData.map((card, index) => (
                <div key={index} className={cellClass}>
                    <SummarySingleCard {...card} />
                </div>
            ))}
        </>
    );
};

export default AdminStats;
