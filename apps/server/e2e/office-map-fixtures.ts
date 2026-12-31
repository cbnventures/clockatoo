import type {
  E2e_OfficeMapFixtures_Page,
  E2e_OfficeMapFixtures_VoidAsync,
} from '../src/types/e2e/office-map-fixtures.d.ts';

/**
 * Office Map Fixtures - Mock Office Map.
 *
 * Gives punch scenarios a known address and keeps map requests local.
 * The search result matches the simulated office geolocation.
 *
 * @param {E2e_OfficeMapFixtures_Page} page - Page.
 *
 * @returns {E2e_OfficeMapFixtures_VoidAsync}
 *
 * @since 1.0.0
 */
export async function mockOfficeMap(page: E2e_OfficeMapFixtures_Page): E2e_OfficeMapFixtures_VoidAsync {
  await page.route('**/api/v1/office/map/geocode?**', async (route) => {
    await route.fulfill({
      headers: { 'cache-control': 'no-store' },
      json: {
        results: [{
          displayName: 'Test Office',
          latitude: 30,
          longitude: -95,
        }],
      },
    });

    return;
  });

  await page.route('**/api/v1/office/map/tiles/**', async (route) => {
    await route.fulfill({
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#eee"/></svg>',
      contentType: 'image/svg+xml',
      headers: { 'cache-control': 'no-store' },
    });

    return;
  });

  return;
}
