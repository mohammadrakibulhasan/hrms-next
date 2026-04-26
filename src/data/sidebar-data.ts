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
      {
        id: 3,
        label: "Announcements",
        icon: "icon-announcement",
        link: "/announcement",
        permissions: [PERMISSIONS.VIEW_ANNOUNCEMENTS],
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
            roles: [ROLE_NAMES.TENANT_ADMIN],
          },
        ],
      },
    ],
  },
  {
    id: 3,
    category: "Events & holidays",
    items: [
      {
        id: 8,
        label: "Holidays",
        icon: "icon-umbrella-beach",
        link: "/holidays",
        permissions: [PERMISSIONS.VIEW_HOLIDAYS],
      },
    ],
  },
  {
    id: 4,
    category: "Calendar",
    items: [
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
        ],
      },
      {
        id: 12,
        label: "Employees",
        icon: "icon-users",
        link: "/employees",
        permissions: [PERMISSIONS.VIEW_USERS],
      },
    ],
  },
  {
    id: 6,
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
