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
import { adminNotLegalAdviceBanner } from '../src/lib/notice.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../src/lib/schema.js';
import { initializeSettings } from '../src/lib/settings.js';
import { mockOfficeMap } from './office-map-fixtures.js';

import type {
  E2e_SetupWizard_Address,
  E2e_SetupWizard_ApiResponse,
  E2e_SetupWizard_BaseUrl,
  E2e_SetupWizard_Bounds,
  E2e_SetupWizard_Cdp,
  E2e_SetupWizard_Clock,
  E2e_SetupWizard_Database,
  E2e_SetupWizard_Directory,
  E2e_SetupWizard_ExerciseMapTouch,
  E2e_SetupWizard_ExpectWizardToFit_Returns,
  E2e_SetupWizard_Hit,
  E2e_SetupWizard_Locator,
  E2e_SetupWizard_MoveTouches,
  E2e_SetupWizard_Number,
  E2e_SetupWizard_Page,
  E2e_SetupWizard_Server,
  E2e_SetupWizard_SetupCode,
  E2e_SetupWizard_Step,
  E2e_SetupWizard_TouchPoints,
} from '../src/types/e2e/setup-wizard.test.d.ts';

/**
 * Setup Wizard - Expect Wizard To Fit.
 *
 * Check the page and its nested grids so clipping the page cannot conceal
 * controls that still overflow their own containers.
 *
 * @param {E2e_SetupWizard_Page} page - Page.
 * @param {E2e_SetupWizard_Step} step - Step.
 *
 * @returns {E2e_SetupWizard_ExpectWizardToFit_Returns}
 *
 * @since 1.0.0
 */
async function expectWizardToFit(page: E2e_SetupWizard_Page, step: E2e_SetupWizard_Step): E2e_SetupWizard_ExpectWizardToFit_Returns {
  for (const width of [
    320,
    375,
    390,
    1280,
  ]) {
    await page.setViewportSize({
      height: 800,
      width,
    });

    for (const selector of [
      'html',
      '.setup-wizard',
      '.setup-wizard .auth-column',
      '.setup-wizard .auth-card',
      '.setup-wizard .auth-fields',
    ]) {
      expect.soft(
        await page.locator(selector).evaluate((element) => element.scrollWidth - element.clientWidth),
        `${step} at ${String(width)} px: ${selector} overflows horizontally`,
      ).toBeLessThanOrEqual(0);
    }

    if (width === 1280) {
      expect.soft(
        await page.locator('.setup-wizard .auth-card').evaluate((element) => element.getBoundingClientRect().width),
        `${step}: desktop wizard card width`,
      ).toBe(800);
    }
  }

  return;
}

/**
 * Setup Wizard - Exercise Map Touch.
 *
 * Uses an isolated mobile browser with the wizard session. The tile route
 * provides a deterministic image without reaching the map provider.
 *
 * @returns {Promise<void>}
 *
 * @since 1.0.0
 */
