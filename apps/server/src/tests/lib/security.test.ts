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

import {
  authenticateStaffSession,
  createFirstAdmin,
  prepareFirstAdminSetupCode,
  signInWithPassword,
} from '../../lib/auth.js';
import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import { verifyHistoryChain } from '../../lib/history.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';
import {
  changeOwnPassword,
  createPasskey,
  createSecondFactorChallenge,
  createWebauthnCeremony,
  disableTotp,
  enableTotp,
  getAccountSecurity,
  getTotpEnrollment,
  recordPasskeyUse,
  removePasskey,
  replaceRecoveryCodes,
  startTotpEnrollment,
  takeWebauthnCeremony,
  verifySecondFactorChallenge,
} from '../../lib/security.js';
import { initializeSettings } from '../../lib/settings.js';
import {
  generateCode,
  generateTotpSecret,
} from '../../lib/totp.js';

import type {
  Tests_Lib_Security_Security_ActiveDatabase,
  Tests_Lib_Security_Security_Admin,
  Tests_Lib_Security_Security_Challenge,
  Tests_Lib_Security_Security_Clock,
  Tests_Lib_Security_Security_Code,
  Tests_Lib_Security_Security_Database,
  Tests_Lib_Security_Security_Directory,
  Tests_Lib_Security_Security_FirstPasskey,
  Tests_Lib_Security_Security_OtherSession,
  Tests_Lib_Security_Security_RecoveryCodes,
  Tests_Lib_Security_Security_Secret,
  Tests_Lib_Security_Security_SetupCode,
  Tests_Lib_Security_Security_Step,
  Tests_Lib_Security_Security_Summary,
} from '../../types/tests/lib/security.test.d.ts';

/**
 * Tests - Lib - Security - Account Security.
 *
 * Covers schema migration v4, own-password changes revoking other sessions,
 * TOTP enrollment/enable/disable, single-use recovery codes, passkey storage,
 * and append-only history integrity.
 *
 * @since 1.0.0
 */
