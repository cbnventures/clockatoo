import {
  mkdtemp,
  rm,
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
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../../lib/schema.js';

import type {
  Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_Clock,
  Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_Evidence,
  Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_EvidenceTables,
  Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_Records,
  Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_RecordsTables,
  Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_ReviewColumns,
  Tests_Lib_Schema_Migrations_BlocksUpdatesAndDeletesOnImmutableTables_Clock,
  Tests_Lib_Schema_Migrations_BlocksUpdatesAndDeletesOnImmutableTables_Records,
  Tests_Lib_Schema_Migrations_BlocksWritesToTimeEntriesInALockedPayPeriod_Clock,
  Tests_Lib_Schema_Migrations_BlocksWritesToTimeEntriesInALockedPayPeriod_Records,
  Tests_Lib_Schema_Migrations_Databases,
  Tests_Lib_Schema_Migrations_Directory,
} from '../../types/tests/lib/schema.test.d.ts';

/**
 * Tests - Lib - Schema - Migrations.
 *
 * Verifies forward-only migrations for both records.sqlite and evidence.sqlite,
 * immutability triggers on punches, history, and notices, and pay-period locks.
 *
 * @since 1.0.0
 */
describe('migrations', () => {
  let directory: Tests_Lib_Schema_Migrations_Directory = '';
  let databases: Tests_Lib_Schema_Migrations_Databases = [];

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-schema-test-'));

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

  it('applies records and evidence migrations idempotently', () => {
    const clock: Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_Clock = createFakeClock('2026-12-25T10:00:00.000Z');
    const records: Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_Records = new Database(join(directory, 'records.sqlite'));
    const evidence: Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_Evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    databases.push(records, evidence);

    migrateRecordsDatabase(records, clock);

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    migrateEvidenceDatabase(evidence, clock);

    const recordsTables: Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_RecordsTables = records.all('SELECT name FROM sqlite_master WHERE type = \'table\' ORDER BY name;', []).map((row) => String(row['name']));
    const evidenceTables: Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_EvidenceTables = evidence.all('SELECT name FROM sqlite_master WHERE type = \'table\' ORDER BY name;', []).map((row) => String(row['name']));

    expect(recordsTables).toEqual(expect.arrayContaining([
      'access_links',
      'away_days',
      'devices',
      'evidence_views',
      'exports',
      'history',
      'legal_holds',
      'notice_acknowledgments',
      'notice_versions',
      'office_networks',
      'offices',
      'pay_periods',
      'people',
      'period_people',
      'period_revisions',
      'punches',
      'refused_punches',
      'review_items',
      'rule_versions',
      'schema_migrations',
      'settings',
      'time_entries',
      'user_sessions',
      'users',
    ]));

    expect(evidenceTables).toEqual(expect.arrayContaining([
      'punch_evidence',
      'refused_evidence',
      'schema_migrations',
    ]));

    const reviewColumns: Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_ReviewColumns = records.all('PRAGMA table_info(review_items);', []).map((row) => String(row['name']));

    expect(reviewColumns).toEqual(expect.arrayContaining([
      'gap_start_entry_id',
      'request_missed_meal_break',
      'request_site_name',
    ]));

    return;
  });

  it('blocks updates and deletes on immutable tables', () => {
    const clock: Tests_Lib_Schema_Migrations_BlocksUpdatesAndDeletesOnImmutableTables_Clock = createFakeClock('2026-12-25T10:00:00.000Z');
    const records: Tests_Lib_Schema_Migrations_BlocksUpdatesAndDeletesOnImmutableTables_Records = new Database(join(directory, 'records.sqlite'));

    databases.push(records);

    migrateRecordsDatabase(records, clock);

    records.run('INSERT INTO users (username, display_name, role, created_at) VALUES (?, ?, ?, ?);', [
      'jane',
      'Jane Doe',
      'admin',
      '2026-12-25T10:00:00.000Z',
    ]);

    records.run('INSERT INTO people (first_name, last_name, display_name) VALUES (?, ?, ?);', [
      'Jane',
      'Doe',
      'Jane Doe',
    ]);

    records.run('INSERT INTO offices (name) VALUES (?);', ['Office']);

    records.run('INSERT INTO office_networks (office_id, name, cidr) VALUES (?, ?, ?);', [
      1,
      'Office Wi-Fi',
      '127.0.0.1/32',
    ]);

    records.run('INSERT INTO devices (kind, person_id, label, token_hash, signed_in_at, last_seen_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?);', [
      'personal',
      1,
      'Phone',
      'hash-1',
      '2026-12-25T10:00:00.000Z',
      '2026-12-25T10:00:00.000Z',
      '2027-06-25T10:00:00.000Z',
    ]);

    records.run('INSERT INTO punches (person_id, device_id, kind, recorded_at, office_id, network_id, location_result, photo_result) VALUES (?, ?, ?, ?, ?, ?, ?, ?);', [
      1,
      1,
      'in',
      '2026-12-25T10:00:00.000Z',
      1,
      1,
      'inside',
      'captured',
    ]);

    expect(() => records.run('UPDATE punches SET kind = ? WHERE id = ?;', [
      'out',
      1,
    ])).toThrow();

    expect(() => records.run('DELETE FROM punches WHERE id = ?;', [1])).toThrow();

    records.run('INSERT INTO history (occurred_at, entity_type, action, actor_type, actor_label, summary, prev_hash, row_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?);', [
      '2026-12-25T10:00:00.000Z',
      'person',
      'create',
      'system',
      'System',
      'Created admin.',
      '0',
      '1',
    ]);

    expect(() => records.run('UPDATE history SET summary = ? WHERE id = ?;', [
      'Tampered',
      1,
    ])).toThrow();

    expect(() => records.run('DELETE FROM history WHERE id = ?;', [1])).toThrow();

    records.run('INSERT INTO notice_versions (version, body_markdown, published_at, published_by) VALUES (?, ?, ?, ?);', [
      1,
      'Notice v1',
      '2026-12-25T10:00:00.000Z',
      1,
    ]);

    expect(() => records.run('UPDATE notice_versions SET body_markdown = ? WHERE version = ?;', [
      'Changed',
      1,
    ])).toThrow();

    expect(() => records.run('DELETE FROM notice_versions WHERE version = ?;', [1])).toThrow();

    records.run('INSERT INTO pay_periods (start_date, end_date, state, revision) VALUES (?, ?, ?, ?);', [
      '2026-12-01',
      '2026-12-15',
      'locked',
      1,
    ]);

    records.run('INSERT INTO period_revisions (pay_period_id, revision, locked_at, locked_by, totals_json) VALUES (?, ?, ?, ?, ?);', [
      1,
      1,
      '2026-12-25T10:00:00.000Z',
      1,
      '{}',
    ]);

    expect(() => records.run('UPDATE period_revisions SET totals_json = ? WHERE id = ?;', [
      '{"changed":true}',
      1,
    ])).toThrow();

    expect(() => records.run('DELETE FROM period_revisions WHERE id = ?;', [1])).toThrow();

    return;
  });

  it('blocks writes to time entries in a locked pay period', () => {
    const clock: Tests_Lib_Schema_Migrations_BlocksWritesToTimeEntriesInALockedPayPeriod_Clock = createFakeClock('2026-12-25T10:00:00.000Z');
    const records: Tests_Lib_Schema_Migrations_BlocksWritesToTimeEntriesInALockedPayPeriod_Records = new Database(join(directory, 'records.sqlite'));

    databases.push(records);

    migrateRecordsDatabase(records, clock);

    records.run('INSERT INTO people (first_name, last_name, display_name) VALUES (?, ?, ?);', [
      'Jane',
      'Doe',
      'Jane Doe',
    ]);

    records.run('INSERT INTO pay_periods (start_date, end_date, state, revision) VALUES (?, ?, ?, ?);', [
      '2026-12-01',
      '2026-12-15',
      'locked',
      1,
    ]);

    expect(() => records.run('INSERT INTO time_entries (person_id, pay_period_id, type, work_date, start_at, origin) VALUES (?, ?, ?, ?, ?, ?);', [
      1,
      1,
      'worked',
      '2026-12-10',
      '2026-12-10T14:00:00.000Z',
      'punch',
    ])).toThrow('locked pay period');

    return;
  });

  it('migrates punches from v11 to v12 so network_id is optional while preserving existing punches and triggers', () => {
    const clock: Tests_Lib_Schema_Migrations_BlocksWritesToTimeEntriesInALockedPayPeriod_Clock = createFakeClock('2026-12-25T10:00:00.000Z');
    const records: Tests_Lib_Schema_Migrations_BlocksWritesToTimeEntriesInALockedPayPeriod_Records = new Database(join(directory, 'records.sqlite'));

    databases.push(records);

    migrateRecordsDatabase(records, clock, 11);

    records.run('INSERT INTO people (first_name, last_name, display_name) VALUES (?, ?, ?);', [
      'Jane',
      'Doe',
      'Jane Doe',
    ]);
    records.run('INSERT INTO offices (name, radius_m) VALUES (?, ?);', [
      'Main Office',
      150,
    ]);
    records.run('INSERT INTO office_networks (office_id, name, cidr) VALUES (?, ?, ?);', [
      1,
      'Legacy Wi-Fi',
      '127.0.0.1/32',
    ]);
    records.run('INSERT INTO devices (kind, person_id, label, token_hash, signed_in_at, last_seen_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?);', [
      'personal',
      1,
      'Phone',
      'hash-1',
      '2026-12-25T10:00:00.000Z',
      '2026-12-25T10:00:00.000Z',
      '2027-06-25T10:00:00.000Z',
    ]);
    records.run('INSERT INTO punches (person_id, device_id, kind, recorded_at, office_id, network_id, location_result, photo_result) VALUES (?, ?, ?, ?, ?, ?, ?, ?);', [
      1,
      1,
      'in',
      '2026-12-25T10:00:00.000Z',
      1,
      1,
      'inside',
      'exempt',
    ]);

    migrateRecordsDatabase(records, clock);

    records.run('INSERT INTO punches (person_id, device_id, kind, recorded_at, office_id, network_id, location_result, photo_result) VALUES (?, ?, ?, ?, ?, ?, ?, ?);', [
      1,
      1,
      'out',
      '2026-12-25T18:00:00.000Z',
      1,
      null,
      'outside',
      'exempt',
    ]);

    expect(records.all('SELECT id, office_id, network_id FROM punches ORDER BY id;', [])).toEqual([
      {
        id: 1,
        network_id: 1,
        office_id: 1,
      },
      {
        id: 2,
        network_id: null,
        office_id: 1,
      },
    ]);

    expect(() => records.run('UPDATE punches SET kind = ? WHERE id = ?;', [
      'out',
      1,
    ])).toThrow();

    expect(() => records.run('DELETE FROM punches WHERE id = ?;', [1])).toThrow();

    return;
  });

  it('migrates people from v12 to v13 with per-person geofence override defaults while preserving existing rows', () => {
    const clock: Tests_Lib_Schema_Migrations_BlocksWritesToTimeEntriesInALockedPayPeriod_Clock = createFakeClock('2026-12-25T10:00:00.000Z');
    const records: Tests_Lib_Schema_Migrations_BlocksWritesToTimeEntriesInALockedPayPeriod_Records = new Database(join(directory, 'records.sqlite'));

    databases.push(records);

    migrateRecordsDatabase(records, clock, 12);

    records.run('INSERT INTO people (first_name, last_name, display_name) VALUES (?, ?, ?);', [
      'Jane',
      'Doe',
      'Jane Doe',
    ]);

    migrateRecordsDatabase(records, clock);

    const peopleColumns: Tests_Lib_Schema_Migrations_AppliesRecordsAndEvidenceMigrationsIdempotently_ReviewColumns = records.all('PRAGMA table_info(people);', []).map((row) => String(row['name']));

    expect(peopleColumns).toEqual(expect.arrayContaining([
      'geofence_override',
      'geofence_mode',
      'geofence_latitude',
      'geofence_longitude',
      'geofence_radius_m',
      'geofence_polygon_json',
    ]));

    expect(records.get('SELECT id, geofence_override, geofence_mode, geofence_latitude, geofence_longitude, geofence_radius_m, geofence_polygon_json FROM people WHERE id = 1;', [])).toEqual({
      geofence_latitude: null,
      geofence_longitude: null,
      geofence_mode: 'circle',
      geofence_override: 'office',
      geofence_polygon_json: null,
      geofence_radius_m: 150,
      id: 1,
    });

    return;
  });

  it('migrates people from v13 to v14 by backfilling NULL and blank check-in names without collisions', () => {
    const clock: Tests_Lib_Schema_Migrations_BlocksWritesToTimeEntriesInALockedPayPeriod_Clock = createFakeClock('2026-12-25T10:00:00.000Z');
    const records: Tests_Lib_Schema_Migrations_BlocksWritesToTimeEntriesInALockedPayPeriod_Records = new Database(join(directory, 'records.sqlite'));

    databases.push(records);

    migrateRecordsDatabase(records, clock, 13);

    // 1: Existing populated checkin_name stays untouched.
    records.run('INSERT INTO people (id, first_name, last_name, display_name, checkin_name, status) VALUES (?, ?, ?, ?, ?, ?);', [
      1,
      'John',
      'Doe',
      'John Doe',
      't.doe',
      'active',
    ]);

    // 2: Active row already claiming "Jane Doe".
    records.run('INSERT INTO people (id, first_name, last_name, display_name, checkin_name, status) VALUES (?, ?, ?, ?, ?, ?);', [
      2,
      'Jane',
      'Doe',
      'Jane Doe',
      'Jane Doe',
      'active',
    ]);

    // 3: Active row with NULL checkin_name whose display_name collides with row 2.
    records.run('INSERT INTO people (id, first_name, last_name, display_name, checkin_name, status) VALUES (?, ?, ?, ?, ?, ?);', [
      3,
      'Jane',
      'Doe',
      'Jane Doe',
      null,
      'active',
    ]);

    // 4: Active row with whitespace-only checkin_name.
    records.run('INSERT INTO people (id, first_name, last_name, display_name, checkin_name, status) VALUES (?, ?, ?, ?, ?, ?);', [
      4,
      'Alex',
      'Chen',
      'Alex Chen',
      '   ',
      'active',
    ]);

    // 5: Archived row with NULL checkin_name.
    records.run('INSERT INTO people (id, first_name, last_name, display_name, checkin_name, status) VALUES (?, ?, ?, ?, ?, ?);', [
      5,
      'Sam',
      'Rivera',
      'Sam Rivera',
      null,
      'archived',
    ]);

    migrateRecordsDatabase(records, clock);

    expect(records.all('SELECT id, checkin_name FROM people ORDER BY id;', [])).toEqual([
      {
        checkin_name: 't.doe',
        id: 1,
      },
      {
        checkin_name: 'Jane Doe',
        id: 2,
      },
      {
        checkin_name: 'Jane Doe (3)',
        id: 3,
      },
      {
        checkin_name: 'Alex Chen',
        id: 4,
      },
      {
        checkin_name: 'Sam Rivera',
        id: 5,
      },
    ]);

    return;
  });

  return;
});
