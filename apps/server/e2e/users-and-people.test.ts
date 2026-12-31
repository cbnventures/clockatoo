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
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../src/lib/schema.js';
import {
  initializeSettings,
  updateSettings,
} from '../src/lib/settings.js';

import type {
  E2e_UsersAndPeople_ActiveServer,
  E2e_UsersAndPeople_ActorContext,
  E2e_UsersAndPeople_Address,
  E2e_UsersAndPeople_App,
  E2e_UsersAndPeople_BaseUrl,
  E2e_UsersAndPeople_Bool,
  E2e_UsersAndPeople_Clock,
  E2e_UsersAndPeople_Database,
  E2e_UsersAndPeople_Directory,
  E2e_UsersAndPeople_FirstAdmin,
  E2e_UsersAndPeople_Locator,
  E2e_UsersAndPeople_Server,
  E2e_UsersAndPeople_String,
} from '../src/types/e2e/users-and-people.test.d.ts';

/**
 * Users And People - Separate Console Users And Check-in People Views.
 *
 * Verifies that Settings -> People shows only check-in staff (zero admin
 * accounts) while Settings -> Users manages console admins and managers with
 * one-time set-password links.
 *
 * @since 1.0.0
 */
test('Separate console users and check-in people views', async ({ page }) => {
  const directory: E2e_UsersAndPeople_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-users-people-'));
  const clock: E2e_UsersAndPeople_Clock = createFakeClock('2026-12-28T15:00:00.000Z');
  const records: E2e_UsersAndPeople_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_UsersAndPeople_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_UsersAndPeople_Server = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records, { developmentDefaults: true });

    const setupCode: E2e_UsersAndPeople_String = prepareFirstAdminSetupCode(records, clock) ?? '';
    const firstAdmin: E2e_UsersAndPeople_FirstAdmin = await createFirstAdmin(records, {
      firstName: 'Ada',
      lastName: 'Admin',
      password: 'strong-admin-password-123',
      setupCode,
      signInName: 'ada-admin',
    }, clock);
    const actorContext: E2e_UsersAndPeople_ActorContext = {
      actorId: firstAdmin['person']['id'],
      actorLabel: 'Ada Admin (admin)',
      clock,
    };

    updateSettings(records, {
      company_name: 'Acme Workshop',
      notice_backup_option: 'A',
      notice_fallback_device_info: 'Ask your manager for an alternative.',
      pay_period_anchor_date: '2026-12-20',
      pay_period_type: 'biweekly',
      privacy_contact: 'hr@example.com',
      time_zone: 'America/Chicago',
    }, actorContext);

    updateOfficeLocation(records, {
      latitude: 41.8781,
      longitude: -87.6298,
      name: 'Main Office',
      radiusM: 200,
    }, actorContext);

    publishStaffNotice(records, evidence, actorContext);

    const app: E2e_UsersAndPeople_App = createApp({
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

    const address: E2e_UsersAndPeople_Address = server.address();

    if (address === null || typeof address === 'string') {
      throw new Error('Could not bind test server.');
    }

    const baseUrl: E2e_UsersAndPeople_BaseUrl = `http://127.0.0.1:${String(address['port'])}`;

    // 1. Sign in as admin.
    await page.goto(baseUrl);

    await page.locator('#sign-in-name').fill('ada-admin');

    await page.locator('#sign-in-password').fill('strong-admin-password-123');

    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible();

    // 2. Open Settings -> People: zero admin accounts, no permanent inline Add person form.
    await page.getByRole('button', { name: 'Settings' }).click();

    await expect(page.getByText('No people added yet.')).toBeVisible();

    await expect(page.locator('#add-person-first')).toHaveCount(0);

    await expect(page.locator('#add-person-role')).toHaveCount(0);

    await expect(page.locator('#add-person-signin')).toHaveCount(0);

    const addPersonTrigger: E2e_UsersAndPeople_Locator = page.getByRole('button', { name: 'Add person' });

    await expect(addPersonTrigger).toBeVisible();

    // Verify zero horizontal overflow on desktop People view.
    const peopleDesktopOverflow: E2e_UsersAndPeople_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

    expect(peopleDesktopOverflow).toBe(false);

    // Open Add person modal via keyboard, check focus, inline error handling, Escape and Cancel close.
    await addPersonTrigger.focus();

    await page.keyboard.press('Enter');

    const addPersonDialog: E2e_UsersAndPeople_Locator = page.getByRole('dialog', { name: 'Add person' });

    await expect(addPersonDialog).toBeVisible();

    await expect(addPersonDialog).toHaveAttribute('aria-modal', 'true');

    await expect(addPersonDialog.locator('#add-person-first')).toBeFocused();

    await expect(addPersonDialog.locator('#add-person-checkin-name')).toHaveAttribute('required', '');

    await expect(addPersonDialog.locator('#add-person-checkin-name')).toHaveAttribute('placeholder', 'e.g. j.doe');

    await expect(addPersonDialog).not.toContainText('Check-in name (optional)');

    await addPersonDialog.getByRole('button', { name: 'Add person' }).click();

    await expect(addPersonDialog.locator('.form-error')).toContainText('Check the highlighted fields.');

    await expect(addPersonDialog.locator('#add-person-first-err')).toHaveText('Fill in this field.');

    await expect(addPersonDialog.locator('#add-person-checkin-name-err')).toHaveText('Fill in this field.');

    await page.keyboard.press('Escape');

    await expect(addPersonDialog).toHaveCount(0);

    await expect(addPersonTrigger).toBeFocused();

    await addPersonTrigger.click();

    await expect(addPersonDialog).toBeVisible();

    await addPersonDialog.getByRole('button', { name: 'Cancel' }).click();

    await expect(addPersonDialog).toHaveCount(0);

    // Reopen, fill, and submit new person.
    await addPersonTrigger.click();

    await addPersonDialog.locator('#add-person-first').fill('Sam');

    await addPersonDialog.locator('#add-person-last').fill('Rivera');

    await addPersonDialog.locator('#add-person-checkin-name').fill('s.rivera');

    await addPersonDialog.locator('#add-person-pin').fill('4829');

    await addPersonDialog.getByRole('button', { name: 'Add person' }).click();

    await expect(addPersonDialog).toHaveCount(0);

    await expect(page.getByText('Sam Rivera')).toBeVisible();

    await expect(page.getByText('Ada Admin')).toHaveCount(0);

    // 2b. Edit person opens a modal dialog; configure Anywhere, then Custom geofence (circle) with zero horizontal overflow.
    const samCard: E2e_UsersAndPeople_Locator = page.locator('article.list-card', { hasText: 'Sam Rivera' });

    await samCard.getByRole('button', { name: 'Edit' }).click();

    const editPersonDialog: E2e_UsersAndPeople_Locator = page.getByRole('dialog', { name: 'Edit Sam Rivera' });

    await expect(editPersonDialog).toBeVisible();

    await expect(editPersonDialog).toHaveAttribute('aria-modal', 'true');

    await expect(editPersonDialog.locator('#edit-person-checkin-name')).toHaveAttribute('required', '');

    await expect(editPersonDialog.locator('#edit-person-checkin-name')).toHaveAttribute('placeholder', 'e.g. j.doe');

    await expect(editPersonDialog.locator('#edit-person-checkin-name')).toHaveValue('s.rivera');

    await expect(editPersonDialog).not.toContainText('Check-in name (optional)');

    await editPersonDialog.locator('#edit-person-checkin-name').fill('   ');

    await editPersonDialog.getByRole('button', { name: 'Save changes' }).click();

    await expect(editPersonDialog.locator('#edit-person-checkin-name-err')).toHaveText('Fill in this field.');

    await editPersonDialog.locator('#edit-person-checkin-name').fill('s.rivera');

    await editPersonDialog.locator('#edit-person-geofence-override').click();

    await editPersonDialog.getByRole('option', { name: 'Anywhere / no geofence' }).click();

    await editPersonDialog.getByRole('button', { name: 'Save changes' }).click();

    await expect(editPersonDialog).toHaveCount(0);

    await expect(samCard.getByText('Anywhere')).toBeVisible();

    // Switch Sam Rivera to Custom geofence (circle) and verify the wide modal has zero horizontal overflow.
    await samCard.getByRole('button', { name: 'Edit' }).click();

    await expect(editPersonDialog).toBeVisible();

    await editPersonDialog.locator('#edit-person-geofence-override').click();

    await editPersonDialog.getByRole('option', { name: 'Custom geofence' }).click();

    await expect(editPersonDialog.locator('.geofence-map-frame')).toBeVisible();

    const customModalDesktopOverflow: E2e_UsersAndPeople_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

    expect(customModalDesktopOverflow).toBe(false);

    // Place a circle pin by clicking inside the map frame and save.
    await editPersonDialog.locator('.geofence-map-frame').click({
      position: {
        x: 160,
        y: 120,
      },
    });

    await editPersonDialog.getByRole('button', { name: 'Save changes' }).click();

    await expect(editPersonDialog).toHaveCount(0);

    await expect(samCard.getByText('Custom geofence')).toBeVisible();

    // 3. Open Settings -> Users: shows admin, Add user lives in header button + modal.
    await page.locator('.app-sidebar').getByRole('button', { name: 'Users' }).click();

    await expect(page.getByText('Ada Admin (you)')).toBeVisible();

    const adaCard: E2e_UsersAndPeople_Locator = page.locator('article.list-card', { hasText: 'Ada Admin (you)' });

    // Sole active admin and current user must not have an Archive button.
    await expect(adaCard.getByRole('button', { name: 'Archive' })).toHaveCount(0);

    // Editing the sole active admin disables demotion from Administrator to Manager.
    await adaCard.getByRole('button', { name: 'Edit' }).click();

    const editAdaDialog: E2e_UsersAndPeople_Locator = page.getByRole('dialog', { name: 'Edit Ada Admin' });

    await expect(editAdaDialog).toBeVisible();

    await expect(editAdaDialog.locator('#edit-user-role')).toBeDisabled();

    await expect(editAdaDialog.locator('#edit-user-role-hint')).toContainText('At least one active administrator must remain.');

    await page.keyboard.press('Escape');

    await expect(editAdaDialog).toHaveCount(0);

    await expect(page.locator('#add-user-display-name')).toHaveCount(0);

    const addUserTrigger: E2e_UsersAndPeople_Locator = page.getByRole('button', { name: 'Add user' });

    await expect(addUserTrigger).toBeVisible();

    const usersDesktopOverflow: E2e_UsersAndPeople_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

    expect(usersDesktopOverflow).toBe(false);

    // Open Add user modal via keyboard, check focus, inline error handling, Escape and Cancel close.
    await addUserTrigger.focus();

    await page.keyboard.press('Enter');

    const addUserDialog: E2e_UsersAndPeople_Locator = page.getByRole('dialog', { name: 'Add user' });

    await expect(addUserDialog).toBeVisible();

    await expect(addUserDialog).toHaveAttribute('aria-modal', 'true');

    await expect(addUserDialog.locator('#add-user-display-name')).toBeFocused();

    await addUserDialog.getByRole('button', { name: 'Add user' }).click();

    await expect(addUserDialog.locator('.form-error')).toContainText('Check the highlighted fields.');

    await expect(addUserDialog.locator('#add-user-display-name-err')).toHaveText('Fill in this field.');

    await page.keyboard.press('Escape');

    await expect(addUserDialog).toHaveCount(0);

    await expect(addUserTrigger).toBeFocused();

    await addUserTrigger.click();

    await expect(addUserDialog).toBeVisible();

    await addUserDialog.getByRole('button', { name: 'Cancel' }).click();

    await expect(addUserDialog).toHaveCount(0);

    // Reopen, fill, and submit new console user.
    await addUserTrigger.click();

    await addUserDialog.locator('#add-user-display-name').fill('Grace Hopper');

    await addUserDialog.locator('#add-user-username').fill('grace');

    await addUserDialog.getByRole('button', { name: 'Add user' }).click();

    await expect(addUserDialog).toHaveCount(0);

    await expect(page.getByText('Grace Hopper')).toBeVisible();

    await page.locator('article.list-card', { hasText: 'Grace Hopper' }).getByRole('button', { name: 'Password link' }).click();

    const issuedLinkValue: E2e_UsersAndPeople_String = await page.locator('#issued-user-password-link').inputValue();

    expect(issuedLinkValue).toContain('/#set-password=');

    // 3b. Edit user opens a modal dialog matching Add user.
    const graceCard: E2e_UsersAndPeople_Locator = page.locator('article.list-card', { hasText: 'Grace Hopper' });

    await expect(graceCard.getByRole('button', { name: 'Archive' })).toBeVisible();

    await graceCard.getByRole('button', { name: 'Edit' }).click();

    const editUserDialog: E2e_UsersAndPeople_Locator = page.getByRole('dialog', { name: 'Edit Grace Hopper' });

    await expect(editUserDialog).toBeVisible();

    await expect(editUserDialog).toHaveAttribute('aria-modal', 'true');

    await page.keyboard.press('Escape');

    await expect(editUserDialog).toHaveCount(0);

    // 3c. With a second active admin, current user still has no Archive button while the other admin can be archived.
    await addUserTrigger.click();

    await addUserDialog.locator('#add-user-display-name').fill('Bob Admin');

    await addUserDialog.locator('#add-user-username').fill('bob-admin');

    await addUserDialog.locator('#add-user-role').click();

    await addUserDialog.getByRole('option', { name: 'Administrator' }).click();

    await addUserDialog.getByRole('button', { name: 'Add user' }).click();

    await expect(addUserDialog).toHaveCount(0);

    const bobCard: E2e_UsersAndPeople_Locator = page.locator('article.list-card', { hasText: 'Bob Admin' });

    await expect(bobCard.getByRole('button', { name: 'Archive' })).toBeVisible();

    await expect(adaCard.getByRole('button', { name: 'Archive' })).toHaveCount(0);

    await adaCard.getByRole('button', { name: 'Edit' }).click();

    await expect(editAdaDialog.locator('#edit-user-role')).toBeEnabled();

    await page.keyboard.press('Escape');

    await expect(editAdaDialog).toHaveCount(0);

    await bobCard.getByRole('button', { name: 'Archive' }).click();

    const archiveBobDialog: E2e_UsersAndPeople_Locator = page.getByRole('alertdialog', { name: 'Archive Bob Admin?' });

    await expect(archiveBobDialog).toBeVisible();

    await archiveBobDialog.getByRole('button', { name: 'Archive user' }).click();

    await expect(archiveBobDialog).toHaveCount(0);

    await expect(bobCard.getByRole('button', { name: 'Restore' })).toBeVisible();

    // Ada is once again the sole active admin: role select is locked again.
    await adaCard.getByRole('button', { name: 'Edit' }).click();

    await expect(editAdaDialog.locator('#edit-user-role')).toBeDisabled();

    await page.keyboard.press('Escape');

    await expect(editAdaDialog).toHaveCount(0);

    // 4. Check mobile viewport (375x812) has zero horizontal overflow on Users and People with open modals.
    await page.setViewportSize({
      height: 812,
      width: 375,
    });

    const usersMobileOverflow: E2e_UsersAndPeople_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

    expect(usersMobileOverflow).toBe(false);

    await adaCard.getByRole('button', { name: 'Edit' }).click();

    await expect(editAdaDialog).toBeVisible();

    await expect(editAdaDialog.locator('#edit-user-role')).toBeDisabled();

    const usersEditModalMobileOverflow: E2e_UsersAndPeople_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

    expect(usersEditModalMobileOverflow).toBe(false);

    await editAdaDialog.getByRole('button', { name: 'Cancel' }).click();

    await expect(editAdaDialog).toHaveCount(0);

    await addUserTrigger.click();

    await expect(addUserDialog).toBeVisible();

    const usersModalMobileOverflow: E2e_UsersAndPeople_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

    expect(usersModalMobileOverflow).toBe(false);

    await addUserDialog.getByRole('button', { name: 'Cancel' }).click();

    await expect(addUserDialog).toHaveCount(0);

    // Switch back to desktop to navigate sidebar back to People, then verify People at mobile too.
    await page.setViewportSize({
      height: 800,
      width: 1280,
    });

    await page.locator('.app-sidebar').getByRole('button', { name: 'People' }).click();

    await expect(page.getByText('Sam Rivera')).toBeVisible();

    await expect(page.getByText('Ada Admin')).toHaveCount(0);

    await expect(page.getByText('Grace Hopper')).toHaveCount(0);

    await page.setViewportSize({
      height: 812,
      width: 375,
    });

    const peopleMobileOverflow: E2e_UsersAndPeople_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

    expect(peopleMobileOverflow).toBe(false);

    await addPersonTrigger.click();

    await expect(addPersonDialog).toBeVisible();

    await addPersonDialog.locator('#add-person-geofence-override').click();

    await addPersonDialog.getByRole('option', { name: 'Custom geofence' }).click();

    await expect(addPersonDialog.locator('.geofence-map-frame')).toBeVisible();

    const peopleModalMobileOverflow: E2e_UsersAndPeople_Bool = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

    expect(peopleModalMobileOverflow).toBe(false);

    await addPersonDialog.getByRole('button', { name: 'Cancel' }).click();

    await expect(addPersonDialog).toHaveCount(0);
  } finally {
    if (server !== undefined) {
      const activeServer: E2e_UsersAndPeople_ActiveServer = server;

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
