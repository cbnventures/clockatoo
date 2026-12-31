import {
  createHash,
  randomBytes,
  scrypt,
  timingSafeEqual,
} from 'node:crypto';

import type {
  Lib_Password_GenerateToken_ByteCount,
  Lib_Password_GenerateToken_Returns,
  Lib_Password_HashSecret_Derived,
  Lib_Password_HashSecret_Returns,
  Lib_Password_HashSecret_Salt,
  Lib_Password_HashSecret_Secret,
  Lib_Password_HashToken_Returns,
  Lib_Password_HashToken_Token,
  Lib_Password_ScryptParameters,
  Lib_Password_VerifySecret_Actual,
  Lib_Password_VerifySecret_BlockSize,
  Lib_Password_VerifySecret_Cost,
  Lib_Password_VerifySecret_Expected,
  Lib_Password_VerifySecret_Parallelization,
  Lib_Password_VerifySecret_Parts,
  Lib_Password_VerifySecret_Returns,
  Lib_Password_VerifySecret_Salt,
  Lib_Password_VerifySecret_Secret,
  Lib_Password_VerifySecret_StoredHash,
} from '../types/lib/password.d.ts';

/**
 * Lib - Password - Scrypt Parameters.
 *
 * Standard Node.js scrypt parameters used for passwords and shared-device PINs
 * without any native add-on dependency.
 *
 * @since 1.0.0
 */
const scryptParameters: Lib_Password_ScryptParameters = {
  blockSize: 8,
  cost: 16384,
  keyLength: 64,
  parallelization: 1,
};

/**
 * Lib - Password - Generate Token.
 *
 * Produces a cryptographically random URL-safe token for sessions, devices,
 * CSRF cookies, and one-time sign-in links.
 *
 * @param {Lib_Password_GenerateToken_ByteCount} [byteCount] - Byte count.
 *
 * @returns {Lib_Password_GenerateToken_Returns}
 *
 * @since 1.0.0
 */
export function generateToken(byteCount: Lib_Password_GenerateToken_ByteCount = 32): Lib_Password_GenerateToken_Returns {
  return randomBytes(byteCount).toString('base64url');
}

/**
 * Lib - Password - Hash Secret.
 *
 * Derives a salted scrypt hash for a password or PIN and encodes the scrypt
 * parameters beside the salt so future parameter upgrades verify cleanly.
 *
 * @param {Lib_Password_HashSecret_Secret} secret - Secret.
 *
 * @returns {Lib_Password_HashSecret_Returns}
 *
 * @since 1.0.0
 */
export async function hashSecret(secret: Lib_Password_HashSecret_Secret): Lib_Password_HashSecret_Returns {
  const salt: Lib_Password_HashSecret_Salt = randomBytes(16);
  const derived: Lib_Password_HashSecret_Derived = await new Promise((resolve, reject) => {
    scrypt(secret, salt, scryptParameters['keyLength'], {
      N: scryptParameters['cost'],
      p: scryptParameters['parallelization'],
      r: scryptParameters['blockSize'],
    }, (error, key) => {
      if (error !== null) {
        reject(error);

        return;
      }

      resolve(key);

      return;
    });

    return;
  });

  return [
    'scrypt',
    String(scryptParameters['cost']),
    String(scryptParameters['blockSize']),
    String(scryptParameters['parallelization']),
    salt.toString('hex'),
    derived.toString('hex'),
  ].join('$');
}

/**
 * Lib - Password - Hash Token.
 *
 * Computes the hexadecimal SHA-256 digest of a bearer or link token so raw
 * credentials are never stored in SQLite.
 *
 * @param {Lib_Password_HashToken_Token} token - Token.
 *
 * @returns {Lib_Password_HashToken_Returns}
 *
 * @since 1.0.0
 */
export function hashToken(token: Lib_Password_HashToken_Token): Lib_Password_HashToken_Returns {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

/**
 * Lib - Password - Verify Secret.
 *
 * Re-derives the stored scrypt hash using its recorded salt and parameters and
 * compares bytes in constant time to prevent timing leaks.
 *
 * @param {Lib_Password_VerifySecret_Secret}     secret     - Secret.
 * @param {Lib_Password_VerifySecret_StoredHash} storedHash - Stored hash.
 *
 * @returns {Lib_Password_VerifySecret_Returns}
 *
 * @since 1.0.0
 */
export async function verifySecret(secret: Lib_Password_VerifySecret_Secret, storedHash: Lib_Password_VerifySecret_StoredHash): Lib_Password_VerifySecret_Returns {
  const parts: Lib_Password_VerifySecret_Parts = storedHash.split('$');

  if (parts.length !== 6 || parts[0] !== 'scrypt') {
    return false;
  }

  const cost: Lib_Password_VerifySecret_Cost = Number.parseInt(parts[1] ?? '', 10);
  const blockSize: Lib_Password_VerifySecret_BlockSize = Number.parseInt(parts[2] ?? '', 10);
  const parallelization: Lib_Password_VerifySecret_Parallelization = Number.parseInt(parts[3] ?? '', 10);
  const salt: Lib_Password_VerifySecret_Salt = Buffer.from(parts[4] ?? '', 'hex');
  const expected: Lib_Password_VerifySecret_Expected = Buffer.from(parts[5] ?? '', 'hex');

  if (
    Number.isInteger(cost) === false
    || Number.isInteger(blockSize) === false
    || Number.isInteger(parallelization) === false
    || cost < 1024
    || blockSize < 1
    || parallelization < 1
    || salt.length < 8
    || expected.length < 16
  ) {
    return false;
  }

  const actual: Lib_Password_VerifySecret_Actual = await new Promise((resolve, reject) => {
    scrypt(secret, salt, expected.length, {
      N: cost,
      p: parallelization,
      r: blockSize,
    }, (error, key) => {
      if (error !== null) {
        reject(error);

        return;
      }

      resolve(key);

      return;
    });

    return;
  });

  return actual.length === expected.length && timingSafeEqual(actual, expected) === true;
}
