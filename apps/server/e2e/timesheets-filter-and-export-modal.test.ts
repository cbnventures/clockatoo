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
import { createFakeClock } from '../src/lib/clock.js';
import { Runner as Database } from '../src/lib/database.js';
import { publishStaffNotice } from '../src/lib/notice.js';
import { updateOfficeLocation } from '../src/lib/office.js';
import { hashSecret } from '../src/lib/password.js';
import { createPerson } from '../src/lib/people.js';
import {
  approvePersonPeriod,
  listPayPeriods,
} from '../src/lib/periods.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../src/lib/schema.js';
import {
  initializeSettings,
  updateSettings,
} from '../src/lib/settings.js';
import { addManagerTimeEntry } from '../src/lib/time-entries.js';
import { createUser } from '../src/lib/users.js';

import type {
  E2e_TimesheetsFilterAndExportModal_Address,
  E2e_TimesheetsFilterAndExportModal_App,
  E2e_TimesheetsFilterAndExportModal_Bool,
  E2e_TimesheetsFilterAndExportModal_Clock,
  E2e_TimesheetsFilterAndExportModal_Config,
  E2e_TimesheetsFilterAndExportModal_Database,
  E2e_TimesheetsFilterAndExportModal_Directory,
  E2e_TimesheetsFilterAndExportModal_Download,
  E2e_TimesheetsFilterAndExportModal_DownloadPromise,
  E2e_TimesheetsFilterAndExportModal_Locator,
  E2e_TimesheetsFilterAndExportModal_MaybeServer,
  E2e_TimesheetsFilterAndExportModal_Period,
  E2e_TimesheetsFilterAndExportModal_Periods,
  E2e_TimesheetsFilterAndExportModal_Person,
  E2e_TimesheetsFilterAndExportModal_String,
  E2e_TimesheetsFilterAndExportModal_User,
} from '../src/types/e2e/timesheets-filter-and-export-modal.test.d.ts';

/**
 * Timesheets Filter And Export Modal - Timesheets Separates All / Needs Approval Filter From Actions And Opens Export In A Modal.
 *
 * Verifies the Timesheets filter pill group is separated from action buttons,
 * opens Export payroll files in a modal with Escape/Cancel/backdrop handling,
 * and avoids horizontal overflow across desktop and mobile viewports.
 *
 * @since 1.0.0
 */
