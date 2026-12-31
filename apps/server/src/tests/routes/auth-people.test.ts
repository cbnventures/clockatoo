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
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Address,
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_BaseUrl,
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Clock,
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Config,
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_CookieMap,
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Directory,
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Evidence,
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_HeaderValue,
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Id,
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Json,
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Records,
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response,
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Server,
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_SetCookieHeaders,
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_SetupCode,
  Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Token,
} from '../../types/tests/routes/auth-people.test.d.ts';

/**
 * Tests - Routes - Auth People - Extract Cookies.
 *
 * Collects Set-Cookie headers from a fetch response into a simple cookie map
 * so multi-step sign-in tests can send exact cookies back to the server.
 *
 * @param {Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response}  response - Response.
 * @param {Tests_Routes_AuthPeople_AuthAndPeopleRoutes_CookieMap} existing - Existing.
 *
 * @returns {Tests_Routes_AuthPeople_AuthAndPeopleRoutes_CookieMap}
 *
 * @since 1.0.0
 */
function extractCookies(response: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response, existing: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_CookieMap): Tests_Routes_AuthPeople_AuthAndPeopleRoutes_CookieMap {
  const next: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_CookieMap = { ...existing };
  const headers: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_SetCookieHeaders = response.headers.getSetCookie();

  for (const header of headers) {
    const firstPart: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_HeaderValue = header.split(';')[0] ?? '';
    const equalsIndex: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Id = firstPart.indexOf('=');

    if (equalsIndex > 0) {
      const name: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_HeaderValue = firstPart.slice(0, equalsIndex).trim();
      const value: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_HeaderValue = firstPart.slice(equalsIndex + 1).trim();

      if (value === '') {
        Reflect.deleteProperty(next, name);
      } else {
        Reflect.set(next, name, value);
      }
    }
  }

  return next;
}

/**
 * Tests - Routes - Auth People - Format Cookie Header.
 *
 * Serializes a test cookie jar into one Cookie request header string.
 *
 * @param {Tests_Routes_AuthPeople_AuthAndPeopleRoutes_CookieMap} cookies - Cookies.
 *
 * @returns {Tests_Routes_AuthPeople_AuthAndPeopleRoutes_HeaderValue}
 *
 * @since 1.0.0
 */
function formatCookieHeader(cookies: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_CookieMap): Tests_Routes_AuthPeople_AuthAndPeopleRoutes_HeaderValue {
  return Object.entries(cookies).map((entry) => `${entry[0]}=${entry[1]}`).join('; ');
}

/**
 * Tests - Routes - Auth People - Auth And People Routes.
 *
 * Exercises first-admin setup, staff password sign-in, role-gated people CRUD,
 * one-time password links, and office-network phone sign-in links end to end.
 *
 * @since 1.0.0
 */
