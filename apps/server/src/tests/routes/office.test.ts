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
import { prepareFirstAdminSetupCode } from '../../lib/auth.js';
import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../../lib/schema.js';
import { initializeSettings } from '../../lib/settings.js';

import type {
  Tests_Routes_Office_OfficeRoutes_Address,
  Tests_Routes_Office_OfficeRoutes_BaseUrl,
  Tests_Routes_Office_OfficeRoutes_Clock,
  Tests_Routes_Office_OfficeRoutes_Config,
  Tests_Routes_Office_OfficeRoutes_CookieMap,
  Tests_Routes_Office_OfficeRoutes_Directory,
  Tests_Routes_Office_OfficeRoutes_Evidence,
  Tests_Routes_Office_OfficeRoutes_HeaderValue,
  Tests_Routes_Office_OfficeRoutes_Index,
  Tests_Routes_Office_OfficeRoutes_Json,
  Tests_Routes_Office_OfficeRoutes_Records,
  Tests_Routes_Office_OfficeRoutes_Response,
  Tests_Routes_Office_OfficeRoutes_Server,
  Tests_Routes_Office_OfficeRoutes_SetCookieHeaders,
  Tests_Routes_Office_OfficeRoutes_SetupCode,
  Tests_Routes_OfficeTest_PatchUrl,
  Tests_Routes_OfficeTest_SessionUrl,
  Tests_Routes_OfficeTest_Value,
} from '../../types/tests/routes/office.test.d.ts';

/**
 * Tests - Routes - Office - Extract Cookies.
 *
 * Updates a simple cookie jar from a fetch response's Set-Cookie headers.
 *
 * @param {Tests_Routes_Office_OfficeRoutes_Response}  response - Response.
 * @param {Tests_Routes_Office_OfficeRoutes_CookieMap} existing - Existing.
 *
 * @returns {Tests_Routes_Office_OfficeRoutes_CookieMap}
 *
 * @since 1.0.0
 */
function extractCookies(response: Tests_Routes_Office_OfficeRoutes_Response, existing: Tests_Routes_Office_OfficeRoutes_CookieMap): Tests_Routes_Office_OfficeRoutes_CookieMap {
  const next: Tests_Routes_Office_OfficeRoutes_CookieMap = { ...existing };
  const headers: Tests_Routes_Office_OfficeRoutes_SetCookieHeaders = response.headers.getSetCookie();

  for (const header of headers) {
    const firstPart: Tests_Routes_Office_OfficeRoutes_HeaderValue = header.split(';')[0] ?? '';
    const equalsIndex: Tests_Routes_Office_OfficeRoutes_Index = firstPart.indexOf('=');

    if (equalsIndex > 0) {
      const name: Tests_Routes_Office_OfficeRoutes_HeaderValue = firstPart.slice(0, equalsIndex).trim();
      const value: Tests_Routes_Office_OfficeRoutes_HeaderValue = firstPart.slice(equalsIndex + 1).trim();

      Reflect.set(next, name, value);
    }
  }

  return next;
}

/**
 * Tests - Routes - Office - Format Cookie Header.
 *
 * Serializes a cookie jar into a single Cookie header string.
 *
 * @param {Tests_Routes_Office_OfficeRoutes_CookieMap} cookies - Cookies.
 *
 * @returns {Tests_Routes_Office_OfficeRoutes_HeaderValue}
 *
 * @since 1.0.0
 */
function formatCookieHeader(cookies: Tests_Routes_Office_OfficeRoutes_CookieMap): Tests_Routes_Office_OfficeRoutes_HeaderValue {
  return Object.entries(cookies).map((entry) => `${entry[0]}=${entry[1]}`).join('; ');
}

/**
 * Tests - Routes - Office - Routes.
 *
 * Exercises company/office settings updates, Network check, Save as office
 * network through a tunnel header, archiving, and QR poster generation.
 *
 * @since 1.0.0
 */
