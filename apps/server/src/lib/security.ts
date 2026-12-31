import { randomInt } from 'node:crypto';

import { minimumPasswordLength } from './auth.js';
import { systemClock } from './clock.js';
import { appendHistory } from './history.js';
import {
  generateToken,
  hashSecret,
  hashToken,
  verifySecret,
} from './password.js';
import { verifyTotpCode } from './totp.js';
import { getUserById } from './users.js';

import type {
  Lib_Security_ChangeOwnPassword_Clock,
  Lib_Security_ChangeOwnPassword_Database,
  Lib_Security_ChangeOwnPassword_Input,
  Lib_Security_ChangeOwnPassword_NewHash,
  Lib_Security_ChangeOwnPassword_NowIso,
  Lib_Security_ChangeOwnPassword_Person,
  Lib_Security_ChangeOwnPassword_Returns,
  Lib_Security_ChangeOwnPassword_Row,
  Lib_Security_ChangeOwnPassword_Valid,
  Lib_Security_ChangeOwnUsername_ActorName,
  Lib_Security_ChangeOwnUsername_Clock,
  Lib_Security_ChangeOwnUsername_Conflict,
  Lib_Security_ChangeOwnUsername_Database,
  Lib_Security_ChangeOwnUsername_Input,
  Lib_Security_ChangeOwnUsername_NowIso,
  Lib_Security_ChangeOwnUsername_Person,
  Lib_Security_ChangeOwnUsername_Returns,
  Lib_Security_ChangeOwnUsername_Row,
  Lib_Security_ChangeOwnUsername_SyncDisplayName,
  Lib_Security_ChangeOwnUsername_Trimmed,
  Lib_Security_ChangeOwnUsername_Valid,
  Lib_Security_ConfirmPersonPassword_Database,
  Lib_Security_ConfirmPersonPassword_Password,
  Lib_Security_ConfirmPersonPassword_PersonId,
  Lib_Security_ConfirmPersonPassword_Returns,
  Lib_Security_ConfirmPersonPassword_Row,
  Lib_Security_CreatePasskey_Clock,
  Lib_Security_CreatePasskey_Database,
  Lib_Security_CreatePasskey_Existing,
  Lib_Security_CreatePasskey_Input,
  Lib_Security_CreatePasskey_NowIso,
  Lib_Security_CreatePasskey_Person,
  Lib_Security_CreatePasskey_Returns,
  Lib_Security_CreateSecondFactorChallenge_ChallengeId,
  Lib_Security_CreateSecondFactorChallenge_Clock,
  Lib_Security_CreateSecondFactorChallenge_Database,
  Lib_Security_CreateSecondFactorChallenge_ExpiresAt,
  Lib_Security_CreateSecondFactorChallenge_PersonId,
  Lib_Security_CreateSecondFactorChallenge_Returns,
  Lib_Security_CreateWebauthnCeremony_CeremonyId,
  Lib_Security_CreateWebauthnCeremony_Clock,
  Lib_Security_CreateWebauthnCeremony_Database,
  Lib_Security_CreateWebauthnCeremony_ExpiresAt,
  Lib_Security_CreateWebauthnCeremony_Input,
  Lib_Security_CreateWebauthnCeremony_Returns,
  Lib_Security_DisableTotp_Clock,
  Lib_Security_DisableTotp_Database,
  Lib_Security_DisableTotp_Existing,
  Lib_Security_DisableTotp_NowIso,
  Lib_Security_DisableTotp_Person,
  Lib_Security_DisableTotp_PersonId,
  Lib_Security_DisableTotp_Returns,
  Lib_Security_EnableTotp_Clock,
  Lib_Security_EnableTotp_Codes,
  Lib_Security_EnableTotp_Database,
  Lib_Security_EnableTotp_MatchedStep,
  Lib_Security_EnableTotp_NowIso,
  Lib_Security_EnableTotp_Person,
  Lib_Security_EnableTotp_PersonId,
  Lib_Security_EnableTotp_Returns,
  Lib_Security_EnableTotp_Secret,
  Lib_Security_GenerateRecoveryCodes_Alphabet,
  Lib_Security_GenerateRecoveryCodes_Codes,
  Lib_Security_GenerateRecoveryCodes_Part,
  Lib_Security_GenerateRecoveryCodes_Returns,
  Lib_Security_GetAccountSecurity_Database,
  Lib_Security_GetAccountSecurity_Passkeys,
  Lib_Security_GetAccountSecurity_Person,
  Lib_Security_GetAccountSecurity_PersonId,
  Lib_Security_GetAccountSecurity_RecoveryRow,
  Lib_Security_GetAccountSecurity_Returns,
  Lib_Security_GetAccountSecurity_TotpRow,
  Lib_Security_GetPasskeyById_Database,
  Lib_Security_GetPasskeyById_PasskeyId,
  Lib_Security_GetPasskeyById_Returns,
  Lib_Security_GetPasskeyById_Row,
  Lib_Security_GetTotpEnrollment_Clock,
  Lib_Security_GetTotpEnrollment_Database,
  Lib_Security_GetTotpEnrollment_NowIso,
  Lib_Security_GetTotpEnrollment_PersonId,
  Lib_Security_GetTotpEnrollment_Returns,
  Lib_Security_GetTotpEnrollment_Row,
  Lib_Security_HasTotp_Database,
  Lib_Security_HasTotp_PersonId,
  Lib_Security_HasTotp_Returns,
  Lib_Security_HasTotp_Row,
  Lib_Security_ListPasskeys_Database,
  Lib_Security_ListPasskeys_PersonId,
  Lib_Security_ListPasskeys_Returns,
  Lib_Security_ListPasskeys_Rows,
  Lib_Security_MapPasskeyRow_Parsed,
  Lib_Security_MapPasskeyRow_Returns,
  Lib_Security_MapPasskeyRow_Row,
  Lib_Security_MapPasskeyRow_Transports,
  Lib_Security_NormalizeRecoveryCode_Code,
  Lib_Security_NormalizeRecoveryCode_Returns,
  Lib_Security_RecordPasskeyUse_BackedUp,
  Lib_Security_RecordPasskeyUse_Clock,
  Lib_Security_RecordPasskeyUse_Counter,
  Lib_Security_RecordPasskeyUse_Database,
  Lib_Security_RecordPasskeyUse_DeviceType,
  Lib_Security_RecordPasskeyUse_NowIso,
  Lib_Security_RecordPasskeyUse_PasskeyId,
  Lib_Security_RecordPasskeyUse_Returns,
  Lib_Security_RemovePasskey_Clock,
  Lib_Security_RemovePasskey_Database,
  Lib_Security_RemovePasskey_Existing,
  Lib_Security_RemovePasskey_NowIso,
  Lib_Security_RemovePasskey_PasskeyId,
  Lib_Security_RemovePasskey_Person,
  Lib_Security_RemovePasskey_PersonId,
  Lib_Security_RemovePasskey_Returns,
  Lib_Security_ReplaceRecoveryCodes_Clock,
  Lib_Security_ReplaceRecoveryCodes_Codes,
  Lib_Security_ReplaceRecoveryCodes_Database,
  Lib_Security_ReplaceRecoveryCodes_NowIso,
  Lib_Security_ReplaceRecoveryCodes_Person,
  Lib_Security_ReplaceRecoveryCodes_PersonId,
  Lib_Security_ReplaceRecoveryCodes_Returns,
  Lib_Security_StartTotpEnrollment_Clock,
  Lib_Security_StartTotpEnrollment_Database,
  Lib_Security_StartTotpEnrollment_ExpiresAt,
  Lib_Security_StartTotpEnrollment_PersonId,
  Lib_Security_StartTotpEnrollment_Returns,
  Lib_Security_StartTotpEnrollment_Secret,
  Lib_Security_StoreRecoveryCodes_Codes,
  Lib_Security_StoreRecoveryCodes_Database,
  Lib_Security_StoreRecoveryCodes_PersonId,
  Lib_Security_StoreRecoveryCodes_Returns,
  Lib_Security_TakeWebauthnCeremony_CeremonyId,
  Lib_Security_TakeWebauthnCeremony_Clock,
  Lib_Security_TakeWebauthnCeremony_Database,
  Lib_Security_TakeWebauthnCeremony_Kind,
  Lib_Security_TakeWebauthnCeremony_NowIso,
  Lib_Security_TakeWebauthnCeremony_Returns,
  Lib_Security_TakeWebauthnCeremony_Row,
  Lib_Security_VerifySecondFactorChallenge_ChallengeId,
  Lib_Security_VerifySecondFactorChallenge_Clock,
  Lib_Security_VerifySecondFactorChallenge_Code,
  Lib_Security_VerifySecondFactorChallenge_Database,
  Lib_Security_VerifySecondFactorChallenge_LastUsedStep,
  Lib_Security_VerifySecondFactorChallenge_MatchedStep,
  Lib_Security_VerifySecondFactorChallenge_Normalized,
  Lib_Security_VerifySecondFactorChallenge_NowIso,
  Lib_Security_VerifySecondFactorChallenge_PersonId,
  Lib_Security_VerifySecondFactorChallenge_RecoveryRow,
  Lib_Security_VerifySecondFactorChallenge_Returns,
  Lib_Security_VerifySecondFactorChallenge_Row,
  Lib_Security_VerifySecondFactorChallenge_TotpRow,
  Lib_Security_VerifySecondFactorChallenge_Trimmed,
} from '../types/lib/security.d.ts';

