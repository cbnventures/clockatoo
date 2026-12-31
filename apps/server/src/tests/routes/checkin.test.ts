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
  Tests_Routes_Checkin_CheckinRoutes_ActiveServer,
  Tests_Routes_Checkin_CheckinRoutes_ActorContext,
  Tests_Routes_Checkin_CheckinRoutes_Address,
  Tests_Routes_Checkin_CheckinRoutes_App,
  Tests_Routes_Checkin_CheckinRoutes_BaseUrl,
  Tests_Routes_Checkin_CheckinRoutes_Clock,
  Tests_Routes_Checkin_CheckinRoutes_CookieHeader,
  Tests_Routes_Checkin_CheckinRoutes_CookieList,
  Tests_Routes_Checkin_CheckinRoutes_CsrfToken,
  Tests_Routes_Checkin_CheckinRoutes_Directory,
  Tests_Routes_Checkin_CheckinRoutes_Evidence,
  Tests_Routes_Checkin_CheckinRoutes_JsonBody,
  Tests_Routes_Checkin_CheckinRoutes_Number,
  Tests_Routes_Checkin_CheckinRoutes_Port,
  Tests_Routes_Checkin_CheckinRoutes_Records,
  Tests_Routes_Checkin_CheckinRoutes_Response,
  Tests_Routes_Checkin_CheckinRoutes_Responses,
  Tests_Routes_Checkin_CheckinRoutes_Server,
  Tests_Routes_Checkin_CheckinRoutes_SetupCode,
  Tests_Routes_Checkin_CheckinRoutes_String,
  Tests_Routes_CheckinTest_TileHeaders,
} from '../../types/tests/routes/checkin.test.d.ts';

/**
 * Tests - Routes - Checkin - Checkin And Admin-only Console Routes.
 *
 * Verifies admin-only console bootstrap (username + password without required
 * first/last name), username change, staff PIN management, external /checkin
 * PIN verification, notice acknowledgment, and clock-in/out punches.
 *
 * @since 1.0.0
 */
