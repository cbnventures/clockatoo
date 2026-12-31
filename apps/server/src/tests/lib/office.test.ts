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
import {
  buildQrPosterInfo,
  getOfficeOverview,
  updateOfficeLocation,
} from '../../lib/office.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../../lib/schema.js';
import { initializeSettings } from '../../lib/settings.js';
import { createUser } from '../../lib/users.js';

import type {
  Tests_Lib_Office_OfficeStore_Admin,
  Tests_Lib_Office_OfficeStore_Clock,
  Tests_Lib_Office_OfficeStore_Directory,
  Tests_Lib_Office_OfficeStore_Evidence,
  Tests_Lib_Office_OfficeStore_NumericPoster,
  Tests_Lib_Office_OfficeStore_Overview,
  Tests_Lib_Office_OfficeStore_Poster,
  Tests_Lib_Office_OfficeStore_Records,
  Tests_Lib_Office_OfficeStore_UpdatedOffice,
} from '../../types/tests/lib/office.test.d.ts';

/**
 * Tests - Lib - Office - Store.
 *
 * Covers office location updates, overview lookup, and QR posters.
 *
 * @since 1.0.0
 */
describe('officeStore', () => {
  it('manages office location and QR poster', async () => {
    const directory: Tests_Lib_Office_OfficeStore_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-office-test-'));

    try {
      const clock: Tests_Lib_Office_OfficeStore_Clock = createFakeClock('2026-12-25T16:00:00.000Z');
      const records: Tests_Lib_Office_OfficeStore_Records = new Database(join(directory, 'records.sqlite'));
      const evidence: Tests_Lib_Office_OfficeStore_Evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

      migrateRecordsDatabase(records, clock);

      migrateEvidenceDatabase(evidence, clock);

      initializeSettings(records);

      const admin: Tests_Lib_Office_OfficeStore_Admin = createUser(records, {
        displayName: 'Ada Lovelace',
        role: 'admin',
        username: 'ada',
      }, {
        actorId: 1,
        actorLabel: 'System',
        clock,
      });
      const updatedOffice: Tests_Lib_Office_OfficeStore_UpdatedOffice = updateOfficeLocation(records, {
        latitude: 30.0001,
        longitude: -95.0002,
        name: 'Main Office',
        radiusM: 200,
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });

      expect(updatedOffice['name']).toBe('Main Office');

      expect(updatedOffice['radiusM']).toBe(200);

      const overview: Tests_Lib_Office_OfficeStore_Overview = getOfficeOverview(records);

      expect(overview['office']['name']).toBe('Main Office');

      // QR poster warns on numeric IP addresses and stays clear on domain names.
      const domainPoster: Tests_Lib_Office_OfficeStore_Poster = await buildQrPosterInfo('https://clock.example.com');

      expect(domainPoster['usesNumericAddress']).toBe(false);

      expect(domainPoster['qrSvg']).toContain('<svg');

      const numericPoster: Tests_Lib_Office_OfficeStore_NumericPoster = await buildQrPosterInfo('https://192.168.1.50:22606');

      expect(numericPoster['usesNumericAddress']).toBe(true);

      expect(numericPoster['warning']).not.toBe(null);

      records.close();

      evidence.close();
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
