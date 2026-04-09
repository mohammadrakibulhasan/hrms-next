"use client";

import React from "react";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";

export type TeamLeaveSelectOption = { value: string; label: string };

export type TeamLeaveSelectProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: TeamLeaveSelectOption[];
  className?: string;
};

/**
 * Native select with clear border, padding, and chevron — reads better than floating-label MUI on dark dashboards.
 */
const TeamLeaveSelect: React.FC<TeamLeaveSelectProps> = ({
  id,
  label,
  value,
  onChange,
  options,
  className = "",
}) => {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-w-[170px] cursor-pointer appearance-none rounded-lg border-2 border-slate-300 bg-white py-2.5 pl-3 pr-10 text-sm font-medium text-slate-900 shadow-sm transition hover:border-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 dark:border-slate-500 dark:bg-slate-800 dark:text-slate-100 dark:shadow-inner dark:hover:border-slate-400 dark:focus:border-sky-500 dark:focus:ring-sky-500/30"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-0 flex w-9 items-center justify-center border-l border-slate-200 dark:border-slate-600">
          <KeyboardArrowDownIcon className="text-slate-600 dark:text-slate-300" sx={{ fontSize: 20 }} />
        </span>
      </div>
    </div>
  );
};

export default TeamLeaveSelect;