/**
 * Lib - Security - Change Own Password.
 *
 * Verifies the caller's current password, replaces it with a new scrypt hash,
 * revokes all other staff sessions, and records the change in append-only history.
 *
 * @param {Lib_Security_ChangeOwnPassword_Database} database - Database.
 * @param {Lib_Security_ChangeOwnPassword_Input}    input    - Input.
 * @param {Lib_Security_ChangeOwnPassword_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Security_ChangeOwnPassword_Returns}
 *
 * @since 1.0.0
 */
export async function changeOwnPassword(database: Lib_Security_ChangeOwnPassword_Database, input: Lib_Security_ChangeOwnPassword_Input, clock: Lib_Security_ChangeOwnPassword_Clock = systemClock): Lib_Security_ChangeOwnPassword_Returns {
  if (input['newPassword'].length < minimumPasswordLength) {
    throw new Error('Use at least 12 characters.');
  }

  const row: Lib_Security_ChangeOwnPassword_Row = database.get(
    'SELECT password_hash FROM users WHERE id = ? AND status = \'active\';',
    [input['personId']],
  );

  if (row === undefined || typeof row['password_hash'] !== 'string') {
    throw new Error('This account is not available.');
  }

  const valid: Lib_Security_ChangeOwnPassword_Valid = await verifySecret(input['currentPassword'], row['password_hash']);

  if (valid === false) {
    throw new Error('That password is incorrect.');
  }

  const newHash: Lib_Security_ChangeOwnPassword_NewHash = await hashSecret(input['newPassword']);
  const nowIso: Lib_Security_ChangeOwnPassword_NowIso = clock.now().toISOString();

  database.transaction(() => {
    const person: Lib_Security_ChangeOwnPassword_Person = getUserById(database, input['personId']);

    if (person === undefined || person['status'] !== 'active') {
      throw new Error('This account is not available.');
    }

    database.run('UPDATE users SET password_hash = ? WHERE id = ?;', [
      newHash,
      input['personId'],
    ]);

    database.run(
      'UPDATE user_sessions SET revoked_at = ? WHERE user_id = ? AND id != ? AND revoked_at IS NULL;',
      [
        nowIso,
        input['personId'],
        input['currentSessionId'],
      ],
    );

    appendHistory(database, {
      action: 'password_change',
      actorId: person['id'],
      actorLabel: `${person['displayName']} (${person['role']})`,
      actorType: 'user',
      entityId: String(person['id']),
      entityType: 'user',
      occurredAt: nowIso,
      summary: `Changed password for ${person['displayName']} and signed out other sessions.`,
    });

    return;
  });

  return;
}

/**
 * Lib - Security - Change Own Username.
 *
 * Verifies the caller's current password, checks case-insensitive uniqueness,
 * updates sign_in_name (and default display name when it matched the old
 * username with no last name), and logs the change in append-only history.
 *
 * @param {Lib_Security_ChangeOwnUsername_Database} database - Database.
 * @param {Lib_Security_ChangeOwnUsername_Input}    input    - Input.
 * @param {Lib_Security_ChangeOwnUsername_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Security_ChangeOwnUsername_Returns}
 *
 * @since 1.0.0
 */
