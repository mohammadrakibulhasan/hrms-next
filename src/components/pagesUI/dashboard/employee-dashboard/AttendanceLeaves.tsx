"use client";
import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import DatePicker from "react-datepicker";
import EmployeeAttendanceTable from "../../hrm/employee-attendance/EmployeeAttendanceTable";
import MarkAttendanceModal from "./MarkAttendanceModal";
import AttendancePastelSummary from "../../hrm/attendance/AttendancePastelSummary";
import { apiService } from "@/services/apiService";
import { summarizeAttendanceGridRange } from "@/lib/attendanceRangeSummary";
import { buildMyAttendanceGridRow } from "@/lib/myAttendanceGrid";
import { clampDayToMonth, getDaysInMonth } from "@/lib/attendanceMonthUtils";
import type { IAttendanceSummary } from "@/interface/table.interface";

type MyAttendanceFilters = {
  month: string;
  year: string;
  highlightFromDay: string;
  highlightEndDay: string;
};

function defaultFilters(): MyAttendanceFilters {
  const n = new Date();
  const m = n.getMonth() + 1;
  const y = n.getFullYear();
  const last = getDaysInMonth(y, m);
  return {
    month: String(m),
    year: String(y),
    highlightFromDay: "1",
    highlightEndDay: String(last),
  };
}

function mergeFullMonthHighlight(base: MyAttendanceFilters): MyAttendanceFilters {
  const yy = parseInt(base.year, 10) || new Date().getFullYear();
  const mm = parseInt(base.month, 10) || 1;
  const last = getDaysInMonth(yy, mm);
  return { ...base, highlightFromDay: "1", highlightEndDay: String(last) };
}

