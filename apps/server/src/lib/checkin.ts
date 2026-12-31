import { systemClock } from './clock.js';
import {
  generateToken,
  hashToken,
  verifySecret,
} from './password.js';
import {
  getPersonById,
  normalizePin,
} from './people.js';
import { getClockStatusForPerson } from './punches.js';

import type {
  Lib_Checkin_AuthenticateCheckinToken_Clock,
  Lib_Checkin_AuthenticateCheckinToken_Database,
  Lib_Checkin_AuthenticateCheckinToken_NowIso,
  Lib_Checkin_AuthenticateCheckinToken_Person,
  Lib_Checkin_AuthenticateCheckinToken_RawToken,
  Lib_Checkin_AuthenticateCheckinToken_Returns,
  Lib_Checkin_AuthenticateCheckinToken_Row,
  Lib_Checkin_ConsumeCheckinSession_Clock,
  Lib_Checkin_ConsumeCheckinSession_Database,
  Lib_Checkin_ConsumeCheckinSession_Returns,
  Lib_Checkin_ConsumeCheckinSession_SessionId,
  Lib_Checkin_DummyPinHash,
  Lib_Checkin_GetOrCreateSharedOfficeDevice_Clock,
  Lib_Checkin_GetOrCreateSharedOfficeDevice_Database,
  Lib_Checkin_GetOrCreateSharedOfficeDevice_Existing,
  Lib_Checkin_GetOrCreateSharedOfficeDevice_ExpiresAt,
  Lib_Checkin_GetOrCreateSharedOfficeDevice_Inserted,
  Lib_Checkin_GetOrCreateSharedOfficeDevice_NowIso,
  Lib_Checkin_GetOrCreateSharedOfficeDevice_OfficeId,
  Lib_Checkin_GetOrCreateSharedOfficeDevice_Returns,
  Lib_Checkin_SessionDurationMs,
  Lib_Checkin_VerifyStaffPin_Clock,
  Lib_Checkin_VerifyStaffPin_Database,
  Lib_Checkin_VerifyStaffPin_ExpiresAt,
  Lib_Checkin_VerifyStaffPin_Input,
  Lib_Checkin_VerifyStaffPin_Normalized,
  Lib_Checkin_VerifyStaffPin_NormalizedName,
  Lib_Checkin_VerifyStaffPin_Now,
  Lib_Checkin_VerifyStaffPin_NowIso,
  Lib_Checkin_VerifyStaffPin_Person,
  Lib_Checkin_VerifyStaffPin_Returns,
  Lib_Checkin_VerifyStaffPin_Row,
  Lib_Checkin_VerifyStaffPin_SessionId,
  Lib_Checkin_VerifyStaffPin_Status,
  Lib_Checkin_VerifyStaffPin_StoredHash,
  Lib_Checkin_VerifyStaffPin_Token,
  Lib_Checkin_VerifyStaffPin_Valid,
} from '../types/lib/checkin.d.ts';

/**
 * Lib - Checkin - Session Duration Ms.
 *
 * Keeps a verified staff PIN check-in token active for 5 minutes so shared
 * office tablets and phones never stay signed in between people.
 *
 * @since 1.0.0
 */
const checkinSessionDurationMs: Lib_Checkin_SessionDurationMs = 5 * 60 * 1000;

/**
 * Lib - Checkin - Dummy Pin Hash.
 *
 * Precomputed scrypt string verified when an unknown PIN is submitted so
 * response timing stays comparable to a real PIN check.
 *
 * @since 1.0.0
 */
const dummyPinHash: Lib_Checkin_DummyPinHash = `scrypt$16384$8$1$${'0'.repeat(32)}$${'0'.repeat(128)}`;

/**
 * Lib - Checkin - Verify Staff Pin.
 *
 * Looks up an active staff member by their PIN, verifies the scrypt hash, and
 * issues a short-lived single-use check-in token alongside their clock status.
 *
 * @param {Lib_Checkin_VerifyStaffPin_Database} database - Database.
 * @param {Lib_Checkin_VerifyStaffPin_Input}    input    - Input.
 * @param {Lib_Checkin_VerifyStaffPin_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Checkin_VerifyStaffPin_Returns}
 *
 * @since 1.0.0
 */
