import { once } from 'node:events';
import {
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import {
  join,
  resolve,
} from 'node:path';

import {
  expect,
  test,
} from '@playwright/test';
import { z } from 'zod';

import { createApp } from '../src/app.js';
import { prepareFirstAdminSetupCode } from '../src/lib/auth.js';
import { createFakeClock } from '../src/lib/clock.js';
import { Runner as Database } from '../src/lib/database.js';
import { adminNotLegalAdviceBanner } from '../src/lib/notice.js';
import { migrateRecordsDatabase } from '../src/lib/schema.js';
import { initializeSettings } from '../src/lib/settings.js';

import type {
  E2e_StaffNotice_Address,
  E2e_StaffNotice_Application,
  E2e_StaffNotice_BaseUrl,
  E2e_StaffNotice_Clock,
  E2e_StaffNotice_Database,
  E2e_StaffNotice_Databases,
  E2e_StaffNotice_Directory,
  E2e_StaffNotice_Instance,
  E2e_StaffNotice_Json,
  E2e_StaffNotice_Locator,
  E2e_StaffNotice_Page,
  E2e_StaffNotice_Path,
  E2e_StaffNotice_Response,
  E2e_StaffNotice_Server,
  E2e_StaffNotice_SetupCode,
  E2e_StaffNotice_VoidAsync,
} from '../src/types/e2e/staff-notice.test.d.ts';

/**
 * Staff Notice - Staff Notice.
 *
 * Exercises the first-visit warning and template reference through the
 * administrator console while keeping published notices in isolated databases.
 *
 * @since 1.0.0
 */
test('Staff notice', async ({ browser, page }) => {
  const directory: E2e_StaffNotice_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-staff-notice-'));
  const databases: E2e_StaffNotice_Databases = [];
  const clock: E2e_StaffNotice_Clock = createFakeClock('2026-12-25T14:00:00.000Z');
  let application: E2e_StaffNotice_Application = undefined;
  const server: E2e_StaffNotice_Server = createServer((request, response) => {
    if (application !== undefined) {
      application(request, response);
    }

    return;
  });

  try {
    server.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_StaffNotice_Address = server.address();

    if (address === null || typeof address === 'string') {
      throw new Error('E2E server port missing.');
    }

    const baseUrl: E2e_StaffNotice_BaseUrl = `http://localhost:${String(address['port'])}`;
    const firstInstance: E2e_StaffNotice_Instance = createInstance(join(directory, 'first.sqlite'), databases, clock);

    application = firstInstance['application'];

    await createAdministrator(page, baseUrl, firstInstance['setupCode']);

    await page.locator('.app-sidebar').getByRole('button', { name: 'Staff notice' }).click();

    // Real Staff notice page renders underneath while the one-time disclaimer modal sits on top.
    await expect(page.getByRole('textbox', { name: 'Notice template (Markdown)' })).toBeVisible();

    await expect(page.getByRole('button', { name: 'Publish notice' })).toBeVisible();

    await expect(page.getByText('Staff notice legal warning')).toHaveCount(0);

    const disclaimerDialog: E2e_StaffNotice_Locator = page.getByRole('dialog', { name: 'Not legal advice' });

    await expect(disclaimerDialog).toBeVisible();

    await expect(disclaimerDialog).toHaveAttribute('aria-modal', 'true');

    await expect(disclaimerDialog.locator('.dialog-message')).toHaveText(adminNotLegalAdviceBanner.split('\n\n'));

    await expect(disclaimerDialog).not.toContainText('Not Legal Advice:');

    await expect(disclaimerDialog.locator('.banner, .banner-info')).toHaveCount(0);

    for (const width of [
      375,
      1280,
    ]) {
      await page.setViewportSize({
        height: 800,
        width,
      });

      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
        `Settings Staff notice disclaimer modal at ${String(width)} px should have zero horizontal overflow`,
      ).toBeLessThanOrEqual(0);

      expect(
        await disclaimerDialog.evaluate((element) => element.scrollWidth - element.clientWidth),
        `Settings Staff notice disclaimer dialog box at ${String(width)} px should have zero horizontal overflow`,
      ).toBeLessThanOrEqual(0);
    }

    await disclaimerDialog.getByRole('button', { name: 'Acknowledge and continue' }).click({ timeout: 5000 });

    await expect(disclaimerDialog).toHaveCount(0);

    await expect(page.getByText(adminNotLegalAdviceBanner.split('\n\n')[0] ?? '', { exact: true })).toHaveCount(0);

    await expect(page.getByRole('textbox', { name: 'Notice template (Markdown)' })).toBeVisible();

    const reference: E2e_StaffNotice_Locator = page.locator('aside.notice-template-variables-sidebar');

    await expect(reference).toBeVisible();

    await expect(reference.locator('code')).toHaveCount(22);

    await expect(reference.getByText('{{COMPANY_NAME}}', { exact: true })).toBeVisible();

    await expect(reference.getByText('{{NETWORK_PROVIDER}}', { exact: true })).toBeVisible();

    await expect(reference.getByText('{{PRIVACY_CONTACT}}', { exact: true })).toBeVisible();

    await expect(reference.getByText('{{TIMESHEET_CONTACT}}', { exact: true })).toBeVisible();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Office' }).click();

    await page.fill('#company-name', 'Acme Workshop');

    await page.click('#company-timezone');

    await page.getByRole('option', { name: 'Central Time (CT)' }).click();

    await page.fill('#pay-period-anchor', '2026-12-20');

    await page.getByRole('button', { name: 'Save company setup' }).click();

    await expect(page.getByText('Company and pay period saved.')).toBeVisible();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Staff notice' }).click();

    await expect(page.getByLabel('Privacy contact')).toBeVisible();

    await expect(page.getByLabel('Timesheet contact')).toBeVisible();

    await expect(page.getByLabel('Alternative check-in option (optional)')).toBeVisible();

    await expect(page.getByLabel('Proxy or tunnel service (optional)')).toBeVisible();

    await expect(page.getByText('Leave blank if staff use their own phone, or describe an alternative like a front-desk tablet.')).toBeVisible();

    await expect(page.getByText('Leave blank if staff connect directly to this server, or name a service like Cloudflare if traffic passes through one.')).toBeVisible();

    await page.fill('#notice-privacy-contact', 'privacy@example.com');

    await page.fill('#notice-timesheet-contact', 'payroll@example.com');

    await page.click('#notice-backup-option');

    await page.getByRole('option', { name: 'Option A: Photos and locations excluded from long-term backups (recommended)' }).click();

    expect(
      await page.locator('#notice-backup-option > span:first-child').evaluate((element) => element.scrollWidth - element.clientWidth),
      'Desktop Backup note trigger should not truncate',
    ).toBeLessThanOrEqual(0);

    await page.getByRole('button', { name: 'Save details' }).click();

    await expect(page.getByText('Notice fields saved.')).toBeVisible();

    await expect(page.locator('.notice-preview-box')).not.toContainText('Device option:');

    await expect(page.locator('.notice-preview-box')).toContainText('contact privacy@example.com.');

    await expect(page.locator('.notice-preview-box')).toContainText('contact payroll@example.com.');

    await page.getByRole('textbox', { name: 'Notice template (Markdown)' }).fill('Notice for {{COMPANY_NAME}}. Privacy: {{PRIVACY_CONTACT}}. Timesheet: {{TIMESHEET_CONTACT}}.');

    await page.getByRole('button', { name: 'Publish notice' }).click();

    await expect(page.getByText('Published version:')).toBeVisible();

    await expect(page.locator('button[aria-label^="Copy full published notice version "]')).toHaveCount(0);

    await expect(page.getByRole('button', {
      exact: true,
      name: 'Copy',
    })).toHaveCount(0);

    await page.reload();

    await page.getByRole('button', { name: 'Skip setup for now' }).click();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Staff notice' }).click();

    await expect(page.getByText('Published version:')).toBeVisible();

    await expect(page.getByText('Notice for Acme Workshop. Privacy: privacy@example.com. Timesheet: payroll@example.com.')).toBeVisible();

    await expect(page.getByRole('button', { name: 'Acknowledge and continue' })).toHaveCount(0);

    const otherBrowserPage: E2e_StaffNotice_Page = await browser.newPage();

    try {
      await otherBrowserPage.goto(baseUrl);

      await otherBrowserPage.fill('#sign-in-name', 'notice-admin');

      await otherBrowserPage.fill('#sign-in-password', 'correct-horse-battery');

      await otherBrowserPage.getByRole('button', {
        exact: true,
        name: 'Sign in',
      }).click();

      await otherBrowserPage.getByRole('button', { name: 'Skip setup for now' }).click();

      await otherBrowserPage.locator('.app-sidebar').getByRole('button', { name: 'Staff notice' }).click();

      await expect(otherBrowserPage.getByRole('button', { name: 'Acknowledge and continue' })).toBeVisible();

      await otherBrowserPage.getByRole('button', { name: 'Acknowledge and continue' }).click();

      await expect(otherBrowserPage.getByText('Published version:')).toBeVisible();

      const published: E2e_StaffNotice_Response = await otherBrowserPage.request.get(`${baseUrl}/api/v1/notice/current`);

      await expect(published).toBeOK();

      const publishedBody: E2e_StaffNotice_Json = await published.json();

      expect(publishedBody).toMatchObject({
        notice: {
          acknowledged: false,
          bodyMarkdown: 'Notice for Acme Workshop. Privacy: privacy@example.com. Timesheet: payroll@example.com.',
        },
      });

      expect(z.string().uuid().safeParse((publishedBody['notice'] as E2e_StaffNotice_Json)['version'])['success']).toBe(true);
    } finally {
      await otherBrowserPage.context().close();
    }

    // Switch databases behind the same address with the original browser storage intact.
    const secondInstance: E2e_StaffNotice_Instance = createInstance(join(directory, 'second.sqlite'), databases, clock);

    application = secondInstance['application'];

    await createAdministrator(page, baseUrl, secondInstance['setupCode']);

    await page.locator('.app-sidebar').getByRole('button', { name: 'Staff notice' }).click();

    await expect(page.getByRole('button', { name: 'Acknowledge and continue' })).toBeVisible();

    await page.getByRole('button', { name: 'Acknowledge and continue' }).click();

    await expect(page.getByText('Not published yet')).toBeVisible();
  } finally {
    server.close();

    await once(server, 'close');

    for (const database of databases) {
      database.close();
    }

    await rm(directory, {
      force: true,
      recursive: true,
    });
  }

  return;
});

