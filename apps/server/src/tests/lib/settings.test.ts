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

import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import { verifyHistoryChain } from '../../lib/history.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';
import {
  getAllSettings,
  getSetupChecklist,
  initializeSettings,
  updateSettings,
} from '../../lib/settings.js';

import type {
  Tests_Lib_Settings_SettingsStore_ActiveDatabase,
  Tests_Lib_Settings_SettingsStore_Clock,
  Tests_Lib_Settings_SettingsStore_ComputesTheFinishSetupChecklistFromSettingsNetworksLocationAndNotice_AfterAll,
  Tests_Lib_Settings_SettingsStore_ComputesTheFinishSetupChecklistFromSettingsNetworksLocationAndNotice_Before,
  Tests_Lib_Settings_SettingsStore_Database,
  Tests_Lib_Settings_SettingsStore_DefaultsAndValidatesExportAccountDetailsAndHourTypeCodes_Defaults,
  Tests_Lib_Settings_SettingsStore_DefaultsAndValidatesExportAccountDetailsAndHourTypeCodes_Saved,
  Tests_Lib_Settings_SettingsStore_Directory,
  Tests_Lib_Settings_SettingsStore_RecordsHistoryAndValidatesBoundsWhenAdminUpdatesSettings_HistoryRows,
  Tests_Lib_Settings_SettingsStore_RecordsHistoryAndValidatesBoundsWhenAdminUpdatesSettings_Updated,
  Tests_Lib_Settings_SettingsStore_SeedsDefaultsOnceAndReadsAnOptionalSeedFileWithoutOverwritingSavedValues_AfterSecondInit,
  Tests_Lib_Settings_SettingsStore_SeedsDefaultsOnceAndReadsAnOptionalSeedFileWithoutOverwritingSavedValues_Initial,
  Tests_Lib_Settings_SettingsStore_SeedsDefaultsOnceAndReadsAnOptionalSeedFileWithoutOverwritingSavedValues_SeedPath,
} from '../../types/tests/lib/settings.test.d.ts';

/**
 * Tests - Lib - Settings - Store.
 *
 * Verifies default seeding, one-time seed-file loading without overwriting
 * admin edits, Zod bounds validation, History logging, and Finish setup.
 *
 * @since 1.0.0
 */
