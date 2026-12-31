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
  getAllSettings,
  initializeSettings,
  updateSettings,
} from '../src/lib/settings.js';
import { getOrCreatePayPeriodForDate } from '../src/lib/time-utils.js';
import { createUser } from '../src/lib/users.js';

import type {
  E2e_ActionModalsAndTimesheetUi_Address,
  E2e_ActionModalsAndTimesheetUi_App,
  E2e_ActionModalsAndTimesheetUi_Clock,
  E2e_ActionModalsAndTimesheetUi_Config,
  E2e_ActionModalsAndTimesheetUi_Database,
  E2e_ActionModalsAndTimesheetUi_Directory,
  E2e_ActionModalsAndTimesheetUi_Locator,
  E2e_ActionModalsAndTimesheetUi_MaybeServer,
  E2e_ActionModalsAndTimesheetUi_Period,
  E2e_ActionModalsAndTimesheetUi_Person,
  E2e_ActionModalsAndTimesheetUi_String,
  E2e_ActionModalsAndTimesheetUi_User,
} from '../src/types/e2e/action-modals-and-timesheet-ui.test.d.ts';

/**
 * Action Modals And Timesheet UI - Action Modals, Data-table Vertical-align Middle, And Person-timesheet Cleanup Work Cleanly.
 *
 * Verifies Timesheets td vertical-align, Person quick-switcher removal, and
 * centered role="dialog" modals across Person timesheet and Rules.
 *
 * @since 1.0.0
 */
