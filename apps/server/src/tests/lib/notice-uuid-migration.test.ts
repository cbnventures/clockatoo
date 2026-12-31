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
import { z } from 'zod';

import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import {
  appendHistory,
  verifyHistoryChain,
} from '../../lib/history.js';
import {
  getLatestNoticeVersion,
  listNoticeAcknowledgments,
  listNoticeVersions,
} from '../../lib/notice.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';

import type {
  Tests_Lib_NoticeUuidMigration_AckStatuses,
  Tests_Lib_NoticeUuidMigration_ChainResult,
  Tests_Lib_NoticeUuidMigration_Clock,
  Tests_Lib_NoticeUuidMigration_Directory,
  Tests_Lib_NoticeUuidMigration_Latest,
  Tests_Lib_NoticeUuidMigration_Records,
  Tests_Lib_NoticeUuidMigration_Row,
  Tests_Lib_NoticeUuidMigration_Rows,
  Tests_Lib_NoticeUuidMigration_String,
  Tests_Lib_NoticeUuidMigration_Versions,
} from '../../types/tests/lib/notice-uuid-migration.test.d.ts';

/**
 * Tests - Lib - Notice Uuid Migration - Notice Uuid Migration.
 *
 * Verifies Migration 10 converts numeric notice versions and acknowledgments
 * to random UUID v4 values in lockstep while preserving publication order,
 * immutability triggers, foreign keys, and existing history chain integrity.
 *
 * @since 1.0.0
 */
