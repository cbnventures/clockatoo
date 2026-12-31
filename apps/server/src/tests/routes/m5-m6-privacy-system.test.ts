import { once } from 'node:events';
import {
  mkdir,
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
import { prepareFirstAdminSetupCode } from '../../lib/auth.js';
import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../../lib/schema.js';
import { initializeSettings } from '../../lib/settings.js';

import type {
  Tests_Routes_M5M6PrivacySystem_Address,
  Tests_Routes_M5M6PrivacySystem_App,
  Tests_Routes_M5M6PrivacySystem_BaseUrl,
  Tests_Routes_M5M6PrivacySystem_Buffer,
  Tests_Routes_M5M6PrivacySystem_Clock,
  Tests_Routes_M5M6PrivacySystem_Config,
  Tests_Routes_M5M6PrivacySystem_CookieMap,
  Tests_Routes_M5M6PrivacySystem_Directory,
  Tests_Routes_M5M6PrivacySystem_Evidence,
  Tests_Routes_M5M6PrivacySystem_Files,
  Tests_Routes_M5M6PrivacySystem_Headers,
  Tests_Routes_M5M6PrivacySystem_HeaderValue,
  Tests_Routes_M5M6PrivacySystem_Index,
  Tests_Routes_M5M6PrivacySystem_Json,
  Tests_Routes_M5M6PrivacySystem_JsonList,
  Tests_Routes_M5M6PrivacySystem_Number,
  Tests_Routes_M5M6PrivacySystem_Records,
  Tests_Routes_M5M6PrivacySystem_Response,
  Tests_Routes_M5M6PrivacySystem_Server,
  Tests_Routes_M5M6PrivacySystem_SetCookieHeaders,
  Tests_Routes_M5M6PrivacySystem_SetupCode,
  Tests_Routes_M5M6PrivacySystem_String,
} from '../../types/tests/routes/m5-m6-privacy-system.test.d.ts';

/**
 * Tests - Routes - M5 M6 Privacy System - Extract Cookies.
 *
 * Updates a cookie map from Set-Cookie response headers across HTTP calls so
 * integration tests exercise real session and CSRF cookies.
 *
 * @param {Tests_Routes_M5M6PrivacySystem_Response}  response - Response.
 * @param {Tests_Routes_M5M6PrivacySystem_CookieMap} existing - Existing.
 *
 * @returns {Tests_Routes_M5M6PrivacySystem_CookieMap}
 *
 * @since 1.0.0
 */
function extractCookies(response: Tests_Routes_M5M6PrivacySystem_Response, existing: Tests_Routes_M5M6PrivacySystem_CookieMap): Tests_Routes_M5M6PrivacySystem_CookieMap {
  const next: Tests_Routes_M5M6PrivacySystem_CookieMap = { ...existing };
  const headers: Tests_Routes_M5M6PrivacySystem_SetCookieHeaders = response.headers.getSetCookie();

  for (const header of headers) {
    const firstPart: Tests_Routes_M5M6PrivacySystem_HeaderValue = header.split(';')[0] ?? '';
    const equalsIndex: Tests_Routes_M5M6PrivacySystem_Index = firstPart.indexOf('=');

    if (equalsIndex > 0) {
      Reflect.set(next, firstPart.slice(0, equalsIndex).trim(), firstPart.slice(equalsIndex + 1).trim());
    }
  }

  return next;
}

/**
 * Tests - Routes - M5 M6 Privacy System - Build Headers.
 *
 * Formats Cookie, Origin, and X-CSRF-Token headers for authenticated mutations
 * against the local test HTTP server.
 *
 * @param {Tests_Routes_M5M6PrivacySystem_BaseUrl}   baseUrl - Base url.
 * @param {Tests_Routes_M5M6PrivacySystem_CookieMap} cookies - Cookies.
 *
 * @returns {Tests_Routes_M5M6PrivacySystem_Headers}
 *
 * @since 1.0.0
 */
function buildHeaders(baseUrl: Tests_Routes_M5M6PrivacySystem_BaseUrl, cookies: Tests_Routes_M5M6PrivacySystem_CookieMap): Tests_Routes_M5M6PrivacySystem_Headers {
  const cookieHeader: Tests_Routes_M5M6PrivacySystem_HeaderValue = Object.entries(cookies)
    .map((entry) => `${entry[0]}=${entry[1]}`)
    .join('; ');

  return {
    'Content-Type': 'application/json',
    'Cookie': cookieHeader,
    'Origin': baseUrl,
    'X-CSRF-Token': cookies['clockatoo_csrf'] ?? '',
  };
}

/**
 * Tests - Routes - M5 M6 Privacy System - Privacy And System Routes.
 *
 * Verifies admin-only access control, legal hold lifecycle, retention preview,
 * evidence export/deletion, backups, integrity checks, and notifications.
 *
 * @since 1.0.0
 */
describe('privacyAndSystemRoutes', () => {
  let directory: Tests_Routes_M5M6PrivacySystem_Directory = '';
  let records: Tests_Routes_M5M6PrivacySystem_Records = undefined;
  let evidence: Tests_Routes_M5M6PrivacySystem_Evidence = undefined;
  let server: Tests_Routes_M5M6PrivacySystem_Server = undefined;
  let baseUrl: Tests_Routes_M5M6PrivacySystem_BaseUrl = '';
  let adminCookies: Tests_Routes_M5M6PrivacySystem_CookieMap = {};

  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-m5-routes-test-'));

    await mkdir(join(directory, 'backups'), { recursive: true });

    await mkdir(join(directory, 'config'), { recursive: true });

    await mkdir(join(directory, 'ephemeral'), { recursive: true });

    await mkdir(join(directory, 'held'), { recursive: true });

    const clock: Tests_Routes_M5M6PrivacySystem_Clock = createFakeClock('2026-12-26T15:00:00.000Z');
    const config: Tests_Routes_M5M6PrivacySystem_Config = loadConfig({
      BACKUP_KEEP_DAYS: '7',
      CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
      CLOCKATOO_CONFIG_DIRECTORY: join(directory, 'config'),
      CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
      CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
    });

    records = new Database(join(directory, 'config', 'records.sqlite'));
    evidence = new Database(join(directory, 'ephemeral', 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const setupCode: Tests_Routes_M5M6PrivacySystem_SetupCode = prepareFirstAdminSetupCode(records, clock);
    const app: Tests_Routes_M5M6PrivacySystem_App = createApp({
      clock,
      config,
      evidence,
      records,
    });

    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: Tests_Routes_M5M6PrivacySystem_Address = server.address();

    if (address === null || typeof address === 'string') {
      throw new Error('Server address unavailable.');
    }

    baseUrl = `http://127.0.0.1:${String(address['port'])}`;

    const sessionRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/session`);

    adminCookies = extractCookies(sessionRes, adminCookies);

    const createAdminRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/auth/first-admin`, {
      body: JSON.stringify({
        firstName: 'Alice',
        lastName: 'Admin',
        password: 'SuperSecurePassword123!',
        setupCode,
        signInName: 'alice',
      }),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(createAdminRes.status).toBe(201);

    adminCookies = extractCookies(createAdminRes, adminCookies);

    // Seed an employee + punch + evidence for export/delete/hold tests.
    records.run('INSERT INTO people (id, first_name, last_name, display_name) VALUES (?, ?, ?, ?);', [
      2,
      'Bob',
      'Worker',
      'Bob Worker',
    ]);

    records.run('INSERT INTO offices (name, radius_m) VALUES (?, ?);', [
      'Office',
      150,
    ]);

    records.run('INSERT INTO office_networks (office_id, name, cidr) VALUES (?, ?, ?);', [
      1,
      'Local',
      '127.0.0.1/32',
    ]);

    records.run('INSERT INTO devices (kind, person_id, label, token_hash, signed_in_at, last_seen_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?);', [
      'personal',
      2,
      'Phone',
      'dev-hash',
      '2026-10-01T08:00:00.000Z',
      '2026-10-01T08:00:00.000Z',
      '2027-04-01T08:00:00.000Z',
    ]);

    records.run('INSERT INTO punches (person_id, device_id, kind, recorded_at, office_id, network_id, location_result, photo_result) VALUES (?, ?, ?, ?, ?, ?, ?, ?);', [
      2,
      1,
      'in',
      '2026-09-01T08:00:00.000Z',
      1,
      1,
      'inside',
      'captured',
    ]);

    evidence.run(
      'INSERT INTO punch_evidence (punch_id, person_id, recorded_at, photo_keep_days, location_keep_days, review_extra_days, client_ip, latitude, longitude, accuracy_m, distance_m, photo_jpeg, photo_sha256, photo_width, photo_height) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);',
      [
        1,
        2,
        '2026-09-01T08:00:00.000Z',
        90,
        90,
        0,
        '127.0.0.1',
        30.2672,
        -97.7431,
        10,
        5,
        Buffer.from('ffd8ffe000104a464946', 'hex'),
        'abc123',
        640,
        480,
      ],
    );

    return;
  });

  afterAll(async () => {
    if (server !== undefined) {
      server.close();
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

  it('manages legal holds, retention preview, evidence export, and immediate deletion', async () => {
    const previewRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/privacy/retention-preview`, {
      body: JSON.stringify({ photo_retention_days: 30 }),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(previewRes.status).toBe(200);

    const previewBody: Tests_Routes_M5M6PrivacySystem_Json = await previewRes.json() as Tests_Routes_M5M6PrivacySystem_Json;

    expect(previewBody['photosToDelete']).toBe(1);

    // Place a legal hold on Bob.
    const placeRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/privacy/legal-holds`, {
      body: JSON.stringify({
        personId: 2,
        reason: 'Audit hold',
        scope: 'person',
      }),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(placeRes.status).toBe(201);

    const placeBody: Tests_Routes_M5M6PrivacySystem_Json = await placeRes.json() as Tests_Routes_M5M6PrivacySystem_Json;
    const holdObject: Tests_Routes_M5M6PrivacySystem_Json = placeBody['hold'] as Tests_Routes_M5M6PrivacySystem_Json;
    const holdId: Tests_Routes_M5M6PrivacySystem_Number = Number(holdObject['id']);

    // Deletion is blocked while hold is active.
    const blockedDeleteRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/people/2/delete-evidence`, {
      body: JSON.stringify({}),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(blockedDeleteRes.status).toBe(409);

    // Export one person's evidence as a valid ZIP archive.
    const exportRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/people/2/export-evidence`, {
      body: JSON.stringify({ reason: 'Employee access request' }),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(exportRes.status).toBe(200);

    expect(exportRes.headers.get('content-type')).toBe('application/zip');

    expect(exportRes.headers.get('cache-control')).toBe('no-store');

    const zipBuffer: Tests_Routes_M5M6PrivacySystem_Buffer = await exportRes.arrayBuffer();
    const unzipped: Tests_Routes_M5M6PrivacySystem_Files = unzipSync(new Uint8Array(zipBuffer));

    expect(unzipped['manifest.json']).toBeDefined();

    expect(unzipped['photos/punch-1.jpg']).toBeDefined();

    const manifestText: Tests_Routes_M5M6PrivacySystem_String = strFromU8(unzipped['manifest.json'] ?? new Uint8Array());

    expect(manifestText).toContain('Employee access request');

    // Lift hold and delete evidence now.
    const liftRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/privacy/legal-holds/${String(holdId)}/lift`, {
      body: JSON.stringify({ reason: 'Audit finished' }),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(liftRes.status).toBe(200);

    const deleteRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/people/2/delete-evidence`, {
      body: JSON.stringify({}),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(deleteRes.status).toBe(200);

    const deleteBody: Tests_Routes_M5M6PrivacySystem_Json = await deleteRes.json() as Tests_Routes_M5M6PrivacySystem_Json;

    expect(deleteBody['deletedPhotos']).toBe(1);

    expect(String(deleteBody['replyMessage'])).toContain('2026-12-26');

    return;
  });

  it('serves system overview and runs backup, cleanup, and integrity checks', async () => {
    const unauthRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/system`);

    expect(unauthRes.status).toBe(401);

    const backupRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/system/backup`, {
      body: JSON.stringify({}),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(backupRes.status).toBe(201);

    const checkRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/system/integrity-check`, {
      body: JSON.stringify({}),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(checkRes.status).toBe(200);

    const cleanupRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/system/cleanup`, {
      body: JSON.stringify({}),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(cleanupRes.status).toBe(200);

    const systemRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/system`, {
      headers: buildHeaders(baseUrl, adminCookies),
    });

    expect(systemRes.status).toBe(200);

    const systemBody: Tests_Routes_M5M6PrivacySystem_Json = await systemRes.json() as Tests_Routes_M5M6PrivacySystem_Json;
    const backupsList: Tests_Routes_M5M6PrivacySystem_JsonList = systemBody['backups'] as Tests_Routes_M5M6PrivacySystem_JsonList;
    const runsObject: Tests_Routes_M5M6PrivacySystem_Json = systemBody['runs'] as Tests_Routes_M5M6PrivacySystem_Json;
    const integrityObject: Tests_Routes_M5M6PrivacySystem_Json = runsObject['integrityCheck'] as Tests_Routes_M5M6PrivacySystem_Json;

    expect(typeof systemBody['appVersion']).toBe('string');

    expect(backupsList.length).toBe(1);

    expect(integrityObject['status']).toBe('ok');

    const sessionRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/session`, {
      headers: buildHeaders(baseUrl, adminCookies),
    });
    const sessionBody: Tests_Routes_M5M6PrivacySystem_Json = await sessionRes.json() as Tests_Routes_M5M6PrivacySystem_Json;

    expect(Array.isArray(sessionBody['notifications'])).toBe(true);

    return;
  });

  it('validates privacy overview, invalid ids, bad payloads, and missing records', async () => {
    const privacyRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/privacy`, {
      headers: buildHeaders(baseUrl, adminCookies),
    });

    expect(privacyRes.status).toBe(200);

    const badPreviewRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/privacy/retention-preview`, {
      body: JSON.stringify({ photo_retention_days: 9999 }),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(badPreviewRes.status).toBe(400);

    const badHoldRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/privacy/legal-holds`, {
      body: JSON.stringify({
        reason: '',
        scope: 'person',
      }),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(badHoldRes.status).toBe(400);

    const missingPersonHoldRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/privacy/legal-holds`, {
      body: JSON.stringify({
        personId: 999,
        reason: 'Missing person test',
        scope: 'person',
      }),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(missingPersonHoldRes.status).toBe(404);

    const badLiftIdRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/privacy/legal-holds/abc/lift`, {
      body: JSON.stringify({ reason: 'Lift' }),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(badLiftIdRes.status).toBe(400);

    const badLiftBodyRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/privacy/legal-holds/999/lift`, {
      body: JSON.stringify({ reason: '' }),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(badLiftBodyRes.status).toBe(400);

    const missingLiftRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/privacy/legal-holds/999/lift`, {
      body: JSON.stringify({ reason: 'Not found' }),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(missingLiftRes.status).toBe(404);

    const badDeleteIdRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/people/abc/delete-evidence`, {
      body: JSON.stringify({}),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(badDeleteIdRes.status).toBe(400);

    const missingDeleteRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/people/999/delete-evidence`, {
      body: JSON.stringify({}),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(missingDeleteRes.status).toBe(404);

    const badExportIdRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/people/abc/export-evidence`, {
      body: JSON.stringify({ reason: 'Access request' }),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(badExportIdRes.status).toBe(400);

    const badExportBodyRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/people/2/export-evidence`, {
      body: JSON.stringify({ reason: '' }),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(badExportBodyRes.status).toBe(400);

    const missingExportRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/people/999/export-evidence`, {
      body: JSON.stringify({ reason: 'Missing person' }),
      headers: buildHeaders(baseUrl, adminCookies),
      method: 'POST',
    });

    expect(missingExportRes.status).toBe(404);

    const unauthPrivacyRes: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${baseUrl}/api/v1/privacy`);

    expect(unauthPrivacyRes.status).toBe(401);

    // Verify 503 database_unavailable branches when createApp has no records db.
    const noDbApp: Tests_Routes_M5M6PrivacySystem_App = createApp({});
    const noDbServer: Tests_Routes_M5M6PrivacySystem_Server = noDbApp.listen(0, '127.0.0.1');

    await once(noDbServer, 'listening');

    const noDbAddress: Tests_Routes_M5M6PrivacySystem_Address = noDbServer.address();

    if (noDbAddress !== null && typeof noDbAddress !== 'string') {
      const noDbUrl: Tests_Routes_M5M6PrivacySystem_BaseUrl = `http://127.0.0.1:${String(noDbAddress['port'])}`;
      const session503: Tests_Routes_M5M6PrivacySystem_Response = await fetch(`${noDbUrl}/api/v1/session`);
      const noDbCookies: Tests_Routes_M5M6PrivacySystem_CookieMap = extractCookies(session503, {});
      const noDbHeaders: Tests_Routes_M5M6PrivacySystem_Headers = buildHeaders(noDbUrl, noDbCookies);

      expect((await fetch(`${noDbUrl}/api/v1/privacy`, { headers: noDbHeaders })).status).toBe(503);

      expect((await fetch(`${noDbUrl}/api/v1/system`, { headers: noDbHeaders })).status).toBe(503);

      expect((await fetch(`${noDbUrl}/api/v1/privacy/retention-preview`, {
        body: JSON.stringify({}),
        headers: noDbHeaders,
        method: 'POST',
      })).status).toBe(503);

      expect((await fetch(`${noDbUrl}/api/v1/privacy/legal-holds`, {
        body: JSON.stringify({}),
        headers: noDbHeaders,
        method: 'POST',
      })).status).toBe(503);

      expect((await fetch(`${noDbUrl}/api/v1/privacy/legal-holds/1/lift`, {
        body: JSON.stringify({}),
        headers: noDbHeaders,
        method: 'POST',
      })).status).toBe(503);

      expect((await fetch(`${noDbUrl}/api/v1/people/1/delete-evidence`, {
        body: JSON.stringify({}),
        headers: noDbHeaders,
        method: 'POST',
      })).status).toBe(503);

      expect((await fetch(`${noDbUrl}/api/v1/people/1/export-evidence`, {
        body: JSON.stringify({}),
        headers: noDbHeaders,
        method: 'POST',
      })).status).toBe(503);

      expect((await fetch(`${noDbUrl}/api/v1/system/backup`, {
        body: JSON.stringify({}),
        headers: noDbHeaders,
        method: 'POST',
      })).status).toBe(503);

      expect((await fetch(`${noDbUrl}/api/v1/system/cleanup`, {
        body: JSON.stringify({}),
        headers: noDbHeaders,
        method: 'POST',
      })).status).toBe(503);

      expect((await fetch(`${noDbUrl}/api/v1/system/integrity-check`, {
        body: JSON.stringify({}),
        headers: noDbHeaders,
        method: 'POST',
      })).status).toBe(503);
    }

    noDbServer.close();

    return;
  });

  return;
});
