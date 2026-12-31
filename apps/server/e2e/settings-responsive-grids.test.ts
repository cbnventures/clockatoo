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
  E2e_SettingsResponsiveGrids_Address,
  E2e_SettingsResponsiveGrids_ApiResponse,
  E2e_SettingsResponsiveGrids_App,
  E2e_SettingsResponsiveGrids_Bool,
  E2e_SettingsResponsiveGrids_Box,
  E2e_SettingsResponsiveGrids_Clock,
  E2e_SettingsResponsiveGrids_Config,
  E2e_SettingsResponsiveGrids_Database,
  E2e_SettingsResponsiveGrids_Directory,
  E2e_SettingsResponsiveGrids_Locator,
  E2e_SettingsResponsiveGrids_MaybeServer,
  E2e_SettingsResponsiveGrids_Rect,
  E2e_SettingsResponsiveGrids_SessionPayload,
  E2e_SettingsResponsiveGrids_String,
  E2e_SettingsResponsiveGrids_User,
} from '../src/types/e2e/settings-responsive-grids.test.d.ts';

/**
 * Settings Responsive Grids - Settings Views Use Multi-column Grids On Desktop And Stack Cleanly On Mobile.
 *
 * Verifies Photos & retention, Exports, System, Rules, and Office use
 * responsive multi-column grids on desktop, collapse cleanly to one column on
 * mobile, and produce zero horizontal overflow at both viewports.
 *
 * @since 1.0.0
 */