test('Timesheets separates All / Needs approval filter from actions and opens Export in a modal', async ({ page }) => {
  const directory: E2e_TimesheetsFilterAndExportModal_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-timesheets-modal-'));
  const clock: E2e_TimesheetsFilterAndExportModal_Clock = createFakeClock('2026-12-28T17:30:00.000Z');
  const records: E2e_TimesheetsFilterAndExportModal_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_TimesheetsFilterAndExportModal_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_TimesheetsFilterAndExportModal_MaybeServer = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const admin: E2e_TimesheetsFilterAndExportModal_User = createUser(records, {
      displayName: 'Alex Mercer',
      role: 'admin',
      username: 'alex',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const pwHash: E2e_TimesheetsFilterAndExportModal_String = await hashSecret('correct-horse-battery');

    records.run('UPDATE users SET password_hash = ? WHERE id = ?;', [
      pwHash,
      admin['id'],
    ]);

    updateSettings(records, {
      company_name: 'Juniper Workshop',
      employee_confirmation_required: false,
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

    const approvedPerson: E2e_TimesheetsFilterAndExportModal_Person = createPerson(records, {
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
    const pendingPerson: E2e_TimesheetsFilterAndExportModal_Person = createPerson(records, {
      checkinName: 'Morgan Patel',
      displayName: 'Morgan Patel',
      firstName: 'Morgan',
      lastName: 'Patel',
      payrollId: 'EMP-102',
    }, {
      actorId: admin['id'],
      actorLabel: 'Alex Mercer (admin)',
      clock,
    });

    addManagerTimeEntry(records, {
      endTime: '17:00',
      personId: approvedPerson['id'],
      reasonCode: 'forgot_clock_in',
      startTime: '09:00',
      type: 'worked',
      workDate: '2026-12-28',
    }, {
      actorId: admin['id'],
      actorLabel: 'Alex Mercer (admin)',
      actorRole: 'admin',
      clock,
    });

    addManagerTimeEntry(records, {
      endTime: '15:00',
      personId: pendingPerson['id'],
      reasonCode: 'forgot_clock_in',
      startTime: '09:00',
      type: 'worked',
      workDate: '2026-12-28',
    }, {
      actorId: admin['id'],
      actorLabel: 'Alex Mercer (admin)',
      actorRole: 'admin',
      clock,
    });

    const periods: E2e_TimesheetsFilterAndExportModal_Periods = listPayPeriods(records, clock);
    const currentPeriod: E2e_TimesheetsFilterAndExportModal_Period = periods[0];

    expect(currentPeriod).toBeDefined();

    if (currentPeriod !== undefined) {
      approvePersonPeriod(records, currentPeriod['id'], approvedPerson['id'], {
        actorId: admin['id'],
        actorLabel: 'Alex Mercer (admin)',
        actorRole: 'admin',
        clock,
      });
    }

    const config: E2e_TimesheetsFilterAndExportModal_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
      CLOCKATOO_CONFIG_DIRECTORY: directory,
      CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
      CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
    });
    const app: E2e_TimesheetsFilterAndExportModal_App = createApp({
      clock,
      config,
      evidence,
      records,
      webRoot: resolve(process.cwd(), 'build/web'),
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_TimesheetsFilterAndExportModal_Address = server.address() as E2e_TimesheetsFilterAndExportModal_Address;
    const baseUrl: E2e_TimesheetsFilterAndExportModal_String = `http://127.0.0.1:${String(address['port'])}`;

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

    await page.locator('.app-sidebar').getByRole('button', { name: 'Timesheets' }).click();

    await expect(page.getByRole('heading', { name: 'Timesheets' })).toBeVisible();

    // 1. Action-button row has no Needs approval filter pill; filter group is separate and functional.
    const actionsRow: E2e_TimesheetsFilterAndExportModal_Locator = page.locator('.timesheets-toolbar-actions');

    await expect(actionsRow.locator('.filter-pill')).toHaveCount(0);

    await expect(actionsRow.getByRole('button', { name: 'Needs approval' })).toHaveCount(0);

    const filterGroup: E2e_TimesheetsFilterAndExportModal_Locator = page.getByRole('group', { name: 'Filter timesheets' });
    const allPill: E2e_TimesheetsFilterAndExportModal_Locator = filterGroup.getByRole('button', {
      exact: true,
      name: 'All',
    });
    const needsApprovalPill: E2e_TimesheetsFilterAndExportModal_Locator = filterGroup.getByRole('button', {
      exact: true,
      name: 'Needs approval',
    });

    await expect(allPill).toHaveAttribute('aria-pressed', 'true');

    await expect(needsApprovalPill).toHaveAttribute('aria-pressed', 'false');

    await expect(page.locator('.timesheets-table tbody tr')).toHaveCount(2);

    await needsApprovalPill.click();

    await expect(needsApprovalPill).toHaveAttribute('aria-pressed', 'true');

    await expect(allPill).toHaveAttribute('aria-pressed', 'false');

    await expect(page.locator('.timesheets-table tbody tr')).toHaveCount(1);

    await expect(page.locator('.timesheets-table tbody tr').first()).toContainText('Morgan Patel');

    await allPill.click();

    await expect(allPill).toHaveAttribute('aria-pressed', 'true');

    await expect(page.locator('.timesheets-table tbody tr')).toHaveCount(2);

    // 2. Export opens centered modal dialog (not inline section.highlight-card); Escape closes open CustomSelect then modal, restoring focus.
    const exportButton: E2e_TimesheetsFilterAndExportModal_Locator = actionsRow.getByRole('button', {
      exact: true,
      name: 'Export',
    });

    await exportButton.click();

    const dialog: E2e_TimesheetsFilterAndExportModal_Locator = page.getByRole('dialog', { name: 'Export payroll files' });

    await expect(dialog).toBeVisible();

    await expect(dialog).toHaveAttribute('aria-modal', 'true');

    await expect(page.locator('section.highlight-card')).toHaveCount(0);

    await dialog.locator('#export-final-pay-person').click();

    await expect(dialog.getByRole('listbox', { name: 'Approved person' })).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(dialog.getByRole('listbox', { name: 'Approved person' })).toHaveCount(0);

    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(dialog).toHaveCount(0);

    await expect(exportButton).toBeFocused();

    // 3. Re-opens, clicking inside dialog keeps it open, Cancel closes + restores focus.
    await exportButton.click();

    await expect(dialog).toBeVisible();

    await dialog.getByRole('heading', { name: 'Export payroll files' }).click();

    await expect(dialog).toBeVisible();

    await dialog.getByRole('button', { name: 'Cancel' }).click();

    await expect(dialog).toHaveCount(0);

    await expect(exportButton).toBeFocused();

    // 4. Re-opens, top-right Close icon button closes + restores focus.
    await exportButton.click();

    await expect(dialog).toBeVisible();

    await dialog.getByRole('button', { name: 'Close' }).click();

    await expect(dialog).toHaveCount(0);

    await expect(exportButton).toBeFocused();

    // 5. Re-opens, backdrop click closes + restores focus.
    await exportButton.click();

    await expect(dialog).toBeVisible();

    await page.locator('.dialog-backdrop').click({
      position: {
        x: 8,
        y: 8,
      },
    });

    await expect(dialog).toHaveCount(0);

    await expect(exportButton).toBeFocused();

    // 6. Re-opens and downloads a Final-pay Period totals CSV cleanly.
    await exportButton.click();

    await expect(dialog).toBeVisible();

    const downloadPromise: E2e_TimesheetsFilterAndExportModal_DownloadPromise = page.waitForEvent('download');

    await dialog.getByRole('button', { name: 'Period totals CSV' }).click();

    const download: E2e_TimesheetsFilterAndExportModal_Download = await downloadPromise;

    expect(download.suggestedFilename()).toContain('final_pay');

    await expect(dialog.getByText('Downloaded ')).toBeVisible();

    // 7. Zero horizontal overflow at desktop (1280px), mobile (375px), and narrow phone (320px), modal open and closed.
    const desktopOpenOverflow: E2e_TimesheetsFilterAndExportModal_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

    expect(desktopOpenOverflow).toBe(false);

    await page.setViewportSize({
      height: 812,
      width: 375,
    });

    const mobile375OpenOverflow: E2e_TimesheetsFilterAndExportModal_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

    expect(mobile375OpenOverflow).toBe(false);

    await page.setViewportSize({
      height: 640,
      width: 320,
    });

    const mobile320OpenOverflow: E2e_TimesheetsFilterAndExportModal_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

    expect(mobile320OpenOverflow).toBe(false);

    await dialog.getByRole('button', { name: 'Cancel' }).click();

    await expect(dialog).toHaveCount(0);

    const mobile320ClosedOverflow: E2e_TimesheetsFilterAndExportModal_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

    expect(mobile320ClosedOverflow).toBe(false);

    await page.setViewportSize({
      height: 812,
      width: 375,
    });

    const mobile375ClosedOverflow: E2e_TimesheetsFilterAndExportModal_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

    expect(mobile375ClosedOverflow).toBe(false);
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