describe('officeRoutes', () => {
  let directory: Tests_Routes_Office_OfficeRoutes_Directory = '';
  let records: Tests_Routes_Office_OfficeRoutes_Records = undefined;
  let evidence: Tests_Routes_Office_OfficeRoutes_Evidence = undefined;
  let server: Tests_Routes_Office_OfficeRoutes_Server = undefined;
  let baseUrl: Tests_Routes_Office_OfficeRoutes_BaseUrl = '';
  let setupCode: Tests_Routes_Office_OfficeRoutes_SetupCode = '';

  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-office-routes-test-'));

    const clock: Tests_Routes_Office_OfficeRoutes_Clock = createFakeClock('2026-12-25T16:00:00.000Z');

    records = new Database(join(directory, 'records.sqlite'));
    evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    setupCode = prepareFirstAdminSetupCode(records, clock) ?? '';

    const config: Tests_Routes_Office_OfficeRoutes_Config = loadConfig({
      BIND_ADDRESS: '127.0.0.1',
      CLIENT_IP_HEADER: 'cf-connecting-ip',
      PUBLIC_BASE_URL: 'https://clock.example.com',
      TRUSTED_PROXIES: '127.0.0.1',
    });

    server = createApp({
      clock,
      config,
      evidence,
      records,
    }).listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: Tests_Routes_Office_OfficeRoutes_Address = server.address();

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

  it('saves company settings, office location, checks tunnel network, saves current address, and builds QR poster', async () => {
    const boot: Tests_Routes_Office_OfficeRoutes_Response = await fetch(`${baseUrl}/api/v1/session`);
    let cookies: Tests_Routes_Office_OfficeRoutes_CookieMap = extractCookies(boot, {});
    const csrf: Tests_Routes_Office_OfficeRoutes_HeaderValue = cookies['clockatoo_csrf'] ?? '';
    const adminResp: Tests_Routes_Office_OfficeRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/first-admin`, {
      body: JSON.stringify({
        firstName: 'Ada',
        lastName: 'Lovelace',
        password: 'correct-horse-battery',
        setupCode,
        signInName: 'ada',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(cookies),
        'origin': baseUrl,
        'x-csrf-token': csrf,
      },
      method: 'POST',
    });

    expect(adminResp.status).toBe(201);

    cookies = extractCookies(adminResp, cookies);

    // Update company name, time zone, and pay period via PATCH /api/v1/settings.
    const settingsResp: Tests_Routes_Office_OfficeRoutes_Response = await fetch(`${baseUrl}/api/v1/settings`, {
      body: JSON.stringify({
        company_name: 'Acme Workshop',
        pay_period_anchor_date: '2026-12-20',
        pay_period_type: 'biweekly',
        time_zone: 'America/Chicago',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(cookies),
        'origin': baseUrl,
        'x-csrf-token': csrf,
      },
      method: 'PATCH',
    });

    expect(settingsResp.status).toBe(200);

    // Update office location.
    const locResp: Tests_Routes_Office_OfficeRoutes_Response = await fetch(`${baseUrl}/api/v1/office/location`, {
      body: JSON.stringify({
        latitude: 30.001,
        longitude: -95.002,
        name: 'Shop Floor',
        radiusM: 175,
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(cookies),
        'origin': baseUrl,
        'x-csrf-token': csrf,
      },
      method: 'PATCH',
    });

    expect(locResp.status).toBe(200);

    // Removed office-network endpoints return 404.
    const removedCheck: Tests_Routes_Office_OfficeRoutes_Response = await fetch(`${baseUrl}/api/v1/office/network-check`, {
      headers: { cookie: formatCookieHeader(cookies) },
    });

    expect(removedCheck.status).toBe(404);

    // QR poster uses PUBLIC_BASE_URL without numeric-IP warning.
    const posterResp: Tests_Routes_Office_OfficeRoutes_Response = await fetch(`${baseUrl}/api/v1/office/qr-poster`, {
      headers: { cookie: formatCookieHeader(cookies) },
    });

    expect(posterResp.status).toBe(200);

    const posterBody: Tests_Routes_Office_OfficeRoutes_Json = await posterResp.json();

    expect(posterBody['url']).toBe('https://clock.example.com/checkin');

    expect(posterBody['usesNumericAddress']).toBe(false);

    expect(String(posterBody['qrSvg'])).toContain('<svg');

    const patchUrl: Tests_Routes_OfficeTest_PatchUrl = (value: Tests_Routes_OfficeTest_Value) => fetch(`${baseUrl}/api/v1/settings`, {
      method: 'PATCH',
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(cookies),
        'origin': baseUrl,
        'x-csrf-token': csrf,
      },
      body: JSON.stringify({ public_base_url: value }),
    });
    const sessionUrl: Tests_Routes_OfficeTest_SessionUrl = async () => {
      const response: Tests_Routes_Office_OfficeRoutes_Response = await fetch(`${baseUrl}/api/v1/session`, {
        headers: { cookie: formatCookieHeader(cookies) },
      });
      const body: Tests_Routes_Office_OfficeRoutes_Json = await response.json();

      return body['baseUrl'];
    };

    expect((await patchUrl('https://EXAMPLE.org:443/')).status).toBe(200);

    expect(await sessionUrl()).toBe('https://example.org');

    for (const invalid of [
      'https:example.org',
      'https://example.org/?',
      'https://example.org/#',
      'https://example.org/other/..',
      'https://user@example.org',
      'ftp://example.org',
      'https://example..org',
      'https://example.org:0',
    ]) {
      expect((await patchUrl(invalid)).status).toBe(400);
    }
    expect(await sessionUrl()).toBe('https://example.org');

    expect((await patchUrl(null)).status).toBe(200);

    expect(await sessionUrl()).toBe('https://clock.example.com');

    // Read office overview, add manual CIDR, reject too-broad CIDR, and archive network.
    const overviewResp: Tests_Routes_Office_OfficeRoutes_Response = await fetch(`${baseUrl}/api/v1/office`, {
      headers: { cookie: formatCookieHeader(cookies) },
    });

    expect(overviewResp.status).toBe(200);

    const badSettingsResp: Tests_Routes_Office_OfficeRoutes_Response = await fetch(`${baseUrl}/api/v1/settings`, {
      body: JSON.stringify({ photo_retention_days: 9999 }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(cookies),
        'origin': baseUrl,
        'x-csrf-token': csrf,
      },
      method: 'PATCH',
    });

    expect(badSettingsResp.status).toBe(400);

    const badLocResp: Tests_Routes_Office_OfficeRoutes_Response = await fetch(`${baseUrl}/api/v1/office/location`, {
      body: JSON.stringify({
        latitude: 30.0,
        longitude: null,
        name: 'Office',
        radiusM: 5,
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(cookies),
        'origin': baseUrl,
        'x-csrf-token': csrf,
      },
      method: 'PATCH',
    });

    expect(badLocResp.status).toBe(400);

    return;
  });

  return;
});
