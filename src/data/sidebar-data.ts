import { SidebarCategory } from "@/interface";
import { PERMISSIONS, ROLE_NAMES } from "@/lib/accessControl";

/**
 * Navigation hierarchy: section headings (GENERAL, etc.) + collapsible groups where it helps scanning.
 * Permissions mirror backend feature gates.
 */
const sidebarData: SidebarCategory[] = [
  {
    id: 1,
    category: "General",
    items: [
      {
        id: 1,
        label: "Overview",
        icon: "icon-house",
        link: "/",
        permissions: [PERMISSIONS.VIEW_DASHBOARD],
      },
      {
        id: 2,
        label: "My profile",
        icon: "icon-user",
        link: "/my-profile",
        permissions: [PERMISSIONS.VIEW_USER_PROFILES],
      },
    ],
  },
  {
    id: 2,
    category: "Attendance & leave",
    items: [
      {
        id: 20,
        label: "Attendance",
        icon: "icon-table-list",
        subItems: [
          {
            label: "My attendance",
            link: "/my-attendance",
            permissions: [PERMISSIONS.VIEW_OWN_ATTENDANCE],
          },
          {
            label: "Team attendance",
            link: "/admin-attendance",
            permissions: [PERMISSIONS.VIEW_ATTENDANCE],
          },
          {
            label: "Weekend work days",
            link: "/admin-weekend-work-days",
            permissions: [PERMISSIONS.VIEW_ATTENDANCE, PERMISSIONS.MANAGE_SETTINGS],
          },
        ],
      },
      {
        id: 21,
        label: "Leave",
        icon: "icon-house-person-leave",
        subItems: [
          {
            label: "My leaves & WFH",
            link: "/my-leaves",
            permissions: [PERMISSIONS.VIEW_OWN_LEAVE],
          },
          {
            label: "Team leaves",
            link: "/admin-leaves",
            permissions: [PERMISSIONS.VIEW_LEAVE],
          },
          {
            label: "Work from home",
            link: "/admin-work-from-home",
            permissions: [PERMISSIONS.VIEW_LEAVE],
          },
          {
            label: "Leave categories",
            link: "/admin-leave-category",
            permissions: [PERMISSIONS.MANAGE_LEAVE_CATEGORIES],
          },
          {
            label: "Leave balance",
            link: "/admin-leave-balance",
            permissions: [PERMISSIONS.VIEW_LEAVE],
          },
          {
            label: "Per-user leave limits",
            link: "/admin-leave-limits",
            permissions: [PERMISSIONS.VIEW_LEAVE],
            roles: [ROLE_NAMES.TENANT_ADMIN, ROLE_NAMES.SUPER_ADMIN, ROLE_NAMES.HR],
          },
        ],
      },
      {
        id: 22,
        label: "Meetings",
        icon: "icon-calendar",
        subItems: [
          {
            label: "My meetings",
            link: "/my-meetings",
            permissions: [PERMISSIONS.VIEW_OWN_MEETINGS],
          },
          {
            label: "Team meetings",
            link: "/admin-meetings",
            permissions: [PERMISSIONS.VIEW_TEAM_MEETINGS, PERMISSIONS.MANAGE_MEETINGS],
          },
        ],
      },
    ],
  },
  {
    id: 3,
    category: "Events & Holidays",
    items: [
      {
        id: 8,
        label: "Holidays",
        icon: "icon-umbrella-beach",
        link: "/holidays",
        permissions: [PERMISSIONS.VIEW_HOLIDAYS],
      },
      {
        id: 10,
        label: "Calendar",
        icon: "icon-calendar",
        link: "/calendar",
        permissions: [PERMISSIONS.VIEW_DASHBOARD],
      },
    ],
  },
  {
    id: 5,
    category: "Company",
    items: [
      {
        id: 11,
        label: "Organization",
        icon: "icon-hrm",
        excludeRoles: [ROLE_NAMES.ADMIN],
        subItems: [
          {
            label: "Departments",
            link: "/company/departments",
            permissions: [PERMISSIONS.VIEW_DEPARTMENTS],
          },
          {
            label: "Designations",
            link: "/company/designations",
            permissions: [PERMISSIONS.VIEW_DESIGNATIONS],
          },
          {
            label: "Policies",
            link: "/company/policies",
            permissions: [PERMISSIONS.VIEW_POLICIES, PERMISSIONS.MANAGE_POLICIES],
          },
        ],
      },
      {
        id: 12,
        label: "Employees",
        icon: "icon-users",
        link: "/employees",
        permissions: [PERMISSIONS.VIEW_USERS],
        excludeRoles: [ROLE_NAMES.ADMIN],
      },
      {
        id: 14,
        label: "Announcements",
        icon: "icon-announcement",
        link: "/announcement",
        permissions: [PERMISSIONS.VIEW_ANNOUNCEMENTS],
      },
    ],
  },
  {
    id: 6,
    category: "Assets & support",
    items: [
      {
        id: 60,
        label: "Assets",
        icon: "icon-computer",
        link: "/assets",
        permissions: [PERMISSIONS.VIEW_ASSETS, PERMISSIONS.MANAGE_ASSETS],
      },
      {
        id: 61,
        label: "Issues",
        icon: "icon-notes",
        link: "/issues",
        permissions: [
          PERMISSIONS.VIEW_OWN_ISSUES,
          PERMISSIONS.VIEW_ALL_ISSUES,
          PERMISSIONS.VIEW_TEAM_ISSUES,
          PERMISSIONS.MANAGE_ISSUES,
        ],
      },
    ],
  },
  {
    id: 7,
    category: "SDE",
    items: [
      {
        id: 70,
        label: "All expenses",
        icon: "icon-wallet",
        link: "/sde/all-expenses",
        permissions: [PERMISSIONS.SUBMIT_EXPENSES],
        roles: [ROLE_NAMES.TENANT_ADMIN, ROLE_NAMES.FINANCE, ROLE_NAMES.FINANCE_HEAD, ROLE_NAMES.SUPER_ADMIN],
      },
      {
        id: 71,
        label: "My expenses",
        icon: "icon-wallet",
        link: "/sde/my-expenses",
        permissions: [PERMISSIONS.SUBMIT_EXPENSES],
        roles: [ROLE_NAMES.EMPLOYEE, ROLE_NAMES.LINE_MANAGER, ROLE_NAMES.HR, ROLE_NAMES.ADMIN],
      },
      {
        id: 72,
        label: "Finance review",
        icon: "icon-files",
        link: "/sde/review",
        permissions: [PERMISSIONS.REVIEW_EXPENSES],
      },
      {
        id: 73,
        label: "Finance Head approval",
        icon: "icon-clipboard-list-check",
        link: "/sde/approve",
        permissions: [PERMISSIONS.APPROVE_EXPENSES],
        roles: [ROLE_NAMES.FINANCE_HEAD],
      },
      {
        id: 76,
        label: "Tenant Admin approval",
        icon: "icon-clipboard-list-check",
        link: "/sde/approve",
        permissions: [PERMISSIONS.APPROVE_EXPENSES],
        roles: [ROLE_NAMES.TENANT_ADMIN, ROLE_NAMES.SUPER_ADMIN],
      },
      {
        id: 74,
        label: "Payment updates",
        icon: "icon-money-check-dollar",
        link: "/sde/payments",
        permissions: [PERMISSIONS.MARK_EXPENSES_PAID],
      },
      {
        id: 75,
        label: "SDE categories",
        icon: "icon-tags",
        link: "/sde/categories",
        permissions: [PERMISSIONS.MANAGE_SDE_CATEGORIES],
      },
    ],
  },
  {
    id: 8,
    category: "Administration",
    items: [
      {
        id: 13,
        label: "Roles & permissions",
        icon: "icon-security-user",
        link: "/administration/roles-permissions",
        permissions: [PERMISSIONS.VIEW_ROLES, PERMISSIONS.MANAGE_PERMISSIONS],
      },
    ],
  },
];

export default sidebarData;
