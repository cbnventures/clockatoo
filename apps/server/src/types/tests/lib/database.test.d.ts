import type { Runner as Database } from '../../../lib/database.js';
import type {
  Lib_Database_Runner_All_Returns,
  Lib_Database_Runner_BackupTo_Returns,
  Lib_Database_Runner_Get_Returns,
  Lib_Database_Runner_Run_Returns,
} from '../../lib/database.d.ts';
import type { Shared_DatabaseColumnValue } from '../../shared.d.ts';

/**
 * Tests - Lib - Database - Runner.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Database_Runner_Directory = string;

export type Tests_Lib_Database_Runner_Databases = Database[];

/**
 * Tests - Lib - Database - Runner - Allows Closing A Database More Than Once.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Database_Runner_AllowsClosingADatabaseMoreThanOnce_Database = Database;

/**
 * Tests - Lib - Database - Runner - Calls A Custom Function From SQL.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Database_Runner_CallsACustomFunctionFromSql_Database = Database;

export type Tests_Lib_Database_Runner_CallsACustomFunctionFromSql_Row = Lib_Database_Runner_Get_Returns;

/**
 * Tests - Lib - Database - Runner - Commits And Rolls Back Transactions Atomically.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Database_Runner_CommitsAndRollsBackTransactionsAtomically_Database = Database;

export type Tests_Lib_Database_Runner_CommitsAndRollsBackTransactionsAtomically_Rows = Lib_Database_Runner_All_Returns;

/**
 * Tests - Lib - Database - Runner - Copies The Database With The Backup API.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Database_Runner_CopiesTheDatabaseWithTheBackupApi_Database = Database;

export type Tests_Lib_Database_Runner_CopiesTheDatabaseWithTheBackupApi_Pages = Awaited<Lib_Database_Runner_BackupTo_Returns>;

export type Tests_Lib_Database_Runner_CopiesTheDatabaseWithTheBackupApi_Copy = Database;

export type Tests_Lib_Database_Runner_CopiesTheDatabaseWithTheBackupApi_Rows = Lib_Database_Runner_All_Returns;

/**
 * Tests - Lib - Database - Runner - Enables Secure Delete When Requested.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Database_Runner_EnablesSecureDeleteWhenRequested_Database = Database;

export type Tests_Lib_Database_Runner_EnablesSecureDeleteWhenRequested_SecureDelete = Lib_Database_Runner_Get_Returns;

/**
 * Tests - Lib - Database - Runner - Enforces Foreign Keys.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Database_Runner_EnforcesForeignKeys_Database = Database;

/**
 * Tests - Lib - Database - Runner - Keeps Custom Functions Out Of Views And Triggers.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Database_Runner_KeepsCustomFunctionsOutOfViewsAndTriggers_Database = Database;

/**
 * Tests - Lib - Database - Runner - Open.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Database_Runner_Open_FileName = string;

export type Tests_Lib_Database_Runner_Open_Returns = Database;

export type Tests_Lib_Database_Runner_Open = (fileName: Tests_Lib_Database_Runner_Open_FileName) => Tests_Lib_Database_Runner_Open_Returns;

export type Tests_Lib_Database_Runner_Open_Database = Database;

/**
 * Tests - Lib - Database - Runner - Opens A File With The Settings Every Database Uses.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_Database = Database;

export type Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_JournalMode = Lib_Database_Runner_Get_Returns;

export type Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_ForeignKeys = Lib_Database_Runner_Get_Returns;

export type Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_Synchronous = Lib_Database_Runner_Get_Returns;

export type Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_BusyTimeout = Lib_Database_Runner_Get_Returns;

export type Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_TrustedSchema = Lib_Database_Runner_Get_Returns;

/**
 * Tests - Lib - Database - Runner - Refuses A File That Is Not A SQLite Database.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Database_Runner_RefusesAFileThatIsNotASqliteDatabase_FilePath = string;

/**
 * Tests - Lib - Database - Runner - Reports The SQLite Version.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Database_Runner_ReportsTheSqliteVersion_Database = Database;

export type Tests_Lib_Database_Runner_ReportsTheSqliteVersion_Parts = string[];

/**
 * Tests - Lib - Database - Runner - Runs Statements With Bound Parameters.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Database_Runner_RunsStatementsWithBoundParameters_Database = Database;

export type Tests_Lib_Database_Runner_RunsStatementsWithBoundParameters_Result = Lib_Database_Runner_Run_Returns;

export type Tests_Lib_Database_Runner_RunsStatementsWithBoundParameters_Row = Lib_Database_Runner_Get_Returns;

export type Tests_Lib_Database_Runner_RunsStatementsWithBoundParameters_Rows = Lib_Database_Runner_All_Returns;

/**
 * Tests - Lib - Database - Runner - Runs Quick Check Vacuum Into And Checkpoint.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Database_Runner_RunsQuickCheckVacuumIntoAndCheckpoint_Database = Database;

export type Tests_Lib_Database_Runner_RunsQuickCheckVacuumIntoAndCheckpoint_Check = string[];

export type Tests_Lib_Database_Runner_RunsQuickCheckVacuumIntoAndCheckpoint_BackupPath = string;

export type Tests_Lib_Database_Runner_RunsQuickCheckVacuumIntoAndCheckpoint_Copy = Database;

export type Tests_Lib_Database_Runner_RunsQuickCheckVacuumIntoAndCheckpoint_Rows = Lib_Database_Runner_All_Returns;

/**
 * Tests - Lib - Database - Runner - Stores And Reads Binary Blobs In A Strict Table.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_Database = Database;

export type Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_Payload = Buffer;

export type Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_Row = Lib_Database_Runner_Get_Returns;

export type Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_Photo = Shared_DatabaseColumnValue | undefined;

export type Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_VacuumPath = string;

export type Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_Copy = Database;

export type Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_CopyRow = Lib_Database_Runner_Get_Returns;

export type Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_CopyPhoto = Shared_DatabaseColumnValue | undefined;
