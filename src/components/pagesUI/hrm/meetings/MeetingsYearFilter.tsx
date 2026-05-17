"use client";

import React, { useMemo } from "react";
import { todayYmdDhaka } from "@/lib/utils/calendarDate";

type MeetingsYearFilterProps = {
  year: number;
  onYearChange: (year: number) => void;
};

const MeetingsYearFilter: React.FC<MeetingsYearFilterProps> = ({ year, onYearChange }) => {
  const currentYear = Number(todayYmdDhaka().slice(0, 4));

  const yearOptions = useMemo(() => {
    const out: number[] = [];
    for (let y = currentYear + 1; y >= currentYear - 10; y--) out.push(y);
    if (!out.includes(year)) {
      out.push(year);
      out.sort((a, b) => b - a);
    }
    return out;
  }, [currentYear, year]);

  const selectClassName = [
    "h-12 min-h-[3rem] max-h-12 w-full rounded-lg border-2 border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 shadow-sm",
    "focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25",
    "dark:border-gray-300 dark:bg-white dark:text-gray-900 [color-scheme:light]",
    "sm:max-w-[min(100%,10rem)]",
  ].join(" ");

  const resetClassName = [
    "h-12 min-h-[3rem] max-h-12 inline-flex w-full shrink-0 items-center justify-center rounded-lg border-2 border-primary bg-transparent px-5 text-sm font-semibold text-primary",
    "transition-colors hover:bg-primary/10 focus:outline-none focus:ring-2 focus:ring-primary/30",
    "dark:border-sky-400 dark:text-sky-300 dark:hover:bg-sky-500/10",
    "sm:w-auto sm:min-w-[7.75rem]",
  ].join(" ");

  return (
    <div
      className="mb-4 flex w-full min-w-0 flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-600 dark:bg-slate-900/90 sm:flex-row sm:items-end sm:justify-between sm:gap-4"
      role="group"
      aria-label="Meeting year filter"
    >
      <p className="text-sm text-slate-600 dark:text-slate-400 sm:pb-1">
        Showing meetings with start date in the selected calendar year.
      </p>
      <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-end sm:gap-3">
        <div className="flex w-full min-w-0 flex-col gap-1 sm:w-[min(100%,8.5rem)]">
          <label htmlFor="meetings-year-select" className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Year
          </label>
          <select
            id="meetings-year-select"
            className={selectClassName}
            value={year}
            onChange={(e) => {
              const y = Number(e.target.value);
              if (Number.isFinite(y)) onYearChange(y);
            }}
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className={resetClassName} onClick={() => onYearChange(currentYear)}>
          This year
        </button>
      </div>
    </div>
  );
};

export default MeetingsYearFilter;
