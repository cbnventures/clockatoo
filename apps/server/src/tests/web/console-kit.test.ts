import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  appNavigationItems,
  appRouteForView,
  isCheckinPath,
  resolveAppNavigationPath,
} from '@/web/app-navigation.ts';
import {
  applyNavigationPath,
  closeNavSheetStack,
  createMoreNavSheetLevel,
  createNavSheetLevel,
  findNavigationGroup,
  firstNavigationView,
  openNavSheetStack,
  phoneNavigationLabel,
  phoneTabAction,
  phoneTabs,
  popNavSheetStack,
  pushNavigationPath,
  pushNavSheetStack,
  replaceNavigationPath,
  startNavigationHistory,
  visibleNavigationItems,
} from '@/web/navigation.ts';
import { checkPasswordStrength } from '@/web/password-strength.ts';

import type {
  Tests_Web_ConsoleKit_ActiveListener,
  Tests_Web_ConsoleKit_Browser,
  Tests_Web_ConsoleKit_Cleanup,
  Tests_Web_ConsoleKit_FirstGroup,
  Tests_Web_ConsoleKit_FirstItem,
  Tests_Web_ConsoleKit_FoundGroup,
  Tests_Web_ConsoleKit_GroupItem,
  Tests_Web_ConsoleKit_Items,
  Tests_Web_ConsoleKit_Level,
  Tests_Web_ConsoleKit_Listener,
  Tests_Web_ConsoleKit_PathList,
  Tests_Web_ConsoleKit_Stack,
  Tests_Web_ConsoleKit_Tabs,
} from '@/types/tests/web/console-kit.test.d.ts';

/**
 * Console Kit - Console Kit.
 *
 * Verifies Clockatoo's shared console navigation, route resolution, phone
 * tab overflow rules, authentication code hints, and password strength meter scoring.
 *
 * @since 1.0.0
 */