test('Action modals, data-table vertical-align middle, and person-timesheet cleanup work cleanly', async ({ page }) => {
  const directory: E2e_ActionModalsAndTimesheetUi_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-action-modals-'));
  const clock: E2e_ActionModalsAndTimesheetUi_Clock = createFakeClock('2026-12-28T17:30:00.000Z');
  const records: E2e_ActionModalsAndTimesheetUi_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_ActionModalsAndTimesheetUi_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_ActionModalsAndTimesheetUi_MaybeServer = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const admin: E2e_ActionModalsAndTimesheetUi_User = createUser(records, {
      displayName: 'Alex Mercer',
      role: 'admin',
      username: 'alex',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const pwHash: E2e_ActionModalsAndTimesheetUi_String = await hashSecret('correct-horse-battery');

    records.run('UPDATE users SET password_hash = ? WHERE id = ?;', [
      pwHash,
      admin['id'],
    ]);

    const employee: E2e_ActionModalsAndTimesheetUi_Person = createPerson(records, {
      checkinName: 'Jamie Rivera',
      displayName: 'Jamie Rivera',
      firstName: 'Jamie',
      lastName: 'Rivera',
      payrollId: 'EMP-101',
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

    // Seed an open shift and an open review flag so both Person timesheet and Review modals are exercised.
    const periodId: E2e_ActionModalsAndTimesheetUi_Period = getOrCreatePayPeriodForDate(records, '2026-12-28', getAllSettings(records));

    records.run(
      [
        'INSERT INTO time_entries (person_id, pay_period_id, type, work_date, start_at, origin, status)',
        'VALUES (?, ?, \'worked\', \'2026-12-28\', \'2026-12-28T14:00:00.000Z\', \'punch\', \'active\');',
      ].join(' '),
      [
        employee['id'],
        periodId,
      ],
    );

    records.run(
      [
        'INSERT INTO review_items (kind, person_id, raised_at, state)',
        'VALUES (\'outside_area\', ?, \'2026-12-28T14:05:00.000Z\', \'open\');',
      ].join(' '),
      [employee['id']],
    );

    const config: E2e_ActionModalsAndTimesheetUi_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
      CLOCKATOO_CONFIG_DIRECTORY: directory,
      CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
      CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
    });
    const app: E2e_ActionModalsAndTimesheetUi_App = createApp({
      clock,
      config,
      evidence,
      records,
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_ActionModalsAndTimesheetUi_Address = server.address() as E2e_ActionModalsAndTimesheetUi_Address;
    const baseUrl: E2e_ActionModalsAndTimesheetUi_String = `http://127.0.0.1:${String(address['port'])}`;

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

    await expect(page.getByRole('heading', { name: 'Jamie Rivera' })).toBeVisible();

    // 1. Timesheets data-table td vertical-align: middle check.
    await page.locator('.app-sidebar').getByRole('button', { name: 'Timesheets' }).click();

    await expect(page.locator('.timesheets-table tbody tr', { hasText: 'Jamie Rivera' })).toBeVisible();

    const tdVerticalAlign: E2e_ActionModalsAndTimesheetUi_String = await page.locator('.timesheets-table tbody td').first().evaluate(
      (element) => window.getComputedStyle(element).verticalAlign,
    );

    expect(tdVerticalAlign).toBe('middle');

    // 2. Open Person timesheet: verify Person quick-switcher is removed while Pay period and Back link remain.
    await page.locator('.timesheets-table tbody tr', { hasText: 'Jamie Rivera' }).getByRole('button', { name: 'Open' }).click();

    await expect(page.getByRole('button', {
      exact: false,
      name: 'Back to Timesheets',
    })).toBeVisible();

    await expect(page.locator('#ts-period-select')).toBeVisible();

    await expect(page.locator('#ts-person-select')).toHaveCount(0);

    // 3. Clock out open shift modal on Person timesheet.
    const clockOutBtn: E2e_ActionModalsAndTimesheetUi_Locator = page.getByRole('button', { name: 'Clock out' });

    await clockOutBtn.click();

    const clockOutDialog: E2e_ActionModalsAndTimesheetUi_Locator = page.getByRole('dialog', { name: 'Clock out open shift' });

    await expect(clockOutDialog).toBeVisible();

    await expect(clockOutDialog).toHaveAttribute('aria-modal', 'true');

    await expect(page.locator('section.highlight-card')).toHaveCount(0);

    await page.keyboard.press('Escape');

    await expect(clockOutDialog).toHaveCount(0);

    await expect(clockOutBtn).toBeFocused();

    await clockOutBtn.click();

    await expect(clockOutDialog).toBeVisible();

    await clockOutDialog.locator('#ts-co-time').fill('11:30');

    await clockOutDialog.getByRole('button', { name: 'Save clock-out' }).click();

    await expect(clockOutDialog).toHaveCount(0);

    await expect(page.getByText('Saved clock-out.')).toBeVisible();

    // 4. Add time modal: inline validation + Escape/Cancel/backdrop + submit + mobile 375px check.
    const addTimeBtn: E2e_ActionModalsAndTimesheetUi_Locator = page.getByRole('button', { name: 'Add time' });

    await addTimeBtn.click();

    const addDialog: E2e_ActionModalsAndTimesheetUi_Locator = page.getByRole('dialog', { name: 'Add time' });

    await expect(addDialog).toBeVisible();

    await expect(addDialog).toHaveAttribute('aria-modal', 'true');

    await addDialog.getByRole('button', { name: 'Add time' }).click();

    await expect(addDialog.locator('.form-error')).toContainText('Check the highlighted fields.');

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
        `Add time modal at ${String(width)}px should have zero horizontal overflow`,
      ).toBeLessThanOrEqual(0);
    }

    await page.locator('.dialog-backdrop').click({
      position: {
        x: 8,
        y: 8,
      },
    });

    await expect(addDialog).toHaveCount(0);

    await expect(addTimeBtn).toBeFocused();

    await addTimeBtn.click();

    await addDialog.locator('#ts-entry-date').fill('2026-12-27');

    await addDialog.locator('#ts-start-time').fill('09:00');

    await addDialog.locator('#ts-end-time').fill('12:00');

    await addDialog.locator('#ts-reason-code').click();

    await addDialog.getByRole('option', { name: 'Forgot to clock in' }).click();

    await addDialog.getByRole('button', { name: 'Add time' }).click();

    await expect(addDialog).toHaveCount(0);

    await expect(page.getByText('Added time entry.')).toBeVisible();

    // 5. Edit time entry modal + Void time entry modal on Person timesheet.
    const editBtn: E2e_ActionModalsAndTimesheetUi_Locator = page.getByRole('button', { name: 'Edit' }).first();

    await editBtn.click();

    const editDialog: E2e_ActionModalsAndTimesheetUi_Locator = page.getByRole('dialog', { name: 'Edit time entry' });

    await expect(editDialog).toBeVisible();

    await expect(editDialog).toHaveAttribute('aria-modal', 'true');

    await editDialog.getByRole('button', { name: 'Cancel' }).click();

    await expect(editDialog).toHaveCount(0);

    await expect(editBtn).toBeFocused();

    const voidBtn: E2e_ActionModalsAndTimesheetUi_Locator = page.getByRole('button', { name: 'Void' }).first();

    await voidBtn.click();

    const voidDialog: E2e_ActionModalsAndTimesheetUi_Locator = page.getByRole('dialog', { name: 'Void time entry' });

    await expect(voidDialog).toBeVisible();

    await expect(voidDialog).toHaveAttribute('aria-modal', 'true');

    await voidDialog.getByRole('button', { name: 'Void entry' }).click();

    await expect(voidDialog.locator('.form-error')).toContainText('Check the highlighted fields.');

    await voidDialog.getByRole('button', { name: 'Cancel' }).click();

    await expect(voidDialog).toHaveCount(0);

    await expect(voidBtn).toBeFocused();

    // 6. Review -> Accept flag modal.
    await page.locator('.app-sidebar').getByRole('button', {
      exact: false,
      name: 'Review',
    }).click();

    const acceptBtn: E2e_ActionModalsAndTimesheetUi_Locator = page.getByRole('button', {
      exact: true,
      name: 'Accept',
    }).first();

    await acceptBtn.click();

    const acceptDialog: E2e_ActionModalsAndTimesheetUi_Locator = page.getByRole('dialog', { name: 'Accept flag for Jamie Rivera' });

    await expect(acceptDialog).toBeVisible();

    await expect(acceptDialog).toHaveAttribute('aria-modal', 'true');

    await expect(page.locator('section.highlight-card')).toHaveCount(0);

    await acceptDialog.getByRole('button', { name: 'Cancel' }).click();

    await expect(acceptDialog).toHaveCount(0);

    await expect(acceptBtn).toBeFocused();

    await acceptBtn.click();

    await acceptDialog.getByRole('button', { name: 'Accept flag' }).click();

    await expect(acceptDialog).toHaveCount(0);

    await expect(page.getByText('Accepted flag for Jamie Rivera.')).toBeVisible();

    // 7. Settings -> Rules -> Change workweek start modal.
    await page.locator('.app-sidebar').getByRole('button', { name: 'Settings' }).click();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Rules' }).click();

    const wwTrigger: E2e_ActionModalsAndTimesheetUi_Locator = page.getByRole('button', { name: 'Change workweek start' });

    await wwTrigger.click();

    const wwDialog: E2e_ActionModalsAndTimesheetUi_Locator = page.getByRole('dialog', { name: 'Change workweek start' });

    await expect(wwDialog).toBeVisible();

    await expect(wwDialog).toHaveAttribute('aria-modal', 'true');

    await wwDialog.getByRole('button', { name: 'Schedule workweek change' }).click();

    await expect(wwDialog.locator('.form-error')).toContainText('Check the highlighted fields.');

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
        `Change workweek start modal at ${String(width)}px should have zero horizontal overflow`,
      ).toBeLessThanOrEqual(0);
    }

    await page.keyboard.press('Escape');

    await expect(wwDialog).toHaveCount(0);

    await expect(wwTrigger).toBeFocused();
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
