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
import {
  createFirstAdmin,
  prepareFirstAdminSetupCode,
} from '../src/lib/auth.js';
import { createFakeClock } from '../src/lib/clock.js';
import { Runner as Database } from '../src/lib/database.js';
import { publishStaffNotice } from '../src/lib/notice.js';
import { updateOfficeLocation } from '../src/lib/office.js';
import {
  createPerson,
  setPersonPin,
} from '../src/lib/people.js';
import { getCurrentRotatingQr } from '../src/lib/rotating-qr.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../src/lib/schema.js';
import {
  initializeSettings,
  updateSettings,
} from '../src/lib/settings.js';

import type {
  E2e_RotatingQr_ActiveServer,
  E2e_RotatingQr_ActorContext,
  E2e_RotatingQr_Address,
  E2e_RotatingQr_App,
  E2e_RotatingQr_BaseUrl,
  E2e_RotatingQr_Clock,
  E2e_RotatingQr_Context,
  E2e_RotatingQr_Database,
  E2e_RotatingQr_Directory,
  E2e_RotatingQr_FirstAdmin,
  E2e_RotatingQr_Locator,
  E2e_RotatingQr_Page,
  E2e_RotatingQr_Person,
  E2e_RotatingQr_QrPayload,
  E2e_RotatingQr_Server,
  E2e_RotatingQr_String,
} from '../src/types/e2e/rotating-qr.test.d.ts';

/**
 * Rotating Qr - Toggleable Rotating QR Code And Live Display.
 *
 * Verifies switching to rotating mode in Settings -> Office, disabled Print
 * poster, live /display/qr authorization/revocation, /checkin ?qr= stripping
 * and verification, and static-mode fallback notice.
 *
 * @since 1.0.0
 */
