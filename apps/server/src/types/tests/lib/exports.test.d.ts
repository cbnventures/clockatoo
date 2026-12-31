import type { Unzipped } from 'fflate';

import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_ExportDownloadResult,
  Shared_ExportOverview,
  Shared_FakeClock,
  Shared_HistoryVerification,
  Shared_PersonSummary,
  Shared_TimeEntryRecord,
  Shared_UserSummary,
} from '../../shared.d.ts';

/**
 * Tests - Lib - Exports - Extract Pdf Text.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Exports_ExtractPdfText_Pdf = Buffer;

export type Tests_Lib_Exports_ExtractPdfText_Returns = string;

export type Tests_Lib_Exports_ExtractPdfText_MarkerStart = Buffer;

export type Tests_Lib_Exports_ExtractPdfText_MarkerEnd = Buffer;

export type Tests_Lib_Exports_ExtractPdfText_Parts = string[];

export type Tests_Lib_Exports_ExtractPdfText_Index = number;

export type Tests_Lib_Exports_ExtractPdfText_EndIndex = number;

export type Tests_Lib_Exports_ExtractPdfText_Slice = Buffer;

export type Tests_Lib_Exports_ExtractPdfText_StreamText = string;

export type Tests_Lib_Exports_ExtractPdfText_LineBuffer = string;

/**
 * Tests - Lib - Exports - Exports Engine.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Exports_ExportsEngine_Directory = string;

export type Tests_Lib_Exports_ExportsEngine_Clock = Shared_FakeClock;

export type Tests_Lib_Exports_ExportsEngine_Records = Database | undefined;

export type Tests_Lib_Exports_ExportsEngine_Db = Database;

export type Tests_Lib_Exports_ExportsEngine_Person = Shared_PersonSummary;

export type Tests_Lib_Exports_ExportsEngine_User = Shared_UserSummary;

export type Tests_Lib_Exports_ExportsEngine_Entry = Shared_TimeEntryRecord;

export type Tests_Lib_Exports_ExportsEngine_Number = number;

export type Tests_Lib_Exports_ExportsEngine_String = string;

export type Tests_Lib_Exports_ExportsEngine_Lines = string[];

export type Tests_Lib_Exports_ExportsEngine_Download = Shared_ExportDownloadResult;

export type Tests_Lib_Exports_ExportsEngine_Overview = Shared_ExportOverview;

export type Tests_Lib_Exports_ExportsEngine_Files = Unzipped;

export type Tests_Lib_Exports_ExportsEngine_Verification = Shared_HistoryVerification;