export async function changeOwnUsername(database: Lib_Security_ChangeOwnUsername_Database, input: Lib_Security_ChangeOwnUsername_Input, clock: Lib_Security_ChangeOwnUsername_Clock = systemClock): Lib_Security_ChangeOwnUsername_Returns {
  const trimmed: Lib_Security_ChangeOwnUsername_Trimmed = input['newUsername'].trim();

  if (trimmed === '' || trimmed.length > 80) {
    throw new Error('Enter a username.');
  }

  const row: Lib_Security_ChangeOwnUsername_Row = database.get(
    'SELECT password_hash FROM users WHERE id = ? AND status = \'active\';',
    [input['personId']],
  );

  if (row === undefined || typeof row['password_hash'] !== 'string') {
    throw new Error('This account is not available.');
  }

  const valid: Lib_Security_ChangeOwnUsername_Valid = await verifySecret(input['password'], row['password_hash']);

  if (valid === false) {
    throw new Error('That password is incorrect.');
  }

  const nowIso: Lib_Security_ChangeOwnUsername_NowIso = clock.now().toISOString();

  return database.transaction(() => {
    const person: Lib_Security_ChangeOwnUsername_Person = getUserById(database, input['personId']);

    if (person === undefined || person['status'] !== 'active') {
      throw new Error('This account is not available.');
    }

    const conflict: Lib_Security_ChangeOwnUsername_Conflict = database.get(
      'SELECT id FROM users WHERE username COLLATE NOCASE = ? AND id != ?;',
      [
        trimmed,
        input['personId'],
      ],
    );

    if (conflict !== undefined) {
      throw new Error('That username is already in use.');
    }

    const syncDisplayName: Lib_Security_ChangeOwnUsername_SyncDisplayName = person['displayName'] === person['username'];

    if (syncDisplayName === true) {
      database.run('UPDATE users SET username = ?, display_name = ? WHERE id = ?;', [
        trimmed,
        trimmed,
        input['personId'],
      ]);
    } else {
      database.run('UPDATE users SET username = ? WHERE id = ?;', [
        trimmed,
        input['personId'],
      ]);
    }

    const actorName: Lib_Security_ChangeOwnUsername_ActorName = (syncDisplayName === true) ? trimmed : person['displayName'];

    appendHistory(database, {
      action: 'username_change',
      actorId: person['id'],
      actorLabel: `${actorName} (${person['role']})`,
      actorType: 'user',
      entityId: String(person['id']),
      entityType: 'user',
      fieldName: 'username',
      newValue: trimmed,
      occurredAt: nowIso,
      oldValue: String(person['signInName'] ?? ''),
      summary: `Changed username from ${String(person['signInName'] ?? '')} to ${trimmed}.`,
    });

    return trimmed;
  });
}

/**
 * Lib - Security - Confirm Person Password.
 *
 * Rechecks the signed-in staff member's current password before allowing
 * authenticator, recovery code, or passkey mutations.
 *
 * @param {Lib_Security_ConfirmPersonPassword_Database} database - Database.
 * @param {Lib_Security_ConfirmPersonPassword_PersonId} personId - Person id.
 * @param {Lib_Security_ConfirmPersonPassword_Password} password - Password.
 *
 * @returns {Lib_Security_ConfirmPersonPassword_Returns}
 *
 * @since 1.0.0
 */
export async function confirmPersonPassword(database: Lib_Security_ConfirmPersonPassword_Database, personId: Lib_Security_ConfirmPersonPassword_PersonId, password: Lib_Security_ConfirmPersonPassword_Password): Lib_Security_ConfirmPersonPassword_Returns {
  const row: Lib_Security_ConfirmPersonPassword_Row = database.get(
    'SELECT password_hash FROM users WHERE id = ? AND status = \'active\';',
    [personId],
  );

  if (row === undefined || typeof row['password_hash'] !== 'string') {
    return false;
  }

  return verifySecret(password, row['password_hash']);
}

/**
 * Lib - Security - Create Passkey.
 *
 * Persists a verified WebAuthn passkey for a staff member and logs the
 * addition in append-only history.
 *
 * @param {Lib_Security_CreatePasskey_Database} database - Database.
 * @param {Lib_Security_CreatePasskey_Input}    input    - Input.
 * @param {Lib_Security_CreatePasskey_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Security_CreatePasskey_Returns}
 *
 * @since 1.0.0
 */
export function createPasskey(database: Lib_Security_CreatePasskey_Database, input: Lib_Security_CreatePasskey_Input, clock: Lib_Security_CreatePasskey_Clock = systemClock): Lib_Security_CreatePasskey_Returns {
  const nowIso: Lib_Security_CreatePasskey_NowIso = clock.now().toISOString();

  return database.transaction(() => {
    const person: Lib_Security_CreatePasskey_Person = getUserById(database, input['personId']);

    if (person === undefined || person['status'] !== 'active') {
      return 'not-found';
    }

    const existing: Lib_Security_CreatePasskey_Existing = database.get('SELECT id FROM passkeys WHERE id = ?;', [input['id']]);

    if (existing !== undefined) {
      return 'conflict';
    }

    database.run(
      'INSERT INTO passkeys (id, user_id, name, hostname, public_key_b64, counter, transports_json, backed_up, device_type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);',
      [
        input['id'],
        input['personId'],
        input['name'].trim().slice(0, 80) || 'Passkey',
        input['hostname'],
        Buffer.from(input['publicKey']).toString('base64'),
        input['counter'],
        JSON.stringify(input['transports']),
        (input['backedUp'] === true) ? 1 : 0,
        input['deviceType'],
        nowIso,
      ],
    );

    appendHistory(database, {
      action: 'passkey_add',
      actorId: person['id'],
      actorLabel: `${person['displayName']} (${person['role']})`,
      actorType: 'user',
      entityId: input['id'],
      entityType: 'passkey',
      occurredAt: nowIso,
      summary: `Added passkey "${input['name'].trim().slice(0, 80) || 'Passkey'}" for ${person['displayName']}.`,
    });

    return 'created';
  });
}

