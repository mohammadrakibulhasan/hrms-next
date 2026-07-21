import type { UserInfo } from "@/services/authService";

export const PERMISSIONS = {
  VIEW_DASHBOARD: "view dashboard",
  VIEW_USERS: "view users",
  VIEW_USER_PROFILES: "view user profiles",
  VIEW_ROLES: "view roles",
  VIEW_PERMISSIONS: "view permissions",
  MANAGE_PERMISSIONS: "manage permissions",
  VIEW_OWN_ATTENDANCE: "view own attendance",
  VIEW_ATTENDANCE: "view attendance",
  VIEW_TEAM_ATTENDANCE: "view team attendance",
  VIEW_OWN_LEAVE: "view own leave",
  VIEW_LEAVE: "view leave",
  MANAGE_LEAVE_CATEGORIES: "manage leave categories",
  VIEW_HOLIDAYS: "view holidays",
  VIEW_ANNOUNCEMENTS: "view announcements",
  FEATURE_ANNOUNCEMENTS: "feature announcements",
  VIEW_DEPARTMENTS: "view departments",
  VIEW_DESIGNATIONS: "view designations",
  VIEW_SETTINGS: "view settings",
  MANAGE_SETTINGS: "manage settings",
  VIEW_ASSETS: "view assets",
  MANAGE_ASSETS: "manage assets",
  VIEW_OWN_ISSUES: "view own issues",
  VIEW_ALL_ISSUES: "view all issues",
  VIEW_TEAM_ISSUES: "view team issues",
  MANAGE_ISSUES: "manage issues",
  VIEW_POLICIES: "view policies",
  MANAGE_POLICIES: "manage policies",
  SUBMIT_EXPENSES: "submit expenses",
  REVIEW_EXPENSES: "review expenses",
  APPROVE_EXPENSES: "approve expenses",
  MANAGE_SDE_CATEGORIES: "manage sde categories",
  MARK_EXPENSES_PAID: "mark expenses paid",
  REQUEST_MEETING: "request meeting",
  VIEW_OWN_MEETINGS: "view own meetings",
  VIEW_TEAM_MEETINGS: "view team meetings",
  APPROVE_MEETING: "approve meeting",
  REJECT_MEETING: "reject meeting",
  MANAGE_MEETINGS: "manage meetings",
  DELETE_MEETINGS: "delete meetings",
} as const;

export const ROLE_NAMES = {
  TENANT_ADMIN: "Tenant Admin",
  ADMIN: "Admin",
  SUPER_ADMIN: "Super Admin",
  HR: "HR",
  EMPLOYEE: "Employee",
  LINE_MANAGER: "Line Manager",
  FINANCE: "Finance",
  FINANCE_HEAD: "Finance Head",
  DIRECTOR: "Director",
} as const;

type Requirement = {
  anyPermissions?: string[];
  allPermissions?: string[];
  anyRoles?: string[];
  allRoles?: string[];
};

const permissionAliases: Record<string, string[]> = {
  "view dashboard": ["view dashboards"],
  "view dashboards": ["view dashboard"],
  "view user profiles": ["view my profile"],
  "view my profile": ["view user profiles"],
};

function normalizePermissionName(name: string): string {
  return name.trim().toLowerCase();
}

function getUserPermissions(user: UserInfo | null): Set<string> {
  if (!user?.roles?.length) return new Set();
  const names = user.roles.flatMap((role) => role.permissions?.map((p) => p.name) ?? []);
  return new Set(names.map(normalizePermissionName));
}

function getUserRoles(user: UserInfo | null): Set<string> {
  if (!user) return new Set();
  const roleNames = user.roles?.map((r) => r.name) ?? [];
  if (user.role) roleNames.push(user.role);
  return new Set(roleNames.map((r) => r.trim().toLowerCase()));
}

export function hasPermission(user: UserInfo | null, permissionName: string): boolean {
  const wanted = normalizePermissionName(permissionName);
  const permissions = getUserPermissions(user);
  if (permissions.has(wanted)) return true;
  const aliases = permissionAliases[wanted] ?? [];
  return aliases.some((alias) => permissions.has(normalizePermissionName(alias)));
}

export function hasRole(user: UserInfo | null, roleName: string): boolean {
  return getUserRoles(user).has(roleName.trim().toLowerCase());
}

export const HR_NON_ASSIGNABLE_ROLES = [
  ROLE_NAMES.SUPER_ADMIN,
  ROLE_NAMES.TENANT_ADMIN,
] as const;

export function isHrOnlyRoleAssigner(user: UserInfo | null): boolean {
  if (!user) return false;
  return hasRole(user, ROLE_NAMES.HR)
    && !hasRole(user, ROLE_NAMES.SUPER_ADMIN)
    && !hasRole(user, ROLE_NAMES.TENANT_ADMIN);
}

export function isProtectedEmployeeRole(roleName: string | null | undefined): boolean {
  const normalized = (roleName ?? "").trim();
  return HR_NON_ASSIGNABLE_ROLES.includes(normalized as (typeof HR_NON_ASSIGNABLE_ROLES)[number]);
}

