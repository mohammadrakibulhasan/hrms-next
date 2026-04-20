"use client";
import { usePathname } from "next/navigation";

/**
 * Browser tab titles aligned with sidebar module names (see sidebar-data.ts).
 */
export function getPageTitle(pathname: string | null): string {
  const p = pathname || "/";

  if (p === "/") return "Dashboard";

  if (p.startsWith("/auth/sign-in")) return "Sign In";
  if (p.startsWith("/auth/forget-password")) return "Forgot Password";
  if (p.startsWith("/auth/reset-password")) return "Reset Password";

  if (p.startsWith("/employee-profile")) return "Employee Profile";
  if (/^\/employees\/[^/]+$/.test(p)) return "Employee Profile";
  if (p === "/employees") return "Employees";

  if (p === "/my-attendance") return "My Attendance";
  if (p === "/my-leaves") return "My Leaves";
  if (p === "/my-profile") return "My Profile";

  if (p === "/admin-attendance") return "Team Attendance";
  if (p === "/admin-leaves") return "Team Leaves";
  if (p === "/admin-work-from-home") return "Work from home";
  if (p === "/admin-leave-category") return "Leave Category";
  if (p === "/admin-leave-balance") return "Leave Balance";
  if (p === "/admin-leave-limits") return "Per-user leave limits";

  if (p === "/holidays") return "Holidays";
  if (p === "/events") return "Events";
  if (p === "/calendar") return "Calendar";
  if (p === "/announcement") return "Announcement";

  if (p === "/company/departments") return "Departments";
  if (p === "/company/designations") return "Designations";
  if (p === "/company/privacy-and-policy") return "Privacy and Policy";

  if (p.startsWith("/administration/roles-permissions")) return "Roles & Permissions";

  if (p === "/404-error" || p === "/not-found") return "Page Not Found";

  if (p === "/dashboard" || p.startsWith("/dashboard/")) return "Dashboard";

  return "HRM System";
}

const usePageTitle = () => {
  const pathname = usePathname();
  return getPageTitle(pathname);
};

export default usePageTitle;