describe('console kit', () => {
  it('resolves every Clockatoo admin console route, detects /checkin, and replaces unknown paths', () => {
    expect(isCheckinPath('/checkin')).toBe(true);

    expect(isCheckinPath('/clock')).toBe(true);

    expect(isCheckinPath('/today')).toBe(false);

    expect(appRouteForView('security')).toEqual({
      path: '/account',
      view: 'security',
    });

    expect(resolveAppNavigationPath('/')).toEqual({
      path: '/',
      replace: false,
      route: {
        path: '/',
        view: 'today',
      },
    });

    expect(resolveAppNavigationPath('/account')).toEqual({
      path: '/account',
      replace: false,
      route: {
        path: '/account',
        view: 'security',
      },
    });

    expect(resolveAppNavigationPath('/timesheets')).toEqual({
      path: '/timesheets',
      replace: false,
      route: {
        path: '/timesheets',
        view: 'timesheets',
      },
    });

    expect(resolveAppNavigationPath('/unknown-screen')).toEqual({
      path: '/today',
      replace: true,
      route: {
        path: '/today',
        view: 'today',
      },
    });

    return;
  });

  it('fits all 4 admin console phone tabs directly without More overflow', () => {
    const adminItems: Tests_Web_ConsoleKit_Items = visibleNavigationItems(appNavigationItems, () => true);
    const adminTabs: Tests_Web_ConsoleKit_Tabs = phoneTabs(adminItems);

    expect(adminTabs['tabs']).toHaveLength(4);

    expect(adminTabs['more']).toHaveLength(0);

    const moreLevel: Tests_Web_ConsoleKit_Level = createMoreNavSheetLevel(adminItems.slice(3));
    const firstGroup: Tests_Web_ConsoleKit_FirstGroup = moreLevel['groups'][0];

    expect(moreLevel['id']).toBe('more');

    expect(firstGroup).toBeDefined();

    if (firstGroup !== undefined) {
      expect(firstGroup['rows']).toHaveLength(1);
    }

    const opened: Tests_Web_ConsoleKit_Stack = openNavSheetStack(moreLevel);
    const pushed: Tests_Web_ConsoleKit_Stack = pushNavSheetStack(opened, {
      groups: [],
      id: 'nested',
      parentTitle: 'More',
      title: 'Nested',
    });

    expect(pushed).toHaveLength(2);

    expect(popNavSheetStack(pushed)).toHaveLength(1);

    expect(closeNavSheetStack()).toHaveLength(0);

    const firstItem: Tests_Web_ConsoleKit_FirstItem = adminTabs['tabs'][0];

    if (firstItem !== undefined) {
      expect(phoneTabAction(firstItem, 'today')).toEqual({ kind: 'scroll-top' });

      expect(phoneTabAction(firstItem, 'review')).toEqual({
        kind: 'navigate',
        view: 'today',
      });
    }

    return;
  });

  it('scores password strength consistently with minimum 12 characters', () => {
    expect(checkPasswordStrength('short')['score']).toBe(0);

    expect(checkPasswordStrength('password1234')['score']).toBeLessThan(3);

    expect(checkPasswordStrength('aaaaaaaaaaaa')['score']).toBeLessThan(3);

    expect(checkPasswordStrength('abcdef123456')['score']).toBeLessThan(3);

    expect(checkPasswordStrength('Clockatoo1234')['score']).toBeLessThan(4);

    expect(checkPasswordStrength('maple-river-cobalt-9821!')['score']).toBe(4);

    return;
  });

  it('handles browser history navigation, grouped sheets, and navigation edge cases', () => {
    const pushed: Tests_Web_ConsoleKit_PathList = [];
    const replaced: Tests_Web_ConsoleKit_PathList = [];
    const routes: Tests_Web_ConsoleKit_PathList = [];
    let popListener: Tests_Web_ConsoleKit_Listener = undefined;
    const browser: Tests_Web_ConsoleKit_Browser = {
      addEventListener: (_type, listener) => {
        popListener = listener;

        return;
      },
      history: {
        pushState: (_data, _unused, url) => {
          if (typeof url === 'string') {
            pushed.push(url);
          }

          return;
        },
        replaceState: (_data, _unused, url) => {
          if (typeof url === 'string') {
            replaced.push(url);
          }

          return;
        },
      },
      location: { pathname: '/unknown-path' },
      removeEventListener: () => {
        popListener = undefined;

        return;
      },
    };
    const cleanup: Tests_Web_ConsoleKit_Cleanup = startNavigationHistory(
      browser,
      resolveAppNavigationPath,
      (route) => {
        routes.push(route['view']);

        return;
      },
    );

    expect(replaced).toEqual(['/today']);

    expect(routes).toEqual(['today']);

    pushNavigationPath(browser, '/unknown-path');

    expect(pushed).toEqual([]);

    pushNavigationPath(browser, '/today');

    expect(pushed).toEqual(['/today']);

    replaceNavigationPath(browser, '/review');

    expect(replaced).toEqual([
      '/today',
      '/review',
    ]);

    if (popListener !== undefined) {
      (popListener as Tests_Web_ConsoleKit_ActiveListener)();
    }

    cleanup();

    expect(applyNavigationPath(browser, resolveAppNavigationPath, () => undefined)).toEqual({
      path: '/today',
      view: 'today',
    });

    const groupedItem: Tests_Web_ConsoleKit_GroupItem = {
      description: 'Grouped screens',
      groups: [
        {
          id: 'g1',
          label: 'Group One',
          pages: [{
            count: 2,
            description: 'First page',
            icon: 'clock',
            id: 'review',
            label: 'Review',
          }],
        },
        {
          id: 'g2',
          label: 'Group Two',
          pages: [{
            id: 'today',
            label: 'Today',
          }],
        },
      ],
      icon: 'settings',
      id: 'grouped',
      isGroup: true,
      label: 'Grouped',
      shortLabel: 'Grp',
    };

    expect(phoneNavigationLabel(groupedItem)).toBe('Grp');

    const foundGroup: Tests_Web_ConsoleKit_FoundGroup = findNavigationGroup([groupedItem], 'today');

    expect(foundGroup).toBeDefined();

    if (foundGroup !== undefined) {
      expect(foundGroup['id']).toBe('g2');
    }

    expect(findNavigationGroup([groupedItem], 'security')).toBeUndefined();

    expect(phoneTabAction(groupedItem, 'review')).toEqual({
      kind: 'open-sheet',
      level: createNavSheetLevel(groupedItem),
    });

    expect(phoneTabAction(groupedItem, 'review', 'grouped')).toEqual({ kind: 'close-sheet' });

    const moreGrouped: Tests_Web_ConsoleKit_FirstGroup = createMoreNavSheetLevel([groupedItem])['groups'][0];

    expect(moreGrouped).toBeDefined();

    if (moreGrouped !== undefined) {
      expect(moreGrouped['rows']).toHaveLength(1);
    }

    const singleStack: Tests_Web_ConsoleKit_Stack = openNavSheetStack(createNavSheetLevel(groupedItem, 'More'));

    expect(popNavSheetStack(singleStack)).toHaveLength(1);

    expect(() => firstNavigationView({
      groups: [],
      icon: 'clock',
      id: 'empty',
      label: 'Empty',
    })).toThrow();

    return;
  });

  return;
});
