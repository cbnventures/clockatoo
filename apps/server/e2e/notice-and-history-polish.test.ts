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
  E2e_NoticeAndHistoryPolish_Address,
  E2e_NoticeAndHistoryPolish_App,
  E2e_NoticeAndHistoryPolish_Bool,
  E2e_NoticeAndHistoryPolish_Box,
  E2e_NoticeAndHistoryPolish_Clock,
  E2e_NoticeAndHistoryPolish_Config,
  E2e_NoticeAndHistoryPolish_Database,
  E2e_NoticeAndHistoryPolish_Directory,
  E2e_NoticeAndHistoryPolish_Locator,
  E2e_NoticeAndHistoryPolish_MaybeServer,
  E2e_NoticeAndHistoryPolish_String,
  E2e_NoticeAndHistoryPolish_User,
  E2e_NoticeAndHistoryPolish_VersionRow,
} from '../src/types/e2e/notice-and-history-polish.test.d.ts';

/**
 * Notice And History Polish - Staff Notice Acknowledgment Row And History Table Polish Render Cleanly On Desktop And Mobile.
 *
 * Verifies the right-aligned View notice button in Employee acknowledgments
 * and the History table pagination alignment, deduplicated actor labels,
 * muted empty reasons, and human-readable logo upload values at 1280px and 375px.
 *
 * @since 1.0.0
 */