/**
 * Lib - Security - Create Second Factor Challenge.
 *
 * Issues a 5-minute single-use challenge after password verification when a
 * staff member has TOTP enabled.
 *
 * @param {Lib_Security_CreateSecondFactorChallenge_Database} database - Database.
 * @param {Lib_Security_CreateSecondFactorChallenge_PersonId} personId - Person id.
 * @param {Lib_Security_CreateSecondFactorChallenge_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Security_CreateSecondFactorChallenge_Returns}
 *
 * @since 1.0.0
 */
export function createSecondFactorChallenge(database: Lib_Security_CreateSecondFactorChallenge_Database, personId: Lib_Security_CreateSecondFactorChallenge_PersonId, clock: Lib_Security_CreateSecondFactorChallenge_Clock = systemClock): Lib_Security_CreateSecondFactorChallenge_Returns {
  const challengeId: Lib_Security_CreateSecondFactorChallenge_ChallengeId = generateToken(24);
  const expiresAt: Lib_Security_CreateSecondFactorChallenge_ExpiresAt = new Date(clock.now().getTime() + (5 * 60 * 1000)).toISOString();

  database.run('DELETE FROM second_factor_challenges WHERE expires_at <= ?;', [clock.now().toISOString()]);

  database.run(
    'INSERT INTO second_factor_challenges (id, user_id, expires_at, failed_attempts) VALUES (?, ?, ?, 0);',
    [
      challengeId,
      personId,
      expiresAt,
    ],
  );

  return challengeId;
}

/**
 * Lib - Security - Create Webauthn Ceremony.
 *
 * Stores a short-lived WebAuthn challenge for either passkey registration or
 * passkey sign-in and purges expired ceremonies.
 *
 * @param {Lib_Security_CreateWebauthnCeremony_Database} database - Database.
 * @param {Lib_Security_CreateWebauthnCeremony_Input}    input    - Input.
 * @param {Lib_Security_CreateWebauthnCeremony_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Security_CreateWebauthnCeremony_Returns}
 *
 * @since 1.0.0
 */
export function createWebauthnCeremony(database: Lib_Security_CreateWebauthnCeremony_Database, input: Lib_Security_CreateWebauthnCeremony_Input, clock: Lib_Security_CreateWebauthnCeremony_Clock = systemClock): Lib_Security_CreateWebauthnCeremony_Returns {
  const ceremonyId: Lib_Security_CreateWebauthnCeremony_CeremonyId = generateToken(24);
  const expiresAt: Lib_Security_CreateWebauthnCeremony_ExpiresAt = new Date(clock.now().getTime() + (5 * 60 * 1000)).toISOString();

  database.run('DELETE FROM webauthn_ceremonies WHERE expires_at <= ?;', [clock.now().toISOString()]);

  database.run(
    'INSERT INTO webauthn_ceremonies (id, kind, user_id, name, challenge, rp_id, origin, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
    [
      ceremonyId,
      input['kind'],
      input['personId'] ?? null,
      input['name'] ?? null,
      input['challenge'],
      input['rpId'],
      input['origin'],
      expiresAt,
    ],
  );

  return ceremonyId;
}

/**
 * Lib - Security - Disable Totp.
 *
 * Removes a staff member's TOTP secret, pending enrollment, and recovery codes,
 * logging the change in append-only history.
 *
 * @param {Lib_Security_DisableTotp_Database} database - Database.
 * @param {Lib_Security_DisableTotp_PersonId} personId - Person id.
 * @param {Lib_Security_DisableTotp_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Security_DisableTotp_Returns}
 *
 * @since 1.0.0
 */
export function disableTotp(database: Lib_Security_DisableTotp_Database, personId: Lib_Security_DisableTotp_PersonId, clock: Lib_Security_DisableTotp_Clock = systemClock): Lib_Security_DisableTotp_Returns {
  const nowIso: Lib_Security_DisableTotp_NowIso = clock.now().toISOString();

  return database.transaction(() => {
    const existing: Lib_Security_DisableTotp_Existing = database.get('SELECT user_id FROM totp_credentials WHERE user_id = ?;', [personId]);

    if (existing === undefined) {
      return 'not-found';
    }

    const person: Lib_Security_DisableTotp_Person = getUserById(database, personId);

    database.run('DELETE FROM totp_credentials WHERE user_id = ?;', [personId]);

    database.run('DELETE FROM totp_enrollments WHERE user_id = ?;', [personId]);

    database.run('DELETE FROM recovery_codes WHERE user_id = ?;', [personId]);

    database.run('DELETE FROM second_factor_challenges WHERE user_id = ?;', [personId]);

    if (person !== undefined) {
      appendHistory(database, {
        action: 'totp_disable',
        actorId: person['id'],
        actorLabel: `${person['displayName']} (${person['role']})`,
        actorType: 'user',
        entityId: String(person['id']),
        entityType: 'user',
        occurredAt: nowIso,
        summary: `Turned off authenticator app for ${person['displayName']}.`,
      });
    }

    return 'disabled';
  });
}

/**
 * Lib - Security - Enable Totp.
 *
 * Activates the verified TOTP secret, generates ten single-use recovery codes,
 * clears the temporary enrollment, and logs append-only history.
 *
 * @param {Lib_Security_EnableTotp_Database}    database    - Database.
 * @param {Lib_Security_EnableTotp_PersonId}    personId    - Person id.
 * @param {Lib_Security_EnableTotp_Secret}      secret      - Secret.
 * @param {Lib_Security_EnableTotp_MatchedStep} matchedStep - Matched step.
 * @param {Lib_Security_EnableTotp_Clock}       [clock]     - Clock.
 *
 * @returns {Lib_Security_EnableTotp_Returns}
 *
 * @since 1.0.0
 */
