import { once } from 'node:events';
import {
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import {
  join,
  resolve,
} from 'node:path';

import {
  expect,
  test,
} from '@playwright/test';
import jpeg from 'jpeg-js';

import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { createFakeClock } from '../src/lib/clock.js';
import { Runner as Database } from '../src/lib/database.js';
import { publishStaffNotice } from '../src/lib/notice.js';
import { updateOfficeLocation } from '../src/lib/office.js';
import {
  createPerson,
  setPersonPin,
  updatePerson,
} from '../src/lib/people.js';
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
  E2e_CheckinLocation_ActorContext,
  E2e_CheckinLocation_Address,
  E2e_CheckinLocation_BaseUrl,
  E2e_CheckinLocation_Canvas,
  E2e_CheckinLocation_CanvasContext,
  E2e_CheckinLocation_Clock,
  E2e_CheckinLocation_Database,
  E2e_CheckinLocation_Directory,
  E2e_CheckinLocation_FakeGeolocation,
  E2e_CheckinLocation_FakeStreamFn,
  E2e_CheckinLocation_GeoMode,
  E2e_CheckinLocation_Number,
  E2e_CheckinLocation_NumberAsync,
  E2e_CheckinLocation_Page,
  E2e_CheckinLocation_Person,
  E2e_CheckinLocation_PunchPayload,
  E2e_CheckinLocation_PunchPayloads,
  E2e_CheckinLocation_PunchRow,
  E2e_CheckinLocation_ReviewRow,
  E2e_CheckinLocation_Server,
  E2e_CheckinLocation_String,
  E2e_CheckinLocation_VoidAsync,
  E2e_CheckinLocationTest_CreateUrl,
  E2e_CheckinLocationTest_FirstTile,
  E2e_CheckinLocationTest_Map,
  E2e_CheckinLocationTest_MapBlobUrls,
  E2e_CheckinLocationTest_RevokeUrl,
  E2e_CheckinLocationTest_Stream,
  E2e_CheckinLocationTest_TileAddress,
  E2e_CheckinLocationTest_TileImage,
  E2e_CheckinLocationTest_TileRequestHeaders,
  E2e_CheckinLocationTest_TileResponse,
} from '../src/types/e2e/checkin-location.test.d.ts';

/**
 * Checkin Location - Staff Check-in Location Capture Step And Capture Modes.
 *
 * Verifies the /checkin location explanation screen, click-gated geolocation
 * capture, photo progression, setting and exemption skips, and failure rules.
 *
 * @since 1.0.0
 */
