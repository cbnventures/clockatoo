import type { Runner as Database } from '../../lib/database.js';
import type { Shared_Clock } from '../shared.d.ts';

/**
 * Lib - Schema - Apply Migrations.
 *
 * @since 1.0.0
 */
export type Lib_Schema_ApplyMigrations_Database = Database;

export type Lib_Schema_ApplyMigrations_Migration_Version = number;

export type Lib_Schema_ApplyMigrations_Migration_Sql = string | undefined;

export type Lib_Schema_ApplyMigrations_Migration_Run = ((database: Database) => void) | undefined;

export type Lib_Schema_ApplyMigrations_Migration_DisableForeignKeys = boolean | undefined;

export type Lib_Schema_ApplyMigrations_Migration = {
  disableForeignKeys?: Lib_Schema_ApplyMigrations_Migration_DisableForeignKeys;
  run?: Lib_Schema_ApplyMigrations_Migration_Run;
  sql?: Lib_Schema_ApplyMigrations_Migration_Sql;
  version: Lib_Schema_ApplyMigrations_Migration_Version;
};

export type Lib_Schema_ApplyMigrations_Migrations = Lib_Schema_ApplyMigrations_Migration[];

export type Lib_Schema_ApplyMigrations_Clock = Shared_Clock;

export type Lib_Schema_ApplyMigrations_MaxVersion = number | undefined;

export type Lib_Schema_ApplyMigrations_Returns = void;

export type Lib_Schema_ApplyMigrations_AppliedRows = Record<string, unknown>[];

export type Lib_Schema_ApplyMigrations_AppliedVersions = Set<number>;

export type Lib_Schema_ApplyMigrations_FkViolations = Record<string, unknown>[];

/**
 * Lib - Schema - Evidence Migrations.
 *
 * @since 1.0.0
 */
export type Lib_Schema_EvidenceMigrations_Item_Version = number;

export type Lib_Schema_EvidenceMigrations_Item_Sql = string;

export type Lib_Schema_EvidenceMigrations_Item = {
  sql: Lib_Schema_EvidenceMigrations_Item_Sql;
  version: Lib_Schema_EvidenceMigrations_Item_Version;
};

export type Lib_Schema_EvidenceMigrations = Lib_Schema_EvidenceMigrations_Item[];

/**
 * Lib - Schema - Migrate Evidence Database.
 *
 * @since 1.0.0
 */
export type Lib_Schema_MigrateEvidenceDatabase_Database = Database;

export type Lib_Schema_MigrateEvidenceDatabase_Clock = Shared_Clock;

export type Lib_Schema_MigrateEvidenceDatabase_Returns = void;

/**
 * Lib - Schema - Migrate Records Database.
 *
 * @since 1.0.0
 */
export type Lib_Schema_MigrateRecordsDatabase_Database = Database;

export type Lib_Schema_MigrateRecordsDatabase_Clock = Shared_Clock;

export type Lib_Schema_MigrateRecordsDatabase_MaxVersion = number | undefined;

export type Lib_Schema_MigrateRecordsDatabase_Returns = void;

/**
 * Lib - Schema - Records Migrations.
 *
 * @since 1.0.0
 */
export type Lib_Schema_RecordsMigrations_Item_DisableForeignKeys = boolean | undefined;

export type Lib_Schema_RecordsMigrations_Item_Version = number;

export type Lib_Schema_RecordsMigrations_Item_Run = ((database: Database) => void) | undefined;

export type Lib_Schema_RecordsMigrations_Item_Sql = string | undefined;

export type Lib_Schema_RecordsMigrations_Item = {
  disableForeignKeys?: Lib_Schema_RecordsMigrations_Item_DisableForeignKeys;
  run?: Lib_Schema_RecordsMigrations_Item_Run;
  sql?: Lib_Schema_RecordsMigrations_Item_Sql;
  version: Lib_Schema_RecordsMigrations_Item_Version;
};

export type Lib_Schema_RecordsMigrations_NoticeRow = Record<string, unknown>;

export type Lib_Schema_RecordsMigrations_NoticeRows = Lib_Schema_RecordsMigrations_NoticeRow[];

export type Lib_Schema_RecordsMigrations_VersionMap = Map<string, string>;

export type Lib_Schema_RecordsMigrations_Uuid = string;

export type Lib_Schema_RecordsMigrations_MappedUuid = string | undefined;

export type Lib_Schema_RecordsMigrations_PeopleRow = Record<string, unknown>;

export type Lib_Schema_RecordsMigrations_PeopleRows = Lib_Schema_RecordsMigrations_PeopleRow[];

export type Lib_Schema_RecordsMigrations_UsedNames = Set<string>;

export type Lib_Schema_RecordsMigrations_PersonId = number;

export type Lib_Schema_RecordsMigrations_BaseName = string;

export type Lib_Schema_RecordsMigrations_Candidate = string;

export type Lib_Schema_RecordsMigrations_Suffix = number;

export type Lib_Schema_RecordsMigrations_Status = string;

export type Lib_Schema_RecordsMigrations = Lib_Schema_RecordsMigrations_Item[];
