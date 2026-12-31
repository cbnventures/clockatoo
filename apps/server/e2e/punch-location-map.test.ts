import { once } from 'node:events';
import {
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  expect,
  test,
} from '@playwright/test';

import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { createFakeClock } from '../src/lib/clock.js';
import { Runner as Database } from '../src/lib/database.js';
import { publishStaffNotice } from '../src/lib/notice.js';
import { updateOfficeLocation } from '../src/lib/office.js';
import { hashSecret } from '../src/lib/password.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../src/lib/schema.js';
import {
  initializeSettings,
  updateSettings,
} from '../src/lib/settings.js';
import { createUser } from '../src/lib/users.js';

import type {
  E2e_PunchLocationMap_Address,
  E2e_PunchLocationMap_App,
  E2e_PunchLocationMap_Bool,
  E2e_PunchLocationMap_Buffer,
  E2e_PunchLocationMap_Clock,
  E2e_PunchLocationMap_Config,
  E2e_PunchLocationMap_Database,
  E2e_PunchLocationMap_Directory,
  E2e_PunchLocationMap_Locator,
  E2e_PunchLocationMap_MaybeServer,
  E2e_PunchLocationMap_String,
  E2e_PunchLocationMap_StringArray,
  E2e_PunchLocationMap_User,
} from '../src/types/e2e/punch-location-map.test.d.ts';

/**
 * Punch Location Map - Sample Tile Png.
 *
 * Minimal valid 1x1 PNG tile served by the local mock upstream tile server
 * during end-to-end verification of the proxied map layer.
 *
 * @since 1.0.0
 */
const sampleTilePng: E2e_PunchLocationMap_Buffer = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2dIAAAAASUVORK5CYII=',
  'base64',
);

/**
 * Punch Location Map - Punch Location Preview Renders Proxied OSM Tiles With Zero Third-party Requests And Graceful Offline Fallback.
 *
 * Verifies that managers see real proxied OSM tiles in the shared punch
 * location preview card with zero third-party browser requests at 1280px and
 * 375px widths, and that tile errors fall back cleanly without broken images.
 *
 * @since 1.0.0
 */