test('Staff check-in location capture step and capture modes', async ({ page }) => {
  const directory: E2e_CheckinLocation_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-e2e-checkin-location-'));
  const clock: E2e_CheckinLocation_Clock = createFakeClock('2026-12-28T14:00:00.000Z');
  const records: E2e_CheckinLocation_Database = new Database(join(directory, 'records.sqlite'));
  const evidence: E2e_CheckinLocation_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });
  let server: E2e_CheckinLocation_Server = undefined;
  let tileServer: E2e_CheckinLocation_Server = undefined;

  try {
    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records, { developmentDefaults: true });

    const admin: E2e_CheckinLocation_Person = createUser(records, {
      displayName: 'Ada Admin',
      role: 'admin',
      username: 'ada-admin',
    }, {
      actorId: 0,
      actorLabel: 'Setup',
      clock,
    });
    const actorContext: E2e_CheckinLocation_ActorContext = {
      actorId: admin['id'],
      actorLabel: 'Ada Admin',
      clock,
    };

    updateSettings(records, {
      company_name: 'Acme Workshop',
      notice_backup_option: 'A',
      notice_fallback_device_info: 'Ask your manager for an alternative.',
      pay_period_anchor_date: '2026-12-20',
      pay_period_type: 'biweekly',
      privacy_contact: 'hr@example.com',
      require_location: true,
      require_photo: true,
      time_zone: 'America/Chicago',
    }, actorContext);

    updateOfficeLocation(records, {
      latitude: 41.8781,
      longitude: -87.6298,
      name: 'Main Office',
      radiusM: 200,
    }, actorContext);

    publishStaffNotice(records, evidence, actorContext);

    const standardPerson: E2e_CheckinLocation_Person = createPerson(records, {
      checkinName: 'Sam Rivera',
      firstName: 'Sam',
      lastName: 'Rivera',
    }, actorContext);
    const locationExemptPerson: E2e_CheckinLocation_Person = createPerson(records, {
      checkinName: 'Lee Exempt',
      firstName: 'Lee',
      lastName: 'Exempt',
    }, actorContext);
    const photoExemptPerson: E2e_CheckinLocation_Person = createPerson(records, {
      checkinName: 'Pat NoPhoto',
      firstName: 'Pat',
      lastName: 'NoPhoto',
    }, actorContext);
    const noticeSkipPerson: E2e_CheckinLocation_Person = createPerson(records, {
      checkinName: 'Kim SkipNotice',
      firstName: 'Kim',
      lastName: 'SkipNotice',
    }, actorContext);

    await setPersonPin(records, standardPerson['id'], '1111', actorContext);

    await setPersonPin(records, locationExemptPerson['id'], '2222', actorContext);

    await setPersonPin(records, photoExemptPerson['id'], '3333', actorContext);

    await setPersonPin(records, noticeSkipPerson['id'], '4444', actorContext);

    updatePerson(records, locationExemptPerson['id'], {
      exemptionReason: 'accommodation',
      locationExempt: true,
      photoExempt: false,
    }, actorContext);

    updatePerson(records, photoExemptPerson['id'], {
      exemptionReason: 'accommodation',
      locationExempt: false,
      photoExempt: true,
    }, actorContext);

    const tileImage: E2e_CheckinLocationTest_TileImage = jpeg.encode({
      data: Buffer.from([
        60,
        120,
        180,
        255,
      ]),
      height: 1,
      width: 1,
    }, 80).data;
    tileServer = createServer((_request, response) => {
      response.writeHead(200, { 'Content-Type': 'image/jpeg' }).end(tileImage);

      return;
    }).listen(0, '127.0.0.1');
    await once(tileServer, 'listening');

    const tileAddress: E2e_CheckinLocationTest_TileAddress = tileServer.address();

    if (tileAddress === null || typeof tileAddress === 'string') {
      throw new Error('Test tile server port missing.');
    }

    server = createApp({
      clock,
      config: loadConfig({
        CLOCKATOO_MAP_TILES_URL: `http://127.0.0.1:${tileAddress.port}/{z}/{x}/{y}.jpg`,
        BIND_ADDRESS: '127.0.0.1',
        TRUSTED_PROXIES: '127.0.0.1',
      }),
      evidence,
      records,
      webRoot: process.env['CLOCKATOO_E2E_WEB_ROOT'] ?? resolve(process.cwd(), 'build/web'),
    }).listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: E2e_CheckinLocation_Address = server.address();

    if (address === null || typeof address === 'string') {
      throw new Error('E2E server port missing.');
    }

    const baseUrl: E2e_CheckinLocation_BaseUrl = `http://localhost:${String(address['port'])}`;
    const punchPayloads: E2e_CheckinLocation_PunchPayloads = [];

    page.on('request', (request) => {
      if (request.url().endsWith('/api/v1/checkin/punch') === true && request.method() === 'POST') {
        const body: E2e_CheckinLocation_PunchPayload = request.postDataJSON() as E2e_CheckinLocation_PunchPayload;

        punchPayloads.push(body);
      }

      return;
    });

    // Install deterministic browser geolocation + camera stubs so tests can assert
    // exact call timing (zero calls before Record location) and failure modes.
    await page.addInitScript(() => {
      Reflect.set(window, '__geoCalls', 0);

      Reflect.set(window, '__cameraCalls', 0);
      const mapBlobUrls: E2e_CheckinLocationTest_MapBlobUrls = new Set<string>();
      const createUrl: E2e_CheckinLocationTest_CreateUrl = window['URL'].createObjectURL;
      const revokeUrl: E2e_CheckinLocationTest_RevokeUrl = window['URL'].revokeObjectURL;

      Reflect.set(window, '__mapBlobUrls', mapBlobUrls);
      Reflect.set(window, '__mapBlobUrlsCreated', 0);
      Reflect.set(URL, 'createObjectURL', (blob: Blob) => {
        const url: E2e_CheckinLocation_BaseUrl = createUrl.call(URL, blob);

        mapBlobUrls.add(url);

        Reflect.set(window, '__mapBlobUrlsCreated', Number(Reflect.get(window, '__mapBlobUrlsCreated')) + 1);

        return url;
      });
      Reflect.set(URL, 'revokeObjectURL', (url: E2e_CheckinLocation_BaseUrl) => {
        mapBlobUrls.delete(url);

        revokeUrl.call(URL, url);

        return;
      });

      Reflect.set(window, '__geoMode', 'captured');

      const fakeGeolocation: E2e_CheckinLocation_FakeGeolocation = {
        getCurrentPosition: (success, error) => {
          Reflect.set(window, '__geoCalls', Number(Reflect.get(window, '__geoCalls') ?? 0) + 1);

          const mode: E2e_CheckinLocation_String = String(Reflect.get(window, '__geoMode') ?? 'captured');

          if (mode === 'blocked') {
            error({
              code: 1,
              message: 'Permission denied',
            });

            return;
          }

          if (mode === 'failed') {
            error({
              code: 2,
              message: 'Position unavailable',
            });

            return;
          }

          success({
            coords: {
              accuracy: 15,
              latitude: 41.8781,
              longitude: -87.6298,
            },
          });

          return;
        },
      };

      Object.defineProperty(window['navigator'], 'geolocation', {
        configurable: true,
        value: fakeGeolocation,
      });

      /**
       * Checkin Location - Fake Stream.
       *
       * Creates a deterministic canvas MediaStream so photo capture works
       * identically across headless browsers without hardware cameras.
       *
       * @returns {MediaStream}
       *
       * @since 1.0.0
       */
      const fakeStream: E2e_CheckinLocation_FakeStreamFn = () => {
        const canvas: E2e_CheckinLocation_Canvas = document.createElement('canvas');

        Reflect.set(canvas, 'width', 640);

        Reflect.set(canvas, 'height', 480);

        const ctx: E2e_CheckinLocation_CanvasContext = canvas.getContext('2d');

        if (ctx !== null) {
          Reflect.set(ctx, 'fillStyle', '#336699');

          ctx.fillRect(0, 0, 640, 480);
        }

        const stream: E2e_CheckinLocationTest_Stream = canvas.captureStream(10);
        const timer: E2e_CheckinLocation_Number = window.setInterval(() => {
          if (stream.getVideoTracks().every((track) => track.readyState === 'ended') === true) {
            window.clearInterval(timer);

            return;
          }

          if (ctx !== null) {
            ctx.fillRect(0, 0, 640, 480);
          }

          return;
        }, 100);

        return stream;
      };

      Object.defineProperty(window['navigator'], 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: () => {
            Reflect.set(window, '__cameraCalls', Number(Reflect.get(window, '__cameraCalls')) + 1);

            return Promise.resolve(fakeStream());
          },
        },
      });

      return;
    });

    await page.goto(`${baseUrl}/checkin`);

    expect(await page.evaluate(() => window['isSecureContext'])).toBe(true);

    // 1. Both location and photo enabled: explanation screen first, no geo before click,
    //    capture result shown, then progresses to photo.
    await enterPin(page, 'Sam Rivera', '1111');

    await page.getByRole('button', { name: 'I\'ve read this' }).click();

    await expect(page.getByRole('button', { name: 'Clock in' })).toBeDisabled();

    await expect(page.getByRole('heading', {
      name: 'Photo',
      exact: true,
    })).toBeVisible();

    await expect(page.getByRole('heading', { name: 'Record your location' })).toBeVisible();

    await expect(page.getByRole('button', { name: 'Record location' })).toBeVisible();

    expect(await getGeoCalls(page)).toBe(0);

    const tileResponse: E2e_CheckinLocationTest_TileResponse = page.waitForResponse((response) => response.url().includes('/api/v1/checkin/map/tiles/'));

    await page.getByRole('button', { name: 'Record location' }).click();

    const firstTile: E2e_CheckinLocationTest_FirstTile = await tileResponse;
    const tileRequestHeaders: E2e_CheckinLocationTest_TileRequestHeaders = await firstTile.request().allHeaders();

    expect(firstTile.status()).toBe(200);

    expect(new URL(firstTile.url()).search).toBe('');

    expect(tileRequestHeaders['x-checkin-token']).toBeTruthy();

    expect(tileRequestHeaders['cookie']).toBeUndefined();

    expect(await getGeoCalls(page)).toBe(1);

    await expect(page.getByText('Location captured.')).toBeVisible();

    await expect(page.getByRole('img', { name: 'Location diagram' })).toBeVisible();

    await expect(page.getByText('Inside office area')).toBeVisible();

    await expect(page.locator('.checkin-map svg image[href^="blob:"]')).toHaveCount(4);

    await expect(page.getByText('© OpenStreetMap contributors')).toBeVisible();

    expect(punchPayloads).toHaveLength(0);

    await page.getByRole('button', { name: 'Open camera' }).click();

    await expect(page.getByRole('button', { name: 'Take photo' })).toBeVisible();

    await page.getByRole('button', { name: 'Take photo' }).click();

    await expect(page.getByRole('img', { name: 'Captured check-in preview' })).toBeVisible();

    await expect(page.locator('video')).toHaveCount(0);

    await expect(page.getByRole('button', { name: 'Retake photo' })).toBeVisible();

    for (const width of [
      1280,
      375,
      320,
    ]) {
      await page.setViewportSize({
        height: 800,
        width,
      });

      const map: E2e_CheckinLocationTest_Map = await page.getByRole('region', { name: 'Record your location' }).boundingBox();
      const photoCard: E2e_CheckinLocationTest_Map = await page.getByRole('region', {
        name: 'Photo',
        exact: true,
      }).boundingBox();
      const submit: E2e_CheckinLocationTest_Map = await page.getByRole('button', { name: 'Clock in' }).boundingBox();

      if (map === null
        || photoCard === null
        || submit === null) {
        throw new Error('Location, photo, and punch controls must share one screen.');
      }

      expect(map['y'] + map['height']).toBeLessThan(photoCard['y']);

      expect(photoCard['y'] + photoCard['height']).toBeLessThan(submit['y']);

      expect(photoCard['x'] + photoCard['width']).toBeLessThanOrEqual(width);
    }

    await page.route('**/api/v1/checkin/punch', (route) => route.abort('failed'), { times: 1 });

    await page.getByRole('button', { name: 'Clock in' }).click();

    await expect(page.getByRole('alert')).toContainText('Could not reach the time clock server');

    await expect(page.getByRole('img', { name: 'Captured check-in preview' })).toBeVisible();

    await expect(page.locator('video')).toHaveCount(0);

    await page.getByRole('button', { name: 'Clock in' }).click();

    await expect(page.getByRole('heading', { name: 'Clocked in at' })).toBeVisible();

    expect(await page.evaluate(() => Reflect.get(window, '__mapBlobUrls').size)).toBe(0);

    await page.route('**/api/v1/checkin/map/tiles/**', (route) => route.abort('internetdisconnected'));

    expect(punchPayloads.at(-1)).toMatchObject({
      locationStatus: 'captured',
      photoStatus: 'captured',
    });

    expect(latestPunchRow(records, standardPerson['id'])).toMatchObject({
      kind: 'in',
      location_result: 'inside',
      photo_result: 'captured',
    });

    await page.getByRole('button', { name: 'Done' }).click();

    // 2. Location-only (require_location=true, require_photo=false):
    //    location screen shown, geo only on click, photo screen skipped.
    clock.advanceMilliseconds(10 * 60 * 1000);

    updateSettings(records, {
      require_location: true,
      require_photo: false,
    }, actorContext);

    await resetGeoState(page, 'captured');

    await enterPin(page, 'Sam Rivera', '1111');

    await expect(page.getByRole('button', { name: 'Clock out' })).toBeDisabled();

    await expect(page.getByRole('button', { name: 'Record location' })).toBeVisible();

    expect(await getGeoCalls(page)).toBe(0);

    await page.getByRole('button', { name: 'Record location' }).click();

    expect(await getGeoCalls(page)).toBe(1);

    await expect(page.getByText('Location captured.')).toBeVisible();

    await expect(page.getByRole('img', { name: 'Location diagram' })).toBeVisible();

    await expect(page.locator('.checkin-map svg image')).toHaveCount(0);

    // A corrupt raster can return HTTP 200. The SVG overlay should survive the
    // browser's decode error and release every object URL from this tile batch.
    const blobCountBeforeRetry: E2e_CheckinLocation_Number = await page.evaluate(() => Number(Reflect.get(window, '__mapBlobUrlsCreated')));

    await page.unroute('**/api/v1/checkin/map/tiles/**');

    await page.route('**/api/v1/checkin/map/tiles/**', (route) => route.fulfill({
      body: 'invalid raster image',
      contentType: 'image/jpeg',
    }));

    await page.getByRole('button', { name: 'Retry location' }).click();

    await expect.poll(async () => page.evaluate(() => Number(Reflect.get(window, '__mapBlobUrlsCreated')))).toBeGreaterThanOrEqual(blobCountBeforeRetry + 4);

    await expect.poll(async () => page.evaluate(() => Reflect.get(window, '__mapBlobUrls').size)).toBe(0);

    await expect(page.getByRole('img', { name: 'Location diagram' })).toBeVisible();

    await expect(page.locator('.checkin-map svg image')).toHaveCount(0);

    await page.getByRole('button', { name: 'Clock out' }).click();

    await expect(page.getByRole('heading', { name: 'Clocked out at' })).toBeVisible();

    expect(punchPayloads.at(-1)).toMatchObject({
      locationStatus: 'captured',
      photoStatus: 'exempt',
    });

    expect(latestPunchRow(records, standardPerson['id'])).toMatchObject({
      kind: 'out',
      location_result: 'inside',
      photo_result: 'exempt',
    });

    await page.getByRole('button', { name: 'Done' }).click();

    // 3. Photo-only (require_location=false, require_photo=true):
    //    location screen skipped, zero geolocation calls, straight to photo.
    clock.advanceMilliseconds(10 * 60 * 1000);

    updateSettings(records, {
      require_location: false,
      require_photo: true,
    }, actorContext);

    await resetGeoState(page, 'captured');

    await enterPin(page, 'Sam Rivera', '1111');

    await page.getByRole('button', { name: 'Open camera' }).click();

    await expect(page.getByRole('button', { name: 'Take photo' })).toBeVisible();

    expect(await getGeoCalls(page)).toBe(0);

    await page.getByRole('button', { name: 'Take photo' }).click();

    await expect(page.getByRole('img', { name: 'Captured check-in preview' })).toBeVisible();

    await expect(page.locator('video')).toHaveCount(0);

    await expect(page.getByRole('button', { name: 'Retake photo' })).toBeVisible();

    await page.getByRole('button', { name: 'Clock in' }).click();

    await expect(page.getByRole('heading', { name: 'Clocked in at' })).toBeVisible();

    expect(punchPayloads.at(-1)).toMatchObject({
      locationStatus: 'exempt',
      photoStatus: 'captured',
    });

    expect(latestPunchRow(records, standardPerson['id'])).toMatchObject({
      kind: 'in',
      location_result: 'exempt',
      photo_result: 'captured',
    });

    await page.getByRole('button', { name: 'Done' }).click();

    // 4. Neither (require_location=false, require_photo=false):
    //    both capture screens skipped, submits immediately with zero geo calls.
    clock.advanceMilliseconds(10 * 60 * 1000);

    updateSettings(records, {
      require_location: false,
      require_photo: false,
    }, actorContext);

    await resetGeoState(page, 'captured');

    await enterPin(page, 'Sam Rivera', '1111');

    await page.getByRole('button', { name: 'Clock out' }).click();

    await expect(page.getByRole('heading', { name: 'Clocked out at' })).toBeVisible();

    expect(await getGeoCalls(page)).toBe(0);

    expect(punchPayloads.at(-1)).toMatchObject({
      locationStatus: 'exempt',
      photoStatus: 'exempt',
    });

    expect(latestPunchRow(records, standardPerson['id'])).toMatchObject({
      kind: 'out',
      location_result: 'exempt',
      photo_result: 'exempt',
    });

    await page.getByRole('button', { name: 'Done' }).click();

    // 5. Per-person exemptions with both global settings ON.
    clock.advanceMilliseconds(10 * 60 * 1000);

    updateSettings(records, {
      require_location: true,
      require_photo: true,
    }, actorContext);

    // 5a. Location-exempt employee skips location screen and goes straight to photo.
    await resetGeoState(page, 'captured');

    await enterPin(page, 'Lee Exempt', '2222');

    await page.getByRole('button', { name: 'I\'ve read this' }).click();

    await page.getByRole('button', { name: 'Open camera' }).click();

    await expect(page.getByRole('button', { name: 'Take photo' })).toBeVisible();

    expect(await getGeoCalls(page)).toBe(0);

    await page.getByRole('button', { name: 'Take photo' }).click();

    await expect(page.getByRole('img', { name: 'Captured check-in preview' })).toBeVisible();

    await expect(page.locator('video')).toHaveCount(0);

    await expect(page.getByRole('button', { name: 'Retake photo' })).toBeVisible();

    await page.getByRole('button', { name: 'Clock in' }).click();

    await expect(page.getByRole('heading', { name: 'Clocked in at' })).toBeVisible();

    expect(punchPayloads.at(-1)).toMatchObject({
      locationStatus: 'exempt',
      photoStatus: 'captured',
    });

    expect(latestPunchRow(records, locationExemptPerson['id'])).toMatchObject({
      kind: 'in',
      location_result: 'exempt',
      photo_result: 'captured',
    });

    await page.getByRole('button', { name: 'Done' }).click();

    // 5b. Photo-exempt employee sees location screen and skips photo screen.
    await resetGeoState(page, 'captured');

    await enterPin(page, 'Pat NoPhoto', '3333');

    await page.getByRole('button', { name: 'I\'ve read this' }).click();

    await expect(page.getByRole('button', { name: 'Clock in' })).toBeDisabled();

    await expect(page.getByRole('button', { name: 'Record location' })).toBeVisible();

    expect(await getGeoCalls(page)).toBe(0);

    await page.getByRole('button', { name: 'Record location' }).click();

    expect(await getGeoCalls(page)).toBe(1);

    await expect(page.getByText('Location captured.')).toBeVisible();

    await page.getByRole('button', { name: 'Clock in' }).click();

    await expect(page.getByRole('heading', { name: 'Clocked in at' })).toBeVisible();

    expect(punchPayloads.at(-1)).toMatchObject({
      locationStatus: 'captured',
      photoStatus: 'exempt',
    });

    expect(latestPunchRow(records, photoExemptPerson['id'])).toMatchObject({
      kind: 'in',
      location_result: 'inside',
      photo_result: 'exempt',
    });

    await page.getByRole('button', { name: 'Done' }).click();

    // 6. Location failure and blocked permission preserve existing capture rules.
    clock.advanceMilliseconds(10 * 60 * 1000);

    await resetGeoState(page, 'failed');

    await enterPin(page, 'Pat NoPhoto', '3333');

    await expect(page.getByRole('button', { name: 'Clock out' })).toBeDisabled();

    await expect(page.getByRole('button', { name: 'Record location' })).toBeVisible();

    await page.getByRole('button', { name: 'Record location' }).click();

    expect(await getGeoCalls(page)).toBe(1);

    await expect(page.getByText('Location could not be captured.')).toBeVisible();

    await page.getByRole('button', { name: 'Clock out' }).click();

    await expect(page.getByRole('heading', { name: 'Clocked out at' })).toBeVisible();

    expect(punchPayloads.at(-1)).toMatchObject({
      locationStatus: 'failed',
      photoStatus: 'exempt',
    });

    expect(latestPunchRow(records, photoExemptPerson['id'])).toMatchObject({
      kind: 'out',
      location_result: 'unavailable',
      photo_result: 'exempt',
    });

    await page.getByRole('button', { name: 'Done' }).click();

    clock.advanceMilliseconds(10 * 60 * 1000);

    await resetGeoState(page, 'blocked');

    await enterPin(page, 'Pat NoPhoto', '3333');

    await expect(page.getByRole('button', { name: 'Clock in' })).toBeDisabled();

    await expect(page.getByRole('button', { name: 'Record location' })).toBeVisible();

    await page.getByRole('button', { name: 'Record location' }).click();

    expect(await getGeoCalls(page)).toBe(1);

    await expect(page.getByText('Location permission was blocked.')).toBeVisible();

    await expect(page.getByRole('button', { name: 'Clock in' })).toBeDisabled();

    await expect(page.getByRole('alert')).toContainText('Check location access and try again.');

    expect(punchPayloads.at(-1)).toMatchObject({ locationStatus: 'failed' });

    await page.getByRole('button', { name: 'Start over' }).click();

    // 7. Skipping staff notice preserves existing rule: no location or photo capture.
    await resetGeoState(page, 'captured');

    await enterPin(page, 'Kim SkipNotice', '4444');

    await page.getByRole('button', { name: 'Skip for now' }).click();

    await page.getByRole('button', { name: 'Clock in' }).click();

    await expect(page.getByRole('heading', { name: 'Clocked in at' })).toBeVisible();

    expect(await getGeoCalls(page)).toBe(0);

    expect(punchPayloads.at(-1)).toMatchObject({
      locationStatus: 'exempt',
      photoStatus: 'exempt',
    });

    expect(latestPunchRow(records, noticeSkipPerson['id'])).toMatchObject({
      kind: 'in',
      location_result: 'notice_pending',
      photo_result: 'notice_pending',
    });

    const noticeReview: E2e_CheckinLocation_ReviewRow = records.get(
      'SELECT kind FROM review_items WHERE person_id = ? AND kind = \'notice_not_acknowledged\' LIMIT 1;',
      [noticeSkipPerson['id']],
    );

    expect(noticeReview).toMatchObject({ kind: 'notice_not_acknowledged' });

    // A LAN HTTP origin is simulated on loopback to keep every browser local.
    await page.addInitScript(() => {
      Object.defineProperty(window, 'isSecureContext', { value: false });

      return;
    });

    updatePerson(records, locationExemptPerson['id'], {
      exemptionReason: 'accommodation',
      geofenceOverride: 'anywhere',
      locationExempt: false,
    }, actorContext);

    clock.advanceMilliseconds(10 * 60 * 1000);

    const punchCountBeforeInsecureCheckins: E2e_CheckinLocation_Number = punchPayloads.length;

    for (const width of [
      1280,
      375,
    ]) {
      await page.setViewportSize({
        height: 800,
        width,
      });

      await page.goto(`${baseUrl}/checkin`);

      expect(await page.evaluate(() => window['isSecureContext'])).toBe(false);

      for (const scenario of [
        {
          feature: 'camera and location',
          name: 'Sam Rivera',
          pin: '1111',
          punch: 'Clock in',
        },
        {
          feature: 'camera',
          name: 'Lee Exempt',
          pin: '2222',
          punch: 'Clock out',
        },
        {
          feature: 'location',
          name: 'Pat NoPhoto',
          pin: '3333',
          punch: 'Clock in',
        },
      ]) {
        await enterPin(page, scenario['name'], scenario['pin']);

        await expect(page.getByRole('alert')).toContainText(`HTTPS is required for ${scenario['feature']} check-in`);

        await expect(page.getByRole('alert')).toContainText('ask your manager to set up HTTPS');

        await expect(page.getByRole('button', { name: scenario['punch'] })).toBeDisabled();

        await expect(page.getByRole('button', { name: 'Record location' })).toHaveCount(0);

        await expect(page.getByRole('button', { name: 'Open camera' })).toHaveCount(0);

        expect(await getGeoCalls(page)).toBe(0);

        expect(await page.evaluate(() => Number(Reflect.get(window, '__cameraCalls')))).toBe(0);

        await page.getByRole('button', { name: 'Start over' }).click();
      }
    }

    expect(punchPayloads).toHaveLength(punchCountBeforeInsecureCheckins);

    updatePerson(records, locationExemptPerson['id'], {
      exemptionReason: 'accommodation',
      photoExempt: true,
    }, actorContext);

    await enterPin(page, 'Lee Exempt', '2222');

    await expect(page.getByRole('alert')).toHaveCount(0);

    await page.getByRole('button', { name: 'Clock out' }).click();

    await expect(page.getByRole('heading', { name: 'Clocked out at' })).toBeVisible();

    expect(punchPayloads.at(-1)).toMatchObject({
      locationStatus: 'exempt',
      photoStatus: 'exempt',
    });

    await page.getByRole('button', { name: 'Done' }).click();

    updateSettings(records, {
      require_location: false,
      require_photo: false,
    }, actorContext);

    await enterPin(page, 'Sam Rivera', '1111');

    await expect(page.getByRole('alert')).toHaveCount(0);

    await page.getByRole('button', { name: 'Clock in' }).click();

    await expect(page.getByRole('heading', { name: 'Clocked in at' })).toBeVisible();

    expect(punchPayloads.at(-1)).toMatchObject({
      locationStatus: 'exempt',
      photoStatus: 'exempt',
    });

    expect(await getGeoCalls(page)).toBe(0);

    expect(await page.evaluate(() => Number(Reflect.get(window, '__cameraCalls')))).toBe(0);
  } finally {
    if (server !== undefined) {
      server.close();

      await once(server, 'close');
    }

    if (tileServer !== undefined) {
      tileServer.close();

      await once(tileServer, 'close');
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

/**
 * Checkin Location - Enter Pin.
 *
 * Enters a staff name and PIN on the standalone /checkin screen and submits
 * the form to open that staff member's check-in actions.
 *
 * @param {E2e_CheckinLocation_Page}   page - Page.
 * @param {E2e_CheckinLocation_String} name - Name.
 * @param {E2e_CheckinLocation_String} pin  - Pin.
 *
 * @returns {E2e_CheckinLocation_VoidAsync}
 *
 * @since 1.0.0
 */
async function enterPin(page: E2e_CheckinLocation_Page, name: E2e_CheckinLocation_String, pin: E2e_CheckinLocation_String): E2e_CheckinLocation_VoidAsync {
  await page.fill('#checkin-name', name);

  await page.fill('#checkin-pin', pin);

  await page.getByRole('button', { name: 'Continue' }).click();

  return;
}

/**
 * Checkin Location - Get Geo Calls.
 *
 * Reads the counter tracking how many times the stubbed browser geolocation
 * API was invoked in the active page.
 *
 * @param {E2e_CheckinLocation_Page} page - Page.
 *
 * @returns {E2e_CheckinLocation_NumberAsync}
 *
 * @since 1.0.0
 */
async function getGeoCalls(page: E2e_CheckinLocation_Page): E2e_CheckinLocation_NumberAsync {
  return page.evaluate(() => Number(Reflect.get(window, '__geoCalls') ?? 0));
}

/**
 * Checkin Location - Reset Geo State.
 *
 * Resets the browser geolocation call counter and selects the stubbed outcome
 * before starting the next check-in scenario.
 *
 * @param {E2e_CheckinLocation_Page}    page - Page.
 * @param {E2e_CheckinLocation_GeoMode} mode - Mode.
 *
 * @returns {E2e_CheckinLocation_VoidAsync}
 *
 * @since 1.0.0
 */
async function resetGeoState(page: E2e_CheckinLocation_Page, mode: E2e_CheckinLocation_GeoMode): E2e_CheckinLocation_VoidAsync {
  await page.evaluate((nextMode) => {
    Reflect.set(window, '__geoCalls', 0);

    Reflect.set(window, '__geoMode', nextMode);

    return;
  }, mode);

  return;
}

/**
 * Checkin Location - Latest Punch Row.
 *
 * Reads the most recent punch row recorded for a person in the isolated
 * SQLite database so tests can verify server-persisted statuses.
 *
 * @param {E2e_CheckinLocation_Database} records  - Records.
 * @param {E2e_CheckinLocation_Number}   personId - Person id.
 *
 * @returns {E2e_CheckinLocation_PunchRow}
 *
 * @since 1.0.0
 */
function latestPunchRow(records: E2e_CheckinLocation_Database, personId: E2e_CheckinLocation_Number): E2e_CheckinLocation_PunchRow {
  return records.get(
    'SELECT kind, location_result, photo_result FROM punches WHERE person_id = ? ORDER BY id DESC LIMIT 1;',
    [personId],
  );
}
