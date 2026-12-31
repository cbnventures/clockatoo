import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_ActorContext,
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_UserRole,
  Shared_UserStatus,
  Shared_UserSummary,
} from '../shared.d.ts';

/**
 * Lib - Users.
 *
 * @since 1.0.0
 */
export type Lib_Users_Database = Database;

export type Lib_Users_UserId = number;

export type Lib_Users_Username = string;

export type Lib_Users_DisplayName = string;

export type Lib_Users_Row = Shared_DatabaseRow | undefined;

export type Lib_Users_Rows = Shared_DatabaseRow[];

export type Lib_Users_Summary = Shared_UserSummary;

export type Lib_Users_MaybeSummary = Shared_UserSummary | undefined;

export type Lib_Users_SummaryList = Shared_UserSummary[];

export type Lib_Users_CreateInput = {
  displayName: string;
  role: Shared_UserRole;
  username: string;
};

export type Lib_Users_UpdatePatch = {
  displayName?: string | undefined;
  role?: Shared_UserRole | undefined;
  status?: Shared_UserStatus | undefined;
  username?: string | undefined;
};

export type Lib_Users_Context = Shared_ActorContext;

export type Lib_Users_Clock = Shared_Clock;

export type Lib_Users_InsertResult = {
  changes: bigint | number;
  lastInsertRowid: bigint | number;
};

export type Lib_Users_IsoString = string;

export type Lib_Users_String = string;

export type Lib_Users_Role = Shared_UserRole;

export type Lib_Users_Status = Shared_UserStatus;
