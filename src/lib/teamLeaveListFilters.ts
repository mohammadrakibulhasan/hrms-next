/**
 * Team Leaves list filters (client-side over `/tenant/leaves/leave-data` rows),
 * mirroring the Team Attendance filters: team (department), search, status, leave type.
 */

export type TeamLeaveListFilters = {
  /** Department (team) id as string; "" = all teams */
  department: string;
  /** Matches name, first/last name, email, official email, employee ID */
  search: string;
  /** Exact employee (user id as string) picked from the search suggestions; "" = any employee */
  employee: string;
  /** "" | "pending" | "approved" | "rejected" */
  status: string;
  /** Leave category id as string; "" = all types */
  leaveCategory: string;
};

export const DEFAULT_TEAM_LEAVE_LIST_FILTERS: TeamLeaveListFilters = {
  department: "",
  search: "",
  employee: "",
  status: "",
  leaveCategory: "",
};

export type TeamOption = { id: number; name: string };

function norm(v: unknown): string {
  return String(v ?? "").trim().toLowerCase();
}

export function rowDepartmentId(row: any): number | null {
  const id = row?.user?.department_id ?? row?.user?.department?.id ?? row?.employee?.department_id;
  const n = Number(id);
  return id == null || id === "" || !Number.isFinite(n) ? null : n;
}

export function rowDepartmentName(row: any): string {
  return String(row?.user?.department?.name ?? row?.employee?.department?.name ?? "").trim();
}

export function rowEmployeeId(row: any): number | null {
  const id = row?.user?.id ?? row?.user_id ?? row?.employee?.id;
  const n = Number(id);
  return id == null || id === "" || !Number.isFinite(n) ? null : n;
}

export function rowEmployeeName(row: any): string {
  const e = row?.employee ?? {};
  const full = `${e.first_name ?? ""} ${e.last_name ?? ""}`.trim();
  return full || String(row?.user?.name ?? e.name ?? "").trim() || "Unknown";
}

export type EmployeeOption = {
  id: number;
  name: string;
  /** Secondary line: employee ID / email / team. */
  meta: string;
  avatar?: string | null;
  /** Lower-cased haystack used for suggestion matching. */
  haystack: string;
};

/** Unique employees present in the loaded rows, sorted by name — feeds the search suggestions. */
export function employeesFromRows(rows: any[]): EmployeeOption[] {
  const map = new Map<number, EmployeeOption>();
  for (const row of rows ?? []) {
    const id = rowEmployeeId(row);
    if (id == null || map.has(id)) continue;
    const u = row?.user ?? row?.employee ?? {};
    const meta = [u.employee_id, u.official_email || u.email, rowDepartmentName(row)]
      .map((v) => String(v ?? "").trim())
      .filter(Boolean)
      .join(" · ");
    map.set(id, {
      id,
      name: rowEmployeeName(row),
      meta,
      avatar: row?.employee?.avatar_url ?? row?.avatar_url ?? null,
      haystack: rowSearchHaystack(row),
    });
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

/** Employees whose name / email / ID contains every search term. */
export function matchEmployees(options: EmployeeOption[], search: string, limit = 8): EmployeeOption[] {
  const terms = norm(search).split(/\s+/).filter(Boolean);
  if (!terms.length) return options.slice(0, limit);
  const out: EmployeeOption[] = [];
  for (const o of options) {
    const hay = `${norm(o.name)} | ${o.haystack}`;
    if (terms.every((t) => hay.includes(t))) out.push(o);
    if (out.length >= limit) break;
  }
  return out;
}

function rowSearchHaystack(row: any): string {
  const u = row?.user ?? row?.employee ?? {};
  return [
    u.name,
    u.first_name,
    u.last_name,
    `${u.first_name ?? ""} ${u.last_name ?? ""}`,
    u.email,
    u.official_email,
    u.personal_email,
    u.employee_id,
    u.department?.name,
    u.designation?.name,
    row?.leave_category?.name,
  ]
    .map(norm)
    .filter(Boolean)
    .join(" | ");
}

export function hasActiveTeamLeaveFilters(f: TeamLeaveListFilters): boolean {
  return Boolean(f.department || f.search.trim() || f.employee || f.status || f.leaveCategory);
}

export function applyTeamLeaveListFilters(rows: any[], f: TeamLeaveListFilters): any[] {
  if (!rows?.length || !hasActiveTeamLeaveFilters(f)) return rows ?? [];

  const terms = norm(f.search).split(/\s+/).filter(Boolean);
  const deptId = f.department ? Number(f.department) : null;
  const catId = f.leaveCategory ? Number(f.leaveCategory) : null;
  const status = norm(f.status);
  const employeeId = f.employee ? Number(f.employee) : null;

  return rows.filter((row) => {
    if (employeeId != null) {
      // Exact employee pick wins over the free-text terms (search box shows the picked name).
      if (rowEmployeeId(row) !== employeeId) return false;
    }
    if (deptId != null && rowDepartmentId(row) !== deptId) return false;
    if (status && norm(row?.status) !== status) return false;
    if (catId != null) {
      const rc = Number(row?.leave_category?.id ?? row?.leave_category_id);
      if (rc !== catId) return false;
    }
    if (employeeId == null && terms.length) {
      const hay = rowSearchHaystack(row);
      if (!terms.every((t) => hay.includes(t))) return false;
    }
    return true;
  });
}

/** Teams present in the loaded rows (fallback when the departments API is not accessible). */
export function teamsFromRows(rows: any[]): TeamOption[] {
  const map = new Map<number, string>();
  for (const row of rows ?? []) {
    const id = rowDepartmentId(row);
    if (id == null) continue;
    map.set(id, rowDepartmentName(row) || `Team #${id}`);
  }
  return Array.from(map.entries())
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
