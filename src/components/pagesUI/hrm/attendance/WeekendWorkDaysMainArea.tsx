"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
} from "@mui/material";
import DatePicker from "react-datepicker";
import Select, { type MultiValue, type StylesConfig } from "react-select";
import { apiService } from "@/services/apiService";
import { usePermission } from "@/hooks/usePermission";
import { clearWeekendWorkDaysCache } from "@/hooks/useNonWorkingDay";
import {
  datePickerDateFromBackend,
  formatWeekdayDateInDhaka,
  isCompanyWeekendYmdDhaka,
  ymdInDhaka,
} from "@/lib/utils/calendarDate";
import type { IDepartment } from "@/interface/common.interface";
import { toast } from "sonner";

type DeptScope = "all" | "selected";

type DeptOption = { value: number; label: string };

const PRIMARY = "#6C5FFC";

const deptMultiSelectStyles: StylesConfig<DeptOption, true> = {
  control: (base, state) => ({
    ...base,
    minHeight: 46,
    borderRadius: 8,
    borderColor: state.isFocused ? PRIMARY : "#e2e8f0",
    borderWidth: 2,
    boxShadow: state.isFocused ? "0 0 0 3px rgba(108, 95, 252, 0.2)" : "none",
    backgroundColor: "#fff",
    "&:hover": { borderColor: state.isFocused ? PRIMARY : "#cbd5e1" },
  }),
  valueContainer: (base) => ({
    ...base,
    padding: "4px 10px",
    gap: 4,
  }),
  placeholder: (base) => ({
    ...base,
    color: "#94a3b8",
    fontSize: "0.875rem",
  }),
  input: (base) => ({
    ...base,
    color: "#0f172a",
    fontSize: "0.875rem",
    margin: 0,
    padding: 0,
  }),
  multiValue: (base) => ({
    ...base,
    backgroundColor: "rgba(108, 95, 252, 0.12)",
    borderRadius: 6,
    border: "1px solid rgba(108, 95, 252, 0.25)",
  }),
  multiValueLabel: (base) => ({
    ...base,
    color: "#4c46b6",
    fontWeight: 600,
    fontSize: "0.8125rem",
    padding: "2px 4px",
  }),
  multiValueRemove: (base) => ({
    ...base,
    color: PRIMARY,
    borderRadius: "0 6px 6px 0",
    ":hover": { backgroundColor: PRIMARY, color: "#fff" },
  }),
  indicatorSeparator: () => ({ display: "none" }),
  dropdownIndicator: (base, state) => ({
    ...base,
    color: state.isFocused ? PRIMARY : "#94a3b8",
    paddingRight: 10,
    ":hover": { color: PRIMARY },
  }),
  clearIndicator: (base) => ({
    ...base,
    color: "#94a3b8",
    ":hover": { color: PRIMARY },
  }),
  menu: (base) => ({
    ...base,
    borderRadius: 8,
    overflow: "hidden",
    boxShadow: "0 10px 40px rgba(15, 23, 42, 0.12)",
    border: "1px solid #e2e8f0",
    zIndex: 1500,
  }),
  menuPortal: (base) => ({ ...base, zIndex: 1500 }),
  menuList: (base) => ({
    ...base,
    padding: 6,
    maxHeight: "min(200px, 38vh)",
  }),
  option: (base, state) => ({
    ...base,
    fontSize: "0.875rem",
    borderRadius: 6,
    marginBottom: 2,
    color: state.isSelected ? "#fff" : "#0f172a",
    backgroundColor: state.isSelected
      ? PRIMARY
      : state.isFocused
        ? "rgba(108, 95, 252, 0.1)"
        : "#fff",
    ":active": {
      backgroundColor: state.isSelected ? PRIMARY : "rgba(108, 95, 252, 0.18)",
    },
  }),
  noOptionsMessage: (base) => ({
    ...base,
    fontSize: "0.875rem",
    color: "#64748b",
  }),
};

type WeekendWorkDayRow = {
  id: number;
  work_date: string;
  title?: string | null;
  department_ids?: number[] | null;
  applies_to_all_departments?: boolean;
};

const datePickerFieldClass =
  "w-full rounded-lg border-2 border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 dark:border-slate-400 dark:bg-white dark:text-gray-900";

function rowAppliesToAll(row: WeekendWorkDayRow): boolean {
  return Boolean(row.applies_to_all_departments) || !row.department_ids?.length;
}