describe('authAndPeopleRoutes', () => {
  let directory: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Directory = '';
  let records: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Records = undefined;
  let evidence: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Evidence = undefined;
  let server: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Server = undefined;
  let baseUrl: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_BaseUrl = '';
  let setupCode: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_SetupCode = '';

  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-auth-routes-test-'));

    const clock: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Clock = createFakeClock('2026-12-25T15:00:00.000Z');

    records = new Database(join(directory, 'records.sqlite'));
    evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records, { developmentDefaults: true });

    setupCode = prepareFirstAdminSetupCode(records, clock) ?? '';

    const config: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Config = loadConfig({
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

    const address: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Address = server.address();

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

  it('completes first-admin setup, enforces roles, and redeems password and phone links', async () => {
    const bootResponse: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/session`);
    let adminCookies: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_CookieMap = extractCookies(bootResponse, {});
    const csrfToken: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Token = adminCookies['clockatoo_csrf'] ?? '';

    // Unauthenticated people listing is rejected.
    const unauthPeople: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/people`);

    expect(unauthPeople.status).toBe(401);

    // Non-localhost plain HTTP is blocked when ALLOW_INSECURE_HTTP is false.
    const blockedHttp: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/first-admin`, {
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
        'origin': 'http://office.example.com',
        'x-csrf-token': csrfToken,
        'x-forwarded-host': 'office.example.com',
        'x-forwarded-proto': 'http',
      },
      method: 'POST',
    });

    expect(blockedHttp.status).toBe(403);

    // Localhost first-admin setup succeeds and sets staff session cookie.
    const firstAdminResponse: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/first-admin`, {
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
        'x-csrf-token': csrfToken,
      },
      method: 'POST',
    });

    expect(firstAdminResponse.status).toBe(201);

    adminCookies = extractCookies(firstAdminResponse, adminCookies);

    expect(adminCookies['clockatoo_staff']).toBeDefined();

    // Admin adds a console manager user and a check-in employee.
    const addManagerResponse: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/users`, {
      body: JSON.stringify({
        displayName: 'Grace Hopper',
        role: 'manager',
        username: 'grace',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': csrfToken,
      },
      method: 'POST',
    });

    expect(addManagerResponse.status).toBe(201);

    const managerPayload: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Json = await addManagerResponse.json();
    const managerRecord: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Json = managerPayload['user'] as Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Json;
    const managerId: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Id = Number(managerRecord['id']);

    const missingCheckinNameResponse: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        firstName: 'Jane',
        lastName: 'Doe',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': csrfToken,
      },
      method: 'POST',
    });

    expect(missingCheckinNameResponse.status).toBe(400);

    const blankCheckinNameResponse: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: '   ',
        firstName: 'Jane',
        lastName: 'Doe',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': csrfToken,
      },
      method: 'POST',
    });

    expect(blankCheckinNameResponse.status).toBe(400);

    const addEmployeeResponse: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'j.doe',
        firstName: 'Jane',
        lastName: 'Doe',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': csrfToken,
      },
      method: 'POST',
    });

    expect(addEmployeeResponse.status).toBe(201);

    const employeePayload: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Json = await addEmployeeResponse.json();
    const employeeRecord: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Json = employeePayload['person'] as Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Json;
    const employeeId: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Id = Number(employeeRecord['id']);

    // Admin issues a password link for the manager with the token only after #.
    const passwordLinkResponse: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/users/${String(managerId)}/password-link`, {
      headers: {
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': csrfToken,
      },
      method: 'POST',
    });

    expect(passwordLinkResponse.status).toBe(201);

    const passwordLinkPayload: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Json = await passwordLinkResponse.json();
    const passwordUrl: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_HeaderValue = String(passwordLinkPayload['url']);

    expect(passwordUrl).toContain('/#set-password=');

    expect(passwordUrl).not.toContain('?');

    const passwordToken: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Token = passwordUrl.split('/#set-password=')[1] ?? '';

    // Manager redeems the password link into their own cookie jar.
    const managerBoot: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/session`);
    let managerCookies: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_CookieMap = extractCookies(managerBoot, {});
    const managerCsrf: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Token = managerCookies['clockatoo_csrf'] ?? '';
    const redeemPasswordResponse: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/set-password`, {
      body: JSON.stringify({
        password: 'manager-strong-passphrase',
        token: passwordToken,
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(managerCookies),
        'origin': baseUrl,
        'x-csrf-token': managerCsrf,
      },
      method: 'POST',
    });

    expect(redeemPasswordResponse.status).toBe(200);

    managerCookies = extractCookies(redeemPasswordResponse, managerCookies);

    // Manager cannot create people (Admin only), but can issue a phone sign-in link.
    const managerCreateAttempt: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        firstName: 'Nope',
        lastName: 'User',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(managerCookies),
        'origin': baseUrl,
        'x-csrf-token': managerCsrf,
      },
      method: 'POST',
    });

    expect(managerCreateAttempt.status).toBe(403);

    // Removed employee phone console login routes return 404.
    const removedPhoneLinkAttempt: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/people/${String(employeeId)}/phone-link`, {
      headers: {
        'cookie': formatCookieHeader(managerCookies),
        'origin': baseUrl,
        'x-csrf-token': managerCsrf,
      },
      method: 'POST',
    });

    expect(removedPhoneLinkAttempt.status).toBe(404);

    const removedPhoneSignInAttempt: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/phone-sign-in`, {
      body: JSON.stringify({ token: 'unused' }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': csrfToken,
      },
      method: 'POST',
    });

    expect(removedPhoneSignInAttempt.status).toBe(404);

    // Admin lists people, edits Jane (including setting and clearing PIN), and validates bad IDs.
    const listPeopleResp: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/people`, {
      headers: { cookie: formatCookieHeader(adminCookies) },
    });

    expect(listPeopleResp.status).toBe(200);

    const badUpdateResp: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/people/not-an-id`, {
      body: JSON.stringify({ firstName: 'Bad' }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': csrfToken,
      },
      method: 'PATCH',
    });

    expect(badUpdateResp.status).toBe(400);

    const blankCheckinUpdateResp: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/people/${String(employeeId)}`, {
      body: JSON.stringify({ checkinName: '   ' }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': csrfToken,
      },
      method: 'PATCH',
    });

    expect(blankCheckinUpdateResp.status).toBe(400);

    const missingReasonResp: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/people/${String(employeeId)}`, {
      body: JSON.stringify({ photoExempt: true }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': csrfToken,
      },
      method: 'PATCH',
    });

    expect(missingReasonResp.status).toBe(400);

    const editEmployeeResp: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/people/${String(employeeId)}`, {
      body: JSON.stringify({
        exemptionReason: 'accommodation',
        locationExempt: true,
        overtimeEligible: false,
        photoExempt: true,
        pin: '2468',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': csrfToken,
      },
      method: 'PATCH',
    });

    expect(editEmployeeResp.status).toBe(200);

    const clearPinResp: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/people/${String(employeeId)}`, {
      body: JSON.stringify({ clearPin: true }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(adminCookies),
        'origin': baseUrl,
        'x-csrf-token': csrfToken,
      },
      method: 'PATCH',
    });

    expect(clearPinResp.status).toBe(200);

    // Manager cannot issue password links, and removed pair-own-device returns 404.
    const managerPwLinkAttempt: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/users/${String(managerId)}/password-link`, {
      headers: {
        'cookie': formatCookieHeader(managerCookies),
        'origin': baseUrl,
        'x-csrf-token': managerCsrf,
      },
      method: 'POST',
    });

    expect(managerPwLinkAttempt.status).toBe(403);

    const removedPairOwnResp: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/pair-own-device`, {
      body: JSON.stringify({ label: 'Manager Browser' }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(managerCookies),
        'origin': baseUrl,
        'x-csrf-token': managerCsrf,
      },
      method: 'POST',
    });

    expect(removedPairOwnResp.status).toBe(404);

    // Manager signs out, fails sign-in with wrong password, then signs back in with password.
    const signOutResp: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/sign-out`, {
      headers: {
        'cookie': formatCookieHeader(managerCookies),
        'origin': baseUrl,
        'x-csrf-token': managerCsrf,
      },
      method: 'POST',
    });

    expect(signOutResp.status).toBe(200);

    const badSignInResp: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/sign-in`, {
      body: JSON.stringify({
        password: 'wrong-password-123',
        signInName: 'grace',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(managerCookies),
        'origin': baseUrl,
        'x-csrf-token': managerCsrf,
      },
      method: 'POST',
    });

    expect(badSignInResp.status).toBe(401);

    const goodSignInResp: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/sign-in`, {
      body: JSON.stringify({
        password: 'manager-strong-passphrase',
        signInName: 'grace',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(managerCookies),
        'origin': baseUrl,
        'x-csrf-token': managerCsrf,
      },
      method: 'POST',
    });

    expect(goodSignInResp.status).toBe(200);

    // Per-account lockout triggers after 10 bad attempts even across distinct client IPs.
    await Promise.all(Array.from({ length: 10 }, async (_unused, attempt) => {
      const failAttempt: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/sign-in`, {
        body: JSON.stringify({
          password: 'wrong-password-123',
          signInName: 'lockout-probe',
        }),
        headers: {
          'content-type': 'application/json',
          'cookie': formatCookieHeader(managerCookies),
          'origin': baseUrl,
          'x-csrf-token': managerCsrf,
          'x-forwarded-for': `203.0.113.${String(10 + attempt)}`,
        },
        method: 'POST',
      });

      expect(failAttempt.status).toBe(401);

      return;
    }));

    const lockedAttempt: Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/sign-in`, {
      body: JSON.stringify({
        password: 'wrong-password-123',
        signInName: 'lockout-probe',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(managerCookies),
        'origin': baseUrl,
        'x-csrf-token': managerCsrf,
        'x-forwarded-for': '203.0.113.99',
      },
      method: 'POST',
    });

    expect(lockedAttempt.status).toBe(429);

    return;
  });

  return;
});