describe('account security', () => {
  let directory: Tests_Lib_Security_Security_Directory = '';
  let database: Tests_Lib_Security_Security_Database = undefined;
  let clock: Tests_Lib_Security_Security_Clock = createFakeClock('2026-12-25T10:00:00.000Z');

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-security-test-'));
    clock = createFakeClock('2026-12-25T10:00:00.000Z');
    database = new Database(join(directory, 'records.sqlite'));

    migrateRecordsDatabase(database, clock);

    initializeSettings(database, { developmentDefaults: true });

    return;
  });

  afterEach(async () => {
    if (database !== undefined) {
      database.close();
    }

    await rm(directory, {
      force: true,
      recursive: true,
    });

    return;
  });

  it('changes own password, revokes other sessions, and logs history', async () => {
    const activeDatabase: Tests_Lib_Security_Security_ActiveDatabase = database as Tests_Lib_Security_Security_ActiveDatabase;
    const setupCode: Tests_Lib_Security_Security_SetupCode = prepareFirstAdminSetupCode(activeDatabase, clock) ?? '';
    const admin: Tests_Lib_Security_Security_Admin = await createFirstAdmin(activeDatabase, {
      firstName: 'Alex',
      lastName: 'Rivera',
      password: 'maple-river-cobalt-12',
      setupCode,
      signInName: 'alex',
    }, clock);
    const otherSession: Tests_Lib_Security_Security_OtherSession = await signInWithPassword(activeDatabase, {
      password: 'maple-river-cobalt-12',
      signInName: 'alex',
    }, clock);

    await changeOwnPassword(activeDatabase, {
      currentPassword: 'maple-river-cobalt-12',
      currentSessionId: admin['sessionId'],
      newPassword: 'cedar-brook-granite-24',
      personId: admin['person']['id'],
    }, clock);

    expect(authenticateStaffSession(activeDatabase, admin['sessionToken'], clock)).toBeDefined();

    expect(authenticateStaffSession(activeDatabase, otherSession['sessionToken'], clock)).toBeUndefined();

    await expect(signInWithPassword(activeDatabase, {
      password: 'cedar-brook-granite-24',
      signInName: 'alex',
    }, clock)).resolves.toBeDefined();

    expect(verifyHistoryChain(activeDatabase)['valid']).toBe(true);

    return;
  });

  it('enrolls, enables, verifies TOTP and single-use recovery codes, and disables TOTP', async () => {
    const activeDatabase: Tests_Lib_Security_Security_ActiveDatabase = database as Tests_Lib_Security_Security_ActiveDatabase;
    const setupCode: Tests_Lib_Security_Security_SetupCode = prepareFirstAdminSetupCode(activeDatabase, clock) ?? '';
    const admin: Tests_Lib_Security_Security_Admin = await createFirstAdmin(activeDatabase, {
      firstName: 'Alex',
      lastName: 'Rivera',
      password: 'maple-river-cobalt-12',
      setupCode,
      signInName: 'alex',
    }, clock);
    const secret: Tests_Lib_Security_Security_Secret = generateTotpSecret();

    startTotpEnrollment(activeDatabase, admin['person']['id'], secret, clock);

    expect(getTotpEnrollment(activeDatabase, admin['person']['id'], clock)).toBe(secret);

    const step: Tests_Lib_Security_Security_Step = Math.floor(clock.now().getTime() / 30000);
    const recoveryCodes: Tests_Lib_Security_Security_RecoveryCodes = enableTotp(activeDatabase, admin['person']['id'], secret, step, clock) ?? [];

    expect(recoveryCodes).toHaveLength(10);

    for (const recoveryCode of recoveryCodes) {
      expect(recoveryCode.split('-').map((group) => group.length)).toEqual([
        5,
        5,
      ]);

      expect(Array.from(recoveryCode.replaceAll('-', '')).every((character) => '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'.includes(character))).toBe(true);
    }

    const summaryAfterEnable: Tests_Lib_Security_Security_Summary = getAccountSecurity(activeDatabase, admin['person']['id']);

    expect(summaryAfterEnable['totpEnabled']).toBe(true);

    expect(summaryAfterEnable['recoveryCodesRemaining']).toBe(10);

    // Same TOTP step cannot be replayed.
    const replayChallenge: Tests_Lib_Security_Security_Challenge = createSecondFactorChallenge(activeDatabase, admin['person']['id'], clock);
    const sameStepCode: Tests_Lib_Security_Security_Code = generateCode(secret, step);

    expect(verifySecondFactorChallenge(activeDatabase, replayChallenge, sameStepCode, clock)).toBeUndefined();

    // Advance 30s -> fresh TOTP code succeeds.
    clock.advanceMilliseconds(30000);

    const nextStepCode: Tests_Lib_Security_Security_Code = generateCode(secret, Math.floor(clock.now().getTime() / 30000));

    expect(verifySecondFactorChallenge(activeDatabase, replayChallenge, nextStepCode, clock)).toBe(admin['person']['id']);

    // Recovery code works once and decrements remaining count.
    const recoveryChallenge: Tests_Lib_Security_Security_Challenge = createSecondFactorChallenge(activeDatabase, admin['person']['id'], clock);

    expect(verifySecondFactorChallenge(activeDatabase, recoveryChallenge, recoveryCodes[0] ?? '', clock)).toBe(admin['person']['id']);

    expect(getAccountSecurity(activeDatabase, admin['person']['id'])['recoveryCodesRemaining']).toBe(9);

    const secondRecoveryChallenge: Tests_Lib_Security_Security_Challenge = createSecondFactorChallenge(activeDatabase, admin['person']['id'], clock);

    expect(verifySecondFactorChallenge(activeDatabase, secondRecoveryChallenge, recoveryCodes[0] ?? '', clock)).toBeUndefined();

    const replaced: Tests_Lib_Security_Security_RecoveryCodes = replaceRecoveryCodes(activeDatabase, admin['person']['id'], clock) ?? [];

    expect(replaced).toHaveLength(10);

    expect(getAccountSecurity(activeDatabase, admin['person']['id'])['recoveryCodesRemaining']).toBe(10);

    expect(disableTotp(activeDatabase, admin['person']['id'], clock)).toBe('disabled');

    expect(getAccountSecurity(activeDatabase, admin['person']['id'])['totpEnabled']).toBe(false);

    expect(verifyHistoryChain(activeDatabase)['valid']).toBe(true);

    return;
  });

  it('stores ceremonies and passkeys, updates usage, and removes passkeys', async () => {
    const activeDatabase: Tests_Lib_Security_Security_ActiveDatabase = database as Tests_Lib_Security_Security_ActiveDatabase;
    const setupCode: Tests_Lib_Security_Security_SetupCode = prepareFirstAdminSetupCode(activeDatabase, clock) ?? '';
    const admin: Tests_Lib_Security_Security_Admin = await createFirstAdmin(activeDatabase, {
      firstName: 'Alex',
      lastName: 'Rivera',
      password: 'maple-river-cobalt-12',
      setupCode,
      signInName: 'alex',
    }, clock);
    const ceremonyId: Tests_Lib_Security_Security_Challenge = createWebauthnCeremony(activeDatabase, {
      challenge: 'test-challenge-123',
      kind: 'registration',
      name: 'MacBook Touch ID',
      origin: 'https://clock.example.com',
      personId: admin['person']['id'],
      rpId: 'clock.example.com',
    }, clock);

    expect(takeWebauthnCeremony(activeDatabase, ceremonyId, 'registration', clock)).toMatchObject({
      challenge: 'test-challenge-123',
      name: 'MacBook Touch ID',
      personId: admin['person']['id'],
    });

    // Ceremony is single-use.
    expect(takeWebauthnCeremony(activeDatabase, ceremonyId, 'registration', clock)).toBeUndefined();

    expect(createPasskey(activeDatabase, {
      backedUp: true,
      counter: 0,
      deviceType: 'multiDevice',
      hostname: 'clock.example.com',
      id: 'cred-abc-123',
      name: 'MacBook Touch ID',
      personId: admin['person']['id'],
      publicKey: new Uint8Array([
        1,
        2,
        3,
        4,
      ]),
      transports: ['internal'],
    }, clock)).toBe('created');

    recordPasskeyUse(activeDatabase, 'cred-abc-123', 1, true, 'multiDevice', clock);

    const summary: Tests_Lib_Security_Security_Summary = getAccountSecurity(activeDatabase, admin['person']['id']);

    expect(summary['passkeys']).toHaveLength(1);

    const firstPasskey: Tests_Lib_Security_Security_FirstPasskey = summary['passkeys'][0];

    expect(firstPasskey).toBeDefined();

    if (firstPasskey !== undefined) {
      expect(firstPasskey['name']).toBe('MacBook Touch ID');

      expect(firstPasskey['lastUsedAt']).toBe(clock.now().toISOString());
    }

    expect(removePasskey(activeDatabase, admin['person']['id'], 'cred-abc-123', clock)).toBe('removed');

    expect(removePasskey(activeDatabase, admin['person']['id'], 'cred-abc-123', clock)).toBe('not-found');

    expect(disableTotp(activeDatabase, admin['person']['id'], clock)).toBe('not-found');

    expect(replaceRecoveryCodes(activeDatabase, admin['person']['id'], clock)).toBeUndefined();

    await expect(changeOwnPassword(activeDatabase, {
      currentPassword: 'wrong-password-123',
      currentSessionId: admin['sessionId'],
      newPassword: 'cedar-brook-granite-24',
      personId: admin['person']['id'],
    }, clock)).rejects.toThrow('That password is incorrect.');

    startTotpEnrollment(activeDatabase, admin['person']['id'], generateTotpSecret(), clock);

    clock.advanceMilliseconds(20 * 60 * 1000);

    expect(getTotpEnrollment(activeDatabase, admin['person']['id'], clock)).toBeUndefined();

    const expiredChallenge: Tests_Lib_Security_Security_Challenge = createSecondFactorChallenge(activeDatabase, admin['person']['id'], clock);

    clock.advanceMilliseconds(15 * 60 * 1000);

    expect(verifySecondFactorChallenge(activeDatabase, expiredChallenge, '123456', clock)).toBeUndefined();

    expect(getAccountSecurity(activeDatabase, admin['person']['id'])['passkeys']).toHaveLength(0);

    expect(verifyHistoryChain(activeDatabase)['valid']).toBe(true);

    return;
  });

  return;
});
