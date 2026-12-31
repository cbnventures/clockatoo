import { randomInt } from 'node:crypto';

import { systemClock } from './clock.js';
import { appendHistory } from './history.js';
import {
  generateToken,
  hashSecret,
  hashToken,
  verifySecret,
} from './password.js';
import { getPersonById } from './people.js';
import { getAllSettings } from './settings.js';
import { getUserById } from './users.js';

import type {
  Lib_Auth_AuthenticateDevice_Clock,
  Lib_Auth_AuthenticateDevice_Database,
  Lib_Auth_AuthenticateDevice_NextExpiry,
  Lib_Auth_AuthenticateDevice_Now,
  Lib_Auth_AuthenticateDevice_NowIso,
  Lib_Auth_AuthenticateDevice_Person,
  Lib_Auth_AuthenticateDevice_RawToken,
  Lib_Auth_AuthenticateDevice_Returns,
  Lib_Auth_AuthenticateDevice_Row,
  Lib_Auth_AuthenticateDevice_Settings,
  Lib_Auth_AuthenticateDevice_TokenHash,
  Lib_Auth_AuthenticateStaffSession_AbsoluteMs,
  Lib_Auth_AuthenticateStaffSession_Clock,
  Lib_Auth_AuthenticateStaffSession_Database,
  Lib_Auth_AuthenticateStaffSession_IdleCandidateMs,
  Lib_Auth_AuthenticateStaffSession_NextIdleIso,
  Lib_Auth_AuthenticateStaffSession_Now,
  Lib_Auth_AuthenticateStaffSession_NowIso,
  Lib_Auth_AuthenticateStaffSession_Person,
  Lib_Auth_AuthenticateStaffSession_RawToken,
  Lib_Auth_AuthenticateStaffSession_Returns,
  Lib_Auth_AuthenticateStaffSession_Row,
  Lib_Auth_AuthenticateStaffSession_Settings,
  Lib_Auth_AuthenticateStaffSession_TokenHash,
  Lib_Auth_CreateFirstAdmin_AdminCountRow,
  Lib_Auth_CreateFirstAdmin_Clock,
  Lib_Auth_CreateFirstAdmin_Database,
  Lib_Auth_CreateFirstAdmin_DisplayName,
  Lib_Auth_CreateFirstAdmin_FirstName,
  Lib_Auth_CreateFirstAdmin_Input,
  Lib_Auth_CreateFirstAdmin_LastName,
  Lib_Auth_CreateFirstAdmin_LinkRow,
  Lib_Auth_CreateFirstAdmin_NormalizedSetupCode,
  Lib_Auth_CreateFirstAdmin_Now,
  Lib_Auth_CreateFirstAdmin_NowIso,
  Lib_Auth_CreateFirstAdmin_PasswordHash,
  Lib_Auth_CreateFirstAdmin_Person,
  Lib_Auth_CreateFirstAdmin_PersonId,
  Lib_Auth_CreateFirstAdmin_PersonResult,
  Lib_Auth_CreateFirstAdmin_Returns,
  Lib_Auth_CreateFirstAdmin_Session,
  Lib_Auth_CreateFirstAdmin_SetupHash,
  Lib_Auth_CreateFirstAdmin_SignInName,
  Lib_Auth_CreateStaffSession_AbsoluteExpiresIso,
  Lib_Auth_CreateStaffSession_Clock,
  Lib_Auth_CreateStaffSession_Database,
  Lib_Auth_CreateStaffSession_IdleExpiresIso,
  Lib_Auth_CreateStaffSession_Now,
  Lib_Auth_CreateStaffSession_NowIso,
  Lib_Auth_CreateStaffSession_PersonId,
  Lib_Auth_CreateStaffSession_Result,
  Lib_Auth_CreateStaffSession_Returns,
  Lib_Auth_CreateStaffSession_SessionToken,
  Lib_Auth_CreateStaffSession_Settings,
  Lib_Auth_DummyPasswordHash,
  Lib_Auth_GenerateSetupCode_Characters,
  Lib_Auth_GenerateSetupCode_Returns,
  Lib_Auth_IssuePhoneSignInLink_Clock,
  Lib_Auth_IssuePhoneSignInLink_Database,
  Lib_Auth_IssuePhoneSignInLink_ExpiresAt,
  Lib_Auth_IssuePhoneSignInLink_IssuedBy,
  Lib_Auth_IssuePhoneSignInLink_Person,
  Lib_Auth_IssuePhoneSignInLink_PersonId,
  Lib_Auth_IssuePhoneSignInLink_Returns,
  Lib_Auth_IssuePhoneSignInLink_Token,
  Lib_Auth_IssueSetPasswordLink_Clock,
  Lib_Auth_IssueSetPasswordLink_Database,
  Lib_Auth_IssueSetPasswordLink_ExpiresAt,
  Lib_Auth_IssueSetPasswordLink_IssuedBy,
  Lib_Auth_IssueSetPasswordLink_Person,
  Lib_Auth_IssueSetPasswordLink_PersonId,
  Lib_Auth_IssueSetPasswordLink_Returns,
  Lib_Auth_IssueSetPasswordLink_Token,
  Lib_Auth_MinimumPasswordLength,
  Lib_Auth_NormalizeSetupCode_Characters,
  Lib_Auth_NormalizeSetupCode_Returns,
  Lib_Auth_NormalizeSetupCode_Value,
  Lib_Auth_PairOwnDevice_Clock,
  Lib_Auth_PairOwnDevice_Database,
  Lib_Auth_PairOwnDevice_DeviceId,
  Lib_Auth_PairOwnDevice_DeviceResult,
  Lib_Auth_PairOwnDevice_DeviceToken,
  Lib_Auth_PairOwnDevice_ExpiresAt,
  Lib_Auth_PairOwnDevice_Input,
  Lib_Auth_PairOwnDevice_Label,
  Lib_Auth_PairOwnDevice_Now,
  Lib_Auth_PairOwnDevice_NowIso,
  Lib_Auth_PairOwnDevice_Person,
  Lib_Auth_PairOwnDevice_Returns,
  Lib_Auth_PairOwnDevice_Settings,
  Lib_Auth_PrepareFirstAdminSetupClaim_AdminCountRow,
  Lib_Auth_PrepareFirstAdminSetupClaim_Clock,
  Lib_Auth_PrepareFirstAdminSetupClaim_Code,
  Lib_Auth_PrepareFirstAdminSetupClaim_Database,
  Lib_Auth_PrepareFirstAdminSetupClaim_ExpiresAt,
  Lib_Auth_PrepareFirstAdminSetupClaim_Now,
  Lib_Auth_PrepareFirstAdminSetupClaim_Returns,
  Lib_Auth_PrepareFirstAdminSetupCode_Claim,
  Lib_Auth_PrepareFirstAdminSetupCode_Clock,
  Lib_Auth_PrepareFirstAdminSetupCode_Database,
  Lib_Auth_PrepareFirstAdminSetupCode_Returns,
  Lib_Auth_RedeemPhoneSignInLink_Clock,
  Lib_Auth_RedeemPhoneSignInLink_Database,
  Lib_Auth_RedeemPhoneSignInLink_DeviceId,
  Lib_Auth_RedeemPhoneSignInLink_DeviceResult,
  Lib_Auth_RedeemPhoneSignInLink_DeviceToken,
  Lib_Auth_RedeemPhoneSignInLink_ExpiresAt,
  Lib_Auth_RedeemPhoneSignInLink_Input,
  Lib_Auth_RedeemPhoneSignInLink_Label,
  Lib_Auth_RedeemPhoneSignInLink_LinkRow,
  Lib_Auth_RedeemPhoneSignInLink_Now,
  Lib_Auth_RedeemPhoneSignInLink_NowIso,
  Lib_Auth_RedeemPhoneSignInLink_Person,
  Lib_Auth_RedeemPhoneSignInLink_PersonId,
  Lib_Auth_RedeemPhoneSignInLink_Returns,
  Lib_Auth_RedeemPhoneSignInLink_Settings,
  Lib_Auth_RedeemPhoneSignInLink_TokenHash,
  Lib_Auth_RedeemSetPasswordLink_Clock,
  Lib_Auth_RedeemSetPasswordLink_Database,
  Lib_Auth_RedeemSetPasswordLink_Input,
  Lib_Auth_RedeemSetPasswordLink_LinkRow,
  Lib_Auth_RedeemSetPasswordLink_NextSignInName,
  Lib_Auth_RedeemSetPasswordLink_Now,
  Lib_Auth_RedeemSetPasswordLink_NowIso,
  Lib_Auth_RedeemSetPasswordLink_PasswordHash,
  Lib_Auth_RedeemSetPasswordLink_Person,
  Lib_Auth_RedeemSetPasswordLink_PersonId,
  Lib_Auth_RedeemSetPasswordLink_Returns,
  Lib_Auth_RedeemSetPasswordLink_Session,
  Lib_Auth_RedeemSetPasswordLink_TokenHash,
  Lib_Auth_RedeemSetPasswordLink_UpdatedPerson,
  Lib_Auth_RevokeStaffSession_Clock,
  Lib_Auth_RevokeStaffSession_Database,
  Lib_Auth_RevokeStaffSession_Returns,
  Lib_Auth_RevokeStaffSession_SessionId,
  Lib_Auth_SetupCodeAlphabet,
  Lib_Auth_SetupCodeDurationMilliseconds,
  Lib_Auth_SignInWithPassword_Clock,
  Lib_Auth_SignInWithPassword_Database,
  Lib_Auth_SignInWithPassword_Input,
  Lib_Auth_SignInWithPassword_Person,
  Lib_Auth_SignInWithPassword_Returns,
  Lib_Auth_SignInWithPassword_Row,
  Lib_Auth_SignInWithPassword_Session,
  Lib_Auth_SignInWithPassword_SignInName,
  Lib_Auth_SignInWithPassword_StoredHash,
  Lib_Auth_SignInWithPassword_Valid,
  Lib_Auth_SignOutDevice_Clock,
  Lib_Auth_SignOutDevice_Context,
  Lib_Auth_SignOutDevice_Database,
  Lib_Auth_SignOutDevice_DeviceId,
  Lib_Auth_SignOutDevice_DeviceRow,
  Lib_Auth_SignOutDevice_NowIso,
  Lib_Auth_SignOutDevice_Person,
  Lib_Auth_SignOutDevice_PersonId,
  Lib_Auth_SignOutDevice_PersonLabel,
  Lib_Auth_SignOutDevice_Returns,
} from '../types/lib/auth.d.ts';

