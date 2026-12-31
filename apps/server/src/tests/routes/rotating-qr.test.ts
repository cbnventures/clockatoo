import {
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  afterEach,
  describe,
  expect,
  it,
} from 'vitest';

import { createApp } from '../../app.js';
import { loadConfig } from '../../config.js';
import { prepareFirstAdminSetupCode } from '../../lib/auth.js';
import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import { publishStaffNotice } from '../../lib/notice.js';
import { updateOfficeLocation } from '../../lib/office.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../../lib/schema.js';
import {
  initializeSettings,
  updateSettings,
} from '../../lib/settings.js';

import type {
  Tests_Routes_RotatingQr_ActiveServer,
  Tests_Routes_RotatingQr_Address,
  Tests_Routes_RotatingQr_App,
  Tests_Routes_RotatingQr_Clock,
  Tests_Routes_RotatingQr_CookieArray,
  Tests_Routes_RotatingQr_CookieMap,
  Tests_Routes_RotatingQr_Database,
  Tests_Routes_RotatingQr_Directory,
  Tests_Routes_RotatingQr_HeadersFn,
  Tests_Routes_RotatingQr_Json,
  Tests_Routes_RotatingQr_Number,
  Tests_Routes_RotatingQr_Response,
  Tests_Routes_RotatingQr_Server,
  Tests_Routes_RotatingQr_String,
} from '../../types/tests/routes/rotating-qr.test.d.ts';

/**
 * Tests - Routes - Rotating Qr - Extract Cookies.
 *
 * Parses Set-Cookie response headers into a cookie name-to-value map for
 * stateful route assertions.
 *
 * @param {Tests_Routes_RotatingQr_Response}  response - Response.
 * @param {Tests_Routes_RotatingQr_CookieMap} existing - Existing.
 *
 * @returns {Tests_Routes_RotatingQr_CookieMap}
 *
 * @since 1.0.0
 */
function extractCookies(response: Tests_Routes_RotatingQr_Response, existing: Tests_Routes_RotatingQr_CookieMap): Tests_Routes_RotatingQr_CookieMap {
  const next: Tests_Routes_RotatingQr_CookieMap = { ...existing };
  const setCookies: Tests_Routes_RotatingQr_CookieArray = response.headers.getSetCookie();

  for (const raw of setCookies) {
    const pair: Tests_Routes_RotatingQr_String = raw.split(';')[0] ?? '';
    const sep: Tests_Routes_RotatingQr_Number = pair.indexOf('=');

    if (sep > 0) {
      const key: Tests_Routes_RotatingQr_String = pair.slice(0, sep).trim();
      const val: Tests_Routes_RotatingQr_String = pair.slice(sep + 1).trim();

      if (val === '') {
        Reflect.deleteProperty(next, key);
      } else {
        Reflect.set(next, key, val);
      }
    }
  }

  return next;
}

/**
 * Tests - Routes - Rotating Qr - Format Cookie Header.
 *
 * Serializes a cookie map into a standard HTTP Cookie request header.
 *
 * @param {Tests_Routes_RotatingQr_CookieMap} cookies - Cookies.
 *
 * @returns {Tests_Routes_RotatingQr_String}
 *
 * @since 1.0.0
 */
function formatCookieHeader(cookies: Tests_Routes_RotatingQr_CookieMap): Tests_Routes_RotatingQr_String {
  return Object.entries(cookies).map((entry) => `${entry[0]}=${entry[1]}`).join('; ');
}

/**
 * Tests - Routes - Rotating Qr - Rotating QR Routes And Display Auth.
 *
 * Exercises rotating QR mode toggle, 409 poster block, revocable display link
 * authorization, check-in token verification with grace window and expiry,
 * mid-session punch completion, and Cloudflare Tunnel header compatibility.
 *
 * @since 1.0.0
 */
