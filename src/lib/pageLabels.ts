import { ROLE_NAMES } from "@/lib/accessControl";

export type PageLabelOptions = {
  roles?: string[];
};

/**
 * Labels for breadcrumbs and browser tab titles (aligned with sidebar-data.ts).
 */
export function getPageLabel(pathname: string | null, options?: PageLabelOptions): string {
  const p = pathname || "/";

  if (p === "/") return "Overview";

  if (p.startsWith("/auth/sign-in")) return "Sign in";
  if (p.startsWith("/auth/forget-password")) return "Forgot password";
  if (p.startsWith("/auth/reset-password")) return "Reset password";

  if (p.startsWith("/employee-profile") || /^\/employees\/[^/]+$/.test(p)) return "Employee profile";
  if (p === "/employees") return "Employees";

  if (p === "/my-attendance") return "My attendance";
  if (p === "/my-leaves") return "My leaves & WFH";
  if (p === "/my-profile") return "My profile";

  if (p === "/admin-attendance") return "Team attendance";
  if (p === "/admin-weekend-work-days") return "Weekend work days";
  if (p === "/admin-leaves") return "Team leaves";
  if (p === "/admin-work-from-home") return "Work from home";
  if (p === "/admin-leave-category") return "Leave categories";
  if (p === "/admin-leave-balance") return "Leave balance";
  if (p === "/admin-leave-limits") return "Per-user leave limits";

  if (p === "/my-meetings") return "My meetings";
  if (p === "/admin-meetings") return "Team meetings";

  if (p === "/holidays") return "Holidays";
  if (p === "/events") return "Events";
  if (p === "/calendar") return "Calendar";

  if (p === "/announcement") return "Announcements";
  if (p.startsWith("/announcement/")) return "Announcement";

  if (p === "/company/departments") return "Departments";
  if (p === "/company/designations") return "Designations";
  if (p === "/company/policies") return "Policies";
  if (p === "/company/privacy-and-policy") return "Privacy and Policy";

  if (p.startsWith("/administration/roles-permissions/") && p.endsWith("/users")) return "Role users";
  if (p.startsWith("/administration/roles-permissions")) return "Roles & permissions";

  if (p === "/assets") return "Assets";
  if (p === "/issues") return "Issues";
  if (p.startsWith("/issues/")) return "Issue";

  if (p === "/sde/all-expenses") return "All expenses";
  if (p === "/sde/my-expenses") return "My expenses";
  if (p === "/sde/review") return "Finance review";
  if (p === "/sde/approve") {
    const roles = options?.roles ?? [];
    if (roles.includes(ROLE_NAMES.TENANT_ADMIN) || roles.includes(ROLE_NAMES.SUPER_ADMIN)) {
      return "Tenant Admin approval";
    }
    return "Finance Head approval";
  }
  if (p === "/sde/payments") return "Payment updates";
  if (p === "/sde/categories") return "SDE categories";

  if (p === "/404-error" || p === "/not-found") return "Page not found";
  if (p === "/dashboard" || p.startsWith("/dashboard/")) return "Overview";

  return "HRM System";
}
