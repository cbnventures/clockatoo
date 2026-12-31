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
import { z } from 'zod';

import { createApp } from '../../app.js';
import { loadConfig } from '../../config.js';
import {
  issuePhoneSignInLink,
  prepareFirstAdminSetupCode,
  redeemPhoneSignInLink,
} from '../../lib/auth.js';
import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../../lib/schema.js';
import { initializeSettings } from '../../lib/settings.js';

import type {
  Lib_Auth_IssuePhoneSignInLink_Returns,
  Lib_Auth_RedeemPhoneSignInLink_Returns,
} from '../../types/lib/auth.d.ts';
import type {
  Tests_Routes_Notice_NoticeRoutes_Address,
  Tests_Routes_Notice_NoticeRoutes_BaseUrl,
  Tests_Routes_Notice_NoticeRoutes_Clock,
  Tests_Routes_Notice_NoticeRoutes_Config,
  Tests_Routes_Notice_NoticeRoutes_CookieMap,
  Tests_Routes_Notice_NoticeRoutes_Directory,
  Tests_Routes_Notice_NoticeRoutes_Evidence,
  Tests_Routes_Notice_NoticeRoutes_HeaderValue,
  Tests_Routes_Notice_NoticeRoutes_Index,
  Tests_Routes_Notice_NoticeRoutes_Json,
  Tests_Routes_Notice_NoticeRoutes_JsonList,
  Tests_Routes_Notice_NoticeRoutes_Records,
  Tests_Routes_Notice_NoticeRoutes_Response,
  Tests_Routes_Notice_NoticeRoutes_Server,
  Tests_Routes_Notice_NoticeRoutes_SetCookieHeaders,
  Tests_Routes_Notice_NoticeRoutes_SetupCode,
} from '../../types/tests/routes/notice.test.d.ts';

/**
 * Tests - Routes - Notice - Extract Cookies.
 *
 * Updates a cookie map from Set-Cookie response headers.
 *
 * @param {Tests_Routes_Notice_NoticeRoutes_Response}  response - Response.
 * @param {Tests_Routes_Notice_NoticeRoutes_CookieMap} existing - Existing.
 *
 * @returns {Tests_Routes_Notice_NoticeRoutes_CookieMap}
 *
 * @since 1.0.0
 */
function extractCookies(response: Tests_Routes_Notice_NoticeRoutes_Response, existing: Tests_Routes_Notice_NoticeRoutes_CookieMap): Tests_Routes_Notice_NoticeRoutes_CookieMap {
  const next: Tests_Routes_Notice_NoticeRoutes_CookieMap = { ...existing };
  const headers: Tests_Routes_Notice_NoticeRoutes_SetCookieHeaders = response.headers.getSetCookie();

  for (const header of headers) {
    const firstPart: Tests_Routes_Notice_NoticeRoutes_HeaderValue = header.split(';')[0] ?? '';
    const equalsIndex: Tests_Routes_Notice_NoticeRoutes_Index = firstPart.indexOf('=');

    if (equalsIndex > 0) {
      Reflect.set(next, firstPart.slice(0, equalsIndex).trim(), firstPart.slice(equalsIndex + 1).trim());
    }
  }

  return next;
}

/**
 * Tests - Routes - Notice - Format Cookie Header.
 *
 * Formats a cookie jar as a single Cookie HTTP header value.
 *
 * @param {Tests_Routes_Notice_NoticeRoutes_CookieMap} cookies - Cookies.
 *
 * @returns {Tests_Routes_Notice_NoticeRoutes_HeaderValue}
 *
 * @since 1.0.0
 */
function formatCookieHeader(cookies: Tests_Routes_Notice_NoticeRoutes_CookieMap): Tests_Routes_Notice_NoticeRoutes_HeaderValue {
  return Object.entries(cookies).map((entry) => `${entry[0]}=${entry[1]}`).join('; ');
}

/**
 * Tests - Routes - Notice - Routes.
 *
 * Verifies admin notice preview, publishing, automatic republishing through
 * PATCH /api/v1/settings, and staff acknowledgment via the HTTP API.
 *
 * @since 1.0.0
 */