/**
 * Lib - Auth - Dummy Password Hash.
 *
 * Precomputed scrypt string verified when an unknown sign-in name is submitted
 * so timing stays comparable to a real password check.
 *
 * @since 1.0.0
 */
const dummyPasswordHash: Lib_Auth_DummyPasswordHash = `scrypt$16384$8$1$${'0'.repeat(32)}$${'0'.repeat(128)}`;

/**
 * Lib - Auth - Minimum Password Length.
 *
 * Fixed minimum character count for manager and administrator passwords per
 * the security guardrails in the specification.
 *
 * @since 1.0.0
 */
export const minimumPasswordLength: Lib_Auth_MinimumPasswordLength = 12;

/**
 * Lib - Auth - Setup Code Alphabet.
 *
 * Unambiguous 32-character alphabet shared across the Docker fleet so setup
 * codes copied from container logs avoid look-alike characters (0, O, 1, I).
 *
 * @since 1.0.0
 */
const setupCodeAlphabet: Lib_Auth_SetupCodeAlphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Lib - Auth - Setup Code Duration Milliseconds.
 *
 * Keeps each printed first-admin setup code valid for 30 minutes. Restarting
 * the container prints a fresh code until an active administrator exists.
 *
 * @since 1.0.0
 */
const setupCodeDurationMilliseconds: Lib_Auth_SetupCodeDurationMilliseconds = 30 * 60 * 1000;

