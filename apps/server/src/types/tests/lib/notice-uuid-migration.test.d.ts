import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_NoticeAcknowledgmentStatuses,
  Shared_NoticeVersion,
  Shared_NoticeVersions,
} from '../../shared.d.ts';

export type Tests_Lib_NoticeUuidMigration_Clock = Shared_Clock;

export type Tests_Lib_NoticeUuidMigration_Directory = string;

export type Tests_Lib_NoticeUuidMigration_Records = Database;

export type Tests_Lib_NoticeUuidMigration_Row = Shared_DatabaseRow | undefined;

export type Tests_Lib_NoticeUuidMigration_Rows = Shared_DatabaseRows;

export type Tests_Lib_NoticeUuidMigration_String = string;

export type Tests_Lib_NoticeUuidMigration_UuidRegex = RegExp;

export type Tests_Lib_NoticeUuidMigration_Latest = Shared_NoticeVersion | null;

export type Tests_Lib_NoticeUuidMigration_Versions = Shared_NoticeVersions;

export type Tests_Lib_NoticeUuidMigration_AckStatuses = Shared_NoticeAcknowledgmentStatuses;

export type Tests_Lib_NoticeUuidMigration_ChainResult = {
  checkedCount: number;
  valid: boolean;
};