test('Staff notice acknowledgment row and History table polish render cleanly on desktop and mobile', async ({ page }) => {
  const directory: E2e_NoticeAndHistoryPolish_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-polish-'));
  const clock: E2e_NoticeAndHistoryPolish_Clock = createFakeClock('2026-12-29T16:00:00.000Z');
  const records: E2e_NoticeAndHistoryPolish_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_NoticeAndHistoryPolish_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_NoticeAndHistoryPolish_MaybeServer = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const admin: E2e_NoticeAndHistoryPolish_User = createUser(records, {
      displayName: 'Alex Mercer',
      role: 'admin',
      username: 'alex',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const passwordHash: E2e_NoticeAndHistoryPolish_String = await hashSecret('correct-horse-battery');

    records.run('UPDATE users SET password_hash = ? WHERE id = ?;', [
      passwordHash,
      admin['id'],
    ]);

    updateSettings(records, {
      company_name: 'Cypress Workshop',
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

    publishStaffNotice(records, evidence, {
      actorId: admin['id'],
      actorLabel: 'Alex Mercer (admin)',
      clock,
    });

    const publishedRow: E2e_NoticeAndHistoryPolish_VersionRow = records.get(
      'SELECT version FROM notice_versions ORDER BY published_at DESC LIMIT 1;',
      [],
    ) as E2e_NoticeAndHistoryPolish_VersionRow;

    records.run(
      'INSERT INTO people (id, first_name, last_name, display_name, checkin_name, geofence_override, geofence_mode, geofence_radius_m) VALUES (10, ?, ?, ?, ?, ?, ?, 150);',
      [
        'Taylor',
        'Cypress',
        'Taylor Cypress',
        'taylor cypress',
        'office',
        'circle',
      ],
    );

    records.run(
      'INSERT INTO notice_acknowledgments (person_id, version, acknowledged_at) VALUES (10, ?, ?);',
      [
        publishedRow['version'],
        '2026-12-29T14:30:00.000Z',
      ],
    );

    const config: E2e_NoticeAndHistoryPolish_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      BIND_ADDRESS: '127.0.0.1',
      CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
      CLOCKATOO_CONFIG_DIRECTORY: directory,
      CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
      PUBLIC_BASE_URL: 'http://127.0.0.1',
    });
    const app: E2e_NoticeAndHistoryPolish_App = createApp({
      clock,
      config,
      evidence,
      records,
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_NoticeAndHistoryPolish_Address = server.address();

    if (address === null || typeof address === 'string') {
      throw new Error('Test server port missing.');
    }

    const baseUrl: E2e_NoticeAndHistoryPolish_String = `http://127.0.0.1:${String(address['port'])}`;

    await page.setViewportSize({
      height: 800,
      width: 1280,
    });

    await page.goto(baseUrl);

    await page.getByLabel('Username').fill('alex');

    await page.getByLabel('Password').fill('correct-horse-battery');

    await page.getByRole('button', { name: 'Sign in' }).click();

    await page.getByRole('button', { name: 'Skip setup for now' }).click();

    await expect(page.locator('.app-sidebar')).toBeVisible();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Staff notice' }).click();

    await page.getByRole('button', { name: 'Acknowledge and continue' }).click();

    const ackRow: E2e_NoticeAndHistoryPolish_Locator = page.locator('.notice-ack-row').first();

    await expect(ackRow).toBeVisible();

    const ackInfo: E2e_NoticeAndHistoryPolish_Locator = ackRow.locator('.notice-ack-row-info');
    const viewNoticeBtn: E2e_NoticeAndHistoryPolish_Locator = ackRow.getByRole('button', { name: 'View notice' });

    await expect(viewNoticeBtn).toBeVisible();

    await expect(ackInfo.getByRole('button', { name: 'View notice' })).toHaveCount(0);

    const infoBox: E2e_NoticeAndHistoryPolish_Box = await ackInfo.boundingBox();
    const btnBox: E2e_NoticeAndHistoryPolish_Box = await viewNoticeBtn.boundingBox();

    if (infoBox === null || btnBox === null) {
      throw new Error('Expected acknowledgment row info and button boxes.');
    }

    expect(btnBox['x']).toBeGreaterThan(infoBox['x'] + infoBox['width']);

    await page.setViewportSize({
      height: 800,
      width: 375,
    });

    const noticeMobileOverflow: E2e_NoticeAndHistoryPolish_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

    expect(noticeMobileOverflow).toBe(false);

    // Check History table polish on desktop (1280px) and mobile (375px).
    await page.setViewportSize({
      height: 800,
      width: 1280,
    });

    await page.route('**/api/v1/history?*', (route) => route.fulfill({
      json: {
        availableActions: ['company_logo_upload'],
        entries: [{
          action: 'company_logo_upload',
          actorLabel: 'admin (admin)',
          fieldName: null,
          id: 1,
          newValue: 'image/png (3a8d0b76d8cf67fc)',
          occurredAt: '2026-12-29T14:33:00.000Z',
          oldValue: null,
          reasonCode: null,
          reasonNote: null,
          summary: 'Uploaded company logo (image/png, 400x120).',
        }],
        page: 1,
        pageSize: 25,
        totalCount: 35,
        totalPages: 2,
      },
    }));

    await page.locator('.app-sidebar').getByRole('button', { name: 'History' }).click();

    const firstRow: E2e_NoticeAndHistoryPolish_Locator = page.locator('.history-table tbody tr').first();

    await expect(firstRow).toBeVisible();

    await expect(firstRow.locator('td').nth(1)).toHaveText('admin');

    await expect(firstRow.locator('td').nth(3)).toContainText('PNG image');

    await expect(firstRow.locator('td').nth(3)).not.toContainText('3a8d0b76d8cf67fc');

    await expect(firstRow.locator('td').nth(4)).toHaveText('—');

    const firstCellBox: E2e_NoticeAndHistoryPolish_Box = await firstRow.locator('td').first().boundingBox();
    const paginationLabelBox: E2e_NoticeAndHistoryPolish_Box = await page.locator('.pagination-bar .list-card-meta').boundingBox();

    if (firstCellBox === null || paginationLabelBox === null) {
      throw new Error('Expected table cell and pagination label boxes.');
    }

    expect(Math.abs(paginationLabelBox['x'] - firstCellBox['x'])).toBeLessThanOrEqual(2);

    await page.setViewportSize({
      height: 800,
      width: 375,
    });

    const historyMobileOverflow: E2e_NoticeAndHistoryPolish_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

    expect(historyMobileOverflow).toBe(false);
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