/**
 * Lib - Auth - Generate Setup Code.
 *
 * Generates a one-time setup code of 15 unbiased random characters grouped as
 * XXXXX-XXXXX-XXXXX (75 bits of randomness) matching the Docker fleet format.
 *
 * @returns {Lib_Auth_GenerateSetupCode_Returns}
 *
 * @since 1.0.0
 */
export function generateSetupCode(): Lib_Auth_GenerateSetupCode_Returns {
  const characters: Lib_Auth_GenerateSetupCode_Characters = Array.from(
    { length: 15 },
    () => setupCodeAlphabet.charAt(randomInt(setupCodeAlphabet.length)),
  ).join('');

  return `${characters.slice(0, 5)}-${characters.slice(5, 10)}-${characters.slice(10)}`;
}

/**
 * Lib - Auth - Normalize Setup Code.
 *
 * Accepts a typed setup code in any letter case, with or without spaces and
 * dashes, returning the canonical XXXXX-XXXXX-XXXXX form or undefined.
 *
 * @param {Lib_Auth_NormalizeSetupCode_Value} value - Value.
 *
 * @returns {Lib_Auth_NormalizeSetupCode_Returns}
 *
 * @since 1.0.0
 */
export function normalizeSetupCode(value: Lib_Auth_NormalizeSetupCode_Value): Lib_Auth_NormalizeSetupCode_Returns {
  const characters: Lib_Auth_NormalizeSetupCode_Characters = Array.from(value.toUpperCase()).filter((character) => (
    character !== ' '
    && character !== '-'
    && character !== '\t'
    && character !== '\n'
    && character !== '\r'
  )).join('');

  if (
    characters.length !== 15
    || Array.from(characters).every((character) => setupCodeAlphabet.includes(character)) === false
  ) {
    return undefined;
  }

  return `${characters.slice(0, 5)}-${characters.slice(5, 10)}-${characters.slice(10)}`;
}

/**
 * Lib - Auth - Authenticate Device.
 *
 * Looks up an active personal phone cookie token, checks expiry and person
 * status, slides the device expiration window, and returns the owner summary.
 *
 * @param {Lib_Auth_AuthenticateDevice_Database} database - Database.
 * @param {Lib_Auth_AuthenticateDevice_RawToken} rawToken - Raw token.
 * @param {Lib_Auth_AuthenticateDevice_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Auth_AuthenticateDevice_Returns}
 *
 * @since 1.0.0
 */
export function authenticateDevice(database: Lib_Auth_AuthenticateDevice_Database, rawToken: Lib_Auth_AuthenticateDevice_RawToken, clock: Lib_Auth_AuthenticateDevice_Clock = systemClock): Lib_Auth_AuthenticateDevice_Returns {
  if (rawToken === undefined || rawToken === '') {
    return undefined;
  }

  const tokenHash: Lib_Auth_AuthenticateDevice_TokenHash = hashToken(rawToken);
  const now: Lib_Auth_AuthenticateDevice_Now = clock.now();
  const nowIso: Lib_Auth_AuthenticateDevice_NowIso = now.toISOString();
  const row: Lib_Auth_AuthenticateDevice_Row = database.get(
    'SELECT id, person_id, label, expires_at, revoked_at FROM devices WHERE kind = \'personal\' AND token_hash = ?;',
    [tokenHash],
  );

  if (
    row === undefined
    || row['revoked_at'] !== null
    || String(row['expires_at']) <= nowIso
  ) {
    return undefined;
  }

  const person: Lib_Auth_AuthenticateDevice_Person = getPersonById(database, Number(row['person_id']));

  if (person === undefined || person['status'] !== 'active') {
    return undefined;
  }

  const settings: Lib_Auth_AuthenticateDevice_Settings = getAllSettings(database);
  const nextExpiry: Lib_Auth_AuthenticateDevice_NextExpiry = new Date(now.getTime() + (settings['phone_session_days'] * 24 * 60 * 60 * 1000)).toISOString();

  database.run('UPDATE devices SET last_seen_at = ?, expires_at = ? WHERE id = ?;', [
    nowIso,
    nextExpiry,
    Number(row['id']),
  ]);

  return {
    deviceId: Number(row['id']),
    expiresAt: nextExpiry,
    label: String(row['label']),
    person,
  };
}

/**
 * Lib - Auth - Authenticate Staff Session.
 *
 * Validates a staff password session cookie against idle and 7-day absolute
 * timeouts, slides the idle timeout on activity, and returns the staff person.
 *
 * @param {Lib_Auth_AuthenticateStaffSession_Database} database - Database.
 * @param {Lib_Auth_AuthenticateStaffSession_RawToken} rawToken - Raw token.
 * @param {Lib_Auth_AuthenticateStaffSession_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Auth_AuthenticateStaffSession_Returns}
 *
 * @since 1.0.0
 */
export function authenticateStaffSession(database: Lib_Auth_AuthenticateStaffSession_Database, rawToken: Lib_Auth_AuthenticateStaffSession_RawToken, clock: Lib_Auth_AuthenticateStaffSession_Clock = systemClock): Lib_Auth_AuthenticateStaffSession_Returns {
  if (rawToken === undefined || rawToken === '') {
    return undefined;
  }

  const tokenHash: Lib_Auth_AuthenticateStaffSession_TokenHash = hashToken(rawToken);
  const now: Lib_Auth_AuthenticateStaffSession_Now = clock.now();
  const nowIso: Lib_Auth_AuthenticateStaffSession_NowIso = now.toISOString();
  const row: Lib_Auth_AuthenticateStaffSession_Row = database.get(
    'SELECT id, user_id, idle_expires_at, absolute_expires_at, revoked_at FROM user_sessions WHERE token_hash = ?;',
    [tokenHash],
  );

  if (
    row === undefined
    || row['revoked_at'] !== null
    || String(row['idle_expires_at']) <= nowIso
    || String(row['absolute_expires_at']) <= nowIso
  ) {
    return undefined;
  }

  const person: Lib_Auth_AuthenticateStaffSession_Person = getUserById(database, Number(row['user_id']));

  if (
    person === undefined
    || person['status'] !== 'active'
  ) {
    return undefined;
  }

  const settings: Lib_Auth_AuthenticateStaffSession_Settings = getAllSettings(database);
  const idleCandidateMs: Lib_Auth_AuthenticateStaffSession_IdleCandidateMs = now.getTime() + (settings['staff_idle_timeout_minutes'] * 60 * 1000);
  const absoluteMs: Lib_Auth_AuthenticateStaffSession_AbsoluteMs = Date.parse(String(row['absolute_expires_at']));
  const nextIdleIso: Lib_Auth_AuthenticateStaffSession_NextIdleIso = new Date(Math.min(idleCandidateMs, absoluteMs)).toISOString();

  database.run('UPDATE user_sessions SET last_seen_at = ?, idle_expires_at = ? WHERE id = ?;', [
    nowIso,
    nextIdleIso,
    Number(row['id']),
  ]);

  return {
    person,
    sessionId: Number(row['id']),
    user: person,
  };
}

