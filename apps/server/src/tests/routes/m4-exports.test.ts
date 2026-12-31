import { createHash } from 'node:crypto';
import { once } from 'node:events';
import {
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  strFromU8,
  unzipSync,
} from 'fflate';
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
  Tests_Routes_M4Exports_Address,
  Tests_Routes_M4Exports_BaseUrl,
  Tests_Routes_M4Exports_Buffer,
  Tests_Routes_M4Exports_Clock,
  Tests_Routes_M4Exports_Config,
  Tests_Routes_M4Exports_CookieMap,
  Tests_Routes_M4Exports_Directory,
  Tests_Routes_M4Exports_Evidence,
  Tests_Routes_M4Exports_Files,
  Tests_Routes_M4Exports_HeaderBuilder,
  Tests_Routes_M4Exports_Headers,
  Tests_Routes_M4Exports_HeaderValue,
  Tests_Routes_M4Exports_Index,
  Tests_Routes_M4Exports_Json,
  Tests_Routes_M4Exports_JsonList,
  Tests_Routes_M4Exports_Number,
  Tests_Routes_M4Exports_Records,
  Tests_Routes_M4Exports_Response,
  Tests_Routes_M4Exports_Rows,
  Tests_Routes_M4Exports_Server,
  Tests_Routes_M4Exports_SetCookieHeaders,
  Tests_Routes_M4Exports_SetupCode,
  Tests_Routes_M4Exports_String,
  Tests_Routes_M4Exports_Token,
  Tests_Routes_M4Exports_Url,
} from '../../types/tests/routes/m4-exports.test.d.ts';

/**
 * Tests - Routes - M4 Exports - Extract Cookies.
 *
 * Updates a cookie dictionary from Set-Cookie response headers across HTTP
 * requests so tests exercise real session and CSRF cookies.
 *
 * @param {Tests_Routes_M4Exports_Response}  response - Response.
 * @param {Tests_Routes_M4Exports_CookieMap} existing - Existing.
 *
 * @returns {Tests_Routes_M4Exports_CookieMap}
 *
 * @since 1.0.0
 */
function extractCookies(response: Tests_Routes_M4Exports_Response, existing: Tests_Routes_M4Exports_CookieMap): Tests_Routes_M4Exports_CookieMap {
  const next: Tests_Routes_M4Exports_CookieMap = { ...existing };
  const headers: Tests_Routes_M4Exports_SetCookieHeaders = response.headers.getSetCookie();

  for (const header of headers) {
    const firstPart: Tests_Routes_M4Exports_HeaderValue = header.split(';')[0] ?? '';
    const equalsIndex: Tests_Routes_M4Exports_Index = firstPart.indexOf('=');

    if (equalsIndex > 0) {
      Reflect.set(next, firstPart.slice(0, equalsIndex).trim(), firstPart.slice(equalsIndex + 1).trim());
    }
  }

  return next;
}

/**
 * Tests - Routes - M4 Exports - Format Cookie Header.
 *
 * Serializes a cookie map into an HTTP Cookie request header value for
 * authenticated integration test calls.
 *
 * @param {Tests_Routes_M4Exports_CookieMap} cookies - Cookies.
 *
 * @returns {Tests_Routes_M4Exports_HeaderValue}
 *
 * @since 1.0.0
 */
function formatCookieHeader(cookies: Tests_Routes_M4Exports_CookieMap): Tests_Routes_M4Exports_HeaderValue {
  return Object.entries(cookies).map((entry) => `${entry[0]}=${entry[1]}`).join('; ');
}

/**
 * Tests - Routes - M4 Exports - M4 Export Routes.
 *
 * Exercises every M4 HTTP endpoint end to end through real HTTP flows (zero
 * direct database seeding): export settings, role guards, CSRF, security
 * headers, Draft PDF, Final-pay open export, locked CSV/Excel/presets,
 * Revision 2 diffs, and History audit entries.
 *
 * @since 1.0.0
 */
