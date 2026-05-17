"use client";

import React, { useCallback, useMemo } from "react";
import DatePicker from "react-datepicker";
import {
  dashboardRangeForYearMonth,
  defaultDashboardMonthRangeYmd,
  defaultDashboardYearRangeYmd,
  monthValueFromYearDashboardRange,
} from "@/lib/teamLeavesDashboard";
import { todayYmdDhaka } from "@/lib/utils/calendarDate";

export type TeamLeaveDashboardFiltersProps = {
  rangeStart: string;
  rangeEnd: string;
  onRangeChange: (next: { rangeStart: string; rangeEnd: string }) => void;
  /** `month-range`: date range picker (admin team leave). `year`: single calendar year (My Leaves). */
  preset?: "month-range" | "year";
  /**
   * `card`: bordered panel (default). `inline`: compact row for use beside breadcrumbs (Leave Admin).
   */
  variant?: "card" | "inline";
  /** Team leaves: All vs only line-manager reports (shown in year bar for admins / caption for supervisors). */
  reportingScopeFilter?: {
    value: "all" | "my_team";
    onChange: (value: "all" | "my_team") => void;
    allowOrgWideChoice: boolean;
  };
};

/**
 * Fixed height for both controls (48px). Do not use `datepicker-style` here — global SCSS sets the wrapper to `h-[36px]`, which makes the input shorter than the button.
 */
const CONTROL_H = "h-12 min-h-[3rem] max-h-12";