/**
 * Lib - Auth - Create First Admin.
 *
 * Redeems the single-use startup setup code atomically to create the first
 * active administrator, record History, and start an authenticated session.
 *
 * @param {Lib_Auth_CreateFirstAdmin_Database} database - Database.
 * @param {Lib_Auth_CreateFirstAdmin_Input}    input    - Input.
 * @param {Lib_Auth_CreateFirstAdmin_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Auth_CreateFirstAdmin_Returns}
 *
 * @since 1.0.0
 */
export async function createFirstAdmin(database: Lib_Auth_CreateFirstAdmin_Database, input: Lib_Auth_CreateFirstAdmin_Input, clock: Lib_Auth_CreateFirstAdmin_Clock = systemClock): Lib_Auth_CreateFirstAdmin_Returns {
  const signInName: Lib_Auth_CreateFirstAdmin_SignInName = input['signInName'].trim();
  const firstName: Lib_Auth_CreateFirstAdmin_FirstName = (input['firstName'] !== undefined && input['firstName'].trim() !== '') ? input['firstName'].trim() : signInName;
  const lastName: Lib_Auth_CreateFirstAdmin_LastName = (input['lastName'] !== undefined) ? input['lastName'].trim() : '';
  const displayName: Lib_Auth_CreateFirstAdmin_DisplayName = (input['displayName'] !== undefined && input['displayName'].trim() !== '') ? input['displayName'].trim() : `${firstName} ${lastName}`.trim();

  if (signInName === '') {
    throw new Error('Username is required.');
  }

  if (input['password'].length < minimumPasswordLength) {
    throw new Error('Use at least 12 characters for the password.');
  }

  const normalizedSetupCode: Lib_Auth_CreateFirstAdmin_NormalizedSetupCode = normalizeSetupCode(input['setupCode']);

  if (normalizedSetupCode === undefined) {
    throw new Error('The setup code is invalid or has already been used.');
  }

  const passwordHash: Lib_Auth_CreateFirstAdmin_PasswordHash = await hashSecret(input['password']);
  const setupHash: Lib_Auth_CreateFirstAdmin_SetupHash = hashToken(normalizedSetupCode);
  const now: Lib_Auth_CreateFirstAdmin_Now = clock.now();
  const nowIso: Lib_Auth_CreateFirstAdmin_NowIso = now.toISOString();

  return database.transaction(() => {
    const adminCountRow: Lib_Auth_CreateFirstAdmin_AdminCountRow = database.get('SELECT COUNT(*) AS count FROM users WHERE role = \'admin\' AND status = \'active\';', []);

    if (adminCountRow !== undefined && Number(adminCountRow['count']) > 0) {
      throw new Error('An administrator account already exists.');
    }

    const linkRow: Lib_Auth_CreateFirstAdmin_LinkRow = database.get(
      'SELECT id, expires_at, used_at FROM access_links WHERE purpose = \'first_admin\' AND token_hash = ?;',
      [setupHash],
    );

    if (linkRow === undefined || linkRow['used_at'] !== null) {
      throw new Error('The setup code is invalid or has already been used.');
    }

    if (String(linkRow['expires_at']) <= nowIso) {
      throw new Error('The setup code has expired. Restart the container to print a new one.');
    }

    const personResult: Lib_Auth_CreateFirstAdmin_PersonResult = database.run(
      'INSERT INTO users (username, display_name, role, password_hash, status, created_at) VALUES (?, ?, \'admin\', ?, \'active\', ?);',
      [
        signInName,
        displayName,
        passwordHash,
        nowIso,
      ],
    );
    const personId: Lib_Auth_CreateFirstAdmin_PersonId = Number(personResult['lastInsertRowid']);

    database.run('UPDATE access_links SET used_at = ?, user_id = ? WHERE id = ?;', [
      nowIso,
      personId,
      Number(linkRow['id']),
    ]);

    appendHistory(database, {
      action: 'create',
      actorId: personId,
      actorLabel: `${displayName} (Admin)`,
      actorType: 'user',
      entityId: String(personId),
      entityType: 'user',
      occurredAt: nowIso,
      summary: `Created first administrator ${displayName}.`,
    });

    const person: Lib_Auth_CreateFirstAdmin_Person = getUserById(database, personId);

    if (person === undefined) {
      throw new Error('Could not read created administrator.');
    }

    const session: Lib_Auth_CreateFirstAdmin_Session = createStaffSession(database, personId, clock);

    return {
      person,
      sessionId: session['sessionId'],
      sessionToken: session['sessionToken'],
    };
  });
}

/**
 * Lib - Auth - Issue Phone Sign In Link.
 *
 * Creates a single-use 15-minute phone sign-in token for an active person and
 * stores only its SHA-256 hash in access_links.
 *
 * @param {Lib_Auth_IssuePhoneSignInLink_Database} database - Database.
 * @param {Lib_Auth_IssuePhoneSignInLink_PersonId} personId - Person id.
 * @param {Lib_Auth_IssuePhoneSignInLink_IssuedBy} issuedBy - Issued by.
 * @param {Lib_Auth_IssuePhoneSignInLink_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Auth_IssuePhoneSignInLink_Returns}
 *
 * @since 1.0.0
 */
