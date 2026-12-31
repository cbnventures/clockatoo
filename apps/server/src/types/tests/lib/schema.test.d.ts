import type { Runner as Database } from '../../../lib/database.js';
import type { Shared_FakeClock } from '../../shared.d.ts';

/**
 * Tests - Lib - Schema - Migrations.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Schema_Migrations_Directory = string;

export type Tests_Lib_Schema_Migrations_Databases = Database[];

/**
 * Tests - Lib - Schema - Migrations - Applies Records And Evidence Migrations Idempotently.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_Clock = Shared_FakeClock;

export type Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_Records = Database;

export type Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_Evidence = Database;

export type Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_RecordsTables = string[];

export type Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_EvidenceTables = string[];

export type Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_ReviewColumns = string[];

/**
 * Tests - Lib - Schema - Migrations - Blocks Updates And Deletes On Immutable Tables.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Schema_Migrations_BlocksUpdatesAndDeletesOnImmutableTables_Clock = Shared_FakeClock;

export type Tests_Lib_Schema_Migrations_BlocksUpdatesAndDeletesOnImmutableTables_Records = Database;

/**
 * Tests - Lib - Schema - Migrations - Blocks Writes To Time Entries In A Locked Pay Period.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Schema_Migrations_BlocksWritesToTimeEntriesInALockedPayPeriod_Clock = Shared_FakeClock;

export type Tests_Lib_Schema_Migrations_BlocksWritesToTimeEntriesInALockedPayPeriod_Records = Database;
