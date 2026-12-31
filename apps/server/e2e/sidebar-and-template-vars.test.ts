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
import {
  acknowledgeNotice,
  publishStaffNotice,
} from '../src/lib/notice.js';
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
  E2e_SidebarAndTemplateVars_Address,
  E2e_SidebarAndTemplateVars_App,
  E2e_SidebarAndTemplateVars_Bool,
  E2e_SidebarAndTemplateVars_BoxList,
  E2e_SidebarAndTemplateVars_Clock,
  E2e_SidebarAndTemplateVars_Config,
  E2e_SidebarAndTemplateVars_Database,
  E2e_SidebarAndTemplateVars_Directory,
  E2e_SidebarAndTemplateVars_Elements,
  E2e_SidebarAndTemplateVars_GridCheck,
  E2e_SidebarAndTemplateVars_LayoutCheck,
  E2e_SidebarAndTemplateVars_Locator,
  E2e_SidebarAndTemplateVars_MaybeBox,
  E2e_SidebarAndTemplateVars_MaybeElement,
  E2e_SidebarAndTemplateVars_MaybeServer,
  E2e_SidebarAndTemplateVars_NoticeVersion,
  E2e_SidebarAndTemplateVars_Number,
  E2e_SidebarAndTemplateVars_Person,
  E2e_SidebarAndTemplateVars_Rect,
  E2e_SidebarAndTemplateVars_SidebarStyle,
  E2e_SidebarAndTemplateVars_String,
  E2e_SidebarAndTemplateVars_Style,
  E2e_SidebarAndTemplateVars_User,
} from '../src/types/e2e/sidebar-and-template-vars.test.d.ts';

/**
 * Sidebar And Template Vars - Sidebar Separation, Staff Notice Live Template Variables Sidebar, And View Notice Modal.
 *
 * Verifies sidebar separation, the side-by-side Staff notice editor and live
 * Template variables sidebar across viewports, and the View notice modal.
 *
 * @since 1.0.0
 */
