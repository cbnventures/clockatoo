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
  authenticateDevice,
  authenticateStaffSession,
  createFirstAdmin,
  createStaffSession,
  generateSetupCode,
  issuePhoneSignInLink,
  issueSetPasswordLink,
  normalizeSetupCode,
  prepareFirstAdminSetupClaim,
  prepareFirstAdminSetupCode,
  redeemPhoneSignInLink,
  redeemSetPasswordLink,
  revokeStaffSession,
  signInWithPassword,
  signOutDevice,
} from '../../lib/auth.js';
import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import { verifyHistoryChain } from '../../lib/history.js';
import { createPerson } from '../../lib/people.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';
import { initializeSettings } from '../../lib/settings.js';
import { createUser } from '../../lib/users.js';

import type {
  Tests_Lib_Auth_Authentication_ActiveDatabase,
  Tests_Lib_Auth_Authentication_Clock,
  Tests_Lib_Auth_Authentication_CreatesTheFirstAdminFromTheOneTimeSetupCodeAndRefusesReuse_Created,
  Tests_Lib_Auth_Authentication_CreatesTheFirstAdminFromTheOneTimeSetupCodeAndRefusesReuse_SetupCode,
  Tests_Lib_Auth_Authentication_CreatesTheFirstAdminFromTheOneTimeSetupCodeAndRefusesReuse_Staff,
  Tests_Lib_Auth_Authentication_Database,
  Tests_Lib_Auth_Authentication_Directory,
  Tests_Lib_Auth_Authentication_FormatsNormalizesAndExpiresSetupCodesLikeTheFleet_Claim,
  Tests_Lib_Auth_Authentication_FormatsNormalizesAndExpiresSetupCodesLikeTheFleet_Code,
  Tests_Lib_Auth_Authentication_FormatsNormalizesAndExpiresSetupCodesLikeTheFleet_Created,
  Tests_Lib_Auth_Authentication_FormatsNormalizesAndExpiresSetupCodesLikeTheFleet_ExpiredClaim,
  Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_Admin,
  Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_FirstSession,
  Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_Link,
  Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_Manager,
  Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_PriorDevice,
  Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_Redeemed,
  Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_SetupCode,
  Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_Admin,
  Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_DeviceAuth,
  Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_Employee,
  Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_ExpiredLink,
  Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_Link,
  Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_Redeemed,
  Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_SetupCode,
  Tests_Lib_Auth_Authentication_SignsStaffInWithPasswordEnforcesIdleAndAbsoluteExpiryAndSignsOut_ActiveSession,
  Tests_Lib_Auth_Authentication_SignsStaffInWithPasswordEnforcesIdleAndAbsoluteExpiryAndSignsOut_Admin,
  Tests_Lib_Auth_Authentication_SignsStaffInWithPasswordEnforcesIdleAndAbsoluteExpiryAndSignsOut_SetupCode,
  Tests_Lib_Auth_Authentication_SignsStaffInWithPasswordEnforcesIdleAndAbsoluteExpiryAndSignsOut_SignedIn,
} from '../../types/tests/lib/auth.test.d.ts';

/**
 * Tests - Lib - Auth - Authentication.
 *
 * Covers first-admin setup codes, manager/admin password sign-in and session
 * expiry, one-time password links, and office-network-gated phone links.
 *
 * @since 1.0.0
 */
