"use client";
import React, { useEffect, useState } from "react";
import SummarySingleCard from "@/components/common/SummarySingleCard";
import { apiService } from "@/services/apiService";
import { IEmployee } from "@/interface/employeeClient.interface";

const AdminStats = () => {
    const [stats, setStats] = useState({
        presentToday: 0,
        newJoinersToday: 0,
        pendingLeaveSubmittedToday: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                // Fetch Users for demographic stats
                const usersResponse = await apiService.get("/tenant/users");
                const users: IEmployee[] = Array.isArray(usersResponse) ? usersResponse : (usersResponse?.data || []);

                const todayStr = new Date().toLocaleDateString("en-CA");
                const newJoinersToday = users.filter((u) => {
                    if (!u.date_of_join) return false;
                    const joinDate = new Date(u.date_of_join);
                    if (Number.isNaN(joinDate.getTime())) return false;
                    return joinDate.toLocaleDateString("en-CA") === todayStr;
                }).length;

                let pendingLeaveSubmittedToday = 0;
                try {
                    const leaveDataRes = await apiService.get("/tenant/leaves/leave-data");
                    if (leaveDataRes?.success && leaveDataRes?.data?.count) {
                        const c = leaveDataRes.data.count as { pending_leave_submitted_today?: number };
                        pendingLeaveSubmittedToday =
                            Number(c.pending_leave_submitted_today ?? 0) || 0;
                    }
                } catch {
                    /* Missing view leave permission or network — leave at 0 */
                }

                const attendanceResponse = await apiService.get("/tenant/attendance-dashboard");
                let presentToday = 0;
                if (attendanceResponse.success) {
                    const counts = attendanceResponse.data.counts;
                    presentToday = counts.total_present || 0;
                }

                setStats({
                    presentToday,
                    newJoinersToday,
                    pendingLeaveSubmittedToday,
                });

            } catch (error) {
                console.error("Failed to fetch admin stats", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const cardsData = [
        {
            iconClass: "fa-regular fa-user-check",
            title: "Present Today",
            value: stats.presentToday,
            description: "Checked In Today",
            isIncrease: true,
            href: "/admin-attendance",
        },
        {
            iconClass: "fa-regular fa-user-plus",
            title: "New Joiners",
            value: stats.newJoinersToday,
            description: "Joined Today",
            isIncrease: true,
            percentageChange: stats.newJoinersToday > 0 ? "New" : "",
            href: "/employees",
        },
        {
            iconClass: "fa-regular fa-hourglass-half",
            title: "Pending Leave Count",
            value: stats.pendingLeaveSubmittedToday,
            description: "Submitted Today, Not Yet Approved",
            isIncrease: stats.pendingLeaveSubmittedToday > 0,
            href: "/admin-leaves?status=pending",
        },
    ];

    return (
        <div className="col-span-12 grid grid-cols-12 gap-x-4 gap-y-4 sm:gap-x-5 sm:gap-y-5">
            {cardsData.map((card, index) => (
                <div key={index} className="col-span-12 sm:col-span-6 xxl:col-span-4">
                    <SummarySingleCard {...card} />
                </div>
            ))}
        </div>
    );
};

export default AdminStats;
