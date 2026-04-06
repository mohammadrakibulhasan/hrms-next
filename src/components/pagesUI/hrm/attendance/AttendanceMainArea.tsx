"use client";
import Breadcrumb from "@/common/Breadcrumb/breadcrumb";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import AttendanceSummary from "./AttendanceSummary";
import AdminAttendanceTable from "./AdminAttendanceTable";
import AttendanceFilter, { TeamAttendanceFilters } from "./AttendanceFilter";
import AttendanceSummaryDetailModal, {
  type AttendanceSummaryDetailKind,
} from "./AttendanceSummaryDetailModal";
import { buildAttendanceSummaryDetailRows } from "./attendanceSummaryDetailRows";
import { apiService } from "@/services/apiService";
import { IAdminAttendance, IAttendanceSummary } from "@/interface/table.interface";

const getDefaultAttendanceFilters = (): TeamAttendanceFilters => {
  const n = new Date();
  return {
    month: String(n.getMonth() + 1),
    year: String(n.getFullYear()),
    department: "",
    search: "",
    day: String(n.getDate()),
  };
};

const AttendanceMainArea = () => {
  const [summaryData, setSummaryData] = useState<IAttendanceSummary | null>(null);
  const [tableData, setTableData] = useState<IAdminAttendance[]>([]);
  const [filters, setFilters] = useState(getDefaultAttendanceFilters);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailKind, setDetailKind] = useState<AttendanceSummaryDetailKind | null>(null);


  const fetchData = useCallback(async (currentFilters = filters) => {
    try {
      // Build query parameters
      const params = new URLSearchParams();
      if (currentFilters.month) params.append('month', currentFilters.month);
      if (currentFilters.year) params.append('year', currentFilters.year);
      if (currentFilters.department) params.append('department_id', currentFilters.department);
      if (currentFilters.search.trim()) params.append('search', currentFilters.search.trim());
      if (currentFilters.day) params.append('day', currentFilters.day);

      const queryString = params.toString();
      const endpoint = queryString
        ? `/tenant/attendance-dashboard?${queryString}`
        : "/tenant/attendance-dashboard";

      const result = await apiService.get(endpoint);
      if (result.success) {
        setSummaryData(result.data.counts);

        // Transform the API response to match the table structure
        // API returns attendences array with each employee having an attendences array
        const transformedData = result.data.attendences.map((employee: any) => {
          const employeeRow: any = {
            id: employee.user_id,
            name: employee.name,
            employee_id: employee.employee_id ?? null,
            email: employee.email ?? null,
            department: employee.department ?? null,
            employeeImg: employee.avatar_url || "/assets/images/avatar/avatar.png", // Default image if not available
            avatar_url: employee.avatar_url,
          };

          // Map each attendance record to date1, date2, etc.
          employee.attendences.forEach((att: any, index: number) => {
            // Use the status from the API, or determine based on attendance/holiday/leave
            let status = att.status;

            // Fix for data inconsistency: If user is marked absent but has a check-in time, mark as present
            // if (status === 'absent' && att.checkin_time) {
            //   status = 'present';
            // }

            // Map API status to display status (capitalize for useAttendanceHook)
            let displayStatus = "";
            switch (status) {
              case "present":
                displayStatus = "Present";
                break;
              case "absent":
                displayStatus = "Absent";
                break;
              case "holiday":
                displayStatus = "Day Off";
                break;
              case "leave":
                displayStatus = "On Leave";
                break;
              case "late":
                displayStatus = "Late";
                break;
              case "work_from_home":
                displayStatus = "WFH";
                break;
              case "half_day":
                displayStatus = "Half Day";
                break;
              case "weekend":
                displayStatus = "Holiday";
                break;
              case 'upcoming':
                displayStatus = "Upcoming";
                break;
              default:
                displayStatus = status || "";
            }

            // Determine the correct column index (date1, date2, etc.)
            // Logic:
            // 1. If att.date exists, use the day from the date (e.g., "2024-05-04" -> 4).
            // 2. If filtering by a specific day (filters.day), use that day.
            // 3. Fallback to index + 1 (original behavior), mainly for full-month views where array is sequential.
            let day = index + 1;
            if (att.date) {
               // Assuming att.date is a valid date string (e.g., YYYY-MM-DD or ISO)
               day = new Date(att.date).getDate();
            } else if (currentFilters.day) {
               day = parseInt(currentFilters.day, 10);
            }

            employeeRow[`date${day}`] = {
              status: displayStatus,
              checkIn: att.checkin_time,
              toString: () => displayStatus
            };
          });

          return employeeRow;
        });

        setTableData(transformedData);
      }
    } catch (error) {
      console.error("Failed to fetch attendance data:", error);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleFilterChange = (newFilters: TeamAttendanceFilters) => {
    setFilters(newFilters);
    fetchData(newFilters);
  };

  const selectedDay = useMemo(
    () => parseInt(filters.day, 10) || new Date().getDate(),
    [filters.day]
  );

  const detailDateLabel = useMemo(() => {
    const d = parseInt(filters.day, 10);
    const m = parseInt(filters.month, 10);
    const y = parseInt(filters.year, 10);
    if (!d || !m || !y) return "";
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, [filters.day, filters.month, filters.year]);

  const detailRows = useMemo(() => {
    if (!detailKind) return [];
    return buildAttendanceSummaryDetailRows(tableData, selectedDay, detailKind);
  }, [detailKind, tableData, selectedDay]);

  const openDetail = useCallback((kind: AttendanceSummaryDetailKind) => {
    setDetailKind(kind);
    setDetailOpen(true);
  }, []);

  const closeDetail = useCallback(() => {
    setDetailOpen(false);
    setDetailKind(null);
  }, []);

  return (
    <>
      <div className="app__slide-wrapper min-w-0">
        <Breadcrumb breadTitle="Attendance" subTitle="Home" />
        <AttendanceFilter onFilterChange={handleFilterChange} />
        <div className="grid min-w-0 grid-cols-12 gap-x-6 maxXs:gap-x-0">
          <AttendanceSummary data={summaryData} onOpenDetail={openDetail} />
          <AdminAttendanceTable data={tableData} />
        </div>
      </div>
      <AttendanceSummaryDetailModal
        open={detailOpen}
        onClose={closeDetail}
        kind={detailKind}
        dateLabel={detailDateLabel}
        rows={detailRows}
      />
    </>
  );
};

export default AttendanceMainArea;