const AttendanceLeaves = () => {
  const [openModal, setOpenModal] = useState(false);
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewTab, setViewTab] = useState<"summary" | "detail">("summary");
  const [filters, setFilters] = useState<MyAttendanceFilters>(() => defaultFilters());
  const [pendingLeave, setPendingLeave] = useState(0);

  const y = parseInt(filters.year, 10) || new Date().getFullYear();
  const m = parseInt(filters.month, 10) || 1;
  const lastDay = getDaysInMonth(y, m);

  const hf = clampDayToMonth(parseInt(filters.highlightFromDay, 10) || 1, y, m);
  const ht =
    filters.highlightEndDay === ""
      ? hf
      : clampDayToMonth(parseInt(filters.highlightEndDay, 10) || hf, y, m);

  const gridRow = useMemo(
    () => (attendanceData.length ? [buildMyAttendanceGridRow(attendanceData, y, m)] : []),
    [attendanceData, y, m],
  );

  const daysInRange = Math.max(1, Math.max(hf, ht) - Math.min(hf, ht) + 1);

  const summaryData: IAttendanceSummary | null = useMemo(() => {
    if (!gridRow.length) return null;
    return summarizeAttendanceGridRange(
      gridRow,
      Math.min(hf, ht),
      Math.max(hf, ht),
      daysInRange,
      pendingLeave,
    );
  }, [gridRow, hf, ht, daysInRange, pendingLeave]);

  const fetchMyAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.month) params.append("month", filters.month);
      if (filters.year) params.append("year", filters.year);
      const qs = params.toString();
      const endpoint = qs ? `/user/my-attendence?${qs}` : "/user/my-attendence";
      const response = await apiService.put(endpoint, {});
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

  useEffect(() => {
    apiService
      .get("/user/leave-data")
      .then((res: any) => {
        const c = res?.data?.count?.pending_leave;
        setPendingLeave(typeof c === "number" ? c : 0);
      })
      .catch(() => setPendingLeave(0));
  }, []);

  const rangeStart = useMemo(
    () =>
      new Date(
        y,
        m - 1,
        Math.min(Math.max(1, parseInt(filters.highlightFromDay, 10) || 1), lastDay),
      ),
    [y, m, lastDay, filters.highlightFromDay],
  );

  const rangeEnd = useMemo(() => {
    if (filters.highlightEndDay === "") return null;
    return new Date(
      y,
      m - 1,
      Math.min(Math.max(1, parseInt(filters.highlightEndDay, 10) || 1), lastDay),
    );
  }, [y, m, lastDay, filters.highlightEndDay]);

  const handleRangeChange = (dates: [Date | null, Date | null]) => {
    const [start, end] = dates;
    if (!start) return;
    const ny = start.getFullYear();
    const nm = start.getMonth() + 1;
    const ld = getDaysInMonth(ny, nm);

    if (end === null) {
      const d = Math.min(Math.max(1, start.getDate()), ld);
      setFilters((prev) => ({
        ...prev,
        month: String(nm),
        year: String(ny),
        highlightFromDay: String(d),
        highlightEndDay: "",
      }));
      return;
    }

    let d1 = start.getDate();
    let d2 = end.getDate();
    if (end.getFullYear() !== ny || end.getMonth() + 1 !== nm) {
      d2 = ld;
    }
    d1 = Math.min(Math.max(1, d1), ld);
    d2 = Math.min(Math.max(1, d2), ld);
    const lo = Math.min(d1, d2);
    const hi = Math.max(d1, d2);
    setFilters((prev) => ({
      ...prev,
      month: String(nm),
      year: String(ny),
      highlightFromDay: String(lo),
      highlightEndDay: String(hi),
    }));
  };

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
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-xl font-semibold tracking-tight text-title dark:text-title-dark sm:text-2xl">
                My attendance report
              </h1>
              <p className="mt-1 text-sm text-muted">
                Use the date picker to choose the month and the days to highlight; the grid always shows that full
                month. Summary totals use the highlighted days only.
              </p>
            </div>
            <div
              className="inline-flex shrink-0 rounded-lg border border-borderLightest bg-bgLightest/80 p-1 dark:border-white/10 dark:bg-white/5"
              role="tablist"
              aria-label="Report view"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewTab === "summary"}
                className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                  viewTab === "summary"
                    ? "bg-white text-primary shadow-sm dark:bg-card-dark dark:text-sky-300"
                    : "text-muted hover:text-title dark:hover:text-title-dark"
                }`}
                onClick={() => setViewTab("summary")}
              >
                Summary
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewTab === "detail"}
                className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                  viewTab === "detail"
                    ? "bg-white text-primary shadow-sm dark:bg-card-dark dark:text-sky-300"
                    : "text-muted hover:text-title dark:hover:text-title-dark"
                }`}
                onClick={() => setViewTab("detail")}
              >
                Detail
              </button>
            </div>
          </div>
        </div>

        <div className="card__wrapper mb-4 px-4 py-4 sm:px-5">
          <span className="mb-1 block text-xs font-medium text-muted">Month and days to highlight</span>
          <div className="datepicker-style w-full">
            <DatePicker
              selectsRange
              startDate={rangeStart}
              endDate={rangeEnd}
              onChange={handleRangeChange}
              shouldCloseOnSelect={false}
              showPopperArrow={false}
              dateFormat="dd/MM/yyyy"
              placeholderText="Click start date, then end date"
              className="w-full"
              wrapperClassName="w-full block"
              popperClassName="attendance-datepicker-popper"
              popperProps={{ strategy: "fixed" }}
            />
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-12 gap-x-6 maxXs:gap-x-0">
          {viewTab === "summary" ? (
            <div className="col-span-12">
              <AttendancePastelSummary
                data={summaryData}
                percentBasisLabel="of days in range"
                pendingLeaveHref="/my-leaves"
              />
            </div>
          ) : (
            <EmployeeAttendanceTable
              attendanceData={attendanceData}
              loading={loading}
              year={y}
              month={m}
              highlightFromDay={Math.min(hf, ht)}
              highlightToDay={Math.max(hf, ht)}
            />
          )}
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