describe('noticeRoutes', () => {
  let directory: Tests_Routes_Notice_NoticeRoutes_Directory = '';
  let records: Tests_Routes_Notice_NoticeRoutes_Records = undefined;
  let evidence: Tests_Routes_Notice_NoticeRoutes_Evidence = undefined;
  let server: Tests_Routes_Notice_NoticeRoutes_Server = undefined;
  let baseUrl: Tests_Routes_Notice_NoticeRoutes_BaseUrl = '';
  let setupCode: Tests_Routes_Notice_NoticeRoutes_SetupCode = '';

  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-notice-routes-test-'));

    const clock: Tests_Routes_Notice_NoticeRoutes_Clock = createFakeClock('2026-12-25T17:00:00.000Z');

    records = new Database(join(directory, 'records.sqlite'));
    evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records, { developmentDefaults: true });

    setupCode = prepareFirstAdminSetupCode(records, clock) ?? '';

    const config: Tests_Routes_Notice_NoticeRoutes_Config = loadConfig({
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

    const address: Tests_Routes_Notice_NoticeRoutes_Address = server.address();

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

  it('publishes, auto-republishes on settings update, and records employee acknowledgment', async () => {
    const boot: Tests_Routes_Notice_NoticeRoutes_Response = await fetch(`${baseUrl}/api/v1/session`);
    let adminCookies: Tests_Routes_Notice_NoticeRoutes_CookieMap = extractCookies(boot, {});
    const csrf: Tests_Routes_Notice_NoticeRoutes_HeaderValue = adminCookies['clockatoo_csrf'] ?? '';
    const adminResp: Tests_Routes_Notice_NoticeRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/first-admin`, {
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
        'x-csrf-token': csrf,
      },
      method: 'POST',
    });

    expect(adminResp.status).toBe(201);

    adminCookies = extractCookies(adminResp, adminCookies);

    // Save required settings for the notice.
    const settingsResp: Tests_Routes_Notice_NoticeRoutes_Response = await fetch(`${baseUrl}/api/v1/settings`, {
      body: JSON.stringify({
        company_name: 'Acme Workshop',
        notice_backup_option: 'A',
        notice_fallback_device_info: 'Use your phone or ask a manager for an alternative.',
        privacy_contact: 'HR (hr@example.com)',
        time_zone: 'America/Chicago',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': csrf,
      },
      method: 'PATCH',
    });

    expect(settingsResp.status).toBe(200);

    // Publish v1.
    const pubResp: Tests_Routes_Notice_NoticeRoutes_Response = await fetch(`${baseUrl}/api/v1/notice/publish`, {
      body: JSON.stringify({}),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': csrf,
      },
      method: 'POST',
    });

    expect(pubResp.status).toBe(201);

    // Unauthenticated session bootstrap does not expose the published notice body.
    const anonSessionResp: Tests_Routes_Notice_NoticeRoutes_Response = await fetch(`${baseUrl}/api/v1/session`);
    const anonSessionBody: Tests_Routes_Notice_NoticeRoutes_Json = await anonSessionResp.json();

    expect(anonSessionBody['activeNotice']).toBe(null);

    const pubBody: Tests_Routes_Notice_NoticeRoutes_Json = await pubResp.json();
    const versionRecord: Tests_Routes_Notice_NoticeRoutes_Json = pubBody['version'] as Tests_Routes_Notice_NoticeRoutes_Json;
    const v1Uuid: Tests_Routes_Notice_NoticeRoutes_HeaderValue = String(versionRecord['version']);

    expect(z.string().uuid().safeParse(v1Uuid)['success']).toBe(true);

    // Acknowledge v1 as a signed-in check-in employee device.
    const empResp: Tests_Routes_Notice_NoticeRoutes_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'Sam Worker',
        firstName: 'Sam',
        lastName: 'Worker',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': csrf,
      },
      method: 'POST',
    });

    expect(empResp.status).toBe(201);

    const empBody: Tests_Routes_Notice_NoticeRoutes_Json = await empResp.json();
    const empId: Tests_Routes_Notice_NoticeRoutes_Index = Number((empBody['person'] as Tests_Routes_Notice_NoticeRoutes_Json)['id']);

    if (records === undefined) {
      throw new Error('Records database missing.');
    }

    records.run('INSERT OR IGNORE INTO offices (name) VALUES (?);', ['Office']);

    records.run('INSERT OR IGNORE INTO office_networks (office_id, name, cidr) VALUES (?, ?, ?);', [
      1,
      'Local',
      '127.0.0.1/32',
    ]);

    const issuedLink: Lib_Auth_IssuePhoneSignInLink_Returns = issuePhoneSignInLink(records, empId, 1);
    const redeemedPhone: Lib_Auth_RedeemPhoneSignInLink_Returns = redeemPhoneSignInLink(records, {
      clientAddress: '127.0.0.1',
      label: 'Sam Phone',
      token: issuedLink['token'],
    });
    const empBoot: Tests_Routes_Notice_NoticeRoutes_Response = await fetch(`${baseUrl}/api/v1/session`);
    const empCookies: Tests_Routes_Notice_NoticeRoutes_CookieMap = {
      ...extractCookies(empBoot, {}),
      clockatoo_device: redeemedPhone['deviceToken'],
    };
    const ackResp: Tests_Routes_Notice_NoticeRoutes_Response = await fetch(`${baseUrl}/api/v1/notice/acknowledge`, {
      body: JSON.stringify({ version: v1Uuid }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(empCookies),
        'origin': baseUrl,
        'x-csrf-token': empCookies['clockatoo_csrf'] ?? '',
      },
      method: 'POST',
    });

    expect(ackResp.status).toBe(200);

    // Updating photo_retention_days auto-publishes v2 in the same step.
    const updateResp: Tests_Routes_Notice_NoticeRoutes_Response = await fetch(`${baseUrl}/api/v1/settings`, {
      body: JSON.stringify({ photo_retention_days: 60 }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': csrf,
      },
      method: 'PATCH',
    });

    expect(updateResp.status).toBe(200);

    const updateBody: Tests_Routes_Notice_NoticeRoutes_Json = await updateResp.json();
    const v2Uuid: Tests_Routes_Notice_NoticeRoutes_HeaderValue = String(updateBody['noticeRepublishedVersion']);

    expect(z.string().uuid().safeParse(v2Uuid)['success']).toBe(true);

    expect(v2Uuid).not.toBe(v1Uuid);

    // Current notice now shows v2 and acknowledged=false.
    const currentResp: Tests_Routes_Notice_NoticeRoutes_Response = await fetch(`${baseUrl}/api/v1/notice/current`, {
      headers: { cookie: formatCookieHeader(adminCookies) },
    });

    expect(currentResp.status).toBe(200);

    const currentBody: Tests_Routes_Notice_NoticeRoutes_Json = await currentResp.json();
    const noticeRecord: Tests_Routes_Notice_NoticeRoutes_Json = currentBody['notice'] as Tests_Routes_Notice_NoticeRoutes_Json;

    expect(noticeRecord['version']).toBe(v2Uuid);

    expect(noticeRecord['acknowledged']).toBe(false);

    expect(String(noticeRecord['bodyMarkdown'])).toContain('after 60 days.');

    expect(String(noticeRecord['bodyMarkdown'])).not.toContain('Not Legal Advice');

    // Admin notice endpoint returns preview + acknowledgments; unauthenticated callers get 401.
    const adminNoticeResp: Tests_Routes_Notice_NoticeRoutes_Response = await fetch(`${baseUrl}/api/v1/notice/admin`, {
      headers: { cookie: formatCookieHeader(adminCookies) },
    });

    expect(adminNoticeResp.status).toBe(200);

    const adminNoticeBody: Tests_Routes_Notice_NoticeRoutes_Json = await adminNoticeResp.json();
    const preview: Tests_Routes_Notice_NoticeRoutes_Json = adminNoticeBody['preview'] as Tests_Routes_Notice_NoticeRoutes_Json;
    const adminSettings: Tests_Routes_Notice_NoticeRoutes_Json = adminNoticeBody['settings'] as Tests_Routes_Notice_NoticeRoutes_Json;
    const adminVersions: Tests_Routes_Notice_NoticeRoutes_JsonList = adminNoticeBody['versions'] as Tests_Routes_Notice_NoticeRoutes_JsonList;

    expect(adminNoticeBody['instanceId']).toEqual(expect.any(String));

    expect(adminSettings['time_zone']).toBe('America/Chicago');

    expect(adminVersions.some((item) => (
      item['version'] === v1Uuid
      && typeof item['bodyMarkdown'] === 'string'
      && item['bodyMarkdown'].includes('Acme Workshop')
    ))).toBe(true);

    expect(adminVersions.some((item) => (
      item['version'] === v2Uuid
      && typeof item['bodyMarkdown'] === 'string'
      && item['bodyMarkdown'].includes('after 60 days.')
    ))).toBe(true);

    expect(preview['nextVersion']).toBe('Assigned on publish');

    expect(preview['templateVariables']).toEqual([
      '{{BACKUP_RETENTION_NOTE}}',
      '{{BACKUP_ROLLING_PERIOD}}',
      '{{COMPANY_NAME}}',
      '{{EFFECTIVE_DATE}}',
      '{{FALLBACK_DEVICE_INFO}}',
      '{{LOCATION_OR_NETWORK_RETENTION_LINE}}',
      '{{LOCATION_RETENTION_PERIOD}}',
      '{{NETWORK_PROVIDER}}',
      '{{NOTICE_VERSION}}',
      '{{OPTIONAL_AWAY_DAYS_LINE}}',
      '{{OPTIONAL_DEVICE_OPTION_LINE}}',
      '{{OPTIONAL_MAP_LINKS_LINE}}',
      '{{OPTIONAL_NETWORK_PROVIDER_LINE}}',
      '{{OPTIONAL_PHOTO_RETENTION_LINE}}',
      '{{OPTIONAL_REVIEW_HOLD_LINE}}',
      '{{PHOTO_RETENTION_PERIOD}}',
      '{{PRIVACY_CONTACT}}',
      '{{RECORDS_RETENTION_PHRASE}}',
      '{{REFUSED_LOG_PERIOD}}',
      '{{REVIEW_HOLD_PERIOD}}',
      '{{TIMESHEET_CONTACT}}',
      '{{VIEW_LOG_PERIOD}}',
    ]);

    const unauthCurrentResp: Tests_Routes_Notice_NoticeRoutes_Response = await fetch(`${baseUrl}/api/v1/notice/current`);

    expect(unauthCurrentResp.status).toBe(401);

    const badAckResp: Tests_Routes_Notice_NoticeRoutes_Response = await fetch(`${baseUrl}/api/v1/notice/acknowledge`, {
      body: JSON.stringify({ version: 'not-a-number' }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(empCookies),
        'origin': baseUrl,
        'x-csrf-token': empCookies['clockatoo_csrf'] ?? '',
      },
      method: 'POST',
    });

    expect(badAckResp.status).toBe(400);

    return;
  });

  return;
});
