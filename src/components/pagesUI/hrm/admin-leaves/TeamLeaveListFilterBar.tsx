"use client";
import React, { useEffect, useState } from "react";
import {
  DEFAULT_TEAM_LEAVE_LIST_FILTERS,
  TeamLeaveListFilters,
  TeamOption,
  hasActiveTeamLeaveFilters,
} from "@/lib/teamLeaveListFilters";
import type { LeaveCategoryRef } from "@/lib/teamLeavesDashboard";

type Props = {
  filters: TeamLeaveListFilters;
  onChange: (next: TeamLeaveListFilters) => void;
  teams: TeamOption[];
  categories: LeaveCategoryRef[];
  /** Hide team select (e.g. a line manager whose reports are all in one team). */
  hideTeam?: boolean;
  resultCount?: number;
  totalCount?: number;
};

const CONTROL =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm " +
  "focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 " +
  "dark:border-slate-500 dark:bg-slate-800 dark:text-slate-50";

const LABEL = "mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300";

/** Team / search / status / leave-type filters for Team Leaves (same idea as Team Attendance). */
const TeamLeaveListFilterBar: React.FC<Props> = ({
  filters,
  onChange,
  teams,
  categories,
  hideTeam,
  resultCount,
  totalCount,
}) => {
  // Debounced search so typing stays smooth on large lists.
  const [searchDraft, setSearchDraft] = useState(filters.search);
  useEffect(() => setSearchDraft(filters.search), [filters.search]);
  useEffect(() => {
    if (searchDraft === filters.search) return;
    const t = setTimeout(() => onChange({ ...filters, search: searchDraft }), 250);
    return () => clearTimeout(t);
  }, [searchDraft, filters, onChange]);

  const set = (patch: Partial<TeamLeaveListFilters>) => onChange({ ...filters, ...patch });
  const active = hasActiveTeamLeaveFilters(filters);

  return (
    <div
      className="rounded-xl border border-slate-200 bg-white px-3 py-3 shadow-sm dark:border-slate-600 dark:bg-slate-900/90 sm:px-5 sm:py-4"
      role="search"
      aria-label="Filter team leaves"
    >
      <div className="grid grid-cols-12 items-end gap-3">
        <div className="col-span-12 md:col-span-4">
          <label htmlFor="team-leave-search" className={LABEL}>
            Search
          </label>
          <div className="relative">
            <input
              id="team-leave-search"
              type="search"
              className={`${CONTROL} pl-9`}
              placeholder="Name, email or employee ID"
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
            />
            <i className="fa-regular fa-magnifying-glass pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        {!hideTeam && (
          <div className="col-span-12 sm:col-span-6 md:col-span-3">
            <label htmlFor="team-leave-team" className={LABEL}>
              Team
            </label>
            <select
              id="team-leave-team"
              className={CONTROL}
              value={filters.department}
              onChange={(e) => set({ department: e.target.value })}
            >
              <option value="">All teams</option>
              {teams.map((t) => (
                <option key={t.id} value={String(t.id)}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className={`col-span-12 sm:col-span-6 ${hideTeam ? "md:col-span-3" : "md:col-span-2"}`}>
          <label htmlFor="team-leave-type" className={LABEL}>
            Leave type
          </label>
          <select
            id="team-leave-type"
            className={CONTROL}
            value={filters.leaveCategory}
            onChange={(e) => set({ leaveCategory: e.target.value })}
          >
            <option value="">All types</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className={`col-span-12 sm:col-span-6 ${hideTeam ? "md:col-span-3" : "md:col-span-2"}`}>
          <label htmlFor="team-leave-status" className={LABEL}>
            Status
          </label>
          <select
            id="team-leave-status"
            className={CONTROL}
            value={filters.status}
            onChange={(e) => set({ status: e.target.value })}
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="col-span-12 sm:col-span-6 md:col-span-1">
          <button
            type="button"
            className="btn btn-outline-primary h-11 w-full whitespace-nowrap"
            disabled={!active}
            onClick={() => {
              setSearchDraft("");
              onChange({ ...DEFAULT_TEAM_LEAVE_LIST_FILTERS });
            }}
          >
            Reset
          </button>
        </div>
      </div>

      {active && resultCount != null && totalCount != null && (
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
          Showing {resultCount} of {totalCount} leave request{totalCount === 1 ? "" : "s"}.
        </p>
      )}
    </div>
  );
};

export default TeamLeaveListFilterBar;
