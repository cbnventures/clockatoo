import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_Clock,
  Shared_ClockStatus,
  Shared_DatabaseRow,
  Shared_PersonSummary,
} from '../shared.d.ts';

/**
 * Lib - Checkin - Shared Types.
 *
 * @since 1.0.0
 */
export type Lib_Checkin_SessionDurationMs = number;

export type Lib_Checkin_DummyPinHash = string;

export type Lib_Checkin_VerifiedSession = {
  checkinToken: string;
  person: {
    displayName: string;
    id: number;
  };
  status: Shared_ClockStatus;
};

export type Lib_Checkin_AuthenticatedSession = {
  person: Shared_PersonSummary;
  sessionId: string;
};

/**
 * Lib - Checkin - Verify Staff Pin.
 *
 * @since 1.0.0
 */
export type Lib_Checkin_VerifyStaffPin_Database = Database;

export type Lib_Checkin_VerifyStaffPin_Input = {
  clientAddress: string | undefined;
  name: string;
  pin: string;
};

export type Lib_Checkin_VerifyStaffPin_Clock = Shared_Clock;

export type Lib_Checkin_VerifyStaffPin_Returns = Promise<Lib_Checkin_VerifiedSession | undefined>;

export type Lib_Checkin_VerifyStaffPin_Normalized = string | undefined;

export type Lib_Checkin_VerifyStaffPin_NormalizedName = string;

export type Lib_Checkin_VerifyStaffPin_Row = Shared_DatabaseRow | undefined;

export type Lib_Checkin_VerifyStaffPin_StoredHash = string;

export type Lib_Checkin_VerifyStaffPin_Valid = boolean;

export type Lib_Checkin_VerifyStaffPin_Person = Shared_PersonSummary | undefined;

export type Lib_Checkin_VerifyStaffPin_Now = Date;

export type Lib_Checkin_VerifyStaffPin_NowIso = string;

export type Lib_Checkin_VerifyStaffPin_ExpiresAt = string;

export type Lib_Checkin_VerifyStaffPin_SessionId = string;

export type Lib_Checkin_VerifyStaffPin_Token = string;

export type Lib_Checkin_VerifyStaffPin_Status = Shared_ClockStatus;

/**
 * Lib - Checkin - Authenticate Checkin Token.
 *
 * @since 1.0.0
 */
export type Lib_Checkin_AuthenticateCheckinToken_Database = Database;

export type Lib_Checkin_AuthenticateCheckinToken_RawToken = string | undefined;

export type Lib_Checkin_AuthenticateCheckinToken_Clock = Shared_Clock;

export type Lib_Checkin_AuthenticateCheckinToken_Returns = Lib_Checkin_AuthenticatedSession | undefined;

export type Lib_Checkin_AuthenticateCheckinToken_NowIso = string;

export type Lib_Checkin_AuthenticateCheckinToken_Row = Shared_DatabaseRow | undefined;

export type Lib_Checkin_AuthenticateCheckinToken_Person = Shared_PersonSummary | undefined;

/**
 * Lib - Checkin - Consume Checkin Session.
 *
 * @since 1.0.0
 */
export type Lib_Checkin_ConsumeCheckinSession_Database = Database;

export type Lib_Checkin_ConsumeCheckinSession_SessionId = string;

export type Lib_Checkin_ConsumeCheckinSession_Clock = Shared_Clock;

export type Lib_Checkin_ConsumeCheckinSession_Returns = void;

/**
 * Lib - Checkin - Get Or Create Shared Office Device.
 *
 * @since 1.0.0
 */
export type Lib_Checkin_GetOrCreateSharedOfficeDevice_Database = Database;

export type Lib_Checkin_GetOrCreateSharedOfficeDevice_OfficeId = number;

export type Lib_Checkin_GetOrCreateSharedOfficeDevice_Clock = Shared_Clock;

export type Lib_Checkin_GetOrCreateSharedOfficeDevice_Returns = number;

export type Lib_Checkin_GetOrCreateSharedOfficeDevice_NowIso = string;

export type Lib_Checkin_GetOrCreateSharedOfficeDevice_ExpiresAt = string;

export type Lib_Checkin_GetOrCreateSharedOfficeDevice_Existing = Shared_DatabaseRow | undefined;

export type Lib_Checkin_GetOrCreateSharedOfficeDevice_Inserted = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};
