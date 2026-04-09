"use client";

import React from "react";
import IconButton from "@mui/material/IconButton";
import MoreVertIcon from "@mui/icons-material/MoreVert";

export type TeamLeaveCategoryKpi = {
  id: number;
  name: string;
  /** Approved leave days in the selected dashboard period. */
  daysInRange: number;
};

export type TeamLeaveStatCardsProps = {
  /** Active leave categories from the API (ordered by name). */
  categories: TeamLeaveCategoryKpi[];
  pendingCount: number;
  /** Shown next to the metric (e.g. selected date range label). */
  periodLabel: string;
};

const CARD_ACCENTS = [
  "border-sky-200/80 bg-sky-50/90 dark:border-sky-700/60 dark:bg-sky-950/30",
  "border-emerald-200/80 bg-emerald-50/90 dark:border-emerald-800/50 dark:bg-emerald-950/25",
  "border-violet-200/80 bg-violet-50/90 dark:border-violet-800/50 dark:bg-violet-950/25",
  "border-rose-200/80 bg-rose-50/90 dark:border-rose-800/50 dark:bg-rose-950/25",
  "border-cyan-200/80 bg-cyan-50/90 dark:border-cyan-800/50 dark:bg-cyan-950/25",
  "border-amber-200/80 bg-amber-50/90 dark:border-amber-800/50 dark:bg-amber-950/25",
  "border-indigo-200/80 bg-indigo-50/90 dark:border-indigo-800/50 dark:bg-indigo-950/25",
  "border-fuchsia-200/80 bg-fuchsia-50/90 dark:border-fuchsia-800/50 dark:bg-fuchsia-950/25",
];

const PENDING_ACCENT =
  "border-amber-200/80 bg-amber-50/90 dark:border-amber-800/50 dark:bg-amber-950/25";

const TeamLeaveStatCards: React.FC<TeamLeaveStatCardsProps> = ({ categories, pendingCount, periodLabel }) => {
  return (
    <div className="col-span-12 mb-6 grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {categories.map((c, index) => {
        const accent = CARD_ACCENTS[index % CARD_ACCENTS.length];
        return (
          <div
            key={c.id}
            className={`relative flex min-h-[120px] flex-col rounded-xl border px-4 pb-3 pt-3.5 shadow-sm transition dark:shadow-none ${accent}`}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="min-w-0 flex-1 break-words text-sm font-medium leading-snug text-slate-800 dark:text-slate-200">
                {c.name}
              </span>
              <IconButton
                size="small"
                aria-label="More"
                className="shrink-0 text-slate-500 hover:bg-slate-200/80 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-700/60 dark:hover:text-slate-100"
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
            </div>
            <div className="mt-auto flex flex-1 items-end justify-between gap-3">
              <span className="text-3xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white">
                {c.daysInRange}
              </span>
              <span className="max-w-[min(148px,48%)] shrink-0 text-right text-[10px] font-semibold leading-tight text-slate-600 dark:text-slate-300 sm:text-xs">
                {periodLabel}
              </span>
            </div>
          </div>
        );
      })}
      <div
        className={`relative flex min-h-[120px] flex-col rounded-xl border px-4 pb-3 pt-3.5 shadow-sm transition dark:shadow-none ${PENDING_ACCENT}`}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="min-w-0 flex-1 text-sm font-medium text-slate-800 dark:text-slate-200">Pending request</span>
          <IconButton
            size="small"
            aria-label="More"
            className="shrink-0 text-slate-500 hover:bg-slate-200/80 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-700/60 dark:hover:text-slate-100"
          >
            <MoreVertIcon fontSize="small" />
          </IconButton>
        </div>
        <div className="mt-auto flex flex-1 items-end justify-between gap-3">
          <span className="text-3xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white">
            {pendingCount}
          </span>
          <span className="max-w-[min(148px,48%)] shrink-0 text-right text-[10px] font-semibold leading-tight text-slate-600 dark:text-slate-300 sm:text-xs">
            {periodLabel}
          </span>
        </div>
      </div>
    </div>
  );
};

export default TeamLeaveStatCards;