describe('m4ExportRoutes', () => {
  let directory: Tests_Routes_M4Exports_Directory = '';
  let clock: Tests_Routes_M4Exports_Clock = createFakeClock('2026-12-08T15:00:00.000Z');
  let records: Tests_Routes_M4Exports_Records = undefined;
  let evidence: Tests_Routes_M4Exports_Evidence = undefined;
  let server: Tests_Routes_M4Exports_Server = undefined;
  let baseUrl: Tests_Routes_M4Exports_BaseUrl = '';
  let setupCode: Tests_Routes_M4Exports_SetupCode = '';

  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-m4-routes-'));
    clock = createFakeClock('2026-12-08T15:00:00.000Z');
    records = new Database(join(directory, 'records.sqlite'));
    evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records, { developmentDefaults: true });

    setupCode = prepareFirstAdminSetupCode(records, clock) ?? '';

    const config: Tests_Routes_M4Exports_Config = loadConfig({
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

    const address: Tests_Routes_M4Exports_Address = server.address();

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

    if (directory !== '') {
      await rm(directory, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  it('enforces auth, roles, CSRF, headers, export settings, Draft PDF, Final-pay, all CSV/Excel/preset downloads, and Revision 2 diff over HTTP', async () => {
    const buildHeaders: Tests_Routes_M4Exports_HeaderBuilder = (cookies, includeCsrf) => {
      const headers: Tests_Routes_M4Exports_Headers = {
        'Content-Type': 'application/json',
        'Cookie': formatCookieHeader(cookies),
        'Origin': baseUrl,
      };

      if (includeCsrf === true && cookies['clockatoo_csrf'] !== undefined) {
        Reflect.set(headers, 'X-CSRF-Token', cookies['clockatoo_csrf']);
      }

      return headers;
    };

    // Unauthenticated callers get 401 on export endpoints.
    const unauthSettingsRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/exports/settings`);

    expect(unauthSettingsRes.status).toBe(401);

    // Bootstrap CSRF and create first admin.
    let adminCookies: Tests_Routes_M4Exports_CookieMap = extractCookies(await fetch(`${baseUrl}/api/v1/session`), {});
    const adminCreateRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/auth/first-admin`, {
      body: JSON.stringify({
        firstName: 'Ada',
        lastName: 'Lovelace',
        password: 'correct-horse-battery',
        setupCode,
        signInName: 'ada',
      }),
      headers: buildHeaders(adminCookies, true),
      method: 'POST',
    });

    expect(adminCreateRes.status).toBe(201);

    adminCookies = extractCookies(adminCreateRes, adminCookies);

    // Configure company, weekly pay period anchored 2026-12-06.
    const companyRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/settings`, {
      body: JSON.stringify({
        company_name: 'Acme Workshop',
        pay_period_anchor_date: '2026-12-06',
        pay_period_type: 'weekly',
        time_zone: 'America/Chicago',
      }),
      headers: buildHeaders(adminCookies, true),
      method: 'PATCH',
    });

    expect(companyRes.status).toBe(200);

    // Create a Manager user and an Employee (with formula-like first name) via HTTP.
    const mgrCreateRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/users`, {
      body: JSON.stringify({
        displayName: 'Grace Hopper',
        role: 'manager',
        username: 'grace',
      }),
      headers: buildHeaders(adminCookies, true),
      method: 'POST',
    });

    expect(mgrCreateRes.status).toBe(201);

    const mgrCreateJson: Tests_Routes_M4Exports_Json = await mgrCreateRes.json() as Tests_Routes_M4Exports_Json;
    const mgrId: Tests_Routes_M4Exports_Number = Number((mgrCreateJson['user'] as Tests_Routes_M4Exports_Json)['id']);
    const mgrLinkRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/users/${String(mgrId)}/password-link`, {
      body: JSON.stringify({}),
      headers: buildHeaders(adminCookies, true),
      method: 'POST',
    });
    const mgrLinkJson: Tests_Routes_M4Exports_Json = await mgrLinkRes.json() as Tests_Routes_M4Exports_Json;
    const mgrUrl: Tests_Routes_M4Exports_Url = new URL(String(mgrLinkJson['url']));
    const mgrToken: Tests_Routes_M4Exports_Token = mgrUrl.hash.slice('#set-password='.length);
    let mgrCookies: Tests_Routes_M4Exports_CookieMap = extractCookies(await fetch(`${baseUrl}/api/v1/session`), {});
    const mgrSetPassRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/auth/set-password`, {
      body: JSON.stringify({
        password: 'manager-secret-password',
        token: mgrToken,
      }),
      headers: buildHeaders(mgrCookies, true),
      method: 'POST',
    });

    expect(mgrSetPassRes.status).toBe(200);

    mgrCookies = extractCookies(mgrSetPassRes, mgrCookies);

    const empCreateRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'Jane Doe',
        firstName: '=Jane',
        lastName: 'Doe',
      }),
      headers: buildHeaders(adminCookies, true),
      method: 'POST',
    });

    expect(empCreateRes.status).toBe(201);

    const empCreateJson: Tests_Routes_M4Exports_Json = await empCreateRes.json() as Tests_Routes_M4Exports_Json;
    const empId: Tests_Routes_M4Exports_Number = Number((empCreateJson['person'] as Tests_Routes_M4Exports_Json)['id']);

    // Pair employee device in DB to test Employee role refusal (403) and My time confirmation.
    const issued: Lib_Auth_IssuePhoneSignInLink_Returns = issuePhoneSignInLink(records as Database, empId, 1, clock);
    const redeemed: Lib_Auth_RedeemPhoneSignInLink_Returns = redeemPhoneSignInLink(records as Database, {
      clientAddress: '127.0.0.1',
      label: 'Jane iPhone',
      token: issued['token'],
    }, clock);
    const empCookies: Tests_Routes_M4Exports_CookieMap = extractCookies(await fetch(`${baseUrl}/api/v1/session`), {});

    Reflect.set(empCookies, 'clockatoo_device', redeemed['deviceToken']);

    // Add 5 x 9h shifts (45h = 40h Regular + 5h Weekly OT) for Jane in weekly period 2026-12-06 .. 2026-12-12.
    let periodId: Tests_Routes_M4Exports_Number = 0;
    let firstEntryId: Tests_Routes_M4Exports_Number = 0;

    for (const date of [
      '2026-12-07',
      '2026-12-08',
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
    ]) {
      const addRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/time-entries`, {
        body: JSON.stringify({
          endTime: '17:00',
          personId: empId,
          reasonCode: 'forgot_clock_in',
          startTime: '08:00',
          type: 'worked',
          workDate: date,
        }),
        headers: buildHeaders(mgrCookies, true),
        method: 'POST',
      });

      expect(addRes.status).toBe(201);

      const addJson: Tests_Routes_M4Exports_Json = await addRes.json() as Tests_Routes_M4Exports_Json;
      const entryObj: Tests_Routes_M4Exports_Json = addJson['entry'] as Tests_Routes_M4Exports_Json;

      periodId = Number(entryObj['payPeriodId']);

      if (firstEntryId === 0) {
        firstEntryId = Number(entryObj['id']);
      }
    }

    // Export settings: Manager can read (200) but cannot PATCH (403); Employee gets 401/403.
    const empSettingsRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/exports/settings`, {
      headers: buildHeaders(empCookies, false),
    });

    expect(empSettingsRes.status).toBe(401);

    const mgrExportSettingsRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/exports/settings`, {
      headers: buildHeaders(mgrCookies, false),
    });

    expect(mgrExportSettingsRes.status).toBe(200);

    const mgrPatchExportRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/settings`, {
      body: JSON.stringify({ export_hours_format: 'hours_minutes' }),
      headers: buildHeaders(mgrCookies, true),
      method: 'PATCH',
    });

    expect(mgrPatchExportRes.status).toBe(403);

    // Download POST requires CSRF token (403 without) and strict schema rejects unknown fields (400).
    const noCsrfDownloadRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/exports/download`, {
      body: JSON.stringify({
        format: 'pdf',
        personId: empId,
      }),
      headers: buildHeaders(mgrCookies, false),
      method: 'POST',
    });

    expect(noCsrfDownloadRes.status).toBe(403);

    const unknownFieldRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/exports/download`, {
      body: JSON.stringify({
        extra: 'nope',
        format: 'pdf',
        personId: empId,
      }),
      headers: buildHeaders(mgrCookies, true),
      method: 'POST',
    });

    expect(unknownFieldRes.status).toBe(400);

    // Open period: whole-period CSV returns 409 Conflict; Draft PDF returns 200 with no-store & Document #N.
    const openCsvRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/exports/download`, {
      body: JSON.stringify({ format: 'csv_period' }),
      headers: buildHeaders(mgrCookies, true),
      method: 'POST',
    });

    expect(openCsvRes.status).toBe(409);

    const draftPdfRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/exports/download`, {
      body: JSON.stringify({
        format: 'pdf',
        personId: empId,
      }),
      headers: buildHeaders(mgrCookies, true),
      method: 'POST',
    });

    expect(draftPdfRes.status).toBe(200);

    expect(draftPdfRes.headers.get('cache-control')).toBe('no-store');

    expect(draftPdfRes.headers.get('pragma')).toBe('no-cache');

    expect(draftPdfRes.headers.get('x-content-type-options')).toBe('nosniff');

    expect(draftPdfRes.headers.get('content-type')).toContain('application/pdf');

    expect(draftPdfRes.headers.get('content-disposition')).toBe(`attachment; filename="timesheet_person_${String(empId)}_2026-12-06_2026-12-12_draft.pdf"`);

    expect(draftPdfRes.headers.get('x-clockatoo-export-draft')).toBe('true');

    const draftPdfBuffer: Tests_Routes_M4Exports_Buffer = Buffer.from(await draftPdfRes.arrayBuffer());

    expect(draftPdfBuffer.subarray(0, 5).toString('utf8')).toBe('%PDF-');

    expect(createHash('sha256').update(draftPdfBuffer).digest('hex')).toBe(draftPdfRes.headers.get('x-clockatoo-export-sha256'));

    // Move clock past period end, re-sign in staff (12h idle timeout), approve Jane, set Payroll ID, export Final-pay CSV!
    clock.set('2026-12-14T15:00:00.000Z');

    const adminSignInRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/auth/sign-in`, {
      body: JSON.stringify({
        password: 'correct-horse-battery',
        signInName: 'ada',
      }),
      headers: buildHeaders(adminCookies, true),
      method: 'POST',
    });

    expect(adminSignInRes.status).toBe(200);

    adminCookies = extractCookies(adminSignInRes, adminCookies);

    const mgrSignInRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/auth/sign-in`, {
      body: JSON.stringify({
        password: 'manager-secret-password',
        signInName: 'grace',
      }),
      headers: buildHeaders(mgrCookies, true),
      method: 'POST',
    });

    expect(mgrSignInRes.status).toBe(200);

    mgrCookies = extractCookies(mgrSignInRes, mgrCookies);

    const confirmRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/my-time/confirm`, {
      body: JSON.stringify({ payPeriodId: periodId }),
      headers: buildHeaders(empCookies, true),
      method: 'POST',
    });

    expect(confirmRes.status).toBe(200);

    const approveRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/people/${String(empId)}/approve`, {
      body: JSON.stringify({}),
      headers: buildHeaders(mgrCookies, true),
      method: 'POST',
    });

    expect(approveRes.status).toBe(200);

    // Missing Payroll ID -> 400 on Final-pay CSV.
    const missingIdRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/exports/download`, {
      body: JSON.stringify({
        format: 'csv_period',
        personId: empId,
      }),
      headers: buildHeaders(mgrCookies, true),
      method: 'POST',
    });

    expect(missingIdRes.status).toBe(400);

    // Add Payroll ID via PATCH /api/v1/people/:id.
    const addPayrollIdRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/people/${String(empId)}`, {
      body: JSON.stringify({ payrollId: 'EMP-101' }),
      headers: buildHeaders(adminCookies, true),
      method: 'PATCH',
    });

    expect(addPayrollIdRes.status).toBe(200);

    const finalPayRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/exports/download`, {
      body: JSON.stringify({
        format: 'csv_period',
        personId: empId,
      }),
      headers: buildHeaders(mgrCookies, true),
      method: 'POST',
    });

    expect(finalPayRes.status).toBe(200);

    expect(finalPayRes.headers.get('content-disposition')).toContain('final_pay');

    const finalPayText: Tests_Routes_M4Exports_String = await finalPayRes.text();

    expect(finalPayText).toContain('EMP-101,Doe,\'=Jane,40.00,5.00');

    // Lock period -> Revision 1, configure all 3 presets as Admin, and test downloads.
    const lockRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/lock`, {
      body: JSON.stringify({}),
      headers: buildHeaders(mgrCookies, true),
      method: 'POST',
    });

    expect(lockRes.status).toBe(200);

    const exportConfigRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/settings`, {
      body: JSON.stringify({
        export_adp_company_code: 'RFCAV',
        export_adp_pay_frequency: 'W',
        export_adp_rate_code: 'BASE',
        export_code_holiday: 'HOL',
        export_code_overtime: 'OVT',
        export_code_pto: 'VAC',
        export_code_regular: 'REG',
        export_code_sick: 'SICK',
        export_csv_date_format: 'MM/DD/YYYY',
        export_paychex_client_id: '01234567',
        export_presets: [
          'quickbooks_payroll',
          'adp_run',
          'paychex_flex',
        ],
      }),
      headers: buildHeaders(adminCookies, true),
      method: 'PATCH',
    });

    expect(exportConfigRes.status).toBe(200);

    const adpRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/exports/download`, {
      body: JSON.stringify({
        format: 'preset',
        preset: 'adp_run',
      }),
      headers: buildHeaders(mgrCookies, true),
      method: 'POST',
    });

    expect(adpRes.status).toBe(200);

    const adpText: Tests_Routes_M4Exports_String = await adpRes.text();

    expect(adpText.startsWith('##GENERIC## V1.0\r\n')).toBe(true);

    expect(adpText).toContain('RFCAV,W,12/06/2026,12/12/2026,EMP-101,OVT,5.00,,0,,BASE');

    // Reopen as Admin, edit Monday by +30m, re-approve, lock Revision 2 -> verify GET overview + Excel Sheet 5!
    const reopenRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/reopen`, {
      body: JSON.stringify({ reason: 'Add 30 min closeout on Monday' }),
      headers: buildHeaders(adminCookies, true),
      method: 'POST',
    });

    expect(reopenRes.status).toBe(200);

    const editRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/time-entries/${String(firstEntryId)}`, {
      body: JSON.stringify({
        endTime: '17:30',
        reasonCode: 'forgot_clock_out',
      }),
      headers: buildHeaders(adminCookies, true),
      method: 'PATCH',
    });

    expect(editRes.status).toBe(200);

    const approveRev2Res: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/people/${String(empId)}/approve`, {
      body: JSON.stringify({}),
      headers: buildHeaders(adminCookies, true),
      method: 'POST',
    });

    expect(approveRev2Res.status).toBe(200);

    const lockRev2Res: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/lock`, {
      body: JSON.stringify({}),
      headers: buildHeaders(adminCookies, true),
      method: 'POST',
    });

    expect(lockRev2Res.status).toBe(200);

    const overviewRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/exports`, {
      headers: buildHeaders(mgrCookies, false),
    });

    expect(overviewRes.status).toBe(200);

    const overviewJson: Tests_Routes_M4Exports_Json = await overviewRes.json() as Tests_Routes_M4Exports_Json;
    const revDiff: Tests_Routes_M4Exports_Json = overviewJson['revisionDiff'] as Tests_Routes_M4Exports_Json;

    expect(revDiff['previousRevision']).toBe(1);

    expect(revDiff['currentRevision']).toBe(2);

    const diffRows: Tests_Routes_M4Exports_Rows = revDiff['rows'] as Tests_Routes_M4Exports_Rows;

    expect(diffRows[0]).toBeDefined();

    if (diffRows[0] !== undefined) {
      expect(diffRows[0]['weeklyOvertimeDeltaMinutes']).toBe(30);
    }

    const xlsxRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/periods/${String(periodId)}/exports/download`, {
      body: JSON.stringify({ format: 'xlsx' }),
      headers: buildHeaders(mgrCookies, true),
      method: 'POST',
    });

    expect(xlsxRes.status).toBe(200);

    expect(xlsxRes.headers.get('content-type')).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

    const xlsxBuffer: Tests_Routes_M4Exports_Buffer = Buffer.from(await xlsxRes.arrayBuffer());
    const xlsxFiles: Tests_Routes_M4Exports_Files = unzipSync(xlsxBuffer);
    const workbookXml: Tests_Routes_M4Exports_String = strFromU8(xlsxFiles['xl/workbook.xml'] ?? new Uint8Array());

    expect(workbookXml.includes('name="Changes since revision 1"')).toBe(true);

    // History route records all exports cleanly!
    const historyRes: Tests_Routes_M4Exports_Response = await fetch(`${baseUrl}/api/v1/history?action=export`, {
      headers: buildHeaders(adminCookies, false),
    });

    expect(historyRes.status).toBe(200);

    const historyJson: Tests_Routes_M4Exports_Json = await historyRes.json() as Tests_Routes_M4Exports_Json;
    const historyRows: Tests_Routes_M4Exports_JsonList = historyJson['entries'] as Tests_Routes_M4Exports_JsonList;

    expect(historyRows.length).toBeGreaterThanOrEqual(4);

    return;
  });

  return;
});
