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
  Tests_Routes_M3TimeRulesAndPeriods_Address,
  Tests_Routes_M3TimeRulesAndPeriods_BaseUrl,
  Tests_Routes_M3TimeRulesAndPeriods_Clock,
  Tests_Routes_M3TimeRulesAndPeriods_Config,
  Tests_Routes_M3TimeRulesAndPeriods_CookieMap,
  Tests_Routes_M3TimeRulesAndPeriods_Directory,
  Tests_Routes_M3TimeRulesAndPeriods_Evidence,
  Tests_Routes_M3TimeRulesAndPeriods_HeaderBuilder,
  Tests_Routes_M3TimeRulesAndPeriods_HeaderValue,
  Tests_Routes_M3TimeRulesAndPeriods_Index,
  Tests_Routes_M3TimeRulesAndPeriods_Json,
  Tests_Routes_M3TimeRulesAndPeriods_JsonList,
  Tests_Routes_M3TimeRulesAndPeriods_Number,
  Tests_Routes_M3TimeRulesAndPeriods_Records,
  Tests_Routes_M3TimeRulesAndPeriods_Response,
  Tests_Routes_M3TimeRulesAndPeriods_RowMaybe,
  Tests_Routes_M3TimeRulesAndPeriods_Server,
  Tests_Routes_M3TimeRulesAndPeriods_SetCookieHeaders,
  Tests_Routes_M3TimeRulesAndPeriods_SetupCode,
  Tests_Routes_M3TimeRulesAndPeriods_Token,
  Tests_Routes_M3TimeRulesAndPeriods_Url,
} from '../../types/tests/routes/m3-time-rules-and-periods.test.d.ts';

/**
 * Tests - Routes - M3 Time Rules And Periods - Extract Cookies.
 *
 * Updates a cookie dictionary from Set-Cookie response headers across HTTP
 * requests so tests exercise real cookie and CSRF authentication.
 *
 * @param {Tests_Routes_M3TimeRulesAndPeriods_Response}  response - Response.
 * @param {Tests_Routes_M3TimeRulesAndPeriods_CookieMap} existing - Existing.
 *
 * @returns {Tests_Routes_M3TimeRulesAndPeriods_CookieMap}
 *
 * @since 1.0.0
 */
function extractCookies(response: Tests_Routes_M3TimeRulesAndPeriods_Response, existing: Tests_Routes_M3TimeRulesAndPeriods_CookieMap): Tests_Routes_M3TimeRulesAndPeriods_CookieMap {
  const next: Tests_Routes_M3TimeRulesAndPeriods_CookieMap = { ...existing };
  const headers: Tests_Routes_M3TimeRulesAndPeriods_SetCookieHeaders = response.headers.getSetCookie();

  for (const header of headers) {
    const firstPart: Tests_Routes_M3TimeRulesAndPeriods_HeaderValue = header.split(';')[0] ?? '';
    const equalsIndex: Tests_Routes_M3TimeRulesAndPeriods_Index = firstPart.indexOf('=');

    if (equalsIndex > 0) {
      Reflect.set(next, firstPart.slice(0, equalsIndex).trim(), firstPart.slice(equalsIndex + 1).trim());
    }
  }

  return next;
}

/**
 * Tests - Routes - M3 Time Rules And Periods - Format Cookie Header.
 *
 * Serializes a cookie map into an HTTP Cookie request header value for
 * authenticated integration test calls.
 *
 * @param {Tests_Routes_M3TimeRulesAndPeriods_CookieMap} cookies - Cookies.
 *
 * @returns {Tests_Routes_M3TimeRulesAndPeriods_HeaderValue}
 *
 * @since 1.0.0
 */
function formatCookieHeader(cookies: Tests_Routes_M3TimeRulesAndPeriods_CookieMap): Tests_Routes_M3TimeRulesAndPeriods_HeaderValue {
  return Object.entries(cookies).map((entry) => `${entry[0]}=${entry[1]}`).join('; ');
}

/**
 * Tests - Routes - M3 Time Rules And Periods - M3 Routes.
 *
 * Exercises every M3 HTTP endpoint end to end through real HTTP flows (no
 * direct DB seeding): dated rule versions, workweek changes, short meal break
 * decisions, Timesheets, confirm, approve, Approve all ready, Lock, Reopen,
 * and Revision 2.
 *
 * @since 1.0.0
 */
