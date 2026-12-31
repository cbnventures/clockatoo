import {
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  describe,
  expect,
  it,
} from 'vitest';

import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';

import type {
  Tests_Lib_UsersMigration_Clock,
  Tests_Lib_UsersMigration_ColumnNames,
  Tests_Lib_UsersMigration_Database,
  Tests_Lib_UsersMigration_Directory,
  Tests_Lib_UsersMigration_Row,
  Tests_Lib_UsersMigration_Rows,
} from '../../types/tests/lib/users-migration.test.d.ts';

/**
 * Tests - Lib - Users Migration - Migration 9: Separate Console Users Vs Check-in People.
 *
 * Verifies Migration 9 separates console operators into users, strips console
 * columns from people, removes zero-punch admins, keeps admins with punches
 * decoupled, preserves history rows, and passes foreign_key_check.
 *
 * @since 1.0.0
 */
describe('Migration 9: separate console users vs check-in people', () => {
  it('migrates console operators to users, drops console columns from people, and preserves foreign keys', async () => {
    const directory: Tests_Lib_UsersMigration_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-users-mig-'));
    const clock: Tests_Lib_UsersMigration_Clock = createFakeClock('2026-12-28T14:00:00.000Z');
    const records: Tests_Lib_UsersMigration_Database = new Database(join(directory, 'records.sqlite'));

    try {
      migrateRecordsDatabase(records, clock);

      const userColumns: Tests_Lib_UsersMigration_Rows = records.all('PRAGMA table_info(users);', []);
      const userColNames: Tests_Lib_UsersMigration_ColumnNames = userColumns.map((col) => String(col['name']));

      expect(userColNames).toEqual([
        'id',
        'username',
        'display_name',
        'role',
        'password_hash',
        'status',
        'created_at',
        'last_sign_in_at',
      ]);

      const peopleColumns: Tests_Lib_UsersMigration_Rows = records.all('PRAGMA table_info(people);', []);
      const peopleColNames: Tests_Lib_UsersMigration_ColumnNames = peopleColumns.map((col) => String(col['name']));

      expect(peopleColNames).not.toContain('role');

      expect(peopleColNames).not.toContain('sign_in_name');

      expect(peopleColNames).not.toContain('password_hash');

      expect(peopleColNames).not.toContain('uses_time_clock');

      const sessionTable: Tests_Lib_UsersMigration_Row = records.get(
        'SELECT name FROM sqlite_master WHERE type = \'table\' AND name = \'user_sessions\';',
        [],
      );

      expect(sessionTable).toBeDefined();

      const fkErrors: Tests_Lib_UsersMigration_Rows = records.all('PRAGMA foreign_key_check;', []);

      expect(fkErrors).toEqual([]);
    } finally {
      records.close();

      await rm(directory, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  it('upgrades a populated v8 database: removes zero-punch admins from people, keeps punching admins decoupled, preserves history', async () => {
    const directory: Tests_Lib_UsersMigration_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-users-mig-v8-'));
    const clock: Tests_Lib_UsersMigration_Clock = createFakeClock('2026-12-28T14:00:00.000Z');
    const records: Tests_Lib_UsersMigration_Database = new Database(join(directory, 'records.sqlite'));

    try {
      migrateRecordsDatabase(records, clock, 8);

      // Seed v8 rows: Admin 1 (no punches), Admin 2 (has punch), Manager 3 (no punches), Employee 4.
      records.run(
        'INSERT INTO people (id, first_name, last_name, display_name, checkin_name, role, sign_in_name, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
        [
          1,
          'Ada',
          'Admin',
          'Ada Admin',
          'Ada Admin',
          'admin',
          'ada',
          'hash-1',
        ],
      );

      records.run(
        'INSERT INTO people (id, first_name, last_name, display_name, checkin_name, role, sign_in_name, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
        [
          2,
          'Bob',
          'Owner',
          'Bob Owner',
          'Bob Owner',
          'admin',
          'bob',
          'hash-2',
        ],
      );

      records.run(
        'INSERT INTO people (id, first_name, last_name, display_name, checkin_name, role, sign_in_name, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
        [
          3,
          'Maya',
          'Mgr',
          'Maya Mgr',
          'Maya Mgr',
          'manager',
          'maya',
          'hash-3',
        ],
      );

      records.run(
        'INSERT INTO people (id, first_name, last_name, display_name, checkin_name, role, device_pin_hash) VALUES (?, ?, ?, ?, ?, ?, ?);',
        [
          4,
          'Sam',
          'Rivera',
          'Sam Rivera',
          'Sam Rivera',
          'employee',
          'pin-hash-4',
        ],
      );

      records.run('INSERT INTO offices (id, name, radius_m) VALUES (1, \'Main\', 150);', []);

      records.run('INSERT INTO office_networks (id, office_id, name, cidr) VALUES (1, 1, \'WiFi\', \'127.0.0.1/32\');', []);

      records.run(
        'INSERT INTO devices (id, kind, office_id, label, token_hash, signed_in_at, last_seen_at, expires_at) VALUES (1, \'shared_office\', 1, \'Shared\', \'tok\', \'2026-12-28T14:00:00.000Z\', \'2026-12-28T14:00:00.000Z\', \'2027-12-28T14:00:00.000Z\');',
        [],
      );

      records.run(
        'INSERT INTO punches (id, person_id, device_id, kind, recorded_at, office_id, network_id, location_result, photo_result) VALUES (1, 2, 1, \'in\', \'2026-12-28T14:00:00.000Z\', 1, 1, \'inside\', \'exempt\');',
        [],
      );

      records.run(
        'INSERT INTO staff_sessions (id, person_id, token_hash, signed_in_at, last_seen_at, idle_expires_at, absolute_expires_at) VALUES (10, 1, \'sess-tok\', \'2026-12-28T14:00:00.000Z\', \'2026-12-28T14:05:00.000Z\', \'2026-12-28T18:00:00.000Z\', \'2026-12-29T14:00:00.000Z\');',
        [],
      );

      records.run(
        'INSERT INTO notice_versions (version, body_markdown, published_at, published_by) VALUES (1, \'Notice\', \'2026-12-28T14:00:00.000Z\', 1);',
        [],
      );

      records.run(
        'INSERT INTO history (id, occurred_at, entity_type, entity_id, action, actor_type, actor_id, actor_label, summary, prev_hash, row_hash) VALUES (1, \'2026-12-28T14:00:00.000Z\', \'person\', \'1\', \'create\', \'person\', 1, \'Ada\', \'Added Ada\', \'genesis\', \'rowhash-1\');',
        [],
      );

      // Run Migration 9!
      migrateRecordsDatabase(records, clock);

      const users: Tests_Lib_UsersMigration_Rows = records.all('SELECT id, username, role, password_hash FROM users ORDER BY id;', []);

      expect(users).toEqual([
        {
          id: 1,
          password_hash: 'hash-1',
          role: 'admin',
          username: 'ada',
        },
        {
          id: 2,
          password_hash: 'hash-2',
          role: 'admin',
          username: 'bob',
        },
        {
          id: 3,
          password_hash: 'hash-3',
          role: 'manager',
          username: 'maya',
        },
      ]);

      // Admin 1 and Manager 3 removed from people; Admin 2 (has punch) and Employee 4 kept!
      const peopleIds: Tests_Lib_UsersMigration_Rows = records.all('SELECT id, display_name FROM people ORDER BY id;', []);

      expect(peopleIds).toEqual([
        {
          display_name: 'Bob Owner',
          id: 2,
        },
        {
          display_name: 'Sam Rivera',
          id: 4,
        },
      ]);

      const sessions: Tests_Lib_UsersMigration_Rows = records.all('SELECT id, user_id FROM user_sessions;', []);

      expect(sessions).toEqual([{
        id: 10,
        user_id: 1,
      }]);

      // Existing history row preserved byte-for-byte, and actor_type='user' now works.
      const existingHistory: Tests_Lib_UsersMigration_Row = records.get('SELECT actor_type, prev_hash, row_hash FROM history WHERE id = 1;', []);

      expect(existingHistory).toEqual({
        actor_type: 'person',
        prev_hash: 'genesis',
        row_hash: 'rowhash-1',
      });

      records.run(
        'INSERT INTO history (occurred_at, entity_type, entity_id, action, actor_type, actor_id, actor_label, summary, prev_hash, row_hash) VALUES (\'2026-12-28T14:10:00.000Z\', \'user\', \'1\', \'update\', \'user\', 1, \'Ada\', \'Updated Ada\', \'rowhash-1\', \'rowhash-2\');',
        [],
      );

      const fkErrors: Tests_Lib_UsersMigration_Rows = records.all('PRAGMA foreign_key_check;', []);

      expect(fkErrors).toEqual([]);
    } finally {
      records.close();

      await rm(directory, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  return;
});