export function issuePhoneSignInLink(database: Lib_Auth_IssuePhoneSignInLink_Database, personId: Lib_Auth_IssuePhoneSignInLink_PersonId, issuedBy: Lib_Auth_IssuePhoneSignInLink_IssuedBy, clock: Lib_Auth_IssuePhoneSignInLink_Clock = systemClock): Lib_Auth_IssuePhoneSignInLink_Returns {
  const person: Lib_Auth_IssuePhoneSignInLink_Person = getPersonById(database, personId);

  if (person === undefined || person['status'] !== 'active') {
    throw new Error('Only active people can sign in a phone.');
  }

  const token: Lib_Auth_IssuePhoneSignInLink_Token = generateToken(24);
  const expiresAt: Lib_Auth_IssuePhoneSignInLink_ExpiresAt = new Date(clock.now().getTime() + (15 * 60 * 1000)).toISOString();

  database.run(
    'INSERT INTO access_links (purpose, person_id, issued_by, token_hash, expires_at) VALUES (\'device_sign_in\', ?, ?, ?, ?);',
    [
      personId,
      issuedBy,
      hashToken(token),
      expiresAt,
    ],
  );

  return {
    expiresAt,
    token,
  };
}

/**
 * Lib - Auth - Issue Set Password Link.
 *
 * Creates a single-use 15-minute password link for an active manager or
 * administrator and stores only its SHA-256 digest in access_links.
 *
 * @param {Lib_Auth_IssueSetPasswordLink_Database} database - Database.
 * @param {Lib_Auth_IssueSetPasswordLink_PersonId} personId - Person id.
 * @param {Lib_Auth_IssueSetPasswordLink_IssuedBy} issuedBy - Issued by.
 * @param {Lib_Auth_IssueSetPasswordLink_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Auth_IssueSetPasswordLink_Returns}
 *
 * @since 1.0.0
 */
export function issueSetPasswordLink(database: Lib_Auth_IssueSetPasswordLink_Database, personId: Lib_Auth_IssueSetPasswordLink_PersonId, issuedBy: Lib_Auth_IssueSetPasswordLink_IssuedBy, clock: Lib_Auth_IssueSetPasswordLink_Clock = systemClock): Lib_Auth_IssueSetPasswordLink_Returns {
  const person: Lib_Auth_IssueSetPasswordLink_Person = getUserById(database, personId);

  if (person === undefined || person['status'] !== 'active') {
    throw new Error('Password links can only be created for active managers or administrators.');
  }

  const token: Lib_Auth_IssueSetPasswordLink_Token = generateToken(24);
  const expiresAt: Lib_Auth_IssueSetPasswordLink_ExpiresAt = new Date(clock.now().getTime() + (15 * 60 * 1000)).toISOString();

  database.run(
    'INSERT INTO access_links (purpose, user_id, issued_by, token_hash, expires_at) VALUES (\'set_password\', ?, ?, ?, ?);',
    [
      personId,
      issuedBy,
      hashToken(token),
      expiresAt,
    ],
  );

  return {
    expiresAt,
    token,
  };
}

/**
 * Lib - Auth - Pair Own Device.
 *
 * Registers the current browser as a personal clock-in device for an already
 * signed-in Manager or Admin while connected to a saved office network.
 *
 * @param {Lib_Auth_PairOwnDevice_Database} database - Database.
 * @param {Lib_Auth_PairOwnDevice_Input}    input    - Input.
 * @param {Lib_Auth_PairOwnDevice_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Auth_PairOwnDevice_Returns}
 *
 * @since 1.0.0
 */
export function pairOwnDevice(database: Lib_Auth_PairOwnDevice_Database, input: Lib_Auth_PairOwnDevice_Input, clock: Lib_Auth_PairOwnDevice_Clock = systemClock): Lib_Auth_PairOwnDevice_Returns {
  return database.transaction(() => {
    const person: Lib_Auth_PairOwnDevice_Person = getPersonById(database, input['personId']);

    if (person === undefined || person['status'] !== 'active') {
      throw new Error('This person is no longer active.');
    }

    const now: Lib_Auth_PairOwnDevice_Now = clock.now();
    const nowIso: Lib_Auth_PairOwnDevice_NowIso = now.toISOString();
    const settings: Lib_Auth_PairOwnDevice_Settings = getAllSettings(database);
    const expiresAt: Lib_Auth_PairOwnDevice_ExpiresAt = new Date(now.getTime() + (settings['phone_session_days'] * 24 * 60 * 60 * 1000)).toISOString();
    const deviceToken: Lib_Auth_PairOwnDevice_DeviceToken = generateToken(32);
    const label: Lib_Auth_PairOwnDevice_Label = (input['label'] !== undefined && input['label'].trim() !== '') ? input['label'].trim().slice(0, 80) : 'Browser device';
    const deviceResult: Lib_Auth_PairOwnDevice_DeviceResult = database.run(
      'INSERT INTO devices (kind, person_id, label, token_hash, signed_in_at, last_seen_at, expires_at) VALUES (\'personal\', ?, ?, ?, ?, ?, ?);',
      [
        person['id'],
        label,
        hashToken(deviceToken),
        nowIso,
        nowIso,
        expiresAt,
      ],
    );
    const deviceId: Lib_Auth_PairOwnDevice_DeviceId = Number(deviceResult['lastInsertRowid']);

    appendHistory(database, {
      action: 'device_sign_in',
      actorId: person['id'],
      actorLabel: `${person['displayName']} (employee)`,
      actorType: 'person',
      entityId: String(deviceId),
      entityType: 'device',
      occurredAt: nowIso,
      summary: `Signed in device "${label}" for ${person['displayName']}.`,
    });

    return {
      deviceId,
      deviceToken,
      label,
      person,
    };
  });
}

/**
 * Lib - Auth - Prepare First Admin Setup Claim.
 *
 * Generates a fresh 30-minute single-use first_admin setup code at startup
 * whenever no active administrator exists yet, retiring any older unredeemed
 * setup code and returning both the code and its ISO expiry timestamp.
 *
 * @param {Lib_Auth_PrepareFirstAdminSetupClaim_Database} database - Database.
 * @param {Lib_Auth_PrepareFirstAdminSetupClaim_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Auth_PrepareFirstAdminSetupClaim_Returns}
 *
 * @since 1.0.0
 */
