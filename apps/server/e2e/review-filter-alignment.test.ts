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
  E2e_ReviewFilterAlignment_Address,
  E2e_ReviewFilterAlignment_App,
  E2e_ReviewFilterAlignment_Box,
  E2e_ReviewFilterAlignment_BoxPromise,
  E2e_ReviewFilterAlignment_Clock,
  E2e_ReviewFilterAlignment_Config,
  E2e_ReviewFilterAlignment_Database,
  E2e_ReviewFilterAlignment_Directory,
  E2e_ReviewFilterAlignment_Locator,
  E2e_ReviewFilterAlignment_MaybeServer,
  E2e_ReviewFilterAlignment_Overflow,
  E2e_ReviewFilterAlignment_Person,
  E2e_ReviewFilterAlignment_Rect,
  E2e_ReviewFilterAlignment_String,
  E2e_ReviewFilterAlignment_User,
  E2e_ReviewFilterAlignment_Viewports,
} from '../src/types/e2e/review-filter-alignment.test.d.ts';

/**
 * Review Filter Alignment - Read Box.
 *
 * Waits for a locator to become visible and measures its viewport bounding box
 * so layout tests can assert control alignment and spacing.
 *
 * @param {E2e_ReviewFilterAlignment_Locator} locator - Locator.
 *
 * @returns {E2e_ReviewFilterAlignment_BoxPromise}
 *
 * @since 1.0.0
 */
async function readBox(locator: E2e_ReviewFilterAlignment_Locator): E2e_ReviewFilterAlignment_BoxPromise {
  await expect(locator).toBeVisible();

  return locator.evaluate((el) => {
    const rect: E2e_ReviewFilterAlignment_Rect = el.getBoundingClientRect();

    return {
      bottom: rect['bottom'],
      height: rect['height'],
      left: rect['left'],
      right: rect['right'],
      top: rect['top'],
      width: rect['width'],
    };
  });
}

/**
 * Review Filter Alignment - Review And History Filter Bars Align Cleanly On Desktop And Mobile.
 *
 * Verifies Review uses a balanced 2x2 filter grid with Apply dates and Reset on
 * their own row below, checks History filter alignment, and asserts zero
 * horizontal overflow across desktop and mobile viewports.
 *
 * @since 1.0.0
 */
