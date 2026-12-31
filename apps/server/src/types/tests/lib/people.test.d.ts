import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_FakeClock,
  Shared_PeopleWithDevices,
  Shared_PersonSummary,
} from '../../shared.d.ts';

/**
 * Tests - Lib - People - Store.
 *
 * @since 1.0.0
 */
export type Tests_Lib_People_PeopleStore_Directory = string;

export type Tests_Lib_People_PeopleStore_Database = Database | undefined;

export type Tests_Lib_People_PeopleStore_ActiveDatabase = Database;

export type Tests_Lib_People_PeopleStore_Clock = Shared_FakeClock;

/**
 * Tests - Lib - People - Store - Creates Lists Updates Exemptions And Archives With History Logging.
 *
 * @since 1.0.0
 */
export type Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_Created = Shared_PersonSummary;

export type Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_Updated = Shared_PersonSummary;

export type Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_People = Shared_PeopleWithDevices;
