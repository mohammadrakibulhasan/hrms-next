import type { UserInfo } from "@/services/authService";
import { hasRole } from "@/lib/accessControl";

const SUPERVISOR_ROLES = ["Line Manager", "Team Lead"] as const;

export function isTeamSupervisor(user: UserInfo | null): boolean {
  if (!user) return false;
  if (SUPERVISOR_ROLES.some((role) => hasRole(user, role))) return true;
  return (user.managed_department_ids?.length ?? 0) > 0;
}

export function hasAnySupervisorRole(user: UserInfo | null, roles: readonly string[]): boolean {
  if (!user) return false;
  if (roles.some((role) => hasRole(user, role))) return true;
  return (user.managed_department_ids?.length ?? 0) > 0 && roles.includes("Line Manager");
}
