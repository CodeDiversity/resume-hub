export type RouteMatchPattern = `/${string}`;

export interface NavigationDestination {
  id: string;
  label: string;
  path: `/${string}`;
  order: number;
  matchPaths?: RouteMatchPattern[];
  children?: NavigationDestination[];
}

export interface NavigationGroup {
  id: string;
  label: string;
  order: number;
  items: NavigationDestination[];
}

export interface MobileUtilityEntry {
  id: 'user-email' | 'logout';
  type: 'info' | 'action';
  label: string;
}

export const navigationGroups: NavigationGroup[] = [
  {
    id: 'home',
    label: 'Overview',
    order: 1,
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        path: '/dashboard',
        order: 1,
      },
    ],
  },
  {
    id: 'prepare',
    label: 'Prepare',
    order: 2,
    items: [
      {
        id: 'bullets',
        label: 'Bullets',
        path: '/bullets',
        order: 1,
        matchPaths: ['/bullets/add', '/bullets/:id'],
      },
      {
        id: 'jobs',
        label: 'Jobs',
        path: '/jobs',
        order: 2,
        matchPaths: ['/jobs/:id', '/jobs/:id/analysis', '/jobs/:id/parse'],
      },
      {
        id: 'applications',
        label: 'Applications',
        path: '/applications',
        order: 3,
      },
    ],
  },
  {
    id: 'build',
    label: 'Build',
    order: 3,
    items: [
      {
        id: 'build-resume',
        label: 'Build Resume',
        path: '/resumes/build',
        order: 1,
      },
    ],
  },
  {
    id: 'profile',
    label: 'Profile',
    order: 4,
    items: [
      {
        id: 'profile',
        label: 'Profile',
        path: '/profile',
        order: 1,
        children: [
          {
            id: 'work-history',
            label: 'Work History',
            path: '/work-history',
            order: 1,
          },
          {
            id: 'projects',
            label: 'Projects',
            path: '/projects',
            order: 2,
          },
          {
            id: 'education',
            label: 'Education',
            path: '/education',
            order: 3,
          },
          {
            id: 'training',
            label: 'Training',
            path: '/training',
            order: 4,
          },
          {
            id: 'skills',
            label: 'Skills',
            path: '/skills',
            order: 5,
          },
        ],
      },
      {
        id: 'settings',
        label: 'Account Settings',
        path: '/settings',
        order: 2,
      },
    ],
  },
];

export const mobileUtilityEntries: MobileUtilityEntry[] = [
  {
    id: 'user-email',
    type: 'info',
    label: 'Signed in',
  },
  {
    id: 'logout',
    type: 'action',
    label: 'Logout',
  },
];