describe('settingsStore', () => {
  let directory: Tests_Lib_Settings_SettingsStore_Directory = '';
  let database: Tests_Lib_Settings_SettingsStore_Database = undefined;
  let clock: Tests_Lib_Settings_SettingsStore_Clock = createFakeClock('2026-12-25T10:00:00.000Z');

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-settings-test-'));
    clock = createFakeClock('2026-12-25T10:00:00.000Z');
    database = new Database(join(directory, 'records.sqlite'));

    migrateRecordsDatabase(database, clock);

    return;
  });

  afterEach(async () => {
    if (database !== undefined) {
      database.close();
      database = undefined;
    }

    await rm(directory, {
      force: true,
      recursive: true,
    });

    return;
  });

  it('seeds defaults once and reads an optional seed file without overwriting saved values', async () => {
    if (database === undefined) {
      throw new Error('Database was not initialized.');
    }

    const seedPath: Tests_Lib_Settings_SettingsStore_SeedsDefaultsOnceAndReadsAnOptionalSeedFileWithoutOverwritingSavedValues_SeedPath = join(directory, 'seed.json');

    await writeFile(seedPath, JSON.stringify({
      company_name: 'Example Co',
      photo_retention_days: 60,
      time_zone: 'America/Chicago',
    }));

    initializeSettings(database, { seedFile: seedPath });

    const initial: Tests_Lib_Settings_SettingsStore_SeedsDefaultsOnceAndReadsAnOptionalSeedFileWithoutOverwritingSavedValues_Initial = getAllSettings(database);

    expect(initial['company_name']).toBe('Example Co');

    expect(initial['photo_retention_days']).toBe(60);

    expect(initial['location_retention_days']).toBe(90);

    expect(initial['phone_session_days']).toBe(180);

    database.run('INSERT INTO users (username, display_name, role, created_at) VALUES (?, ?, ?, ?);', [
      'jane',
      'Jane Doe',
      'admin',
      '2026-12-25T10:00:00.000Z',
    ]);

    updateSettings(database, { photo_retention_days: 45 }, {
      actorId: 1,
      actorLabel: 'Jane Doe (Admin)',
      clock,
    });

    // Re-running initialization with the same seed file must never overwrite the saved value.
    initializeSettings(database, { seedFile: seedPath });

    const afterSecondInit: Tests_Lib_Settings_SettingsStore_SeedsDefaultsOnceAndReadsAnOptionalSeedFileWithoutOverwritingSavedValues_AfterSecondInit = getAllSettings(database);

    expect(afterSecondInit['photo_retention_days']).toBe(45);

    return;
  });

  it('records History and validates bounds when admin updates settings', () => {
    if (database === undefined) {
      throw new Error('Database was not initialized.');
    }

    const activeDatabase: Tests_Lib_Settings_SettingsStore_ActiveDatabase = database;

    initializeSettings(activeDatabase);

    activeDatabase.run('INSERT INTO users (username, display_name, role, created_at) VALUES (?, ?, ?, ?);', [
      'jane',
      'Jane Doe',
      'admin',
      '2026-12-25T10:00:00.000Z',
    ]);

    expect(() => updateSettings(activeDatabase, { photo_retention_days: 400 }, {
      actorId: 1,
      actorLabel: 'Jane Doe (Admin)',
      clock,
    })).toThrow();

    expect(() => updateSettings(activeDatabase, { phone_session_days: 181 }, {
      actorId: 1,
      actorLabel: 'Jane Doe (Admin)',
      clock,
    })).toThrow();

    expect(() => updateSettings(activeDatabase, { time_zone: 'Mars/Olympus' }, {
      actorId: 1,
      actorLabel: 'Jane Doe (Admin)',
      clock,
    })).toThrow();

    const updated: Tests_Lib_Settings_SettingsStore_RecordsHistoryAndValidatesBoundsWhenAdminUpdatesSettings_Updated = updateSettings(database, {
      company_name: 'Northwind',
      time_zone: 'America/New_York',
    }, {
      actorId: 1,
      actorLabel: 'Jane Doe (Admin)',
      clock,
    });

    expect(updated['company_name']).toBe('Northwind');

    expect(updated['time_zone']).toBe('America/New_York');

    const historyRows: Tests_Lib_Settings_SettingsStore_RecordsHistoryAndValidatesBoundsWhenAdminUpdatesSettings_HistoryRows = database.all('SELECT entity_id, old_value, new_value, action FROM history ORDER BY id;', []);

    expect(historyRows.length).toBe(2);

    expect(verifyHistoryChain(database)['valid']).toBe(true);

    return;
  });

  it('computes the Finish setup checklist from settings, location, and notice without requiring office networks', () => {
    if (database === undefined) {
      throw new Error('Database was not initialized.');
    }

    initializeSettings(database);

    const before: Tests_Lib_Settings_SettingsStore_ComputesTheFinishSetupChecklistFromSettingsNetworksLocationAndNotice_Before = getSetupChecklist(database);

    expect(before['ready']).toBe(false);

    expect(before['companyAndTimeZone']).toBe(false);

    expect(before['officeLocation']).toBe(false);

    expect(before['staffNotice']).toBe(false);

    database.run('INSERT INTO users (username, display_name, role, created_at) VALUES (?, ?, ?, ?);', [
      'jane',
      'Jane Doe',
      'admin',
      '2026-12-25T10:00:00.000Z',
    ]);

    updateSettings(database, {
      company_name: 'Northwind',
      pay_period_anchor_date: '2026-12-01',
      time_zone: 'America/Chicago',
    }, {
      actorId: 1,
      actorLabel: 'Jane Doe (Admin)',
      clock,
    });

    database.run('INSERT INTO offices (name, latitude, longitude, radius_m) VALUES (?, ?, ?, ?);', [
      'Office',
      29.97,
      -95.69,
      150,
    ]);

    database.run('INSERT INTO notice_versions (version, body_markdown, published_at, published_by) VALUES (?, ?, ?, ?);', [
      1,
      'Notice',
      clock.now().toISOString(),
      1,
    ]);

    const afterAll: Tests_Lib_Settings_SettingsStore_ComputesTheFinishSetupChecklistFromSettingsNetworksLocationAndNotice_AfterAll = getSetupChecklist(database);

    expect(afterAll).toEqual({
      companyAndTimeZone: true,
      officeLocation: true,
      payPeriod: true,
      ready: true,
      staffNotice: true,
    });

    return;
  });

  it('defaults and validates export account details and hour type codes', () => {
    if (database === undefined) {
      throw new Error('Database was not initialized.');
    }

    const activeDatabase: Tests_Lib_Settings_SettingsStore_ActiveDatabase = database;

    initializeSettings(activeDatabase);

    const defaults: Tests_Lib_Settings_SettingsStore_DefaultsAndValidatesExportAccountDetailsAndHourTypeCodes_Defaults = getAllSettings(activeDatabase);

    expect(defaults['export_adp_company_code']).toBeNull();

    expect(defaults['export_adp_pay_frequency']).toBeNull();

    expect(defaults['export_adp_rate_code']).toBe('BASE');

    expect(defaults['export_paychex_client_id']).toBeNull();

    expect(defaults['export_code_regular']).toBeNull();

    expect(defaults['export_code_overtime']).toBeNull();

    expect(defaults['export_code_double_time']).toBeNull();

    expect(defaults['export_code_pto']).toBeNull();

    expect(defaults['export_code_sick']).toBeNull();

    expect(defaults['export_code_holiday']).toBeNull();

    activeDatabase.run('INSERT INTO users (username, display_name, role, created_at) VALUES (?, ?, ?, ?);', [
      'jane',
      'Jane Doe',
      'admin',
      '2026-12-25T10:00:00.000Z',
    ]);

    expect(() => updateSettings(activeDatabase, { export_adp_company_code: 'TOO_LONG_123' }, {
      actorId: 1,
      actorLabel: 'Jane Doe (admin)',
      clock,
    })).toThrow();

    expect(() => updateSettings(activeDatabase, { export_paychex_client_id: '123456789' }, {
      actorId: 1,
      actorLabel: 'Jane Doe (admin)',
      clock,
    })).toThrow();

    const saved: Tests_Lib_Settings_SettingsStore_DefaultsAndValidatesExportAccountDetailsAndHourTypeCodes_Saved = updateSettings(activeDatabase, {
      export_adp_company_code: 'RFCAV',
      export_adp_pay_frequency: 'B',
      export_adp_rate_code: 'BASE',
      export_code_double_time: 'DBL',
      export_code_holiday: 'HOL',
      export_code_overtime: 'OVT',
      export_code_pto: 'VAC',
      export_code_regular: 'REG',
      export_code_sick: 'SICK',
      export_paychex_client_id: '01234567',
      export_presets: [
        'quickbooks_payroll',
        'adp_run',
        'paychex_flex',
      ],
    }, {
      actorId: 1,
      actorLabel: 'Jane Doe (admin)',
      clock,
    });

    expect(saved['export_adp_company_code']).toBe('RFCAV');

    expect(saved['export_adp_pay_frequency']).toBe('B');

    expect(saved['export_paychex_client_id']).toBe('01234567');

    expect(saved['export_code_regular']).toBe('REG');

    return;
  });

  it('normalizes empty notice_fallback_device_info and notice_network_provider strings to null', () => {
    if (database === undefined) {
      throw new Error('Database was not initialized.');
    }

    const activeDatabase: Tests_Lib_Settings_SettingsStore_ActiveDatabase = database;

    initializeSettings(activeDatabase);

    activeDatabase.run('INSERT INTO users (username, display_name, role, created_at) VALUES (?, ?, ?, ?);', [
      'jane',
      'Jane Doe',
      'admin',
      '2026-12-25T10:00:00.000Z',
    ]);

    const saved: Tests_Lib_Settings_SettingsStore_DefaultsAndValidatesExportAccountDetailsAndHourTypeCodes_Saved = updateSettings(activeDatabase, {
      notice_fallback_device_info: '   ',
      notice_network_provider: '',
    }, {
      actorId: 1,
      actorLabel: 'Jane Doe (admin)',
      clock,
    });

    expect(saved['notice_fallback_device_info']).toBeNull();

    expect(saved['notice_network_provider']).toBeNull();

    return;
  });

  return;
});