export async function verifyStaffPin(database: Lib_Checkin_VerifyStaffPin_Database, input: Lib_Checkin_VerifyStaffPin_Input, clock: Lib_Checkin_VerifyStaffPin_Clock = systemClock): Lib_Checkin_VerifyStaffPin_Returns {
  const normalizedName: Lib_Checkin_VerifyStaffPin_NormalizedName = input['name'].trim();
  const normalized: Lib_Checkin_VerifyStaffPin_Normalized = normalizePin(input['pin']);

  if (normalizedName === '' || normalized === undefined) {
    await verifySecret('0000', dummyPinHash);

    return undefined;
  }

  const row: Lib_Checkin_VerifyStaffPin_Row = database.get(
    'SELECT id, device_pin_hash FROM people WHERE status = \'active\' AND COALESCE(checkin_name, display_name) COLLATE NOCASE = ?;',
    [normalizedName],
  );
  const storedHash: Lib_Checkin_VerifyStaffPin_StoredHash = (row !== undefined && typeof row['device_pin_hash'] === 'string') ? row['device_pin_hash'] : dummyPinHash;
  const valid: Lib_Checkin_VerifyStaffPin_Valid = await verifySecret(normalized, storedHash);

  if (row === undefined || valid === false) {
    return undefined;
  }

  const person: Lib_Checkin_VerifyStaffPin_Person = getPersonById(database, Number(row['id']));

  if (
    person === undefined
    || person['status'] !== 'active'
  ) {
    return undefined;
  }

  const now: Lib_Checkin_VerifyStaffPin_Now = clock.now();
  const nowIso: Lib_Checkin_VerifyStaffPin_NowIso = now.toISOString();
  const expiresAt: Lib_Checkin_VerifyStaffPin_ExpiresAt = new Date(now.getTime() + checkinSessionDurationMs).toISOString();
  const sessionId: Lib_Checkin_VerifyStaffPin_SessionId = generateToken(16);
  const checkinToken: Lib_Checkin_VerifyStaffPin_Token = generateToken(24);

  database.run('DELETE FROM checkin_sessions WHERE expires_at <= ? OR used_at IS NOT NULL;', [nowIso]);

  database.run(
    'INSERT INTO checkin_sessions (id, person_id, token_hash, expires_at) VALUES (?, ?, ?, ?);',
    [
      sessionId,
      person['id'],
      hashToken(checkinToken),
      expiresAt,
    ],
  );

  const status: Lib_Checkin_VerifyStaffPin_Status = getClockStatusForPerson(database, person, input['clientAddress'], clock);

  return {
    checkinToken,
    person: {
      displayName: person['displayName'],
      id: person['id'],
    },
    status,
  };
}

/**
 * Lib - Checkin - Authenticate Checkin Token.
 *
 * Validates a short-lived PIN check-in token and returns the active staff
 * person and session identifier without touching console sessions.
 *
 * @param {Lib_Checkin_AuthenticateCheckinToken_Database} database - Database.
 * @param {Lib_Checkin_AuthenticateCheckinToken_RawToken} rawToken - Raw token.
 * @param {Lib_Checkin_AuthenticateCheckinToken_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Checkin_AuthenticateCheckinToken_Returns}
 *
 * @since 1.0.0
 */
export function authenticateCheckinToken(database: Lib_Checkin_AuthenticateCheckinToken_Database, rawToken: Lib_Checkin_AuthenticateCheckinToken_RawToken, clock: Lib_Checkin_AuthenticateCheckinToken_Clock = systemClock): Lib_Checkin_AuthenticateCheckinToken_Returns {
  if (rawToken === undefined || rawToken.trim() === '') {
    return undefined;
  }

  const nowIso: Lib_Checkin_AuthenticateCheckinToken_NowIso = clock.now().toISOString();
  const row: Lib_Checkin_AuthenticateCheckinToken_Row = database.get(
    'SELECT id, person_id, expires_at, used_at FROM checkin_sessions WHERE token_hash = ?;',
    [hashToken(rawToken.trim())],
  );

  if (
    row === undefined
    || row['used_at'] !== null
    || String(row['expires_at']) <= nowIso
  ) {
    return undefined;
  }

  const person: Lib_Checkin_AuthenticateCheckinToken_Person = getPersonById(database, Number(row['person_id']));

  if (
    person === undefined
    || person['status'] !== 'active'
  ) {
    return undefined;
  }

  return {
    person,
    sessionId: String(row['id']),
  };
}

