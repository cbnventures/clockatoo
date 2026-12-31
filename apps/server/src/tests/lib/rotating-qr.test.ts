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

import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import {
  getCurrentRotatingQr,
  hasDisplayToken,
  revokeDisplayToken,
  rotateDisplayToken,
  verifyDisplayToken,
  verifyRotatingQrToken,
} from '../../lib/rotating-qr.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';
import { initializeSettings } from '../../lib/settings.js';

import type {
  Tests_Lib_RotatingQr_Clock,
  Tests_Lib_RotatingQr_Database,
  Tests_Lib_RotatingQr_Directory,
  Tests_Lib_RotatingQr_Payload,
  Tests_Lib_RotatingQr_RotatedDisplayToken,
  Tests_Lib_RotatingQr_String,
  Tests_Lib_RotatingQr_VerifyResult,
} from '../../types/tests/lib/rotating-qr.test.d.ts';

/**
 * Tests - Lib - Rotating Qr - Rotating QR Tokens And Display Auth.
 *
 * Verifies stateless HMAC-SHA256 30-second rotation slots, the 15-second grace
 * window on the immediately preceding slot, tamper/expiry rejection, and
 * revocable display token rotation.
 *
 * @since 1.0.0
 */
describe('rotating QR tokens and display auth', () => {
  let directory: Tests_Lib_RotatingQr_Directory = '';
  let records: Tests_Lib_RotatingQr_Database = undefined;

  afterEach(async () => {
    if (records !== undefined) {
      records.close();
      records = undefined;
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

  it('accepts current 30s slot and previous slot within 15s grace window, then rejects after 45s or tampering', async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-rotating-qr-'));

    // Start cleanly on a 30-second slot boundary: 2026-12-28T15:00:00.000Z.
    const clock: Tests_Lib_RotatingQr_Clock = createFakeClock('2026-12-28T15:00:00.000Z');

    records = new Database(join(directory, 'records.sqlite'));

    migrateRecordsDatabase(records, clock);

    initializeSettings(records);

    const initial: Tests_Lib_RotatingQr_Payload = await getCurrentRotatingQr(records, 'https://clock.example.com', clock);
    const token: Tests_Lib_RotatingQr_String = initial['token'];

    expect(token.startsWith('v1.')).toBe(true);

    expect(initial['url']).toBe(`https://clock.example.com/checkin?qr=${token}`);

    expect(initial['nextRotationAt']).toBe('2026-12-28T15:00:30.000Z');

    expect(initial['qrSvg']).toContain('<svg');

    // Valid at +0s and +29s (same slot).
    expect(verifyRotatingQrToken(records, token, clock)['ok']).toBe(true);

    clock.advanceMilliseconds(29 * 1000);

    expect(verifyRotatingQrToken(records, token, clock)['ok']).toBe(true);

    // At +30s (next slot, 0s into grace window) and +44s (14s into grace window): still accepted!
    clock.advanceMilliseconds(1 * 1000);

    expect(verifyRotatingQrToken(records, token, clock)['ok']).toBe(true);

    clock.advanceMilliseconds(14 * 1000);

    expect(verifyRotatingQrToken(records, token, clock)['ok']).toBe(true);

    // At +45s (15s into new slot -> grace window expired): rejected as qr_expired!
    clock.advanceMilliseconds(1 * 1000);

    const expiredResult: Tests_Lib_RotatingQr_VerifyResult = verifyRotatingQrToken(records, token, clock);

    expect(expiredResult['ok']).toBe(false);

    expect(expiredResult['code']).toBe('qr_expired');

    // Tampered signature is rejected.
    const fresh: Tests_Lib_RotatingQr_Payload = await getCurrentRotatingQr(records, 'https://clock.example.com', clock);
    const flipChar: Tests_Lib_RotatingQr_String = (fresh['token'].endsWith('a') === true) ? 'b' : 'a';
    const tampered: Tests_Lib_RotatingQr_String = `${fresh['token'].slice(0, -1)}${flipChar}`;

    expect(verifyRotatingQrToken(records, tampered, clock)['ok']).toBe(false);

    // Missing token returns qr_required.
    expect(verifyRotatingQrToken(records, '', clock)['code']).toBe('qr_required');

    return;
  });

  it('rotates, verifies, and revokes display tokens cleanly', () => {
    directory = join(tmpdir(), `clockatoo-display-tok-${String(Date.now())}`);
    const clock: Tests_Lib_RotatingQr_Clock = createFakeClock('2026-12-28T15:00:00.000Z');

    return mkdtemp(join(tmpdir(), 'clockatoo-display-tok-')).then((dir) => {
      directory = dir;
      records = new Database(join(directory, 'records.sqlite'));

      migrateRecordsDatabase(records, clock);

      initializeSettings(records);

      expect(hasDisplayToken(records)).toBe(false);

      const first: Tests_Lib_RotatingQr_RotatedDisplayToken = rotateDisplayToken(records, {
        actorId: 1,
        actorLabel: 'Ada Admin (admin)',
        clock,
      });

      expect(hasDisplayToken(records)).toBe(true);

      expect(verifyDisplayToken(records, first['token'])).toBe(true);

      expect(verifyDisplayToken(records, 'wrong-token')).toBe(false);

      // Rotating invalidates the previous token immediately.
      const second: Tests_Lib_RotatingQr_RotatedDisplayToken = rotateDisplayToken(records, {
        actorId: 1,
        actorLabel: 'Ada Admin (admin)',
        clock,
      });

      expect(verifyDisplayToken(records, first['token'])).toBe(false);

      expect(verifyDisplayToken(records, second['token'])).toBe(true);

      // Revoking invalidates all display tokens.
      revokeDisplayToken(records, {
        actorId: 1,
        actorLabel: 'Ada Admin (admin)',
        clock,
      });

      expect(hasDisplayToken(records)).toBe(false);

      expect(verifyDisplayToken(records, second['token'])).toBe(false);

      return;
    });
  });

  return;
});
