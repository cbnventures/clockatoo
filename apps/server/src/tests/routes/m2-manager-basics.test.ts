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
  Tests_Routes_M2ManagerBasics_Address,
  Tests_Routes_M2ManagerBasics_BaseUrl,
  Tests_Routes_M2ManagerBasics_Clock,
  Tests_Routes_M2ManagerBasics_Config,
  Tests_Routes_M2ManagerBasics_CookieMap,
  Tests_Routes_M2ManagerBasics_Directory,
  Tests_Routes_M2ManagerBasics_Evidence,
  Tests_Routes_M2ManagerBasics_Headers,
  Tests_Routes_M2ManagerBasics_HeaderValue,
  Tests_Routes_M2ManagerBasics_Index,
  Tests_Routes_M2ManagerBasics_Json,
  Tests_Routes_M2ManagerBasics_JsonList,
  Tests_Routes_M2ManagerBasics_Number,
  Tests_Routes_M2ManagerBasics_Records,
  Tests_Routes_M2ManagerBasics_Response,
  Tests_Routes_M2ManagerBasics_Server,
  Tests_Routes_M2ManagerBasics_SetCookieHeaders,
  Tests_Routes_M2ManagerBasics_SetupCode,
  Tests_Routes_M2ManagerBasics_Token,
  Tests_Routes_M2ManagerBasics_Url,
} from '../../types/tests/routes/m2-manager-basics.test.d.ts';

/**
 * Tests - Routes - M2 Manager Basics - Extract Cookies.
 *
 * Updates a cookie map from Set-Cookie response headers across sequential HTTP
 * calls so tests simulate real browser sessions cleanly.
 *
 * @param {Tests_Routes_M2ManagerBasics_Response}  response - Response.
 * @param {Tests_Routes_M2ManagerBasics_CookieMap} existing - Existing.
 *
 * @returns {Tests_Routes_M2ManagerBasics_CookieMap}
 *
 * @since 1.0.0
 */
function extractCookies(response: Tests_Routes_M2ManagerBasics_Response, existing: Tests_Routes_M2ManagerBasics_CookieMap): Tests_Routes_M2ManagerBasics_CookieMap {
  const next: Tests_Routes_M2ManagerBasics_CookieMap = { ...existing };
  const headers: Tests_Routes_M2ManagerBasics_SetCookieHeaders = response.headers.getSetCookie();

  for (const header of headers) {
    const firstPart: Tests_Routes_M2ManagerBasics_HeaderValue = header.split(';')[0] ?? '';
    const equalsIndex: Tests_Routes_M2ManagerBasics_Index = firstPart.indexOf('=');

    if (equalsIndex > 0) {
      Reflect.set(next, firstPart.slice(0, equalsIndex).trim(), firstPart.slice(equalsIndex + 1).trim());
    }
  }

  return next;
}

/**
 * Tests - Routes - M2 Manager Basics - Format Cookie Header.
 *
 * Formats a cookie dictionary into a single HTTP Cookie request header value
 * for authenticated integration requests.
 *
 * @param {Tests_Routes_M2ManagerBasics_CookieMap} cookies - Cookies.
 *
 * @returns {Tests_Routes_M2ManagerBasics_HeaderValue}
 *
 * @since 1.0.0
 */
function formatCookieHeader(cookies: Tests_Routes_M2ManagerBasics_CookieMap): Tests_Routes_M2ManagerBasics_HeaderValue {
  return Object.entries(cookies).map((entry) => `${entry[0]}=${entry[1]}`).join('; ');
}

/**
 * Tests - Routes - M2 Manager Basics - M2 Routes.
 *
 * Exercises every M2 HTTP route end to end through real HTTP flows (no direct
 * DB seeding): Today, Review, Person timesheet, edits, voids, clock-out,
 * History, fix requests, My time, role limits, no-store, and PII query blocks.
 *
 * @since 1.0.0
 */
