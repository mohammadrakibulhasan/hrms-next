"use client";

import React, { useCallback, useMemo } from "react";
import DatePicker from "react-datepicker";
import {
  defaultDashboardMonthRangeYmd,
  defaultDashboardYearRangeYmd,
} from "@/lib/teamLeavesDashboard";
import { todayYmdDhaka } from "@/lib/utils/calendarDate";

export type TeamLeaveDashboardFiltersProps = {
  rangeStart: string;
  rangeEnd: string;
  onRangeChange: (next: { rangeStart: string; rangeEnd: string }) => void;
  /** `month-range`: date range picker (admin team leave). `year`: single calendar year (My Leaves). */
  preset?: "month-range" | "year";
};

/**
 * Fixed height for both controls (48px). Do not use `datepicker-style` here — global SCSS sets the wrapper to `h-[36px]`, which makes the input shorter than the button.
 */
const CONTROL_H = "h-12 min-h-[3rem] max-h-12";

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

  const yearSelectClassName = [
    CONTROL_H,
    "w-full rounded-lg border-2 border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 shadow-sm",
    "focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25",
    "dark:border-gray-300 dark:bg-white dark:text-gray-900 [color-scheme:light]",
    "sm:max-w-[min(100%,16rem)]",
  ].join(" ");

  if (preset === "year") {
    return (
      <div className="col-span-12 mb-4 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-600 dark:bg-slate-900/90">
        <div
          className="flex w-full flex-col gap-3 sm:flex-row sm:items-end sm:justify-end sm:gap-3"
          role="group"
          aria-label="Leave dashboard year"
        >
          <div className="flex w-full min-w-0 flex-col gap-1 sm:max-w-[min(100%,16rem)] sm:flex-initial">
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
                onRangeChange({ rangeStart: `${y}-01-01`, rangeEnd: `${y}-12-31` });
              }}
            >
              {yearOptions.map((y) => (
                <option key={y} className="bg-white text-gray-900" value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <button type="button" onClick={resetYear} className={resetButtonClassName}>
            This year
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="col-span-12 mb-4 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-600 dark:bg-slate-900/90">
      <div
        className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-end sm:gap-3"
        role="group"
        aria-label="Leave dashboard date range"
      >
        <label htmlFor="team-leave-range-input" className="sr-only">
          Date range
        </label>
        <div
          className={[
            "team-leave-dashboard-datepicker min-w-0 w-full sm:max-w-[min(100%,24rem)]",
            "[&_.react-datepicker-wrapper]:block [&_.react-datepicker-wrapper]:h-12 [&_.react-datepicker-wrapper]:min-h-[3rem] [&_.react-datepicker-wrapper]:max-h-12 [&_.react-datepicker-wrapper]:w-full",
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
            className={[
              CONTROL_H,
              "!mb-0 w-full rounded-lg border-2 border-slate-300 bg-white !px-3 text-sm font-medium leading-none text-slate-900 shadow-sm",
              "placeholder:text-slate-500 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25",
              "dark:border-slate-400 dark:bg-slate-800 dark:text-slate-50 dark:placeholder:text-slate-400 dark:focus:border-sky-500 dark:focus:ring-sky-500/30",
              "!py-0 box-border",
            ].join(" ")}
            wrapperClassName="block w-full"
            popperClassName="team-leave-dashboard-popper z-[1200]"
            popperProps={{ strategy: "fixed" }}
            monthsShown={1}
          />
        </div>
        <button type="button" onClick={resetMonth} className={resetButtonClassName}>
          This month
        </button>
      </div>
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
