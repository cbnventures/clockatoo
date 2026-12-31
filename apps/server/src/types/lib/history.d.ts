import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_HistoryEntry,
  Shared_HistoryVerification,
} from '../shared.d.ts';

/**
 * Lib - History - Append History.
 *
 * @since 1.0.0
 */
export type Lib_History_AppendHistory_Database = Database;

export type Lib_History_AppendHistory_Entry = Shared_HistoryEntry;

export type Lib_History_AppendHistory_Returns = string;

export type Lib_History_AppendHistory_LastRow = Shared_DatabaseRow | undefined;

export type Lib_History_AppendHistory_PreviousHash = string;

export type Lib_History_AppendHistory_RowHash = string;

/**
 * Lib - History - Compute Row Hash.
 *
 * @since 1.0.0
 */
export type Lib_History_ComputeRowHash_PreviousHash = string;

export type Lib_History_ComputeRowHash_Entry = Shared_HistoryEntry;

export type Lib_History_ComputeRowHash_Returns = string;

export type Lib_History_ComputeRowHash_Payload = string;

/**
 * Lib - History - Genesis Hash.
 *
 * @since 1.0.0
 */
export type Lib_History_GenesisHash = string;

/**
 * Lib - History - Read Optional Text.
 *
 * @since 1.0.0
 */
export type Lib_History_ReadOptionalText_Value = unknown;

export type Lib_History_ReadOptionalText_Returns = string | undefined;

/**
 * Lib - History - Verify History Chain.
 *
 * @since 1.0.0
 */
export type Lib_History_VerifyHistoryChain_Database = Database;

export type Lib_History_VerifyHistoryChain_Returns = Shared_HistoryVerification;

export type Lib_History_VerifyHistoryChain_Rows = Shared_DatabaseRows;

export type Lib_History_VerifyHistoryChain_ExpectedPreviousHash = string;

export type Lib_History_VerifyHistoryChain_Id = number;

export type Lib_History_VerifyHistoryChain_StoredPreviousHash = string;

export type Lib_History_VerifyHistoryChain_StoredRowHash = string;

export type Lib_History_VerifyHistoryChain_ActorType = 'person' | 'system' | 'user';

export type Lib_History_VerifyHistoryChain_ActorId = number | undefined;

export type Lib_History_VerifyHistoryChain_ComputedHash = string;
