import BetterSqlite3 from 'better-sqlite3';

import type {
  Lib_Database_Runner_All_Parameters,
  Lib_Database_Runner_All_Returns,
  Lib_Database_Runner_All_Row,
  Lib_Database_Runner_All_Sql,
  Lib_Database_Runner_BackupTo_DestinationPath,
  Lib_Database_Runner_BackupTo_Returns,
  Lib_Database_Runner_Close_Returns,
  Lib_Database_Runner_Constructor_FilePath,
  Lib_Database_Runner_Constructor_Options,
  Lib_Database_Runner_Database,
  Lib_Database_Runner_DefineFunction_Implementation,
  Lib_Database_Runner_DefineFunction_Name,
  Lib_Database_Runner_DefineFunction_Returns,
  Lib_Database_Runner_Exec_Returns,
  Lib_Database_Runner_Exec_Sql,
  Lib_Database_Runner_Get_Parameters,
  Lib_Database_Runner_Get_Returns,
  Lib_Database_Runner_Get_Row,
  Lib_Database_Runner_Get_Sql,
  Lib_Database_Runner_QuickCheck_Returns,
  Lib_Database_Runner_QuickCheck_Rows,
  Lib_Database_Runner_Run_Parameters,
  Lib_Database_Runner_Run_Returns,
  Lib_Database_Runner_Run_Sql,
  Lib_Database_Runner_SqliteVersion_Returns,
  Lib_Database_Runner_SqliteVersion_Row,
  Lib_Database_Runner_SqliteVersion_Version,
  Lib_Database_Runner_Transaction_Returns,
  Lib_Database_Runner_Transaction_Work,
  Lib_Database_Runner_Vacuum_Returns,
  Lib_Database_Runner_VacuumInto_DestinationPath,
  Lib_Database_Runner_VacuumInto_Returns,
  Lib_Database_Runner_WalCheckpointTruncate_Returns,
} from '../types/lib/database.d.ts';

/**
 * Lib - Database.
 *
 * The only module that talks to better-sqlite3. Everything else goes through
 * this adapter, so the underlying SQLite driver stays isolated in one place.
 *
 * @since 1.0.0
 */
export class Runner {
  /**
   * Lib - Database - Database.
   *
   * Owns one synchronous SQLite connection for the life of the instance.
   * Statements run one at a time, which suits a single app container.
   *
   * @private
   *
   * @since 1.0.0
   */
  readonly #database: Lib_Database_Runner_Database;

  /**
   * Lib - Database - Constructor.
   *
   * Opens the file and applies the settings every database file uses: write-ahead
   * logging, full syncs, a five-second wait on locks, enforced foreign keys, and
   * an untrusted schema. Closes the file again if a setting fails.
   *
   * @param {Lib_Database_Runner_Constructor_FilePath} filePath  - File path.
   * @param {Lib_Database_Runner_Constructor_Options}  [options] - Options.
   *
   * @since 1.0.0
   */
  public constructor(filePath: Lib_Database_Runner_Constructor_FilePath, options?: Lib_Database_Runner_Constructor_Options) {
    this.#database = new BetterSqlite3(filePath);

    try {
      this.#database.exec('PRAGMA busy_timeout = 5000;');

      this.#database.exec('PRAGMA journal_mode = WAL;');

      this.#database.exec('PRAGMA synchronous = FULL;');

      this.#database.exec('PRAGMA foreign_keys = ON;');

      // Views, triggers, and other SQL stored in a file, such as a restored copy, may not call app functions.
      this.#database.exec('PRAGMA trusted_schema = OFF;');

      if (options !== undefined && options['secureDelete'] === true) {
        this.#database.exec('PRAGMA secure_delete = ON;');
      }
    } catch (error) {
      this.#database.close();

      throw error;
    }

    return;
  }