export function enableTotp(database: Lib_Security_EnableTotp_Database, personId: Lib_Security_EnableTotp_PersonId, secret: Lib_Security_EnableTotp_Secret, matchedStep: Lib_Security_EnableTotp_MatchedStep, clock: Lib_Security_EnableTotp_Clock = systemClock): Lib_Security_EnableTotp_Returns {
  const nowIso: Lib_Security_EnableTotp_NowIso = clock.now().toISOString();

  return database.transaction(() => {
    const person: Lib_Security_EnableTotp_Person = getUserById(database, personId);

    if (person === undefined || person['status'] !== 'active') {
      return undefined;
    }

    database.run(
      'INSERT INTO totp_credentials (user_id, secret, enabled_at, last_used_step) VALUES (?, ?, ?, ?) ON CONFLICT (user_id) DO UPDATE SET secret = excluded.secret, enabled_at = excluded.enabled_at, last_used_step = excluded.last_used_step;',
      [
        personId,
        secret,
        nowIso,
        matchedStep,
      ],
    );

    database.run('DELETE FROM totp_enrollments WHERE user_id = ?;', [personId]);

    const codes: Lib_Security_EnableTotp_Codes = generateRecoveryCodes();

    storeRecoveryCodes(database, personId, codes);

    appendHistory(database, {
      action: 'totp_enable',
      actorId: person['id'],
      actorLabel: `${person['displayName']} (${person['role']})`,
      actorType: 'user',
      entityId: String(person['id']),
      entityType: 'user',
      occurredAt: nowIso,
      summary: `Turned on authenticator app for ${person['displayName']}.`,
    });

    return codes;
  });
}

/**
 * Lib - Security - Get Account Security.
 *
 * Summarizes the signed-in staff member's authenticator state, remaining
 * recovery codes, and registered passkeys for the /account page.
 *
 * @param {Lib_Security_GetAccountSecurity_Database} database - Database.
 * @param {Lib_Security_GetAccountSecurity_PersonId} personId - Person id.
 *
 * @returns {Lib_Security_GetAccountSecurity_Returns}
 *
 * @since 1.0.0
 */
export function getAccountSecurity(database: Lib_Security_GetAccountSecurity_Database, personId: Lib_Security_GetAccountSecurity_PersonId): Lib_Security_GetAccountSecurity_Returns {
  const person: Lib_Security_GetAccountSecurity_Person = getUserById(database, personId);

  if (person === undefined) {
    throw new Error('This account is not available.');
  }

  const totpRow: Lib_Security_GetAccountSecurity_TotpRow = database.get('SELECT user_id FROM totp_credentials WHERE user_id = ?;', [personId]);
  const recoveryRow: Lib_Security_GetAccountSecurity_RecoveryRow = database.get(
    'SELECT COUNT(*) AS count FROM recovery_codes WHERE user_id = ? AND used_at IS NULL;',
    [personId],
  );
  const passkeys: Lib_Security_GetAccountSecurity_Passkeys = listPasskeys(database, personId).map((passkey) => ({
    createdAt: passkey['createdAt'],
    hostname: passkey['hostname'],
    id: passkey['id'],
    lastUsedAt: passkey['lastUsedAt'],
    name: passkey['name'],
  }));

  return {
    displayName: person['displayName'],
    passkeys,
    recoveryCodesRemaining: (recoveryRow === undefined) ? 0 : Number(recoveryRow['count']),
    role: person['role'],
    totpEnabled: totpRow !== undefined,
    username: person['signInName'] ?? person['displayName'],
  };
}

/**
 * Lib - Security - Get Passkey By ID.
 *
 * Looks up one stored WebAuthn passkey by its credential ID for sign-in
 * verification.
 *
 * @param {Lib_Security_GetPasskeyById_Database}  database  - Database.
 * @param {Lib_Security_GetPasskeyById_PasskeyId} passkeyId - Passkey id.
 *
 * @returns {Lib_Security_GetPasskeyById_Returns}
 *
 * @since 1.0.0
 */
export function getPasskeyById(database: Lib_Security_GetPasskeyById_Database, passkeyId: Lib_Security_GetPasskeyById_PasskeyId): Lib_Security_GetPasskeyById_Returns {
  const row: Lib_Security_GetPasskeyById_Row = database.get(
    'SELECT id, user_id, name, hostname, public_key_b64, counter, transports_json, backed_up, device_type, created_at, last_used_at FROM passkeys WHERE id = ?;',
    [passkeyId],
  );

  return (row === undefined) ? undefined : mapPasskeyRow(row);
}

/**
 * Lib - Security - Get Totp Enrollment.
 *
 * Returns an unexpired pending TOTP setup secret for a staff member.
 * Expired enrollments return undefined so stale QR codes cannot activate 2FA.
 *
 * @param {Lib_Security_GetTotpEnrollment_Database} database - Database.
 * @param {Lib_Security_GetTotpEnrollment_PersonId} personId - Person id.
 * @param {Lib_Security_GetTotpEnrollment_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Security_GetTotpEnrollment_Returns}
 *
 * @since 1.0.0
 */
export function getTotpEnrollment(database: Lib_Security_GetTotpEnrollment_Database, personId: Lib_Security_GetTotpEnrollment_PersonId, clock: Lib_Security_GetTotpEnrollment_Clock = systemClock): Lib_Security_GetTotpEnrollment_Returns {
  const nowIso: Lib_Security_GetTotpEnrollment_NowIso = clock.now().toISOString();
  const row: Lib_Security_GetTotpEnrollment_Row = database.get(
    'SELECT secret, expires_at FROM totp_enrollments WHERE user_id = ?;',
    [personId],
  );

  if (row === undefined || String(row['expires_at']) <= nowIso) {
    return undefined;
  }

  return String(row['secret']);
}

/**
 * Lib - Security - Has Totp.
 *
 * Reports whether the given person currently has authenticator 2FA enabled.
 * Sign-in uses this check to decide whether to require a second-factor code.
 *
 * @param {Lib_Security_HasTotp_Database} database - Database.
 * @param {Lib_Security_HasTotp_PersonId} personId - Person id.
 *
 * @returns {Lib_Security_HasTotp_Returns}
 *
 * @since 1.0.0
 */
export function hasTotp(database: Lib_Security_HasTotp_Database, personId: Lib_Security_HasTotp_PersonId): Lib_Security_HasTotp_Returns {
  const row: Lib_Security_HasTotp_Row = database.get('SELECT user_id FROM totp_credentials WHERE user_id = ?;', [personId]);

  return row !== undefined;
}

