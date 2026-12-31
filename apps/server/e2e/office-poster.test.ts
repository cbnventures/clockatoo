import { once } from 'node:events';
import {
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import {
  join,
  resolve,
} from 'node:path';

import {
  expect,
  test,
} from '@playwright/test';

import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { prepareFirstAdminSetupCode } from '../src/lib/auth.js';
import { createFakeClock } from '../src/lib/clock.js';
import { Runner as Database } from '../src/lib/database.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../src/lib/schema.js';
import { initializeSettings } from '../src/lib/settings.js';

import type {
  E2e_OfficePoster_Address,
  E2e_OfficePoster_BaseUrl,
  E2e_OfficePoster_Clock,
  E2e_OfficePoster_Config,
  E2e_OfficePoster_Cookie,
  E2e_OfficePoster_Directory,
  E2e_OfficePoster_Evidence,
  E2e_OfficePoster_Page,
  E2e_OfficePoster_PosterPopup,
  E2e_OfficePoster_Records,
  E2e_OfficePoster_Server,
  E2e_OfficePoster_SetupCode,
} from '../src/types/e2e/office-poster.test.d.ts';

/**
 * Office Poster - Office QR Poster.
 *
 * Verifies the printable poster through the real sign-in, Settings, and
 * staff check-in flows against a temporary local instance.
 *
 * @since 1.0.0
 */
test.describe('Office QR poster', () => {
  let directory: E2e_OfficePoster_Directory = '';
  let clock: E2e_OfficePoster_Clock = createFakeClock('2026-12-25T14:00:00.000Z');
  let records: E2e_OfficePoster_Records = undefined;
  let evidence: E2e_OfficePoster_Evidence = undefined;
  let server: E2e_OfficePoster_Server = undefined;
  let baseUrl: E2e_OfficePoster_BaseUrl = '';
  let setupCode: E2e_OfficePoster_SetupCode = '';

  test.beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-m2-'));
    clock = createFakeClock('2026-12-25T14:00:00.000Z');
    records = new Database(join(directory, 'records.sqlite'));
    evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    setupCode = prepareFirstAdminSetupCode(records, clock) ?? '';

    const config: E2e_OfficePoster_Config = loadConfig({
      BIND_ADDRESS: '127.0.0.1',
      TRUSTED_PROXIES: '127.0.0.1',
    });

    server = createApp({
      clock,
      config,
      evidence,
      records,
      webRoot: resolve(process.cwd(), 'build/web'),
    }).listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_OfficePoster_Address = server.address();

    if (address === null || typeof address === 'string') {
      throw new Error('E2E server port missing.');
    }

    baseUrl = `http://localhost:${String(address['port'])}`;

    return;
  });

  test.afterAll(async () => {
    if (server !== undefined) {
      server.close();

      await once(server, 'close');
    }

    if (records !== undefined) {
      records.close();
    }

    if (evidence !== undefined) {
      evidence.close();
    }

    if (directory !== '') {
      await rm(directory, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  test('opens a dedicated preview in a new tab and protects its QR code', async ({ browser, browserName, page }, testInfo) => {
    const adminPage: E2e_OfficePoster_Page = await browser.newPage();

    await adminPage.goto(baseUrl);

    await adminPage.fill('#first-admin-code', setupCode);

    await adminPage.fill('#first-admin-signin', 'poster-admin');

    await adminPage.fill('#first-admin-password', 'correct-horse-battery');

    await adminPage.fill('#first-admin-confirm', 'correct-horse-battery');

    await adminPage.getByRole('button', { name: 'Create account' }).click();

    await adminPage.getByRole('button', { name: 'Skip setup for now' }).click();

    await adminPage.locator('.app-sidebar').getByRole('button', { name: 'Office' }).click();

    await adminPage.fill('#company-name', 'Acme Workshop');

    await adminPage.click('#company-timezone');

    await adminPage.getByRole('option', { name: 'Central Time (CT)' }).click();

    await adminPage.fill('#pay-period-anchor', '2026-12-20');

    await adminPage.getByRole('button', { name: 'Save company setup' }).click();

    await expect(adminPage.getByText('Company and pay period saved.')).toBeVisible();

    await expect(adminPage.getByRole('link', { name: 'Print poster' })).toHaveAttribute('target', '_blank', { timeout: 5000 });

    const posterPopup: E2e_OfficePoster_PosterPopup = adminPage.waitForEvent('popup', { timeout: 5000 });

    await adminPage.getByText('Print poster', { exact: true }).click();

    const posterPage: E2e_OfficePoster_Page = await posterPopup;

    await expect(posterPage).toHaveURL(`${baseUrl}/settings/office/poster`);

    await expect(posterPage.getByRole('heading', { name: 'Staff check-in' })).toBeVisible();

    await expect(posterPage.getByText('Acme Workshop', { exact: true })).toBeVisible();

    await expect(posterPage.getByRole('img', { name: 'Office check-in QR code for Acme Workshop' })).toBeVisible();

    await expect(posterPage.getByRole('link', { name: `${baseUrl}/checkin` })).toHaveAttribute('href', `${baseUrl}/checkin`);

    await expect(posterPage.getByRole('button', {
      exact: true,
      name: 'Print',
    })).toBeEnabled();

    await expect(posterPage.getByRole('tab', { name: 'Office' })).toHaveCount(0);

    await posterPage.setViewportSize({
      height: 640,
      width: 320,
    });

    expect(await posterPage.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    await posterPage.evaluate(() => {
      window.print = () => {
        document.title = 'Print requested';

        return;
      };

      return;
    });

    await posterPage.getByRole('button', {
      exact: true,
      name: 'Print',
    }).click();

    await expect(posterPage).toHaveTitle('Print requested');

    await posterPage.emulateMedia({ media: 'print' });

    await expect(posterPage.getByRole('button', {
      exact: true,
      name: 'Print',
    })).toBeHidden();

    await expect(posterPage.getByRole('img', { name: 'Office check-in QR code for Acme Workshop' })).toBeVisible();

    if (browserName === 'chromium') {
      await posterPage.pdf({
        format: 'Letter',
        path: testInfo.outputPath('office-poster-letter.pdf'),
      });

      await posterPage.pdf({
        format: 'A4',
        path: testInfo.outputPath('office-poster-a4.pdf'),
      });
    }

    await posterPage.close();

    await page.goto(`${baseUrl}/settings/office/poster`);

    await expect(page.getByRole('alert')).toHaveText('Sign in to continue.');

    expect((await page.request.get(`${baseUrl}/api/v1/office/qr-poster`)).status()).toBe(401);

    await expect(page.getByRole('img', { name: 'Office check-in QR code for Acme Workshop' })).toHaveCount(0);

    const csrf: E2e_OfficePoster_Cookie = (await adminPage.context().cookies()).find((cookie) => cookie['name'] === 'clockatoo_csrf');

    expect((await adminPage.request.patch(`${baseUrl}/api/v1/settings`, {
      data: {
        notice_ack_required: false,
        require_location: false,
      },
      headers: {
        'origin': baseUrl,
        'x-csrf-token': (csrf === undefined) ? '' : csrf['value'],
      },
    })).status()).toBe(200);

    await page.goto(`${baseUrl}/checkin`);

    await expect(page.getByRole('heading', { name: 'Staff check-in' })).toBeVisible();

    await adminPage.context().close();

    return;
  });

  return;
});
