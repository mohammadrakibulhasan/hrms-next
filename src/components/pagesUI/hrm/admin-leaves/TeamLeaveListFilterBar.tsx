"use client";
import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  DEFAULT_TEAM_LEAVE_LIST_FILTERS,
  EmployeeOption,
  TeamLeaveListFilters,
  TeamOption,
  hasActiveTeamLeaveFilters,
  matchEmployees,
} from "@/lib/teamLeaveListFilters";
import type { LeaveCategoryRef } from "@/lib/teamLeavesDashboard";

type Props = {
  filters: TeamLeaveListFilters;
  onChange: (next: TeamLeaveListFilters) => void;
  teams: TeamOption[];
  categories: LeaveCategoryRef[];
  /** Employees for the search suggestions (pick one to filter to that person exactly). */
  employees?: EmployeeOption[];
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
  employees = [],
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

  // ── Search + select (combobox) ─────────────────────────────────────────────
  const listboxId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const selectedEmployee = useMemo(
    () => (filters.employee ? employees.find((e) => String(e.id) === filters.employee) : undefined),
    [employees, filters.employee],
  );
  const suggestions = useMemo(() => matchEmployees(employees, searchDraft, 8), [employees, searchDraft]);

  useEffect(() => setHighlight(0), [searchDraft]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const pickEmployee = (emp: EmployeeOption) => {
    setSearchDraft(emp.name);
    setOpen(false);
    onChange({ ...filters, search: emp.name, employee: String(emp.id) });
  };

  const clearSearch = () => {
    setSearchDraft("");
    setOpen(false);
    onChange({ ...filters, search: "", employee: "" });
  };

  const onSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setHighlight((h) => Math.min(h + 1, Math.max(suggestions.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      if (open && suggestions[highlight]) {
        e.preventDefault();
        pickEmployee(suggestions[highlight]);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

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
          <div className="relative" ref={wrapRef}>
            <input
              id="team-leave-search"
              type="text"
              role="combobox"
              autoComplete="off"
              aria-autocomplete="list"
              aria-expanded={open && suggestions.length > 0}
              aria-controls={listboxId}
              aria-activedescendant={
                open && suggestions[highlight] ? `${listboxId}-${suggestions[highlight].id}` : undefined
              }
              className={`${CONTROL} pl-9 pr-9 ${selectedEmployee ? "font-medium" : ""}`}
              placeholder="Search & select employee (name, email or ID)"
              value={searchDraft}
              onFocus={() => setOpen(true)}
              onKeyDown={onSearchKeyDown}
              onChange={(e) => {
                setSearchDraft(e.target.value);
                setOpen(true);
                // Editing the text drops an exact pick and falls back to free-text matching.
                if (filters.employee) onChange({ ...filters, employee: "", search: e.target.value });
              }}
            />
            <i className="fa-regular fa-magnifying-glass pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            {searchDraft && (
              <button
                type="button"
                aria-label="Clear search"
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700"
                onClick={clearSearch}
              >
                <i className="fa-regular fa-xmark" />
              </button>
            )}
            {open && (
              <ul
                id={listboxId}
                role="listbox"
                className="absolute left-0 right-0 top-full z-30 mt-1 max-h-72 overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-600 dark:bg-slate-800"
              >
                {suggestions.length === 0 ? (
                  <li className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400">No matching employees</li>
                ) : (
                  suggestions.map((emp, i) => {
                    const selected = String(emp.id) === filters.employee;
                    return (
                      <li
                        key={emp.id}
                        id={`${listboxId}-${emp.id}`}
                        role="option"
                        aria-selected={selected}
                        className={`flex cursor-pointer items-center gap-2 px-3 py-2 text-sm ${
                          i === highlight ? "bg-primary/10" : ""
                        } hover:bg-primary/10`}
                        onMouseEnter={() => setHighlight(i)}
                        onMouseDown={(e) => {
                          e.preventDefault(); // keep focus; avoid blur-before-click
                          pickEmployee(emp);
                        }}
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold uppercase text-primary">
                          {emp.name.charAt(0)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium text-slate-900 dark:text-slate-50">
                            {emp.name}
                          </span>
                          {emp.meta && (
                            <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                              {emp.meta}
                            </span>
                          )}
                        </span>
                        {selected && <i className="fa-solid fa-check text-primary" />}
                      </li>
                    );
                  })
                )}
              </ul>
            )}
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
          Showing {resultCount} of {totalCount} leave request{totalCount === 1 ? "" : "s"}
          {selectedEmployee ? <> for <strong>{selectedEmployee.name}</strong></> : null}. Summary cards
          reflect these filters for the selected period.
        </p>
      )}
    </div>
  );
};

export default TeamLeaveListFilterBar;
