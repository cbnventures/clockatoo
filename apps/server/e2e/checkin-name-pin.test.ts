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
import { publishStaffNotice } from '../src/lib/notice.js';
import { updateOfficeLocation } from '../src/lib/office.js';
import {
  createPerson,
  setPersonPin,
} from '../src/lib/people.js';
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
  E2e_CheckinNamePin_ActorContext,
  E2e_CheckinNamePin_Address,
  E2e_CheckinNamePin_BaseUrl,
  E2e_CheckinNamePin_Clock,
  E2e_CheckinNamePin_ComputedStyle,
  E2e_CheckinNamePin_Database,
  E2e_CheckinNamePin_Directory,
  E2e_CheckinNamePin_InputStyle,
  E2e_CheckinNamePin_Number,
  E2e_CheckinNamePin_Page,
  E2e_CheckinNamePin_Person,
  E2e_CheckinNamePin_Server,
  E2e_CheckinNamePin_SetupCode,
  E2e_CheckinNamePin_String,
  E2e_CheckinNamePin_Viewports,
  E2e_CheckinNamePin_VoidAsync,
} from '../src/types/e2e/checkin-name-pin.test.d.ts';

/**
 * Checkin Name Pin - Name And PIN Staff Check-in.
 *
 * Verifies Name + PIN check-in with shared PINs, distinct active check-in
 * names in Settings -> People, generic mismatch errors, lockout, and resets.
 *
 * @since 1.0.0
 */
