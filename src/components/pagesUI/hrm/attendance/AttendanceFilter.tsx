"use client";
import React, { useEffect, useMemo, useState } from "react";
import { FormControl, MenuItem, Select, SelectChangeEvent } from "@mui/material";
import DatePicker from "react-datepicker";
import { apiService } from "@/services/apiService";
import { IDepartment } from "@/interface/common.interface";
import { getDaysInMonth } from "@/lib/attendanceMonthUtils";
import useGlobalContext from "@/hooks/use-context";

export type TeamAttendanceFilters = {
  month: string;
  year: string;
  department: string;
  search: string;
  highlightFromDay: string;
  highlightEndDay: string;
};

interface AttendanceFilterProps {
  filters: TeamAttendanceFilters;
  onFilterChange: (next: TeamAttendanceFilters) => void;
  /** `summary` = month/range only; `detail` = range + department + search. */
  variant?: "summary" | "detail";
  /** Line managers are scoped to their department on the server; hide the department control. */
  hideDepartment?: boolean;
}

export const getDefaultTeamAttendanceFilters = (): TeamAttendanceFilters => {
  const n = new Date();
  const m = n.getMonth() + 1;
  const y = n.getFullYear();
  const last = getDaysInMonth(y, m);
  return {
    month: String(m),
    year: String(y),
    department: "",
    search: "",
    highlightFromDay: "1",
    highlightEndDay: String(last),
  };
};

function useFilterSelectStyles(isDark: boolean) {
  return useMemo(() => {
    const selectSx = {
      borderRadius: "8px",
      bgcolor: isDark ? "rgba(30, 41, 59, 0.75)" : "#ffffff",
      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: isDark ? "rgba(148, 163, 184, 0.45)" : "rgba(15, 23, 42, 0.12)",
      },
      "&:hover .MuiOutlinedInput-notchedOutline": {
        borderColor: isDark ? "rgba(96, 165, 250, 0.55)" : "rgba(15, 23, 42, 0.22)",
      },
      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: isDark ? "rgb(56, 189, 248)" : undefined,
        borderWidth: "1px",
      },
      "& .MuiSelect-select": {
        padding: "10px 14px",
        color: isDark ? "#f1f5f9 !important" : "#0f172a",
      },
      "& .MuiSelect-icon": {
        color: isDark ? "#94a3b8 !important" : "#64748b",
      },
    };
    const menuPaper = {
      sx: isDark
        ? {
            bgcolor: "#1e293b",
            color: "#f1f5f9",
            border: "1px solid rgba(148, 163, 184, 0.25)",
            "& .MuiMenuItem-root": { color: "#f1f5f9" },
            "& .MuiMenuItem-root.Mui-selected": {
              bgcolor: "rgba(56, 189, 248, 0.15)",
            },
            "& .MuiMenuItem-root:hover": {
              bgcolor: "rgba(148, 163, 184, 0.12)",
            },
          }
        : {},
    };
    return { selectSx, menuPaper };
  }, [isDark]);
}

