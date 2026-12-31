import type { createFakeClock } from '../../../lib/clock.js';
import type { Runner as Database } from '../../../lib/database.js';
import type { Shared_DatabaseRow } from '../../shared.d.ts';

/**
 * Tests - Lib - Users Migration.
 *
 * @since 1.0.0
 */
export type Tests_Lib_UsersMigration_Clock = ReturnType<typeof createFakeClock>;

export type Tests_Lib_UsersMigration_ColumnNames = string[];

export type Tests_Lib_UsersMigration_Database = Database;

export type Tests_Lib_UsersMigration_Directory = string;

export type Tests_Lib_UsersMigration_Row = Shared_DatabaseRow | undefined;

export type Tests_Lib_UsersMigration_Rows = Shared_DatabaseRow[];
