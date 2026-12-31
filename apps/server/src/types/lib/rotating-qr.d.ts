import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_ActorContext,
  Shared_Clock,
  Shared_DatabaseRow,
} from '../shared.d.ts';

/**
 * Lib - Rotating Qr.
 *
 * @since 1.0.0
 */
export type Lib_RotatingQr_Database = Database;

export type Lib_RotatingQr_Clock = Shared_Clock;

export type Lib_RotatingQr_Context = Shared_ActorContext;

export type Lib_RotatingQr_Row = Shared_DatabaseRow | undefined;

export type Lib_RotatingQr_String = string;

export type Lib_RotatingQr_MaybeString = string | undefined;

export type Lib_RotatingQr_PayloadPromise = Promise<Lib_RotatingQr_Payload>;

export type Lib_RotatingQr_Void = void;

export type Lib_RotatingQr_Number = number;

export type Lib_RotatingQr_Bool = boolean;

export type Lib_RotatingQr_Buffer = Buffer;

export type Lib_RotatingQr_Parts = string[];

export type Lib_RotatingQr_Payload = {
  nextRotationAt: string;
  qrSvg: string;
  serverTime: string;
  slot: number;
  token: string;
  url: string;
};

export type Lib_RotatingQr_VerifyResult = {
  code?: 'qr_expired' | 'qr_required';
  ok: boolean;
};

export type Lib_RotatingQr_RotatedDisplayToken = {
  token: string;
};