export function prepareFirstAdminSetupClaim(database: Lib_Auth_PrepareFirstAdminSetupClaim_Database, clock: Lib_Auth_PrepareFirstAdminSetupClaim_Clock = systemClock): Lib_Auth_PrepareFirstAdminSetupClaim_Returns {
  const now: Lib_Auth_PrepareFirstAdminSetupClaim_Now = clock.now();
  const adminCountRow: Lib_Auth_PrepareFirstAdminSetupClaim_AdminCountRow = database.get('SELECT COUNT(*) AS count FROM users WHERE role = \'admin\' AND status = \'active\';', []);

  if (adminCountRow !== undefined && Number(adminCountRow['count']) > 0) {
    database.run('UPDATE access_links SET used_at = ? WHERE purpose = \'first_admin\' AND used_at IS NULL;', [now.toISOString()]);

    return undefined;
  }

  const code: Lib_Auth_PrepareFirstAdminSetupClaim_Code = generateSetupCode();
  const expiresAt: Lib_Auth_PrepareFirstAdminSetupClaim_ExpiresAt = new Date(now.getTime() + setupCodeDurationMilliseconds).toISOString();

  database.transaction(() => {
    database.run('UPDATE access_links SET used_at = ? WHERE purpose = \'first_admin\' AND used_at IS NULL;', [now.toISOString()]);

    database.run(
      'INSERT INTO access_links (purpose, token_hash, expires_at) VALUES (\'first_admin\', ?, ?);',
      [
        hashToken(code),
        expiresAt,
      ],
    );

    return;
  });

  return {
    code,
    expiresAt,
  };
}

/**
 * Lib - Auth - Prepare First Admin Setup Code.
 *
 * Convenience wrapper around prepareFirstAdminSetupClaim that returns only the
 * generated setup code string when no active administrator exists yet.
 *
 * @param {Lib_Auth_PrepareFirstAdminSetupCode_Database} database - Database.
 * @param {Lib_Auth_PrepareFirstAdminSetupCode_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Auth_PrepareFirstAdminSetupCode_Returns}
 *
 * @since 1.0.0
 */
export function prepareFirstAdminSetupCode(database: Lib_Auth_PrepareFirstAdminSetupCode_Database, clock: Lib_Auth_PrepareFirstAdminSetupCode_Clock = systemClock): Lib_Auth_PrepareFirstAdminSetupCode_Returns {
  const claim: Lib_Auth_PrepareFirstAdminSetupCode_Claim = prepareFirstAdminSetupClaim(database, clock);

  return (claim === undefined) ? undefined : claim['code'];
}

/**
 * Lib - Auth - Redeem Phone Sign In Link.
 *
 * Exchanges a one-time phone link from an active office network for a personal
 * device token stored hashed in devices, leaving the link unused if off-network.
 *
 * @param {Lib_Auth_RedeemPhoneSignInLink_Database} database - Database.
 * @param {Lib_Auth_RedeemPhoneSignInLink_Input}    input    - Input.
 * @param {Lib_Auth_RedeemPhoneSignInLink_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Auth_RedeemPhoneSignInLink_Returns}
 *
 * @since 1.0.0
 */
export function redeemPhoneSignInLink(database: Lib_Auth_RedeemPhoneSignInLink_Database, input: Lib_Auth_RedeemPhoneSignInLink_Input, clock: Lib_Auth_RedeemPhoneSignInLink_Clock = systemClock): Lib_Auth_RedeemPhoneSignInLink_Returns {
  const now: Lib_Auth_RedeemPhoneSignInLink_Now = clock.now();
  const nowIso: Lib_Auth_RedeemPhoneSignInLink_NowIso = now.toISOString();
  const tokenHash: Lib_Auth_RedeemPhoneSignInLink_TokenHash = hashToken(input['token'].trim());

  return database.transaction(() => {
    const linkRow: Lib_Auth_RedeemPhoneSignInLink_LinkRow = database.get(
      'SELECT id, person_id, expires_at, used_at FROM access_links WHERE purpose = \'device_sign_in\' AND token_hash = ?;',
      [tokenHash],
    );

    if (linkRow === undefined || linkRow['used_at'] !== null) {
      throw new Error('This sign-in link is invalid or has already been used.');
    }

    if (String(linkRow['expires_at']) <= nowIso) {
      throw new Error('This sign-in link has expired. Ask your manager for a new QR code.');
    }

    const personId: Lib_Auth_RedeemPhoneSignInLink_PersonId = Number(linkRow['person_id']);
    const person: Lib_Auth_RedeemPhoneSignInLink_Person = getPersonById(database, personId);

    if (person === undefined || person['status'] !== 'active') {
      throw new Error('This account is no longer active.');
    }

    const settings: Lib_Auth_RedeemPhoneSignInLink_Settings = getAllSettings(database);
    const expiresAt: Lib_Auth_RedeemPhoneSignInLink_ExpiresAt = new Date(now.getTime() + (settings['phone_session_days'] * 24 * 60 * 60 * 1000)).toISOString();
    const deviceToken: Lib_Auth_RedeemPhoneSignInLink_DeviceToken = generateToken(32);
    const label: Lib_Auth_RedeemPhoneSignInLink_Label = (input['label'] !== undefined && input['label'].trim() !== '') ? input['label'].trim().slice(0, 80) : 'Phone browser';

    database.run('UPDATE access_links SET used_at = ? WHERE id = ?;', [
      nowIso,
      Number(linkRow['id']),
    ]);

    const deviceResult: Lib_Auth_RedeemPhoneSignInLink_DeviceResult = database.run(
      'INSERT INTO devices (kind, person_id, label, token_hash, signed_in_at, last_seen_at, expires_at) VALUES (\'personal\', ?, ?, ?, ?, ?, ?);',
      [
        personId,
        label,
        hashToken(deviceToken),
        nowIso,
        nowIso,
        expiresAt,
      ],
    );
    const deviceId: Lib_Auth_RedeemPhoneSignInLink_DeviceId = Number(deviceResult['lastInsertRowid']);

    appendHistory(database, {
      action: 'device_sign_in',
      actorId: personId,
      actorLabel: `${person['displayName']} (employee)`,
      actorType: 'person',
      entityId: String(deviceId),
      entityType: 'device',
      occurredAt: nowIso,
      summary: `Signed in phone "${label}" for ${person['displayName']}.`,
    });

    return {
      deviceId,
      deviceToken,
      label,
      person,
    };
  });
}