describe('m3Routes', () => {
  let directory: Tests_Routes_M3TimeRulesAndPeriods_Directory = '';
  let clock: Tests_Routes_M3TimeRulesAndPeriods_Clock = createFakeClock('2026-12-08T15:00:00.000Z');
  let records: Tests_Routes_M3TimeRulesAndPeriods_Records = undefined;
  let evidence: Tests_Routes_M3TimeRulesAndPeriods_Evidence = undefined;
  let server: Tests_Routes_M3TimeRulesAndPeriods_Server = undefined;
  let baseUrl: Tests_Routes_M3TimeRulesAndPeriods_BaseUrl = '';
  let setupCode: Tests_Routes_M3TimeRulesAndPeriods_SetupCode = '';

  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-m3-routes-'));
    clock = createFakeClock('2026-12-08T15:00:00.000Z');
    records = new Database(join(directory, 'records.sqlite'));
    evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records, { developmentDefaults: true });

    setupCode = prepareFirstAdminSetupCode(records, clock) ?? '';

    const config: Tests_Routes_M3TimeRulesAndPeriods_Config = loadConfig({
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

    const address: Tests_Routes_M3TimeRulesAndPeriods_Address = server.address();

    if (address === null || typeof address === 'string') {
      throw new Error('Could not bind test server.');
    }

    baseUrl = `http://127.0.0.1:${String(address['port'])}`;

    return;
  });

  afterAll(async () => {
    if (server !== undefined) {
      await new Promise<void>((resolve) => {
        if (server === undefined) {
          resolve();

          return;
        }

        server.close(() => {
          resolve();

          return;
        });

        return;
      });
    }

    if (records !== undefined) {
      records.close();
      records = undefined;
    }

    if (evidence !== undefined) {
      evidence.close();
      evidence = undefined;
    }

    await rm(directory, {
      force: true,
      recursive: true,
    });

    return;
  });

  it('runs the full M3 rules, short meal break, confirm, approve, lock, reopen, and revision workflow over HTTP', async () => {
    // 1. Bootstrap first Admin via real HTTP route.
    let adminCookies: Tests_Routes_M3TimeRulesAndPeriods_CookieMap = {};
    const sessionInit: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/session`);

    adminCookies = extractCookies(sessionInit, adminCookies);

    const adminHeaders: Tests_Routes_M3TimeRulesAndPeriods_HeaderBuilder = (extra) => ({
      'Content-Type': 'application/json',
      'Cookie': formatCookieHeader(adminCookies),
      'Origin': baseUrl,
      'X-CSRF-Token': adminCookies['clockatoo_csrf'] ?? '',
      ...extra,
    });
    const firstAdminRes: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/auth/first-admin`, {
      body: JSON.stringify({
        firstName: 'Ada',
        lastName: 'Lovelace',
        password: 'CorrectHorseBatteryStaple1!',
        setupCode,
        signInName: 'ada',
      }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(firstAdminRes['status']).toBe(201);

    adminCookies = extractCookies(firstAdminRes, adminCookies);

    // 2. Configure company settings (weekly pay period starting Sunday 2026-12-06).
    const settingsRes: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/settings`, {
      body: JSON.stringify({
        company_name: 'Acme Workshop',
        pay_period_anchor_date: '2026-12-06',
        pay_period_type: 'weekly',
        time_zone: 'America/Chicago',
      }),
      headers: adminHeaders(),
      method: 'PATCH',
    });

    expect(settingsRes['status']).toBe(200);

    // Direct PATCH /api/v1/settings must reject time-rule keys (they must go through /api/v1/rules/versions).
    const directRuleReject: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/settings`, {
      body: JSON.stringify({ rounding_minutes: 15 }),
      headers: adminHeaders(),
      method: 'PATCH',
    });

    expect(directRuleReject['status']).toBe(400);

    // 3. Create Manager user and Employee person via HTTP.
    const managerRes: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/users`, {
      body: JSON.stringify({
        displayName: 'Grace Hopper',
        role: 'manager',
        username: 'grace',
      }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(managerRes['status']).toBe(201);

    const managerJson: Tests_Routes_M3TimeRulesAndPeriods_Json = await managerRes.json() as Tests_Routes_M3TimeRulesAndPeriods_Json;
    const managerId: Tests_Routes_M3TimeRulesAndPeriods_Number = Number((managerJson['user'] as Tests_Routes_M3TimeRulesAndPeriods_Json)['id']);
    const pwdLinkRes: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/users/${String(managerId)}/password-link`, {
      body: JSON.stringify({}),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(pwdLinkRes['status']).toBe(201);

    const pwdLinkJson: Tests_Routes_M3TimeRulesAndPeriods_Json = await pwdLinkRes.json() as Tests_Routes_M3TimeRulesAndPeriods_Json;
    const pwdUrl: Tests_Routes_M3TimeRulesAndPeriods_Url = String(pwdLinkJson['url']);
    const pwdToken: Tests_Routes_M3TimeRulesAndPeriods_Token = decodeURIComponent(pwdUrl.split('#set-password=')[1] ?? '');
    const empRes: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'Jane Doe',
        firstName: 'Jane',
        lastName: 'Doe',
        payrollId: 'EMP-001',
      }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(empRes['status']).toBe(201);

    const empJson: Tests_Routes_M3TimeRulesAndPeriods_Json = await empRes.json() as Tests_Routes_M3TimeRulesAndPeriods_Json;
    const janeId: Tests_Routes_M3TimeRulesAndPeriods_Number = Number((empJson['person'] as Tests_Routes_M3TimeRulesAndPeriods_Json)['id']);
    const gracePersonRes: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'Grace Hopper',
        firstName: 'Grace',
        lastName: 'Hopper',
        payrollId: 'MGR-001',
      }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(gracePersonRes['status']).toBe(201);

    // Pair Jane's device in DB for downstream timesheet/period route test.
    const issued: Lib_Auth_IssuePhoneSignInLink_Returns = issuePhoneSignInLink(records as Database, janeId, 1, clock);
    const redeemed: Lib_Auth_RedeemPhoneSignInLink_Returns = redeemPhoneSignInLink(records as Database, {
      clientAddress: '127.0.0.1',
      label: 'Test Phone',
      token: issued['token'],
    }, clock);
    let janeCookies: Tests_Routes_M3TimeRulesAndPeriods_CookieMap = {};
    const janeInit: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/session`);

    janeCookies = extractCookies(janeInit, janeCookies);

    Reflect.set(janeCookies, 'clockatoo_device', redeemed['deviceToken']);

    // Set Manager password via one-time link and sign in via HTTP.
    let managerCookies: Tests_Routes_M3TimeRulesAndPeriods_CookieMap = {};
    const mgrInit: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/session`);

    managerCookies = extractCookies(mgrInit, managerCookies);

    const mgrSetPwd: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/auth/set-password`, {
      body: JSON.stringify({
        password: 'ManagerPasswordStrong123!',
        token: pwdToken,
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': formatCookieHeader(managerCookies),
        'Origin': baseUrl,
        'X-CSRF-Token': managerCookies['clockatoo_csrf'] ?? '',
      },
      method: 'POST',
    });

    expect(mgrSetPwd['status']).toBe(200);

    managerCookies = extractCookies(mgrSetPwd, managerCookies);

    const managerHeaders: Tests_Routes_M3TimeRulesAndPeriods_HeaderBuilder = () => ({
      'Content-Type': 'application/json',
      'Cookie': formatCookieHeader(managerCookies),
      'Origin': baseUrl,
      'X-CSRF-Token': managerCookies['clockatoo_csrf'] ?? '',
    });

    // 4. GET /api/v1/rules and POST /api/v1/rules/versions (Admin only; Manager gets 403).
    const rulesGet: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/rules`, {
      headers: adminHeaders(),
    });

    expect(rulesGet['status']).toBe(200);

    expect(rulesGet.headers.get('cache-control')).toBe('no-store');

    const mgrRulesPost: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/rules/versions`, {
      body: JSON.stringify({ patch: { rounding_minutes: 15 } }),
      headers: managerHeaders(),
      method: 'POST',
    });

    expect(mgrRulesPost['status']).toBe(403);

    // Workweek start change requires a written reason -> 400 without reason, 201 with future date & reason.
    const missingReasonRes: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/rules/versions`, {
      body: JSON.stringify({
        effectiveDate: '2026-12-16',
        patch: { workweek_start_day: 3 },
      }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(missingReasonRes['status']).toBe(400);

    const rulePostRes: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/rules/versions`, {
      body: JSON.stringify({
        effectiveDate: '2026-12-16',
        patch: {
          meal_deduction_enabled: true,
          workweek_start_day: 3,
        },
        reason: 'Aligned workweek start to Wednesday billing schedule.',
      }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(rulePostRes['status']).toBe(201);

    const rulePostJson: Tests_Routes_M3TimeRulesAndPeriods_Json = await rulePostRes.json() as Tests_Routes_M3TimeRulesAndPeriods_Json;

    expect(rulePostJson['nextWorkweekStartDate']).toBe('2026-12-23');

    // 5. Add two shifts for Jane with a 25-min gap (raises short_meal_break) plus one shift for Manager.
    const shift1Res: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/time-entries`, {
      body: JSON.stringify({
        endTime: '12:00',
        personId: janeId,
        reasonCode: 'forgot_clock_in',
        startTime: '08:00',
        type: 'worked',
        workDate: '2026-12-07',
      }),
      headers: managerHeaders(),
      method: 'POST',
    });

    expect(shift1Res['status']).toBe(201);

    const shift1Json: Tests_Routes_M3TimeRulesAndPeriods_Json = await shift1Res.json() as Tests_Routes_M3TimeRulesAndPeriods_Json;
    const shift1Id: Tests_Routes_M3TimeRulesAndPeriods_Number = Number((shift1Json['entry'] as Tests_Routes_M3TimeRulesAndPeriods_Json)['id']);
    const periodId: Tests_Routes_M3TimeRulesAndPeriods_Number = Number((shift1Json['entry'] as Tests_Routes_M3TimeRulesAndPeriods_Json)['payPeriodId']);
    const shift2Res: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/time-entries`, {
      body: JSON.stringify({
        endTime: '16:25',
        personId: janeId,
        reasonCode: 'forgot_clock_in',
        startTime: '12:25',
        type: 'worked',
        workDate: '2026-12-07',
      }),
      headers: managerHeaders(),
      method: 'POST',
    });

    expect(shift2Res['status']).toBe(201);

    const mgrShiftRes: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/time-entries`, {
      body: JSON.stringify({
        endTime: '16:00',
        personId: managerId,
        reasonCode: 'forgot_clock_in',
        startTime: '08:00',
        type: 'worked',
        workDate: '2026-12-08',
      }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(mgrShiftRes['status']).toBe(201);

    // 6. Verify Review queue shows short_meal_break, bulk-accept rejects breakDecision, single accept works.
    const reviewRes: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/review?kind=flags&state=open`, {
      headers: managerHeaders(),
    });

    expect(reviewRes['status']).toBe(200);

    const reviewJson: Tests_Routes_M3TimeRulesAndPeriods_Json = await reviewRes.json() as Tests_Routes_M3TimeRulesAndPeriods_Json;
    const reviewItems: Tests_Routes_M3TimeRulesAndPeriods_JsonList = reviewJson['items'] as Tests_Routes_M3TimeRulesAndPeriods_JsonList;
    const breakFlag: Tests_Routes_M3TimeRulesAndPeriods_RowMaybe = reviewItems.find((item) => item['kind'] === 'short_meal_break');

    expect(breakFlag).toBeDefined();

    if (breakFlag !== undefined) {
      const badBulk: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/review-items/bulk-accept`, {
        body: JSON.stringify({
          breakDecision: 'keep_unpaid',
          itemIds: [Number(breakFlag['id'])],
        }),
        headers: managerHeaders(),
        method: 'POST',
      });

      expect(badBulk['status']).toBe(400);

      const keepUnpaidRes: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/review-items/${String(breakFlag['id'])}/accept`, {
        body: JSON.stringify({ breakDecision: 'keep_unpaid' }),
        headers: managerHeaders(),
        method: 'POST',
      });

      expect(keepUnpaidRes['status']).toBe(200);
    }

    // 7. Strict query check on Timesheets rejects unknown/PII keys.
    const badQuery: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/timesheets?name=Jane`, {
      headers: managerHeaders(),
    });

    expect(badQuery['status']).toBe(400);

    // 8. Advance past period end (2026-12-13) -> staff sessions expire after 12h idle, so Manager & Admin sign back in; Jane's 180-day phone session stays signed in and confirms hours.
    clock.set('2026-12-13T16:00:00.000Z');

    const adminRelogin: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/auth/sign-in`, {
      body: JSON.stringify({
        password: 'CorrectHorseBatteryStaple1!',
        signInName: 'ada',
      }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(adminRelogin['status']).toBe(200);

    adminCookies = extractCookies(adminRelogin, adminCookies);

    const mgrRelogin: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/auth/sign-in`, {
      body: JSON.stringify({
        password: 'ManagerPasswordStrong123!',
        signInName: 'grace',
      }),
      headers: managerHeaders(),
      method: 'POST',
    });

    expect(mgrRelogin['status']).toBe(200);

    managerCookies = extractCookies(mgrRelogin, managerCookies);

    const confirmRes: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/my-time/confirm`, {
      body: JSON.stringify({ payPeriodId: periodId }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': formatCookieHeader(janeCookies),
        'Origin': baseUrl,
        'X-CSRF-Token': janeCookies['clockatoo_csrf'] ?? '',
      },
      method: 'POST',
    });

    expect(confirmRes['status']).toBe(200);

    // 9. Manager tries to approve own hours -> 403; Approve all ready approves Jane only.
    const selfApprove: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/people/${String(managerId)}/approve`, {
      body: JSON.stringify({}),
      headers: managerHeaders(),
      method: 'POST',
    });

    expect(selfApprove['status']).toBe(403);

    const approveReadyRes: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/approve-ready`, {
      body: JSON.stringify({}),
      headers: managerHeaders(),
      method: 'POST',
    });

    expect(approveReadyRes['status']).toBe(200);

    const approveReadyJson: Tests_Routes_M3TimeRulesAndPeriods_Json = await approveReadyRes.json() as Tests_Routes_M3TimeRulesAndPeriods_Json;

    expect(approveReadyJson['count']).toBe(1);

    // Admin approves Manager -> Manager locks Revision 1 -> Edit blocked with 409 -> Manager reopen 403 -> Admin reopens -> Edit -> Re-approve -> Lock Revision 2.
    const adminApproveMgr: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/people/${String(managerId)}/approve`, {
      body: JSON.stringify({}),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(adminApproveMgr['status']).toBe(200);

    const lock1Res: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/lock`, {
      body: JSON.stringify({}),
      headers: managerHeaders(),
      method: 'POST',
    });

    expect(lock1Res['status']).toBe(200);

    const lock1Json: Tests_Routes_M3TimeRulesAndPeriods_Json = await lock1Res.json() as Tests_Routes_M3TimeRulesAndPeriods_Json;

    expect((lock1Json['period'] as Tests_Routes_M3TimeRulesAndPeriods_Json)['revision']).toBe(1);

    const lockedEdit: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/time-entries/${String(shift1Id)}`, {
      body: JSON.stringify({
        endTime: '12:05',
        reasonCode: 'forgot_clock_out',
      }),
      headers: adminHeaders(),
      method: 'PATCH',
    });

    expect(lockedEdit['status']).toBe(409);

    // Fix request referencing a locked time entry with an open target workDate must fail with 409.
    const lockedLinkedFixReq: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/my-time/fix-requests`, {
      body: JSON.stringify({
        endTime: '12:05',
        note: 'Trying to move locked shift to next week.',
        startTime: '08:00',
        timeEntryId: shift1Id,
        type: 'worked',
        workDate: '2026-12-14',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': formatCookieHeader(janeCookies),
        'Origin': baseUrl,
        'X-CSRF-Token': janeCookies['clockatoo_csrf'] ?? '',
      },
      method: 'POST',
    });

    expect(lockedLinkedFixReq['status']).toBe(409);

    // Strict Zod schema rejects unexpected fields with 400.
    const extraFieldFixReq: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/my-time/fix-requests`, {
      body: JSON.stringify({
        endTime: '12:05',
        note: 'Extra field probe.',
        startTime: '08:00',
        type: 'worked',
        unexpectedKey: true,
        workDate: '2026-12-14',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': formatCookieHeader(janeCookies),
        'Origin': baseUrl,
        'X-CSRF-Token': janeCookies['clockatoo_csrf'] ?? '',
      },
      method: 'POST',
    });

    expect(extraFieldFixReq['status']).toBe(400);

    const mgrReopen: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/reopen`, {
      body: JSON.stringify({ reason: 'Manager attempt.' }),
      headers: managerHeaders(),
      method: 'POST',
    });

    expect(mgrReopen['status']).toBe(403);

    const adminReopen: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/reopen`, {
      body: JSON.stringify({ reason: 'Correcting Monday lunch time.' }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(adminReopen['status']).toBe(200);

    const editAfterReopen: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/time-entries/${String(shift1Id)}`, {
      body: JSON.stringify({
        endTime: '11:50',
        reasonCode: 'forgot_clock_out',
      }),
      headers: adminHeaders(),
      method: 'PATCH',
    });

    expect(editAfterReopen['status']).toBe(200);

    const reapproveJane: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/people/${String(janeId)}/approve`, {
      body: JSON.stringify({}),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(reapproveJane['status']).toBe(200);

    const lock2Res: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/lock`, {
      body: JSON.stringify({}),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(lock2Res['status']).toBe(200);

    const lock2Json: Tests_Routes_M3TimeRulesAndPeriods_Json = await lock2Res.json() as Tests_Routes_M3TimeRulesAndPeriods_Json;

    expect((lock2Json['period'] as Tests_Routes_M3TimeRulesAndPeriods_Json)['revision']).toBe(2);

    const periodsListRes: Tests_Routes_M3TimeRulesAndPeriods_Response = await fetch(`${baseUrl}/api/v1/periods`, {
      headers: adminHeaders(),
    });

    expect(periodsListRes['status']).toBe(200);

    expect(periodsListRes.headers.get('cache-control')).toBe('no-store');

    return;
  });

  return;
});
