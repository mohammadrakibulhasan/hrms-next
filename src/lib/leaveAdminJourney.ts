import { ROLE_NAMES } from "@/lib/accessControl";

/** Roles that get admin-leave UX: default “today” range on Team Leaves, date sorting affordances. */
export const ADMIN_LEAVE_JOURNEY_ROLES = [
  ROLE_NAMES.SUPER_ADMIN,
  ROLE_NAMES.TENANT_ADMIN,
] as const;

export function isAdminLeaveJourney(hasAnyRole: (roles: string[]) => boolean): boolean {
  return hasAnyRole([...ADMIN_LEAVE_JOURNEY_ROLES] as string[]);
}