/**
 * Lib - Auth - Redeem Set Password Link.
 *
 * Exchanges a one-time password link for a new scrypt password, revokes prior
 * sessions for that person, logs History, and returns a fresh staff session.
 *
 * @param {Lib_Auth_RedeemSetPasswordLink_Database} database - Database.
 * @param {Lib_Auth_RedeemSetPasswordLink_Input}    input    - Input.
 * @param {Lib_Auth_RedeemSetPasswordLink_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Auth_RedeemSetPasswordLink_Returns}
 *
 * @since 1.0.0
 */
export async function redeemSetPasswordLink(database: Lib_Auth_RedeemSetPasswordLink_Database, input: Lib_Auth_RedeemSetPasswordLink_Input, clock: Lib_Auth_RedeemSetPasswordLink_Clock = systemClock): Lib_Auth_RedeemSetPasswordLink_Returns {
  if (input['password'].length < minimumPasswordLength) {
    throw new Error('Use at least 12 characters for the password.');
  }

  const passwordHash: Lib_Auth_RedeemSetPasswordLink_PasswordHash = await hashSecret(input['password']);
  const now: Lib_Auth_RedeemSetPasswordLink_Now = clock.now();
  const nowIso: Lib_Auth_RedeemSetPasswordLink_NowIso = now.toISOString();
  const tokenHash: Lib_Auth_RedeemSetPasswordLink_TokenHash = hashToken(input['token'].trim());

  return database.transaction(() => {
    const linkRow: Lib_Auth_RedeemSetPasswordLink_LinkRow = database.get(
      'SELECT id, user_id, expires_at, used_at FROM access_links WHERE purpose = \'set_password\' AND token_hash = ?;',
      [tokenHash],
    );

    if (linkRow === undefined || linkRow['used_at'] !== null) {
      throw new Error('This password link is invalid or has already been used.');
    }

    if (String(linkRow['expires_at']) <= nowIso) {
      throw new Error('This password link has expired.');
    }

    const personId: Lib_Auth_RedeemSetPasswordLink_PersonId = Number(linkRow['user_id']);
    const person: Lib_Auth_RedeemSetPasswordLink_Person = getUserById(database, personId);

    if (person === undefined || person['status'] !== 'active') {
      throw new Error('This account is no longer active.');
    }

    const nextSignInName: Lib_Auth_RedeemSetPasswordLink_NextSignInName = (input['signInName'] !== undefined && input['signInName'].trim() !== '') ? input['signInName'].trim() : person['username'];

    if (nextSignInName === null || nextSignInName === '') {
      throw new Error('A sign-in name is required.');
    }

    const existingUsername: Lib_Auth_RedeemSetPasswordLink_LinkRow = database.get(
      'SELECT id FROM users WHERE username COLLATE NOCASE = ? AND id != ?;',
      [
        nextSignInName,
        personId,
      ],
    );

    if (existingUsername !== undefined) {
      throw new Error('That username is already taken.');
    }

    database.run('UPDATE users SET password_hash = ?, username = ? WHERE id = ?;', [
      passwordHash,
      nextSignInName,
      personId,
    ]);

    database.run('UPDATE access_links SET used_at = ? WHERE id = ?;', [
      nowIso,
      Number(linkRow['id']),
    ]);

    database.run('UPDATE user_sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL;', [
      nowIso,
      personId,
    ]);

    appendHistory(database, {
      action: 'edit',
      actorId: personId,
      actorLabel: `${person['displayName']} (${person['role']})`,
      actorType: 'user',
      entityId: String(personId),
      entityType: 'user',
      fieldName: 'password_hash',
      occurredAt: nowIso,
      summary: `Set a new password for ${person['displayName']}.`,
    });

    const updatedPerson: Lib_Auth_RedeemSetPasswordLink_UpdatedPerson = getUserById(database, personId);

    if (updatedPerson === undefined) {
      throw new Error('Could not read updated account.');
    }

    const session: Lib_Auth_RedeemSetPasswordLink_Session = createStaffSession(database, personId, clock);

    return {
      person: updatedPerson,
      sessionId: session['sessionId'],
      sessionToken: session['sessionToken'],
    };
  });
}

/**
 * Lib - Auth - Revoke Staff Session.
 *
 * Marks one active manager or administrator session revoked so its cookie
 * cannot be used again.
 *
 * @param {Lib_Auth_RevokeStaffSession_Database}  database  - Database.
 * @param {Lib_Auth_RevokeStaffSession_SessionId} sessionId - Session id.
 * @param {Lib_Auth_RevokeStaffSession_Clock}     [clock]   - Clock.
 *
 * @returns {Lib_Auth_RevokeStaffSession_Returns}
 *
 * @since 1.0.0
 */
export function revokeStaffSession(database: Lib_Auth_RevokeStaffSession_Database, sessionId: Lib_Auth_RevokeStaffSession_SessionId, clock: Lib_Auth_RevokeStaffSession_Clock = systemClock): Lib_Auth_RevokeStaffSession_Returns {
  database.run('UPDATE user_sessions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL;', [
    clock.now().toISOString(),
    sessionId,
  ]);

  return;
}

/**
 * Lib - Auth - Sign In With Password.
 *
 * Authenticates an active manager or administrator by case-insensitive sign-in
 * name and scrypt password, running a dummy hash check when the name misses.
 *
 * @param {Lib_Auth_SignInWithPassword_Database} database - Database.
 * @param {Lib_Auth_SignInWithPassword_Input}    input    - Input.
 * @param {Lib_Auth_SignInWithPassword_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Auth_SignInWithPassword_Returns}
 *
 * @since 1.0.0
 */
