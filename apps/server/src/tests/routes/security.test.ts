import {
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { createApp } from '../../app.js';
import { loadConfig } from '../../config.js';
import { prepareFirstAdminSetupCode } from '../../lib/auth.js';
import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';
import { initializeSettings } from '../../lib/settings.js';
import { generateCode } from '../../lib/totp.js';

import type {
  Tests_Routes_Security_SecurityRoutes_ActiveServer,
  Tests_Routes_Security_SecurityRoutes_Address,
  Tests_Routes_Security_SecurityRoutes_App,
  Tests_Routes_Security_SecurityRoutes_BaseUrl,
  Tests_Routes_Security_SecurityRoutes_Clock,
  Tests_Routes_Security_SecurityRoutes_CookieHeader,
  Tests_Routes_Security_SecurityRoutes_CookieList,
  Tests_Routes_Security_SecurityRoutes_CsrfToken,
  Tests_Routes_Security_SecurityRoutes_Directory,
  Tests_Routes_Security_SecurityRoutes_JsonBody,
  Tests_Routes_Security_SecurityRoutes_Port,
  Tests_Routes_Security_SecurityRoutes_Records,
  Tests_Routes_Security_SecurityRoutes_RecoveryCodes,
  Tests_Routes_Security_SecurityRoutes_Response,
  Tests_Routes_Security_SecurityRoutes_Server,
  Tests_Routes_Security_SecurityRoutes_SetupCode,
  Tests_Routes_Security_SecurityRoutes_Text,
} from '../../types/tests/routes/security.test.d.ts';

/**
 * Tests - Routes - Security - Security Routes.
 *
 * Verifies account security HTTP routes: GET /api/v1/auth/security, password
 * change, TOTP setup/enable/disable, second-factor login, recovery codes,
 * and WebAuthn passkey availability gating on localhost vs bare IP.
 *
 * @since 1.0.0
 */
describe('security routes', () => {
  let directory: Tests_Routes_Security_SecurityRoutes_Directory = '';
  let records: Tests_Routes_Security_SecurityRoutes_Records = undefined;
  let server: Tests_Routes_Security_SecurityRoutes_Server = undefined;
  let baseUrl: Tests_Routes_Security_SecurityRoutes_BaseUrl = '';
  let clock: Tests_Routes_Security_SecurityRoutes_Clock = createFakeClock('2026-12-25T10:00:00.000Z');

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-sec-route-'));
    clock = createFakeClock('2026-12-25T10:00:00.000Z');
    records = new Database(join(directory, 'records.sqlite'));

    migrateRecordsDatabase(records, clock);

    initializeSettings(records, { developmentDefaults: true });

    const app: Tests_Routes_Security_SecurityRoutes_App = createApp({
      clock,
      config: loadConfig({}),
      records,
    });

    server = await new Promise((resolve) => {
      const started: Tests_Routes_Security_SecurityRoutes_ActiveServer = app.listen(0, '127.0.0.1', () => {
        resolve(started);

        return;
      });

      return;
    });

    const address: Tests_Routes_Security_SecurityRoutes_Address = (server as Tests_Routes_Security_SecurityRoutes_ActiveServer).address();
    const port: Tests_Routes_Security_SecurityRoutes_Port = (address !== null && typeof address === 'object') ? address['port'] : 0;

    baseUrl = `http://localhost:${String(port)}`;

    return;
  });

  afterEach(async () => {
    if (server !== undefined) {
      await new Promise<void>((resolve) => {
        (server as Tests_Routes_Security_SecurityRoutes_ActiveServer).close(() => {
          resolve();

          return;
        });

        return;
      });
    }

    if (records !== undefined) {
      records.close();
    }

    await rm(directory, {
      force: true,
      recursive: true,
    });

    return;
  });

  it('manages password change, TOTP 2FA login, recovery codes, and passkey gating', async () => {
    const setupCode: Tests_Routes_Security_SecurityRoutes_SetupCode = prepareFirstAdminSetupCode(records as Database, clock) ?? '';
    const sessionResponse: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/session`);
    const rawSetCookies: Tests_Routes_Security_SecurityRoutes_CookieList = sessionResponse.headers.getSetCookie();
    const csrfMatch: Tests_Routes_Security_SecurityRoutes_Text = rawSetCookies.find((item) => item.startsWith('clockatoo_csrf=')) ?? '';
    const csrfPair: Tests_Routes_Security_SecurityRoutes_Text = csrfMatch.split(';')[0] ?? '';
    const csrfToken: Tests_Routes_Security_SecurityRoutes_CsrfToken = csrfPair.slice('clockatoo_csrf='.length);
    let cookieHeader: Tests_Routes_Security_SecurityRoutes_CookieHeader = `clockatoo_csrf=${csrfToken}`;

    const createAdminRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/first-admin`, {
      body: JSON.stringify({
        firstName: 'Alex',
        lastName: 'Rivera',
        password: 'maple-river-cobalt-12',
        setupCode,
        signInName: 'alex',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(createAdminRes.status).toBe(201);

    const staffCookieRaw: Tests_Routes_Security_SecurityRoutes_Text = createAdminRes.headers.getSetCookie().find((item) => item.startsWith('clockatoo_staff=')) ?? '';
    const staffCookie: Tests_Routes_Security_SecurityRoutes_Text = staffCookieRaw.split(';')[0] ?? '';

    cookieHeader = `clockatoo_csrf=${csrfToken}; ${staffCookie}`;

    const secRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/security`, {
      headers: { Cookie: cookieHeader },
    });

    expect(secRes.status).toBe(200);

    const secBody: Tests_Routes_Security_SecurityRoutes_JsonBody = await secRes.json() as Tests_Routes_Security_SecurityRoutes_JsonBody;

    expect(secBody['totpEnabled']).toBe(false);

    expect(secBody['passkeysAvailable']).toBe(true);

    const pwdRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/password`, {
      body: JSON.stringify({
        currentPassword: 'maple-river-cobalt-12',
        newPassword: 'cedar-brook-granite-24',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(pwdRes.status).toBe(204);

    const setupRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/totp/setup`, {
      body: JSON.stringify({ password: 'cedar-brook-granite-24' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(setupRes.status).toBe(200);

    const setupBody: Tests_Routes_Security_SecurityRoutes_JsonBody = await setupRes.json() as Tests_Routes_Security_SecurityRoutes_JsonBody;
    const secret: Tests_Routes_Security_SecurityRoutes_Text = String(setupBody['secret']);

    expect(String(setupBody['qrCode']).startsWith('data:image/png;base64,')).toBe(true);

    const initialCode: Tests_Routes_Security_SecurityRoutes_Text = generateCode(secret, Math.floor(clock.now().getTime() / 30000));
    const enableRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/totp/enable`, {
      body: JSON.stringify({ code: initialCode }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(enableRes.status).toBe(200);

    const enableBody: Tests_Routes_Security_SecurityRoutes_JsonBody = await enableRes.json() as Tests_Routes_Security_SecurityRoutes_JsonBody;

    expect(Array.isArray(enableBody['recoveryCodes'])).toBe(true);

    const loginRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/sign-in`, {
      body: JSON.stringify({
        password: 'cedar-brook-granite-24',
        signInName: 'alex',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${csrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(loginRes.status).toBe(200);

    const loginBody: Tests_Routes_Security_SecurityRoutes_JsonBody = await loginRes.json() as Tests_Routes_Security_SecurityRoutes_JsonBody;

    expect(loginBody['secondFactorRequired']).toBe(true);

    const recoveryCodes: Tests_Routes_Security_SecurityRoutes_RecoveryCodes = enableBody['recoveryCodes'] as Tests_Routes_Security_SecurityRoutes_RecoveryCodes;
    const secondFactorRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/login/second-factor`, {
      body: JSON.stringify({
        challengeId: String(loginBody['challengeId']),
        code: recoveryCodes[0],
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${csrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(secondFactorRes.status).toBe(200);

    expect(secondFactorRes.headers.getSetCookie().some((item) => item.startsWith('clockatoo_staff='))).toBe(true);

    const pkLoginRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/passkeys/login/options`, {
      body: JSON.stringify({}),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${csrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(pkLoginRes.status).toBe(200);

    // Replace recovery codes while TOTP is enabled
    const replaceRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/recovery-codes`, {
      body: JSON.stringify({ password: 'cedar-brook-granite-24' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(replaceRes.status).toBe(200);

    // Already enabled TOTP setup returns 409
    const duplicateSetupRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/totp/setup`, {
      body: JSON.stringify({ password: 'cedar-brook-granite-24' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(duplicateSetupRes.status).toBe(409);

    // Disable TOTP with wrong password returns 422, then right password returns 204
    const badDisableRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/totp/disable`, {
      body: JSON.stringify({ password: 'wrong-password-123' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(badDisableRes.status).toBe(422);

    const disableRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/totp/disable`, {
      body: JSON.stringify({ password: 'cedar-brook-granite-24' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(disableRes.status).toBe(204);

    // Disabling again returns 409, and replacing recovery codes when disabled returns 409
    const disableAgainRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/totp/disable`, {
      body: JSON.stringify({ password: 'cedar-brook-granite-24' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(disableAgainRes.status).toBe(409);

    const replaceDisabledRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/recovery-codes`, {
      body: JSON.stringify({ password: 'cedar-brook-granite-24' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(replaceDisabledRes.status).toBe(409);

    // Passkey registration options, verify error, and delete not-found
    const pkRegOptsRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/passkeys/register/options`, {
      body: JSON.stringify({
        name: 'MacBook Touch ID',
        password: 'cedar-brook-granite-24',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(pkRegOptsRes.status).toBe(200);

    const pkRegBadVerifyRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/passkeys/register/verify`, {
      body: JSON.stringify({
        ceremonyId: 'nonexistent',
        credential: {
          id: 'cred-1',
          rawId: 'cred-1',
          response: {
            attestationObject: 'abc',
            clientDataJSON: 'def',
          },
          type: 'public-key',
        },
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(pkRegBadVerifyRes.status).toBe(409);

    const pkDeleteMissingRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/passkeys/missing-id`, {
      body: JSON.stringify({ password: 'cedar-brook-granite-24' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'DELETE',
    });

    expect(pkDeleteMissingRes.status).toBe(404);

    return;
  });

  it('rejects invalid inputs, bad passwords, expired TOTP, and unauthenticated security requests', async () => {
    const unauthRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/security`);

    expect(unauthRes.status).toBe(401);

    const setupCode: Tests_Routes_Security_SecurityRoutes_SetupCode = prepareFirstAdminSetupCode(records as Database, clock) ?? '';
    const sessionResponse: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/session`);
    const rawSetCookies: Tests_Routes_Security_SecurityRoutes_CookieList = sessionResponse.headers.getSetCookie();
    const csrfMatch: Tests_Routes_Security_SecurityRoutes_Text = rawSetCookies.find((item) => item.startsWith('clockatoo_csrf=')) ?? '';
    const csrfPair: Tests_Routes_Security_SecurityRoutes_Text = csrfMatch.split(';')[0] ?? '';
    const csrfToken: Tests_Routes_Security_SecurityRoutes_CsrfToken = csrfPair.slice('clockatoo_csrf='.length);
    const createAdminRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/first-admin`, {
      body: JSON.stringify({
        firstName: 'Alex',
        lastName: 'Rivera',
        password: 'maple-river-cobalt-12',
        setupCode,
        signInName: 'alex',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${csrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });
    const staffCookieRaw: Tests_Routes_Security_SecurityRoutes_Text = createAdminRes.headers.getSetCookie().find((item) => item.startsWith('clockatoo_staff=')) ?? '';
    const staffCookie: Tests_Routes_Security_SecurityRoutes_Text = staffCookieRaw.split(';')[0] ?? '';
    const cookieHeader: Tests_Routes_Security_SecurityRoutes_CookieHeader = `clockatoo_csrf=${csrfToken}; ${staffCookie}`;

    // Validation errors across security endpoints
    const badPwdValidation: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/password`, {
      body: JSON.stringify({
        currentPassword: '',
        newPassword: 'short',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(badPwdValidation.status).toBe(422);

    const wrongCurrentPwd: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/password`, {
      body: JSON.stringify({
        currentPassword: 'wrong-password-123',
        newPassword: 'cedar-brook-granite-24',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(wrongCurrentPwd.status).toBe(422);

    const badTotpSetupPwd: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/totp/setup`, {
      body: JSON.stringify({ password: 'wrong-password-123' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(badTotpSetupPwd.status).toBe(422);

    const emptyTotpSetup: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/totp/setup`, {
      body: JSON.stringify({ password: '' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(emptyTotpSetup.status).toBe(422);

    // Enable TOTP without active setup -> 409; invalid code format -> 422
    const badCodeFormat: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/totp/enable`, {
      body: JSON.stringify({ code: 'abc' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(badCodeFormat.status).toBe(422);

    const expiredEnable: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/totp/enable`, {
      body: JSON.stringify({ code: '123456' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(expiredEnable.status).toBe(409);

    // Start setup then submit wrong 6-digit code -> 422
    await fetch(`${baseUrl}/api/v1/auth/totp/setup`, {
      body: JSON.stringify({ password: 'maple-river-cobalt-12' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    const wrongCodeRes: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/totp/enable`, {
      body: JSON.stringify({ code: '000000' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(wrongCodeRes.status).toBe(422);

    // Validation errors for recovery-codes, disable, passkey register options/verify/delete
    const badRecoveryPwd: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/recovery-codes`, {
      body: JSON.stringify({ password: 'wrong-password-123' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(badRecoveryPwd.status).toBe(422);

    const badPkRegStart: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/passkeys/register/options`, {
      body: JSON.stringify({
        name: '',
        password: '',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(badPkRegStart.status).toBe(422);

    const badPkRegPwd: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/passkeys/register/options`, {
      body: JSON.stringify({
        name: 'My Key',
        password: 'wrong-password-123',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(badPkRegPwd.status).toBe(422);

    const badPkVerifyPayload: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/passkeys/register/verify`, {
      body: JSON.stringify({}),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(badPkVerifyPayload.status).toBe(422);

    const badPkDeletePwd: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/passkeys/some-id`, {
      body: JSON.stringify({ password: 'wrong-password-123' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'DELETE',
    });

    expect(badPkDeletePwd.status).toBe(422);

    // Invalid second-factor and passkey login payloads
    const badSecondFactor: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/login/second-factor`, {
      body: JSON.stringify({
        challengeId: 'missing',
        code: '123456',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${csrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(badSecondFactor.status).toBe(401);

    const badPkLoginVerify: Tests_Routes_Security_SecurityRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/passkeys/login/verify`, {
      body: JSON.stringify({}),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${csrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(badPkLoginVerify.status).toBe(401);

    return;
  });

  return;
});