  /**
   * Lib - Database - All.
   *
   * Runs a query with bound parameters and returns every row. Values always
   * travel as parameters, never inside the SQL text.
   *
   * @param {Lib_Database_Runner_All_Sql}        sql        - Sql.
   * @param {Lib_Database_Runner_All_Parameters} parameters - Parameters.
   *
   * @returns {Lib_Database_Runner_All_Returns}
   *
   * @since 1.0.0
   */
  public all(sql: Lib_Database_Runner_All_Sql, parameters: Lib_Database_Runner_All_Parameters): Lib_Database_Runner_All_Returns {
    return this.#database.prepare<Lib_Database_Runner_All_Parameters, Lib_Database_Runner_All_Row>(sql).all(...parameters);
  }

  /**
   * Lib - Database - Backup To.
   *
   * Copies the open database to another file with SQLite's online backup and
   * returns the total number of pages copied.
   *
   * @param {Lib_Database_Runner_BackupTo_DestinationPath} destinationPath - Destination path.
   *
   * @returns {Lib_Database_Runner_BackupTo_Returns}
   *
   * @since 1.0.0
   */
  public async backupTo(destinationPath: Lib_Database_Runner_BackupTo_DestinationPath): Lib_Database_Runner_BackupTo_Returns {
    return (await this.#database.backup(destinationPath))['totalPages'];
  }

  /**
   * Lib - Database - Close.
   *
   * Closes the connection if it is still open so the file and its write-ahead
   * log can be moved or removed. Calling close more than once is a no-op.
   *
   * @returns {Lib_Database_Runner_Close_Returns}
   *
   * @since 1.0.0
   */
  public close(): Lib_Database_Runner_Close_Returns {
    if (this.#database.open === true) {
      this.#database.close();
    }

    return;
  }

  /**
   * Lib - Database - Define Function.
   *
   * Registers a one-argument JavaScript function that SQL statements on this
   * connection can call by name. Only direct calls work, never stored views
   * or triggers.
   *
   * @param {Lib_Database_Runner_DefineFunction_Name}           name           - Name.
   * @param {Lib_Database_Runner_DefineFunction_Implementation} implementation - Implementation.
   *
   * @returns {Lib_Database_Runner_DefineFunction_Returns}
   *
   * @since 1.0.0
   */
  public defineFunction(name: Lib_Database_Runner_DefineFunction_Name, implementation: Lib_Database_Runner_DefineFunction_Implementation): Lib_Database_Runner_DefineFunction_Returns {
    this.#database.function(name, { directOnly: true }, implementation);

    return;
  }

  /**
   * Lib - Database - Exec.
   *
   * Runs SQL without parameters, such as a schema change. Never pass values
   * here; use the statement methods with parameters instead.
   *
   * @param {Lib_Database_Runner_Exec_Sql} sql - Sql.
   *
   * @returns {Lib_Database_Runner_Exec_Returns}
   *
   * @since 1.0.0
   */
  public exec(sql: Lib_Database_Runner_Exec_Sql): Lib_Database_Runner_Exec_Returns {
    this.#database.exec(sql);

    return;
  }

  /**
   * Lib - Database - Get.
   *
   * Runs a query with bound parameters and returns the first row, or
   * undefined when nothing matches.
   *
   * @param {Lib_Database_Runner_Get_Sql}        sql        - Sql.
   * @param {Lib_Database_Runner_Get_Parameters} parameters - Parameters.
   *
   * @returns {Lib_Database_Runner_Get_Returns}
   *
   * @since 1.0.0
   */
  public get(sql: Lib_Database_Runner_Get_Sql, parameters: Lib_Database_Runner_Get_Parameters): Lib_Database_Runner_Get_Returns {
    return this.#database.prepare<Lib_Database_Runner_Get_Parameters, Lib_Database_Runner_Get_Row>(sql).get(...parameters);
  }

  /**
   * Lib - Database - Quick Check.
   *
   * Runs SQLite's PRAGMA quick_check and returns each diagnostic line so the
   * weekly integrity check can detect corruption cleanly.
   *
   * @returns {Lib_Database_Runner_QuickCheck_Returns}
   *
   * @since 1.0.0
   */
  public quickCheck(): Lib_Database_Runner_QuickCheck_Returns {
    const rows: Lib_Database_Runner_QuickCheck_Rows = this.all('PRAGMA quick_check;', []);

    return rows.map((row) => String(row['quick_check'] ?? 'unknown'));
  }

  /**
   * Lib - Database - Run.
   *
   * Runs a change with bound parameters and reports how many rows changed
   * and the last inserted row id.
   *
   * @param {Lib_Database_Runner_Run_Sql}        sql        - Sql.
   * @param {Lib_Database_Runner_Run_Parameters} parameters - Parameters.
   *
   * @returns {Lib_Database_Runner_Run_Returns}
   *
   * @since 1.0.0
   */
  public run(sql: Lib_Database_Runner_Run_Sql, parameters: Lib_Database_Runner_Run_Parameters): Lib_Database_Runner_Run_Returns {
    return this.#database.prepare<Lib_Database_Runner_Run_Parameters>(sql).run(...parameters);
  }

  /**
   * Lib - Database - Sqlite Version.
   *
   * Reads the SQLite library version bundled with better-sqlite3, for the
   * self-test and the System page.
   *
   * @returns {Lib_Database_Runner_SqliteVersion_Returns}
   *
   * @since 1.0.0
   */
  public sqliteVersion(): Lib_Database_Runner_SqliteVersion_Returns {
    const row: Lib_Database_Runner_SqliteVersion_Row = this.get('SELECT sqlite_version() AS version;', []);
    const version: Lib_Database_Runner_SqliteVersion_Version = (row === undefined) ? undefined : row['version'];

    if (typeof version !== 'string') {
      throw new Error('SQLite did not report its version.');
    }

    return version;
  }

  /**
   * Lib - Database - Transaction.
   *
   * Wraps a sequence of synchronous SQLite statements in BEGIN IMMEDIATE and
   * COMMIT, rolling back cleanly when any statement throws.
   *
   * @param {Lib_Database_Runner_Transaction_Work} work - Work.
   *
   * @returns {Lib_Database_Runner_Transaction_Returns}
   *
   * @since 1.0.0
   */
  public transaction<Result>(work: Lib_Database_Runner_Transaction_Work<Result>): Lib_Database_Runner_Transaction_Returns<Result> {
    this.#database.exec('BEGIN IMMEDIATE;');

    try {
      const result: Result = work();

      this.#database.exec('COMMIT;');

      return result;
    } catch (error) {
      this.#database.exec('ROLLBACK;');

      throw error;
    }
  }

  /**
   * Lib - Database - Vacuum.
   *
   * Rebuilds the database file in place to reclaim free pages after bulk
   * evidence deletion or retention cleanup.
   *
   * @returns {Lib_Database_Runner_Vacuum_Returns}
   *
   * @since 1.0.0
   */
  public vacuum(): Lib_Database_Runner_Vacuum_Returns {
    this.#database.exec('VACUUM;');

    return;
  }

  /**
   * Lib - Database - Vacuum Into.
   *
   * Writes a compact, standalone backup copy of the database using SQLite's
   * VACUUM INTO with a bound destination path parameter.
   *
   * @param {Lib_Database_Runner_VacuumInto_DestinationPath} destinationPath - Destination path.
   *
   * @returns {Lib_Database_Runner_VacuumInto_Returns}
   *
   * @since 1.0.0
   */
  public vacuumInto(destinationPath: Lib_Database_Runner_VacuumInto_DestinationPath): Lib_Database_Runner_VacuumInto_Returns {
    this.run('VACUUM INTO ?;', [destinationPath]);

    return;
  }

  /**
   * Lib - Database - Wal Checkpoint Truncate.
   *
   * Flushes and truncates the write-ahead log so deleted evidence pages do
   * not linger in the -wal sidecar file.
   *
   * @returns {Lib_Database_Runner_WalCheckpointTruncate_Returns}
   *
   * @since 1.0.0
   */
  public walCheckpointTruncate(): Lib_Database_Runner_WalCheckpointTruncate_Returns {
    this.#database.exec('PRAGMA wal_checkpoint(TRUNCATE);');

    return;
  }
}
