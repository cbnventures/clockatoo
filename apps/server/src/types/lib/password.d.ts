/**
 * Lib - Password - Generate Token.
 *
 * @since 1.0.0
 */
export type Lib_Password_GenerateToken_ByteCount = number;

export type Lib_Password_GenerateToken_Returns = string;

/**
 * Lib - Password - Hash Secret.
 *
 * @since 1.0.0
 */
export type Lib_Password_HashSecret_Secret = string;

export type Lib_Password_HashSecret_Returns = Promise<string>;

export type Lib_Password_HashSecret_Salt = Buffer;

export type Lib_Password_HashSecret_Derived = Buffer;

/**
 * Lib - Password - Hash Token.
 *
 * @since 1.0.0
 */
export type Lib_Password_HashToken_Token = string;

export type Lib_Password_HashToken_Returns = string;

/**
 * Lib - Password - Scrypt Parameters.
 *
 * @since 1.0.0
 */
export type Lib_Password_ScryptParameters_Cost = number;

export type Lib_Password_ScryptParameters_BlockSize = number;

export type Lib_Password_ScryptParameters_Parallelization = number;

export type Lib_Password_ScryptParameters_KeyLength = number;

export type Lib_Password_ScryptParameters = {
  blockSize: Lib_Password_ScryptParameters_BlockSize;
  cost: Lib_Password_ScryptParameters_Cost;
  keyLength: Lib_Password_ScryptParameters_KeyLength;
  parallelization: Lib_Password_ScryptParameters_Parallelization;
};

/**
 * Lib - Password - Verify Secret.
 *
 * @since 1.0.0
 */
export type Lib_Password_VerifySecret_Secret = string;

export type Lib_Password_VerifySecret_StoredHash = string;

export type Lib_Password_VerifySecret_Returns = Promise<boolean>;

export type Lib_Password_VerifySecret_Parts = string[];

export type Lib_Password_VerifySecret_Cost = number;

export type Lib_Password_VerifySecret_BlockSize = number;

export type Lib_Password_VerifySecret_Parallelization = number;

export type Lib_Password_VerifySecret_Salt = Buffer;

export type Lib_Password_VerifySecret_Expected = Buffer;

export type Lib_Password_VerifySecret_Actual = Buffer;
