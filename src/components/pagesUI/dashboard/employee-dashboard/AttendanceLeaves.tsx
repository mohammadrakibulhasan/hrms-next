"use client";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import MarkAttendanceModal from "./MarkAttendanceModal";
import MyAttendanceCalendar from "./MyAttendanceCalendar";
import { apiService } from "@/services/apiService";

function currentMonthYear() {
  const n = new Date();
  return { month: String(n.getMonth() + 1), year: String(n.getFullYear()) };
}

const AttendanceLeaves = () => {
  const [openModal, setOpenModal] = useState(false);
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(currentMonthYear);

  const y = parseInt(filters.year, 10) || new Date().getFullYear();
  const m = parseInt(filters.month, 10) || 1;

  const fetchMyAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("month", filters.month);
      params.append("year", filters.year);
      const response = await apiService.put(`/user/my-attendence?${params.toString()}`, {});
      if (response?.success && response.data) {
        setAttendanceData(response.data);
      } else if (Array.isArray(response)) {
        setAttendanceData(response);
      } else {
        setAttendanceData([]);
      }
    } catch (error) {
      console.error("Failed to fetch my attendance:", error);
      setAttendanceData([]);
    } finally {
      setLoading(false);
    }
  }, [filters.month, filters.year]);

  useEffect(() => {
    fetchMyAttendance();
  }, [fetchMyAttendance]);

  const handleCalendarMonthChange = useCallback((year: number, month: number) => {
    setFilters((prev) => {
      if (prev.year === String(year) && prev.month === String(month)) return prev;
      return { year: String(year), month: String(month) };
    });
  }, []);

  const todayStr = new Date().toLocaleDateString("en-CA");
  const dayData = attendanceData.find((record) => record.date === todayStr);
  const todayRecord = dayData?.attendance;

  return (
    <>
      <div className="app__slide-wrapper min-w-0">
        <div className="breadcrumb__wrapper mb-[25px] flex flex-wrap items-center justify-between gap-3">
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
            <button type="button" className="btn btn-primary" onClick={() => setOpenModal(true)}>
              Mark Attendance
            </button>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-borderLightest bg-card/60 px-4 py-4 dark:border-white/10 dark:bg-card-dark/50 sm:px-6">
          <h1 className="text-xl font-semibold tracking-tight text-title dark:text-title-dark sm:text-2xl">
            My attendance report
          </h1>
          <p className="mt-1 text-sm text-muted">
            Click the month title in the calendar toolbar to jump to any month and year, or use the arrows. Switch
            Month, Week, or Day for different layouts. Click an attendance block for check-in details.
          </p>
        </div>

        <div className="grid min-w-0 grid-cols-12 gap-x-6 maxXs:gap-x-0">
          <MyAttendanceCalendar
            attendanceData={attendanceData}
            loading={loading}
            year={y}
            month={m}
            onMonthChange={handleCalendarMonthChange}
          />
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