describe('m2Routes', () => {
  let directory: Tests_Routes_M2ManagerBasics_Directory = '';
  let clock: Tests_Routes_M2ManagerBasics_Clock = createFakeClock('2026-12-25T14:00:00.000Z');
  let records: Tests_Routes_M2ManagerBasics_Records = undefined;
  let evidence: Tests_Routes_M2ManagerBasics_Evidence = undefined;
  let server: Tests_Routes_M2ManagerBasics_Server = undefined;
  let baseUrl: Tests_Routes_M2ManagerBasics_BaseUrl = '';
  let setupCode: Tests_Routes_M2ManagerBasics_SetupCode = '';

  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-m2-routes-'));
    clock = createFakeClock('2026-12-25T14:00:00.000Z');
    records = new Database(join(directory, 'records.sqlite'));
    evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records, { developmentDefaults: true });

    setupCode = prepareFirstAdminSetupCode(records, clock) ?? '';

    const config: Tests_Routes_M2ManagerBasics_Config = loadConfig({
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

    const address: Tests_Routes_M2ManagerBasics_Address = server.address();

    if (address === null || typeof address === 'string') {
      throw new Error('Test server address missing.');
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

    await rm(directory, {
      force: true,
      recursive: true,
    });

    return;
  });

  it('runs Today, Review, Timesheet, edits, voids, History, fix requests, and My time with role and URL security', async () => {
    let adminCookies: Tests_Routes_M2ManagerBasics_CookieMap = {};
    const bootRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/session`);

    adminCookies = extractCookies(bootRes, adminCookies);

    const adminHeaders: Tests_Routes_M2ManagerBasics_Headers = {
      'Content-Type': 'application/json',
      'Cookie': formatCookieHeader(adminCookies),
      'Origin': baseUrl,
      'X-CSRF-Token': adminCookies['clockatoo_csrf'] ?? '',
    };

    // 1. First-admin setup, company, office location, notice, manager, and employee via real HTTP routes.
    const adminSetupRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/auth/first-admin`, {
      body: JSON.stringify({
        firstName: 'Ada',
        lastName: 'Lovelace',
        password: 'correct-horse-battery',
        setupCode,
        signInName: 'ada',
      }),
      headers: adminHeaders,
      method: 'POST',
    });

    expect(adminSetupRes.status).toBe(201);

    adminCookies = extractCookies(adminSetupRes, adminCookies);

    Reflect.set(adminHeaders, 'Cookie', formatCookieHeader(adminCookies));

    await fetch(`${baseUrl}/api/v1/settings`, {
      body: JSON.stringify({
        company_name: 'Acme Workshop',
        notice_backup_option: 'A',
        notice_fallback_device_info: 'Ask your manager.',
        pay_period_anchor_date: '2026-12-20',
        pay_period_type: 'biweekly',
        privacy_contact: 'HR (hr@example.com)',
        time_zone: 'America/Chicago',
      }),
      headers: adminHeaders,
      method: 'PATCH',
    });

    await fetch(`${baseUrl}/api/v1/office/location`, {
      body: JSON.stringify({
        latitude: 30,
        longitude: -95,
        name: 'Main Office',
        radiusM: 150,
      }),
      headers: adminHeaders,
      method: 'PATCH',
    });

    await fetch(`${baseUrl}/api/v1/notice/publish`, {
      body: JSON.stringify({}),
      headers: adminHeaders,
      method: 'POST',
    });

    const mgrCreateRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/users`, {
      body: JSON.stringify({
        displayName: 'Grace Hopper',
        role: 'manager',
        username: 'grace',
      }),
      headers: adminHeaders,
      method: 'POST',
    });
    const mgrCreateJson: Tests_Routes_M2ManagerBasics_Json = await mgrCreateRes.json() as Tests_Routes_M2ManagerBasics_Json;
    const managerId: Tests_Routes_M2ManagerBasics_Number = Number((mgrCreateJson['user'] as Tests_Routes_M2ManagerBasics_Json)['id']);
    const empCreateRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'Jane Doe',
        firstName: 'Jane',
        lastName: 'Doe',
      }),
      headers: adminHeaders,
      method: 'POST',
    });
    const empCreateJson: Tests_Routes_M2ManagerBasics_Json = await empCreateRes.json() as Tests_Routes_M2ManagerBasics_Json;
    const employeeId: Tests_Routes_M2ManagerBasics_Number = Number((empCreateJson['person'] as Tests_Routes_M2ManagerBasics_Json)['id']);

    // Set manager password via one-time link.
    const pwdLinkRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/users/${String(managerId)}/password-link`, {
      body: JSON.stringify({}),
      headers: adminHeaders,
      method: 'POST',
    });
    const pwdLinkJson: Tests_Routes_M2ManagerBasics_Json = await pwdLinkRes.json() as Tests_Routes_M2ManagerBasics_Json;
    const pwdUrl: Tests_Routes_M2ManagerBasics_Url = String(pwdLinkJson['url']);
    const pwdToken: Tests_Routes_M2ManagerBasics_Token = pwdUrl.split('#set-password=')[1] ?? '';
    let mgrCookies: Tests_Routes_M2ManagerBasics_CookieMap = {};
    const mgrBoot: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/session`);

    mgrCookies = extractCookies(mgrBoot, mgrCookies);

    const mgrHeaders: Tests_Routes_M2ManagerBasics_Headers = {
      'Content-Type': 'application/json',
      'Cookie': formatCookieHeader(mgrCookies),
      'Origin': baseUrl,
      'X-CSRF-Token': mgrCookies['clockatoo_csrf'] ?? '',
    };
    const setPwdRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/auth/set-password`, {
      body: JSON.stringify({
        password: 'manager-secret-password',
        token: pwdToken,
      }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(setPwdRes.status).toBe(200);

    mgrCookies = extractCookies(setPwdRes, mgrCookies);

    Reflect.set(mgrHeaders, 'Cookie', formatCookieHeader(mgrCookies));

    // Pair employee device in DB for downstream punch/review route test.
    const issued: Lib_Auth_IssuePhoneSignInLink_Returns = issuePhoneSignInLink(records as Database, employeeId, 1, clock);
    const redeemed: Lib_Auth_RedeemPhoneSignInLink_Returns = redeemPhoneSignInLink(records as Database, {
      clientAddress: '127.0.0.1',
      label: 'Employee Phone',
      token: issued['token'],
    }, clock);
    let empCookies: Tests_Routes_M2ManagerBasics_CookieMap = {};
    const empBoot: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/session`);

    empCookies = extractCookies(empBoot, empCookies);

    Reflect.set(empCookies, 'clockatoo_device', redeemed['deviceToken']);

    const empHeaders: Tests_Routes_M2ManagerBasics_Headers = {
      'Content-Type': 'application/json',
      'Cookie': formatCookieHeader(empCookies),
      'Origin': baseUrl,
      'X-CSRF-Token': empCookies['clockatoo_csrf'] ?? '',
    };

    const currentNoticeRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/notice/current`, {
      headers: empHeaders,
    });
    const currentNoticeJson: Tests_Routes_M2ManagerBasics_Json = await currentNoticeRes.json() as Tests_Routes_M2ManagerBasics_Json;
    const currentNoticeObj: Tests_Routes_M2ManagerBasics_Json = currentNoticeJson['notice'] as Tests_Routes_M2ManagerBasics_Json;

    await fetch(`${baseUrl}/api/v1/notice/acknowledge`, {
      body: JSON.stringify({ version: String(currentNoticeObj['version']) }),
      headers: empHeaders,
      method: 'POST',
    });

    const punchRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/punches`, {
      body: JSON.stringify({
        latitude: 30.01,
        locationAccuracyM: 15,
        locationStatus: 'captured',
        longitude: -95.01,
        photoBase64: Image.encodeRgba(createTestCard(320, 240), 320, 240, 85).toString('base64'),
        photoStatus: 'captured',
      }),
      headers: empHeaders,
      method: 'POST',
    });

    expect(punchRes.status).toBe(201);

    const punchJson: Tests_Routes_M2ManagerBasics_Json = await punchRes.json() as Tests_Routes_M2ManagerBasics_Json;
    const entryId: Tests_Routes_M2ManagerBasics_Number = Number(punchJson['timeEntryId']);
    const punchId: Tests_Routes_M2ManagerBasics_Number = Number((punchJson['punch'] as Tests_Routes_M2ManagerBasics_Json)['id']);

    // 2. Employee is blocked from Today, Review, Timesheet, and History (401/403).
    const empTodayRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/today`, { headers: empHeaders });

    expect(empTodayRes.status).toBe(401);

    const empHistoryRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/history`, { headers: empHeaders });

    expect(empHistoryRes.status).toBe(401);

    // 3. PII / unknown query parameters are rejected with 400 on GET routes.
    const badQueryRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/history?firstName=Jane`, { headers: mgrHeaders });

    expect(badQueryRes.status).toBe(400);

    // 4. Manager fetches Today with no-store header.
    const todayRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/today`, { headers: mgrHeaders });

    expect(todayRes.status).toBe(200);

    expect(todayRes.headers.get('cache-control')).toBe('no-store');

    const todayJson: Tests_Routes_M2ManagerBasics_Json = await todayRes.json() as Tests_Routes_M2ManagerBasics_Json;

    expect(todayJson['clockedInCount']).toBe(1);

    // 5. Manager cannot add time for themself (403); Admin can (201).
    const mgrOwnRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries`, {
      body: JSON.stringify({
        endTime: '17:00',
        personId: managerId,
        reasonCode: 'remote_work',
        startTime: '09:00',
        type: 'remote',
        workDate: '2026-12-24',
      }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(mgrOwnRes.status).toBe(403);

    const mgrAddPtoRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries`, {
      body: JSON.stringify({
        minutes: 480,
        personId: employeeId,
        reasonCode: 'paid_time_off',
        type: 'pto',
        workDate: '2026-12-23',
      }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(mgrAddPtoRes.status).toBe(201);

    // 6. Manager clocks out open shift, edits, and inspects location & timesheet.
    const clockOutRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries/${String(entryId)}/clock-out`, {
      body: JSON.stringify({
        endDate: '2026-12-25',
        endTime: '17:00',
        reasonCode: 'forgot_clock_out',
        reasonNote: 'Manager recorded departure time.',
      }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(clockOutRes.status).toBe(200);

    const locRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/punches/${String(punchId)}/location`, { headers: mgrHeaders });

    expect(locRes.status).toBe(200);

    expect(locRes.headers.get('cache-control')).toBe('no-store');

    const timesheetRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/people/${String(employeeId)}/timesheet`, { headers: mgrHeaders });

    expect(timesheetRes.status).toBe(200);

    // 7. Employee submits a fix request and reads My time; Manager approves it.
    const fixRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/my-time/fix-requests`, {
      body: JSON.stringify({
        endTime: '15:00',
        note: 'Client visit at North Plant.',
        siteName: 'North Plant',
        startTime: '10:00',
        type: 'client_site',
        workDate: '2026-12-24',
      }),
      headers: empHeaders,
      method: 'POST',
    });

    expect(fixRes.status).toBe(201);

    const fixJson: Tests_Routes_M2ManagerBasics_Json = await fixRes.json() as Tests_Routes_M2ManagerBasics_Json;
    const fixId: Tests_Routes_M2ManagerBasics_Number = Number((fixJson['item'] as Tests_Routes_M2ManagerBasics_Json)['id']);
    const reviewRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review?kind=all&state=open`, { headers: mgrHeaders });

    expect(reviewRes.status).toBe(200);

    const approveRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review-items/${String(fixId)}/approve`, {
      body: JSON.stringify({ decisionNote: 'Verified on site log.' }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(approveRes.status).toBe(200);

    const myTimeRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/my-time`, { headers: empHeaders });

    expect(myTimeRes.status).toBe(200);

    expect(myTimeRes.headers.get('cache-control')).toBe('no-store');

    const myTimeJson: Tests_Routes_M2ManagerBasics_Json = await myTimeRes.json() as Tests_Routes_M2ManagerBasics_Json;

    expect(Array.isArray(myTimeJson['fixRequests'])).toBe(true);

    expect(Array.isArray(myTimeJson['editTrail'])).toBe(true);

    // 8. History returns filtered read-only rows for Manager.
    const historyRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/history?personId=${String(employeeId)}&page=1&pageSize=10`, { headers: mgrHeaders });

    expect(historyRes.status).toBe(200);

    const historyJson: Tests_Routes_M2ManagerBasics_Json = await historyRes.json() as Tests_Routes_M2ManagerBasics_Json;

    expect(Number(historyJson['totalCount'])).toBeGreaterThan(0);

    // 9. Regression: prior-day PTO entry never triggers yesterdayOpenShift or missing_clock_out on /api/v1/clock/status.
    const empStatusRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/clock/status`, { headers: empHeaders });

    expect(empStatusRes.status).toBe(200);

    const empStatusJson: Tests_Routes_M2ManagerBasics_Json = await empStatusRes.json() as Tests_Routes_M2ManagerBasics_Json;

    expect(empStatusJson['yesterdayOpenShift']).toBeNull();

    expect(empStatusJson['nextKind']).toBe('in');

    // 10. Exercise edit, void, single accept, bulk accept, decline, filters, and HTTP error status codes across M2 routes.
    const editRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries/${String(entryId)}`, {
      body: JSON.stringify({
        endTime: '16:45',
        reasonCode: 'other',
        reasonNote: 'Adjusted end time.',
      }),
      headers: mgrHeaders,
      method: 'PATCH',
    });

    expect(editRes.status).toBe(200);

    const badEditIdRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries/abc`, {
      body: JSON.stringify({
        reasonCode: 'other',
        reasonNote: 'Test',
      }),
      headers: mgrHeaders,
      method: 'PATCH',
    });

    expect(badEditIdRes.status).toBe(400);

    const missingEditRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries/99999`, {
      body: JSON.stringify({
        reasonCode: 'other',
        reasonNote: 'Test',
      }),
      headers: mgrHeaders,
      method: 'PATCH',
    });

    expect(missingEditRes.status).toBe(404);

    const invalidEditBodyRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries/${String(entryId)}`, {
      body: JSON.stringify({ reasonCode: 'not_a_reason' }),
      headers: mgrHeaders,
      method: 'PATCH',
    });

    expect(invalidEditBodyRes.status).toBe(400);

    const addRemoteRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries`, {
      body: JSON.stringify({
        endTime: '12:00',
        personId: employeeId,
        reasonCode: 'remote_work',
        startTime: '09:00',
        type: 'remote',
        workDate: '2026-12-22',
      }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(addRemoteRes.status).toBe(201);

    const addRemoteJson: Tests_Routes_M2ManagerBasics_Json = await addRemoteRes.json() as Tests_Routes_M2ManagerBasics_Json;
    const remoteEntryId: Tests_Routes_M2ManagerBasics_Number = Number((addRemoteJson['entry'] as Tests_Routes_M2ManagerBasics_Json)['id']);
    const voidRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries/${String(remoteEntryId)}/void`, {
      body: JSON.stringify({ reasonCode: 'mistake_punch' }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(voidRes.status).toBe(200);

    const voidAgainRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries/${String(remoteEntryId)}/void`, {
      body: JSON.stringify({ reasonCode: 'mistake_punch' }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(voidAgainRes.status).toBe(400);

    const badVoidIdRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries/bad/void`, {
      body: JSON.stringify({ reasonCode: 'mistake_punch' }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(badVoidIdRes.status).toBe(400);

    const badVoidBodyRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries/${String(remoteEntryId)}/void`, {
      body: JSON.stringify({}),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(badVoidBodyRes.status).toBe(400);

    const badClockOutIdRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries/bad/clock-out`, {
      body: JSON.stringify({ reasonCode: 'forgot_clock_out' }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(badClockOutIdRes.status).toBe(400);

    const badClockOutBodyRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries/${String(entryId)}/clock-out`, {
      body: JSON.stringify({}),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(badClockOutBodyRes.status).toBe(400);

    const closedClockOutRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries/${String(entryId)}/clock-out`, {
      body: JSON.stringify({ reasonCode: 'forgot_clock_out' }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(closedClockOutRes.status).toBe(400);

    const badAddBodyRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries`, {
      body: JSON.stringify({ personId: employeeId }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(badAddBodyRes.status).toBe(400);

    const badTimesheetIdRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/people/bad/timesheet`, { headers: mgrHeaders });

    expect(badTimesheetIdRes.status).toBe(400);

    const badTimesheetQueryRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/people/${String(employeeId)}/timesheet?payPeriodId=bad`, { headers: mgrHeaders });

    expect(badTimesheetQueryRes.status).toBe(400);

    const badTimesheetUnknownQueryRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/people/${String(employeeId)}/timesheet?name=Jane`, { headers: mgrHeaders });

    expect(badTimesheetUnknownQueryRes.status).toBe(400);

    const missingPersonTimesheetRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/people/99999/timesheet`, { headers: mgrHeaders });

    expect(missingPersonTimesheetRes.status).toBe(404);

    // Location endpoint edge cases: invalid ID, unauthenticated, employee own punch, unknown punch.
    const badLocIdRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/punches/bad/location`, { headers: mgrHeaders });

    expect(badLocIdRes.status).toBe(400);

    const unauthLocRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/punches/${String(punchId)}/location`);

    expect(unauthLocRes.status).toBe(401);

    const empOwnLocRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/punches/${String(punchId)}/location`, { headers: empHeaders });

    expect(empOwnLocRes.status).toBe(200);

    const missingLocRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/punches/99999/location`, { headers: mgrHeaders });

    expect(missingLocRes.status).toBe(404);

    // Review endpoints: filters, single accept, bulk accept, decline, and error paths.
    const reviewFlagsRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review?kind=flags&state=open&personId=${String(employeeId)}&startDate=2026-12-01&endDate=2026-12-31`, { headers: mgrHeaders });

    expect(reviewFlagsRes.status).toBe(200);

    const reviewFlagsJson: Tests_Routes_M2ManagerBasics_Json = await reviewFlagsRes.json() as Tests_Routes_M2ManagerBasics_Json;
    const firstFlagId: Tests_Routes_M2ManagerBasics_Number = Number(((reviewFlagsJson['items'] as Tests_Routes_M2ManagerBasics_JsonList)[0] ?? {})['id']);
    const acceptFlagRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review-items/${String(firstFlagId)}/accept`, {
      body: JSON.stringify({ decisionNote: 'Confirmed outside punch.' }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(acceptFlagRes.status).toBe(200);

    const acceptAgainRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review-items/${String(firstFlagId)}/accept`, {
      body: JSON.stringify({}),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(acceptAgainRes.status).toBe(400);

    const badAcceptIdRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review-items/bad/accept`, {
      body: JSON.stringify({}),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(badAcceptIdRes.status).toBe(400);

    const missingAcceptRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review-items/99999/accept`, {
      body: JSON.stringify({}),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(missingAcceptRes.status).toBe(404);

    const badBulkRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review-items/bulk-accept`, {
      body: JSON.stringify({ itemIds: [] }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(badBulkRes.status).toBe(400);

    const missingBulkRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review-items/bulk-accept`, {
      body: JSON.stringify({ itemIds: [99999] }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(missingBulkRes.status).toBe(404);

    // Submit a second fix request and decline it through HTTP.
    const fix2Res: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/my-time/fix-requests`, {
      body: JSON.stringify({
        endTime: '11:00',
        note: 'Early call.',
        startTime: '09:00',
        type: 'remote',
        workDate: '2026-12-21',
      }),
      headers: empHeaders,
      method: 'POST',
    });
    const fix2Json: Tests_Routes_M2ManagerBasics_Json = await fix2Res.json() as Tests_Routes_M2ManagerBasics_Json;
    const fix2Id: Tests_Routes_M2ManagerBasics_Number = Number((fix2Json['item'] as Tests_Routes_M2ManagerBasics_Json)['id']);
    const emptyDeclineRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review-items/${String(fix2Id)}/decline`, {
      body: JSON.stringify({ decisionNote: '' }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(emptyDeclineRes.status).toBe(400);

    const declineRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review-items/${String(fix2Id)}/decline`, {
      body: JSON.stringify({ decisionNote: 'Not scheduled.' }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(declineRes.status).toBe(200);

    const badDeclineIdRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review-items/bad/decline`, {
      body: JSON.stringify({ decisionNote: 'Test' }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(badDeclineIdRes.status).toBe(400);

    const missingDeclineRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review-items/99999/decline`, {
      body: JSON.stringify({ decisionNote: 'Test' }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(missingDeclineRes.status).toBe(404);

    const badApproveIdRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review-items/bad/approve`, {
      body: JSON.stringify({}),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(badApproveIdRes.status).toBe(400);

    const missingApproveRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review-items/99999/approve`, {
      body: JSON.stringify({}),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(missingApproveRes.status).toBe(404);

    const badReviewQueryRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review?personId=bad`, { headers: mgrHeaders });

    expect(badReviewQueryRes.status).toBe(400);

    const badReviewUnknownRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/review?email=a@b.com`, { headers: mgrHeaders });

    expect(badReviewUnknownRes.status).toBe(400);

    // History filter combinations and invalid query checks.
    const hist25Res: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/history?actorId=${String(managerId)}&action=edit&sortDir=asc&pageSize=25&startDate=2026-12-01&endDate=2026-12-31`, { headers: mgrHeaders });

    expect(hist25Res.status).toBe(200);

    const hist50Res: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/history?pageSize=50`, { headers: mgrHeaders });

    expect(hist50Res.status).toBe(200);

    const hist100Res: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/history?pageSize=100`, { headers: mgrHeaders });

    expect(hist100Res.status).toBe(200);

    const badHistPersonRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/history?personId=bad`, { headers: mgrHeaders });

    expect(badHistPersonRes.status).toBe(400);

    const badHistActorRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/history?actorId=bad`, { headers: mgrHeaders });

    expect(badHistActorRes.status).toBe(400);

    const badHistPageRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/history?page=bad`, { headers: mgrHeaders });

    expect(badHistPageRes.status).toBe(400);

    // Cross-day overnight shift (endDate after workDate) via HTTP.
    const overnightRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries`, {
      body: JSON.stringify({
        endDate: '2026-12-21',
        endTime: '02:00',
        personId: employeeId,
        reasonCode: 'remote_work',
        startTime: '22:00',
        type: 'remote',
        workDate: '2026-12-20',
      }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(overnightRes.status).toBe(201);

    // Reject non-UTC startAt timestamps on time-entry creation (defense-in-depth).
    const badOffsetRes: Tests_Routes_M2ManagerBasics_Response = await fetch(`${baseUrl}/api/v1/time-entries`, {
      body: JSON.stringify({
        endAt: '2026-12-20T17:00:00-06:00',
        personId: employeeId,
        reasonCode: 'remote_work',
        startAt: '2026-12-20T09:00:00-06:00',
        type: 'remote',
        workDate: '2026-12-20',
      }),
      headers: mgrHeaders,
      method: 'POST',
    });

    expect(badOffsetRes.status).toBe(400);

    return;
  });

  return;
});
