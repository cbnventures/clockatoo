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
  E2e_SettingsNoSubnav_Address,
  E2e_SettingsNoSubnav_App,
  E2e_SettingsNoSubnav_Clock,
  E2e_SettingsNoSubnav_Config,
  E2e_SettingsNoSubnav_Database,
  E2e_SettingsNoSubnav_Directory,
  E2e_SettingsNoSubnav_MaybeServer,
  E2e_SettingsNoSubnav_String,
  E2e_SettingsNoSubnav_User,
  E2e_SettingsNoSubnavTest_Field,
  E2e_SettingsNoSubnavTest_Flag,
  E2e_SettingsNoSubnavTest_PublicUrlInput,
  E2e_SettingsNoSubnavTest_RecordedAt,
  E2e_SettingsNoSubnavTest_Request,
} from '../src/types/e2e/settings-no-subnav.test.d.ts';

/**
 * Settings No Subnav - Settings Pages Have No Horizontal Sub-tab Bar On Desktop Or Mobile.
 *
 * Verifies the redundant horizontal Settings sub-tab bar is completely removed
 * on both desktop and mobile viewports while contextual sidebar navigation
 * reaches Settings sections cleanly.
 *
 * @since 1.0.0
 */
test('Settings pages have no horizontal sub-tab bar on desktop or mobile', async ({ page }) => {
  const directory: E2e_SettingsNoSubnav_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-no-subnav-'));
  const clock: E2e_SettingsNoSubnav_Clock = createFakeClock('2026-12-28T17:30:00.000Z');
  const records: E2e_SettingsNoSubnav_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_SettingsNoSubnav_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_SettingsNoSubnav_MaybeServer = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const admin: E2e_SettingsNoSubnav_User = createUser(records, {
      displayName: 'Alex Mercer',
      role: 'admin',
      username: 'alex',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const pwHash: E2e_SettingsNoSubnav_String = await hashSecret('correct-horse-battery');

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

    const config: E2e_SettingsNoSubnav_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
      CLOCKATOO_CONFIG_DIRECTORY: directory,
      CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
      CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
    });
    const app: E2e_SettingsNoSubnav_App = createApp({
      clock,
      config,
      evidence,
      records,
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_SettingsNoSubnav_Address = server.address() as E2e_SettingsNoSubnav_Address;
    const baseUrl: E2e_SettingsNoSubnav_String = `http://127.0.0.1:${String(address['port'])}`;

    // 1. Desktop viewport: contextual sidebar navigates cleanly and no horizontal subnav exists.
    await page.setViewportSize({
      height: 800,
      width: 1280,
    });

    await page.goto(baseUrl);

    await page.fill('#sign-in-name', 'alex');

    await page.fill('#sign-in-password', 'correct-horse-battery');

    await page.getByRole('button', {
      exact: true,
      name: 'Sign in',
    }).click();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Settings' }).click();

    await expect(page.locator('.subnav, .settings-mobile-nav, [aria-label="Settings sections"], [role="tablist"]')).toHaveCount(0);

    await page.locator('.app-sidebar').getByRole('button', { name: 'Office' }).click();

    await expect(page.getByRole('heading', { name: 'Office location and radius' })).toBeVisible();

    await expect(page.getByRole('heading', { name: 'Office networks' })).toHaveCount(0);

    await expect(page.locator('.subnav, .settings-mobile-nav, [aria-label="Settings sections"], [role="tablist"]')).toHaveCount(0);

    await page.locator('.app-sidebar').getByRole('button', { name: 'Rules' }).click();

    await expect(page.locator('.subnav, .settings-mobile-nav, [aria-label="Settings sections"], [role="tablist"]')).toHaveCount(0);

    await page.locator('.app-sidebar').getByRole('button', { name: 'System' }).click();

    await expect(page.locator('.subnav, .settings-mobile-nav, [aria-label="Settings sections"], [role="tablist"]')).toHaveCount(0);

    const publicUrlInput: E2e_SettingsNoSubnavTest_PublicUrlInput = page.getByRole('textbox', {
      name: 'Public URL',
      exact: true,
    });
    const savePublicUrl: E2e_SettingsNoSubnavTest_PublicUrlInput = page.getByRole('button', { name: 'Save settings' });

    await publicUrlInput.fill('https://clock.example.org/work');

    await savePublicUrl.click();

    await expect(page.getByText('Enter an HTTP or HTTPS origin', { exact: false })).toBeVisible();

    await publicUrlInput.fill('https://CLOCK.example.org:443/');

    await savePublicUrl.click();

    await expect(publicUrlInput).toHaveValue('https://clock.example.org');

    await page.locator('.app-sidebar').getByRole('button', { name: 'Office' }).click();

    await expect(page.getByText('https://clock.example.org/checkin', { exact: false }).first()).toBeVisible();

    await page.locator('.app-sidebar').getByRole('button', { name: 'System' }).click();

    await expect(publicUrlInput).toHaveValue('https://clock.example.org');

    await publicUrlInput.clear();

    await savePublicUrl.click();

    await expect(page.getByText(`QR codes and setup links use ${baseUrl}`, { exact: false })).toBeVisible();

    // 2. Mobile viewport: horizontal sub-tab bar is still completely absent.
    await page.setViewportSize({
      height: 844,
      width: 390,
    });

    await expect(page.locator('.subnav, .settings-mobile-nav, [aria-label="Settings sections"], [role="tablist"]')).toHaveCount(0);

    for (const width of [
      375,
      320,
    ]) {
      await page.setViewportSize({
        height: 800,
        width,
      });

      const field: E2e_SettingsNoSubnavTest_Field = await publicUrlInput.boundingBox();
      const save: E2e_SettingsNoSubnavTest_Field = await savePublicUrl.boundingBox();

      if (field === null || save === null) {
        throw new Error('Public URL field and save button must remain visible on mobile.');
      }

      expect(field['y'] + field['height']).toBeLessThan(save['y']);

      expect(Math.max(field['x'] + field['width'], save['x'] + save['width'])).toBeLessThanOrEqual(width);
    }

    await page.setViewportSize({
      height: 800,
      width: 1280,
    });

    await test.step('Review cards line up on desktop and stack on phones', async () => {
      const recordedAt: E2e_SettingsNoSubnavTest_RecordedAt = '2026-12-28T18:00:00.000Z';
      const flag: E2e_SettingsNoSubnavTest_Flag = {
        breakDecision: null,
        decisionNote: null,
        id: 1,
        kind: 'outside_area',
        personDisplayName: 'Taylor OutsideArea',
        personId: 2,
        punch: {
          hasPhoto: true,
          id: 1,
          kind: 'in',
          location: {
            accuracyM: 15,
            distanceM: 230,
            hasCoordinates: true,
            latitude: 30.2692,
            locationResult: 'outside',
            longitude: -97.7431,
            officeLatitude: 30.2672,
            officeLongitude: -97.7431,
            officeName: 'Main Office',
            officeRadiusM: 150,
          },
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
      };
      const request: E2e_SettingsNoSubnavTest_Request = {
        ...flag,
        id: 2,
        kind: 'fix_request',
        personDisplayName: 'Casey FixRequest',
        punch: null,
        requestDate: '2026-12-28',
        requestEndAt: null,
        requestNote: 'Worked onsite.',
        requestSiteName: null,
        requestStartAt: null,
        requestType: 'worked',
        timeEntry: null,
      };

      await page.route('**/api/v1/punches/1/photo', (route) => route.fulfill({
        body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==', 'base64'),
        contentType: 'image/png',
      }));
      await page.route('**/api/v1/review?*', (route) => route.fulfill({
        json: {
          items: [
            flag,
            request,
          ],
          openCounts: {
            flags: 1,
            refusedToday: 0,
            requests: 1,
            total: 2,
          },
          refusedPunches: [],
        },
      }));

      await page.locator('.app-sidebar').getByRole('button', { name: 'Review' }).click();

      const flagCard: E2e_SettingsNoSubnavTest_PublicUrlInput = page.locator('article').filter({ hasText: 'Taylor OutsideArea' });
      const requestCard: E2e_SettingsNoSubnavTest_PublicUrlInput = page.locator('article').filter({ hasText: 'Casey FixRequest' });

      await expect(flagCard.getByRole('button', {
        name: 'Accept',
        exact: true,
      })).toBeVisible();

      await expect(flagCard.getByRole('button', {
        name: 'Edit time',
        exact: true,
      })).toBeVisible();

      await expect(flagCard.getByRole('button', {
        name: 'Open timesheet',
        exact: true,
      })).toBeVisible();

      await expect(flagCard.getByRole('img', { name: 'Punch capture for Taylor OutsideArea' })).toBeVisible();

      await expect(flagCard.getByRole('img', { name: 'Location diagram: 230' })).toBeVisible();

      for (const width of [
        1280,
        375,
        320,
      ]) {
        await page.setViewportSize({
          height: 800,
          width,
        });

        const first: E2e_SettingsNoSubnavTest_Field = await flagCard.boundingBox();
        const second: E2e_SettingsNoSubnavTest_Field = await requestCard.boundingBox();

        if (first === null || second === null) {
          throw new Error('Both review cards must be laid out.');
        }

        if (width === 1280) {
          expect(first['y']).toBe(second['y']);

          expect(first['x'] + first['width']).toBeLessThan(second['x']);
        } else {
          expect(first['x']).toBe(second['x']);

          expect(first['y'] + first['height']).toBeLessThan(second['y']);

          expect(second['x'] + second['width']).toBeLessThanOrEqual(width);
        }
      }

      return;
    });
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
