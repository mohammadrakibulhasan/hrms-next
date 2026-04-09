"use client";
import React, { useEffect, useState, useCallback } from "react";
import SummarySingleCard from "@/components/common/SummarySingleCard";
import { apiService } from "@/services/apiService";
import { IEmployee } from "@/interface/employeeClient.interface";
import { useAuth } from "@/contexts/AuthContext";
import avatarImg from "../../../../../public/assets/images/avatar/avatar.png";

const ManagerDashboardStats = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        present: 0,
        absent: 0,
        onLeave: 0
    });
    const [subordinates, setSubordinates] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        if (!user?.id) return;
        try {
            setLoading(true);

            // 1. Fetch Subordinates
            const usersResponse = await apiService.get("/tenant/users");
            const allUsers: IEmployee[] = Array.isArray(usersResponse) ? usersResponse : (usersResponse?.data || []);
            // const mySubordinates = allUsers.filter(u => String(u.manager_id) === String(user.id));
            const mySubordinates = allUsers;

            // 2. Fetch Attendance for everyone (or dashboard summary)
            const attendanceResponse = await apiService.get("/tenant/attendance-dashboard");

            if (attendanceResponse.success) {
                const allAttendances = attendanceResponse.data.attendences;

                // Filter attendance for subordinates
                const subIds = new Set(mySubordinates.map(s => s.id));
                const subAttendances = allAttendances.filter((att: any) => subIds.has(att.user_id));

                // Get today's index (based on day of month)
                const today = new Date().getDate();

                let present = 0;
                let absent = 0;
                let onLeave = 0;

                const tableInfo = mySubordinates.map(sub => {
                    const attRecord = subAttendances.find((a: any) => a.user_id === sub.id);
                    // Today's status is likely at index today-1
                    const todayAtt = attRecord?.attendences?.[today - 1];
                    const status = (todayAtt?.status || 'absent').toLowerCase();

                    if (status === 'present' || status === 'late') present++;
                    else if (status === 'leave') onLeave++;
                    else absent++;

                    return {
                        id: sub.id,
                        name: sub.name || `${sub.first_name || ''} ${sub.last_name || ''}`.trim() || 'Unknown',
                        avatar: (sub as any).avatar_url || (typeof sub.image === 'string' ? sub.image : null) || avatarImg.src,
                        designation: (sub as any).designation?.name || (sub as any).position || 'Employee',
                        status: status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')
                    };
                });

                setStats({ present, absent, onLeave });
                setSubordinates(tableInfo);
            }

        } catch (error) {
            console.error("Failed to fetch manager stats", error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const cardsData = [
        {
            iconClass: "fa-regular fa-user-check",
            title: "Total Present",
            value: stats.present,
            description: "Team Members",
            isIncrease: true,
            colorClass: "text-green-500",
            href: "/admin-attendance",
        },
        {
            iconClass: "fa-regular fa-user-xmark",
            title: "Total Absent",
            value: stats.absent,
            description: "Not Checked In",
            isIncrease: false,
            colorClass: "text-red-500",
            href: "/admin-attendance",
        },
        {
            iconClass: "fa-regular fa-house-person-leave",
            title: "Total on Leave",
            value: stats.onLeave,
            description: "Approved Leaves",
            isIncrease: true,
            colorClass: "text-blue-500",
            href: "/admin-leaves?onLeaveToday=1",
        }
    ];

    if (loading) {
        return (
            <>
                {[0, 1, 2].map((i) => (
                    <div key={i} className="col-span-12 sm:col-span-6 xxl:col-span-4">
                        <div className="card__wrapper min-h-[120px]">
                            <div className="flex gap-4">
                                <div className="h-12 w-12 shrink-0 animate-pulse rounded-xl bg-bgLightest dark:bg-white/10" />
                                <div className="flex-1 space-y-2 pt-1">
                                    <div className="h-4 w-24 animate-pulse rounded bg-bgLightest dark:bg-white/10" />
                                    <div className="h-8 w-16 animate-pulse rounded bg-bgLightest dark:bg-white/10" />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </>
        );
    }
    if (subordinates.length === 0) return null;

    return (
        <>
            {cardsData.map((card, index) => (
                <div key={index} className="col-span-12 sm:col-span-6 xxl:col-span-4">
                    <SummarySingleCard {...card} />
                </div>
            ))}

            {/* <div className="col-span-12 mt-6">
                <div className="card__wrapper">
                    <h5 className="card__heading-title mb-4">Team Attendance Status</h5>
                    <div className="table__wrapper table-responsive">
                        <TableContainer component={Paper} elevation={0} sx={{ border: 'none' }}>
                            <Table sx={{ minWidth: 650 }}>
                                <TableHead>
                                    <TableRow sx={{ backgroundColor: '#f9fafb' }}>
                                        <TableCell sx={{ fontWeight: 600 }}>Employee</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>Designation</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>

                                    {subordinates.map((row) => (
                                        // console.log(row),
                                        <TableRow key={row.id} hover>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <Avatar src={getImageUrl(row.avatar) || "/assets/images/avatar/avatar.png"} sx={{ width: 32, height: 32 }} />
                                                    <span className="font-medium">{row.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>{row.designation}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${row.status === 'Present' || row.status === 'Late' ? 'bg-green-100 text-green-700' :
                                                        row.status === 'On leave' || row.status === 'Leave' ? 'bg-blue-100 text-blue-700' :
                                                            'bg-red-100 text-red-700'
                                                    }`}>
                                                    {row.status}
                                                </span>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </div>
                </div>
            </div> */}
        </>
    );
};

export default ManagerDashboardStats;
