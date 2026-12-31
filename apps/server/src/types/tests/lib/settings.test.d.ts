import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_AppSettings,
  Shared_DatabaseRows,
  Shared_FakeClock,
  Shared_SetupChecklist,
} from '../../shared.d.ts';

/**
 * Tests - Lib - Settings - Settings Store.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Settings_SettingsStore_Directory = string;

export type Tests_Lib_Settings_SettingsStore_Database = Database | undefined;

export type Tests_Lib_Settings_SettingsStore_ActiveDatabase = Database;

export type Tests_Lib_Settings_SettingsStore_Clock = Shared_FakeClock;

/**
 * Tests - Lib - Settings - Settings Store - Computes The Finish Setup Checklist From Settings Networks Location And Notice.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Settings_SettingsStore_ComputesTheFinishSetupChecklistFromSettingsNetworksLocationAndNotice_Before = Shared_SetupChecklist;

export type Tests_Lib_Settings_SettingsStore_ComputesTheFinishSetupChecklistFromSettingsNetworksLocationAndNotice_AfterAll = Shared_SetupChecklist;

/**
 * Tests - Lib - Settings - Settings Store - Defaults And Validates Export Account Details And Hour Type Codes.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Settings_SettingsStore_DefaultsAndValidatesExportAccountDetailsAndHourTypeCodes_Defaults = Shared_AppSettings;

export type Tests_Lib_Settings_SettingsStore_DefaultsAndValidatesExportAccountDetailsAndHourTypeCodes_Saved = Shared_AppSettings;

/**
 * Tests - Lib - Settings - Settings Store - Records History And Validates Bounds When Admin Updates Settings.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Settings_SettingsStore_RecordsHistoryAndValidatesBoundsWhenAdminUpdatesSettings_Updated = Shared_AppSettings;

export type Tests_Lib_Settings_SettingsStore_RecordsHistoryAndValidatesBoundsWhenAdminUpdatesSettings_HistoryRows = Shared_DatabaseRows;

/**
 * Tests - Lib - Settings - Settings Store - Seeds Defaults Once And Reads An Optional Seed File Without Overwriting Saved Values.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Settings_SettingsStore_SeedsDefaultsOnceAndReadsAnOptionalSeedFileWithoutOverwritingSavedValues_SeedPath = string;

export type Tests_Lib_Settings_SettingsStore_SeedsDefaultsOnceAndReadsAnOptionalSeedFileWithoutOverwritingSavedValues_Initial = Shared_AppSettings;

export type Tests_Lib_Settings_SettingsStore_SeedsDefaultsOnceAndReadsAnOptionalSeedFileWithoutOverwritingSavedValues_AfterSecondInit = Shared_AppSettings;
