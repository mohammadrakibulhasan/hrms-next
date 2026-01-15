"use client";
import React, { useEffect, useState } from "react";
import SummarySingleCard from "@/components/common/SummarySingleCard";
import { apiService } from "@/services/apiService";
import { IEmployee } from "@/interface/employeeClient.interface";

const AdminStats = () => {
    const [stats, setStats] = useState({
        totalEmployees: 0,
        newJoiners: 0,
        leavers: 0,
        attendanceToday: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                // Fetch Users for demographic stats
                const usersResponse = await apiService.get("/tenant/users");
                const users: IEmployee[] = Array.isArray(usersResponse) ? usersResponse : (usersResponse?.data || []);

                const now = new Date();
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(now.getDate() - 30);

                const totalEmployees = users.length;
                const newJoiners = users.filter(u => {
                    const joinDate = u.joining_date ? new Date(u.joining_date) : null;
                    return joinDate && joinDate >= thirtyDaysAgo;
                }).length;

                // Assuming status 'inactive' or existence of separation_date marks a leaver
                const leavers = users.filter(u => u.status === 'inactive' || (u.separation_date && new Date(u.separation_date) <= now)).length;


                // Fetch Attendance for today's stats - relying on summary or calculating from daily records
                // Ideally this should be a dashboard summary endpoint, but we can verify attendance count if available
                let attendanceToday = 0;
                try {
                    const dateStr = new Date().toLocaleDateString('en-CA');
                    // Note: A "get all daily attendance" endpoint would be better, but we might rely on dashboard summary API if existing
                    const dashboardResponse = await apiService.get("/tenant/dashboard");
                    if (dashboardResponse?.data?.on_leave_employees !== undefined) {
                        // This is just mapping existing dashboard response as fallback
                        // We might need a better endpoint for "Present Today"
                    }
                    // Mocking present count or using dashboard "Total Employee" - "On Leave" as rough proxy if actual data missing
                    // But better to leave 0 or fetch from a dedicated report if essential. 
                    // Let's use what we have from dashboard api for now to supplement

                    // Or check for "attendance summary" 
                } catch (e) { console.error(e); }

                setStats({
                    totalEmployees,
                    newJoiners,
                    leavers,
                    attendanceToday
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
            iconClass: "fa-sharp fa-regular fa-users",
            title: "Total Employees",
            value: stats.totalEmployees,
            description: "Active Workforce",
            isIncrease: true,
        },
        {
            iconClass: "fa-regular fa-user-plus",
            title: "New Joiners",
            value: stats.newJoiners,
            description: "Last 30 Days",
            isIncrease: true,
            percentageChange: stats.newJoiners > 0 ? "New" : ""
        },
        {
            iconClass: "fa-regular fa-user-minus",
            title: "Left Company",
            value: stats.leavers,
            description: "Inactive / Left",
            isIncrease: false,
        },
        // {
        //     iconClass: "fa-regular fa-clock",
        //     title: "Attendance",
        //     value: stats.attendanceToday,
        //     description: "Present Today",
        //     isIncrease: true,
        // }
    ];

    return (
        <>
            {cardsData.map((card, index) => (
                <div key={index} className="col-span-12 sm:col-span-6 xxl:col-span-4">
                    <SummarySingleCard {...card} />
                </div>
            ))}
        </>
    );
};

export default AdminStats;