test('Sidebar separation, Staff notice live template variables sidebar, and View notice modal', async ({ page }) => {
  const directory: E2e_SidebarAndTemplateVars_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-sidebar-vars-'));
  const clock: E2e_SidebarAndTemplateVars_Clock = createFakeClock('2026-12-28T18:00:00.000Z');
  const records: E2e_SidebarAndTemplateVars_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_SidebarAndTemplateVars_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_SidebarAndTemplateVars_MaybeServer = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const admin: E2e_SidebarAndTemplateVars_User = createUser(records, {
      displayName: 'Alex Mercer',
      role: 'admin',
      username: 'alex',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const pwHash: E2e_SidebarAndTemplateVars_String = await hashSecret('correct-horse-battery');

    records.run('UPDATE users SET password_hash = ? WHERE id = ?;', [
      pwHash,
      admin['id'],
    ]);

    const employee: E2e_SidebarAndTemplateVars_Person = createPerson(records, {
      checkinName: 'Sam Worker',
      firstName: 'Sam',
      lastName: 'Worker',
    }, {
      actorId: admin['id'],
      actorLabel: 'Alex Mercer (admin)',
      clock,
    });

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

    const published: E2e_SidebarAndTemplateVars_NoticeVersion = publishStaffNotice(records, evidence, {
      actorId: admin['id'],
      actorLabel: 'Alex Mercer (admin)',
      clock,
    });

    acknowledgeNotice(records, {
      personId: employee['id'],
      version: published['version'],
    }, clock);

    const config: E2e_SidebarAndTemplateVars_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
      CLOCKATOO_CONFIG_DIRECTORY: directory,
      CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
      CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
    });
    const app: E2e_SidebarAndTemplateVars_App = createApp({
      clock,
      config,
      evidence,
      records,
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_SidebarAndTemplateVars_Address = server.address() as E2e_SidebarAndTemplateVars_Address;
    const baseUrl: E2e_SidebarAndTemplateVars_String = `http://127.0.0.1:${String(address['port'])}`;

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

    await page.locator('.app-sidebar').getByRole('button', { name: 'Settings' }).click();

    await page.locator('.app-sidebar').getByRole('button', { name: 'Staff notice' }).click();

    await page.getByRole('button', { name: 'Acknowledge and continue' }).click();

    await expect(page.locator('.app-sidebar .shell-status-card')).toHaveCount(0);

    // Check sidebar vs. main content visual separation in light mode.
    await page.evaluate(() => {
      document['documentElement'].setAttribute('data-theme', 'light');

      return;
    });

    const lightStyles: E2e_SidebarAndTemplateVars_SidebarStyle = await page.evaluate(() => {
      const sidebar: E2e_SidebarAndTemplateVars_MaybeElement = document.querySelector('.app-sidebar');
      const main: E2e_SidebarAndTemplateVars_MaybeElement = document.querySelector('.app-main');

      if (sidebar === null || main === null) {
        throw new Error('Missing .app-sidebar or .app-main');
      }

      const sidebarStyle: E2e_SidebarAndTemplateVars_Style = window.getComputedStyle(sidebar);
      const mainStyle: E2e_SidebarAndTemplateVars_Style = window.getComputedStyle(main);

      return {
        borderRightColor: sidebarStyle['borderRightColor'],
        borderRightStyle: sidebarStyle['borderRightStyle'],
        borderRightWidth: sidebarStyle['borderRightWidth'],
        mainBackground: mainStyle['backgroundColor'],
        sidebarBackground: sidebarStyle['backgroundColor'],
      };
    });

    expect(lightStyles['borderRightWidth']).toBe('1px');

    expect(lightStyles['borderRightStyle']).toBe('solid');

    expect(lightStyles['borderRightColor']).not.toBe('rgba(0, 0, 0, 0)');

    expect(lightStyles['sidebarBackground']).not.toBe(lightStyles['mainBackground']);

    // Check sidebar vs. main content visual separation in dark mode.
    await page.evaluate(() => {
      document['documentElement'].setAttribute('data-theme', 'dark');

      return;
    });

    const darkStyles: E2e_SidebarAndTemplateVars_SidebarStyle = await page.evaluate(() => {
      const sidebar: E2e_SidebarAndTemplateVars_MaybeElement = document.querySelector('.app-sidebar');
      const main: E2e_SidebarAndTemplateVars_MaybeElement = document.querySelector('.app-main');

      if (sidebar === null || main === null) {
        throw new Error('Missing .app-sidebar or .app-main');
      }

      const sidebarStyle: E2e_SidebarAndTemplateVars_Style = window.getComputedStyle(sidebar);
      const mainStyle: E2e_SidebarAndTemplateVars_Style = window.getComputedStyle(main);

      return {
        borderRightColor: sidebarStyle['borderRightColor'],
        borderRightStyle: sidebarStyle['borderRightStyle'],
        borderRightWidth: sidebarStyle['borderRightWidth'],
        mainBackground: mainStyle['backgroundColor'],
        sidebarBackground: sidebarStyle['backgroundColor'],
      };
    });

    expect(darkStyles['borderRightWidth']).toBe('1px');

    expect(darkStyles['borderRightStyle']).toBe('solid');

    expect(darkStyles['borderRightColor']).not.toBe('rgba(0, 0, 0, 0)');

    expect(darkStyles['sidebarBackground']).not.toBe(darkStyles['mainBackground']);

    // Verify always-visible side-by-side Template variables sidebar on desktop.
    const sidebar: E2e_SidebarAndTemplateVars_Locator = page.locator('aside.notice-template-variables-sidebar');

    await expect(sidebar).toBeVisible();

    await expect(sidebar.locator('.notice-template-variable-item')).toHaveCount(22);

    const desktopLayout: E2e_SidebarAndTemplateVars_LayoutCheck = await page.evaluate(() => {
      const textareaEl: E2e_SidebarAndTemplateVars_MaybeElement = document.querySelector('#notice-template');
      const sidebarEl: E2e_SidebarAndTemplateVars_MaybeElement = document.querySelector('aside.notice-template-variables-sidebar');

      if (textareaEl === null || sidebarEl === null) {
        throw new Error('Missing #notice-template or aside.notice-template-variables-sidebar');
      }

      const textareaRect: E2e_SidebarAndTemplateVars_Rect = textareaEl.getBoundingClientRect();
      const sidebarRect: E2e_SidebarAndTemplateVars_Rect = sidebarEl.getBoundingClientRect();

      return {
        sidebarBottom: sidebarRect['bottom'],
        sidebarLeft: sidebarRect['left'],
        sidebarRight: sidebarRect['right'],
        sidebarTop: sidebarRect['top'],
        textareaBottom: textareaRect['bottom'],
        textareaLeft: textareaRect['left'],
        textareaRight: textareaRect['right'],
        textareaTop: textareaRect['top'],
      };
    });

    expect(desktopLayout['sidebarLeft']).toBeGreaterThanOrEqual(desktopLayout['textareaRight'] - 2);

    const desktopGrid: E2e_SidebarAndTemplateVars_GridCheck = await sidebar.evaluate((el) => {
      const containerRect: E2e_SidebarAndTemplateVars_Rect = el.getBoundingClientRect();
      const buttons: E2e_SidebarAndTemplateVars_Elements = Array.from(el.querySelectorAll('.notice-template-variable-item'));
      const items: E2e_SidebarAndTemplateVars_BoxList = buttons.map((node) => {
        const rect: E2e_SidebarAndTemplateVars_Rect = node.getBoundingClientRect();

        return {
          bottom: rect['bottom'],
          height: rect['height'],
          left: rect['left'],
          right: rect['right'],
          text: (node['textContent'] ?? '').trim(),
          top: rect['top'],
        };
      });
      let overlapCount: E2e_SidebarAndTemplateVars_Number = 0;

      for (let i: E2e_SidebarAndTemplateVars_Number = 0; i < items.length; i += 1) {
        const a: E2e_SidebarAndTemplateVars_MaybeBox = items[i];

        if (a === undefined) {
          continue;
        }

        for (let j: E2e_SidebarAndTemplateVars_Number = i + 1; j < items.length; j += 1) {
          const b: E2e_SidebarAndTemplateVars_MaybeBox = items[j];

          if (b === undefined) {
            continue;
          }

          const intersects: E2e_SidebarAndTemplateVars_Bool = (
            a['left'] < b['right']
            && a['right'] > b['left']
            && a['top'] < b['bottom']
            && a['bottom'] > b['top']
          );

          if (intersects === true) {
            overlapCount += 1;
          }
        }
      }

      return {
        containerRight: containerRect['right'],
        items,
        overlapCount,
      };
    });

    expect(desktopGrid['overlapCount']).toBe(0);

    for (const item of desktopGrid['items']) {
      expect(item['right']).toBeLessThanOrEqual(desktopGrid['containerRight'] + 1);
    }

    // Verify live resolved values, muted (empty) for blank optional, and live updates.
    const companyButton: E2e_SidebarAndTemplateVars_Locator = sidebar.locator('.notice-template-variable-item').filter({ hasText: '{{COMPANY_NAME}}' });
    const networkProviderButton: E2e_SidebarAndTemplateVars_Locator = sidebar.locator('.notice-template-variable-item').filter({ hasText: '{{NETWORK_PROVIDER}}' });

    await expect(companyButton).toContainText('Juniper Workshop');

    await expect(networkProviderButton.locator('.notice-template-variable-empty')).toHaveText('(empty)');

    await page.fill('#notice-network-provider', 'Cloudflare');

    await expect(networkProviderButton).toContainText('Cloudflare');

    await expect(networkProviderButton.locator('.notice-template-variable-empty')).toHaveCount(0);

    // Verify click-to-insert into #notice-template.
    await page.fill('#notice-template', 'Intro ');

    await companyButton.click();

    await expect(page.locator('#notice-template')).toHaveValue('Intro {{COMPANY_NAME}}');

    // Verify no Copy buttons exist in Preview or Employee acknowledgments.
    await expect(page.getByRole('button', {
      exact: true,
      name: 'Copy',
    })).toHaveCount(0);

    // Open Employee acknowledgment View notice modal on desktop and verify details + dismiss.
    const viewNoticeButton: E2e_SidebarAndTemplateVars_Locator = page.getByRole('button', {
      exact: true,
      name: 'View notice',
    });

    await expect(viewNoticeButton).toBeVisible();

    await viewNoticeButton.click();

    const ackDialog: E2e_SidebarAndTemplateVars_Locator = page.getByRole('dialog', { name: 'Acknowledged staff notice' });

    await expect(ackDialog).toBeVisible();

    await expect(ackDialog).toHaveAttribute('aria-modal', 'true');

    await expect(ackDialog).toContainText('Sam Worker');

    await expect(ackDialog).toContainText(published['version']);

    await expect(ackDialog).toContainText('Dec 28, 2026');

    await expect(ackDialog.locator('.notice-ack-modal-body')).toContainText('Juniper Workshop');

    await page.keyboard.press('Escape');

    await expect(ackDialog).toHaveCount(0);

    // Check mobile viewport (375x812): stacked editor/sidebar, zero overlap, and View notice modal.
    await page.setViewportSize({
      height: 812,
      width: 375,
    });

    await expect(page.locator('.mobile-header .clock-mobile-time strong')).toBeVisible();

    await expect(page.locator('.mobile-header .clock-mobile-time strong')).toContainText(':');

    const mobileLayout: E2e_SidebarAndTemplateVars_LayoutCheck = await page.evaluate(() => {
      const textareaEl: E2e_SidebarAndTemplateVars_MaybeElement = document.querySelector('#notice-template');
      const sidebarEl: E2e_SidebarAndTemplateVars_MaybeElement = document.querySelector('aside.notice-template-variables-sidebar');

      if (textareaEl === null || sidebarEl === null) {
        throw new Error('Missing #notice-template or aside.notice-template-variables-sidebar');
      }

      const textareaRect: E2e_SidebarAndTemplateVars_Rect = textareaEl.getBoundingClientRect();
      const sidebarRect: E2e_SidebarAndTemplateVars_Rect = sidebarEl.getBoundingClientRect();

      return {
        sidebarBottom: sidebarRect['bottom'],
        sidebarLeft: sidebarRect['left'],
        sidebarRight: sidebarRect['right'],
        sidebarTop: sidebarRect['top'],
        textareaBottom: textareaRect['bottom'],
        textareaLeft: textareaRect['left'],
        textareaRight: textareaRect['right'],
        textareaTop: textareaRect['top'],
      };
    });

    expect(mobileLayout['sidebarTop']).toBeGreaterThanOrEqual(mobileLayout['textareaBottom'] - 2);

    const mobileGrid: E2e_SidebarAndTemplateVars_GridCheck = await sidebar.evaluate((el) => {
      const containerRect: E2e_SidebarAndTemplateVars_Rect = el.getBoundingClientRect();
      const buttons: E2e_SidebarAndTemplateVars_Elements = Array.from(el.querySelectorAll('.notice-template-variable-item'));
      const items: E2e_SidebarAndTemplateVars_BoxList = buttons.map((node) => {
        const rect: E2e_SidebarAndTemplateVars_Rect = node.getBoundingClientRect();

        return {
          bottom: rect['bottom'],
          height: rect['height'],
          left: rect['left'],
          right: rect['right'],
          text: (node['textContent'] ?? '').trim(),
          top: rect['top'],
        };
      });
      let overlapCount: E2e_SidebarAndTemplateVars_Number = 0;

      for (let i: E2e_SidebarAndTemplateVars_Number = 0; i < items.length; i += 1) {
        const a: E2e_SidebarAndTemplateVars_MaybeBox = items[i];

        if (a === undefined) {
          continue;
        }

        for (let j: E2e_SidebarAndTemplateVars_Number = i + 1; j < items.length; j += 1) {
          const b: E2e_SidebarAndTemplateVars_MaybeBox = items[j];

          if (b === undefined) {
            continue;
          }

          const intersects: E2e_SidebarAndTemplateVars_Bool = (
            a['left'] < b['right']
            && a['right'] > b['left']
            && a['top'] < b['bottom']
            && a['bottom'] > b['top']
          );

          if (intersects === true) {
            overlapCount += 1;
          }
        }
      }

      return {
        containerRight: containerRect['right'],
        items,
        overlapCount,
      };
    });

    expect(mobileGrid['overlapCount']).toBe(0);

    for (const item of mobileGrid['items']) {
      expect(item['right']).toBeLessThanOrEqual(mobileGrid['containerRight'] + 1);
    }

    await viewNoticeButton.click();

    await expect(ackDialog).toBeVisible();

    expect(
      await ackDialog.evaluate((element) => element['scrollWidth'] - element['clientWidth']),
      'Mobile View notice modal should have zero horizontal overflow',
    ).toBeLessThanOrEqual(0);

    await ackDialog.getByRole('button', {
      exact: true,
      name: 'Close',
    }).last().click();

    await expect(ackDialog).toHaveCount(0);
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