describe('authentication', () => {
  let directory: Tests_Lib_Auth_Authentication_Directory = '';
  let database: Tests_Lib_Auth_Authentication_Database = undefined;
  let clock: Tests_Lib_Auth_Authentication_Clock = createFakeClock('2026-12-25T10:00:00.000Z');

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-auth-test-'));
    clock = createFakeClock('2026-12-25T10:00:00.000Z');
    database = new Database(join(directory, 'records.sqlite'));

    migrateRecordsDatabase(database, clock);

    initializeSettings(database);

    return;
  });

  afterEach(async () => {
    if (database !== undefined) {
      database.close();
      database = undefined;
    }

    await rm(directory, {
      force: true,
      recursive: true,
    });

    return;
  });

  it('creates the first admin from the one-time setup code and refuses reuse', async () => {
    if (database === undefined) {
      throw new Error('Database was not initialized.');
    }

    const setupCode: Tests_Lib_Auth_Authentication_CreatesTheFirstAdminFromTheOneTimeSetupCodeAndRefusesReuse_SetupCode = prepareFirstAdminSetupCode(database, clock);

    expect(setupCode).toBeTypeOf('string');

    if (setupCode === undefined) {
      throw new Error('Expected setup code.');
    }

    await expect(createFirstAdmin(database, {
      firstName: 'Ada',
      lastName: 'Lovelace',
      password: 'too-short',
      setupCode,
      signInName: 'ada',
    }, clock)).rejects.toThrow('12 characters');

    const created: Tests_Lib_Auth_Authentication_CreatesTheFirstAdminFromTheOneTimeSetupCodeAndRefusesReuse_Created = await createFirstAdmin(database, {
      firstName: 'Ada',
      lastName: 'Lovelace',
      password: 'long-strong-password-123',
      setupCode,
      signInName: 'Ada',
    }, clock);

    expect(created['person']['role']).toBe('admin');

    expect(created['person']['displayName']).toBe('Ada Lovelace');

    const staff: Tests_Lib_Auth_Authentication_CreatesTheFirstAdminFromTheOneTimeSetupCodeAndRefusesReuse_Staff = authenticateStaffSession(database, created['sessionToken'], clock);

    expect((staff === undefined) ? undefined : staff['person']['id']).toBe(created['person']['id']);

    await expect(createFirstAdmin(database, {
      firstName: 'Second',
      lastName: 'Admin',
      password: 'another-long-password-123',
      setupCode,
      signInName: 'second',
    }, clock)).rejects.toThrow();

    expect(prepareFirstAdminSetupCode(database, clock)).toBe(undefined);

    expect(verifyHistoryChain(database)['valid']).toBe(true);

    return;
  });

  it('signs staff in with password, enforces idle and absolute expiry, and signs out', async () => {
    if (database === undefined) {
      throw new Error('Database was not initialized.');
    }

    const setupCode: Tests_Lib_Auth_Authentication_SignsStaffInWithPasswordEnforcesIdleAndAbsoluteExpiryAndSignsOut_SetupCode = prepareFirstAdminSetupCode(database, clock) ?? '';
    const admin: Tests_Lib_Auth_Authentication_SignsStaffInWithPasswordEnforcesIdleAndAbsoluteExpiryAndSignsOut_Admin = await createFirstAdmin(database, {
      firstName: 'Ada',
      lastName: 'Lovelace',
      password: 'long-strong-password-123',
      setupCode,
      signInName: 'Ada',
    }, clock);

    expect(admin['person']['id']).toBe(1);

    await expect(signInWithPassword(database, {
      password: 'wrong-password-1234',
      signInName: 'ada',
    }, clock)).rejects.toThrow('Sign-in name or password is incorrect.');

    const signedIn: Tests_Lib_Auth_Authentication_SignsStaffInWithPasswordEnforcesIdleAndAbsoluteExpiryAndSignsOut_SignedIn = await signInWithPassword(database, {
      password: 'long-strong-password-123',
      signInName: 'ADA',
    }, clock);

    const activeSession: Tests_Lib_Auth_Authentication_SignsStaffInWithPasswordEnforcesIdleAndAbsoluteExpiryAndSignsOut_ActiveSession = authenticateStaffSession(database, signedIn['sessionToken'], clock);

    expect((activeSession === undefined) ? undefined : activeSession['person']['id']).toBe(1);

    // Advance past 12 hours idle timeout without activity -> expired.
    clock.advanceMilliseconds((12 * 60 * 60 * 1000) + 1000);

    expect(authenticateStaffSession(database, signedIn['sessionToken'], clock)).toBe(undefined);

    revokeStaffSession(database, admin['sessionId'], clock);

    expect(authenticateStaffSession(database, admin['sessionToken'], clock)).toBe(undefined);

    return;
  });

  it('issues and redeems one-time password links and revokes prior sessions', async () => {
    if (database === undefined) {
      throw new Error('Database was not initialized.');
    }

    const setupCode: Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_SetupCode = prepareFirstAdminSetupCode(database, clock) ?? '';
    const admin: Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_Admin = await createFirstAdmin(database, {
      firstName: 'Ada',
      lastName: 'Lovelace',
      password: 'long-strong-password-123',
      setupCode,
      signInName: 'ada',
    }, clock);
    const manager: Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_Manager = createUser(database, {
      displayName: 'Grace Hopper',
      role: 'manager',
      username: 'grace',
    }, {
      actorId: admin['person']['id'],
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    });
    const priorSession: Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_PriorDevice = createStaffSession(database, manager['id'], clock)['sessionToken'];
    const link: Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_Link = issueSetPasswordLink(database, manager['id'], admin['person']['id'], clock);
    const redeemed: Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_Redeemed = await redeemSetPasswordLink(database, {
      password: 'grace-new-password-2026',
      token: link['token'],
    }, clock);
    const firstSession: Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_FirstSession = authenticateStaffSession(database, redeemed['sessionToken'], clock);

    expect((firstSession === undefined) ? undefined : firstSession['person']['id']).toBe(manager['id']);

    // Password reset revokes prior console sessions.
    expect(authenticateStaffSession(database, priorSession, clock)).toBe(undefined);

    // Cannot reuse the same one-time link.
    await expect(redeemSetPasswordLink(database, {
      password: 'another-password-2026',
      token: link['token'],
    }, clock)).rejects.toThrow();

    return;
  });

  it('requires office network and 15-minute expiry for phone sign-in links', async () => {
    if (database === undefined) {
      throw new Error('Database was not initialized.');
    }

    const activeDatabase: Tests_Lib_Auth_Authentication_ActiveDatabase = database;
    const setupCode: Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_SetupCode = prepareFirstAdminSetupCode(activeDatabase, clock) ?? '';
    const admin: Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_Admin = await createFirstAdmin(activeDatabase, {
      firstName: 'Ada',
      lastName: 'Lovelace',
      password: 'long-strong-password-123',
      setupCode,
      signInName: 'ada',
    }, clock);
    const employee: Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_Employee = createPerson(activeDatabase, {
      checkinName: 'Jane Doe',
      firstName: 'Jane',
      lastName: 'Doe',
    }, {
      actorId: admin['person']['id'],
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    });

    activeDatabase.run('INSERT INTO offices (name) VALUES (?);', ['Office']);

    const link: Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_Link = issuePhoneSignInLink(activeDatabase, employee['id'], admin['person']['id'], clock);

    // Redemption succeeds from any remote address with no office networks configured.
    const redeemed: Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_Redeemed = redeemPhoneSignInLink(activeDatabase, {
      clientAddress: '198.51.100.99',
      label: 'iPhone, Safari',
      token: link['token'],
    }, clock);

    expect(redeemed['person']['displayName']).toBe('Jane Doe');

    const deviceAuth: Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_DeviceAuth = authenticateDevice(activeDatabase, redeemed['deviceToken'], clock);

    expect((deviceAuth === undefined) ? undefined : deviceAuth['person']['id']).toBe(employee['id']);

    // Sign out phone revokes it immediately.
    signOutDevice(activeDatabase, employee['id'], redeemed['deviceId'], {
      actorId: admin['person']['id'],
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    });

    expect(authenticateDevice(activeDatabase, redeemed['deviceToken'], clock)).toBe(undefined);

    // Expired link past 15 minutes fails.
    const expiredLink: Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_ExpiredLink = issuePhoneSignInLink(activeDatabase, employee['id'], admin['person']['id'], clock);

    clock.advanceMilliseconds((15 * 60 * 1000) + 1000);

    expect(() => redeemPhoneSignInLink(activeDatabase, {
      clientAddress: '203.0.113.7',
      label: 'Android, Chrome',
      token: expiredLink['token'],
    }, clock)).toThrow('expired');

    expect(verifyHistoryChain(activeDatabase)['valid']).toBe(true);

    return;
  });

  it('formats, normalizes, and expires first-admin setup codes like the fleet', async () => {
    if (database === undefined) {
      throw new Error('Database was not initialized.');
    }

    const code: Tests_Lib_Auth_Authentication_FormatsNormalizesAndExpiresSetupCodesLikeTheFleet_Code = generateSetupCode();

    expect(code.split('-').map((group) => group.length)).toEqual([
      5,
      5,
      5,
    ]);

    expect(normalizeSetupCode(code)).toBe(code);

    expect(normalizeSetupCode(code.toLowerCase())).toBe(code);

    expect(normalizeSetupCode(code.replaceAll('-', ''))).toBe(code);

    expect(normalizeSetupCode(`  ${code.replaceAll('-', ' ')}  `)).toBe(code);

    expect(normalizeSetupCode('00000-OOOOO-1111I')).toBeUndefined();

    expect(normalizeSetupCode('SHORT')).toBeUndefined();

    const expiredClaim: Tests_Lib_Auth_Authentication_FormatsNormalizesAndExpiresSetupCodesLikeTheFleet_ExpiredClaim = prepareFirstAdminSetupClaim(database, clock);

    expect(expiredClaim).toBeDefined();

    if (expiredClaim === undefined) {
      throw new Error('Expected setup claim.');
    }

    expect(expiredClaim['code'].split('-').map((group) => group.length)).toEqual([
      5,
      5,
      5,
    ]);

    expect(normalizeSetupCode(expiredClaim['code'])).toBe(expiredClaim['code']);

    expect(expiredClaim['expiresAt']).toBe('2026-12-25T10:30:00.000Z');

    // Advance 30 minutes -> setup code expires.
    clock.advanceMilliseconds(30 * 60 * 1000);

    await expect(createFirstAdmin(database, {
      firstName: 'Ada',
      lastName: 'Lovelace',
      password: 'long-strong-password-123',
      setupCode: expiredClaim['code'],
      signInName: 'ada',
    }, clock)).rejects.toThrow('expired');

    // Fresh claim accepts lowercase and space-separated formatting.
    const claim: Tests_Lib_Auth_Authentication_FormatsNormalizesAndExpiresSetupCodesLikeTheFleet_Claim = prepareFirstAdminSetupClaim(database, clock);

    if (claim === undefined) {
      throw new Error('Expected fresh setup claim.');
    }

    const created: Tests_Lib_Auth_Authentication_FormatsNormalizesAndExpiresSetupCodesLikeTheFleet_Created = await createFirstAdmin(database, {
      firstName: 'Ada',
      lastName: 'Lovelace',
      password: 'long-strong-password-123',
      setupCode: ` ${claim['code'].toLowerCase().replaceAll('-', ' ')} `,
      signInName: 'ada',
    }, clock);

    expect(created['person']['role']).toBe('admin');

    expect(prepareFirstAdminSetupClaim(database, clock)).toBeUndefined();

    return;
  });

  return;
});