const AttendanceFilter = ({
  filters,
  onFilterChange,
  variant = "detail",
  hideDepartment = false,
}: AttendanceFilterProps) => {
  const { theme: appTheme } = useGlobalContext();
  const isDark = appTheme === "dark";
  const { selectSx, menuPaper } = useFilterSelectStyles(isDark);

  const [departments, setDepartments] = useState<IDepartment[]>([]);

  const y = parseInt(filters.year, 10) || new Date().getFullYear();
  const m = parseInt(filters.month, 10) || 1;
  const lastDay = useMemo(() => getDaysInMonth(y, m), [y, m]);

  const rangeStart = useMemo(
    () => new Date(y, m - 1, Math.min(Math.max(1, parseInt(filters.highlightFromDay, 10) || 1), lastDay)),
    [y, m, lastDay, filters.highlightFromDay],
  );
  /** Empty string = user picked start only; DatePicker needs `endDate={null}` until second click. */
  const rangeEnd = useMemo(() => {
    if (filters.highlightEndDay === "") return null;
    return new Date(y, m - 1, Math.min(Math.max(1, parseInt(filters.highlightEndDay, 10) || 1), lastDay));
  }, [y, m, lastDay, filters.highlightEndDay]);

  useEffect(() => {
    if (hideDepartment || variant === "summary") return;
    const fetchDepartments = async () => {
      try {
        const depRes = await apiService.get("/tenant/departments");
        if (depRes) {
          const data = Array.isArray(depRes) ? depRes : (depRes.data || []);
          setDepartments(data);
        }
      } catch (err) {
        console.error("Failed to fetch departments", err);
      }
    };
    void fetchDepartments();
  }, [hideDepartment, variant]);

  const push = (next: TeamAttendanceFilters) => {
    onFilterChange(next);
  };

  const handleRangeChange = (dates: [Date | null, Date | null]) => {
    const [start, end] = dates;
    if (!start) return;
    const ny = start.getFullYear();
    const nm = start.getMonth() + 1;
    const ld = getDaysInMonth(ny, nm);

    if (end === null) {
      const d = Math.min(Math.max(1, start.getDate()), ld);
      push({
        ...filters,
        month: String(nm),
        year: String(ny),
        highlightFromDay: String(d),
        highlightEndDay: "",
      });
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
    push({
      ...filters,
      month: String(nm),
      year: String(ny),
      highlightFromDay: String(lo),
      highlightEndDay: String(hi),
    });
  };

  const handleChange = (field: keyof TeamAttendanceFilters, value: string) => {
    push({ ...filters, [field]: value });
  };

  const handleSelectChange = (event: SelectChangeEvent<string>, field: keyof TeamAttendanceFilters) => {
    handleChange(field, event.target.value);
  };

  const menuProps = { disableScrollLock: true as const, PaperProps: menuPaper };

  return (
    <>
      <div
        className={`card__wrapper px-4 py-4 sm:px-5 ${variant === "summary" ? "mb-6" : "mb-4"}`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="min-w-0 w-full sm:flex-1 sm:min-w-[260px]">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
              Month and days to highlight
            </span>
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
        </div>
      </div>

      {variant === "detail" ? (
        <div className="grid grid-cols-12 gap-x-5 maxXs:gap-x-0 mb-[20px] items-stretch">
          {!hideDepartment ? (
            <div className="col-span-12 md:col-span-6 xxl:col-span-6 flex">
              <div className="card__wrapper w-full flex flex-col min-h-[52px]">
                <div className="from__input-box select-wrapper flex-1 flex items-center py-1">
                  <div className="mz-default-select w-full">
                    <FormControl sx={{ m: 0, width: "100%", minWidth: "100%" }}>
                      <Select
                        variant="outlined"
                        displayEmpty
                        value={filters.department}
                        onChange={(e) => handleSelectChange(e, "department")}
                        renderValue={(selected) => {
                          if (selected.length === 0) {
                            return (
                              <span className={isDark ? "text-slate-400" : "text-gray-500"}>Department</span>
                            );
                          }
                          const selectedDep = departments.find((d) => String(d.id) === selected);
                          return selectedDep ? selectedDep.name : selected;
                        }}
                        MenuProps={menuProps}
                        sx={selectSx}
                      >
                        <MenuItem value="">
                          <em>All Departments</em>
                        </MenuItem>
                        {departments.map((option) => (
                          <MenuItem key={option.id} value={String(option.id)} className="menu-item">
                            {option.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <div
            className={`col-span-12 flex ${hideDepartment ? "md:col-span-12 xxl:col-span-12" : "md:col-span-6 xxl:col-span-6"}`}
          >
            <div className="card__wrapper w-full flex flex-col min-h-[52px]">
              <div className="search-box flex-1 flex items-center py-1">
                <input
                  type="text"
                  className="form-control text-body dark:text-body-dark placeholder:text-placeholder"
                  placeholder="Employee ID or name"
                  value={filters.search}
                  onChange={(e) => handleChange("search", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};

export default AttendanceFilter;
