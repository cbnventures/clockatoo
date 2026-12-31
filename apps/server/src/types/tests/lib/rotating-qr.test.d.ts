import type { Runner as Database } from '../../../lib/database.js';
import type {
  Lib_RotatingQr_Payload,
  Lib_RotatingQr_RotatedDisplayToken,
  Lib_RotatingQr_VerifyResult,
} from '../../lib/rotating-qr.d.ts';
import type { Shared_FakeClock } from '../../shared.d.ts';

/**
 * Tests - Lib - Rotating Qr.
 *
 * @since 1.0.0
 */
export type Tests_Lib_RotatingQr_Directory = string;

export type Tests_Lib_RotatingQr_Database = Database | undefined;

export type Tests_Lib_RotatingQr_Clock = Shared_FakeClock;

export type Tests_Lib_RotatingQr_String = string;

export type Tests_Lib_RotatingQr_Bool = boolean;

export type Tests_Lib_RotatingQr_Payload = Lib_RotatingQr_Payload;

export type Tests_Lib_RotatingQr_VerifyResult = Lib_RotatingQr_VerifyResult;

export type Tests_Lib_RotatingQr_RotatedDisplayToken = Lib_RotatingQr_RotatedDisplayToken;