const exerciseMapTouch: E2e_SetupWizard_ExerciseMapTouch = async (browser, page, baseUrl, browserName) => {
  const mobile: E2e_SetupWizard_Page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    storageState: await page.context().storageState(),
    viewport: {
      height: 850,
      width: (browserName === 'chromium') ? 320 : 375,
    },
  });

  try {
    await mobile.route('**/api/v1/office/map/tiles/**', async (route) => {
      await route.fulfill({
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#eee"/></svg>',
        contentType: 'image/svg+xml',
      });

      return;
    });

    await mobile.goto(baseUrl);

    const surface: E2e_SetupWizard_Locator = mobile.getByLabel('Interactive office geofence map');
    const tile: E2e_SetupWizard_Locator = surface.locator('.geofence-map-tile').first();
    const cdp: E2e_SetupWizard_Cdp = (browserName === 'chromium') ? await mobile.context().newCDPSession(mobile) : null;

    /**
     * Setup Wizard - Move Touches.
     *
     * Chromium receives trusted multi-touch input through CDP. WebKit has
     * no equivalent Playwright API, so it receives synthetic pointer events.
     *
     * @returns {Promise<void>}
     *
     * @since 1.0.0
     */
    const moveTouches: E2e_SetupWizard_MoveTouches = async (x, y, midGesture, twoFingers = true) => {
      const start: E2e_SetupWizard_TouchPoints = [
        {
          id: 1,
          x,
          y,
        },
        {
          id: 2,
          x: x + 40,
          y,
        },
      ];
      const middle: E2e_SetupWizard_TouchPoints = [
        {
          id: 1,
          x: x - 12,
          y,
        },
        {
          id: 2,
          x: x + 55,
          y,
        },
      ];
      const end: E2e_SetupWizard_TouchPoints = [
        {
          id: 1,
          x: x - 15,
          y,
        },
        {
          id: 2,
          x: x + 65,
          y,
        },
      ];

      if (twoFingers === false) {
        start.pop();

        middle.pop();

        end.pop();
      }

      if (cdp !== null) {
        await cdp.send('Input.dispatchTouchEvent', {
          touchPoints: start,
          type: 'touchStart',
        });

        await cdp.send('Input.dispatchTouchEvent', {
          touchPoints: middle,
          type: 'touchMove',
        });

        await midGesture();

        await cdp.send('Input.dispatchTouchEvent', {
          touchPoints: end,
          type: 'touchMove',
        });

        await cdp.send('Input.dispatchTouchEvent', {
          touchPoints: [],
          type: 'touchEnd',
        });

        return;
      }

      for (const step of [
        [
          'pointerdown',
          start,
        ],
        [
          'pointermove',
          middle,
        ],
        [
          'pointermove',
          end,
        ],
        [
          'pointerup',
          end,
        ],
      ] as const) {
        if (step[0] === 'pointermove' && step[1] === end) {
          await midGesture();
        }

        for (const contact of step[1]) {
          await mobile.evaluate(({ event, point }) => {
            const element: E2e_SetupWizard_Hit = document.elementFromPoint(point['x'], point['y']);

            if (element !== null) {
              element.dispatchEvent(new PointerEvent(event, {
                bubbles: true,
                button: 0,
                buttons: (event === 'pointerup') ? 0 : 1,
                clientX: point['x'],
                clientY: point['y'],
                pointerId: point['id'],
                pointerType: 'touch',
              }));
            }

            return;
          }, {
            event: step[0],
            point: contact,
          });
        }
      }

      return;
    };

    await mobile.getByRole('button', { name: 'Custom polygon' }).tap();

    await surface.scrollIntoViewIfNeeded();

    await expect(surface.locator('img[src^="/api/v1/office/map/tiles/4/"]').first()).toBeVisible();

    await mobile.getByRole('button', { name: 'Zoom in' }).tap();

    await expect(surface.locator('img[src^="/api/v1/office/map/tiles/5/"]').first()).toBeVisible();

    await mobile.getByRole('button', { name: 'Zoom out' }).tap();

    await expect(surface.locator('img[src^="/api/v1/office/map/tiles/4/"]').first()).toBeVisible();

    await expect.soft(mobile.getByText('0 corners (need 3+)')).toBeVisible({ timeout: 1000 });

    const bounds: E2e_SetupWizard_Bounds = await surface.boundingBox();

    if (bounds === null) {
      throw new Error('Map is unavailable.');
    }

    const x: E2e_SetupWizard_Number = Math.round(bounds['x'] + (bounds['width'] / 3));
    const y: E2e_SetupWizard_Number = Math.round(bounds['y'] + (bounds['height'] / 2));

    await moveTouches(x, y, async () => {
      await expect.soft.poll(async () => {
        const box: E2e_SetupWizard_Bounds = await tile.boundingBox();

        return (box === null) ? 0 : box['width'];
      }, { timeout: 1000 }).toBeGreaterThan(300);

      return;
    });

    await expect.soft(surface.locator('img[src^="/api/v1/office/map/tiles/5/"]').first()).toBeVisible({ timeout: 1000 });

    await expect.soft(mobile.getByText('0 corners (need 3+)')).toBeVisible({ timeout: 1000 });

    await mobile.touchscreen.tap(x, y);

    await mobile.touchscreen.tap(x, y);

    await expect.soft(surface.locator('img[src^="/api/v1/office/map/tiles/6/"]').first()).toBeVisible({ timeout: 1000 });

    await expect.soft(mobile.getByText('0 corners (need 3+)')).toBeVisible({ timeout: 1000 });

    await mobile.touchscreen.tap(x + 55, y);

    await expect.soft(mobile.getByText('1 corners (need 3+)')).toBeVisible({ timeout: 1000 });

    await mobile.touchscreen.tap(x, y);

    await moveTouches(x, y, () => Promise.resolve(), false);

    await mobile.touchscreen.tap(x - 30, y);

    await mobile.touchscreen.tap(x + 30, y);

    await expect.soft(surface.locator('svg circle')).toHaveCount(3, { timeout: 1000 });

    await mobile.getByRole('button', {
      exact: true,
      name: 'Circle',
    }).tap();

    await surface.scrollIntoViewIfNeeded();

    const circleBounds: E2e_SetupWizard_Bounds = await surface.boundingBox();

    if (circleBounds === null) {
      throw new Error('Circle map is unavailable.');
    }

    const pinX: E2e_SetupWizard_Number = Math.round(circleBounds['x'] + (circleBounds['width'] / 3));
    const pinY: E2e_SetupWizard_Number = Math.round(circleBounds['y'] + (circleBounds['height'] / 2));
    const pin: E2e_SetupWizard_Locator = surface.locator('circle[r="7"]');

    await mobile.touchscreen.tap(pinX, pinY);

    await expect(pin).toBeVisible();

    const pinBefore: E2e_SetupWizard_Number = Number(await pin.getAttribute('cx'));

    await moveTouches(pinX, pinY, () => Promise.resolve());

    // Finger separation doubles and the midpoint moves 5 px to the right.
    await expect.soft.poll(async () => Math.abs(Number(await pin.getAttribute('cx')) - pinBefore + 15), { timeout: 1000 }).toBeLessThan(2);

    await moveTouches(pinX - 15, pinY, async () => {
      await expect.soft.poll(async () => Math.abs(Number(await pin.getAttribute('cx')) - pinBefore + 27), { timeout: 1000 }).toBeLessThan(2);

      return;
    }, false);

    await expect.soft.poll(async () => Math.abs(Number(await pin.getAttribute('cx')) - pinBefore + 30), { timeout: 1000 }).toBeLessThan(2);
  } finally {
    await mobile.context().close();
  }

  return;
};