/**
 * Lib - Security - List Passkeys.
 *
 * Lists every stored passkey for a staff member, newest first.
 * Registration options exclude these credential IDs to prevent duplicates.
 *
 * @param {Lib_Security_ListPasskeys_Database} database - Database.
 * @param {Lib_Security_ListPasskeys_PersonId} personId - Person id.
 *
 * @returns {Lib_Security_ListPasskeys_Returns}
 *
 * @since 1.0.0
 */
export function listPasskeys(database: Lib_Security_ListPasskeys_Database, personId: Lib_Security_ListPasskeys_PersonId): Lib_Security_ListPasskeys_Returns {
  const rows: Lib_Security_ListPasskeys_Rows = database.all(
    'SELECT id, user_id, name, hostname, public_key_b64, counter, transports_json, backed_up, device_type, created_at, last_used_at FROM passkeys WHERE user_id = ? ORDER BY created_at DESC;',
    [personId],
  );

  return rows.map((row) => mapPasskeyRow(row));
}

/**
 * Lib - Security - Record Passkey Use.
 *
 * Updates the passkey replay counter, backup flag, and last-used timestamp
 * after a verified WebAuthn sign-in.
 *
 * @param {Lib_Security_RecordPasskeyUse_Database}   database   - Database.
 * @param {Lib_Security_RecordPasskeyUse_PasskeyId}  passkeyId  - Passkey id.
 * @param {Lib_Security_RecordPasskeyUse_Counter}    counter    - Counter.
 * @param {Lib_Security_RecordPasskeyUse_BackedUp}   backedUp   - Backed up.
 * @param {Lib_Security_RecordPasskeyUse_DeviceType} deviceType - Device type.
 * @param {Lib_Security_RecordPasskeyUse_Clock}      [clock]    - Clock.
 *
 * @returns {Lib_Security_RecordPasskeyUse_Returns}
 *
 * @since 1.0.0
 */
export function recordPasskeyUse(database: Lib_Security_RecordPasskeyUse_Database, passkeyId: Lib_Security_RecordPasskeyUse_PasskeyId, counter: Lib_Security_RecordPasskeyUse_Counter, backedUp: Lib_Security_RecordPasskeyUse_BackedUp, deviceType: Lib_Security_RecordPasskeyUse_DeviceType, clock: Lib_Security_RecordPasskeyUse_Clock = systemClock): Lib_Security_RecordPasskeyUse_Returns {
  const nowIso: Lib_Security_RecordPasskeyUse_NowIso = clock.now().toISOString();

  database.run(
    'UPDATE passkeys SET counter = ?, backed_up = ?, device_type = ?, last_used_at = ? WHERE id = ?;',
    [
      counter,
      (backedUp === true) ? 1 : 0,
      deviceType,
      nowIso,
      passkeyId,
    ],
  );

  return;
}

/**
 * Lib - Security - Remove Passkey.
 *
 * Deletes one passkey owned by the signed-in staff member and logs the removal
 * in append-only history.
 *
 * @param {Lib_Security_RemovePasskey_Database}  database  - Database.
 * @param {Lib_Security_RemovePasskey_PersonId}  personId  - Person id.
 * @param {Lib_Security_RemovePasskey_PasskeyId} passkeyId - Passkey id.
 * @param {Lib_Security_RemovePasskey_Clock}     [clock]   - Clock.
 *
 * @returns {Lib_Security_RemovePasskey_Returns}
 *
 * @since 1.0.0
 */
export function removePasskey(database: Lib_Security_RemovePasskey_Database, personId: Lib_Security_RemovePasskey_PersonId, passkeyId: Lib_Security_RemovePasskey_PasskeyId, clock: Lib_Security_RemovePasskey_Clock = systemClock): Lib_Security_RemovePasskey_Returns {
  const nowIso: Lib_Security_RemovePasskey_NowIso = clock.now().toISOString();

  return database.transaction(() => {
    const existing: Lib_Security_RemovePasskey_Existing = database.get(
      'SELECT name FROM passkeys WHERE id = ? AND user_id = ?;',
      [
        passkeyId,
        personId,
      ],
    );

    if (existing === undefined) {
      return 'not-found';
    }

    const person: Lib_Security_RemovePasskey_Person = getUserById(database, personId);

    database.run('DELETE FROM passkeys WHERE id = ? AND user_id = ?;', [
      passkeyId,
      personId,
    ]);

    if (person !== undefined) {
      appendHistory(database, {
        action: 'passkey_remove',
        actorId: person['id'],
        actorLabel: `${person['displayName']} (${person['role']})`,
        actorType: 'user',
        entityId: passkeyId,
        entityType: 'passkey',
        occurredAt: nowIso,
        summary: `Removed passkey "${String(existing['name'])}" for ${person['displayName']}.`,
      });
    }

    return 'removed';
  });
}

/**
 * Lib - Security - Replace Recovery Codes.
 *
 * Invalidates all existing recovery codes for an account with TOTP enabled,
 * issues ten new codes, and records the replacement in history.
 *
 * @param {Lib_Security_ReplaceRecoveryCodes_Database} database - Database.
 * @param {Lib_Security_ReplaceRecoveryCodes_PersonId} personId - Person id.
 * @param {Lib_Security_ReplaceRecoveryCodes_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Security_ReplaceRecoveryCodes_Returns}
 *
 * @since 1.0.0
 */
export function replaceRecoveryCodes(database: Lib_Security_ReplaceRecoveryCodes_Database, personId: Lib_Security_ReplaceRecoveryCodes_PersonId, clock: Lib_Security_ReplaceRecoveryCodes_Clock = systemClock): Lib_Security_ReplaceRecoveryCodes_Returns {
  const nowIso: Lib_Security_ReplaceRecoveryCodes_NowIso = clock.now().toISOString();

  return database.transaction(() => {
    if (hasTotp(database, personId) === false) {
      return undefined;
    }

    const person: Lib_Security_ReplaceRecoveryCodes_Person = getUserById(database, personId);

    if (person === undefined || person['status'] !== 'active') {
      return undefined;
    }

    const codes: Lib_Security_ReplaceRecoveryCodes_Codes = generateRecoveryCodes();

    storeRecoveryCodes(database, personId, codes);

    appendHistory(database, {
      action: 'recovery_codes_replace',
      actorId: person['id'],
      actorLabel: `${person['displayName']} (${person['role']})`,
      actorType: 'user',
      entityId: String(person['id']),
      entityType: 'user',
      occurredAt: nowIso,
      summary: `Generated new recovery codes for ${person['displayName']}.`,
    });

    return codes;
  });
}

