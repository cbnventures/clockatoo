import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_AccessLinkIssued,
  Shared_ClockStatus,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_FakeClock,
  Shared_PersonSummary,
  Shared_PhoneSignInResult,
  Shared_PunchOutcome,
  Shared_UserSummary,
} from '../../shared.d.ts';

/**
 * Tests - Lib - Punches - Punch Engine.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Punches_PunchEngine_Directory = string;

export type Tests_Lib_Punches_PunchEngine_Clock = Shared_FakeClock;

export type Tests_Lib_Punches_PunchEngine_Records = Database;

export type Tests_Lib_Punches_PunchEngine_Evidence = Database;

export type Tests_Lib_Punches_PunchEngine_Admin = Shared_UserSummary;

export type Tests_Lib_Punches_PunchEngine_Employee = Shared_PersonSummary;

export type Tests_Lib_Punches_PunchEngine_PhoneLink = Shared_AccessLinkIssued;

export type Tests_Lib_Punches_PunchEngine_Device = Shared_PhoneSignInResult;

export type Tests_Lib_Punches_PunchEngine_PhotoBuffer = Buffer;

export type Tests_Lib_Punches_PunchEngine_PhotoBase64 = string;

export type Tests_Lib_Punches_PunchEngine_Outcome = Shared_PunchOutcome;

export type Tests_Lib_Punches_PunchEngine_Status = Shared_ClockStatus;

export type Tests_Lib_Punches_PunchEngine_Row = Shared_DatabaseRow | undefined;

export type Tests_Lib_Punches_PunchEngine_Rows = Shared_DatabaseRows;