test('punch location preview renders proxied OSM tiles with zero third-party requests and graceful offline fallback', async ({ page }) => {
  const directory: E2e_PunchLocationMap_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-punch-map-'));
  const clock: E2e_PunchLocationMap_Clock = createFakeClock('2026-12-28T16:00:00.000Z');
  const records: E2e_PunchLocationMap_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_PunchLocationMap_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_PunchLocationMap_MaybeServer = undefined;
  let upstreamTileServer: E2e_PunchLocationMap_MaybeServer = undefined;

  try {
    upstreamTileServer = createServer((_request, response) => {
      response.writeHead(200, { 'content-type': 'image/png' });

      response.end(sampleTilePng);

      return;
    }).listen(0, '127.0.0.1');

    await once(upstreamTileServer, 'listening');

    const tileAddress: E2e_PunchLocationMap_Address = upstreamTileServer.address();

    if (tileAddress === null || typeof tileAddress === 'string') {
      throw new Error('Upstream tile server port missing.');
    }

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const admin: E2e_PunchLocationMap_User = createUser(records, {
      displayName: 'Alex Admin',
      role: 'admin',
      username: 'alex',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const manager: E2e_PunchLocationMap_User = createUser(records, {
      displayName: 'Morgan Manager',
      role: 'manager',
      username: 'morgan',
    }, {
      actorId: admin['id'],
      actorLabel: 'Alex Admin (admin)',
      clock,
    });
    const passwordHash: E2e_PunchLocationMap_String = await hashSecret('correct-horse-battery');

    records.run('UPDATE users SET password_hash = ? WHERE id IN (?, ?);', [
      passwordHash,
      admin['id'],
      manager['id'],
    ]);

    updateSettings(records, {
      company_name: 'Cypress Workshop',
      notice_backup_option: 'A',
      notice_fallback_device_info: 'Ask your manager.',
      pay_period_anchor_date: '2026-12-14',
      privacy_contact: 'HR (hr@example.com)',
      time_zone: 'America/Chicago',
    }, {
      actorId: admin['id'],
      actorLabel: 'Alex Admin (admin)',
      clock,
    });

    updateOfficeLocation(records, {
      latitude: 29.9515,
      longitude: -95.60215,
      name: 'Cypress Office',
      radiusM: 150,
    }, {
      actorId: admin['id'],
      actorLabel: 'Alex Admin (admin)',
      clock,
    });

    publishStaffNotice(records, evidence, {
      actorId: admin['id'],
      actorLabel: 'Alex Admin (admin)',
      clock,
    });

    const config: E2e_PunchLocationMap_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      BIND_ADDRESS: '127.0.0.1',
      CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
      CLOCKATOO_CONFIG_DIRECTORY: directory,
      CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
      MAP_TILES_URL: `http://127.0.0.1:${String(tileAddress['port'])}/{z}/{x}/{y}.png`,
      PUBLIC_BASE_URL: 'http://127.0.0.1',
    });
    const app: E2e_PunchLocationMap_App = createApp({
      clock,
      config,
      evidence,
      records,
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_PunchLocationMap_Address = server.address();

    if (address === null || typeof address === 'string') {
      throw new Error('Test server port missing.');
    }

    const baseUrl: E2e_PunchLocationMap_String = `http://127.0.0.1:${String(address['port'])}`;
    const thirdPartyUrls: E2e_PunchLocationMap_StringArray = [];
    const tileUrls: E2e_PunchLocationMap_StringArray = [];

    page.on('request', (request) => {
      const url: E2e_PunchLocationMap_String = request.url();

      if (
        url.startsWith(baseUrl) === false
        && url.startsWith('data:') === false
        && url.startsWith('blob:') === false
      ) {
        thirdPartyUrls.push(url);
      }

      if (url.includes('/api/v1/office/map/tiles/') === true) {
        tileUrls.push(url);
      }

      return;
    });

    await page.setViewportSize({
      height: 800,
      width: 1280,
    });

    await page.goto(baseUrl);

    await page.getByLabel('Username').fill('morgan');

    await page.getByLabel('Password').fill('correct-horse-battery');

    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.locator('.app-sidebar')).toBeVisible();

    const recordedAt: E2e_PunchLocationMap_String = '2026-12-28T15:00:00.000Z';

    await page.route('**/api/v1/review?*', (route) => route.fulfill({
      json: {
        items: [{
          flagKind: 'outside_area',
          id: 1,
          kind: 'flag',
          personDisplayName: 'Taylor Cypress',
          personId: 10,
          punch: {
            hasLocationEvidence: true,
            hasPhoto: false,
            id: 1,
            kind: 'in',
            location: {
              accuracyM: 40,
              distanceM: 97,
              geofenceMode: 'circle',
              geofencePolygon: null,
              hasCoordinates: true,
              latitude: 29.95237,
              locationResult: 'outside',
              longitude: -95.60215,
              officeLatitude: 29.9515,
              officeLongitude: -95.60215,
              officeName: 'Cypress Office',
              officeRadiusM: 150,
              punchId: 1,
              recordedAt,
            },
            locationResult: 'outside',
            photoResult: 'exempt',
            recordedAt,
          },
          raisedAt: recordedAt,
          state: 'open',
          timeEntry: {
            id: 4,
            startAt: recordedAt,
            status: 'active',
            type: 'worked',
            workDate: '2026-12-28',
          },
        }],
        openCounts: {
          flags: 1,
          refusedToday: 0,
          requests: 0,
          total: 1,
        },
        refusedPunches: [],
      },
    }));

    await page.locator('.app-sidebar').getByRole('button', { name: 'Review' }).click();

    const card: E2e_PunchLocationMap_Locator = page.locator('.location-diagram-card').first();

    await expect(card).toBeVisible();

    await expect(card.locator('.location-map-tile').first()).toBeVisible();

    await expect(card.locator('.location-diagram-svg')).toBeVisible();

    await expect(card.getByRole('link', { name: 'Open in OpenStreetMap' })).toBeVisible();

    await expect(card.locator('.location-map-attribution')).toBeVisible();

    await expect.poll(() => card.locator('.location-map-tile').evaluateAll((elements) => elements.filter((el) => (el as HTMLImageElement)['complete'] === true && (el as HTMLImageElement)['naturalWidth'] > 0).length)).toBeGreaterThan(0);

    expect(tileUrls.length).toBeGreaterThan(0);

    expect(thirdPartyUrls).toEqual([]);

    for (const width of [
      1280,
      375,
    ]) {
      await page.setViewportSize({
        height: 800,
        width,
      });

      const hasHorizontalOverflow: E2e_PunchLocationMap_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

      expect(hasHorizontalOverflow).toBe(false);
    }

    // Verify graceful offline fallback when tiles fail with 503.
    await page.route('**/api/v1/office/map/tiles/**', (route) => route.fulfill({
      json: {
        error: {
          code: 'map_tiles_disabled',
          message: 'Map tiles are disabled on this server.',
        },
      },
      status: 503,
    }));

    await page.setViewportSize({
      height: 800,
      width: 1280,
    });

    await page.reload();

    await expect(page.locator('.app-sidebar')).toBeVisible();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Review' }).click();

    const offlineCard: E2e_PunchLocationMap_Locator = page.locator('.location-diagram-card').first();

    await expect(offlineCard.locator('.location-diagram-map-offline')).toBeVisible();

    await expect(offlineCard.locator('.location-map-tile')).toHaveCount(0);

    await expect(offlineCard.locator('.location-diagram-svg')).toBeVisible();

    await expect(offlineCard.getByRole('link', { name: 'Open in OpenStreetMap' })).toBeVisible();
  } finally {
    if (server !== undefined) {
      server.close();

      await once(server, 'close');
    }

    if (upstreamTileServer !== undefined) {
      upstreamTileServer.close();

      await once(upstreamTileServer, 'close');
    }

    records.close();

    evidence.close();

    await rm(directory, {
      force: true,
      recursive: true,
    });
  }

  return;
});
