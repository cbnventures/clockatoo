import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  generateToken,
  hashSecret,
  hashToken,
  verifySecret,
} from '../../lib/password.js';

import type {
  Tests_Lib_Password_HashSecret_ProducesSaltedScryptHashesThatVerifyCleanly_First,
  Tests_Lib_Password_HashSecret_ProducesSaltedScryptHashesThatVerifyCleanly_Second,
  Tests_Lib_Password_Tokens_GeneratesUrlSafeRandomTokensAndSha256Digests_Digest,
  Tests_Lib_Password_Tokens_GeneratesUrlSafeRandomTokensAndSha256Digests_First,
  Tests_Lib_Password_Tokens_GeneratesUrlSafeRandomTokensAndSha256Digests_Second,
} from '../../types/tests/lib/password.test.d.ts';

/**
 * Tests - Lib - Password - Hash Secret.
 *
 * Verifies scrypt hashing with per-secret random salts and constant-time
 * comparison for passwords and shared-device PINs.
 *
 * @since 1.0.0
 */
describe('hashSecret', () => {
  it('produces salted scrypt hashes that verify cleanly', async () => {
    const first: Tests_Lib_Password_HashSecret_ProducesSaltedScryptHashesThatVerifyCleanly_First = await hashSecret('correct-horse-battery-staple');
    const second: Tests_Lib_Password_HashSecret_ProducesSaltedScryptHashesThatVerifyCleanly_Second = await hashSecret('correct-horse-battery-staple');

    expect(first).not.toBe(second);

    expect(first.startsWith('scrypt$')).toBe(true);

    expect(await verifySecret('correct-horse-battery-staple', first)).toBe(true);

    expect(await verifySecret('wrong-password-1234', first)).toBe(false);

    expect(await verifySecret('correct-horse-battery-staple', 'malformed-hash')).toBe(false);

    return;
  });

  return;
});

/**
 * Tests - Lib - Password - Tokens.
 *
 * Checks opaque random token generation and deterministic SHA-256 hashing so
 * raw tokens are never stored in the database.
 *
 * @since 1.0.0
 */
describe('tokens', () => {
  it('generates URL-safe random tokens and SHA-256 digests', () => {
    const first: Tests_Lib_Password_Tokens_GeneratesUrlSafeRandomTokensAndSha256Digests_First = generateToken();
    const second: Tests_Lib_Password_Tokens_GeneratesUrlSafeRandomTokensAndSha256Digests_Second = generateToken();
    const digest: Tests_Lib_Password_Tokens_GeneratesUrlSafeRandomTokensAndSha256Digests_Digest = hashToken(first);

    expect(first.length).toBeGreaterThanOrEqual(40);

    expect(first).not.toBe(second);

    expect(digest.length).toBe(64);

    expect(hashToken(first)).toBe(digest);

    expect(hashToken(second)).not.toBe(digest);

    return;
  });

  return;
});
