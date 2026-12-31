import { once } from 'node:events';
import {
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from 'vitest';

import { createApp } from '../../app.js';
import { loadConfig } from '../../config.js';
import {
  issuePhoneSignInLink,
  prepareFirstAdminSetupCode,
  redeemPhoneSignInLink,
} from '../../lib/auth.js';
import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import { Runner as Image } from '../../lib/image.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../../lib/schema.js';
import { initializeSettings } from '../../lib/settings.js';
import { createTestCard } from '../../lib/test-card.js';

import type {
  Lib_Auth_IssuePhoneSignInLink_Returns,
  Lib_Auth_RedeemPhoneSignInLink_Returns,
} from '../../types/lib/auth.d.ts';
import type {
  Tests_Routes_Punches_Routes_Address,
  Tests_Routes_Punches_Routes_ArrayBuffer,
  Tests_Routes_Punches_Routes_BaseUrl,
  Tests_Routes_Punches_Routes_Buffer,
  Tests_Routes_Punches_Routes_Clock,
  Tests_Routes_Punches_Routes_Config,
  Tests_Routes_Punches_Routes_CookieMap,
  Tests_Routes_Punches_Routes_Directory,
  Tests_Routes_Punches_Routes_Evidence,
  Tests_Routes_Punches_Routes_HeaderValue,
  Tests_Routes_Punches_Routes_Index,
  Tests_Routes_Punches_Routes_Json,
  Tests_Routes_Punches_Routes_Records,
  Tests_Routes_Punches_Routes_Response,
  Tests_Routes_Punches_Routes_Server,
  Tests_Routes_Punches_Routes_SetCookieHeaders,
  Tests_Routes_Punches_Routes_SetupCode,
} from '../../types/tests/routes/punches.test.d.ts';

/**
 * Tests - Routes - Punches - Extract Cookies.
 *
 * Updates a cookie map from Set-Cookie response headers.
 *
 * @param {Tests_Routes_Punches_Routes_Response}  response - Response.
 * @param {Tests_Routes_Punches_Routes_CookieMap} existing - Existing.
 *
 * @returns {Tests_Routes_Punches_Routes_CookieMap}
 *
 * @since 1.0.0
 */
function extractCookies(response: Tests_Routes_Punches_Routes_Response, existing: Tests_Routes_Punches_Routes_CookieMap): Tests_Routes_Punches_Routes_CookieMap {
  const next: Tests_Routes_Punches_Routes_CookieMap = { ...existing };
  const headers: Tests_Routes_Punches_Routes_SetCookieHeaders = response.headers.getSetCookie();

  for (const header of headers) {
    const firstPart: Tests_Routes_Punches_Routes_HeaderValue = header.split(';')[0] ?? '';
    const equalsIndex: Tests_Routes_Punches_Routes_Index = firstPart.indexOf('=');

    if (equalsIndex > 0) {
      Reflect.set(next, firstPart.slice(0, equalsIndex).trim(), firstPart.slice(equalsIndex + 1).trim());
    }
  }

  return next;
}

/**
 * Tests - Routes - Punches - Format Cookie Header.
 *
 * Formats a cookie jar as a single Cookie request header string.
 *
 * @param {Tests_Routes_Punches_Routes_CookieMap} cookies - Cookies.
 *
 * @returns {Tests_Routes_Punches_Routes_HeaderValue}
 *
 * @since 1.0.0
 */
function formatCookieHeader(cookies: Tests_Routes_Punches_Routes_CookieMap): Tests_Routes_Punches_Routes_HeaderValue {
  return Object.entries(cookies).map((entry) => `${entry[0]}=${entry[1]}`).join('; ');
}

/**
 * Tests - Routes - Punches - Punch Routes.
 *
 * Exercises Clock status, live JPEG punch upload with server-assigned time,
 * authenticated photo delivery with no-store headers, and Manager view logging.
 *
 * @since 1.0.0
 */
describe('punchRoutes', () => {
  let directory: Tests_Routes_Punches_Routes_Directory = '';
  let clock: Tests_Routes_Punches_Routes_Clock = createFakeClock('2026-12-25T14:00:00.000Z');
  let records: Tests_Routes_Punches_Routes_Records = undefined;
  let evidence: Tests_Routes_Punches_Routes_Evidence = undefined;
  let server: Tests_Routes_Punches_Routes_Server = undefined;
  let baseUrl: Tests_Routes_Punches_Routes_BaseUrl = '';
  let setupCode: Tests_Routes_Punches_Routes_SetupCode = '';

  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-punch-routes-test-'));

    clock = createFakeClock('2026-12-25T14:00:00.000Z');

    records = new Database(join(directory, 'records.sqlite'));
    evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records, { developmentDefaults: true });

    setupCode = prepareFirstAdminSetupCode(records, clock) ?? '';

    const config: Tests_Routes_Punches_Routes_Config = loadConfig({
      BIND_ADDRESS: '127.0.0.1',
      TRUSTED_PROXIES: '127.0.0.1',
    });

    server = createApp({
      clock,
      config,
      evidence,
      records,
    }).listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: Tests_Routes_Punches_Routes_Address = server.address();

    if (address === null || typeof address === 'string') {
      throw new Error('Test server port missing.');
    }

    baseUrl = `http://127.0.0.1:${String(address['port'])}`;

    return;
  });

  afterAll(async () => {
    if (server !== undefined) {
      server.close();

      await once(server, 'close');
    }

    if (records !== undefined) {
      records.close();
    }

    if (evidence !== undefined) {
      evidence.close();
    }

    if (directory !== '') {
      await rm(directory, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  it('records a punch over HTTP, serves the photo with no-store, and logs only manager views', async () => {
    const boot: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/session`);
    let adminCookies: Tests_Routes_Punches_Routes_CookieMap = extractCookies(boot, {});
    const adminCsrf: Tests_Routes_Punches_Routes_HeaderValue = adminCookies['clockatoo_csrf'] ?? '';
    const adminResp: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/auth/first-admin`, {
      body: JSON.stringify({
        firstName: 'Ada',
        lastName: 'Lovelace',
        password: 'correct-horse-battery',
        setupCode,
        signInName: 'ada',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': adminCsrf,
      },
      method: 'POST',
    });

    expect(adminResp.status).toBe(201);

    adminCookies = extractCookies(adminResp, adminCookies);

    // Finish setup: company, pay period, office location, staff notice.
    await fetch(`${baseUrl}/api/v1/settings`, {
      body: JSON.stringify({
        company_name: 'Acme Workshop',
        notice_backup_option: 'A',
        notice_fallback_device_info: 'Ask a manager for an alternative device.',
        pay_period_anchor_date: '2026-12-20',
        pay_period_type: 'biweekly',
        privacy_contact: 'HR (hr@example.com)',
        time_zone: 'America/Chicago',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': adminCsrf,
      },
      method: 'PATCH',
    });

    await fetch(`${baseUrl}/api/v1/office/location`, {
      body: JSON.stringify({
        latitude: 30.0,
        longitude: -95.0,
        name: 'Office',
        radiusM: 150,
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': adminCsrf,
      },
      method: 'PATCH',
    });

    await fetch(`${baseUrl}/api/v1/notice/publish`, {
      body: JSON.stringify({}),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': adminCsrf,
      },
      method: 'POST',
    });

    // Create an employee and pair their phone on the localhost office network.
    const empResp: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'Jane Doe',
        firstName: 'Jane',
        lastName: 'Doe',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': adminCsrf,
      },
      method: 'POST',
    });
    const empBody: Tests_Routes_Punches_Routes_Json = await empResp.json();
    const empRecord: Tests_Routes_Punches_Routes_Json = empBody['person'] as Tests_Routes_Punches_Routes_Json;
    const empId: Tests_Routes_Punches_Routes_Index = Number(empRecord['id']);
    const issued: Lib_Auth_IssuePhoneSignInLink_Returns = issuePhoneSignInLink(records as Database, empId, 1, clock);
    const redeemed: Lib_Auth_RedeemPhoneSignInLink_Returns = redeemPhoneSignInLink(records as Database, {
      clientAddress: '127.0.0.1',
      label: 'Jane Phone',
      token: issued['token'],
    }, clock);
    const phoneBoot: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/session`);
    const phoneCookies: Tests_Routes_Punches_Routes_CookieMap = extractCookies(phoneBoot, {});

    Reflect.set(phoneCookies, 'clockatoo_device', redeemed['deviceToken']);

    const phoneCsrf: Tests_Routes_Punches_Routes_HeaderValue = phoneCookies['clockatoo_csrf'] ?? '';

    // Acknowledge notice as employee.
    const currentNoticeResp: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/notice/current`, {
      headers: { cookie: formatCookieHeader(phoneCookies) },
    });
    const currentNoticeBody: Tests_Routes_Punches_Routes_Json = await currentNoticeResp.json();
    const currentNoticeVersion: Tests_Routes_Punches_Routes_HeaderValue = String((currentNoticeBody['notice'] as Tests_Routes_Punches_Routes_Json)['version']);
    const ackResp: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/notice/acknowledge`, {
      body: JSON.stringify({ version: currentNoticeVersion }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(phoneCookies),
        'origin': baseUrl,
        'x-csrf-token': phoneCsrf,
      },
      method: 'POST',
    });

    expect(ackResp.status).toBe(200);

    // Check clock status.
    const statusResp: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/clock/status`, {
      headers: { cookie: formatCookieHeader(phoneCookies) },
    });

    expect(statusResp.status).toBe(200);

    const statusBody: Tests_Routes_Punches_Routes_Json = await statusResp.json();

    expect(statusBody['ready']).toBe(true);

    expect(statusBody['nextKind']).toBe('in');

    // Submit a punch with live test-card JPEG and GPS coordinates.
    const jpeg: Tests_Routes_Punches_Routes_Buffer = Image.encodeRgba(createTestCard(640, 480), 640, 480, 85);
    const punchResp: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/punches`, {
      body: JSON.stringify({
        latitude: 30.0,
        locationAccuracyM: 12,
        locationStatus: 'captured',
        longitude: -95.0,
        photoBase64: jpeg.toString('base64'),
        photoStatus: 'captured',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(phoneCookies),
        'origin': baseUrl,
        'x-csrf-token': phoneCsrf,
      },
      method: 'POST',
    });

    expect(punchResp.status).toBe(201);

    const punchBody: Tests_Routes_Punches_Routes_Json = await punchResp.json();
    const punchRecord: Tests_Routes_Punches_Routes_Json = punchBody['punch'] as Tests_Routes_Punches_Routes_Json;
    const punchId: Tests_Routes_Punches_Routes_Index = Number(punchRecord['id']);

    // Employee views their own photo: served with no-store, NOT logged in evidence_views.
    const ownPhotoResp: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/punches/${String(punchId)}/photo`, {
      headers: { cookie: formatCookieHeader(phoneCookies) },
    });

    expect(ownPhotoResp.status).toBe(200);

    expect(ownPhotoResp.headers.get('cache-control')).toBe('no-store');

    expect(ownPhotoResp.headers.get('content-type')).toBe('image/jpeg');

    const ownPhotoBytes: Tests_Routes_Punches_Routes_ArrayBuffer = await ownPhotoResp.arrayBuffer();

    expect(ownPhotoBytes.byteLength).toBeGreaterThan(1000);

    expect(records !== undefined && Number((records.get('SELECT COUNT(*) AS count FROM evidence_views;', []) ?? {})['count'])).toBe(0);

    // Admin views employee photo: logged in evidence_views.
    const adminPhotoResp: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/punches/${String(punchId)}/photo`, {
      headers: { cookie: formatCookieHeader(adminCookies) },
    });

    expect(adminPhotoResp.status).toBe(200);

    expect(records !== undefined && Number((records.get('SELECT COUNT(*) AS count FROM evidence_views;', []) ?? {})['count'])).toBe(1);

    // Unauthenticated callers, invalid IDs, and missing photos return 401/400/404.
    const unauthStatus: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/clock/status`);

    expect(unauthStatus.status).toBe(401);

    const unauthPhoto: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/punches/${String(punchId)}/photo`);

    expect(unauthPhoto.status).toBe(401);

    const badPhotoId: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/punches/abc/photo`, {
      headers: { cookie: formatCookieHeader(adminCookies) },
    });

    expect(badPhotoId.status).toBe(400);

    const missingPhoto: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/punches/99999/photo`, {
      headers: { cookie: formatCookieHeader(adminCookies) },
    });

    expect(missingPhoto.status).toBe(404);

    // Invalid payload and off-network punches are rejected cleanly.
    const badPunchResp: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/punches`, {
      body: JSON.stringify({ photoStatus: 'invalid_mode' }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(phoneCookies),
        'origin': baseUrl,
        'x-csrf-token': phoneCsrf,
      },
      method: 'POST',
    });

    expect(badPunchResp.status).toBe(400);

    // Remote IP punch is not blocked by an office-network allowlist (returns 200 duplicate within double-tap window).
    const remoteIpPunchResp: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/punches`, {
      body: JSON.stringify({
        locationStatus: 'exempt',
        photoStatus: 'exempt',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(phoneCookies),
        'origin': baseUrl,
        'x-csrf-token': phoneCsrf,
        'x-forwarded-for': '203.0.113.88',
      },
      method: 'POST',
    });

    expect(remoteIpPunchResp.status).toBe(200);

    // Blocked camera returns 400 camera_blocked once past the double-tap guard window.
    clock.advanceMilliseconds(5 * 60 * 1000);

    const blockedCamResp: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/punches`, {
      body: JSON.stringify({
        latitude: 30.0,
        locationAccuracyM: 12,
        locationStatus: 'captured',
        longitude: -95.0,
        photoStatus: 'blocked',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(phoneCookies),
        'origin': baseUrl,
        'x-csrf-token': phoneCsrf,
      },
      method: 'POST',
    });

    expect(blockedCamResp.status).toBe(403);

    // Another employee cannot view Jane's photo (403 forbidden).
    const emp2Resp: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'Bob Builder',
        firstName: 'Bob',
        lastName: 'Builder',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': adminCsrf,
      },
      method: 'POST',
    });
    const emp2Body: Tests_Routes_Punches_Routes_Json = await emp2Resp.json();
    const emp2Record: Tests_Routes_Punches_Routes_Json = emp2Body['person'] as Tests_Routes_Punches_Routes_Json;
    const emp2Issued: Lib_Auth_IssuePhoneSignInLink_Returns = issuePhoneSignInLink(records as Database, Number(emp2Record['id']), 1, clock);
    const emp2Redeemed: Lib_Auth_RedeemPhoneSignInLink_Returns = redeemPhoneSignInLink(records as Database, {
      clientAddress: '127.0.0.1',
      label: 'Bob Phone',
      token: emp2Issued['token'],
    }, clock);
    const emp2Boot: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/session`);
    const emp2Cookies: Tests_Routes_Punches_Routes_CookieMap = extractCookies(emp2Boot, {});

    Reflect.set(emp2Cookies, 'clockatoo_device', emp2Redeemed['deviceToken']);

    const crossPhotoResp: Tests_Routes_Punches_Routes_Response = await fetch(`${baseUrl}/api/v1/punches/${String(punchId)}/photo`, {
      headers: { cookie: formatCookieHeader(emp2Cookies) },
    });

    expect(crossPhotoResp.status).toBe(403);

    return;
  });

  return;
});
