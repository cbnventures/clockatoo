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
  E2e_ButtonNoUnderline_Address,
  E2e_ButtonNoUnderline_App,
  E2e_ButtonNoUnderline_Clock,
  E2e_ButtonNoUnderline_Config,
  E2e_ButtonNoUnderline_Database,
  E2e_ButtonNoUnderline_Directory,
  E2e_ButtonNoUnderline_Locator,
  E2e_ButtonNoUnderline_MaybeServer,
  E2e_ButtonNoUnderline_String,
  E2e_ButtonNoUnderline_User,
} from '../src/types/e2e/button-no-underline.test.d.ts';

/**
 * Button No Underline - Anchor Buttons Have No Text-decoration Underline.
 *
 * Verifies anchor buttons such as Print poster on Settings -> Office render
 * with computed textDecorationLine 'none' in default and hover states.
 *
 * @since 1.0.0
 */
test('Anchor buttons have no text-decoration underline', async ({ page }) => {
  const directory: E2e_ButtonNoUnderline_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-btn-underline-'));
  const clock: E2e_ButtonNoUnderline_Clock = createFakeClock('2026-12-28T17:30:00.000Z');
  const records: E2e_ButtonNoUnderline_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_ButtonNoUnderline_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_ButtonNoUnderline_MaybeServer = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const admin: E2e_ButtonNoUnderline_User = createUser(records, {
      displayName: 'Alex Mercer',
      role: 'admin',
      username: 'alex',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const pwHash: E2e_ButtonNoUnderline_String = await hashSecret('correct-horse-battery');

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

    const config: E2e_ButtonNoUnderline_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
      CLOCKATOO_CONFIG_DIRECTORY: directory,
      CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
      CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
    });
    const app: E2e_ButtonNoUnderline_App = createApp({
      clock,
      config,
      evidence,
      records,
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_ButtonNoUnderline_Address = server.address() as E2e_ButtonNoUnderline_Address;
    const baseUrl: E2e_ButtonNoUnderline_String = `http://127.0.0.1:${String(address['port'])}`;

    await page.goto(baseUrl);

    await page.fill('#sign-in-name', 'alex');

    await page.fill('#sign-in-password', 'correct-horse-battery');

    await page.getByRole('button', {
      exact: true,
      name: 'Sign in',
    }).click();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Settings' }).click();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Office' }).click();

    const printPosterLink: E2e_ButtonNoUnderline_Locator = page.getByRole('link', { name: 'Print poster' });

    await expect(printPosterLink).toBeVisible();

    const defaultDecoration: E2e_ButtonNoUnderline_String = await printPosterLink.evaluate((el) => window.getComputedStyle(el)['textDecorationLine']);

    expect(defaultDecoration).toBe('none');

    await printPosterLink.hover();

    const hoverDecoration: E2e_ButtonNoUnderline_String = await printPosterLink.evaluate((el) => window.getComputedStyle(el)['textDecorationLine']);

    expect(hoverDecoration).toBe('none');

    await printPosterLink.focus();

    const focusDecoration: E2e_ButtonNoUnderline_String = await printPosterLink.evaluate((el) => window.getComputedStyle(el)['textDecorationLine']);

    expect(focusDecoration).toBe('none');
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