export function hasAccess(user: UserInfo | null, requirement?: Requirement): boolean {
  if (!requirement) return true;
  const { anyPermissions, allPermissions, anyRoles, allRoles } = requirement;

  if (allPermissions?.length && !allPermissions.every((p) => hasPermission(user, p))) return false;
  if (anyPermissions?.length && !anyPermissions.some((p) => hasPermission(user, p))) return false;
  if (allRoles?.length && !allRoles.every((r) => hasRole(user, r))) return false;
  if (anyRoles?.length && !anyRoles.some((r) => hasRole(user, r))) return false;
  return true;
}

type RouteRule = {
  pattern: RegExp;
  requirement: Requirement;
};

const routeRules: RouteRule[] = [
  { pattern: /^\/$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_DASHBOARD] } },
  { pattern: /^\/calendar$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_DASHBOARD] } },
  { pattern: /^\/my-profile$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_USER_PROFILES] } },
  { pattern: /^\/announcement$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_ANNOUNCEMENTS] } },
  { pattern: /^\/my-attendance$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_OWN_ATTENDANCE] } },
  {
    pattern: /^\/admin-attendance$/,
    requirement: { anyPermissions: [PERMISSIONS.VIEW_ATTENDANCE, PERMISSIONS.VIEW_TEAM_ATTENDANCE] },
  },
  {
    pattern: /^\/admin-weekend-work-days$/,
    requirement: { anyPermissions: [PERMISSIONS.VIEW_ATTENDANCE, PERMISSIONS.MANAGE_SETTINGS] },
  },
  { pattern: /^\/my-leaves$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_OWN_LEAVE, PERMISSIONS.VIEW_LEAVE] } },
  { pattern: /^\/my-meetings$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_OWN_MEETINGS] } },
  {
    pattern: /^\/admin-meetings$/,
    requirement: { anyPermissions: [PERMISSIONS.VIEW_TEAM_MEETINGS, PERMISSIONS.MANAGE_MEETINGS] },
  },
  { pattern: /^\/admin-leaves$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_LEAVE] } },
  { pattern: /^\/admin-work-from-home$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_LEAVE] } },
  { pattern: /^\/admin-leave-balance$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_LEAVE] } },
  { pattern: /^\/admin-leave-category$/, requirement: { anyPermissions: [PERMISSIONS.MANAGE_LEAVE_CATEGORIES] } },
  {
    pattern: /^\/admin-leave-limits$/,
    requirement: { anyPermissions: [PERMISSIONS.VIEW_LEAVE], anyRoles: [ROLE_NAMES.TENANT_ADMIN] },
  },
  { pattern: /^\/holidays$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_HOLIDAYS] } },
  { pattern: /^\/employees(\/.*)?$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_USERS] } },
  {
    pattern: /^\/(employee-profile|hrm\/employee-profile)\/[^/]+$/,
    requirement: { anyPermissions: [PERMISSIONS.VIEW_USER_PROFILES] },
  },
  { pattern: /^\/company\/departments$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_DEPARTMENTS] } },
  { pattern: /^\/company\/designations$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_DESIGNATIONS] } },
  { pattern: /^\/company\/policies$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_POLICIES, PERMISSIONS.MANAGE_POLICIES] } },
  { pattern: /^\/assets$/, requirement: { anyPermissions: [PERMISSIONS.VIEW_ASSETS, PERMISSIONS.MANAGE_ASSETS] } },
  {
    pattern: /^\/issues(\/.*)?$/,
    requirement: {
      anyPermissions: [
        PERMISSIONS.VIEW_OWN_ISSUES,
        PERMISSIONS.VIEW_ALL_ISSUES,
        PERMISSIONS.VIEW_TEAM_ISSUES,
        PERMISSIONS.MANAGE_ISSUES,
      ],
    },
  },
  { pattern: /^\/sde\/my-expenses$/, requirement: { anyPermissions: [PERMISSIONS.SUBMIT_EXPENSES] } },
  { pattern: /^\/sde\/all-expenses$/, requirement: { anyPermissions: [PERMISSIONS.SUBMIT_EXPENSES] } },
  { pattern: /^\/sde\/review$/, requirement: { anyPermissions: [PERMISSIONS.REVIEW_EXPENSES] } },
  { pattern: /^\/sde\/approve$/, requirement: { anyPermissions: [PERMISSIONS.APPROVE_EXPENSES] } },
  { pattern: /^\/sde\/payments$/, requirement: { anyPermissions: [PERMISSIONS.MARK_EXPENSES_PAID] } },
  { pattern: /^\/sde\/categories$/, requirement: { anyPermissions: [PERMISSIONS.MANAGE_SDE_CATEGORIES] } },
  {
    pattern: /^\/administration\/roles-permissions$/,
    requirement: { anyPermissions: [PERMISSIONS.VIEW_ROLES, PERMISSIONS.VIEW_PERMISSIONS, PERMISSIONS.MANAGE_PERMISSIONS] },
  },
  {
    pattern: /^\/administration\/roles-permissions\/[^/]+\/users$/,
    requirement: { anyPermissions: [PERMISSIONS.VIEW_ROLES] },
  },
];

export function getRequirementForPath(pathname: string): Requirement | undefined {
  return routeRules.find((rule) => rule.pattern.test(pathname))?.requirement;
}
