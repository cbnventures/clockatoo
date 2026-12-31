import type BetterSqlite3 from 'better-sqlite3';

import type {
  Shared_DatabaseColumnValue,
  Shared_DatabaseInputValue,
  Shared_DatabaseOptions,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
} from '../shared.d.ts';

/**
 * Lib - Database - Runner.
 *
 * @since 1.0.0
 */
export type Lib_Database_Runner_Database = BetterSqlite3.Database;

/**
 * Lib - Database - Runner - All.
 *
 * @since 1.0.0
 */
export type Lib_Database_Runner_All_Sql = string;

export type Lib_Database_Runner_All_Parameter = Shared_DatabaseInputValue;

export type Lib_Database_Runner_All_Parameters = Lib_Database_Runner_All_Parameter[];

export type Lib_Database_Runner_All_Row = Shared_DatabaseRow;

export type Lib_Database_Runner_All_Returns = Shared_DatabaseRows;

/**
 * Lib - Database - Runner - Backup To.
 *
 * @since 1.0.0
 */
export type Lib_Database_Runner_BackupTo_DestinationPath = string;

export type Lib_Database_Runner_BackupTo_Returns = Promise<number>;

/**
 * Lib - Database - Runner - Close.
 *
 * @since 1.0.0
 */
export type Lib_Database_Runner_Close_Returns = void;

/**
 * Lib - Database - Runner - Constructor.
 *
 * @since 1.0.0
 */
export type Lib_Database_Runner_Constructor_FilePath = string;

export type Lib_Database_Runner_Constructor_Options = Shared_DatabaseOptions;

/**
 * Lib - Database - Runner - Define Function.
 *
 * @since 1.0.0
 */
export type Lib_Database_Runner_DefineFunction_Name = string;

export type Lib_Database_Runner_DefineFunction_Implementation_Value = Shared_DatabaseColumnValue;

export type Lib_Database_Runner_DefineFunction_Implementation = (value: Lib_Database_Runner_DefineFunction_Implementation_Value) => Shared_DatabaseInputValue;

export type Lib_Database_Runner_DefineFunction_Returns = void;

/**
 * Lib - Database - Runner - Exec.
 *
 * @since 1.0.0
 */
export type Lib_Database_Runner_Exec_Sql = string;

export type Lib_Database_Runner_Exec_Returns = void;

/**
 * Lib - Database - Runner - Get.
 *
 * @since 1.0.0
 */
export type Lib_Database_Runner_Get_Sql = string;

export type Lib_Database_Runner_Get_Parameter = Shared_DatabaseInputValue;

export type Lib_Database_Runner_Get_Parameters = Lib_Database_Runner_Get_Parameter[];

export type Lib_Database_Runner_Get_Row = Shared_DatabaseRow;

export type Lib_Database_Runner_Get_Returns = Shared_DatabaseRow | undefined;

/**
 * Lib - Database - Runner - Quick Check.
 *
 * @since 1.0.0
 */
export type Lib_Database_Runner_QuickCheck_Row = Shared_DatabaseRow;

export type Lib_Database_Runner_QuickCheck_Rows = Lib_Database_Runner_QuickCheck_Row[];

export type Lib_Database_Runner_QuickCheck_Returns = string[];

/**
 * Lib - Database - Runner - Run.
 *
 * @since 1.0.0
 */
export type Lib_Database_Runner_Run_Sql = string;

export type Lib_Database_Runner_Run_Parameter = Shared_DatabaseInputValue;

export type Lib_Database_Runner_Run_Parameters = Lib_Database_Runner_Run_Parameter[];

export type Lib_Database_Runner_Run_Returns_Changes = number | bigint;

export type Lib_Database_Runner_Run_Returns_LastInsertRowid = number | bigint;

export type Lib_Database_Runner_Run_Returns = {
  changes: Lib_Database_Runner_Run_Returns_Changes;
  lastInsertRowid: Lib_Database_Runner_Run_Returns_LastInsertRowid;
};

/**
 * Lib - Database - Runner - Sqlite Version.
 *
 * @since 1.0.0
 */
export type Lib_Database_Runner_SqliteVersion_Returns = string;

export type Lib_Database_Runner_SqliteVersion_Row = Shared_DatabaseRow | undefined;

export type Lib_Database_Runner_SqliteVersion_Version = Shared_DatabaseColumnValue | undefined;

/**
 * Lib - Database - Runner - Transaction.
 *
 * @since 1.0.0
 */
export type Lib_Database_Runner_Transaction_Work<Result> = () => Result;

export type Lib_Database_Runner_Transaction_Returns<Result> = Result;

/**
 * Lib - Database - Runner - Vacuum.
 *
 * @since 1.0.0
 */
export type Lib_Database_Runner_Vacuum_Returns = void;

/**
 * Lib - Database - Runner - Vacuum Into.
 *
 * @since 1.0.0
 */
export type Lib_Database_Runner_VacuumInto_DestinationPath = string;

export type Lib_Database_Runner_VacuumInto_Returns = void;

/**
 * Lib - Database - Runner - Wal Checkpoint Truncate.
 *
 * @since 1.0.0
 */
export type Lib_Database_Runner_WalCheckpointTruncate_Returns = void;
