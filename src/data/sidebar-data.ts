import { SidebarCategory } from "@/interface";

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
        permissions: ["view dashboards"],
      },
      {
        id: 2,
        label: "My profile",
        icon: "icon-user",
        link: "/my-profile",
        permissions: ["view my profile"],
      },
      {
        id: 3,
        label: "Announcements",
        icon: "icon-announcement",
        link: "/announcement",
        permissions: ["view announcements"],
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
            permissions: ["view own attendance"],
          },
          {
            label: "Team attendance",
            link: "/admin-attendance",
            permissions: ["view attendance"],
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
            permissions: ["view own leave"],
          },
          {
            label: "Team leaves",
            link: "/admin-leaves",
            permissions: ["view leave"],
          },
          {
            label: "Work from home",
            link: "/admin-work-from-home",
            permissions: ["view leave"],
          },
          {
            label: "Leave categories",
            link: "/admin-leave-category",
            permissions: ["view leave"],
          },
          {
            label: "Leave balance",
            link: "/admin-leave-balance",
            permissions: ["view leave"],
          },
          {
            label: "Per-user leave limits",
            link: "/admin-leave-limits",
            permissions: ["view leave"],
            roles: ["Tenant Admin"],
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
        permissions: ["view holidays"],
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
        permissions: ["view dashboard"],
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
            permissions: ["view departments"],
          },
          {
            label: "Designations",
            link: "/company/designations",
            permissions: ["view designations"],
          },
        ],
      },
      {
        id: 12,
        label: "Employees",
        icon: "icon-users",
        link: "/employees",
        permissions: ["view users"],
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
        permissions: ["view roles", "manage permissions"],
      },
    ],
  },
];

export default sidebarData;
