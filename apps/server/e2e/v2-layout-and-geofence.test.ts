import { once } from 'node:events';
import {
  mkdtemp,
  rm,
} from 'node:fs/promises';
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
  E2e_V2LayoutAndGeofence_Address,
  E2e_V2LayoutAndGeofence_App,
  E2e_V2LayoutAndGeofence_Clock,
  E2e_V2LayoutAndGeofence_Config,
  E2e_V2LayoutAndGeofence_Database,
  E2e_V2LayoutAndGeofence_Directory,
  E2e_V2LayoutAndGeofence_Locator,
  E2e_V2LayoutAndGeofence_MaybeServer,
  E2e_V2LayoutAndGeofence_Response,
  E2e_V2LayoutAndGeofence_String,
  E2e_V2LayoutAndGeofence_StringArray,
  E2e_V2LayoutAndGeofence_User,
} from '../src/types/e2e/v2-layout-and-geofence.test.d.ts';

/**
 * V2 Layout And Geofence - Clockatoo V2 Contextual Sidebar And Circle/Polygon Map Geofence Editor.
 *
 * Verifies the contextual Settings sidebar groups, Circle/Polygon map geofence
 * persistence, air-gapped fallback, and zero map requests on /checkin.
 *
 * @since 1.0.0
 */
test('Clockatoo v2 contextual sidebar and Circle/Polygon map geofence editor', async ({ page }) => {
  const directory: E2e_V2LayoutAndGeofence_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-v2-'));
  const clock: E2e_V2LayoutAndGeofence_Clock = createFakeClock('2026-12-28T16:00:00.000Z');
  const records: E2e_V2LayoutAndGeofence_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_V2LayoutAndGeofence_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_V2LayoutAndGeofence_MaybeServer = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const admin: E2e_V2LayoutAndGeofence_User = createUser(records, {
      displayName: 'Alex Mercer',
      role: 'admin',
      username: 'alex',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });

    const passwordHash: E2e_V2LayoutAndGeofence_String = await hashSecret('correct-horse-battery');

    records.run('UPDATE users SET password_hash = ? WHERE id = ?;', [
      passwordHash,
      admin['id'],
    ]);

    updateSettings(records, {
      company_name: 'Juniper Workshop',
      notice_backup_option: 'A',
      notice_fallback_device_info: 'Ask your manager.',
      pay_period_anchor_date: '2026-12-14',
      privacy_contact: 'HR (hr@example.com)',
      time_zone: 'America/Chicago',
    }, {
      actorId: admin['id'],
      actorLabel: 'Alex Mercer (admin)',
      clock,
    });

    updateOfficeLocation(records, {
      latitude: 30.2672,
      longitude: -97.7431,
      name: 'Main Office',
      radiusM: 150,
    }, {
      actorId: admin['id'],
      actorLabel: 'Alex Mercer (admin)',
      clock,
    });

    publishStaffNotice(records, evidence, {
      actorId: admin['id'],
      actorLabel: 'Alex Mercer (admin)',
      clock,
    });

    // Run in air-gapped tile/geocoder mode to verify offline fallback & 503 responses deterministically.
    const config: E2e_V2LayoutAndGeofence_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
      CLOCKATOO_CONFIG_DIRECTORY: directory,
      CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
      CLOCKATOO_GEOCODER_URL: '',
      CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
      CLOCKATOO_MAP_TILES_URL: '',
    });
    const app: E2e_V2LayoutAndGeofence_App = createApp({
      clock,
      config,
      evidence,
      records,
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_V2LayoutAndGeofence_Address = server.address() as E2e_V2LayoutAndGeofence_Address;
    const baseUrl: E2e_V2LayoutAndGeofence_String = `http://127.0.0.1:${String(address['port'])}`;

    // 1. Unauthenticated callers get 401 on map proxy endpoints.
    const anonTile: E2e_V2LayoutAndGeofence_Response = await page.request.get(`${baseUrl}/api/v1/office/map/tiles/0/0/0`);

    expect(anonTile.status()).toBe(401);

    const anonGeo: E2e_V2LayoutAndGeofence_Response = await page.request.get(`${baseUrl}/api/v1/office/map/geocode?q=Austin`);

    expect(anonGeo.status()).toBe(401);

    // 2. Staff /checkin page never requests any /api/v1/office/map/* URL.
    const checkinMapRequests: E2e_V2LayoutAndGeofence_StringArray = [];

    page.on('request', (req) => {
      if (req.url().includes('/api/v1/office/map/') === true) {
        checkinMapRequests.push(req.url());
      }

      return;
    });

    await page.goto(`${baseUrl}/checkin`);

    await expect(page.getByRole('heading', { name: 'Staff check-in' })).toBeVisible();

    expect(checkinMapRequests).toEqual([]);

    // 3. Sign in to console -> Today hides Settings groups.
    await page.goto(baseUrl);

    await page.fill('#sign-in-name', 'alex');

    await page.fill('#sign-in-password', 'correct-horse-battery');

    await page.getByRole('button', {
      exact: true,
      name: 'Sign in',
    }).click();

    await expect(page.locator('.app-sidebar').getByRole('button', { name: 'Today' })).toBeVisible();

    await expect(page.locator('.app-sidebar').getByRole('heading', { name: 'Team' })).toHaveCount(0);

    await expect(page.locator('.app-sidebar').getByRole('heading', { name: 'Workplace' })).toHaveCount(0);

    // 4. Open Settings -> contextual 3 groups appear without redundant SETTINGS title.
    await page.locator('.app-sidebar').getByRole('button', { name: 'Settings' }).click();

    await expect(page.locator('.app-sidebar').getByRole('heading', { name: 'Team' })).toBeVisible();

    await expect(page.locator('.app-sidebar').getByRole('heading', { name: 'Workplace' })).toBeVisible();

    await expect(page.locator('.app-sidebar').getByRole('heading', { name: 'Data & system' })).toBeVisible();

    await expect(page.locator('.app-sidebar .nav-group-title', { hasText: 'Settings' })).toHaveCount(0);

    // 5. Air-gapped map proxy returns 503 when disabled for signed-in admin.
    const disabledTile: E2e_V2LayoutAndGeofence_Response = await page.request.get(`${baseUrl}/api/v1/office/map/tiles/0/0/0`);

    expect(disabledTile.status()).toBe(503);

    const disabledGeo: E2e_V2LayoutAndGeofence_Response = await page.request.get(`${baseUrl}/api/v1/office/map/geocode?q=Austin`);

    expect(disabledGeo.status()).toBe(503);

    // 6. Navigate to Office via sidebar, verify Network check and Office networks are removed, then test polygon save.
    await page.locator('.app-sidebar').getByRole('button', { name: 'Office' }).click();

    await expect(page.getByRole('heading', { name: 'Office location and radius' })).toBeVisible();

    await expect(page.getByRole('heading', { name: 'Network check' })).toHaveCount(0);

    await expect(page.getByRole('heading', { name: 'Office networks' })).toHaveCount(0);

    await expect(page.getByText('Manual coordinates', { exact: true })).toHaveCount(0);

    await expect(page.locator('#office-lat, #office-lon, #office-radius')).toHaveCount(0);

    await expect(page.getByText('Offline grid mode', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Custom polygon' }).click();

    await expect(page.locator('#office-lat-polygon')).toHaveCount(0);

    const map: E2e_V2LayoutAndGeofence_Locator = page.locator('.geofence-map-surface');

    await map.click({
      position: {
        x: 100,
        y: 80,
      },
    });

    await map.click({
      position: {
        x: 160,
        y: 80,
      },
    });

    await map.click({
      position: {
        x: 160,
        y: 145,
      },
    });

    await map.click({
      position: {
        x: 100,
        y: 145,
      },
    });

    const firstCorner: E2e_V2LayoutAndGeofence_Locator = map.locator('[data-map-handle="0"]');

    await firstCorner.dragTo(map, {
      targetPosition: {
        x: 80,
        y: 60,
      },
    });

    await expect.poll(async () => Number(await firstCorner.getAttribute('cx'))).toBeLessThan(90);

    await page.getByRole('button', { name: 'Save location' }).click();

    await expect(page.getByText('Office location saved.')).toBeVisible();

    await page.reload();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Settings' }).click();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Office' }).click();

    await expect(page.getByRole('button', { name: 'Custom polygon' })).toHaveAttribute('aria-pressed', 'true');

    await expect(page.getByText('4 corners')).toBeVisible();
  } finally {
    if (server !== undefined) {
      server.close();

      await once(server, 'close');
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
