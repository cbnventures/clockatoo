import type {
  Web_AppNavigation_IsCheckinPath_Pathname,
  Web_AppNavigation_IsCheckinPath_Returns,
  Web_AppNavigation_Items,
  Web_AppNavigation_PathMatch,
  Web_AppNavigation_Paths,
  Web_AppNavigation_ResolveAppNavigationPath_Pathname,
  Web_AppNavigation_Route,
} from '@/types/web/app-navigation.d.ts';
import type { Web_Components_View } from '@/types/web/components.d.ts';

/**
 * App Navigation - App Navigation Paths.
 *
 * Owns every bookmarkable Clockatoo console address plus the standalone
 * staff check-in and printable office poster addresses.
 *
 * @since 1.0.0
 */
export const appNavigationPaths: Web_AppNavigation_Paths = {
  account: '/account',
  checkin: '/checkin',
  displayQr: '/display/qr',
  officePoster: '/settings/office/poster',
  review: '/review',
  root: '/',
  settings: '/settings',
  timesheets: '/timesheets',
  today: '/today',
};

/**
 * App Navigation - Is Checkin Path.
 *
 * Reports whether the browser pathname targets the standalone external staff
 * PIN check-in page (/checkin or legacy /clock) outside the admin console.
 *
 * @param {Web_AppNavigation_IsCheckinPath_Pathname} pathname - Pathname.
 *
 * @returns {Web_AppNavigation_IsCheckinPath_Returns}
 *
 * @since 1.0.0
 */
export const isCheckinPath = (pathname: Web_AppNavigation_IsCheckinPath_Pathname): Web_AppNavigation_IsCheckinPath_Returns => (
  pathname === appNavigationPaths['checkin']
  || pathname === '/clock'
);

/**
 * App Navigation - App Navigation Items.
 *
 * Defines admin-only console navigation items separately from the shared
 * shell so sidebar and mobile tabs stay consistent.
 *
 * @since 1.0.0
 */
export const appNavigationItems: Web_AppNavigation_Items = [
  {
    groups: [{
      id: 'today',
      label: 'Today',
      pages: [{
        id: 'today',
        label: 'Today',
      }],
    }],
    icon: 'overview',
    id: 'today',
    label: 'Today',
  },
  {
    groups: [{
      id: 'review',
      label: 'Review',
      pages: [{
        id: 'review',
        label: 'Review',
      }],
    }],
    icon: 'bell',
    id: 'review',
    label: 'Review',
  },
  {
    description: 'Pay periods and hours',
    groups: [{
      id: 'timesheets',
      label: 'Timesheets',
      pages: [{
        id: 'timesheets',
        label: 'Timesheets',
      }],
    }],
    icon: 'logs',
    id: 'timesheets',
    label: 'Timesheets',
  },
  {
    description: 'People, office, rules, exports, notice, and history',
    groups: [{
      id: 'settings',
      label: 'Settings',
      pages: [{
        id: 'settings',
        label: 'Settings',
      }],
    }],
    icon: 'settings',
    id: 'settings',
    label: 'Settings',
  },
];

/**
 * App Navigation - App Route For View.
 *
 * Maps a Clockatoo console view identifier to its canonical URL path so shell
 * navigation and browser history share one address table.
 *
 * @param {Web_Components_View} view - View.
 *
 * @returns {Web_AppNavigation_Route}
 *
 * @since 1.0.0
 */
export const appRouteForView = (view: Web_Components_View): Web_AppNavigation_Route => {
  switch (view) {
    case 'review': {
      return {
        path: appNavigationPaths['review'],
        view,
      };
    }

    case 'security': {
      return {
        path: appNavigationPaths['account'],
        view,
      };
    }

    case 'settings': {
      return {
        path: appNavigationPaths['settings'],
        view,
      };
    }

    case 'timesheets': {
      return {
        path: appNavigationPaths['timesheets'],
        view,
      };
    }

    default: {
      return {
        path: appNavigationPaths['today'],
        view: 'today',
      };
    }
  }
};

/**
 * App Navigation - Resolve App Navigation Path.
 *
 * Parses a browser pathname into an admin console view route. Unknown paths
 * fall back to Today with History API replacement.
 *
 * @param {Web_AppNavigation_ResolveAppNavigationPath_Pathname} pathname - Pathname.
 *
 * @returns {Web_AppNavigation_PathMatch}
 *
 * @since 1.0.0
 */
export const resolveAppNavigationPath = (pathname: Web_AppNavigation_ResolveAppNavigationPath_Pathname): Web_AppNavigation_PathMatch => {
  if (pathname === appNavigationPaths['root']) {
    return {
      path: pathname,
      replace: false,
      route: {
        path: pathname,
        view: 'today',
      },
    };
  }

  for (const view of [
    'today',
    'review',
    'timesheets',
    'settings',
    'security',
  ] as const) {
    const route: Web_AppNavigation_Route = appRouteForView(view);

    if (pathname === route['path']) {
      return {
        path: route['path'],
        replace: false,
        route,
      };
    }
  }

  const route: Web_AppNavigation_Route = appRouteForView('today');

  return {
    path: route['path'],
    replace: true,
    route,
  };
};