export async function signInWithPassword(database: Lib_Auth_SignInWithPassword_Database, input: Lib_Auth_SignInWithPassword_Input, clock: Lib_Auth_SignInWithPassword_Clock = systemClock): Lib_Auth_SignInWithPassword_Returns {
  const signInName: Lib_Auth_SignInWithPassword_SignInName = input['signInName'].trim();
  const row: Lib_Auth_SignInWithPassword_Row = database.get(
    'SELECT id, password_hash FROM users WHERE username COLLATE NOCASE = ? AND status = \'active\';',
    [signInName],
  );
  const storedHash: Lib_Auth_SignInWithPassword_StoredHash = (row !== undefined && typeof row['password_hash'] === 'string') ? row['password_hash'] : dummyPasswordHash;
  const valid: Lib_Auth_SignInWithPassword_Valid = await verifySecret(input['password'], storedHash);

  if (
    row === undefined
    || typeof row['password_hash'] !== 'string'
    || valid === false
  ) {
    throw new Error('Sign-in name or password is incorrect.');
  }

  const person: Lib_Auth_SignInWithPassword_Person = getUserById(database, Number(row['id']));

  if (person === undefined) {
    throw new Error('Sign-in name or password is incorrect.');
  }

  database.run('UPDATE users SET last_sign_in_at = ? WHERE id = ?;', [
    clock.now().toISOString(),
    person['id'],
  ]);

  const session: Lib_Auth_SignInWithPassword_Session = createStaffSession(database, person['id'], clock);

  return {
    person,
    sessionId: session['sessionId'],
    sessionToken: session['sessionToken'],
  };
}

/**
 * Lib - Auth - Sign Out Device.
 *
 * Revokes a person's signed-in phone device immediately and appends a
 * device_sign_out event to the append-only History table.
 *
 * @param {Lib_Auth_SignOutDevice_Database} database - Database.
 * @param {Lib_Auth_SignOutDevice_PersonId} personId - Person id.
 * @param {Lib_Auth_SignOutDevice_DeviceId} deviceId - Device id.
 * @param {Lib_Auth_SignOutDevice_Context}  context  - Context.
 *
 * @returns {Lib_Auth_SignOutDevice_Returns}
 *
 * @since 1.0.0
 */
export function signOutDevice(database: Lib_Auth_SignOutDevice_Database, personId: Lib_Auth_SignOutDevice_PersonId, deviceId: Lib_Auth_SignOutDevice_DeviceId, context: Lib_Auth_SignOutDevice_Context): Lib_Auth_SignOutDevice_Returns {
  const clock: Lib_Auth_SignOutDevice_Clock = context['clock'] ?? systemClock;
  const nowIso: Lib_Auth_SignOutDevice_NowIso = clock.now().toISOString();

  database.transaction(() => {
    const deviceRow: Lib_Auth_SignOutDevice_DeviceRow = database.get(
      'SELECT id, label, revoked_at FROM devices WHERE id = ? AND person_id = ? AND kind = \'personal\';',
      [
        deviceId,
        personId,
      ],
    );

    if (deviceRow === undefined || deviceRow['revoked_at'] !== null) {
      throw new Error('Device not found or already signed out.');
    }

    database.run('UPDATE devices SET revoked_at = ? WHERE id = ?;', [
      nowIso,
      deviceId,
    ]);

    const person: Lib_Auth_SignOutDevice_Person = getPersonById(database, personId);
    const personLabel: Lib_Auth_SignOutDevice_PersonLabel = (person === undefined) ? `person ${String(personId)}` : person['displayName'];

    appendHistory(database, {
      action: 'device_sign_out',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      entityId: String(deviceId),
      entityType: 'device',
      occurredAt: nowIso,
      summary: `Signed out phone "${String(deviceRow['label'])}" for ${personLabel}.`,
    });

    return;
  });

  return;
}

/**
 * Lib - Auth - Create Staff Session.
 *
 * Inserts one hashed session row with the configured idle timeout and fixed
 * 7-day absolute limit and returns the raw cookie token once.
 *
 * @param {Lib_Auth_CreateStaffSession_Database} database - Database.
 * @param {Lib_Auth_CreateStaffSession_PersonId} personId - Person id.
 * @param {Lib_Auth_CreateStaffSession_Clock}    clock    - Clock.
 *
 * @returns {Lib_Auth_CreateStaffSession_Returns}
 *
 * @since 1.0.0
 */
export function createStaffSession(database: Lib_Auth_CreateStaffSession_Database, personId: Lib_Auth_CreateStaffSession_PersonId, clock: Lib_Auth_CreateStaffSession_Clock = systemClock): Lib_Auth_CreateStaffSession_Returns {
  const settings: Lib_Auth_CreateStaffSession_Settings = getAllSettings(database);
  const now: Lib_Auth_CreateStaffSession_Now = clock.now();
  const nowIso: Lib_Auth_CreateStaffSession_NowIso = now.toISOString();
  const idleExpiresIso: Lib_Auth_CreateStaffSession_IdleExpiresIso = new Date(now.getTime() + (settings['staff_idle_timeout_minutes'] * 60 * 1000)).toISOString();
  const absoluteExpiresIso: Lib_Auth_CreateStaffSession_AbsoluteExpiresIso = new Date(now.getTime() + (7 * 24 * 60 * 60 * 1000)).toISOString();
  const sessionToken: Lib_Auth_CreateStaffSession_SessionToken = generateToken(32);
  const result: Lib_Auth_CreateStaffSession_Result = database.run(
    'INSERT INTO user_sessions (user_id, token_hash, signed_in_at, last_seen_at, idle_expires_at, absolute_expires_at) VALUES (?, ?, ?, ?, ?, ?);',
    [
      personId,
      hashToken(sessionToken),
      nowIso,
      nowIso,
      idleExpiresIso,
      absoluteExpiresIso,
    ],
  );

  return {
    sessionId: Number(result['lastInsertRowid']),
    sessionToken,
  };
}