describe('checkin and admin-only console routes', () => {
  let directory: Tests_Routes_Checkin_CheckinRoutes_Directory = '';
  let records: Tests_Routes_Checkin_CheckinRoutes_Records = undefined;
  let evidence: Tests_Routes_Checkin_CheckinRoutes_Evidence = undefined;
  let server: Tests_Routes_Checkin_CheckinRoutes_Server = undefined;
  let baseUrl: Tests_Routes_Checkin_CheckinRoutes_BaseUrl = '';
  let clock: Tests_Routes_Checkin_CheckinRoutes_Clock = createFakeClock('2026-12-28T14:00:00.000Z');

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-checkin-route-'));
    clock = createFakeClock('2026-12-28T14:00:00.000Z');
    records = new Database(join(directory, 'records.sqlite'));
    evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);
    migrateEvidenceDatabase(evidence, clock);
    initializeSettings(records, { developmentDefaults: true });

    const app: Tests_Routes_Checkin_CheckinRoutes_App = createApp({
      clock,
      config: loadConfig({ CLOCKATOO_MAP_TILES_URL: '' }),
      evidence,
      records,
    });

    server = await new Promise((resolve) => {
      const started: Tests_Routes_Checkin_CheckinRoutes_ActiveServer = app.listen(0, '127.0.0.1', () => {
        resolve(started);

        return;
      });

      return;
    });

    const address: Tests_Routes_Checkin_CheckinRoutes_Address = (server as Tests_Routes_Checkin_CheckinRoutes_ActiveServer).address();
    const port: Tests_Routes_Checkin_CheckinRoutes_Port = (address !== null && typeof address === 'object') ? address['port'] : 0;

    baseUrl = `http://localhost:${String(port)}`;

    return;
  });

  afterEach(async () => {
    if (server !== undefined) {
      await new Promise<void>((resolve) => {
        (server as Tests_Routes_Checkin_CheckinRoutes_ActiveServer).close(() => {
          resolve();

          return;
        });

        return;
      });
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

  it('supports 4-field first-admin setup, username change, and standalone staff PIN check-in', async () => {
    const setupCode: Tests_Routes_Checkin_CheckinRoutes_SetupCode = prepareFirstAdminSetupCode(records as Database, clock) ?? '';
    const sessionRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/session`);
    const sessionCookies: Tests_Routes_Checkin_CheckinRoutes_CookieList = sessionRes.headers.getSetCookie();
    const csrfCookie: Tests_Routes_Checkin_CheckinRoutes_String = sessionCookies.find((entry) => entry.startsWith('clockatoo_csrf=')) ?? '';
    const csrfToken: Tests_Routes_Checkin_CheckinRoutes_CsrfToken = (csrfCookie.split(';')[0] ?? '').slice('clockatoo_csrf='.length);

    // 1. First-admin setup works without firstName / lastName.
    const firstAdminRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/first-admin`, {
      body: JSON.stringify({
        password: 'amber-clock-setup-2026',
        setupCode,
        signInName: 'owner',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${csrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(firstAdminRes.status).toBe(201);

    const firstAdminBody: Tests_Routes_Checkin_CheckinRoutes_JsonBody = await firstAdminRes.json() as Tests_Routes_Checkin_CheckinRoutes_JsonBody;
    const adminPerson: Tests_Routes_Checkin_CheckinRoutes_JsonBody = firstAdminBody['person'] as Tests_Routes_Checkin_CheckinRoutes_JsonBody;

    expect(adminPerson['signInName']).toBe('owner');

    expect(adminPerson['displayName']).toBe('owner');

    const staffCookie: Tests_Routes_Checkin_CheckinRoutes_String = firstAdminRes.headers.getSetCookie().find((entry) => entry.startsWith('clockatoo_staff=')) ?? '';
    const adminCookieHeader: Tests_Routes_Checkin_CheckinRoutes_CookieHeader = `clockatoo_csrf=${csrfToken}; ${staffCookie.split(';')[0] ?? ''}`;

    // 2. Admin can change username in Sign-in and security.
    const badUsernamePwdRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/username`, {
      body: JSON.stringify({
        password: 'wrong-password-123',
        username: 'boss',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminCookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(badUsernamePwdRes.status).toBe(422);

    const changeUsernameRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/username`, {
      body: JSON.stringify({
        password: 'amber-clock-setup-2026',
        username: 'boss',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminCookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(changeUsernameRes.status).toBe(204);

    // 3. Employee console login endpoints are removed (404).
    const removedPhoneRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/phone-sign-in`, {
      body: JSON.stringify({ token: 'abc' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${csrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(removedPhoneRes.status).toBe(404);

    // 4. Finish setup (company, timezone, pay period, office network, office location, notice) and add an employee with a PIN.
    const actorContext: Tests_Routes_Checkin_CheckinRoutes_ActorContext = {
      actorId: Number(adminPerson['id']),
      actorLabel: 'boss (admin)',
      clock,
    };

    updateSettings(records as Database, {
      company_name: 'Acme Studio',
      notice_backup_option: 'A',
      notice_fallback_device_info: 'Ask your manager for a paper log.',
      pay_period_anchor_date: '2026-12-21',
      pay_period_type: 'biweekly',
      privacy_contact: 'privacy@example.com',
      require_location: false,
      require_photo: false,
      time_zone: 'America/Chicago',
    }, actorContext);
    updateOfficeLocation(records as Database, {
      latitude: 41.8781,
      longitude: -87.6298,
      name: 'Main Office',
      radiusM: 200,
    }, actorContext);
    publishStaffNotice(records as Database, evidence, actorContext);

    const createEmpRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'Sam Rivera',
        firstName: 'Sam',
        lastName: 'Rivera',
        pin: '4829',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminCookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(createEmpRes.status).toBe(201);

    const createEmpBody: Tests_Routes_Checkin_CheckinRoutes_JsonBody = await createEmpRes.json() as Tests_Routes_Checkin_CheckinRoutes_JsonBody;
    const empPerson: Tests_Routes_Checkin_CheckinRoutes_JsonBody = createEmpBody['person'] as Tests_Routes_Checkin_CheckinRoutes_JsonBody;

    expect(empPerson['hasPin']).toBe(true);

    // Shared PIN among active people is allowed (no global PIN uniqueness).
    const sharedPinRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'Alex Chen',
        firstName: 'Alex',
        lastName: 'Chen',
        pin: '4829',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminCookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(sharedPinRes.status).toBe(201);

    // Duplicate active check-in name is rejected until a distinct check-in name is set.
    const dupCheckinNameRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'Sam Rivera',
        firstName: 'Sam',
        lastName: 'Rivera',
        pin: '4829',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminCookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(dupCheckinNameRes.status).toBe(409);

    const distinctCheckinNameRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'Sam R.',
        firstName: 'Sam',
        lastName: 'Rivera',
        pin: '4829',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminCookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(distinctCheckinNameRes.status).toBe(201);

    // 5. External staff check-in page works WITHOUT any admin cookie.
    const checkinConfigRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/config`);

    expect(checkinConfigRes.status).toBe(200);

    const checkinConfigBody: Tests_Routes_Checkin_CheckinRoutes_JsonBody = await checkinConfigRes.json() as Tests_Routes_Checkin_CheckinRoutes_JsonBody;

    expect(checkinConfigBody['companyName']).toBe('Acme Studio');

    expect(checkinConfigBody['ready']).toBe(true);

    expect(checkinConfigBody).not.toHaveProperty('officeGeofence');

    expect(checkinConfigBody).not.toHaveProperty('locationPolicy');

    expect(checkinConfigBody).not.toHaveProperty('onOfficeNetwork');

    const checkinCsrfCookie: Tests_Routes_Checkin_CheckinRoutes_String = checkinConfigRes.headers.getSetCookie().find((entry) => entry.startsWith('clockatoo_csrf=')) ?? '';
    const checkinCsrfToken: Tests_Routes_Checkin_CheckinRoutes_CsrfToken = (checkinCsrfCookie.split(';')[0] ?? '').slice('clockatoo_csrf='.length);

    // Missing name returns 400.
    const missingNameRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/verify-pin`, {
      body: JSON.stringify({ pin: '4829' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(missingNameRes.status).toBe(400);

    // Wrong PIN and wrong name both return the same generic 401 mismatch error.
    const badPinRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/verify-pin`, {
      body: JSON.stringify({
        name: 'Sam Rivera',
        pin: '0000',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(badPinRes.status).toBe(401);

    const badPinBody: Tests_Routes_Checkin_CheckinRoutes_JsonBody = await badPinRes.json() as Tests_Routes_Checkin_CheckinRoutes_JsonBody;

    const badNameRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/verify-pin`, {
      body: JSON.stringify({
        name: 'Unknown Person',
        pin: '4829',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(badNameRes.status).toBe(401);

    const badNameBody: Tests_Routes_Checkin_CheckinRoutes_JsonBody = await badNameRes.json() as Tests_Routes_Checkin_CheckinRoutes_JsonBody;

    expect(badPinBody['error']).toEqual(badNameBody['error']);

    // Valid Name + PIN (case-insensitive / trimmed) returns checkinToken + person + status.
    const verifyPinRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/verify-pin`, {
      body: JSON.stringify({
        name: '  sam rivera  ',
        pin: '4829',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(verifyPinRes.status).toBe(200);

    const verifyPinBody: Tests_Routes_Checkin_CheckinRoutes_JsonBody = await verifyPinRes.json() as Tests_Routes_Checkin_CheckinRoutes_JsonBody;
    const checkinToken: Tests_Routes_Checkin_CheckinRoutes_String = String(verifyPinBody['checkinToken']);
    const checkinStatus: Tests_Routes_Checkin_CheckinRoutes_JsonBody = verifyPinBody['status'] as Tests_Routes_Checkin_CheckinRoutes_JsonBody;

    expect(checkinToken.length).toBeGreaterThan(10);

    expect(verifyPinBody['officeGeofence']).toMatchObject({ latitude: 41.8781 });

    expect(verifyPinBody['locationPolicy']).toHaveProperty('outsideAreaAction');

    const tileRoot: Tests_Routes_Checkin_CheckinRoutes_Directory = `${baseUrl}/api/v1/checkin/map/tiles`;
    const tileHeaders: Tests_Routes_CheckinTest_TileHeaders = { 'X-Checkin-Token': checkinToken };

    expect((await fetch(`${tileRoot}/13/2101/3044`)).status).toBe(401);

    expect((await fetch(`${tileRoot}/13/0/0`, { headers: tileHeaders })).status).toBe(400);

    expect((await fetch(`${tileRoot}/12/1049/1522`, { headers: tileHeaders })).status).toBe(400);

    expect((await fetch(`${tileRoot}/13/2101/3044`, { headers: tileHeaders })).status).toBe(503);

    expect(checkinStatus['nextKind']).toBe('in');

    expect(checkinStatus['pendingNotice']).not.toBeNull();

    // Acknowledge pending staff notice using checkinToken.
    const pendingNotice: Tests_Routes_Checkin_CheckinRoutes_JsonBody = checkinStatus['pendingNotice'] as Tests_Routes_Checkin_CheckinRoutes_JsonBody;
    const ackRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/notice/acknowledge`, {
      body: JSON.stringify({
        checkinToken,
        version: String(pendingNotice['version']),
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(ackRes.status).toBe(200);

    // Clock in via PIN checkinToken.
    const clockInRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/punch`, {
      body: JSON.stringify({
        checkinToken,
        locationStatus: 'exempt',
        photoStatus: 'exempt',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(clockInRes.status).toBe(201);

    const clockInBody: Tests_Routes_Checkin_CheckinRoutes_JsonBody = await clockInRes.json() as Tests_Routes_Checkin_CheckinRoutes_JsonBody;
    const clockInPunch: Tests_Routes_Checkin_CheckinRoutes_JsonBody = clockInBody['punch'] as Tests_Routes_Checkin_CheckinRoutes_JsonBody;

    expect(clockInPunch['kind']).toBe('in');

    // Advance 2 hours, re-verify PIN, and clock out.
    clock.advanceMilliseconds(2 * 60 * 60 * 1000);

    const verifyPin2Res: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/verify-pin`, {
      body: JSON.stringify({
        name: 'Sam Rivera',
        pin: '4829',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(verifyPin2Res.status).toBe(200);

    const verifyPin2Body: Tests_Routes_Checkin_CheckinRoutes_JsonBody = await verifyPin2Res.json() as Tests_Routes_Checkin_CheckinRoutes_JsonBody;
    const checkinToken2: Tests_Routes_Checkin_CheckinRoutes_String = String(verifyPin2Body['checkinToken']);
    const checkinStatus2: Tests_Routes_Checkin_CheckinRoutes_JsonBody = verifyPin2Body['status'] as Tests_Routes_Checkin_CheckinRoutes_JsonBody;

    expect(checkinStatus2['nextKind']).toBe('out');

    const clockOutRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/punch`, {
      body: JSON.stringify({
        checkinToken: checkinToken2,
        locationStatus: 'exempt',
        photoStatus: 'exempt',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(clockOutRes.status).toBe(201);

    const clockOutBody: Tests_Routes_Checkin_CheckinRoutes_JsonBody = await clockOutRes.json() as Tests_Routes_Checkin_CheckinRoutes_JsonBody;
    const clockOutPunch: Tests_Routes_Checkin_CheckinRoutes_JsonBody = clockOutBody['punch'] as Tests_Routes_Checkin_CheckinRoutes_JsonBody;
    const minutesToday: Tests_Routes_Checkin_CheckinRoutes_Number = Number(clockOutBody['minutesToday']);

    expect(clockOutPunch['kind']).toBe('out');

    expect(minutesToday).toBe(120);

    // 5b. A second active employee sharing the exact same PIN (4829) checks in and punches cleanly as themselves.
    const alexVerifyRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/verify-pin`, {
      body: JSON.stringify({
        name: 'Alex Chen',
        pin: '4829',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(alexVerifyRes.status).toBe(200);

    const alexVerifyBody: Tests_Routes_Checkin_CheckinRoutes_JsonBody = await alexVerifyRes.json() as Tests_Routes_Checkin_CheckinRoutes_JsonBody;
    const alexPerson: Tests_Routes_Checkin_CheckinRoutes_JsonBody = alexVerifyBody['person'] as Tests_Routes_Checkin_CheckinRoutes_JsonBody;
    const alexToken: Tests_Routes_Checkin_CheckinRoutes_String = String(alexVerifyBody['checkinToken']);

    expect(alexPerson['displayName']).toBe('Alex Chen');

    const alexAckRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/notice/acknowledge`, {
      body: JSON.stringify({
        checkinToken: alexToken,
        version: String(pendingNotice['version']),
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(alexAckRes.status).toBe(200);

    const alexPunchRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/punch`, {
      body: JSON.stringify({
        checkinToken: alexToken,
        locationStatus: 'exempt',
        photoStatus: 'exempt',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(alexPunchRes.status).toBe(201);

    // 6. Single-use checkinToken cannot be replayed after punch.
    const replayRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/punch`, {
      body: JSON.stringify({
        checkinToken: checkinToken2,
        locationStatus: 'exempt',
        photoStatus: 'exempt',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(replayRes.status).toBe(401);

    // 7. Expired checkinToken (after 5 minutes) is rejected on both /punch and /notice/acknowledge.
    const verifyPin3Res: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/verify-pin`, {
      body: JSON.stringify({
        name: 'Sam Rivera',
        pin: '4829',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(verifyPin3Res.status).toBe(200);

    const verifyPin3Body: Tests_Routes_Checkin_CheckinRoutes_JsonBody = await verifyPin3Res.json() as Tests_Routes_Checkin_CheckinRoutes_JsonBody;
    const expiredToken: Tests_Routes_Checkin_CheckinRoutes_String = String(verifyPin3Body['checkinToken']);

    clock.advanceMilliseconds(6 * 60 * 1000);

    const expiredPunchRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/punch`, {
      body: JSON.stringify({
        checkinToken: expiredToken,
        locationStatus: 'exempt',
        photoStatus: 'exempt',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(expiredPunchRes.status).toBe(401);

    const expiredAckRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/notice/acknowledge`, {
      body: JSON.stringify({
        checkinToken: expiredToken,
        version: String(pendingNotice['version']),
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(expiredAckRes.status).toBe(401);

    // 8. Failed POST /api/v1/people with duplicate PIN leaves no phantom history or person row.
    const historyBefore: Tests_Routes_Checkin_CheckinRoutes_JsonBody = (records as Database).get('SELECT COUNT(*) AS count FROM history;', []) as Tests_Routes_Checkin_CheckinRoutes_JsonBody;
    const dupPin2Res: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'Sam Rivera',
        firstName: 'Sam',
        lastName: 'Rivera',
        pin: '4829',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminCookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(dupPin2Res.status).toBe(409);

    const historyAfter: Tests_Routes_Checkin_CheckinRoutes_JsonBody = (records as Database).get('SELECT COUNT(*) AS count FROM history;', []) as Tests_Routes_Checkin_CheckinRoutes_JsonBody;

    expect(Number(historyAfter['count'])).toBe(Number(historyBefore['count']));

    // 9. PATCH /api/v1/people/:id rejects archiving + setting PIN together, supports clearPin and archive PIN reuse.
    const empId: Tests_Routes_Checkin_CheckinRoutes_Number = Number(empPerson['id']);
    const archiveWithPinRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/people/${String(empId)}`, {
      body: JSON.stringify({
        pin: '9999',
        status: 'archived',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminCookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'PATCH',
    });

    expect(archiveWithPinRes.status).toBe(400);

    const clearPinRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/people/${String(empId)}`, {
      body: JSON.stringify({ clearPin: true }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminCookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'PATCH',
    });

    expect(clearPinRes.status).toBe(200);

    const clearPinBody: Tests_Routes_Checkin_CheckinRoutes_JsonBody = await clearPinRes.json() as Tests_Routes_Checkin_CheckinRoutes_JsonBody;
    const clearedPerson: Tests_Routes_Checkin_CheckinRoutes_JsonBody = clearPinBody['person'] as Tests_Routes_Checkin_CheckinRoutes_JsonBody;

    expect(clearedPerson['hasPin']).toBe(false);

    // Re-set PIN then archive so PIN becomes reusable by another active person.
    const resetPinRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/people/${String(empId)}`, {
      body: JSON.stringify({ pin: '4829' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminCookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'PATCH',
    });

    expect(resetPinRes.status).toBe(200);

    const archiveRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/people/${String(empId)}`, {
      body: JSON.stringify({ status: 'archived' }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminCookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'PATCH',
    });

    expect(archiveRes.status).toBe(200);

    const reusePinRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/people`, {
      body: JSON.stringify({
        checkinName: 'Jordan Lee',
        firstName: 'Jordan',
        lastName: 'Lee',
        pin: '4829',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminCookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(reusePinRes.status).toBe(201);

    const createJordanUserRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/users`, {
      body: JSON.stringify({
        displayName: 'Jordan Lee',
        role: 'manager',
        username: 'jordan',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminCookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(createJordanUserRes.status).toBe(201);

    // 10. Username change rejects case-insensitive duplicate (409 username_taken).
    const dupUsernameRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/auth/username`, {
      body: JSON.stringify({
        password: 'amber-clock-setup-2026',
        username: 'JORDAN',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminCookieHeader,
        'Origin': baseUrl,
        'X-CSRF-Token': csrfToken,
      },
      method: 'POST',
    });

    expect(dupUsernameRes.status).toBe(409);

    // 11. 10 failed PIN attempts trigger 429 pin_locked and log refused_punches.
    const failedResponses: Tests_Routes_Checkin_CheckinRoutes_Responses = await Promise.all(
      Array.from({ length: 10 }, () => fetch(`${baseUrl}/api/v1/checkin/verify-pin`, {
        body: JSON.stringify({
          name: 'Sam Rivera',
          pin: '1111',
        }),
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
          'Origin': baseUrl,
          'X-CSRF-Token': checkinCsrfToken,
        },
        method: 'POST',
      })),
    );

    for (const failRes of failedResponses) {
      expect(failRes.status).toBe(401);
    }

    const lockedRes: Tests_Routes_Checkin_CheckinRoutes_Response = await fetch(`${baseUrl}/api/v1/checkin/verify-pin`, {
      body: JSON.stringify({
        name: 'Sam Rivera',
        pin: '4829',
      }),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `clockatoo_csrf=${checkinCsrfToken}`,
        'Origin': baseUrl,
        'X-CSRF-Token': checkinCsrfToken,
      },
      method: 'POST',
    });

    expect(lockedRes.status).toBe(429);

    return;
  });

  return;
});
