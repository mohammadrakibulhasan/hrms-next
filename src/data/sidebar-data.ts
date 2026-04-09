import { SidebarCategory } from '@/interface';

const sidebarData: SidebarCategory[] = [
  {
    id: 1,
    category: 'General',
    items: [
      {
        id: 1,
        label: 'Dashboards',
        icon: 'icon-house',
        link: '/',
        permissions: ['view dashboards'],
      },
      {
        id: 2,
        label: 'My Profile',
        icon: 'icon-user',
        link: '/my-profile',
        permissions: ['view my profile'],
      },
      {
        id: 3,
        label: 'Announcement',
        icon: 'icon-announcement',
        link: '/announcement',
        permissions: ['view announcements'],
      },
    ],
  },
  {
    id: 2,
    category: 'attendance & Leave',
    items: [
      {
        id: 4,
        label: 'My attendance',
        icon: 'icon-table-list',
        link: '/my-attendance',
        permissions: ['view own attendance'],
      },
      {
        id: 5,
        label: 'Team attendance',
        icon: 'icon-table-list',
        link: '/admin-attendance',
        permissions: ['view attendance'],
      },
      {
        id: 6,
        label: 'My Leaves',
        icon: 'icon-house-person-leave',
        link: '/my-leaves',
        permissions: ['view own leave'],
      },
      {
        id: 7,
        label: 'Team Leaves',
        icon: 'icon-house-person-leave',
        link: '/admin-leaves',
        permissions: ['view leave'],
      },
      {
        id: 7.1,
        label: 'Work from home',
        icon: 'icon-house-laptop',
        link: '/admin-work-from-home',
        permissions: ['view leave'],
      },
      {
        id: 7.2,
        label: 'Leave Category',
        icon: 'icon-table-list', // Changed to a valid existing icon
        link: '/admin-leave-category',
        permissions: ['manage leave'],
      },
      {
        id: 7.5,
        label: 'Leave Balance',
        icon: 'icon-file',
        link: '/admin-leave-balance',
        permissions: ['view leave'],
      },
    ],
  },


  {
    id: 3,
    category: 'Events & Holidays',
    items: [
      {
        id: 8,
        label: 'Holidays',
        icon: 'icon-umbrella-beach',
        link: '/holidays',
        permissions: ['view holidays'],
      },
      // {
      //   id: 9,
      //   label: 'Events',
      //   icon: 'icon-event',
      //   link: '/events',
      // },
    ],
  },
  {
    id: 4,
    category: 'Calendar',
    items: [
      {
        id: 10,
        label: 'Calendar',
        icon: 'icon-calendar',
        link: '/calendar',
        permissions: ['view dashboard'],
      },
    ],
  },
  {
    id: 4,
    category: 'Company',
    items: [
      {
        id: 11,
        label: 'Company',
        icon: 'icon-hrm',
        subItems: [
          {
            label: 'Departments',
            link: '/company/departments',
            permissions: ['view departments'],
          },
          {
            label: 'Designations',
            link: '/company/designations',
            permissions: ['view designations'],
          },
          // {
          //   label: 'Privacy and Policy',
          //   link: '/company/privacy-and-policy',
          // },
        ],
      },
      {
        id: 12,
        label: 'Employees',
        icon: 'icon-users',
        link: '/employees',
        permissions: ['view users'],
      },
    ],
  },
  {
    id: 5,
    category: 'Administration',
    items: [
      {
        id: 13,
        label: 'Roles & Permissions',
        icon: 'icon-security-user', // Assuming this icon exists or use a generic one like 'icon-settings'
        link: '/administration/roles-permissions',
        permissions: ['view roles', 'manage permissions'],
      },
    ],
  },
];

export default sidebarData;
