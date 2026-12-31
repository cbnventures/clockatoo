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
  E2e_GeofenceSearchInputStyle_Address,
  E2e_GeofenceSearchInputStyle_App,
  E2e_GeofenceSearchInputStyle_Clock,
  E2e_GeofenceSearchInputStyle_ComputedStyle,
  E2e_GeofenceSearchInputStyle_Config,
  E2e_GeofenceSearchInputStyle_Database,
  E2e_GeofenceSearchInputStyle_Directory,
  E2e_GeofenceSearchInputStyle_Locator,
  E2e_GeofenceSearchInputStyle_MaybeServer,
  E2e_GeofenceSearchInputStyle_Metrics,
  E2e_GeofenceSearchInputStyle_Number,
  E2e_GeofenceSearchInputStyle_Rect,
  E2e_GeofenceSearchInputStyle_String,
  E2e_GeofenceSearchInputStyle_User,
} from '../src/types/e2e/geofence-search-input-style.test.d.ts';

/**
 * Geofence Search Input Style - Geofence Address Search Input Matches Standard Form Control Styling.
 *
 * Verifies the GeofenceMapEditor address search input on Settings -> Office
 * uses Clockatoo's rounded form-control styling and matches the Search button
 * height cleanly.
 *
 * @since 1.0.0
 */
test('Geofence address search input matches standard form control styling', async ({ page }) => {
  const directory: E2e_GeofenceSearchInputStyle_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-geofence-search-'));
  const clock: E2e_GeofenceSearchInputStyle_Clock = createFakeClock('2026-12-28T17:30:00.000Z');
  const records: E2e_GeofenceSearchInputStyle_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_GeofenceSearchInputStyle_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_GeofenceSearchInputStyle_MaybeServer = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const admin: E2e_GeofenceSearchInputStyle_User = createUser(records, {
      displayName: 'Alex Mercer',
      role: 'admin',
      username: 'alex',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const pwHash: E2e_GeofenceSearchInputStyle_String = await hashSecret('correct-horse-battery');

    records.run('UPDATE users SET password_hash = ? WHERE id = ?;', [
      pwHash,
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

    const config: E2e_GeofenceSearchInputStyle_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
      CLOCKATOO_CONFIG_DIRECTORY: directory,
      CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
      CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
    });
    const app: E2e_GeofenceSearchInputStyle_App = createApp({
      clock,
      config,
      evidence,
      records,
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_GeofenceSearchInputStyle_Address = server.address() as E2e_GeofenceSearchInputStyle_Address;
    const baseUrl: E2e_GeofenceSearchInputStyle_String = `http://127.0.0.1:${String(address['port'])}`;

    await page.goto(baseUrl);

    await page.fill('#sign-in-name', 'alex');

    await page.fill('#sign-in-password', 'correct-horse-battery');

    await page.getByRole('button', {
      exact: true,
      name: 'Sign in',
    }).click();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Settings' }).click();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Office' }).click();

    const searchInput: E2e_GeofenceSearchInputStyle_Locator = page.getByRole('textbox', { name: 'Search office address' });
    const searchButton: E2e_GeofenceSearchInputStyle_Locator = page.locator('.geofence-search-bar').getByRole('button', { name: 'Search' });
    const companyNameInput: E2e_GeofenceSearchInputStyle_Locator = page.getByLabel('Company name');

    await expect(searchInput).toBeVisible();

    await expect(searchButton).toBeVisible();

    const searchMetrics: E2e_GeofenceSearchInputStyle_Metrics = await searchInput.evaluate((el) => {
      const style: E2e_GeofenceSearchInputStyle_ComputedStyle = window.getComputedStyle(el);
      const rect: E2e_GeofenceSearchInputStyle_Rect = el.getBoundingClientRect();

      return {
        borderRadius: style['borderRadius'],
        borderTopColor: style['borderTopColor'],
        height: rect['height'],
      };
    });
    const standardMetrics: E2e_GeofenceSearchInputStyle_Metrics = await companyNameInput.evaluate((el) => {
      const style: E2e_GeofenceSearchInputStyle_ComputedStyle = window.getComputedStyle(el);
      const rect: E2e_GeofenceSearchInputStyle_Rect = el.getBoundingClientRect();

      return {
        borderRadius: style['borderRadius'],
        borderTopColor: style['borderTopColor'],
        height: rect['height'],
      };
    });
    const buttonHeight: E2e_GeofenceSearchInputStyle_Number = await searchButton.evaluate((el) => el.getBoundingClientRect()['height']);

    expect(searchMetrics['borderRadius']).toBe(standardMetrics['borderRadius']);

    expect(searchMetrics['borderRadius']).not.toBe('0px');

    expect(searchMetrics['borderTopColor']).toBe(standardMetrics['borderTopColor']);

    expect(Math.abs(searchMetrics['height'] - buttonHeight)).toBeLessThanOrEqual(2);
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
