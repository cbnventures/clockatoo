import {
  mkdtemp,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { Runner as Database } from '../../lib/database.js';

import type {
  Tests_Lib_Database_Runner_AllowsClosingADatabaseMoreThanOnce_Database,
  Tests_Lib_Database_Runner_CallsACustomFunctionFromSql_Database,
  Tests_Lib_Database_Runner_CallsACustomFunctionFromSql_Row,
  Tests_Lib_Database_Runner_CommitsAndRollsBackTransactionsAtomically_Database,
  Tests_Lib_Database_Runner_CommitsAndRollsBackTransactionsAtomically_Rows,
  Tests_Lib_Database_Runner_CopiesTheDatabaseWithTheBackupApi_Copy,
  Tests_Lib_Database_Runner_CopiesTheDatabaseWithTheBackupApi_Database,
  Tests_Lib_Database_Runner_CopiesTheDatabaseWithTheBackupApi_Pages,
  Tests_Lib_Database_Runner_CopiesTheDatabaseWithTheBackupApi_Rows,
  Tests_Lib_Database_Runner_Databases,
  Tests_Lib_Database_Runner_Directory,
  Tests_Lib_Database_Runner_EnablesSecureDeleteWhenRequested_Database,
  Tests_Lib_Database_Runner_EnablesSecureDeleteWhenRequested_SecureDelete,
  Tests_Lib_Database_Runner_EnforcesForeignKeys_Database,
  Tests_Lib_Database_Runner_KeepsCustomFunctionsOutOfViewsAndTriggers_Database,
  Tests_Lib_Database_Runner_Open,
  Tests_Lib_Database_Runner_Open_Database,
  Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_BusyTimeout,
  Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_Database,
  Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_ForeignKeys,
  Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_JournalMode,
  Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_Synchronous,
  Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_TrustedSchema,
  Tests_Lib_Database_Runner_RefusesAFileThatIsNotASqliteDatabase_FilePath,
  Tests_Lib_Database_Runner_ReportsTheSqliteVersion_Database,
  Tests_Lib_Database_Runner_ReportsTheSqliteVersion_Parts,
  Tests_Lib_Database_Runner_RunsQuickCheckVacuumIntoAndCheckpoint_BackupPath,
  Tests_Lib_Database_Runner_RunsQuickCheckVacuumIntoAndCheckpoint_Check,
  Tests_Lib_Database_Runner_RunsQuickCheckVacuumIntoAndCheckpoint_Copy,
  Tests_Lib_Database_Runner_RunsQuickCheckVacuumIntoAndCheckpoint_Database,
  Tests_Lib_Database_Runner_RunsQuickCheckVacuumIntoAndCheckpoint_Rows,
  Tests_Lib_Database_Runner_RunsStatementsWithBoundParameters_Database,
  Tests_Lib_Database_Runner_RunsStatementsWithBoundParameters_Result,
  Tests_Lib_Database_Runner_RunsStatementsWithBoundParameters_Row,
  Tests_Lib_Database_Runner_RunsStatementsWithBoundParameters_Rows,
  Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_Copy,
  Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_CopyPhoto,
  Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_CopyRow,
  Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_Database,
  Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_Payload,
  Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_Photo,
  Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_Row,
  Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_VacuumPath,
} from '../../types/tests/lib/database.test.d.ts';

/**
 * Tests - Lib - Database - Runner.
 *
 * Opens real SQLite files in a fresh temporary folder per test and checks
 * the settings, statements, and backup copies the app relies on.
 *
 * @since 1.0.0
 */
describe('Runner', () => {
  let directory: Tests_Lib_Database_Runner_Directory = '';
  let databases: Tests_Lib_Database_Runner_Databases = [];

  /**
   * Tests - Lib - Database - Open.
   *
   * Opens a file in the test folder and remembers the handle, so it is closed
   * after the test even when an assertion fails first.
   *
   * @param {Tests_Lib_Database_Runner_Open_FileName} fileName - File name.
   *
   * @returns {Tests_Lib_Database_Runner_Open_Returns}
   *
   * @since 1.0.0
   */
  const open: Tests_Lib_Database_Runner_Open = (fileName) => {
    const database: Tests_Lib_Database_Runner_Open_Database = new Database(join(directory, fileName));

    databases.push(database);

    return database;
  };

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-database-test-'));

    return;
  });

  afterEach(async () => {
    for (const database of databases) {
      database.close();
    }

    databases = [];

    await rm(directory, {
      force: true,
      recursive: true,
    });

    return;
  });

  it('opens a file with the settings every database uses', () => {
    const database: Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_Database = open('records.sqlite');
    const journalMode: Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_JournalMode = database.get('PRAGMA journal_mode;', []);
    const foreignKeys: Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_ForeignKeys = database.get('PRAGMA foreign_keys;', []);
    const synchronous: Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_Synchronous = database.get('PRAGMA synchronous;', []);
    const busyTimeout: Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_BusyTimeout = database.get('PRAGMA busy_timeout;', []);
    const trustedSchema: Tests_Lib_Database_Runner_OpensAFileWithTheSettingsEveryDatabaseUses_TrustedSchema = database.get('PRAGMA trusted_schema;', []);

    expect(journalMode).toEqual({ journal_mode: 'wal' });

    expect(foreignKeys).toEqual({ foreign_keys: 1 });

    expect(synchronous).toEqual({ synchronous: 2 });

    expect(busyTimeout).toEqual({ timeout: 5000 });

    expect(trustedSchema).toEqual({ trusted_schema: 0 });

    return;
  });

  it('refuses a file that is not a SQLite database', async () => {
    const filePath: Tests_Lib_Database_Runner_RefusesAFileThatIsNotASqliteDatabase_FilePath = join(directory, 'notes.txt');

    await writeFile(filePath, 'These are notes, not a database.\n'.repeat(40));

    expect(() => new Database(filePath)).toThrow('file is not a database');

    return;
  });

  it('runs statements with bound parameters', () => {
    const database: Tests_Lib_Database_Runner_RunsStatementsWithBoundParameters_Database = open('records.sqlite');

    database.exec('CREATE TABLE people (id INTEGER PRIMARY KEY, display_name TEXT NOT NULL);');

    const result: Tests_Lib_Database_Runner_RunsStatementsWithBoundParameters_Result = database.run('INSERT INTO people (display_name) VALUES (?);', ['José Núñez']);
    const row: Tests_Lib_Database_Runner_RunsStatementsWithBoundParameters_Row = database.get('SELECT id, display_name FROM people WHERE id = ?;', [1]);
    const rows: Tests_Lib_Database_Runner_RunsStatementsWithBoundParameters_Rows = database.all('SELECT display_name FROM people ORDER BY id;', []);

    expect(result).toEqual({
      changes: 1,
      lastInsertRowid: 1,
    });

    expect(row).toEqual({
      display_name: 'José Núñez',
      id: 1,
    });

    expect(rows).toEqual([{ display_name: 'José Núñez' }]);

    return;
  });

  it('enforces foreign keys', () => {
    const database: Tests_Lib_Database_Runner_EnforcesForeignKeys_Database = open('records.sqlite');

    database.exec('CREATE TABLE people (id INTEGER PRIMARY KEY);');

    database.exec('CREATE TABLE punches (id INTEGER PRIMARY KEY, person_id INTEGER NOT NULL REFERENCES people (id));');

    expect(() => database.run('INSERT INTO punches (person_id) VALUES (?);', [99])).toThrow('FOREIGN KEY constraint failed');

    return;
  });

  it('calls a custom function from SQL', () => {
    const database: Tests_Lib_Database_Runner_CallsACustomFunctionFromSql_Database = open('records.sqlite');

    database.defineFunction('double_it', (value) => Number(value) * 2);

    const row: Tests_Lib_Database_Runner_CallsACustomFunctionFromSql_Row = database.get('SELECT double_it(?) AS value;', [21]);

    expect(row).toEqual({ value: 42 });

    return;
  });

  it('keeps custom functions out of views and triggers', () => {
    const database: Tests_Lib_Database_Runner_KeepsCustomFunctionsOutOfViewsAndTriggers_Database = open('records.sqlite');

    database.defineFunction('double_it', (value) => Number(value) * 2);

    database.exec('CREATE VIEW doubled AS SELECT double_it(21) AS value;');

    expect(() => database.get('SELECT value FROM doubled;', [])).toThrow('unsafe use of double_it()');

    return;
  });

  it('copies the database with the backup API', async () => {
    const database: Tests_Lib_Database_Runner_CopiesTheDatabaseWithTheBackupApi_Database = open('records.sqlite');

    database.exec('CREATE TABLE people (id INTEGER PRIMARY KEY, display_name TEXT NOT NULL);');

    database.run('INSERT INTO people (display_name) VALUES (?);', ['Ada Lovelace']);

    const pages: Tests_Lib_Database_Runner_CopiesTheDatabaseWithTheBackupApi_Pages = await database.backupTo(join(directory, 'records-copy.sqlite'));
    const copy: Tests_Lib_Database_Runner_CopiesTheDatabaseWithTheBackupApi_Copy = open('records-copy.sqlite');
    const rows: Tests_Lib_Database_Runner_CopiesTheDatabaseWithTheBackupApi_Rows = copy.all('SELECT display_name FROM people;', []);

    expect(pages).toBeGreaterThan(0);

    expect(rows).toEqual([{ display_name: 'Ada Lovelace' }]);

    return;
  });

  it('reports the SQLite version', () => {
    const database: Tests_Lib_Database_Runner_ReportsTheSqliteVersion_Database = open('records.sqlite');
    const parts: Tests_Lib_Database_Runner_ReportsTheSqliteVersion_Parts = database.sqliteVersion().split('.');

    expect(parts.length).toBe(3);

    expect(parts.every((part) => Number.isInteger(Number(part)) === true)).toBe(true);

    return;
  });

  it('enables secure delete when requested', () => {
    const database: Tests_Lib_Database_Runner_EnablesSecureDeleteWhenRequested_Database = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    databases.push(database);

    const secureDelete: Tests_Lib_Database_Runner_EnablesSecureDeleteWhenRequested_SecureDelete = database.get('PRAGMA secure_delete;', []);

    expect(secureDelete).toEqual({ secure_delete: 1 });

    return;
  });

  it('commits and rolls back transactions atomically', () => {
    const database: Tests_Lib_Database_Runner_CommitsAndRollsBackTransactionsAtomically_Database = open('records.sqlite');

    database.exec('CREATE TABLE items (id INTEGER PRIMARY KEY, label TEXT NOT NULL);');

    database.transaction(() => {
      database.run('INSERT INTO items (label) VALUES (?);', ['kept']);

      return;
    });

    expect(() => {
      database.transaction(() => {
        database.run('INSERT INTO items (label) VALUES (?);', ['discarded']);

        if (directory.length > 0) {
          throw new Error('rollback test');
        }

        return;
      });

      return;
    }).toThrow('rollback test');

    const rows: Tests_Lib_Database_Runner_CommitsAndRollsBackTransactionsAtomically_Rows = database.all('SELECT label FROM items ORDER BY id;', []);

    expect(rows).toEqual([{ label: 'kept' }]);

    return;
  });

  it('stores and reads binary blobs in a strict table', () => {
    const database: Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_Database = open('evidence.sqlite');
    const payload: Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_Payload = Buffer.from('ffd8ffe000104a46', 'hex');

    database.exec('CREATE TABLE blobs (id INTEGER PRIMARY KEY, photo BLOB NOT NULL) STRICT;');

    database.run('INSERT INTO blobs (id, photo) VALUES (?, ?);', [
      1,
      payload,
    ]);

    const row: Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_Row = database.get('SELECT photo FROM blobs WHERE id = ?;', [1]);
    const photo: Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_Photo = (row === undefined) ? undefined : row['photo'];

    expect(photo).toBeInstanceOf(Uint8Array);

    expect(photo instanceof Uint8Array && Buffer.from(photo).equals(payload)).toBe(true);

    const vacuumPath: Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_VacuumPath = join(directory, 'evidence-vacuum.sqlite');

    database.run('VACUUM INTO ?;', [vacuumPath]);

    const copy: Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_Copy = open('evidence-vacuum.sqlite');
    const copyRow: Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_CopyRow = copy.get('SELECT photo FROM blobs WHERE id = ?;', [1]);
    const copyPhoto: Tests_Lib_Database_Runner_StoresAndReadsBinaryBlobsInAStrictTable_CopyPhoto = (copyRow === undefined) ? undefined : copyRow['photo'];

    expect(copyPhoto).toBeInstanceOf(Uint8Array);

    expect(copyPhoto instanceof Uint8Array && Buffer.from(copyPhoto).equals(payload)).toBe(true);

    return;
  });

  it('allows closing a database more than once', () => {
    const database: Tests_Lib_Database_Runner_AllowsClosingADatabaseMoreThanOnce_Database = open('closeable.sqlite');

    database.close();

    expect(() => database.close()).not.toThrow();

    return;
  });

  it('runs quick check vacuum into and checkpoint', () => {
    const database: Tests_Lib_Database_Runner_RunsQuickCheckVacuumIntoAndCheckpoint_Database = open('maintenance.sqlite');

    database.exec('CREATE TABLE notes (id INTEGER PRIMARY KEY, body TEXT NOT NULL);');

    database.run('INSERT INTO notes (body) VALUES (?);', ['backup-check']);

    const check: Tests_Lib_Database_Runner_RunsQuickCheckVacuumIntoAndCheckpoint_Check = database.quickCheck();

    expect(check).toEqual(['ok']);

    const backupPath: Tests_Lib_Database_Runner_RunsQuickCheckVacuumIntoAndCheckpoint_BackupPath = join(directory, 'snapshot.sqlite');

    database.vacuumInto(backupPath);

    database.walCheckpointTruncate();

    database.vacuum();

    const copy: Tests_Lib_Database_Runner_RunsQuickCheckVacuumIntoAndCheckpoint_Copy = open('snapshot.sqlite');
    const rows: Tests_Lib_Database_Runner_RunsQuickCheckVacuumIntoAndCheckpoint_Rows = copy.all('SELECT body FROM notes ORDER BY id;', []);

    expect(rows).toEqual([{ body: 'backup-check' }]);

    return;
  });

  return;
});