const WeekendWorkDaysMainArea = () => {
  const { checkPermission } = usePermission();
  const canManage = checkPermission("manage settings");
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const yearOptions = useMemo(
    () => [currentYear - 1, currentYear, currentYear + 1],
    [currentYear],
  );
  const [rows, setRows] = useState<WeekendWorkDayRow[]>([]);
  const [departments, setDepartments] = useState<IDepartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [workDate, setWorkDate] = useState<Date | null>(null);
  const [title, setTitle] = useState("");
  const [deptScope, setDeptScope] = useState<DeptScope>("all");
  const [selectedDeptIds, setSelectedDeptIds] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);

  const isEditing = editingId != null;

  const deptNameById = useMemo(() => {
    const map = new Map<number, string>();
    for (const d of departments) {
      if (d.id != null) map.set(Number(d.id), d.name);
    }
    return map;
  }, [departments]);

  const deptOptions = useMemo<DeptOption[]>(
    () =>
      departments
        .filter((d) => d.id != null)
        .map((d) => ({ value: Number(d.id), label: d.name }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [departments],
  );

  const selectedDeptOptions = useMemo(
    () => deptOptions.filter((o) => selectedDeptIds.includes(o.value)),
    [deptOptions, selectedDeptIds],
  );

  const formatDepartments = useCallback(
    (row: WeekendWorkDayRow) => {
      if (rowAppliesToAll(row)) return "All";
      const names = (row.department_ids ?? [])
        .map((id) => deptNameById.get(Number(id)))
        .filter(Boolean);
      return names.length > 0 ? names.join(", ") : "—";
    },
    [deptNameById],
  );

  const resetForm = () => {
    setEditingId(null);
    setWorkDate(null);
    setTitle("");
    setDeptScope("all");
    setSelectedDeptIds([]);
  };

  const closeModal = () => {
    setModalOpen(false);
    resetForm();
  };

  const openAddModal = () => {
    resetForm();
    setModalOpen(true);
  };

  const openEditModal = (row: WeekendWorkDayRow) => {
    setEditingId(row.id);
    setWorkDate(datePickerDateFromBackend(row.work_date));
    setTitle(row.title ?? "");
    if (rowAppliesToAll(row)) {
      setDeptScope("all");
      setSelectedDeptIds([]);
    } else {
      setDeptScope("selected");
      setSelectedDeptIds((row.department_ids ?? []).map((id) => Number(id)));
    }
    setModalOpen(true);
  };

  const fetchDepartments = useCallback(async () => {
    try {
      const res = await apiService.get("/tenant/departments");
      const data = Array.isArray(res) ? res : res?.data ?? [];
      setDepartments(Array.isArray(data) ? data : []);
    } catch {
      setDepartments([]);
    }
  }, []);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.get(`/tenant/attendance/weekend-work-days?year=${year}`);
      if (res.success) {
        setRows(Array.isArray(res.data) ? res.data : []);
      } else {
        setRows([]);
      }
    } catch {
      toast.error("Failed to load weekend work days");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [year]);

  useEffect(() => {
    void fetchDepartments();
  }, [fetchDepartments]);

  useEffect(() => {
    void fetchRows();
  }, [fetchRows]);

  const handleDeptSelectChange = (opts: MultiValue<DeptOption>) => {
    setSelectedDeptIds((opts ?? []).map((o) => o.value));
  };

  const selectAllDepartments = () => {
    setSelectedDeptIds(deptOptions.map((o) => o.value));
  };

  const clearSelectedDepartments = () => {
    setSelectedDeptIds([]);
  };

  const handleSave = async () => {
    if (!workDate) {
      toast.error("Please select a date.");
      return;
    }
    const ymd = ymdInDhaka(workDate);
    if (!isCompanyWeekendYmdDhaka(ymd)) {
      toast.error("Only Friday or Saturday dates can be added.");
      return;
    }
    if (deptScope === "selected" && selectedDeptIds.length === 0) {
      toast.error("Select at least one department, or choose All departments.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        work_date: ymd,
        title: title.trim() || null,
        applies_to_all: deptScope === "all",
        department_ids: deptScope === "all" ? [] : selectedDeptIds,
      };
      const res = isEditing
        ? await apiService.put(`/tenant/attendance/weekend-work-days/${editingId}`, payload)
        : await apiService.post("/tenant/attendance/weekend-work-days", payload);
      if (res.success) {
        toast.success(isEditing ? "Weekend work day updated" : "Weekend work day added");
        closeModal();
        clearWeekendWorkDaysCache();
        void fetchRows();
      } else {
        toast.error(res.message || "Failed to save date");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || "Failed to save date");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Remove this weekend work day?")) return;
    try {
      const res = await apiService.delete(`/tenant/attendance/weekend-work-days/${id}`);
      if (res.success) {
        toast.success("Removed");
        clearWeekendWorkDaysCache();
        void fetchRows();
      } else {
        toast.error(res.message || "Failed to remove");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || "Failed to remove");
    }
  };

  const isSelectableWeekend = useCallback(
    (date: Date) => isCompanyWeekendYmdDhaka(ymdInDhaka(date)),
    [],
  );

  return (
    <div className="app__slide-wrapper min-w-0">
      <div className="breadcrumb__wrapper mb-[25px] min-w-0 flex-col gap-3 maxSm:items-stretch sm:flex-row sm:flex-wrap sm:items-center">
        <nav className="min-w-0">
          <ol className="breadcrumb mb-0 flex min-w-0 flex-wrap items-center">
            <li className="breadcrumb-item">
              <Link href="/">Home</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Weekend work days
            </li>
          </ol>
        </nav>
        {canManage && (
          <div className="breadcrumb__btn w-full shrink-0 sm:ml-auto sm:w-auto">
            <button
              type="button"
              className="btn btn-primary w-full sm:w-auto"
              onClick={openAddModal}
            >
              Add date
            </button>
          </div>
        )}
      </div>

      <div className="card__wrapper mb-4 p-4 sm:p-5">
        <p className="text-sm leading-relaxed text-body">
          By default, check-in and check-out are disabled on <strong>Friday</strong> and{" "}
          <strong>Saturday</strong>. Add dates here when staff must attend (late rules and emails apply).
          Assign to <strong>all departments</strong> or <strong>selected departments</strong> only.
          Employees on an <strong>approved meeting</strong> that day will not receive late-attendance emails.
        </p>
      </div>

      <div className="card__wrapper p-4 sm:p-5">
        <div className="mb-4 flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <label htmlFor="wwd-year" className="text-sm font-medium">
            Year
          </label>
          <select
            id="wwd-year"
            className="form-control w-full max-w-full py-2 text-sm sm:max-w-[8rem]"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="py-8 text-center text-body">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="py-8 text-center text-slate-500">No weekend work days for {year}.</p>
        ) : (
          <>
            <div className="space-y-3 md:hidden">
              {rows.map((row) => (
                <div
                  key={row.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-600 dark:bg-slate-900/40"
                >
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-heading">
                      {formatWeekdayDateInDhaka(row.work_date)}
                    </p>
                    {canManage && (
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          className="table__icon edit"
                          title="Edit weekend work day"
                          aria-label="Edit weekend work day"
                          onClick={() => openEditModal(row)}
                        >
                          <i className="fa-regular fa-eye" />
                        </button>
                        <button
                          type="button"
                          className="removeBtn table__icon delete"
                          title="Remove"
                          aria-label="Remove"
                          onClick={() => void handleDelete(row.id)}
                        >
                          <i className="fa-sharp fa-light fa-trash" />
                        </button>
                      </div>
                    )}
                  </div>
                  <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Title</dt>
                      <dd className="mt-0.5 text-body">{row.title || "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                        Departments
                      </dt>
                      <dd className="mt-0.5 break-words text-body">{formatDepartments(row)}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>

            <div className="table__wrapper -mx-1 hidden overflow-x-auto px-1 md:block">
              <table className="table w-full min-w-[520px]">
                <thead>
                  <tr className="table__title">
                    <th>Date</th>
                    <th>Title</th>
                    <th>Departments</th>
                    {canManage && <th className="!text-center">Actions</th>}
                  </tr>
                </thead>
                <tbody className="table__body">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className="whitespace-nowrap">{formatWeekdayDateInDhaka(row.work_date)}</td>
                      <td>{row.title || "—"}</td>
                      <td className="max-w-[240px] break-words">{formatDepartments(row)}</td>
                      {canManage && (
                        <td>
                          <div className="flex items-center justify-center gap-[10px]">
                            <button
                              type="button"
                              className="table__icon edit"
                              title="Edit weekend work day"
                              aria-label="Edit weekend work day"
                              onClick={() => openEditModal(row)}
                            >
                              <i className="fa-regular fa-eye" />
                            </button>
                            <button
                              type="button"
                              className="removeBtn table__icon delete"
                              title="Remove"
                              aria-label="Remove"
                              onClick={() => void handleDelete(row.id)}
                            >
                              <i className="fa-sharp fa-light fa-trash" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {canManage && (
        <Dialog
          open={modalOpen}
          onClose={closeModal}
          fullWidth
          maxWidth="sm"
          scroll="paper"
          sx={{
            "& .MuiDialog-container": {
              alignItems: { xs: "flex-end", sm: "center" },
              padding: { xs: 0, sm: 2 },
            },
            "& .MuiDialog-paper": {
              width: "100%",
              maxWidth: { xs: "100%", sm: 480 },
              margin: { xs: 0, sm: "auto" },
              maxHeight: { xs: "min(92dvh, 100%)", sm: "calc(100dvh - 48px)" },
              height: { xs: "auto", sm: "auto" },
              borderRadius: { xs: "16px 16px 0 0", sm: "12px" },
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            },
            "& .MuiDialogTitle-root": {
              flexShrink: 0,
              px: { xs: 2, sm: 3 },
              py: { xs: 1.5, sm: 2 },
            },
            "& .MuiDialogContent-root": {
              flex: "1 1 auto",
              minHeight: 0,
              overflowY: "auto",
              overflowX: "hidden",
              px: { xs: 2, sm: 3 },
              py: { xs: 1.5, sm: 2 },
              WebkitOverflowScrolling: "touch",
            },
            "& .MuiDialogActions-root": {
              flexShrink: 0,
              px: { xs: 2, sm: 3 },
              pt: { xs: 1.5, sm: 2 },
              pb: { xs: "max(12px, env(safe-area-inset-bottom))", sm: 2 },
              gap: 1,
              borderTop: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
            },
          }}
        >
          <DialogTitle>
            <div className="flex items-start justify-between gap-3">
              <h5 className="modal-title mb-0 pr-2 text-base leading-snug sm:text-lg">
                {isEditing ? "Edit weekend work day" : "Add weekend work day"}
              </h5>
              <button type="button" className="bd-btn-close" onClick={closeModal} aria-label="Close">
                <i className="fa-solid fa-xmark-large" />
              </button>
            </div>
          </DialogTitle>
          <DialogContent>
            <p className="mb-4 text-sm text-body">
              Select a Friday or Saturday when check-in is required.
            </p>
            <div className="input__group mb-4">
              <label className="mb-1 block text-sm font-medium">Date</label>
              <div className="datepicker-style datepicker-style--inline-full">
                <DatePicker
                  inline
                  selected={workDate}
                  onChange={(d) => setWorkDate(d)}
                  filterDate={isSelectableWeekend}
                  showYearDropdown
                  showMonthDropdown
                  dropdownMode="select"
                  dateFormat="dd/MM/yyyy"
                  className={datePickerFieldClass}
                />
              </div>
            </div>
            <div className="input__group mb-4">
              <label className="mb-1 block text-sm font-medium">Title (optional)</label>
              <input
                type="text"
                className="form-control w-full"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Month-end closing"
              />
            </div>
            <div className="input__group mb-4">
              <label className="mb-2 block text-sm font-medium">Departments</label>
              <FormControl component="fieldset" className="w-full">
                <RadioGroup
                  value={deptScope}
                  onChange={(_, value) => setDeptScope(value as DeptScope)}
                >
                  <FormControlLabel value="all" control={<Radio size="small" />} label="All departments" />
                  <FormControlLabel
                    value="selected"
                    control={<Radio size="small" />}
                    label="Selected departments"
                  />
                </RadioGroup>
              </FormControl>
              {deptScope === "selected" && (
                <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/80 p-3 sm:p-4">
                  <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                    <p className="text-xs text-slate-600 sm:text-sm">
                      {selectedDeptIds.length > 0
                        ? `${selectedDeptIds.length} department${selectedDeptIds.length === 1 ? "" : "s"} selected`
                        : "Search and pick departments"}
                    </p>
                    <div className="flex w-full items-center gap-3 sm:w-auto">
                      <button
                        type="button"
                        className="text-xs font-semibold text-primary hover:underline sm:text-sm"
                        onClick={selectAllDepartments}
                        disabled={deptOptions.length === 0}
                      >
                        Select all
                      </button>
                      {selectedDeptIds.length > 0 && (
                        <button
                          type="button"
                          className="text-xs font-semibold text-slate-500 hover:text-slate-800 sm:text-sm"
                          onClick={clearSelectedDepartments}
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                  <Select<DeptOption, true>
                    isMulti
                    isSearchable
                    isClearable
                    closeMenuOnSelect={false}
                    hideSelectedOptions={false}
                    options={deptOptions}
                    value={selectedDeptOptions}
                    onChange={handleDeptSelectChange}
                    placeholder="Search departments…"
                    noOptionsMessage={() => "No departments found"}
                    loadingMessage={() => "Loading…"}
                    classNamePrefix="wwd-dept"
                    styles={deptMultiSelectStyles}
                    maxMenuHeight={180}
                    menuShouldScrollIntoView
                    menuShouldBlockScroll
                    menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                    menuPosition="fixed"
                    menuPlacement="auto"
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Type to filter. Select one department or several; use chips to remove.
                  </p>
                </div>
              )}
            </div>
          </DialogContent>
          <DialogActions className="!flex-col-reverse sm:!flex-row sm:!justify-end">
            <button
              type="button"
              className="btn btn-outline m-0 w-full sm:w-auto"
              disabled={saving}
              onClick={closeModal}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary m-0 w-full sm:w-auto"
              disabled={saving}
              onClick={() => void handleSave()}
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </DialogActions>
        </Dialog>
      )}
    </div>
  );
};

export default WeekendWorkDaysMainArea;
