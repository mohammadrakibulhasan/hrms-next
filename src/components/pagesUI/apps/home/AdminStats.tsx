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
        attendanceToday: 0,
        onLeaveToday: 0,
        absentToday: 0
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
                    const joinDate = u.date_of_join ? new Date(u.date_of_join) : null;
                    return joinDate && joinDate >= thirtyDaysAgo;
                }).length;

                // Assuming status 'inactive' or existence of separation_date marks a leaver
                const leavers = users.filter(u => u.status === 'inactive' || (u.separation_date && new Date(u.separation_date) <= now)).length;


                // Fetch Attendance for today's stats
                const attendanceResponse = await apiService.get("/tenant/attendance-dashboard");
                let attendanceToday = 0;
                let onLeaveToday = 0;
                let absentToday = 0;

                if (attendanceResponse.success) {
                    const counts = attendanceResponse.data.counts;
                    attendanceToday = counts.total_present || 0;
                    onLeaveToday = counts.total_leaves || 0;
                    // Absent can be calculated or taken from counts if available
                    // The API structure seems to have total_employee, total_present, total_leaves
                    absentToday = counts.total_employee - attendanceToday - onLeaveToday;
                }

                setStats({
                    totalEmployees,
                    newJoiners,
                    leavers,
                    attendanceToday,
                    onLeaveToday,
                    absentToday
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
        //     iconClass: "fa-regular fa-user-check",
        //     title: "Present Today",
        //     value: stats.attendanceToday,
        //     description: "Employees present",
        //     isIncrease: true,
        //     colorClass: "text-green-500"
        // },
        // {
        //     iconClass: "fa-regular fa-user-xmark",
        //     title: "Absent Today",
        //     value: stats.absentToday,
        //     description: "Employees absent",
        //     isIncrease: false,
        //     colorClass: "text-red-500"
        // },
        // {
        //     iconClass: "fa-regular fa-house-person-leave",
        //     title: "On Leave",
        //     value: stats.onLeaveToday,
        //     description: "Approved leaves",
        //     isIncrease: true,
        //     colorClass: "text-blue-500"
        // }
    ];

    return (
        <div className="col-span-12 grid grid-cols-12 gap-x-5 mb-6">
            {cardsData.map((card, index) => (
                <div key={index} className="col-span-12 sm:col-span-6 xxl:col-span-4">
                    <SummarySingleCard {...card} />
                </div>
            ))}
        </div>
    );
};

export default AdminStats;