/**
 * Lib - Security - Start Totp Enrollment.
 *
 * Stores a 10-minute pending TOTP secret without enabling 2FA until the user
 * confirms the first 6-digit code from their authenticator app.
 *
 * @param {Lib_Security_StartTotpEnrollment_Database} database - Database.
 * @param {Lib_Security_StartTotpEnrollment_PersonId} personId - Person id.
 * @param {Lib_Security_StartTotpEnrollment_Secret}   secret   - Secret.
 * @param {Lib_Security_StartTotpEnrollment_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Security_StartTotpEnrollment_Returns}
 *
 * @since 1.0.0
 */
export function startTotpEnrollment(database: Lib_Security_StartTotpEnrollment_Database, personId: Lib_Security_StartTotpEnrollment_PersonId, secret: Lib_Security_StartTotpEnrollment_Secret, clock: Lib_Security_StartTotpEnrollment_Clock = systemClock): Lib_Security_StartTotpEnrollment_Returns {
  const expiresAt: Lib_Security_StartTotpEnrollment_ExpiresAt = new Date(clock.now().getTime() + (10 * 60 * 1000)).toISOString();

  database.run(
    'INSERT INTO totp_enrollments (user_id, secret, expires_at) VALUES (?, ?, ?) ON CONFLICT (user_id) DO UPDATE SET secret = excluded.secret, expires_at = excluded.expires_at;',
    [
      personId,
      secret,
      expiresAt,
    ],
  );

  return expiresAt;
}

/**
 * Lib - Security - Take Webauthn Ceremony.
 *
 * Atomically reads and deletes a pending WebAuthn ceremony so each challenge
 * can only be consumed once.
 *
 * @param {Lib_Security_TakeWebauthnCeremony_Database}   database   - Database.
 * @param {Lib_Security_TakeWebauthnCeremony_CeremonyId} ceremonyId - Ceremony id.
 * @param {Lib_Security_TakeWebauthnCeremony_Kind}       kind       - Kind.
 * @param {Lib_Security_TakeWebauthnCeremony_Clock}      [clock]    - Clock.
 *
 * @returns {Lib_Security_TakeWebauthnCeremony_Returns}
 *
 * @since 1.0.0
 */
export function takeWebauthnCeremony(database: Lib_Security_TakeWebauthnCeremony_Database, ceremonyId: Lib_Security_TakeWebauthnCeremony_CeremonyId, kind: Lib_Security_TakeWebauthnCeremony_Kind, clock: Lib_Security_TakeWebauthnCeremony_Clock = systemClock): Lib_Security_TakeWebauthnCeremony_Returns {
  const nowIso: Lib_Security_TakeWebauthnCeremony_NowIso = clock.now().toISOString();

  return database.transaction(() => {
    const row: Lib_Security_TakeWebauthnCeremony_Row = database.get(
      'SELECT id, kind, user_id, name, challenge, rp_id, origin, expires_at FROM webauthn_ceremonies WHERE id = ? AND kind = ?;',
      [
        ceremonyId,
        kind,
      ],
    );

    if (row === undefined) {
      return undefined;
    }

    database.run('DELETE FROM webauthn_ceremonies WHERE id = ?;', [ceremonyId]);

    if (String(row['expires_at']) <= nowIso) {
      return undefined;
    }

    return {
      challenge: String(row['challenge']),
      id: String(row['id']),
      kind,
      name: (typeof row['name'] === 'string') ? row['name'] : undefined,
      origin: String(row['origin']),
      personId: (typeof row['user_id'] === 'number') ? row['user_id'] : undefined,
      rpId: String(row['rp_id']),
    };
  });
}

/**
 * Lib - Security - Verify Second Factor Challenge.
 *
 * Validates a 6-digit TOTP code (rejecting already-used steps) or a single-use
 * recovery code against an open sign-in challenge, consuming the challenge on
 * success or after five failed attempts.
 *
 * @param {Lib_Security_VerifySecondFactorChallenge_Database}    database    - Database.
 * @param {Lib_Security_VerifySecondFactorChallenge_ChallengeId} challengeId - Challenge id.
 * @param {Lib_Security_VerifySecondFactorChallenge_Code}        code        - Code.
 * @param {Lib_Security_VerifySecondFactorChallenge_Clock}       [clock]     - Clock.
 *
 * @returns {Lib_Security_VerifySecondFactorChallenge_Returns}
 *
 * @since 1.0.0
 */