/**
 * Setup Wizard - Five-step Guided Setup Wizard.
 *
 * Verifies wizard launch after admin creation, validation, reload resume at
 * the first incomplete step, completion check-in link, and completed-install login.
 *
 * @since 1.0.0
 */
test('Five-step guided setup wizard', async ({ browser, browserName, page }) => {
  const directory: E2e_SetupWizard_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-setup-wizard-'));
  const clock: E2e_SetupWizard_Clock = createFakeClock('2026-12-28T14:00:00.000Z');
  const records: E2e_SetupWizard_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_SetupWizard_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_SetupWizard_Server = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const setupCode: E2e_SetupWizard_SetupCode = prepareFirstAdminSetupCode(records, clock) ?? '';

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

    const address: E2e_SetupWizard_Address = server.address();

    if (address === null || typeof address === 'string') {
      throw new Error('E2E server port missing.');
    }

    const baseUrl: E2e_SetupWizard_BaseUrl = `http://localhost:${String(address['port'])}`;

    await mockOfficeMap(page);

    // 1. Fresh install: creating the first admin opens the guided setup wizard at Step 1.
    await page.goto(baseUrl);

    await page.fill('#first-admin-code', setupCode);

    await page.fill('#first-admin-signin', 'wizard-admin');

    await page.fill('#first-admin-password', 'correct-horse-battery');

    await page.fill('#first-admin-confirm', 'correct-horse-battery');

    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page.getByRole('heading', { name: 'Company and time zone' })).toBeVisible();

    await expect(page.getByText('Step 1 of 4')).toBeVisible();

    await expectWizardToFit(page, 'Company and time zone');

    // Validation on Step 1 prevents advancing without required fields.
    await page.getByRole('button', { name: 'Save and continue' }).click();

    await expect(page.getByRole('alert').first()).toBeVisible();

    await expect(page.getByRole('heading', { name: 'Company and time zone' })).toBeVisible();

    await page.fill('#wizard-company-name', 'Acme Workshop');

    await page.click('#wizard-time-zone');

    await page.getByRole('option', { name: 'Central Time (CT)' }).click();

    await page.getByRole('button', { name: 'Save and continue' }).click();

    // 2. Step 2: Pay period validation and save.
    await expect(page.getByRole('heading', { name: 'Pay period' })).toBeVisible();

    await expect(page.getByText('Step 2 of 4')).toBeVisible();

    await expectWizardToFit(page, 'Pay period');

    await page.getByRole('button', { name: 'Save and continue' }).click();

    await expect(page.getByRole('alert').first()).toBeVisible();

    await page.fill('#wizard-pay-period-anchor', '2026-12-20');

    await page.getByRole('button', { name: 'Save and continue' }).click();

    // 3. Step 3: Office location and radius — reload should resume at Step 3 and preserve prior settings.
    await expect(page.getByRole('heading', { name: 'Office location and radius' })).toBeVisible();

    await expect(page.getByText('Step 3 of 4')).toBeVisible();

    await page.reload();

    await expect(page.getByRole('heading', { name: 'Office location and radius' })).toBeVisible();

    await expect(page.getByText('Step 3 of 4')).toBeVisible();

    // Stepping back reuses saved settings.
    await page.getByRole('button', { name: 'Back' }).click();

    await expect(page.locator('#wizard-pay-period-anchor')).toHaveValue('2026-12-20');

    await page.getByRole('button', { name: 'Back' }).click();

    await expect(page.locator('#wizard-company-name')).toHaveValue('Acme Workshop');

    await page.reload();

    await expect(page.getByRole('heading', { name: 'Office location and radius' })).toBeVisible();

    await expect(page.getByText('Manual coordinates', { exact: true })).toHaveCount(0);

    await expect(page.locator('#wizard-office-latitude, #wizard-office-longitude, #wizard-office-radius')).toHaveCount(0);

    if (browserName !== 'firefox') {
      await exerciseMapTouch(browser, page, baseUrl, browserName);
    }

    await expectWizardToFit(page, 'Office location and radius');

    await page.getByRole('button', { name: 'Save and continue' }).click();

    await expect(page.getByText('Place a pin on the map.')).toBeVisible();

    await page.fill('#wizard-office-name', 'Main Office');

    await page.locator('.geofence-map-surface').click();

    await expect(page.getByText('Place a pin on the map.')).toHaveCount(0);

    await page.getByRole('textbox', { name: 'Search office address' }).fill('Test Office');

    await page.getByRole('button', {
      exact: true,
      name: 'Search',
    }).click();

    await page.getByRole('button', {
      exact: true,
      name: 'Test Office',
    }).click();

    await page.getByRole('button', {
      exact: true,
      name: '300 m',
    }).click();

    const radiusSlider: E2e_SetupWizard_Locator = page.getByRole('slider', { name: 'Office radius slider' });

    await expect(radiusSlider).toHaveValue('300');

    await radiusSlider.press('ArrowRight');

    await expect(radiusSlider).toHaveValue('305');

    await page.getByRole('button', { name: 'Save and continue' }).click();

    // 4. Step 4: Publish staff notice validation and publish.
    await expect(page.getByRole('heading', { name: 'Publish staff notice' })).toBeVisible();

    await expect(page.getByText('Step 4 of 4')).toBeVisible();

    const savedOffice: E2e_SetupWizard_ApiResponse = await page.request.get(`${baseUrl}/api/v1/office`);

    await expect(savedOffice).toBeOK();

    expect(await savedOffice.json()).toMatchObject({
      office: {
        latitude: 30,
        longitude: -95,
        radiusM: 305,
      },
    });

    await expect(page.getByText(adminNotLegalAdviceBanner, { exact: true })).toHaveCount(0);

    await expect(page.locator('.setup-wizard .banner-info')).toHaveCount(0);

    await expect(page.getByLabel('Privacy contact')).toBeVisible();

    await expect(page.getByLabel('Timesheet contact')).toBeVisible();

    await expect(page.getByLabel('Alternative check-in option (optional)')).toBeVisible();

    await expect(page.getByLabel('Proxy or tunnel service (optional)')).toBeVisible();

    await expect(page.getByText('Leave blank if staff use their own phone, or describe an alternative like a front-desk tablet.')).toBeVisible();

    await expect(page.getByText('Leave blank if staff connect directly to this server, or name a service like Cloudflare if traffic passes through one.')).toBeVisible();

    const step5Preview: E2e_SetupWizard_Locator = page.locator('.wizard-notice-preview-box');

    await expect(step5Preview).toBeVisible();

    expect(
      await step5Preview.evaluate((element) => element.scrollHeight > element.clientHeight),
      'Step 5 notice preview should be scrollable',
    ).toBe(true);

    expect(
      await step5Preview.evaluate((element) => element.scrollWidth - element.clientWidth),
      'Step 5 notice preview should have zero horizontal overflow',
    ).toBeLessThanOrEqual(0);

    await expectWizardToFit(page, 'Publish staff notice');

    await page.getByRole('button', { name: 'Publish staff notice' }).click();

    await expect(page.getByRole('alert').first()).toBeVisible();

    await expect(page.getByRole('dialog')).toHaveCount(0);

    await page.fill('#wizard-privacy-contact', 'privacy@example.com');

    await expect(step5Preview).toContainText('privacy@example.com');

    await page.fill('#wizard-timesheet-contact', 'payroll@example.com');

    await expect(step5Preview).toContainText('payroll@example.com');

    await page.fill('#wizard-fallback-device', 'Use the front-desk tablet.');

    await expect(step5Preview).toContainText('Device option: Use the front-desk tablet.');

    await page.fill('#wizard-fallback-device', '');

    await expect(step5Preview).not.toContainText('Device option:');

    await page.click('#wizard-backup-option');

    await expectWizardToFit(page, 'Publish staff notice with backup menu open');

    await page.getByRole('option', { name: 'Option A: Photos and locations excluded from long-term backups (recommended)' }).click();

    await expect(step5Preview).toContainText('not copied into our long-term backups');

    await expectWizardToFit(page, 'Publish staff notice with backup option selected');

    await page.getByRole('button', { name: 'Publish staff notice' }).click();

    const step5DisclaimerDialog: E2e_SetupWizard_Locator = page.getByRole('dialog', { name: 'Before publishing this template' });

    await expect(step5DisclaimerDialog).toBeVisible();

    await expect(step5DisclaimerDialog).toHaveAttribute('aria-modal', 'true');

    await expect(step5DisclaimerDialog.locator('.dialog-message')).toHaveText(adminNotLegalAdviceBanner.split('\n\n'));

    await expect(step5DisclaimerDialog).not.toContainText('Not Legal Advice:');

    await expect(step5DisclaimerDialog.locator('.banner, .banner-info')).toHaveCount(0);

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
        `Step 5 disclaimer modal at ${String(width)} px should have zero horizontal overflow`,
      ).toBeLessThanOrEqual(0);

      expect(
        await step5DisclaimerDialog.evaluate((element) => element.scrollWidth - element.clientWidth),
        `Step 5 disclaimer dialog box at ${String(width)} px should have zero horizontal overflow`,
      ).toBeLessThanOrEqual(0);
    }

    // Cancel closes the modal without publishing.
    await step5DisclaimerDialog.getByRole('button', { name: 'Cancel' }).click();

    await expect(step5DisclaimerDialog).toHaveCount(0);

    await expect(page.getByRole('heading', { name: 'Publish staff notice' })).toBeVisible();

    // Escape also closes the modal without publishing.
    await page.getByRole('button', { name: 'Publish staff notice' }).click();

    await expect(step5DisclaimerDialog).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(step5DisclaimerDialog).toHaveCount(0);

    // Acknowledge and publish persists acknowledgment and publishes the staff notice.
    await page.getByRole('button', { name: 'Publish staff notice' }).click();

    await expect(step5DisclaimerDialog).toBeVisible();

    await step5DisclaimerDialog.getByRole('button', { name: 'Acknowledge and publish' }).click();

    await expect(step5DisclaimerDialog).toHaveCount(0);

    // 6. Completion screen shows staff check-in link, then opens console.
    await expect(page.getByRole('heading', { name: 'Setup complete' })).toBeVisible();

    await expect(page.getByRole('link', { name: `${baseUrl}/checkin` })).toHaveAttribute('href', `${baseUrl}/checkin`);

    await page.getByRole('button', { name: 'Open console' }).click();

    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();

    // Check staff card widths with a new employee and a clean browser session.
    await page.getByRole('button', { name: 'Settings' }).click();

    // Acknowledging in Step 5 means Settings -> Staff notice never re-shows the disclaimer modal.
    await page.locator('.app-sidebar').getByRole('button', { name: 'Staff notice' }).click();

    await expect(page.getByRole('textbox', { name: 'Notice template (Markdown)' })).toBeVisible();

    await expect(page.getByRole('dialog')).toHaveCount(0);

    await expect(page.getByRole('button', { name: 'Acknowledge and continue' })).toHaveCount(0);

    await page.locator('.app-sidebar').getByRole('button', { name: 'People' }).click();

    await page.getByRole('button', { name: 'Add person' }).click();

    await page.locator('#add-person-first').fill('Sam');

    await page.locator('#add-person-last').fill('Rivera');

    await page.locator('#add-person-checkin-name').fill('Sam Rivera');

    await page.locator('#add-person-pin').fill('4829');

    await page.getByRole('dialog', { name: 'Add person' }).getByRole('button', { name: 'Add person' }).click();

    await expect(page.getByText('Sam Rivera', { exact: true })).toBeVisible();

    const staffPage: E2e_SetupWizard_Page = await browser.newPage({
      viewport: {
        height: 800,
        width: 1280,
      },
    });

    try {
      await staffPage.goto(`${baseUrl}/checkin`);

      await expect(staffPage.locator('#checkin-pin')).toBeVisible();

      await expect(staffPage.locator('.auth-card')).toHaveCSS('width', '400px');

      await staffPage.locator('#checkin-name').fill('Sam Rivera');

      await staffPage.locator('#checkin-pin').fill('4829');

      await staffPage.getByRole('button', { name: 'Continue' }).click();

      await expect(staffPage.getByRole('heading', { name: 'Before you clock in' })).toBeVisible();

      await expect(staffPage.locator('.auth-heading p')).toHaveText('Hi Sam Rivera, please read and acknowledge this notice to continue.');

      await expect(staffPage.locator('.auth-heading')).not.toContainText('Version ');

      await expect(staffPage.locator('.auth-card')).toHaveCSS('width', '640px');
    } finally {
      await staffPage.context().close();
    }

    // 7. Existing completed install: signing in on a fresh browser goes straight to console.
    const completedBrowserPage: E2e_SetupWizard_Page = await browser.newPage({
      viewport: {
        height: 800,
        width: 1280,
      },
    });

    try {
      await completedBrowserPage.goto(baseUrl);

      await expect(completedBrowserPage.locator('#sign-in-name')).toBeVisible();

      await expect(completedBrowserPage.locator('.auth-card')).toHaveCSS('width', '368px');

      await completedBrowserPage.fill('#sign-in-name', 'wizard-admin');

      await completedBrowserPage.fill('#sign-in-password', 'correct-horse-battery');

      await completedBrowserPage.getByRole('button', {
        exact: true,
        name: 'Sign in',
      }).click();

      await expect(completedBrowserPage.getByRole('navigation', { name: 'Main' })).toBeVisible();

      await expect(completedBrowserPage.getByRole('heading', { name: 'Company and time zone' })).toHaveCount(0);
    } finally {
      await completedBrowserPage.context().close();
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
