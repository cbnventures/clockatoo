import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  createTotpUri,
  generateCode,
  generateTotpSecret,
  verifyTotpCode,
} from '../../lib/totp.js';

import type {
  Tests_Lib_Totp_Totp_Code,
  Tests_Lib_Totp_Totp_Now,
  Tests_Lib_Totp_Totp_Secret,
  Tests_Lib_Totp_Totp_Step,
  Tests_Lib_Totp_Totp_Uri,
} from '../../types/tests/lib/totp.test.d.ts';

/**
 * Tests - Lib - Totp - Totp.
 *
 * Verifies Base32 secret generation, otpauth URI formatting for Clockatoo,
 * RFC 6238 code generation, and ±1 step verification tolerance.
 *
 * @since 1.0.0
 */
describe('totp', () => {
  it('generates Base32 secrets and formats otpauth URIs for Clockatoo', () => {
    const secret: Tests_Lib_Totp_Totp_Secret = generateTotpSecret();
    const uri: Tests_Lib_Totp_Totp_Uri = createTotpUri(secret, 'admin.user');

    expect(secret).toHaveLength(32);

    expect(Array.from(secret).every((character) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.includes(character) === true)).toBe(true);

    expect(uri).toContain('otpauth://totp/Clockatoo:admin.user?');

    expect(uri).toContain(`secret=${secret}`);

    expect(uri).toContain('issuer=Clockatoo');

    return;
  });

  it('verifies current and adjacent 30-second steps and rejects wrong codes', () => {
    const secret: Tests_Lib_Totp_Totp_Secret = generateTotpSecret();
    const now: Tests_Lib_Totp_Totp_Now = 1798156800000;
    const step: Tests_Lib_Totp_Totp_Step = Math.floor(now / 30000);
    const code: Tests_Lib_Totp_Totp_Code = generateCode(secret, step);
    const prevCode: Tests_Lib_Totp_Totp_Code = generateCode(secret, step - 1);
    const nextCode: Tests_Lib_Totp_Totp_Code = generateCode(secret, step + 1);

    expect(code).toHaveLength(6);

    expect(Array.from(code).every((character) => character >= '0' && character <= '9')).toBe(true);

    expect(verifyTotpCode(secret, code, now)).toBe(step);

    expect(verifyTotpCode(secret, prevCode, now)).toBe(step - 1);

    expect(verifyTotpCode(secret, nextCode, now)).toBe(step + 1);

    expect(verifyTotpCode(secret, '00000', now)).toBeUndefined();

    expect(verifyTotpCode(secret, 'abcdef', now)).toBeUndefined();

    return;
  });

  return;
});
