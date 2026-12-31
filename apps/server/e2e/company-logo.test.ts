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
  E2e_CompanyLogo_Address,
  E2e_CompanyLogo_App,
  E2e_CompanyLogo_Buffer,
  E2e_CompanyLogo_Clock,
  E2e_CompanyLogo_Config,
  E2e_CompanyLogo_Database,
  E2e_CompanyLogo_Directory,
  E2e_CompanyLogo_MaybeServer,
  E2e_CompanyLogo_Page,
  E2e_CompanyLogo_String,
  E2e_CompanyLogo_User,
} from '../src/types/e2e/company-logo.test.d.ts';

/**
 * Company Logo - Build Minimal Png.
 *
 * Builds a minimal valid 64x64 PNG buffer for Playwright file upload tests
 * without external binary fixtures.
 *
 * @returns {E2e_CompanyLogo_Buffer}
 *
 * @since 1.0.0
 */
function buildMinimalPng(): E2e_CompanyLogo_Buffer {
  const buf: E2e_CompanyLogo_Buffer = Buffer.alloc(33);

  Buffer.from('89504e470d0a1a0a', 'hex').copy(buf, 0);

  buf.writeUInt32BE(13, 8);

  buf.write('IHDR', 12, 'ascii');

  buf.writeUInt32BE(64, 16);

  buf.writeUInt32BE(64, 20);

  return buf;
}

/**
 * Company Logo - Company Logo Upload And Display Scope.
 *
 * Verifies uploading a logo in Settings -> Office displays it on /checkin,
 * /settings/office/poster, and /display/qr, keeps console login Clockatoo-only,
 * and restores BrandMark on removal.
 *
 * @since 1.0.0
 */
test('Company logo upload and display scope', async ({ browser, page }) => {
  const directory: E2e_CompanyLogo_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-logo-'));
  const clock: E2e_CompanyLogo_Clock = createFakeClock('2026-12-28T17:30:00.000Z');
  const records: E2e_CompanyLogo_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_CompanyLogo_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_CompanyLogo_MaybeServer = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const admin: E2e_CompanyLogo_User = createUser(records, {
      displayName: 'Alex Mercer',
      role: 'admin',
      username: 'alex',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const pwHash: E2e_CompanyLogo_String = await hashSecret('correct-horse-battery');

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

    const config: E2e_CompanyLogo_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
      CLOCKATOO_CONFIG_DIRECTORY: directory,
      CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
      CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
    });
    const app: E2e_CompanyLogo_App = createApp({
      clock,
      config,
      evidence,
      records,
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_CompanyLogo_Address = server.address() as E2e_CompanyLogo_Address;
    const baseUrl: E2e_CompanyLogo_String = `http://127.0.0.1:${String(address['port'])}`;

    // 1. Sign in as admin and upload company logo in Settings -> Office.
    await page.goto(baseUrl);

    await page.fill('#sign-in-name', 'alex');

    await page.fill('#sign-in-password', 'correct-horse-battery');

    await page.getByRole('button', {
      exact: true,
      name: 'Sign in',
    }).click();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Settings' }).click();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Office' }).click();

    await page.locator('#office-company-logo').setInputFiles({
      buffer: buildMinimalPng(),
      mimeType: 'image/png',
      name: 'logo.png',
    });

    await expect(page.getByRole('button', { name: 'Remove logo' })).toBeVisible();

    await expect(page.locator('img.company-logo-thumb[src^="/api/v1/branding/logo?v="]')).toBeVisible();

    // Console sidebar and mobile header always stay Clockatoo-branded (no uploaded logo or company name override).
    await expect(page.locator('.app-sidebar img[src^="/api/v1/branding/logo"]')).toHaveCount(0);

    await expect(page.locator('.app-sidebar .brand span')).toHaveText('Clockatoo');

    await expect(page.locator('.mobile-header .brand span')).toHaveText('Clockatoo');

    // 2. Uploaded logo and company name render on /checkin, /settings/office/poster, and /display/qr.
    await page.goto(`${baseUrl}/checkin`);

    await expect(page.locator('img.company-logo-brand[src^="/api/v1/branding/logo?v="]')).toBeVisible();

    await expect(page.locator('body')).toContainText('Juniper Workshop');

    await page.goto(`${baseUrl}/settings/office/poster`);

    await expect(page.locator('img.office-poster-logo[src^="/api/v1/branding/logo?v="]')).toBeVisible();

    await expect(page.locator('body')).toContainText('Juniper Workshop');

    await page.goto(`${baseUrl}/display/qr`);

    await expect(page.locator('img.display-qr-logo[src^="/api/v1/branding/logo?v="]')).toBeVisible();

    await expect(page.locator('body')).toContainText('Juniper Workshop');

    // 3. Unauthenticated console login page stays Clockatoo-branded (no uploaded logo).
    const anonPage: E2e_CompanyLogo_Page = await browser.newPage();

    try {
      await anonPage.goto(baseUrl);

      await expect(anonPage.getByRole('heading', { name: 'Sign in' })).toBeVisible();

      await expect(anonPage.locator('img[src^="/api/v1/branding/logo"]')).toHaveCount(0);
    } finally {
      await anonPage.context().close();
    }

    // 4. Remove logo in Settings -> Office -> restores BrandMark on /checkin.
    await page.goto(baseUrl);

    await page.locator('.app-sidebar').getByRole('button', { name: 'Settings' }).click();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Office' }).click();

    await page.getByRole('button', { name: 'Remove logo' }).click();

    await expect(page.getByRole('button', { name: 'Upload logo' })).toBeVisible();

    await page.goto(`${baseUrl}/checkin`);

    await expect(page.locator('img.company-logo-brand')).toHaveCount(0);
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