test('Settings views use multi-column grids on desktop and stack cleanly on mobile', async ({ page }, testInfo) => {
  const directory: E2e_SettingsResponsiveGrids_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-settings-grids-'));
  const clock: E2e_SettingsResponsiveGrids_Clock = createFakeClock('2026-12-29T16:00:00.000Z');
  const records: E2e_SettingsResponsiveGrids_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_SettingsResponsiveGrids_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_SettingsResponsiveGrids_MaybeServer = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const admin: E2e_SettingsResponsiveGrids_User = createUser(records, {
      displayName: 'Alex Mercer',
      role: 'admin',
      username: 'alex',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const pwHash: E2e_SettingsResponsiveGrids_String = await hashSecret('correct-horse-battery');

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

    const config: E2e_SettingsResponsiveGrids_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
      CLOCKATOO_CONFIG_DIRECTORY: directory,
      CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
      CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
      TRUSTED_PROXIES: '2001:db8:abcd:1234:5678:9abc:def0:1234/128',
    });
    const app: E2e_SettingsResponsiveGrids_App = createApp({
      clock,
      config,
      evidence,
      records,
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_SettingsResponsiveGrids_Address = server.address() as E2e_SettingsResponsiveGrids_Address;
    const baseUrl: E2e_SettingsResponsiveGrids_String = `http://127.0.0.1:${String(address['port'])}`;

    // 1. Desktop (1280px): side-by-side cards and multi-column short inputs.
    await page.setViewportSize({
      height: 900,
      width: 1280,
    });

    await page.route('**/api/v1/session', async (route) => {
      const response: E2e_SettingsResponsiveGrids_ApiResponse = await route.fetch();
      const session: E2e_SettingsResponsiveGrids_SessionPayload = await response.json();

      if (session['staff'] === null) {
        await route.fulfill({ response });

        return;
      }

      await route.fulfill({
        json: {
          ...session,
          openReviewCount: 1,
        },
        response,
      });

      return;
    });

    await page.goto(baseUrl);

    await page.fill('#sign-in-name', 'alex');

    await page.fill('#sign-in-password', 'correct-horse-battery');

    await page.getByRole('button', {
      exact: true,
      name: 'Sign in',
    }).click();

    await expect(page.locator('.app-sidebar').getByRole('button', {
      exact: true,
      name: 'Today',
    })).toHaveAttribute('aria-current', 'page');

    await expect(page.getByRole('heading', {
      exact: true,
      name: 'Notifications',
    })).toHaveCount(0);

    await expect(page.locator('.app-sidebar').getByRole('button', { name: 'Review' }).getByLabel('1 open')).toHaveText('1');

    await page.locator('.app-sidebar').getByRole('button', { name: 'Settings' }).click();

    // Photos & retention: side-by-side with Legal holds + 2-column retention inputs.
    await page.locator('.app-sidebar').getByRole('button', { name: 'Photos & retention' }).click();

    await expect(page.getByRole('heading', { name: 'Photos and retention' })).toBeVisible();

    const photosCardBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { hasText: 'Photos and retention' }).boundingBox();
    const legalHoldsCardBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { hasText: 'Legal holds' }).boundingBox();
    const photoDaysBox: E2e_SettingsResponsiveGrids_Box = await page.locator('#privacy-photo-days').boundingBox();
    const locationDaysBox: E2e_SettingsResponsiveGrids_Box = await page.locator('#privacy-location-days').boundingBox();
    const privacyOverflowDesktop: E2e_SettingsResponsiveGrids_Bool = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

    expect(photosCardBox).not.toBeNull();

    expect(legalHoldsCardBox).not.toBeNull();

    expect(photoDaysBox).not.toBeNull();

    expect(locationDaysBox).not.toBeNull();

    expect(legalHoldsCardBox!['x']).toBeGreaterThan(photosCardBox!['x'] + photosCardBox!['width'] - 5);

    expect(Math.abs(legalHoldsCardBox!['y'] - photosCardBox!['y'])).toBeLessThan(10);

    expect(locationDaysBox!['x']).toBeGreaterThan(photoDaysBox!['x'] + photoDaysBox!['width'] - 5);

    expect(privacyOverflowDesktop).toBe(false);

    // Exports: Standard files beside Payroll presets on desktop.
    await page.locator('.app-sidebar').getByRole('button', { name: 'Exports' }).click();

    await expect(page.getByRole('heading', { name: 'Standard files' })).toBeVisible();

    await expect(page.getByRole('heading', { name: 'Payroll presets' })).toBeVisible();

    await expect(async () => {
      const standardFilesBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { hasText: 'Standard files' }).boundingBox();
      const payrollPresetsBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { hasText: 'Payroll presets' }).boundingBox();

      expect(standardFilesBox).not.toBeNull();

      expect(payrollPresetsBox).not.toBeNull();

      expect(payrollPresetsBox!['x']).toBeGreaterThan(standardFilesBox!['x'] + standardFilesBox!['width'] - 5);

      expect(Math.abs(payrollPresetsBox!['y'] - standardFilesBox!['y'])).toBeLessThan(10);

      return;
    }).toPass();

    const exportsOverflowDesktop: E2e_SettingsResponsiveGrids_Bool = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

    expect(exportsOverflowDesktop).toBe(false);

    // System: balanced 2x2 card grid + 2-column Session lengths inputs + single primary CTA.
    await page.locator('.app-sidebar').getByRole('button', { name: 'System' }).click();

    await expect(page.getByRole('heading', { name: 'Access & sessions' })).toBeVisible();

    await expect(page.getByRole('heading', {
      exact: true,
      name: 'Notifications',
    })).toHaveCount(0);

    await expect(page.locator('.system-card-grid > section.status-card')).toHaveCount(4);

    await expect(page.locator('.system-card-grid .button-primary')).toHaveCount(1);

    await expect(page.locator('.system-card-grid .button-primary')).toHaveText('Save settings');

    await page.getByRole('button', { name: 'Run backup now' }).click();

    await expect(page.locator('.system-backup-size').first()).toContainText('KB');

    await expect(page.locator('.system-card-grid')).not.toContainText('bytes');

    await page.getByRole('button', { name: 'Check database' }).click();

    await expect(page.locator('section.status-card', { hasText: 'Database & cleanup' }).locator('.checklist-badge-done')).toHaveText('OK');

    await expect(page.locator('.system-card-grid')).not.toContainText('PRAGMA quick_check');

    await page.getByRole('button', { name: 'Run cleanup' }).click();

    await expect(page.locator('section.status-card', { hasText: 'Database & cleanup' })).toContainText('Nothing to remove');

    const serverCard: E2e_SettingsResponsiveGrids_Locator = page.locator('section.status-card', { has: page.getByRole('heading', { name: 'Server & environment' }) });

    await expect(serverCard.locator('dd')).toHaveCount(4);

    await expect(serverCard.getByText('Visitor address mode')).toHaveCount(0);

    await expect(serverCard.getByText('2001:db8:abcd:1234:5678:9abc:def0:1234/128')).toBeVisible();

    for (const value of await serverCard.locator('dd').all()) {
      await expect(value).toHaveCSS('margin-left', '0px');
    }

    expect(await serverCard.locator('dd').evaluateAll((values) => {
      return values.every((value) => {
        const label: E2e_SettingsResponsiveGrids_Rect = value.previousElementSibling!.getBoundingClientRect();
        const bounds: E2e_SettingsResponsiveGrids_Rect = value.getBoundingClientRect();

        return bounds.left >= label.right
          && Math.abs(bounds.top - label.top) < 1
          && bounds.left === values[0]!.getBoundingClientRect().left;
      });
    })).toBe(true);

    await page.locator('.system-card-grid').screenshot({
      path: testInfo.outputPath('system-2x2-desktop.png'),
      scale: 'css',
    });

    const accessSessionsBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { has: page.getByRole('heading', { name: 'Access & sessions' }) }).boundingBox();
    const serverEnvBox: E2e_SettingsResponsiveGrids_Box = await serverCard.boundingBox();
    const backupsBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { has: page.getByRole('heading', { name: 'Backups' }) }).boundingBox();
    const databaseCleanupBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { has: page.getByRole('heading', { name: 'Database & cleanup' }) }).boundingBox();
    const phoneDaysBox: E2e_SettingsResponsiveGrids_Box = await page.locator('#system-phone-days').boundingBox();
    const idleMinutesBox: E2e_SettingsResponsiveGrids_Box = await page.locator('#system-idle-minutes').boundingBox();
    const systemOverflowDesktop: E2e_SettingsResponsiveGrids_Bool = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

    expect(accessSessionsBox).not.toBeNull();

    expect(serverEnvBox).not.toBeNull();

    expect(backupsBox).not.toBeNull();

    expect(databaseCleanupBox).not.toBeNull();

    expect(phoneDaysBox).not.toBeNull();

    expect(idleMinutesBox).not.toBeNull();

    expect(serverEnvBox!['x']).toBeGreaterThan(accessSessionsBox!['x'] + accessSessionsBox!['width'] - 5);

    expect(Math.abs(serverEnvBox!['y'] - accessSessionsBox!['y'])).toBeLessThan(10);

    expect(databaseCleanupBox!['x']).toBeGreaterThan(backupsBox!['x'] + backupsBox!['width'] - 5);

    expect(Math.abs(databaseCleanupBox!['y'] - backupsBox!['y'])).toBeLessThan(10);

    expect(backupsBox!['y']).toBeGreaterThanOrEqual(accessSessionsBox!['y'] + accessSessionsBox!['height'] - 5);

    expect(idleMinutesBox!['x']).toBeGreaterThan(phoneDaysBox!['x'] + phoneDaysBox!['width'] - 5);

    expect(systemOverflowDesktop).toBe(false);

    // Rules: Rounding select is half-width rather than stretched 100%.
    await page.locator('.app-sidebar').getByRole('button', { name: 'Rules' }).click();

    await expect(page.getByRole('heading', { name: 'Overtime, breaks, meal deduction, and rounding' })).toBeVisible();

    const rulesCardBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { hasText: 'Overtime, breaks, meal deduction, and rounding' }).boundingBox();
    const roundingBox: E2e_SettingsResponsiveGrids_Box = await page.locator('#rules-rounding').boundingBox();
    const rulesOverflowDesktop: E2e_SettingsResponsiveGrids_Bool = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

    expect(rulesCardBox).not.toBeNull();

    expect(roundingBox).not.toBeNull();

    expect(roundingBox!['width']).toBeLessThan(rulesCardBox!['width'] * 0.6);

    expect(rulesOverflowDesktop).toBe(false);

    // Office: Office name input is half-width rather than stretched 100%.
    await page.locator('.app-sidebar').getByRole('button', { name: 'Office' }).click();

    await expect(page.getByRole('heading', { name: 'Office location and radius' })).toBeVisible();

    const officeLocationCardBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { hasText: 'Office location and radius' }).boundingBox();
    const officeNameBox: E2e_SettingsResponsiveGrids_Box = await page.locator('#office-name').boundingBox();
    const officeOverflowDesktop: E2e_SettingsResponsiveGrids_Bool = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

    expect(officeLocationCardBox).not.toBeNull();

    expect(officeNameBox).not.toBeNull();

    expect(officeNameBox!['width']).toBeLessThan(officeLocationCardBox!['width'] * 0.6);

    expect(officeOverflowDesktop).toBe(false);

    // 2. Mobile (375px): all multi-column cards and grids stack cleanly to 1 column.
    await page.locator('.app-sidebar').getByRole('button', { name: 'Photos & retention' }).click();

    await expect(page.getByRole('heading', { name: 'Photos and retention' })).toBeVisible();

    await page.setViewportSize({
      height: 812,
      width: 375,
    });

    const mobilePhotosCardBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { hasText: 'Photos and retention' }).boundingBox();
    const mobileLegalHoldsCardBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { hasText: 'Legal holds' }).boundingBox();
    const mobilePhotoDaysBox: E2e_SettingsResponsiveGrids_Box = await page.locator('#privacy-photo-days').boundingBox();
    const mobileLocationDaysBox: E2e_SettingsResponsiveGrids_Box = await page.locator('#privacy-location-days').boundingBox();
    const privacyOverflowMobile: E2e_SettingsResponsiveGrids_Bool = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

    expect(mobilePhotosCardBox).not.toBeNull();

    expect(mobileLegalHoldsCardBox).not.toBeNull();

    expect(mobilePhotoDaysBox).not.toBeNull();

    expect(mobileLocationDaysBox).not.toBeNull();

    expect(mobileLegalHoldsCardBox!['y']).toBeGreaterThanOrEqual(mobilePhotosCardBox!['y'] + mobilePhotosCardBox!['height'] - 5);

    expect(mobileLocationDaysBox!['y']).toBeGreaterThanOrEqual(mobilePhotoDaysBox!['y'] + mobilePhotoDaysBox!['height'] - 5);

    expect(privacyOverflowMobile).toBe(false);

    await page.setViewportSize({
      height: 900,
      width: 1280,
    });

    await page.locator('.app-sidebar').getByRole('button', { name: 'Exports' }).click();

    await expect(page.getByRole('heading', { name: 'Standard files' })).toBeVisible();

    await page.setViewportSize({
      height: 812,
      width: 375,
    });

    await expect(page.getByRole('heading', { name: 'Payroll presets' })).toBeVisible();

    await expect(async () => {
      const mobileStandardFilesBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { hasText: 'Standard files' }).boundingBox();
      const mobilePayrollPresetsBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { hasText: 'Payroll presets' }).boundingBox();

      expect(mobileStandardFilesBox).not.toBeNull();

      expect(mobilePayrollPresetsBox).not.toBeNull();

      expect(mobilePayrollPresetsBox!['y']).toBeGreaterThanOrEqual(mobileStandardFilesBox!['y'] + mobileStandardFilesBox!['height'] - 5);

      return;
    }).toPass();

    const exportsOverflowMobile: E2e_SettingsResponsiveGrids_Bool = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

    expect(exportsOverflowMobile).toBe(false);

    await page.setViewportSize({
      height: 900,
      width: 1280,
    });

    await page.locator('.app-sidebar').getByRole('button', { name: 'System' }).click();

    await expect(page.getByRole('heading', { name: 'Access & sessions' })).toBeVisible();

    await page.setViewportSize({
      height: 812,
      width: 375,
    });

    const mobileAccessSessionsBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { has: page.getByRole('heading', { name: 'Access & sessions' }) }).boundingBox();
    const mobileServerEnvBox: E2e_SettingsResponsiveGrids_Box = await serverCard.boundingBox();
    const mobileBackupsBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { has: page.getByRole('heading', { name: 'Backups' }) }).boundingBox();
    const mobileDatabaseCleanupBox: E2e_SettingsResponsiveGrids_Box = await page.locator('section.status-card', { has: page.getByRole('heading', { name: 'Database & cleanup' }) }).boundingBox();
    const mobilePhoneDaysBox: E2e_SettingsResponsiveGrids_Box = await page.locator('#system-phone-days').boundingBox();
    const mobileIdleMinutesBox: E2e_SettingsResponsiveGrids_Box = await page.locator('#system-idle-minutes').boundingBox();
    const systemOverflowMobile: E2e_SettingsResponsiveGrids_Bool = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

    for (const value of await serverCard.locator('dd').all()) {
      await expect(value).toHaveCSS('margin-left', '0px');
    }

    expect(await serverCard.locator('dd').evaluateAll((values) => {
      return values.every((value) => {
        const label: E2e_SettingsResponsiveGrids_Rect = value.previousElementSibling!.getBoundingClientRect();
        const bounds: E2e_SettingsResponsiveGrids_Rect = value.getBoundingClientRect();

        return bounds.top >= label.bottom
          && bounds.left === label.left
          && value.scrollWidth <= value.clientWidth;
      });
    })).toBe(true);

    await page.locator('.system-card-grid').screenshot({
      path: testInfo.outputPath('system-2x2-mobile.png'),
      scale: 'css',
    });

    expect(mobileAccessSessionsBox).not.toBeNull();

    expect(mobileServerEnvBox).not.toBeNull();

    expect(mobileBackupsBox).not.toBeNull();

    expect(mobileDatabaseCleanupBox).not.toBeNull();

    expect(mobilePhoneDaysBox).not.toBeNull();

    expect(mobileIdleMinutesBox).not.toBeNull();

    expect(mobileServerEnvBox!['y']).toBeGreaterThanOrEqual(mobileAccessSessionsBox!['y'] + mobileAccessSessionsBox!['height'] - 5);

    expect(mobileBackupsBox!['y']).toBeGreaterThanOrEqual(mobileServerEnvBox!['y'] + mobileServerEnvBox!['height'] - 5);

    expect(mobileDatabaseCleanupBox!['y']).toBeGreaterThanOrEqual(mobileBackupsBox!['y'] + mobileBackupsBox!['height'] - 5);

    expect(mobileIdleMinutesBox!['y']).toBeGreaterThanOrEqual(mobilePhoneDaysBox!['y'] + mobilePhoneDaysBox!['height'] - 5);

    expect(systemOverflowMobile).toBe(false);
  } finally {
    if (server !== undefined) {
      server.close();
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