/**
 * Staff Notice - Create Instance.
 *
 * Starts the application against its own migrated records database and
 * prepares the normal one-time setup code for the local browser.
 *
 * @param {E2e_StaffNotice_Path}      path      - Path.
 * @param {E2e_StaffNotice_Databases} databases - Databases.
 * @param {E2e_StaffNotice_Clock}     clock     - Clock.
 *
 * @returns {E2e_StaffNotice_Instance}
 *
 * @since 1.0.0
 */
function createInstance(path: E2e_StaffNotice_Path, databases: E2e_StaffNotice_Databases, clock: E2e_StaffNotice_Clock): E2e_StaffNotice_Instance {
  const records: E2e_StaffNotice_Database = new Database(path);

  databases.push(records);

  migrateRecordsDatabase(records, clock);

  initializeSettings(records);

  return {
    application: createApp({
      clock,
      records,
      webRoot: resolve(process.cwd(), 'build/web'),
    }),
    setupCode: prepareFirstAdminSetupCode(records, clock) ?? '',
  };
}

/**
 * Staff Notice - Create Administrator.
 *
 * Completes the first-admin form using the actual setup code and
 * creates a browser session for the Staff notice settings tab.
 *
 * @param {E2e_StaffNotice_Page}      page      - Page.
 * @param {E2e_StaffNotice_BaseUrl}   baseUrl   - Base url.
 * @param {E2e_StaffNotice_SetupCode} setupCode - Setup code.
 *
 * @returns {E2e_StaffNotice_VoidAsync}
 *
 * @since 1.0.0
 */
async function createAdministrator(page: E2e_StaffNotice_Page, baseUrl: E2e_StaffNotice_BaseUrl, setupCode: E2e_StaffNotice_SetupCode): E2e_StaffNotice_VoidAsync {
  await page.goto(baseUrl);

  await page.fill('#first-admin-code', setupCode);

  await page.fill('#first-admin-signin', 'notice-admin');

  await page.fill('#first-admin-password', 'correct-horse-battery');

  await page.fill('#first-admin-confirm', 'correct-horse-battery');

  await page.getByRole('button', { name: 'Create account' }).click();

  await page.getByRole('button', { name: 'Skip setup for now' }).click();

  return;
}
