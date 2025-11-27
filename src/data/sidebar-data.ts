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
      },
      {
        id: 2,
        label: 'My Profile',
        icon: 'icon-user',
        link: '/main-pages/my-profile',
      },
      {
        id: 3,
        label: 'Announcement',
        icon: 'icon-announcement',
        link: '/main-pages/announcement',
      },
    ],
  },
  {
    id: 2,
    category: 'Attandance & Leave',
    items: [
      {
        id: 4,
        label: 'My Attandance',
        icon: 'icon-table-list',
        link: '/main-pages/my-attandance',
      },
      {
        id: 5,
        label: 'Admin Attandance',
        icon: 'icon-table-list',
        link: '/main-pages/admin-attandance',
      },
      {
        id: 6,
        label: 'My Leaves',
        icon: 'icon-house-person-leave',
        link: '/main-pages/my-leaves',
      },
      {
        id: 7,
        label: 'Admin Leaves',
        icon: 'icon-house-person-leave',
        link: '/main-pages/admin-leaves',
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
        link: '/main-pages/holidays',
      },
      {
        id: 9,
        label: 'Events',
        icon: 'icon-event',
        link: '/main-pages/events',
      },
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
        link: '/main-pages/calendar',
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
            link: '/main-pages/company/departments',
          },
          {
            label: 'Designations',
            link: '/main-pages/company/designations',
          },
          {
            label: 'Privacy and Policy',
            link: '/main-pages/company/privacy-and-policy',
          },
        ],
      },
      {
        id: 12,
        label: 'Employees',
        icon: 'icon-users',
        link: '/main-pages/employees',
      },
    ],
  },
];

export default sidebarData;
