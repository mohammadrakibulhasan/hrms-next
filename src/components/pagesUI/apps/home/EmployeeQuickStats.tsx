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

interface EmployeeQuickStatsProps {
    isCheckedInProp?: boolean;
    todayAttendanceProp?: any;
    refetchAttendance?: () => void;
}

const EmployeeQuickStats = ({ isCheckedInProp, todayAttendanceProp, refetchAttendance }: EmployeeQuickStatsProps) => {
    const { user } = useAuth();
    const [attendanceLoading, setAttendanceLoading] = useState(false);
    const [leaveStats, setLeaveStats] = useState<{ category: string; used: number; total: number }[]>([]);
    const [loadingStats, setLoadingStats] = useState(true);

    const fetchData = async () => {
        try {
            setLoadingStats(true);

            const [categoriesResponse, leaveDataResponse] = await Promise.all([
                apiService.get("/user/leave-categories/available"),
                apiService.get("/user/leave-data"),
            ]);

            const categories: ILeaveCategory[] = categoriesResponse?.success ? categoriesResponse.data : [];
            const leaveRequests: IEmployeeLeave[] = leaveDataResponse?.success ? leaveDataResponse.data.leave_requests : [];

            // Calculate Leave Stats
            const stats = categories.map(cat => {
                const used = leaveRequests
                    .filter(req => req.leave_category_id === cat.id && req.status === 'approved')
                    .reduce((sum, req) => sum + Number(req.total_days), 0);

                return {
                    category: cat.name,
                    used,
                    total: (cat as any).days_per_year || (cat as any).days || 0
                };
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

    const handleMarkAttendance = async (type: "clock_in" | "clock_out") => {
        setAttendanceLoading(true);
        try {
            const payload = {
                type: type,
                date: new Date().toLocaleDateString('en-CA'),
                time: new Date().toLocaleTimeString('en-GB', { hour12: false }),
            };

            const response = await apiService.post("/user/punch", payload);

            if (response.success) {
                toast.success(response?.message || `Successfully marked ${type === "clock_in" ? "Clock In" : "Clock Out"}!`);
                // Refresh data to update button state
                if (refetchAttendance) refetchAttendance();
            } else {
                toast.error(response?.message || `Failed to mark ${type === "clock_in" ? "Clock In" : "Clock Out"}!`);
            }
        } catch (error: any) {
            toast.error(error?.message || "An error occurred while marking attendance.");
        } finally {
            setAttendanceLoading(false);
        }
    };

    const userImage = user?.avatar_url || avatarImg.src;
    const isCheckedIn = isCheckedInProp ?? false;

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
                            <p className="text-gray-500 text-sm">
                                {isCheckedIn && todayAttendanceProp?.checkin_time
                                    ? `Clocked in at ${todayAttendanceProp.checkin_time}`
                                    : "Welcome to your dashboard"}
                            </p>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex items-center gap-3">
                        {!isCheckedIn ? (
                            <button
                                className="btn btn-primary btn-sm"
                                onClick={() => handleMarkAttendance("clock_in")}
                                disabled={attendanceLoading}
                            >
                                <i className="fa-light fa-clock mr-2"></i> Check In
                            </button>
                        ) : (
                            <button
                                className="btn btn-danger btn-sm"
                                onClick={() => handleMarkAttendance("clock_out")}
                                disabled={attendanceLoading}
                            >
                                <i className="fa-light fa-clock mr-2"></i> Check Out
                            </button>
                        )}

                        <Link href="/my-profile" className="btn btn-outline-secondary btn-sm">
                            View Profile
                        </Link>
                    </div>
                </div>

                <div className="border-t pt-4">
                    <h5 className="text-base font-semibold mb-3">Leave Balance</h5>
                    {loadingStats ? (
                        <p className="text-sm text-gray-500">Loading leave data...</p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {leaveStats.map((stat, index) => (
                                <div key={index} className="bg-gray-50 p-3 rounded-md">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-sm font-medium text-gray-700">{stat.category}</span>
                                        <span className="text-xs font-semibold text-gray-500">{stat.used} / {stat.total} Days</span>
                                    </div>
                                    <LinearProgress
                                        variant="determinate"
                                        value={Math.min((stat.used / stat.total) * 100, 100)}
                                        sx={{
                                            height: 6,
                                            borderRadius: 3,
                                            backgroundColor: '#e0e0e0',
                                            '& .MuiLinearProgress-bar': {
                                                backgroundColor: stat.used > stat.total ? '#ef4444' : '#3b82f6'
                                            }
                                        }}
                                    />
                                </div>
                            ))}
                            {leaveStats.length === 0 && (
                                <p className="text-sm text-gray-500">No leave categories found.</p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EmployeeQuickStats;
