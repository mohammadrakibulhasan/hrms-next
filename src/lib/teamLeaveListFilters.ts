/**
 * Team Leaves list filters (client-side over `/tenant/leaves/leave-data` rows),
 * mirroring the Team Attendance filters: team (department), search, status, leave type.
 */

export type TeamLeaveListFilters = {
  /** Department (team) id as string; "" = all teams */
  department: string;
  /** Matches name, first/last name, email, official email, employee ID */
  search: string;
  /** "" | "pending" | "approved" | "rejected" */
  status: string;
  /** Leave category id as string; "" = all types */
  leaveCategory: string;
};

export const DEFAULT_TEAM_LEAVE_LIST_FILTERS: TeamLeaveListFilters = {
  department: "",
  search: "",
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
  return Boolean(f.department || f.search.trim() || f.status || f.leaveCategory);
}

export function applyTeamLeaveListFilters(rows: any[], f: TeamLeaveListFilters): any[] {
  if (!rows?.length || !hasActiveTeamLeaveFilters(f)) return rows ?? [];

  const terms = norm(f.search).split(/\s+/).filter(Boolean);
  const deptId = f.department ? Number(f.department) : null;
  const catId = f.leaveCategory ? Number(f.leaveCategory) : null;
  const status = norm(f.status);

  return rows.filter((row) => {
    if (deptId != null && rowDepartmentId(row) !== deptId) return false;
    if (status && norm(row?.status) !== status) return false;
    if (catId != null) {
      const rc = Number(row?.leave_category?.id ?? row?.leave_category_id);
      if (rc !== catId) return false;
    }
    if (terms.length) {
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
