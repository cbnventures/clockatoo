import type { Web_Components_View } from '@/types/web/components.d.ts';
import type {
  Web_Navigation_Items,
  Web_Navigation_PathMatch,
} from '@/types/web/navigation.d.ts';

/**
 * App Navigation.
 *
 * @since 1.0.0
 */
export type Web_AppNavigation_Paths = {
  account: string;
  checkin: string;
  displayQr: string;
  officePoster: string;
  review: string;
  root: string;
  settings: string;
  timesheets: string;
  today: string;
};

export type Web_AppNavigation_Items = Web_Navigation_Items;

export type Web_AppNavigation_Route = {
  path: string;
  view: Web_Components_View;
};

export type Web_AppNavigation_PathMatch = Web_Navigation_PathMatch<Web_AppNavigation_Route>;

export type Web_AppNavigation_ResolveAppNavigationPath_Pathname = string;

export type Web_AppNavigation_IsCheckinPath_Pathname = string;

export type Web_AppNavigation_IsCheckinPath_Returns = boolean;