test('Review and History filter bars align cleanly on desktop and mobile', async ({ page }) => {
  const directory: E2e_ReviewFilterAlignment_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-review-filter-'));
  const clock: E2e_ReviewFilterAlignment_Clock = createFakeClock('2026-12-29T15:30:00.000Z');
  const records: E2e_ReviewFilterAlignment_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_ReviewFilterAlignment_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_ReviewFilterAlignment_MaybeServer = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const admin: E2e_ReviewFilterAlignment_User = createUser(records, {
      displayName: 'Alex Mercer',
      role: 'admin',
      username: 'alex',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const pwHash: E2e_ReviewFilterAlignment_String = await hashSecret('correct-horse-battery');

    records.run('UPDATE users SET password_hash = ? WHERE id = ?;', [
      pwHash,
      admin['id'],
    ]);

    const person: E2e_ReviewFilterAlignment_Person = createPerson(records, {
      checkinName: 'Jamie Rivera',
      displayName: 'Jamie Rivera',
      firstName: 'Jamie',
      lastName: 'Rivera',
    }, {
      actorId: admin['id'],
      actorLabel: 'Alex Mercer (admin)',
      clock,
    });

    expect(person['id']).toBeGreaterThan(0);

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

    const config: E2e_ReviewFilterAlignment_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
      CLOCKATOO_CONFIG_DIRECTORY: directory,
      CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
      CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
    });
    const app: E2e_ReviewFilterAlignment_App = createApp({
      clock,
      config,
      evidence,
      records,
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_ReviewFilterAlignment_Address = server.address() as E2e_ReviewFilterAlignment_Address;
    const baseUrl: E2e_ReviewFilterAlignment_String = `http://127.0.0.1:${String(address['port'])}`;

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

    // 1. Desktop Review filter bar: balanced 2x2 grid + action row below.
    await page.locator('.app-sidebar').getByRole('button', { name: 'Review' }).click();

    const reviewForm: E2e_ReviewFilterAlignment_Locator = page.locator('form.filter-form');
    const reviewStatus: E2e_ReviewFilterAlignment_Box = await readBox(reviewForm.locator('#review-filter-state'));
    const reviewPerson: E2e_ReviewFilterAlignment_Box = await readBox(reviewForm.locator('#review-filter-person'));
    const reviewStart: E2e_ReviewFilterAlignment_Box = await readBox(reviewForm.locator('#review-filter-start'));
    const reviewEnd: E2e_ReviewFilterAlignment_Box = await readBox(reviewForm.locator('#review-filter-end'));
    const reviewApply: E2e_ReviewFilterAlignment_Box = await readBox(reviewForm.getByRole('button', {
      exact: true,
      name: 'Apply dates',
    }));
    const reviewReset: E2e_ReviewFilterAlignment_Box = await readBox(reviewForm.getByRole('button', {
      exact: true,
      name: 'Reset',
    }));

    expect(Math.abs(reviewStatus['top'] - reviewPerson['top'])).toBeLessThanOrEqual(2);

    expect(Math.abs(reviewStatus['height'] - reviewPerson['height'])).toBeLessThanOrEqual(2);

    expect(reviewPerson['left']).toBeGreaterThan(reviewStatus['right']);

    expect(Math.abs(reviewStart['top'] - reviewEnd['top'])).toBeLessThanOrEqual(2);

    expect(Math.abs(reviewStart['height'] - reviewEnd['height'])).toBeLessThanOrEqual(2);

    expect(reviewEnd['left']).toBeGreaterThan(reviewStart['right']);

    expect(reviewStart['top']).toBeGreaterThan(reviewStatus['bottom']);

    expect(Math.abs(reviewStatus['left'] - reviewStart['left'])).toBeLessThanOrEqual(2);

    expect(Math.abs(reviewPerson['left'] - reviewEnd['left'])).toBeLessThanOrEqual(2);

    expect(Math.abs(reviewStatus['width'] - reviewStart['width'])).toBeLessThanOrEqual(2);

    expect(Math.abs(reviewPerson['width'] - reviewEnd['width'])).toBeLessThanOrEqual(2);

    expect(reviewApply['top']).toBeGreaterThanOrEqual(reviewEnd['bottom'] + 8);

    expect(Math.abs(reviewApply['top'] - reviewReset['top'])).toBeLessThanOrEqual(2);

    expect(Math.abs(reviewApply['height'] - reviewReset['height'])).toBeLessThanOrEqual(2);

    expect(reviewReset['left']).toBeGreaterThan(reviewApply['right']);

    expect(Math.abs(reviewApply['left'] - reviewStart['left'])).toBeLessThanOrEqual(2);

    const desktopReviewOverflow: E2e_ReviewFilterAlignment_Overflow = await page.evaluate(() => ({
      innerWidth: window['innerWidth'],
      scrollWidth: document['documentElement']['scrollWidth'],
    }));

    expect(desktopReviewOverflow['scrollWidth']).toBeLessThanOrEqual(desktopReviewOverflow['innerWidth']);

    // 2. Mobile Review viewports (375px and 320px): stacked fields, buttons below, zero overflow.
    const mobileViewports: E2e_ReviewFilterAlignment_Viewports = [
      {
        height: 812,
        width: 375,
      },
      {
        height: 568,
        width: 320,
      },
    ];

    for (const viewport of mobileViewports) {
      await page.setViewportSize(viewport);

      const mStatus: E2e_ReviewFilterAlignment_Box = await readBox(reviewForm.locator('#review-filter-state'));
      const mPerson: E2e_ReviewFilterAlignment_Box = await readBox(reviewForm.locator('#review-filter-person'));
      const mStart: E2e_ReviewFilterAlignment_Box = await readBox(reviewForm.locator('#review-filter-start'));
      const mEnd: E2e_ReviewFilterAlignment_Box = await readBox(reviewForm.locator('#review-filter-end'));
      const mApply: E2e_ReviewFilterAlignment_Box = await readBox(reviewForm.getByRole('button', {
        exact: true,
        name: 'Apply dates',
      }));
      const mReset: E2e_ReviewFilterAlignment_Box = await readBox(reviewForm.getByRole('button', {
        exact: true,
        name: 'Reset',
      }));

      expect(mPerson['top']).toBeGreaterThan(mStatus['bottom']);

      expect(mStart['top']).toBeGreaterThan(mPerson['bottom']);

      expect(mEnd['top']).toBeGreaterThan(mStart['bottom']);

      expect(mApply['top']).toBeGreaterThanOrEqual(mEnd['bottom'] + 8);

      expect(Math.abs(mApply['top'] - mReset['top'])).toBeLessThanOrEqual(2);

      const mobileOverflow: E2e_ReviewFilterAlignment_Overflow = await page.evaluate(() => ({
        innerWidth: window['innerWidth'],
        scrollWidth: document['documentElement']['scrollWidth'],
      }));

      expect(mobileOverflow['scrollWidth']).toBeLessThanOrEqual(mobileOverflow['innerWidth']);
    }

    // 3. Desktop & mobile History filter bar: balanced 3x2 grid + action row below, zero overflow.
    await page.setViewportSize({
      height: 800,
      width: 1280,
    });

    await page.locator('.app-sidebar').getByRole('button', { name: 'Settings' }).click();

    await page.locator('.app-sidebar').getByRole('button', { name: 'History' }).click();

    const historyForm: E2e_ReviewFilterAlignment_Locator = page.locator('form.filter-form');
    const historyPerson: E2e_ReviewFilterAlignment_Box = await readBox(historyForm.locator('#history-filter-person'));
    const historyActor: E2e_ReviewFilterAlignment_Box = await readBox(historyForm.locator('#history-filter-actor'));
    const historyAction: E2e_ReviewFilterAlignment_Box = await readBox(historyForm.locator('#history-filter-action'));
    const historyStart: E2e_ReviewFilterAlignment_Box = await readBox(historyForm.locator('#history-filter-start'));
    const historyEnd: E2e_ReviewFilterAlignment_Box = await readBox(historyForm.locator('#history-filter-end'));
    const historySize: E2e_ReviewFilterAlignment_Box = await readBox(historyForm.locator('#history-filter-size'));
    const historyApply: E2e_ReviewFilterAlignment_Box = await readBox(historyForm.getByRole('button', {
      exact: true,
      name: 'Apply dates',
    }));
    const historyReset: E2e_ReviewFilterAlignment_Box = await readBox(historyForm.getByRole('button', {
      exact: true,
      name: 'Reset',
    }));

    expect(Math.abs(historyPerson['top'] - historyActor['top'])).toBeLessThanOrEqual(2);

    expect(Math.abs(historyActor['top'] - historyAction['top'])).toBeLessThanOrEqual(2);

    expect(Math.abs(historyStart['top'] - historyEnd['top'])).toBeLessThanOrEqual(2);

    expect(Math.abs(historyEnd['top'] - historySize['top'])).toBeLessThanOrEqual(2);

    expect(historyApply['top']).toBeGreaterThanOrEqual(historyEnd['bottom'] + 8);

    expect(Math.abs(historyApply['top'] - historyReset['top'])).toBeLessThanOrEqual(2);

    expect(historyReset['left']).toBeGreaterThan(historyApply['right']);

    const desktopHistoryOverflow: E2e_ReviewFilterAlignment_Overflow = await page.evaluate(() => ({
      innerWidth: window['innerWidth'],
      scrollWidth: document['documentElement']['scrollWidth'],
    }));

    expect(desktopHistoryOverflow['scrollWidth']).toBeLessThanOrEqual(desktopHistoryOverflow['innerWidth']);

    for (const viewport of mobileViewports) {
      await page.setViewportSize(viewport);

      const mHistoryEnd: E2e_ReviewFilterAlignment_Box = await readBox(historyForm.locator('#history-filter-size'));
      const mHistoryApply: E2e_ReviewFilterAlignment_Box = await readBox(historyForm.getByRole('button', {
        exact: true,
        name: 'Apply dates',
      }));

      expect(mHistoryApply['top']).toBeGreaterThanOrEqual(mHistoryEnd['bottom'] + 8);

      const mobileHistoryOverflow: E2e_ReviewFilterAlignment_Overflow = await page.evaluate(() => ({
        innerWidth: window['innerWidth'],
        scrollWidth: document['documentElement']['scrollWidth'],
      }));

      expect(mobileHistoryOverflow['scrollWidth']).toBeLessThanOrEqual(mobileHistoryOverflow['innerWidth']);
    }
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
