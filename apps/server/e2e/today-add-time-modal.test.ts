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
import { createPerson } from '../src/lib/people.js';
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
  E2e_TodayAddTimeModal_Address,
  E2e_TodayAddTimeModal_App,
  E2e_TodayAddTimeModal_Clock,
  E2e_TodayAddTimeModal_Config,
  E2e_TodayAddTimeModal_Database,
  E2e_TodayAddTimeModal_Directory,
  E2e_TodayAddTimeModal_Locator,
  E2e_TodayAddTimeModal_MaybeServer,
  E2e_TodayAddTimeModal_Person,
  E2e_TodayAddTimeModal_String,
  E2e_TodayAddTimeModal_User,
} from '../src/types/e2e/today-add-time-modal.test.d.ts';

/**
 * Today Add Time Modal - Today Add Time Modal Opens, Closes On Escape/Cancel/backdrop, And Submits Cleanly.
 *
 * Verifies clicking Add time on Today opens a modal dialog, closes on Escape,
 * Cancel, and backdrop click with focus restored, validates inline, and submits.
 *
 * @since 1.0.0
 */
test('Today Add time modal opens, closes on Escape/Cancel/backdrop, and submits cleanly', async ({ page }) => {
  const directory: E2e_TodayAddTimeModal_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-today-modal-'));
  const clock: E2e_TodayAddTimeModal_Clock = createFakeClock('2026-12-28T17:30:00.000Z');
  const records: E2e_TodayAddTimeModal_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_TodayAddTimeModal_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_TodayAddTimeModal_MaybeServer = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const admin: E2e_TodayAddTimeModal_User = createUser(records, {
      displayName: 'Alex Mercer',
      role: 'admin',
      username: 'alex',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const pwHash: E2e_TodayAddTimeModal_String = await hashSecret('correct-horse-battery');

    records.run('UPDATE users SET password_hash = ? WHERE id = ?;', [
      pwHash,
      admin['id'],
    ]);

    const employee: E2e_TodayAddTimeModal_Person = createPerson(records, {
      checkinName: 'Jamie Rivera',
      displayName: 'Jamie Rivera',
      firstName: 'Jamie',
      lastName: 'Rivera',
    }, {
      actorId: admin['id'],
      actorLabel: 'Alex Mercer (admin)',
      clock,
    });

    expect(employee['id']).toBeGreaterThan(0);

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

    const config: E2e_TodayAddTimeModal_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
      CLOCKATOO_CONFIG_DIRECTORY: directory,
      CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
      CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
    });
    const app: E2e_TodayAddTimeModal_App = createApp({
      clock,
      config,
      evidence,
      records,
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_TodayAddTimeModal_Address = server.address() as E2e_TodayAddTimeModal_Address;
    const baseUrl: E2e_TodayAddTimeModal_String = `http://127.0.0.1:${String(address['port'])}`;

    await page.goto(baseUrl);

    await page.fill('#sign-in-name', 'alex');

    await page.fill('#sign-in-password', 'correct-horse-battery');

    await page.getByRole('button', {
      exact: true,
      name: 'Sign in',
    }).click();

    await expect(page.getByRole('heading', { name: 'Jamie Rivera' })).toBeVisible();

    const triggerButton: E2e_TodayAddTimeModal_Locator = page.locator('article.status-card', { hasText: 'Jamie Rivera' }).getByRole('button', { name: 'Add time' });

    // 1. Opens centered modal dialog; Escape closes open CustomSelect first, then modal, restoring focus.
    await triggerButton.click();

    const dialog: E2e_TodayAddTimeModal_Locator = page.getByRole('dialog', { name: 'Add time for Jamie Rivera' });

    await expect(dialog).toBeVisible();

    await expect(dialog).toHaveAttribute('aria-modal', 'true');

    await expect(page.locator('section.highlight-card')).toHaveCount(0);

    await dialog.locator('#today-entry-type').click();

    await expect(dialog.getByRole('listbox', { name: 'Type' })).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(dialog.getByRole('listbox', { name: 'Type' })).toHaveCount(0);

    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(dialog).toHaveCount(0);

    await expect(triggerButton).toBeFocused();

    // 2. Re-opens, clicking inside form keeps it open, and Cancel closes + restores focus.
    await triggerButton.click();

    await expect(dialog).toBeVisible();

    await dialog.locator('#today-entry-note').click();

    await expect(dialog).toBeVisible();

    await dialog.getByRole('button', { name: 'Cancel' }).click();

    await expect(dialog).toHaveCount(0);

    await expect(triggerButton).toBeFocused();

    // 3. Re-opens and closes on top-right Close icon button, restoring focus.
    await triggerButton.click();

    await expect(dialog).toBeVisible();

    await dialog.getByRole('button', { name: 'Close' }).click();

    await expect(dialog).toHaveCount(0);

    await expect(triggerButton).toBeFocused();

    // 4. Re-opens and closes on backdrop click, restoring focus.
    await triggerButton.click();

    await expect(dialog).toBeVisible();

    await page.locator('.dialog-backdrop').click({
      position: {
        x: 8,
        y: 8,
      },
    });

    await expect(dialog).toHaveCount(0);

    await expect(triggerButton).toBeFocused();

    // 5. Re-opens, validates required Reason inline inside dialog, then submits cleanly.
    await triggerButton.click();

    await expect(dialog).toBeVisible();

    await dialog.getByRole('button', { name: 'Add time' }).click();

    await expect(dialog.locator('.form-error')).toContainText('Check the highlighted fields.');

    await expect(dialog.locator('#today-action-reason-err')).toContainText('Choose one.');

    await dialog.locator('#today-add-start').fill('09:00');

    await dialog.locator('#today-add-end').fill('12:00');

    await dialog.locator('#today-action-reason').click();

    await dialog.getByRole('option', { name: 'Forgot to clock in' }).click();

    await dialog.locator('#today-action-note').fill('Phone left at home');

    await dialog.locator('#today-entry-note').fill('Morning shop shift');

    await dialog.getByRole('button', { name: 'Add time' }).click();

    await expect(dialog).toHaveCount(0);

    await expect(page.getByText('Added time for Jamie Rivera.')).toBeVisible();

    await expect(page.locator('article.status-card', { hasText: 'Jamie Rivera' })).toContainText('3.00 h');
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
