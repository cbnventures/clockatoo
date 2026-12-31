import type { Runner as Database } from '../lib/database.js';
import type {
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_QrSymbol,
  Shared_ReencodedPhoto,
  Shared_SelftestCheck,
  Shared_SelftestChecks,
  Shared_SelftestEnvironment,
  Shared_SelftestReport,
  Shared_SelftestReport_Result,
  Shared_SelftestReport_Results,
} from './shared.d.ts';

/**
 * Selftest - Check Database.
 *
 * @since 1.0.0
 */
export type Selftest_CheckDatabase_Returns = Promise<string>;

export type Selftest_CheckDatabase_Directory = string;

export type Selftest_CheckDatabase_BackupPath = string;

export type Selftest_CheckDatabase_Version = string;

export type Selftest_CheckDatabase_Database = Database;

export type Selftest_CheckDatabase_JournalMode = Shared_DatabaseRow | undefined;

export type Selftest_CheckDatabase_Doubled = Shared_DatabaseRow | undefined;

export type Selftest_CheckDatabase_Copy = Database;

export type Selftest_CheckDatabase_Rows = Shared_DatabaseRows;

/**
 * Selftest - Check Pdf.
 *
 * @since 1.0.0
 */
export type Selftest_CheckPdf_Returns = Promise<string>;

export type Selftest_CheckPdf_Pdf = Buffer;

export type Selftest_CheckPdf_Text = string;

export type Selftest_CheckPdf_Pages = number;

/**
 * Selftest - Check Photo.
 *
 * @since 1.0.0
 */
export type Selftest_CheckPhoto_Returns = string;

export type Selftest_CheckPhoto_Upload = Buffer;

export type Selftest_CheckPhoto_Duration = number;

export type Selftest_CheckPhoto_Durations = Selftest_CheckPhoto_Duration[];

export type Selftest_CheckPhoto_Photo = Shared_ReencodedPhoto | undefined;

export type Selftest_CheckPhoto_StartedAt = number;

export type Selftest_CheckPhoto_Average = number;

/**
 * Selftest - Check Qr Code.
 *
 * @since 1.0.0
 */
export type Selftest_CheckQrCode_Returns = Promise<string>;

export type Selftest_CheckQrCode_Address = string;

export type Selftest_CheckQrCode_Svg = string;

export type Selftest_CheckQrCode_Symbol = Shared_QrSymbol;

/**
 * Selftest - Check Spreadsheet.
 *
 * @since 1.0.0
 */
export type Selftest_CheckSpreadsheet_Returns = Promise<string>;

export type Selftest_CheckSpreadsheet_Xlsx = Buffer;

/**
 * Selftest - Format Report.
 *
 * @since 1.0.0
 */
export type Selftest_FormatReport_Report = Shared_SelftestReport;

export type Selftest_FormatReport_Environment = Shared_SelftestEnvironment;

export type Selftest_FormatReport_Returns = string;

export type Selftest_FormatReport_NameWidth = number;

export type Selftest_FormatReport_Line = string;

export type Selftest_FormatReport_Lines = Selftest_FormatReport_Line[];

export type Selftest_FormatReport_Status = 'Passed' | 'Failed';

export type Selftest_FormatReport_Summary = string;

/**
 * Selftest - Rejects Orphan Punch.
 *
 * @since 1.0.0
 */
export type Selftest_RejectsOrphanPunch_Database = Database;

export type Selftest_RejectsOrphanPunch_Returns = boolean;

/**
 * Selftest - Run Check.
 *
 * @since 1.0.0
 */
export type Selftest_RunCheck_Check = Shared_SelftestCheck;

export type Selftest_RunCheck_Returns = Promise<Shared_SelftestReport_Result>;

export type Selftest_RunCheck_StartedAt = number;

export type Selftest_RunCheck_Detail = string;

/**
 * Selftest - Run Selftest.
 *
 * @since 1.0.0
 */
export type Selftest_RunSelftest_Checks = Shared_SelftestChecks;

export type Selftest_RunSelftest_Returns = Promise<Shared_SelftestReport>;

export type Selftest_RunSelftest_Results = Shared_SelftestReport_Results;

/**
 * Selftest - Checks.
 *
 * @since 1.0.0
 */
export type Selftest_SelftestChecks = Shared_SelftestChecks;
