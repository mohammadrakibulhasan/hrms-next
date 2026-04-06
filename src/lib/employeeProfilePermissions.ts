import type { UserInfo } from "@/services/authService";

/**
 * Tenant roles that may edit any employee profile (and change designation).
 * Matches typical `roles.id`: 1 Super Admin, 2 Tenant Admin, 3 HR.
 */
const PROFILE_EDITOR_ROLE_IDS = new Set([1, 2, 3]);

const PROFILE_EDITOR_ROLE_NAMES = new Set(["Super Admin", "Tenant Admin", "HR"]);

export function isEmployeeProfilePrivilegedEditor(user: UserInfo | null | undefined): boolean {
  if (!user?.roles?.length) return false;
  return user.roles.some((r) => {
    const id = Number(r.id);
    const name = typeof r.name === "string" ? r.name.trim() : "";
    return PROFILE_EDITOR_ROLE_IDS.has(id) || PROFILE_EDITOR_ROLE_NAMES.has(name);
  });
}

/**
 * May open profile / section editors: privileged roles, or the employee editing their own user row.
 */
export function canEditEmployeeProfileFields(
  user: UserInfo | null | undefined,
  targetUserId?: number | null
): boolean {
  if (isEmployeeProfilePrivilegedEditor(user)) return true;
  if (user?.id != null && targetUserId != null && Number(user.id) === Number(targetUserId)) {
    return true;
  }
  return false;
}
