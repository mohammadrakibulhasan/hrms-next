"use client";
import Link from 'next/link';
import React, { useEffect, useState, useCallback } from 'react';
import EmployeeAttendanceSummary from '../../hrm/employee-attendance/EmployeeAttendanceSummary';
import EmployeeAttendanceTable from '../../hrm/employee-attendance/EmployeeAttendanceTable';
import EmployeeAttendanceFilter from '../../hrm/employee-attendance/EmployeeAttendanceFilter';
import MarkAttendanceModal from './MarkAttendanceModal';
import { apiService } from '@/services/apiService';

const AttendanceLeaves = () => {
    const [openModal, setOpenModal] = useState(false);
    const [attendanceData, setAttendanceData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        month: "",
        year: ""
    });

    const fetchMyAttendance = useCallback(async (currentFilters = filters) => {
        try {
            setLoading(true);

            // Build query parameters for filtering
            const params = new URLSearchParams();
            if (currentFilters.month) params.append('month', currentFilters.month);
            if (currentFilters.year) params.append('year', currentFilters.year);

            const queryString = params.toString();

            // The user specified a PUT route for myAttendence
            // If filters exist, append them to the URL
            const endpoint = queryString
                ? `/user/my-attendence?${queryString}`
                : '/user/my-attendence';

            const response = await apiService.put(endpoint, {});
            console.log(response);
            if (response && response.success && response.data) {
                setAttendanceData(response.data);
            } else if (Array.isArray(response)) {
                setAttendanceData(response);
            }
        } catch (error) {
            console.error("Failed to fetch my attendance:", error);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchMyAttendance();
    }, [fetchMyAttendance]);

    const handleFilterChange = (newFilters: { month: string; year: string }) => {
        setFilters(newFilters);
        fetchMyAttendance(newFilters);
    };

    // Find today's attendance record
    const todayStr = new Date().toLocaleDateString('en-CA');
    const dayData = attendanceData.find(record => record.date === todayStr);
    const todayRecord = dayData?.attendance;

    return (
        <>
            <div className="app__slide-wrapper">
                <div className="breadcrumb__wrapper mb-[25px]">
                    <nav>
                        <ol className="breadcrumb flex items-center mb-0">
                            <li className="breadcrumb-item">
                                <Link href="/">Home</Link>
                            </li>
                            <li className="breadcrumb-item active" aria-current="page">
                                My Attendance
                            </li>
                        </ol>
                    </nav>
                    <div className="breadcrumb__btn">
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => setOpenModal(true)}
                        >
                            Mark Attendance
                        </button>
                    </div>
                </div>
                <EmployeeAttendanceFilter onFilterChange={handleFilterChange} />
                <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0">
                    {/* <EmployeeAttendanceSummary /> */}
                    <EmployeeAttendanceTable attendanceData={attendanceData} loading={loading} />
                </div>
            </div>
            <MarkAttendanceModal
                open={openModal}
                setOpen={setOpenModal}
                refetch={fetchMyAttendance}
                todayRecord={todayRecord}
            />
        </>
    );
};

export default AttendanceLeaves;
