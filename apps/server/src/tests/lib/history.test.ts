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
  appendHistory,
  verifyHistoryChain,
} from '../../lib/history.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';

import type {
  Tests_Lib_History_HashChain_AppendsLinkedRowsAndVerifiesAnUnbrokenChain_FirstHash,
  Tests_Lib_History_HashChain_AppendsLinkedRowsAndVerifiesAnUnbrokenChain_SecondHash,
  Tests_Lib_History_HashChain_AppendsLinkedRowsAndVerifiesAnUnbrokenChain_Verification,
  Tests_Lib_History_HashChain_Clock,
  Tests_Lib_History_HashChain_Database,
  Tests_Lib_History_HashChain_DetectsTamperingWhenARowIsAlteredOutsideTriggers_Verification,
  Tests_Lib_History_HashChain_Directory,
} from '../../types/tests/lib/history.test.d.ts';

/**
 * Tests - Lib - History - Hash Chain.
 *
 * Checks append-only hash chaining across history rows and tamper detection
 * used by verify-history.
 *
 * @since 1.0.0
 */
describe('hashChain', () => {
  let directory: Tests_Lib_History_HashChain_Directory = '';
  let database: Tests_Lib_History_HashChain_Database = undefined;
  let clock: Tests_Lib_History_HashChain_Clock = createFakeClock('2026-12-25T10:00:00.000Z');

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-history-test-'));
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

  it('appends linked rows and verifies an unbroken chain', () => {
    if (database === undefined) {
      throw new Error('Database was not initialized.');
    }

    const firstHash: Tests_Lib_History_HashChain_AppendsLinkedRowsAndVerifiesAnUnbrokenChain_FirstHash = appendHistory(database, {
      action: 'create',
      actorLabel: 'System',
      actorType: 'system',
      entityId: '1',
      entityType: 'person',
      occurredAt: clock.now().toISOString(),
      summary: 'Created first administrator.',
    });

    clock.advanceMilliseconds(5000);

    const secondHash: Tests_Lib_History_HashChain_AppendsLinkedRowsAndVerifiesAnUnbrokenChain_SecondHash = appendHistory(database, {
      action: 'setting_change',
      actorId: 1,
      actorLabel: 'Jane Doe (Admin)',
      actorType: 'person',
      entityId: 'company_name',
      entityType: 'setting',
      fieldName: 'company_name',
      newValue: '"Acme"',
      occurredAt: clock.now().toISOString(),
      oldValue: 'null',
      summary: 'Updated company name.',
    });

    expect(firstHash.length).toBe(64);

    expect(secondHash.length).toBe(64);

    expect(secondHash).not.toBe(firstHash);

    const verification: Tests_Lib_History_HashChain_AppendsLinkedRowsAndVerifiesAnUnbrokenChain_Verification = verifyHistoryChain(database);

    expect(verification).toEqual({
      checkedCount: 2,
      valid: true,
    });

    return;
  });

  it('detects tampering when a row is altered outside triggers', () => {
    if (database === undefined) {
      throw new Error('Database was not initialized.');
    }

    appendHistory(database, {
      action: 'create',
      actorLabel: 'System',
      actorType: 'system',
      entityId: '1',
      entityType: 'person',
      occurredAt: clock.now().toISOString(),
      summary: 'Row one.',
    });

    appendHistory(database, {
      action: 'create',
      actorLabel: 'System',
      actorType: 'system',
      entityId: '2',
      entityType: 'person',
      occurredAt: clock.now().toISOString(),
      summary: 'Row two.',
    });

    // Drop the immutability trigger on this test copy to simulate an offline SQLite file edit.
    database.exec('DROP TRIGGER history_no_update;');

    database.run('UPDATE history SET summary = ? WHERE id = ?;', [
      'Edited offline.',
      1,
    ]);

    const verification: Tests_Lib_History_HashChain_DetectsTamperingWhenARowIsAlteredOutsideTriggers_Verification = verifyHistoryChain(database);

    expect(verification['valid']).toBe(false);

    expect(verification['brokenId']).toBe(1);

    return;
  });

  return;
});