export function verifySecondFactorChallenge(database: Lib_Security_VerifySecondFactorChallenge_Database, challengeId: Lib_Security_VerifySecondFactorChallenge_ChallengeId, code: Lib_Security_VerifySecondFactorChallenge_Code, clock: Lib_Security_VerifySecondFactorChallenge_Clock = systemClock): Lib_Security_VerifySecondFactorChallenge_Returns {
  const nowIso: Lib_Security_VerifySecondFactorChallenge_NowIso = clock.now().toISOString();

  return database.transaction(() => {
    const row: Lib_Security_VerifySecondFactorChallenge_Row = database.get(
      'SELECT id, user_id, expires_at, failed_attempts FROM second_factor_challenges WHERE id = ?;',
      [challengeId],
    );

    if (row === undefined) {
      return undefined;
    }

    if (String(row['expires_at']) <= nowIso || Number(row['failed_attempts']) >= 5) {
      database.run('DELETE FROM second_factor_challenges WHERE id = ?;', [challengeId]);

      return undefined;
    }

    const personId: Lib_Security_VerifySecondFactorChallenge_PersonId = Number(row['user_id']);
    const totpRow: Lib_Security_VerifySecondFactorChallenge_TotpRow = database.get(
      'SELECT secret, last_used_step FROM totp_credentials WHERE user_id = ?;',
      [personId],
    );

    if (totpRow === undefined) {
      database.run('DELETE FROM second_factor_challenges WHERE id = ?;', [challengeId]);

      return undefined;
    }

    const trimmed: Lib_Security_VerifySecondFactorChallenge_Trimmed = code.trim();

    if (trimmed.length === 6 && Array.from(trimmed).every((character) => character >= '0' && character <= '9') === true) {
      const matchedStep: Lib_Security_VerifySecondFactorChallenge_MatchedStep = verifyTotpCode(
        String(totpRow['secret']),
        trimmed,
        clock.now().getTime(),
      );
      const lastUsedStep: Lib_Security_VerifySecondFactorChallenge_LastUsedStep = (typeof totpRow['last_used_step'] === 'number') ? totpRow['last_used_step'] : null;

      if (
        matchedStep !== undefined
        && (
          lastUsedStep === null
          || matchedStep > lastUsedStep
        )
      ) {
        database.run('UPDATE totp_credentials SET last_used_step = ? WHERE user_id = ?;', [
          matchedStep,
          personId,
        ]);

        database.run('DELETE FROM second_factor_challenges WHERE id = ?;', [challengeId]);

        return personId;
      }
    } else {
      const normalized: Lib_Security_VerifySecondFactorChallenge_Normalized = normalizeRecoveryCode(trimmed);

      if (normalized.length >= 8) {
        const recoveryRow: Lib_Security_VerifySecondFactorChallenge_RecoveryRow = database.get(
          'SELECT id FROM recovery_codes WHERE user_id = ? AND code_hash = ? AND used_at IS NULL;',
          [
            personId,
            hashToken(normalized),
          ],
        );

        if (recoveryRow !== undefined) {
          database.run('UPDATE recovery_codes SET used_at = ? WHERE id = ?;', [
            nowIso,
            Number(recoveryRow['id']),
          ]);

          database.run('DELETE FROM second_factor_challenges WHERE id = ?;', [challengeId]);

          return personId;
        }
      }
    }

    database.run('UPDATE second_factor_challenges SET failed_attempts = failed_attempts + 1 WHERE id = ?;', [challengeId]);

    return undefined;
  });
}

/**
 * Lib - Security - Generate Recovery Codes.
 *
 * Produces ten unambiguous 10-character recovery codes formatted as XXXXX-XXXXX.
 * Confusable characters like 0, O, 1, and I are excluded from the alphabet.
 *
 * @returns {Lib_Security_GenerateRecoveryCodes_Returns}
 *
 * @since 1.0.0
 */
function generateRecoveryCodes(): Lib_Security_GenerateRecoveryCodes_Returns {
  const alphabet: Lib_Security_GenerateRecoveryCodes_Alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const codes: Lib_Security_GenerateRecoveryCodes_Codes = [];

  for (let index = 0; index < 10; index += 1) {
    const part: Lib_Security_GenerateRecoveryCodes_Part = Array.from(
      { length: 10 },
      () => alphabet.charAt(randomInt(alphabet.length)),
    ).join('');

    codes.push(`${part.slice(0, 5)}-${part.slice(5, 10)}`);
  }

  return codes;
}

/**
 * Lib - Security - Map Passkey Row.
 *
 * Converts a SQLite passkeys row into the typed passkey record used by
 * registration, authentication, and the security page.
 *
 * @param {Lib_Security_MapPasskeyRow_Row} row - Row.
 *
 * @returns {Lib_Security_MapPasskeyRow_Returns}
 *
 * @since 1.0.0
 */
function mapPasskeyRow(row: Lib_Security_MapPasskeyRow_Row): Lib_Security_MapPasskeyRow_Returns {
  let transports: Lib_Security_MapPasskeyRow_Transports = [];

  try {
    const parsed: Lib_Security_MapPasskeyRow_Parsed = JSON.parse(String(row['transports_json']));

    if (Array.isArray(parsed) === true) {
      transports = parsed.filter((entry) => typeof entry === 'string');
    }
  } catch {
    transports = [];
  }

  return {
    backedUp: Number(row['backed_up']) === 1,
    counter: Number(row['counter']),
    createdAt: String(row['created_at']),
    deviceType: (row['device_type'] === 'multiDevice') ? 'multiDevice' : 'singleDevice',
    hostname: String(row['hostname']),
    id: String(row['id']),
    lastUsedAt: (typeof row['last_used_at'] === 'string') ? row['last_used_at'] : null,
    name: String(row['name']),
    personId: Number(row['user_id']),
    publicKey: new Uint8Array(Buffer.from(String(row['public_key_b64']), 'base64')),
    transports,
  };
}

/**
 * Lib - Security - Normalize Recovery Code.
 *
 * Strips spaces and hyphens and uppercases a submitted recovery code so
 * formatting differences never reject a valid backup code.
 *
 * @param {Lib_Security_NormalizeRecoveryCode_Code} code - Code.
 *
 * @returns {Lib_Security_NormalizeRecoveryCode_Returns}
 *
 * @since 1.0.0
 */
function normalizeRecoveryCode(code: Lib_Security_NormalizeRecoveryCode_Code): Lib_Security_NormalizeRecoveryCode_Returns {
  return Array.from(code.toUpperCase()).filter((character) => (
    character !== ' '
    && character !== '-'
    && character !== '\t'
    && character !== '\n'
    && character !== '\r'
  )).join('');
}

/**
 * Lib - Security - Store Recovery Codes.
 *
 * Replaces all stored recovery code hashes for a person inside the caller's
 * transaction.
 *
 * @param {Lib_Security_StoreRecoveryCodes_Database} database - Database.
 * @param {Lib_Security_StoreRecoveryCodes_PersonId} personId - Person id.
 * @param {Lib_Security_StoreRecoveryCodes_Codes}    codes    - Codes.
 *
 * @returns {Lib_Security_StoreRecoveryCodes_Returns}
 *
 * @since 1.0.0
 */
function storeRecoveryCodes(database: Lib_Security_StoreRecoveryCodes_Database, personId: Lib_Security_StoreRecoveryCodes_PersonId, codes: Lib_Security_StoreRecoveryCodes_Codes): Lib_Security_StoreRecoveryCodes_Returns {
  database.run('DELETE FROM recovery_codes WHERE user_id = ?;', [personId]);

  for (const code of codes) {
    database.run('INSERT INTO recovery_codes (user_id, code_hash) VALUES (?, ?);', [
      personId,
      hashToken(normalizeRecoveryCode(code)),
    ]);
  }

  return;
}