const DASHBOARD_MONTH_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "All Month" },
  { value: "1", label: "January" },
  { value: "2", label: "February" },
  { value: "3", label: "March" },
  { value: "4", label: "April" },
  { value: "5", label: "May" },
  { value: "6", label: "June" },
  { value: "7", label: "July" },
  { value: "8", label: "August" },
  { value: "9", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

function parseYmdToDate(ymd: string): Date | null {
  if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return null;
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function dateToYmd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function calendarYearFromRangeStart(rangeStart: string): number {
  const y = Number(String(rangeStart ?? "").slice(0, 4));
  if (Number.isFinite(y) && y >= 1900 && y <= 2100) return y;
  return Number(todayYmdDhaka().slice(0, 4));
}

const TeamLeaveDashboardFilters: React.FC<TeamLeaveDashboardFiltersProps> = ({
  rangeStart,
  rangeEnd,
  onRangeChange,
  preset = "month-range",
  variant = "card",
  reportingScopeFilter,
}) => {
  const startDate = useMemo(() => parseYmdToDate(rangeStart), [rangeStart]);
  const endDate = useMemo(() => parseYmdToDate(rangeEnd), [rangeEnd]);

  const selectedYear = useMemo(() => calendarYearFromRangeStart(rangeStart), [rangeStart]);

  const yearOptions = useMemo(() => {
    const nowY = Number(todayYmdDhaka().slice(0, 4));
    const out: number[] = [];
    for (let y = nowY + 1; y >= nowY - 10; y--) out.push(y);
    if (!out.includes(selectedYear)) {
      out.push(selectedYear);
      out.sort((a, b) => b - a);
    }
    return out;
  }, [selectedYear]);

  const handleRangeChange = useCallback(
    (dates: [Date | null, Date | null]) => {
      const [start, end] = dates;
      if (!start) return;
      const s = dateToYmd(start);
      if (!end) {
        onRangeChange({ rangeStart: s, rangeEnd: s });
        return;
      }
      const e = dateToYmd(end);
      const lo = s <= e ? s : e;
      const hi = s <= e ? e : s;
      onRangeChange({ rangeStart: lo, rangeEnd: hi });
    },
    [onRangeChange],
  );

  const resetMonth = useCallback(() => {
    const d = defaultDashboardMonthRangeYmd();
    onRangeChange({ rangeStart: d.start, rangeEnd: d.end });
  }, [onRangeChange]);

  const resetYear = useCallback(() => {
    const d = defaultDashboardYearRangeYmd();
    onRangeChange({ rangeStart: d.start, rangeEnd: d.end });
  }, [onRangeChange]);

  const selectedMonth = useMemo(
    () => monthValueFromYearDashboardRange(rangeStart, rangeEnd),
    [rangeStart, rangeEnd],
  );

  const applyYearMonth = useCallback(
    (year: number, monthValue: string) => {
      const m = monthValue ? Number(monthValue) : null;
      const { start, end } = dashboardRangeForYearMonth(year, m);
      onRangeChange({ rangeStart: start, rangeEnd: end });
    },
    [onRangeChange],
  );

  const yearSelectClassName = [
    CONTROL_H,
    "w-full rounded-lg border-2 border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 shadow-sm",
    "focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25",
    "dark:border-gray-300 dark:bg-white dark:text-gray-900 [color-scheme:light]",
    "sm:max-w-[min(100%,16rem)]",
  ].join(" ");

  const reportingScopeBlock =
    reportingScopeFilter ? (
      <div
        className={[
          "flex w-full flex-col gap-1 sm:flex-row sm:items-end sm:gap-2",
          variant === "inline" ? "sm:max-w-none lg:max-w-[min(100%,22rem)]" : "max-w-md",
        ].join(" ")}
        role="group"
        aria-label="Leave list scope"
      >
        {reportingScopeFilter.allowOrgWideChoice ? (
          <>
            <select
              id="team-leave-reporting-scope"
              className={yearSelectClassName}
              value={reportingScopeFilter.value}
              onChange={(e) =>
                reportingScopeFilter.onChange(e.target.value === "my_team" ? "my_team" : "all")
              }
            >
              <option value="all">All employees</option>
              <option value="my_team">Only team (my line reports)</option>
            </select>
          </>
        ) : (
          <p className="text-xs leading-snug text-slate-600 dark:text-slate-400">
            Showing only employees who have you as their line manager.
          </p>
        )}
      </div>
    ) : null;

  const datePickerRangeInputClass = [
    CONTROL_H,
    "!mb-0 w-full rounded-lg border-2 border-slate-300 bg-white !px-3 text-sm font-medium leading-none text-slate-900 shadow-sm",
    "placeholder:text-slate-500 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25",
    "dark:border-slate-400 dark:bg-slate-800 dark:text-slate-50 dark:placeholder:text-slate-400 dark:focus:border-sky-500 dark:focus:ring-sky-500/30",
    "!py-0 box-border",
  ].join(" ");

  const rangePickerShellClass =
    "[&_.react-datepicker-wrapper]:block [&_.react-datepicker-wrapper]:h-12 [&_.react-datepicker-wrapper]:min-h-[3rem] [&_.react-datepicker-wrapper]:max-h-12 [&_.react-datepicker-wrapper]:w-full";

  if (preset === "year") {
    const monthSelectBlock = (
      <div className="flex w-full min-w-0 flex-col gap-1 sm:w-[min(100%,10rem)] sm:shrink-0">
        <label
          htmlFor="team-leave-month-input"
          className="text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Month
        </label>
        <select
          id="team-leave-month-input"
          className={yearSelectClassName}
          value={selectedMonth}
          onChange={(e) => applyYearMonth(selectedYear, e.target.value)}
        >
          {DASHBOARD_MONTH_OPTIONS.map((opt) => (
            <option key={opt.value || "all"} className="bg-white text-gray-900" value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    );

    const yearSelectBlock = (
      <div className="flex w-full min-w-0 flex-col gap-1 sm:w-[min(100%,8.5rem)] sm:shrink-0">
        <label
          htmlFor="team-leave-year-input"
          className="text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Year
        </label>
        <select
          id="team-leave-year-input"
          className={yearSelectClassName}
          value={selectedYear}
          onChange={(e) => {
            const y = Number(e.target.value);
            if (!Number.isFinite(y)) return;
            applyYearMonth(y, selectedMonth);
          }}
        >
          {yearOptions.map((y) => (
            <option key={y} className="bg-white text-gray-900" value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>
    );

    const yearFilterControls = (
      <>
        {monthSelectBlock}
        {yearSelectBlock}
      </>
    );

    const yearBodyInline = (
      <div
        className={[
          "flex w-full min-w-0 flex-col gap-4",
          "lg:flex-row lg:items-end lg:justify-between lg:gap-6",
        ].join(" ")}
      >
        <div className="min-w-0 shrink-0 lg:max-w-[min(100%,22rem)]">{reportingScopeBlock}</div>
        <div
          className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end sm:justify-end sm:gap-3 lg:w-auto lg:shrink-0"
          role="group"
          aria-label="Leave dashboard period"
        >
          {yearFilterControls}
        </div>
      </div>
    );

    const yearBodyCard = (
      <div className="flex w-full min-w-0 flex-col gap-4">
        {reportingScopeBlock ? (
          <div className="w-full min-w-0">{reportingScopeBlock}</div>
        ) : null}
        <div
          className={[
            "flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end sm:justify-end sm:gap-3",
            reportingScopeBlock ? "border-t border-slate-200 pt-4 dark:border-slate-600" : "",
          ].join(" ")}
          role="group"
          aria-label="Dashboard period"
        >
          {yearFilterControls}
        </div>
      </div>
    );

    const yearBody = variant === "inline" ? yearBodyInline : yearBodyCard;

    if (variant === "inline") {
      return <div className="w-full min-w-0">{yearBody}</div>;
    }

    return (
      <div className="col-span-12 mb-4 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-600 dark:bg-slate-900/90">
        {yearBody}
      </div>
    );
  }

  const monthRangePicker = (
    <>
      <label htmlFor="team-leave-range-input" className="sr-only">
        Date range
      </label>
      <div
        className={[
          "team-leave-dashboard-datepicker min-w-0 w-full flex-1",
          variant === "inline" ? "max-w-full sm:max-w-[min(100%,22rem)]" : "sm:max-w-[min(100%,24rem)]",
          rangePickerShellClass,
        ].join(" ")}
      >
        <DatePicker
          id="team-leave-range-input"
          selectsRange
          startDate={startDate ?? undefined}
          endDate={endDate ?? undefined}
          onChange={handleRangeChange}
          shouldCloseOnSelect={false}
          showPopperArrow={false}
          dateFormat="dd/MM/yyyy"
          placeholderText="dd/mm/yyyy – dd/mm/yyyy"
          className={datePickerRangeInputClass}
          wrapperClassName="block w-full"
          popperClassName="team-leave-dashboard-popper z-[1200]"
          popperProps={{ strategy: "fixed" }}
          monthsShown={1}
        />
      </div>
    </>
  );

  const monthRangePresetButtons = (
    <div className="flex w-full shrink-0 flex-row flex-wrap items-center gap-2 sm:w-auto">
      <button type="button" onClick={resetMonth} className={resetButtonClassName}>
        This month
      </button>
      <button type="button" onClick={resetYear} className={resetButtonClassName}>
        This year
      </button>
    </div>
  );

  /** Date field + presets on one row; wraps only when the row is too narrow. */
  const monthRangeDateRow = (
    <div
      className="flex w-full min-w-0 flex-row flex-wrap items-end justify-end gap-2 sm:gap-3"
      role="group"
      aria-label="Leave dashboard date range"
    >
      {monthRangePicker}
      {monthRangePresetButtons}
    </div>
  );

  const monthRangeBody =
    variant === "inline" ? (
      reportingScopeBlock ? (
        <div className="flex w-full min-w-0 flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
          <div className="min-w-0 shrink-0 lg:max-w-[min(100%,22rem)]">{reportingScopeBlock}</div>
          <div className="flex min-w-0 w-full justify-end lg:flex-1">{monthRangeDateRow}</div>
        </div>
      ) : (
        monthRangeDateRow
      )
    ) : reportingScopeBlock ? (
      <div className="flex w-full flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-4">
        <div className="min-w-0 w-full max-w-md lg:max-w-[min(100%,22rem)]">{reportingScopeBlock}</div>
        <div className="flex min-w-0 w-full justify-end lg:flex-1">{monthRangeDateRow}</div>
      </div>
    ) : (
      monthRangeDateRow
    );

  if (variant === "inline") {
    return <div className="w-full min-w-0">{monthRangeBody}</div>;
  }

  return (
    <div className="col-span-12 mb-4 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-600 dark:bg-slate-900/90">
      {monthRangeBody}
    </div>
  );
};

const resetButtonClassName = [
  CONTROL_H,
  "inline-flex w-full shrink-0 items-center justify-center rounded-lg border-2 border-primary bg-transparent px-5 text-sm font-semibold text-primary",
  "transition-colors hover:bg-primary/10 focus:outline-none focus:ring-2 focus:ring-primary/30",
  "dark:border-sky-400 dark:text-sky-300 dark:hover:bg-sky-500/10 dark:focus:ring-sky-500/40",
  "sm:w-auto sm:min-w-[7.75rem]",
].join(" ");

export default TeamLeaveDashboardFilters;
