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
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../../lib/schema.js';
import { initializeSettings } from '../../lib/settings.js';

import type {
  Tests_Routes_Users_ActiveServer,
  Tests_Routes_Users_Address,
  Tests_Routes_Users_App,
  Tests_Routes_Users_Clock,
  Tests_Routes_Users_CookieArray,
  Tests_Routes_Users_CookieMap,
  Tests_Routes_Users_Database,
  Tests_Routes_Users_Directory,
  Tests_Routes_Users_HeadersFn,
  Tests_Routes_Users_Json,
  Tests_Routes_Users_List,
  Tests_Routes_Users_MaybeJson,
  Tests_Routes_Users_Number,
  Tests_Routes_Users_Response,
  Tests_Routes_Users_Server,
  Tests_Routes_Users_String,
} from '../../types/tests/routes/users.test.d.ts';

/**
 * Tests - Routes - Users - Extract Cookies.
 *
 * Parses Set-Cookie response headers into a cookie name-to-value map for
 * authenticated HTTP route requests.
 *
 * @param {Tests_Routes_Users_Response}  response - Response.
 * @param {Tests_Routes_Users_CookieMap} existing - Existing.
 *
 * @returns {Tests_Routes_Users_CookieMap}
 *
 * @since 1.0.0
 */
function extractCookies(response: Tests_Routes_Users_Response, existing: Tests_Routes_Users_CookieMap): Tests_Routes_Users_CookieMap {
  const next: Tests_Routes_Users_CookieMap = { ...existing };
  const setCookies: Tests_Routes_Users_CookieArray = response.headers.getSetCookie();

  for (const raw of setCookies) {
    const pair: Tests_Routes_Users_String = raw.split(';')[0] ?? '';
    const sep: Tests_Routes_Users_Number = pair.indexOf('=');

    if (sep > 0) {
      const key: Tests_Routes_Users_String = pair.slice(0, sep).trim();
      const val: Tests_Routes_Users_String = pair.slice(sep + 1).trim();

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
 * Tests - Routes - Users - Format Cookie Header.
 *
 * Serializes a cookie map into a standard HTTP Cookie request header string.
 *
 * @param {Tests_Routes_Users_CookieMap} cookies - Cookies.
 *
 * @returns {Tests_Routes_Users_String}
 *
 * @since 1.0.0
 */
function formatCookieHeader(cookies: Tests_Routes_Users_CookieMap): Tests_Routes_Users_String {
  return Object.entries(cookies).map((entry) => `${entry[0]}=${entry[1]}`).join('; ');
}

/**
 * Tests - Routes - Users - Users Routes And People Separation.
 *
 * Verifies strict API separation between console users (/api/v1/users) and
 * check-in staff (/api/v1/people), including admin-only CRUD, password links,
 * and last-admin protection.
 *
 * @since 1.0.0
 */
describe('users routes and people separation', () => {
  let directory: Tests_Routes_Users_Directory = '';
  let server: Tests_Routes_Users_Server = undefined;
  let records: Tests_Routes_Users_Database = undefined;
  let evidence: Tests_Routes_Users_Database = undefined;

  afterEach(async () => {
    if (server !== undefined) {
      const closingServer: Tests_Routes_Users_ActiveServer = server;

      await new Promise<void>((resolve) => {
        closingServer.close(() => {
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

  it('keeps first-admin and console users separate from check-in people and enforces admin-only CRUD', async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-users-routes-'));
    const clock: Tests_Routes_Users_Clock = createFakeClock('2026-12-28T15:00:00.000Z');

    records = new Database(join(directory, 'records.sqlite'));
    evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const setupCode: Tests_Routes_Users_String = prepareFirstAdminSetupCode(records, clock) ?? '';
    const app: Tests_Routes_Users_App = createApp({
      clock,
      config: loadConfig({
        ALLOW_INSECURE_HTTP: 'true',
        BIND_ADDRESS: '127.0.0.1',
        TRUSTED_PROXIES: '127.0.0.1',
      }),
      evidence,
      records,
    });

    const activeServer: Tests_Routes_Users_ActiveServer = await new Promise<Tests_Routes_Users_ActiveServer>((resolve) => {
      const listening: Tests_Routes_Users_ActiveServer = app.listen(0, '127.0.0.1', () => {
        resolve(listening);

        return;
      });

      return;
    });

    server = activeServer;

    const address: Tests_Routes_Users_Address = activeServer.address();

    if (address === null || typeof address === 'string') {
      throw new Error('Server address missing.');
    }

    const baseUrl: Tests_Routes_Users_String = `http://127.0.0.1:${String(address['port'])}`;
    const bootRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/session`);
    let adminCookies: Tests_Routes_Users_CookieMap = extractCookies(bootRes, {});
    const adminCsrf: Tests_Routes_Users_String = adminCookies['clockatoo_csrf'] ?? '';
    const adminHeaders: Tests_Routes_Users_HeadersFn = () => ({
      'content-type': 'application/json',
      'cookie': formatCookieHeader(adminCookies),
      'origin': baseUrl,
      'x-csrf-token': adminCsrf,
    });

    // 1. First admin lands in users, never in people.
    const firstAdminRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/auth/first-admin`, {
      body: JSON.stringify({
        firstName: 'Ada',
        lastName: 'Lovelace',
        password: 'strong-admin-password-123',
        setupCode,
        signInName: 'ada',
      }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(firstAdminRes.status).toBe(201);

    adminCookies = extractCookies(firstAdminRes, adminCookies);

    const peopleAfterAdminRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/people`, {
      headers: { cookie: formatCookieHeader(adminCookies) },
    });
    const peopleAfterAdminJson: Tests_Routes_Users_Json = await peopleAfterAdminRes.json() as Tests_Routes_Users_Json;

    expect((peopleAfterAdminJson['people'] as Tests_Routes_Users_List).length).toBe(0);

    const usersAfterAdminRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/users`, {
      headers: { cookie: formatCookieHeader(adminCookies) },
    });

    expect(usersAfterAdminRes.status).toBe(200);

    const usersAfterAdminJson: Tests_Routes_Users_Json = await usersAfterAdminRes.json() as Tests_Routes_Users_Json;
    const initialUsers: Tests_Routes_Users_List = usersAfterAdminJson['users'] as Tests_Routes_Users_List;

    expect(initialUsers.length).toBe(1);

    const firstUser: Tests_Routes_Users_MaybeJson = initialUsers[0];

    if (firstUser === undefined) {
      throw new Error('First user missing.');
    }

    expect(firstUser['username']).toBe('ada');

    // 2. Last active admin cannot be archived or demoted.
    const adminId: Tests_Routes_Users_Number = Number(firstUser['id']);
    const archiveLastAdminRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/users/${String(adminId)}`, {
      body: JSON.stringify({ status: 'archived' }),
      headers: adminHeaders(),
      method: 'PATCH',
    });

    expect(archiveLastAdminRes.status).toBe(400);

    const demoteLastAdminRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/users/${String(adminId)}`, {
      body: JSON.stringify({ role: 'manager' }),
      headers: adminHeaders(),
      method: 'PATCH',
    });

    expect(demoteLastAdminRes.status).toBe(400);

    const demoteLastAdminJson: Tests_Routes_Users_Json = await demoteLastAdminRes.json() as Tests_Routes_Users_Json;

    expect((demoteLastAdminJson['error'] as Tests_Routes_Users_Json)['message']).toBe('At least one active administrator must remain.');

    // 2b. Even with a second active admin, an admin cannot archive their own account.
    const createSecondAdminRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/users`, {
      body: JSON.stringify({
        displayName: 'Bob Admin',
        role: 'admin',
        username: 'bob-admin',
      }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(createSecondAdminRes.status).toBe(201);

    const createSecondAdminJson: Tests_Routes_Users_Json = await createSecondAdminRes.json() as Tests_Routes_Users_Json;
    const secondAdminId: Tests_Routes_Users_Number = Number((createSecondAdminJson['user'] as Tests_Routes_Users_Json)['id']);
    const selfArchiveRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/users/${String(adminId)}`, {
      body: JSON.stringify({ status: 'archived' }),
      headers: adminHeaders(),
      method: 'PATCH',
    });

    expect(selfArchiveRes.status).toBe(400);

    const selfArchiveJson: Tests_Routes_Users_Json = await selfArchiveRes.json() as Tests_Routes_Users_Json;

    expect((selfArchiveJson['error'] as Tests_Routes_Users_Json)['message']).toBe('You cannot archive your own account.');

    // Archiving the other active admin succeeds, and then the remaining admin is protected again.
    const archiveSecondAdminRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/users/${String(secondAdminId)}`, {
      body: JSON.stringify({ status: 'archived' }),
      headers: adminHeaders(),
      method: 'PATCH',
    });

    expect(archiveSecondAdminRes.status).toBe(200);

    const demoteAfterArchiveRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/users/${String(adminId)}`, {
      body: JSON.stringify({ role: 'manager' }),
      headers: adminHeaders(),
      method: 'PATCH',
    });

    expect(demoteAfterArchiveRes.status).toBe(400);

    // 3. Create manager user, reject case-insensitive duplicate username.
    const createMgrRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/users`, {
      body: JSON.stringify({
        displayName: 'Grace Hopper',
        role: 'manager',
        username: 'grace',
      }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(createMgrRes.status).toBe(201);

    const createMgrJson: Tests_Routes_Users_Json = await createMgrRes.json() as Tests_Routes_Users_Json;
    const managerId: Tests_Routes_Users_Number = Number((createMgrJson['user'] as Tests_Routes_Users_Json)['id']);
    const dupUserRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/users`, {
      body: JSON.stringify({
        displayName: 'Duplicate Grace',
        role: 'manager',
        username: 'GRACE',
      }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(dupUserRes.status).toBe(409);

    // 4. Issue password link for manager and verify manager gets 403 on /api/v1/users.
    const linkRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/users/${String(managerId)}/password-link`, {
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(linkRes.status).toBe(201);

    const linkJson: Tests_Routes_Users_Json = await linkRes.json() as Tests_Routes_Users_Json;
    const token: Tests_Routes_Users_String = String(linkJson['url']).split('#set-password=')[1] ?? '';
    const mgrBootRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/session`);
    let mgrCookies: Tests_Routes_Users_CookieMap = extractCookies(mgrBootRes, {});
    const mgrCsrf: Tests_Routes_Users_String = mgrCookies['clockatoo_csrf'] ?? '';
    const redeemRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/auth/set-password`, {
      body: JSON.stringify({
        password: 'manager-strong-password-456',
        token,
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(mgrCookies),
        'origin': baseUrl,
        'x-csrf-token': mgrCsrf,
      },
      method: 'POST',
    });

    expect(redeemRes.status).toBe(200);

    mgrCookies = extractCookies(redeemRes, mgrCookies);

    const mgrListUsersRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/users`, {
      headers: { cookie: formatCookieHeader(mgrCookies) },
    });

    expect(mgrListUsersRes.status).toBe(403);

    // 5. Archiving manager revokes their console session immediately.
    const archiveMgrRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/users/${String(managerId)}`, {
      body: JSON.stringify({ status: 'archived' }),
      headers: adminHeaders(),
      method: 'PATCH',
    });

    expect(archiveMgrRes.status).toBe(200);

    const mgrSessionAfterArchive: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/session`, {
      headers: { cookie: formatCookieHeader(mgrCookies) },
    });
    const mgrSessionJson: Tests_Routes_Users_Json = await mgrSessionAfterArchive.json() as Tests_Routes_Users_Json;

    expect(mgrSessionJson['staff']).toBeNull();

    // 6. People endpoint has no role/signInName/password-link fields or route.
    const createEmpRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'Sam Rivera',
        firstName: 'Sam',
        lastName: 'Rivera',
        pin: '4829',
      }),
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(createEmpRes.status).toBe(201);

    const createEmpJson: Tests_Routes_Users_Json = await createEmpRes.json() as Tests_Routes_Users_Json;
    const empRecord: Tests_Routes_Users_Json = createEmpJson['person'] as Tests_Routes_Users_Json;

    expect(empRecord['role']).toBeUndefined();

    expect(empRecord['signInName']).toBeUndefined();

    expect(empRecord['hasPassword']).toBeUndefined();

    expect(empRecord['usesTimeClock']).toBeUndefined();

    const removedPeoplePwLinkRes: Tests_Routes_Users_Response = await fetch(`${baseUrl}/api/v1/people/${String(empRecord['id'])}/password-link`, {
      headers: adminHeaders(),
      method: 'POST',
    });

    expect(removedPeoplePwLinkRes.status).toBe(404);

    return;
  });

  return;
});