describe('noticeUuidMigration', () => {
  it('migrates numeric notice_versions and notice_acknowledgments to UUIDs in lockstep', async () => {
    const directory: Tests_Lib_NoticeUuidMigration_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-notice-uuid-mig-'));

    try {
      const clock: Tests_Lib_NoticeUuidMigration_Clock = createFakeClock('2026-12-28T16:00:00.000Z');
      const records: Tests_Lib_NoticeUuidMigration_Records = new Database(join(directory, 'records.sqlite'));

      migrateRecordsDatabase(records, clock, 9);

      records.run(
        'INSERT INTO users (id, username, display_name, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?);',
        [
          1,
          'ada',
          'Ada Lovelace',
          'admin',
          'active',
          '2026-12-01T10:00:00.000Z',
        ],
      );

      records.run(
        'INSERT INTO people (id, first_name, last_name, display_name, checkin_name, status) VALUES (?, ?, ?, ?, ?, ?);',
        [
          10,
          'Alice',
          'Smith',
          'Alice Smith',
          'Alice Smith',
          'active',
        ],
      );

      records.run(
        'INSERT INTO people (id, first_name, last_name, display_name, checkin_name, status) VALUES (?, ?, ?, ?, ?, ?);',
        [
          11,
          'Bob',
          'Jones',
          'Bob Jones',
          'Bob Jones',
          'active',
        ],
      );

      // Insert two legacy numeric notice versions with identical timestamps to verify rowid tie-breaking.
      records.run(
        'INSERT INTO notice_versions (version, body_markdown, published_at, published_by) VALUES (?, ?, ?, ?);',
        [
          1,
          '# Legacy Notice Version 1',
          '2026-12-10T09:00:00.000Z',
          1,
        ],
      );

      records.run(
        'INSERT INTO notice_versions (version, body_markdown, published_at, published_by) VALUES (?, ?, ?, ?);',
        [
          2,
          '# Legacy Notice Version 2',
          '2026-12-10T09:00:00.000Z',
          1,
        ],
      );

      records.run(
        'INSERT INTO notice_acknowledgments (person_id, version, acknowledged_at) VALUES (?, ?, ?);',
        [
          10,
          1,
          '2026-12-10T09:05:00.000Z',
        ],
      );

      records.run(
        'INSERT INTO notice_acknowledgments (person_id, version, acknowledged_at) VALUES (?, ?, ?);',
        [
          10,
          2,
          '2026-12-10T09:10:00.000Z',
        ],
      );

      records.run(
        'INSERT INTO notice_acknowledgments (person_id, version, acknowledged_at) VALUES (?, ?, ?);',
        [
          11,
          1,
          '2026-12-10T09:06:00.000Z',
        ],
      );

      appendHistory(records, {
        action: 'notice_publish',
        actorId: 1,
        actorLabel: 'Ada Lovelace (admin)',
        actorType: 'user',
        entityId: '1',
        entityType: 'notice_version',
        newValue: '1',
        occurredAt: '2026-12-10T09:00:00.000Z',
        summary: 'Published staff notice version 1.',
      });

      // Apply Migration 10.
      migrateRecordsDatabase(records, clock);

      const migrationRow: Tests_Lib_NoticeUuidMigration_Row = records.get(
        'SELECT version FROM schema_migrations WHERE version = 10;',
        [],
      );

      expect(migrationRow).toBeDefined();

      const fkViolations: Tests_Lib_NoticeUuidMigration_Rows = records.all('PRAGMA foreign_key_check;', []);

      expect(fkViolations).toEqual([]);

      const rawVersions: Tests_Lib_NoticeUuidMigration_Rows = records.all(
        'SELECT rowid, version, body_markdown, published_at, published_by FROM notice_versions ORDER BY rowid ASC;',
        [],
      );

      expect(rawVersions).toHaveLength(2);

      const v1Uuid: Tests_Lib_NoticeUuidMigration_String = String(rawVersions[0]!['version']);
      const v2Uuid: Tests_Lib_NoticeUuidMigration_String = String(rawVersions[1]!['version']);

      expect(z.string().uuid().safeParse(v1Uuid)['success']).toBe(true);

      expect(z.string().uuid().safeParse(v2Uuid)['success']).toBe(true);

      expect(v1Uuid).not.toBe(v2Uuid);

      expect(rawVersions[0]!['body_markdown']).toBe('# Legacy Notice Version 1');

      expect(rawVersions[1]!['body_markdown']).toBe('# Legacy Notice Version 2');

      // Latest and version listing order must preserve publication order (v2 before v1).
      const latest: Tests_Lib_NoticeUuidMigration_Latest = getLatestNoticeVersion(records);

      expect((latest !== null) ? latest['version'] : null).toBe(v2Uuid);

      const versions: Tests_Lib_NoticeUuidMigration_Versions = listNoticeVersions(records);

      expect(versions.map((item) => item['version'])).toEqual([
        v2Uuid,
        v1Uuid,
      ]);

      // Acknowledgments must map in lockstep and show Alice current (v2) and Bob outdated (v1).
      const ackStatuses: Tests_Lib_NoticeUuidMigration_AckStatuses = listNoticeAcknowledgments(records);

      expect(ackStatuses).toEqual([
        {
          acknowledgedAt: '2026-12-10T09:10:00.000Z',
          acknowledgedVersion: v2Uuid,
          current: true,
          displayName: 'Alice Smith',
          personId: 10,
          role: 'employee',
        },
        {
          acknowledgedAt: '2026-12-10T09:06:00.000Z',
          acknowledgedVersion: v1Uuid,
          current: false,
          displayName: 'Bob Jones',
          personId: 11,
          role: 'employee',
        },
      ]);

      // All 4 immutability triggers must still abort mutations.
      expect(() => records.run(
        'UPDATE notice_versions SET body_markdown = ? WHERE version = ?;',
        [
          'Tampered',
          v1Uuid,
        ],
      )).toThrow('Published staff notices cannot be changed.');

      expect(() => records.run(
        'DELETE FROM notice_versions WHERE version = ?;',
        [v1Uuid],
      )).toThrow('Published staff notices cannot be deleted.');

      expect(() => records.run(
        'UPDATE notice_acknowledgments SET acknowledged_at = ? WHERE person_id = ? AND version = ?;',
        [
          '2026-12-11T00:00:00.000Z',
          10,
          v1Uuid,
        ],
      )).toThrow('Staff notice acknowledgments cannot be changed.');

      expect(() => records.run(
        'DELETE FROM notice_acknowledgments WHERE person_id = ? AND version = ?;',
        [
          10,
          v1Uuid,
        ],
      )).toThrow('Staff notice acknowledgments cannot be deleted.');

      // Existing hash-chained history rows must remain untouched and valid.
      const chain: Tests_Lib_NoticeUuidMigration_ChainResult = verifyHistoryChain(records);

      expect(chain['valid']).toBe(true);

      records.close();
    } finally {
      await rm(directory, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  it('migrates empty notice tables cleanly and preserves non-null device_id foreign keys', async () => {
    const directory: Tests_Lib_NoticeUuidMigration_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-notice-uuid-empty-'));

    try {
      const clock: Tests_Lib_NoticeUuidMigration_Clock = createFakeClock('2026-12-28T16:30:00.000Z');
      const emptyRecords: Tests_Lib_NoticeUuidMigration_Records = new Database(join(directory, 'empty.sqlite'));

      migrateRecordsDatabase(emptyRecords, clock, 9);

      migrateRecordsDatabase(emptyRecords, clock);

      expect(emptyRecords.all('PRAGMA foreign_key_check;', [])).toEqual([]);

      expect(getLatestNoticeVersion(emptyRecords)).toBeNull();

      emptyRecords.close();

      const deviceRecords: Tests_Lib_NoticeUuidMigration_Records = new Database(join(directory, 'device.sqlite'));

      migrateRecordsDatabase(deviceRecords, clock, 9);

      deviceRecords.run(
        'INSERT INTO users (id, username, display_name, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?);',
        [
          1,
          'ada',
          'Ada Lovelace',
          'admin',
          'active',
          '2026-12-01T10:00:00.000Z',
        ],
      );

      deviceRecords.run(
        'INSERT INTO people (id, first_name, last_name, display_name, checkin_name, status) VALUES (?, ?, ?, ?, ?, ?);',
        [
          10,
          'Alice',
          'Smith',
          'Alice Smith',
          'Alice Smith',
          'active',
        ],
      );

      deviceRecords.run(
        'INSERT INTO devices (id, kind, person_id, label, token_hash, signed_in_at, last_seen_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
        [
          50,
          'personal',
          10,
          'Alice Phone',
          'hash-50',
          '2026-12-01T10:00:00.000Z',
          '2026-12-01T10:00:00.000Z',
          '2027-12-01T10:00:00.000Z',
        ],
      );

      deviceRecords.run(
        'INSERT INTO notice_versions (version, body_markdown, published_at, published_by) VALUES (?, ?, ?, ?);',
        [
          1,
          '# Legacy Device Notice',
          '2026-12-10T09:00:00.000Z',
          1,
        ],
      );

      deviceRecords.run(
        'INSERT INTO notice_acknowledgments (person_id, version, acknowledged_at, device_id) VALUES (?, ?, ?, ?);',
        [
          10,
          1,
          '2026-12-10T09:05:00.000Z',
          50,
        ],
      );

      migrateRecordsDatabase(deviceRecords, clock);

      expect(deviceRecords.all('PRAGMA foreign_key_check;', [])).toEqual([]);

      const ackRow: Tests_Lib_NoticeUuidMigration_Row = deviceRecords.get(
        'SELECT person_id, version, device_id FROM notice_acknowledgments WHERE person_id = 10;',
        [],
      );

      expect(ackRow).toBeDefined();

      expect((ackRow !== undefined) ? ackRow['device_id'] : null).toBe(50);

      expect(z.string().uuid().safeParse((ackRow !== undefined) ? String(ackRow['version']) : '')['success']).toBe(true);

      deviceRecords.close();
    } finally {
      await rm(directory, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  return;
});