describe('rotating QR routes and display auth', () => {
  let directory: Tests_Routes_RotatingQr_Directory = '';
  let server: Tests_Routes_RotatingQr_Server = undefined;
  let records: Tests_Routes_RotatingQr_Database = undefined;
  let evidence: Tests_Routes_RotatingQr_Database = undefined;

  afterEach(async () => {
    if (server !== undefined) {
      const activeServer: Tests_Routes_RotatingQr_ActiveServer = server;

      await new Promise<void>((resolve) => {
        activeServer.close(() => {
          resolve();

          return;
        });

        return;
      });
      server = undefined;
    }

    if (records !== undefined) {
      records.close();
      records = undefined;
    }

    if (evidence !== undefined) {
      evidence.close();
      evidence = undefined;
    }

    if (directory !== '') {
      await rm(directory, {
        force: true,
        recursive: true,
      });
      directory = '';
    }

    return;
  });

  it('enforces rotating QR on checkin, blocks poster with 409, and authorizes/revokes live display', async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-rotating-qr-routes-'));
    const clock: Tests_Routes_RotatingQr_Clock = createFakeClock('2026-12-28T15:00:00.000Z');

    records = new Database(join(directory, 'records.sqlite'));
    evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records, { developmentDefaults: true });

    const setupCode: Tests_Routes_RotatingQr_String = prepareFirstAdminSetupCode(records, clock) ?? '';
    const app: Tests_Routes_RotatingQr_App = createApp({
      clock,
      config: loadConfig({
        ALLOW_INSECURE_HTTP: 'true',
        BIND_ADDRESS: '127.0.0.1',
        CLIENT_IP_HEADER: 'cf-connecting-ip',
        TRUSTED_PROXIES: '127.0.0.1',
      }),
      evidence,
      records,
    });
    const activeServer: Tests_Routes_RotatingQr_ActiveServer = await new Promise<Tests_Routes_RotatingQr_ActiveServer>((resolve) => {
      const listening: Tests_Routes_RotatingQr_ActiveServer = app.listen(0, '127.0.0.1', () => {
        resolve(listening);

        return;
      });

      return;
    });

    server = activeServer;

    const address: Tests_Routes_RotatingQr_Address = activeServer.address();

    if (address === null || typeof address === 'string') {
      throw new Error('Server address missing.');
    }

    const baseUrl: Tests_Routes_RotatingQr_String = `http://127.0.0.1:${String(address['port'])}`;
    const bootRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/session`);
    let adminCookies: Tests_Routes_RotatingQr_CookieMap = extractCookies(bootRes, {});
    const adminCsrf: Tests_Routes_RotatingQr_String = adminCookies['clockatoo_csrf'] ?? '';
    const adminHeaders: Tests_Routes_RotatingQr_HeadersFn = () => ({
      'cf-connecting-ip': '203.0.113.10',
      'content-type': 'application/json',
      'cookie': formatCookieHeader(adminCookies),
      'origin': baseUrl,
      'x-csrf-token': adminCsrf,
    });

    // 1. Setup first admin, office, notice, and one check-in employee.
    const adminRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/auth/first-admin`, {
      body: JSON.stringify({
        firstName: 'Ada',
        lastName: 'Admin',
        password: 'strong-admin-password-123',
        setupCode,
        signInName: 'ada',
      }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(adminRes.status).toBe(201);

    adminCookies = extractCookies(adminRes, adminCookies);

    updateSettings(records, {
      company_name: 'Acme Workshop',
      notice_backup_option: 'A',
      notice_fallback_device_info: 'Ask your manager.',
      pay_period_anchor_date: '2026-12-20',
      pay_period_type: 'biweekly',
      privacy_contact: 'hr@example.com',
      require_location: false,
      require_photo: false,
      time_zone: 'America/Chicago',
    }, {
      actorId: 1,
      actorLabel: 'Ada Admin (admin)',
      clock,
    });

    records.run('INSERT OR IGNORE INTO office_networks (office_id, name, cidr) VALUES (1, \'Office Tunnel IP\', \'203.0.113.10/32\');', []);

    updateOfficeLocation(records, {
      latitude: 41.8781,
      longitude: -87.6298,
      name: 'Main Office',
      radiusM: 200,
    }, {
      actorId: 1,
      actorLabel: 'Ada Admin (admin)',
      clock,
    });

    publishStaffNotice(records, evidence, {
      actorId: 1,
      actorLabel: 'Ada Admin (admin)',
      clock,
    });

    const empRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'Sam Rivera',
        firstName: 'Sam',
        lastName: 'Rivera',
        pin: '4829',
      }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(empRes.status).toBe(201);

    // 2. Static mode by default: poster returns 200.
    const staticPosterRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/office/qr-poster`, {
      headers: { cookie: formatCookieHeader(adminCookies) },
    });

    expect(staticPosterRes.status).toBe(200);

    // 3. Switch to rotating mode: poster returns 409 rotating_qr_active.
    const toggleRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/settings`, {
      body: JSON.stringify({ office_qr_mode: 'rotating' }),
      headers: adminHeaders(),
      method: 'PATCH',
    });

    expect(toggleRes.status).toBe(200);

    const blockedPosterRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/office/qr-poster`, {
      headers: { cookie: formatCookieHeader(adminCookies) },
    });

    expect(blockedPosterRes.status).toBe(409);

    const blockedPosterJson: Tests_Routes_RotatingQr_Json = await blockedPosterRes.json() as Tests_Routes_RotatingQr_Json;

    expect((blockedPosterJson['error'] as Tests_Routes_RotatingQr_Json)['code']).toBe('rotating_qr_active');

    // 4. Unauthenticated /api/v1/display/qr returns 401 and sets CSRF cookie.
    const unauthDisplayRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/display/qr`, {
      headers: { 'cf-connecting-ip': '203.0.113.10' },
    });

    expect(unauthDisplayRes.status).toBe(401);

    let displayCookies: Tests_Routes_RotatingQr_CookieMap = extractCookies(unauthDisplayRes, {});
    const displayCsrf: Tests_Routes_RotatingQr_String = displayCookies['clockatoo_csrf'] ?? '';

    // 5. Generate display link, exchange #token= into HttpOnly cookie, fetch live QR.
    const createLinkRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/office/display-link`, {
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(createLinkRes.status).toBe(201);

    const createLinkJson: Tests_Routes_RotatingQr_Json = await createLinkRes.json() as Tests_Routes_RotatingQr_Json;
    const displayToken: Tests_Routes_RotatingQr_String = String(createLinkJson['url']).split('#token=')[1] ?? '';

    expect(displayToken.length).toBeGreaterThan(20);

    const authDisplayRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/display/authorize`, {
      body: JSON.stringify({ token: displayToken }),
      headers: {
        'cf-connecting-ip': '203.0.113.10',
        'content-type': 'application/json',
        'cookie': formatCookieHeader(displayCookies),
        'origin': baseUrl,
        'x-csrf-token': displayCsrf,
      },
      method: 'POST',
    });

    expect(authDisplayRes.status).toBe(200);

    displayCookies = extractCookies(authDisplayRes, displayCookies);

    expect(displayCookies['clockatoo_display']).toBeDefined();

    const liveQrRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/display/qr`, {
      headers: {
        'cf-connecting-ip': '203.0.113.10',
        'cookie': formatCookieHeader(displayCookies),
      },
    });

    expect(liveQrRes.status).toBe(200);

    const liveQrJson: Tests_Routes_RotatingQr_Json = await liveQrRes.json() as Tests_Routes_RotatingQr_Json;

    expect(liveQrJson['mode']).toBe('rotating');

    expect(String(liveQrJson['qrSvg'])).toContain('<svg');

    const qrToken: Tests_Routes_RotatingQr_String = String(liveQrJson['url']).split('?qr=')[1] ?? '';

    // 6. Check-in config without qr returns qrValid=false; with valid qr returns qrValid=true.
    const noQrConfigRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/checkin/config`, {
      headers: { 'cf-connecting-ip': '203.0.113.10' },
    });
    const noQrConfigJson: Tests_Routes_RotatingQr_Json = await noQrConfigRes.json() as Tests_Routes_RotatingQr_Json;

    expect(noQrConfigJson['qrMode']).toBe('rotating');

    expect(noQrConfigJson['qrValid']).toBe(false);

    const validQrConfigRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/checkin/config?qr=${encodeURIComponent(qrToken)}`, {
      headers: { 'cf-connecting-ip': '203.0.113.10' },
    });
    const validQrConfigJson: Tests_Routes_RotatingQr_Json = await validQrConfigRes.json() as Tests_Routes_RotatingQr_Json;

    expect(validQrConfigJson['qrValid']).toBe(true);

    const checkinCookies: Tests_Routes_RotatingQr_CookieMap = extractCookies(validQrConfigRes, {});
    const checkinCsrf: Tests_Routes_RotatingQr_String = checkinCookies['clockatoo_csrf'] ?? '';

    // 7. verify-pin without qrToken fails with 403 qr_required.
    const missingQrVerifyRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/checkin/verify-pin`, {
      body: JSON.stringify({
        name: 'Sam Rivera',
        pin: '4829',
      }),
      headers: {
        'cf-connecting-ip': '203.0.113.10',
        'content-type': 'application/json',
        'cookie': formatCookieHeader(checkinCookies),
        'origin': baseUrl,
        'x-csrf-token': checkinCsrf,
      },
      method: 'POST',
    });

    expect(missingQrVerifyRes.status).toBe(403);

    // 8. verify-pin with valid qrToken succeeds; 5-minute checkin_sessions finishes punch even after QR rotates (+60s).
    const validVerifyRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/checkin/verify-pin`, {
      body: JSON.stringify({
        name: 'Sam Rivera',
        pin: '4829',
        qrToken,
      }),
      headers: {
        'cf-connecting-ip': '203.0.113.10',
        'content-type': 'application/json',
        'cookie': formatCookieHeader(checkinCookies),
        'origin': baseUrl,
        'x-csrf-token': checkinCsrf,
      },
      method: 'POST',
    });

    expect(validVerifyRes.status).toBe(200);

    const validVerifyJson: Tests_Routes_RotatingQr_Json = await validVerifyRes.json() as Tests_Routes_RotatingQr_Json;
    const checkinToken: Tests_Routes_RotatingQr_String = String(validVerifyJson['checkinToken']);

    // Advance 60s so original QR token is expired, but 5-minute checkin session still finishes punch!
    clock.advanceMilliseconds(60 * 1000);

    const expiredQrVerifyRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/checkin/verify-pin`, {
      body: JSON.stringify({
        name: 'Sam Rivera',
        pin: '4829',
        qrToken,
      }),
      headers: {
        'cf-connecting-ip': '203.0.113.10',
        'content-type': 'application/json',
        'cookie': formatCookieHeader(checkinCookies),
        'origin': baseUrl,
        'x-csrf-token': checkinCsrf,
      },
      method: 'POST',
    });

    expect(expiredQrVerifyRes.status).toBe(403);

    const punchRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/checkin/punch`, {
      body: JSON.stringify({ checkinToken }),
      headers: {
        'cf-connecting-ip': '203.0.113.10',
        'content-type': 'application/json',
        'cookie': formatCookieHeader(checkinCookies),
        'origin': baseUrl,
        'x-csrf-token': checkinCsrf,
      },
      method: 'POST',
    });

    expect(punchRes.status).toBe(201);

    // 9. Revoking display link immediately cuts off /api/v1/display/qr with 401.
    const revokeRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/office/display-link`, {
      headers: adminHeaders(),
      method: 'DELETE',
    });

    expect(revokeRes.status).toBe(200);

    const afterRevokeRes: Tests_Routes_RotatingQr_Response = await fetch(`${baseUrl}/api/v1/display/qr`, {
      headers: {
        'cf-connecting-ip': '203.0.113.10',
        'cookie': formatCookieHeader(displayCookies),
      },
    });

    expect(afterRevokeRes.status).toBe(401);

    return;
  });

  return;
});