test('Toggleable rotating QR code and live display', async ({ browser, page }) => {
  const directory: E2e_RotatingQr_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-rotating-qr-'));
  const clock: E2e_RotatingQr_Clock = createFakeClock('2026-12-28T15:00:00.000Z');
  const records: E2e_RotatingQr_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_RotatingQr_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_RotatingQr_Server = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records, { developmentDefaults: true });

    const setupCode: E2e_RotatingQr_String = prepareFirstAdminSetupCode(records, clock) ?? '';
    const firstAdmin: E2e_RotatingQr_FirstAdmin = await createFirstAdmin(records, {
      firstName: 'Ada',
      lastName: 'Admin',
      password: 'strong-admin-password-123',
      setupCode,
      signInName: 'ada-admin',
    }, clock);
    const actorContext: E2e_RotatingQr_ActorContext = {
      actorId: firstAdmin['person']['id'],
      actorLabel: 'Ada Admin (admin)',
      clock,
    };

    updateSettings(records, {
      company_name: 'Acme Workshop',
      notice_backup_option: 'A',
      notice_fallback_device_info: 'Ask your manager.',
      pay_period_anchor_date: '2026-12-20',
      pay_period_type: 'biweekly',
      privacy_contact: 'hr@example.com',
      require_location: false,
      require_photo: false,
      time_zone: 'America/Chicago',
    }, actorContext);

    updateOfficeLocation(records, {
      latitude: 41.8781,
      longitude: -87.6298,
      name: 'Main Office',
      radiusM: 200,
    }, actorContext);

    publishStaffNotice(records, evidence, actorContext);

    const sam: E2e_RotatingQr_Person = createPerson(records, {
      checkinName: 'Sam Rivera',
      firstName: 'Sam',
      lastName: 'Rivera',
    }, actorContext);

    await setPersonPin(records, sam['id'], '4829', actorContext);

    const app: E2e_RotatingQr_App = createApp({
      clock,
      config: loadConfig({
        ALLOW_INSECURE_HTTP: 'true',
        BIND_ADDRESS: '127.0.0.1',
        TRUSTED_PROXIES: '127.0.0.1',
      }),
      evidence,
      records,
      webRoot: resolve(process.cwd(), 'build/web'),
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_RotatingQr_Address = server.address();

    if (address === null || typeof address === 'string') {
      throw new Error('Could not bind test server.');
    }

    const baseUrl: E2e_RotatingQr_BaseUrl = `http://127.0.0.1:${String(address['port'])}`;

    // 1. Sign in as admin, open Settings -> Office, switch to Rotating QR.
    await page.goto(baseUrl);

    await page.locator('#sign-in-name').fill('ada-admin');

    await page.locator('#sign-in-password').fill('strong-admin-password-123');

    await page.getByRole('button', { name: 'Sign in' }).click();

    await page.getByRole('button', { name: 'Settings' }).click();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Office' }).click();

    await page.locator('#qr-mode-rotating-btn').click();

    await page.getByRole('button', { name: 'Switch to rotating QR' }).click();

    // 2. Print poster is disabled with aria-disabled="true".
    const disabledPosterBtn: E2e_RotatingQr_Locator = page.locator('#print-poster-disabled-btn');

    await expect(disabledPosterBtn).toBeDisabled();

    await expect(disabledPosterBtn).toHaveAttribute('aria-disabled', 'true');

    // 3. Generate display link and open it in an unauthenticated display context.
    await page.locator('#generate-display-link-btn').click();

    const displayLink: E2e_RotatingQr_String = await page.locator('#issued-display-link').inputValue();

    expect(displayLink).toContain('/display/qr#token=');

    const displayContext: E2e_RotatingQr_Context = await browser.newContext();
    const displayPage: E2e_RotatingQr_Page = await displayContext.newPage();

    await displayPage.goto(displayLink);

    await expect(displayPage.getByRole('heading', { name: 'Staff check-in' })).toBeVisible();

    await expect(displayPage.locator('.display-qr-image')).toBeVisible();

    expect(displayPage.url()).not.toContain('#token=');

    // 4. Staff opening /checkin without ?qr= sees the entrance scan prompt (no PIN form).
    const staffContext: E2e_RotatingQr_Context = await browser.newContext();
    const staffPage: E2e_RotatingQr_Page = await staffContext.newPage();

    await staffPage.goto(`${baseUrl}/checkin`);

    await expect(staffPage.getByText('Scan the live check-in screen at the office entrance to continue.')).toBeVisible();

    await expect(staffPage.locator('#checkin-pin')).toHaveCount(0);

    // 5. Staff scanning fresh ?qr= has query stripped and clocks in cleanly.
    const liveQr: E2e_RotatingQr_QrPayload = await getCurrentRotatingQr(records, baseUrl, clock);

    await staffPage.goto(liveQr['url']);

    await expect(staffPage.locator('#checkin-name')).toBeVisible();

    expect(staffPage.url()).not.toContain('?qr=');

    await staffPage.locator('#checkin-name').fill('Sam Rivera');

    await staffPage.locator('#checkin-pin').fill('4829');

    await staffPage.getByRole('button', { name: 'Continue' }).click();

    await staffPage.getByRole('button', { name: 'I\'ve read this' }).click();

    await staffPage.getByRole('button', { name: 'Clock in' }).click();

    await expect(staffPage.getByRole('heading', { name: 'Clocked in at' })).toBeVisible();

    // 6. Switch back to Static QR -> live display shows static-mode notice.
    await page.locator('#qr-mode-static-btn').click();

    await page.getByRole('button', { name: 'Switch to static QR' }).click();

    await displayPage.reload();

    await expect(displayPage.getByRole('heading', { name: 'Static QR mode is active' })).toBeVisible();

    await staffContext.close();

    await displayContext.close();
  } finally {
    if (server !== undefined) {
      const activeServer: E2e_RotatingQr_ActiveServer = server;

      await new Promise<void>((resolveClose) => {
        activeServer.close(() => {
          resolveClose();

          return;
        });

        return;
      });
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
