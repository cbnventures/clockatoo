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
  E2e_TableLastChildBorder_Address,
  E2e_TableLastChildBorder_App,
  E2e_TableLastChildBorder_Clock,
  E2e_TableLastChildBorder_ComputedStyle,
  E2e_TableLastChildBorder_Config,
  E2e_TableLastChildBorder_Database,
  E2e_TableLastChildBorder_Directory,
  E2e_TableLastChildBorder_MaybeServer,
  E2e_TableLastChildBorder_Person,
  E2e_TableLastChildBorder_String,
  E2e_TableLastChildBorder_StyleCheck,
  E2e_TableLastChildBorder_User,
} from '../src/types/e2e/table-last-child-border.test.d.ts';

/**
 * Table Last Child Border - Last Child Table Rows Have No Border Bottom On Timesheets And History.
 *
 * Verifies that the last row cells in .data-table (Timesheets) and
 * .history-table (Settings -> History) compute borderBottomWidth 0px and
 * borderBottomStyle none.
 *
 * @since 1.0.0
 */
test('Last child table rows have no border bottom on Timesheets and History', async ({ page }) => {
  const directory: E2e_TableLastChildBorder_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-last-border-'));
  const clock: E2e_TableLastChildBorder_Clock = createFakeClock('2026-12-28T17:30:00.000Z');
  const records: E2e_TableLastChildBorder_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_TableLastChildBorder_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_TableLastChildBorder_MaybeServer = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const admin: E2e_TableLastChildBorder_User = createUser(records, {
      displayName: 'Alex Mercer',
      role: 'admin',
      username: 'alex',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const pwHash: E2e_TableLastChildBorder_String = await hashSecret('correct-horse-battery');

    records.run('UPDATE users SET password_hash = ? WHERE id = ?;', [
      pwHash,
      admin['id'],
    ]);

    const personA: E2e_TableLastChildBorder_Person = createPerson(records, {
      checkinName: 'Jamie Rivera',
      displayName: 'Jamie Rivera',
      firstName: 'Jamie',
      lastName: 'Rivera',
    }, {
      actorId: admin['id'],
      actorLabel: 'Alex Mercer (admin)',
      clock,
    });
    const personB: E2e_TableLastChildBorder_Person = createPerson(records, {
      checkinName: 'Morgan Lee',
      displayName: 'Morgan Lee',
      firstName: 'Morgan',
      lastName: 'Lee',
    }, {
      actorId: admin['id'],
      actorLabel: 'Alex Mercer (admin)',
      clock,
    });

    expect(personA['id']).toBeGreaterThan(0);

    expect(personB['id']).toBeGreaterThan(0);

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

    const config: E2e_TableLastChildBorder_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
      CLOCKATOO_CONFIG_DIRECTORY: directory,
      CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
      CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
    });
    const app: E2e_TableLastChildBorder_App = createApp({
      clock,
      config,
      evidence,
      records,
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_TableLastChildBorder_Address = server.address() as E2e_TableLastChildBorder_Address;
    const baseUrl: E2e_TableLastChildBorder_String = `http://127.0.0.1:${String(address['port'])}`;

    await page.goto(baseUrl);

    await page.fill('#sign-in-name', 'alex');

    await page.fill('#sign-in-password', 'correct-horse-battery');

    await page.getByRole('button', {
      exact: true,
      name: 'Sign in',
    }).click();

    // 1. Timesheets Period table last row has no border-bottom.
    await page.locator('.app-sidebar').getByRole('button', { name: 'Timesheets' }).click();

    await expect(page.locator('.data-table.timesheets-table tbody tr').first()).toBeVisible();

    const timesheetsLastCell: E2e_TableLastChildBorder_StyleCheck = await page.locator('.data-table.timesheets-table tbody tr:last-child td').first().evaluate((el) => {
      const style: E2e_TableLastChildBorder_ComputedStyle = window.getComputedStyle(el);

      return {
        borderBottomStyle: style['borderBottomStyle'],
        borderBottomWidth: style['borderBottomWidth'],
      };
    });

    expect(timesheetsLastCell).toEqual({
      borderBottomStyle: 'none',
      borderBottomWidth: '0px',
    });

    // 2. Non-last row still has a 1px divider border-bottom.
    const timesheetsFirstCell: E2e_TableLastChildBorder_StyleCheck = await page.locator('.data-table.timesheets-table tbody tr:first-child td').first().evaluate((el) => {
      const style: E2e_TableLastChildBorder_ComputedStyle = window.getComputedStyle(el);

      return {
        borderBottomStyle: style['borderBottomStyle'],
        borderBottomWidth: style['borderBottomWidth'],
      };
    });

    expect(timesheetsFirstCell['borderBottomWidth']).toBe('1px');

    // 3. History table last row also has no border-bottom.
    await page.locator('.app-sidebar').getByRole('button', { name: 'Settings' }).click();

    await page.locator('.app-sidebar').getByRole('button', { name: 'History' }).click();

    await expect(page.locator('.data-table.history-table tbody tr').first()).toBeVisible();

    const historyLastCell: E2e_TableLastChildBorder_StyleCheck = await page.locator('.data-table.history-table tbody tr:last-child td').first().evaluate((el) => {
      const style: E2e_TableLastChildBorder_ComputedStyle = window.getComputedStyle(el);

      return {
        borderBottomStyle: style['borderBottomStyle'],
        borderBottomWidth: style['borderBottomWidth'],
      };
    });

    expect(historyLastCell).toEqual({
      borderBottomStyle: 'none',
      borderBottomWidth: '0px',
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
