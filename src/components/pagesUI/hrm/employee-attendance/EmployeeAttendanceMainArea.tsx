"use client";
import Breadcrumb from "@/common/Breadcrumb/breadcrumb";
import React, { useEffect, useState, useCallback } from "react";
import EmployeeAttendanceSummary from "./EmployeeAttendanceSummary";
import EmployeeAttendanceTable from "./EmployeeAttendanceTable";
import EmployeeAttendanceFilter from "./EmployeeAttendanceFilter";
import { apiService } from "@/services/apiService";
import { getDaysInMonth } from "@/lib/attendanceMonthUtils";

const getDefaultMyAttendanceFilters = () => {
  const n = new Date();
  return { month: String(n.getMonth() + 1), year: String(n.getFullYear()) };
};

const EmployeeAttendanceMainArea = () => {
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState(getDefaultMyAttendanceFilters);

  const fetchAttendanceData = useCallback(async (currentFilters = filters) => {
    setLoading(true);
    try {
      // Build query parameters
      const params = new URLSearchParams();
      if (currentFilters.month) params.append('month', currentFilters.month);
      if (currentFilters.year) params.append('year', currentFilters.year);

      const queryString = params.toString();
      const endpoint = queryString
        ? `/user/attendance-data?${queryString}`
        : "/user/attendance-data";

      const result = await apiService.get(endpoint);
      console.log("Employee Attendance Data:", result);

      if (result && result.data) {
        setAttendanceData(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch employee attendance data:", error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchAttendanceData();
  }, [fetchAttendanceData]);

  const handleFilterChange = (newFilters: { month: string; year: string }) => {
    setFilters(newFilters);
    fetchAttendanceData(newFilters);
  };

  return (
    <>
      <div className="app__slide-wrapper">
        <Breadcrumb breadTitle="Employee Attendance" subTitle="Home" />
        <EmployeeAttendanceFilter onFilterChange={handleFilterChange} />
        <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0">
          <EmployeeAttendanceSummary />
          <EmployeeAttendanceTable
            attendanceData={attendanceData}
            loading={loading}
            year={parseInt(filters.year, 10) || new Date().getFullYear()}
            month={parseInt(filters.month, 10) || new Date().getMonth() + 1}
            highlightFromDay={1}
            highlightToDay={getDaysInMonth(
              parseInt(filters.year, 10) || new Date().getFullYear(),
              parseInt(filters.month, 10) || new Date().getMonth() + 1,
            )}
          />
        </div>
      </div>
    </>
  );
};

export default EmployeeAttendanceMainArea;