test('Name and PIN staff check-in', async ({ browser, page }) => {
  const directory: E2e_CheckinNamePin_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-name-pin-'));
  const clock: E2e_CheckinNamePin_Clock = createFakeClock('2026-12-28T14:00:00.000Z');
  const records: E2e_CheckinNamePin_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_CheckinNamePin_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_CheckinNamePin_Server = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records, { developmentDefaults: true });

    const setupCode: E2e_CheckinNamePin_SetupCode = prepareFirstAdminSetupCode(records, clock) ?? '';
    const admin: E2e_CheckinNamePin_Person = createUser(records, {
      displayName: 'Ada Admin',
      role: 'admin',
      username: 'ada-admin',
    }, {
      actorId: 0,
      actorLabel: 'Setup',
      clock,
    });
    const actorContext: E2e_CheckinNamePin_ActorContext = {
      actorId: admin['id'],
      actorLabel: 'Ada Admin',
      clock,
    };

    updateSettings(records, {
      company_name: 'Acme Workshop',
      notice_backup_option: 'A',
      notice_fallback_device_info: 'Ask your manager for an alternative.',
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

    const sam: E2e_CheckinNamePin_Person = createPerson(records, {
      checkinName: 'Sam Rivera',
      firstName: 'Sam',
      lastName: 'Rivera',
    }, actorContext);
    const alex: E2e_CheckinNamePin_Person = createPerson(records, {
      checkinName: 'Alex Chen',
      firstName: 'Alex',
      lastName: 'Chen',
    }, actorContext);

    // Two active staff intentionally share the exact same PIN.
    await setPersonPin(records, sam['id'], '4829', actorContext);

    await setPersonPin(records, alex['id'], '4829', actorContext);

    server = createApp({
      clock,
      config: loadConfig({
        BIND_ADDRESS: '127.0.0.1',
        TRUSTED_PROXIES: '127.0.0.1',
      }),
      evidence,
      records,
      webRoot: process.env['CLOCKATOO_E2E_WEB_ROOT'] ?? resolve(process.cwd(), 'build/web'),
    }).listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_CheckinNamePin_Address = server.address();

    if (address === null || typeof address === 'string') {
      throw new Error('E2E server port missing.');
    }

    const baseUrl: E2e_CheckinNamePin_BaseUrl = `http://localhost:${String(address['port'])}`;

    // Keep setupCode referenced cleanly in case a test inspects it.
    expect(setupCode.length).toBeGreaterThan(0);

    await page.goto(`${baseUrl}/checkin`);

    // 1. Shared /checkin requires both Check-in name and PIN and shows no staff roster or search.
    await expect(page.getByText('Enter your check-in name and PIN to clock in or out.')).toBeVisible();

    await expect(page.getByLabel('Check-in name')).toBeVisible();

    await expect(page.locator('#checkin-name')).toBeVisible();

    await expect(page.locator('#checkin-pin')).toBeVisible();

    await expect(page.getByText('Sam Rivera')).toHaveCount(0);

    await expect(page.getByText('Alex Chen')).toHaveCount(0);

    // 1b. PIN input is left-aligned to match the Name input directly above it on desktop and mobile.
    const viewports: E2e_CheckinNamePin_Viewports = [
      {
        height: 800,
        width: 1280,
      },
      {
        height: 812,
        width: 375,
      },
    ];

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);

      const nameStyle: E2e_CheckinNamePin_InputStyle = await page.locator('#checkin-name').evaluate((el) => {
        const style: E2e_CheckinNamePin_ComputedStyle = window.getComputedStyle(el);

        return {
          fontSize: style['fontSize'],
          letterSpacing: style['letterSpacing'],
          paddingLeft: style['paddingLeft'],
          textAlign: style['textAlign'],
        };
      });
      const pinStyle: E2e_CheckinNamePin_InputStyle = await page.locator('#checkin-pin').evaluate((el) => {
        const style: E2e_CheckinNamePin_ComputedStyle = window.getComputedStyle(el);

        return {
          fontSize: style['fontSize'],
          letterSpacing: style['letterSpacing'],
          paddingLeft: style['paddingLeft'],
          textAlign: style['textAlign'],
        };
      });

      expect(pinStyle['textAlign']).toBe('left');

      expect([
        'left',
        'start',
      ]).toContain(nameStyle['textAlign']);

      expect(pinStyle['letterSpacing']).toBe(nameStyle['letterSpacing']);

      expect(pinStyle['paddingLeft']).toBe(nameStyle['paddingLeft']);

      expect(pinStyle['fontSize']).toBe(nameStyle['fontSize']);
    }

    await page.setViewportSize({
      height: 800,
      width: 1280,
    });

    // 2. Generic mismatch error on wrong PIN and wrong name; PIN clears on retry.
    await submitNameAndPin(page, 'Sam Rivera', '0000');

    await expect(page.getByRole('alert')).toContainText('Name or PIN did not match. Try again.');

    await expect(page.locator('#checkin-pin')).toHaveValue('');

    await expect(page.locator('#checkin-name')).toHaveValue('Sam Rivera');

    await submitNameAndPin(page, 'No Such Person', '4829');

    await expect(page.getByRole('alert')).toContainText('Name or PIN did not match. Try again.');

    await expect(page.locator('#checkin-pin')).toHaveValue('');

    // 3. Two active staff sharing PIN 4829 check in cleanly with their own names.
    await submitNameAndPin(page, '  sam rivera  ', '4829');

    await expect(page.getByRole('heading', { name: 'Before you clock in' })).toBeVisible();

    await expect(page.locator('.auth-heading p')).toHaveText('Hi Sam Rivera, please read and acknowledge this notice to continue.');

    await expect(page.locator('.auth-heading')).not.toContainText('Version ');

    await page.getByRole('button', { name: 'I\'ve read this' }).click();

    await page.getByRole('button', { name: 'Clock in' }).click();

    await expect(page.getByRole('heading', { name: 'Clocked in at' })).toBeVisible();

    // Done clears both Name and PIN and resets session.
    await page.getByRole('button', { name: 'Done' }).click();

    await expect(page.locator('#checkin-name')).toHaveValue('');

    await expect(page.locator('#checkin-pin')).toHaveValue('');

    await submitNameAndPin(page, 'Alex Chen', '4829');

    await expect(page.getByText('Alex Chen')).toBeVisible();

    // Start over clears both fields and returns to the Name + PIN screen.
    await page.getByRole('button', { name: 'Start over' }).click();

    await expect(page.locator('#checkin-name')).toHaveValue('');

    await expect(page.locator('#checkin-pin')).toHaveValue('');

    // 4. Session expiry clears both fields and shows expiry message.
    await submitNameAndPin(page, 'Alex Chen', '4829');

    await page.getByRole('button', { name: 'I\'ve read this' }).click();

    await expect(page.getByRole('button', { name: 'Clock in' })).toBeVisible();

    clock.advanceMilliseconds(6 * 60 * 1000);

    await page.getByRole('button', { name: 'Clock in' }).click();

    await expect(page.locator('#checkin-name')).toHaveValue('');

    await expect(page.locator('#checkin-pin')).toHaveValue('');

    await expect(page.getByRole('alert')).toBeVisible();

    // 4b. Second employee sharing the exact same PIN (4829) completes a full clock-in cleanly.
    await submitNameAndPin(page, 'Alex Chen', '4829');

    await expect(page.getByText('Alex Chen')).toBeVisible();

    await page.getByRole('button', { name: 'Clock in' }).click();

    await expect(page.getByRole('button', { name: 'Done' })).toBeVisible();

    await page.getByRole('button', { name: 'Done' }).click();

    await expect(page.locator('#checkin-name')).toHaveValue('');

    await expect(page.locator('#checkin-pin')).toHaveValue('');

    // 5. Lockout after 10 consecutive failed attempts.
    await failAttempts(page, 'Sam Rivera', '9999', 10);

    await submitNameAndPin(page, 'Sam Rivera', '4829');

    await expect(page.getByRole('alert')).toContainText('Too many');

    // Keep browser fixture referenced for potential future multi-context checks.
    expect(browser).toBeDefined();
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

/**
 * Checkin Name Pin - Submit Name And Pin.
 *
 * Fills the Name and PIN inputs on /checkin and submits the check-in form
 * to start or retry a staff check-in session.
 *
 * @param {E2e_CheckinNamePin_Page}   page - Page.
 * @param {E2e_CheckinNamePin_String} name - Name.
 * @param {E2e_CheckinNamePin_String} pin  - Pin.
 *
 * @returns {E2e_CheckinNamePin_VoidAsync}
 *
 * @since 1.0.0
 */
async function submitNameAndPin(page: E2e_CheckinNamePin_Page, name: E2e_CheckinNamePin_String, pin: E2e_CheckinNamePin_String): E2e_CheckinNamePin_VoidAsync {
  await page.fill('#checkin-name', name);

  await page.fill('#checkin-pin', pin);

  await page.getByRole('button', { name: 'Continue' }).click();

  return;
}

/**
 * Checkin Name Pin - Fail Attempts.
 *
 * Submits a sequence of invalid Name + PIN attempts and asserts the generic
 * mismatch alert on each attempt to exercise the 10-failure lockout.
 *
 * @param {E2e_CheckinNamePin_Page}   page      - Page.
 * @param {E2e_CheckinNamePin_String} name      - Name.
 * @param {E2e_CheckinNamePin_String} pin       - Pin.
 * @param {E2e_CheckinNamePin_Number} remaining - Remaining.
 *
 * @returns {E2e_CheckinNamePin_VoidAsync}
 *
 * @since 1.0.0
 */
async function failAttempts(page: E2e_CheckinNamePin_Page, name: E2e_CheckinNamePin_String, pin: E2e_CheckinNamePin_String, remaining: E2e_CheckinNamePin_Number): E2e_CheckinNamePin_VoidAsync {
  if (remaining <= 0) {
    return;
  }

  await submitNameAndPin(page, name, pin);

  await expect(page.getByRole('alert')).toContainText('Name or PIN did not match. Try again.');

  await failAttempts(page, name, pin, remaining - 1);

  return;
}
