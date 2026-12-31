import {
  createHmac,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto';

import { systemClock } from './clock.js';
import { appendHistory } from './history.js';
import {
  generateToken,
  hashToken,
} from './password.js';
import { Runner as QrRunner } from './qr.js';

import type {
  Lib_RotatingQr_Bool,
  Lib_RotatingQr_Buffer,
  Lib_RotatingQr_Clock,
  Lib_RotatingQr_Context,
  Lib_RotatingQr_Database,
  Lib_RotatingQr_MaybeString,
  Lib_RotatingQr_Number,
  Lib_RotatingQr_Parts,
  Lib_RotatingQr_PayloadPromise,
  Lib_RotatingQr_RotatedDisplayToken,
  Lib_RotatingQr_Row,
  Lib_RotatingQr_String,
  Lib_RotatingQr_VerifyResult,
  Lib_RotatingQr_Void,
} from '../types/lib/rotating-qr.d.ts';

/**
 * Lib - Rotating Qr - Rotating Qr Interval Seconds.
 *
 * Rotating check-in QR tokens advance every 30 seconds without any database
 * writes per rotation.
 *
 * @since 1.0.0
 */
export const rotatingQrIntervalSeconds: Lib_RotatingQr_Number = 30;

/**
 * Lib - Rotating Qr - Rotating Qr Grace Seconds.
 *
 * Immediately preceding 30-second slot remains valid for 15 seconds into the
 * next slot (45 seconds maximum acceptance).
 *
 * @since 1.0.0
 */
export const rotatingQrGraceSeconds: Lib_RotatingQr_Number = 15;

/**
 * Lib - Rotating Qr - Rotating Qr Secret Key.
 *
 * Internal settings key storing the per-instance 32-byte HMAC secret for
 * rotating check-in QR tokens.
 *
 * @since 1.0.0
 */
const rotatingQrSecretKey: Lib_RotatingQr_String = '_rotating_qr_secret';

/**
 * Lib - Rotating Qr - Display Token Hash Key.
 *
 * Internal settings key storing the SHA-256 hash of the active revocable
 * display screen authorization token.
 *
 * @since 1.0.0
 */
const displayTokenHashKey: Lib_RotatingQr_String = '_display_qr_token_hash';

/**
 * Lib - Rotating Qr - Is Lower Hex String.
 *
 * Checks that every character in a fixed-length string is a lowercase ASCII
 * hexadecimal digit (0-9 or a-f).
 *
 * @param {Lib_RotatingQr_String} value  - Value.
 * @param {Lib_RotatingQr_Number} length - Length.
 *
 * @returns {Lib_RotatingQr_Bool}
 *
 * @since 1.0.0
 */
function isLowerHexString(value: Lib_RotatingQr_String, length: Lib_RotatingQr_Number): Lib_RotatingQr_Bool {
  if (value.length !== length) {
    return false;
  }

  for (let index = 0; index < value.length; index += 1) {
    const code: Lib_RotatingQr_Number = value.charCodeAt(index);
    const isDigit: Lib_RotatingQr_Bool = code >= 48 && code <= 57;
    const isHexLetter: Lib_RotatingQr_Bool = code >= 97 && code <= 102;

    if (isDigit === false && isHexLetter === false) {
      return false;
    }
  }

  return true;
}

/**
 * Lib - Rotating Qr - Is Non Negative Integer Text.
 *
 * Checks that a token slot string contains only ASCII digits so slot parsing
 * never accepts whitespace, signs, or trailing characters.
 *
 * @param {Lib_RotatingQr_String} value - Value.
 *
 * @returns {Lib_RotatingQr_Bool}
 *
 * @since 1.0.0
 */
function isNonNegativeIntegerText(value: Lib_RotatingQr_String): Lib_RotatingQr_Bool {
  if (value.length === 0 || value.length > 16) {
    return false;
  }

  for (let index = 0; index < value.length; index += 1) {
    const code: Lib_RotatingQr_Number = value.charCodeAt(index);

    if (code < 48 || code > 57) {
      return false;
    }
  }

  return true;
}

/**
 * Lib - Rotating Qr - Get Primary Office ID.
 *
 * Loads the primary office row identifier (defaulting to 1) used as domain
 * context in rotating QR HMAC signatures.
 *
 * @param {Lib_RotatingQr_Database} database - Database.
 *
 * @returns {Lib_RotatingQr_Number}
 *
 * @since 1.0.0
 */
function getPrimaryOfficeId(database: Lib_RotatingQr_Database): Lib_RotatingQr_Number {
  const row: Lib_RotatingQr_Row = database.get('SELECT id FROM offices ORDER BY id ASC LIMIT 1;', []);

  if (row === undefined) {
    return 1;
  }

  return Number(row['id']);
}

/**
 * Lib - Rotating Qr - Get Or Create Rotating Qr Secret.
 *
 * Returns the persisted per-instance 32-byte hexadecimal HMAC secret,
 * generating and storing it once on first use.
 *
 * @param {Lib_RotatingQr_Database} database - Database.
 *
 * @returns {Lib_RotatingQr_String}
 *
 * @since 1.0.0
 */
export function getOrCreateRotatingQrSecret(database: Lib_RotatingQr_Database): Lib_RotatingQr_String {
  const existing: Lib_RotatingQr_Row = database.get('SELECT value_json FROM settings WHERE key = ?;', [rotatingQrSecretKey]);

  if (existing !== undefined && typeof existing['value_json'] === 'string') {
    const parsed: Lib_RotatingQr_String = String(JSON.parse(existing['value_json']));

    if (isLowerHexString(parsed, 64) === true) {
      return parsed;
    }
  }

  const secretHex: Lib_RotatingQr_String = randomBytes(32).toString('hex');

  database.run(
    'INSERT INTO settings (key, value_json) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json;',
    [
      rotatingQrSecretKey,
      JSON.stringify(secretHex),
    ],
  );

  return secretHex;
}

/**
 * Lib - Rotating Qr - Compute Rotating Qr Token.
 *
 * Derives a stateless v1.<slot>.<sig16> token using a 16-byte truncated
 * HMAC-SHA256 over v1:<officeId>:<slot>.
 *
 * @param {Lib_RotatingQr_String} secretHex - Secret hex.
 * @param {Lib_RotatingQr_Number} officeId  - Office id.
 * @param {Lib_RotatingQr_Number} slot      - Slot.
 *
 * @returns {Lib_RotatingQr_String}
 *
 * @since 1.0.0
 */
export function computeRotatingQrToken(secretHex: Lib_RotatingQr_String, officeId: Lib_RotatingQr_Number, slot: Lib_RotatingQr_Number): Lib_RotatingQr_String {
  const sig16: Lib_RotatingQr_String = createHmac('sha256', Buffer.from(secretHex, 'hex'))
    .update(`v1:${String(officeId)}:${String(slot)}`)
    .digest('hex')
    .slice(0, 32);

  return `v1.${String(slot)}.${sig16}`;
}

/**
 * Lib - Rotating Qr - Get Current Rotating Qr.
 *
 * Builds the current 30-second rotating check-in URL, SVG QR code, and exact
 * next rotation timestamp from the server clock.
 *
 * @param {Lib_RotatingQr_Database} database - Database.
 * @param {Lib_RotatingQr_String}   baseUrl  - Base url.
 * @param {Lib_RotatingQr_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_RotatingQr_PayloadPromise}
 *
 * @since 1.0.0
 */
export async function getCurrentRotatingQr(database: Lib_RotatingQr_Database, baseUrl: Lib_RotatingQr_String, clock: Lib_RotatingQr_Clock = systemClock): Lib_RotatingQr_PayloadPromise {
  const nowMs: Lib_RotatingQr_Number = clock.now().getTime();
  const unixSeconds: Lib_RotatingQr_Number = Math.floor(nowMs / 1000);
  const slot: Lib_RotatingQr_Number = Math.floor(unixSeconds / rotatingQrIntervalSeconds);
  const nextRotationAt: Lib_RotatingQr_String = new Date((slot + 1) * rotatingQrIntervalSeconds * 1000).toISOString();
  const officeId: Lib_RotatingQr_Number = getPrimaryOfficeId(database);
  const secretHex: Lib_RotatingQr_String = getOrCreateRotatingQrSecret(database);
  const token: Lib_RotatingQr_String = computeRotatingQrToken(secretHex, officeId, slot);
  const url: Lib_RotatingQr_String = `${baseUrl}/checkin?qr=${token}`;
  const qrSvg: Lib_RotatingQr_String = await QrRunner.toSvg(url);

  return {
    nextRotationAt,
    qrSvg,
    serverTime: clock.now().toISOString(),
    slot,
    token,
    url,
  };
}

/**
 * Lib - Rotating Qr - Verify Rotating Qr Token.
 *
 * Validates a scanned v1.<slot>.<sig16> token in constant time against the
 * current 30-second slot or the previous slot within the 15-second grace window.
 *
 * @param {Lib_RotatingQr_Database}    database - Database.
 * @param {Lib_RotatingQr_MaybeString} rawToken - Raw token.
 * @param {Lib_RotatingQr_Clock}       [clock]  - Clock.
 *
 * @returns {Lib_RotatingQr_VerifyResult}
 *
 * @since 1.0.0
 */
export function verifyRotatingQrToken(database: Lib_RotatingQr_Database, rawToken: Lib_RotatingQr_MaybeString, clock: Lib_RotatingQr_Clock = systemClock): Lib_RotatingQr_VerifyResult {
  const trimmed: Lib_RotatingQr_String = (typeof rawToken === 'string') ? rawToken.trim() : '';

  if (trimmed === '') {
    return {
      code: 'qr_required',
      ok: false,
    };
  }

  const parts: Lib_RotatingQr_Parts = trimmed.split('.');

  if (parts.length !== 3) {
    return {
      code: 'qr_expired',
      ok: false,
    };
  }

  const versionPart: Lib_RotatingQr_String = parts[0] ?? '';
  const slotPart: Lib_RotatingQr_String = parts[1] ?? '';
  const sigPart: Lib_RotatingQr_String = parts[2] ?? '';

  if (
    versionPart !== 'v1'
    || isNonNegativeIntegerText(slotPart) === false
    || isLowerHexString(sigPart, 32) === false
  ) {
    return {
      code: 'qr_expired',
      ok: false,
    };
  }

  const slot: Lib_RotatingQr_Number = Number(slotPart);
  const unixSeconds: Lib_RotatingQr_Number = Math.floor(clock.now().getTime() / 1000);
  const currentSlot: Lib_RotatingQr_Number = Math.floor(unixSeconds / rotatingQrIntervalSeconds);
  const secondsIntoSlot: Lib_RotatingQr_Number = unixSeconds - (currentSlot * rotatingQrIntervalSeconds);
  const isCurrentSlot: Lib_RotatingQr_Bool = slot === currentSlot;
  const isGraceSlot: Lib_RotatingQr_Bool = (
    slot === currentSlot - 1
    && secondsIntoSlot < rotatingQrGraceSeconds
  );

  if (isCurrentSlot === false && isGraceSlot === false) {
    return {
      code: 'qr_expired',
      ok: false,
    };
  }

  const officeId: Lib_RotatingQr_Number = getPrimaryOfficeId(database);
  const secretHex: Lib_RotatingQr_String = getOrCreateRotatingQrSecret(database);
  const expectedToken: Lib_RotatingQr_String = computeRotatingQrToken(secretHex, officeId, slot);
  const expectedSig: Lib_RotatingQr_String = expectedToken.split('.')[2] ?? '';
  const left: Lib_RotatingQr_Buffer = Buffer.from(sigPart, 'hex');
  const right: Lib_RotatingQr_Buffer = Buffer.from(expectedSig, 'hex');

  if (left.length !== right.length || timingSafeEqual(left, right) === false) {
    return {
      code: 'qr_expired',
      ok: false,
    };
  }

  return { ok: true };
}

/**
 * Lib - Rotating Qr - Has Display Token.
 *
 * Reports whether an active revocable display screen token hash is currently
 * stored in settings.
 *
 * @param {Lib_RotatingQr_Database} database - Database.
 *
 * @returns {Lib_RotatingQr_Bool}
 *
 * @since 1.0.0
 */
export function hasDisplayToken(database: Lib_RotatingQr_Database): Lib_RotatingQr_Bool {
  const row: Lib_RotatingQr_Row = database.get('SELECT value_json FROM settings WHERE key = ?;', [displayTokenHashKey]);

  return (
    row !== undefined
    && typeof row['value_json'] === 'string'
    && row['value_json'].length > 2
  );
}

/**
 * Lib - Rotating Qr - Rotate Display Token.
 *
 * Generates a fresh revocable display authorization token, stores only its
 * SHA-256 hash in settings, and records the rotation in History.
 *
 * @param {Lib_RotatingQr_Database} database - Database.
 * @param {Lib_RotatingQr_Context}  context  - Context.
 *
 * @returns {Lib_RotatingQr_RotatedDisplayToken}
 *
 * @since 1.0.0
 */
export function rotateDisplayToken(database: Lib_RotatingQr_Database, context: Lib_RotatingQr_Context): Lib_RotatingQr_RotatedDisplayToken {
  const clock: Lib_RotatingQr_Clock = context['clock'] ?? systemClock;
  const token: Lib_RotatingQr_String = generateToken(32);
  const tokenHash: Lib_RotatingQr_String = hashToken(token);
  const occurredAt: Lib_RotatingQr_String = clock.now().toISOString();

  database.transaction(() => {
    database.run(
      'INSERT INTO settings (key, value_json) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json;',
      [
        displayTokenHashKey,
        JSON.stringify(tokenHash),
      ],
    );

    appendHistory(database, {
      action: 'display_token_rotate',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'user',
      entityId: 'display_qr',
      entityType: 'office',
      occurredAt,
      summary: 'Generated a new live check-in display link.',
    });

    return;
  });

  return { token };
}

/**
 * Lib - Rotating Qr - Revoke Display Token.
 *
 * Deletes the stored display token hash so every authorized display screen
 * cookie stops working immediately, and logs the revocation in History.
 *
 * @param {Lib_RotatingQr_Database} database - Database.
 * @param {Lib_RotatingQr_Context}  context  - Context.
 *
 * @returns {void}
 *
 * @since 1.0.0
 */
export function revokeDisplayToken(database: Lib_RotatingQr_Database, context: Lib_RotatingQr_Context): Lib_RotatingQr_Void {
  const clock: Lib_RotatingQr_Clock = context['clock'] ?? systemClock;
  const occurredAt: Lib_RotatingQr_String = clock.now().toISOString();

  database.transaction(() => {
    database.run('DELETE FROM settings WHERE key = ?;', [displayTokenHashKey]);

    appendHistory(database, {
      action: 'display_token_revoke',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'user',
      entityId: 'display_qr',
      entityType: 'office',
      occurredAt,
      summary: 'Revoked the live check-in display link.',
    });

    return;
  });

  return;
}

/**
 * Lib - Rotating Qr - Verify Display Token.
 *
 * Compares the SHA-256 digest of a raw display token against the stored hash
 * in constant time to authorize live display screens.
 *
 * @param {Lib_RotatingQr_Database} database - Database.
 * @param {Lib_RotatingQr_String}   rawToken - Raw token.
 *
 * @returns {Lib_RotatingQr_Bool}
 *
 * @since 1.0.0
 */
export function verifyDisplayToken(database: Lib_RotatingQr_Database, rawToken: Lib_RotatingQr_MaybeString): Lib_RotatingQr_Bool {
  if (typeof rawToken !== 'string' || rawToken.trim() === '') {
    return false;
  }

  const row: Lib_RotatingQr_Row = database.get('SELECT value_json FROM settings WHERE key = ?;', [displayTokenHashKey]);

  if (row === undefined || typeof row['value_json'] !== 'string') {
    return false;
  }

  const storedHash: Lib_RotatingQr_String = String(JSON.parse(row['value_json']));
  const candidateHash: Lib_RotatingQr_String = hashToken(rawToken.trim());
  const left: Lib_RotatingQr_Buffer = Buffer.from(candidateHash, 'utf8');
  const right: Lib_RotatingQr_Buffer = Buffer.from(storedHash, 'utf8');

  if (left.length !== right.length) {
    return false;
  }

  return timingSafeEqual(left, right);
}