/**
 * Lib - Checkin - Consume Checkin Session.
 *
 * Marks a PIN check-in session as used immediately after a punch completes so
 * the token cannot be replayed.
 *
 * @param {Lib_Checkin_ConsumeCheckinSession_Database}  database  - Database.
 * @param {Lib_Checkin_ConsumeCheckinSession_SessionId} sessionId - Session id.
 * @param {Lib_Checkin_ConsumeCheckinSession_Clock}     [clock]   - Clock.
 *
 * @returns {Lib_Checkin_ConsumeCheckinSession_Returns}
 *
 * @since 1.0.0
 */
export function consumeCheckinSession(database: Lib_Checkin_ConsumeCheckinSession_Database, sessionId: Lib_Checkin_ConsumeCheckinSession_SessionId, clock: Lib_Checkin_ConsumeCheckinSession_Clock = systemClock): Lib_Checkin_ConsumeCheckinSession_Returns {
  database.run('UPDATE checkin_sessions SET used_at = ? WHERE id = ?;', [
    clock.now().toISOString(),
    sessionId,
  ]);

  return;
}

/**
 * Lib - Checkin - Get Or Create Shared Office Device.
 *
 * Returns the active shared_office device row for an office so PIN check-in
 * punches satisfy the punches.device_id foreign key cleanly.
 *
 * @param {Lib_Checkin_GetOrCreateSharedOfficeDevice_Database} database - Database.
 * @param {Lib_Checkin_GetOrCreateSharedOfficeDevice_OfficeId} officeId - Office id.
 * @param {Lib_Checkin_GetOrCreateSharedOfficeDevice_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Checkin_GetOrCreateSharedOfficeDevice_Returns}
 *
 * @since 1.0.0
 */
export function getOrCreateSharedOfficeDevice(database: Lib_Checkin_GetOrCreateSharedOfficeDevice_Database, officeId: Lib_Checkin_GetOrCreateSharedOfficeDevice_OfficeId, clock: Lib_Checkin_GetOrCreateSharedOfficeDevice_Clock = systemClock): Lib_Checkin_GetOrCreateSharedOfficeDevice_Returns {
  const nowIso: Lib_Checkin_GetOrCreateSharedOfficeDevice_NowIso = clock.now().toISOString();
  const expiresAt: Lib_Checkin_GetOrCreateSharedOfficeDevice_ExpiresAt = new Date(clock.now().getTime() + (3650 * 24 * 60 * 60 * 1000)).toISOString();
  const existing: Lib_Checkin_GetOrCreateSharedOfficeDevice_Existing = database.get(
    'SELECT id FROM devices WHERE kind = \'shared_office\' AND office_id = ? AND revoked_at IS NULL ORDER BY id ASC LIMIT 1;',
    [officeId],
  );

  if (existing !== undefined) {
    database.run('UPDATE devices SET last_seen_at = ?, expires_at = ? WHERE id = ?;', [
      nowIso,
      expiresAt,
      Number(existing['id']),
    ]);

    return Number(existing['id']);
  }

  const inserted: Lib_Checkin_GetOrCreateSharedOfficeDevice_Inserted = database.run(
    'INSERT INTO devices (kind, person_id, office_id, label, token_hash, signed_in_at, last_seen_at, expires_at) VALUES (\'shared_office\', NULL, ?, \'Staff PIN Check-In\', ?, ?, ?, ?);',
    [
      officeId,
      hashToken(generateToken(32)),
      nowIso,
      nowIso,
      expiresAt,
    ],
  );

  return Number(inserted['lastInsertRowid']);
}
