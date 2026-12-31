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
  listEmployeeEditTrail,
  queryHistory,
} from '../../lib/history-query.js';
import { createPerson } from '../../lib/people.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';
import {
  initializeSettings,
  updateSettings,
} from '../../lib/settings.js';
import {
  addManagerTimeEntry,
  editTimeEntry,
} from '../../lib/time-entries.js';
import { createUser } from '../../lib/users.js';

import type {
  Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_Clock,
  Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_Directory,
  Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_Admin,
  Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_Entry,
  Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_Jane,
  Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_PageResult,
  Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_Sam,
  Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_Trail,
  Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_Records,
} from '../../types/tests/lib/history-query.test.d.ts';

/**
 * Tests - Lib - History Query - History Query And Employee Trail.
 *
 * Verifies read-only History filtering by person, actor, action, date range,
 * and pagination, plus strict isolation of an employee's own edit trail.
 *
 * @since 1.0.0
 */
describe('historyQueryAndEmployeeTrail', () => {
  let directory: Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_Directory = '';
  let clock: Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_Clock = createFakeClock('2026-12-25T14:00:00.000Z');
  let records: Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_Records = undefined;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-history-query-test-'));
    clock = createFakeClock('2026-12-25T14:00:00.000Z');
    records = new Database(join(directory, 'records.sqlite'));

    migrateRecordsDatabase(records, clock);

    initializeSettings(records);

    return;
  });

  afterEach(async () => {
    if (records !== undefined) {
      records.close();
      records = undefined;
    }

    await rm(directory, {
      force: true,
      recursive: true,
    });

    return;
  });

  it('filters paginates full history and scopes employee edit trail', () => {
    if (records === undefined) {
      throw new Error('Fixture missing.');
    }

    const admin: Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_Admin = createUser(records, {
      displayName: 'Ada Lovelace',
      role: 'admin',
      username: 'ada',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const jane: Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_Jane = createPerson(records, {
      checkinName: 'Jane Doe',
      firstName: 'Jane',
      lastName: 'Doe',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });
    const sam: Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_Sam = createPerson(records, {
      checkinName: 'Sam Lee',
      firstName: 'Sam',
      lastName: 'Lee',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    updateSettings(records, {
      company_name: 'Acme Workshop',
      pay_period_anchor_date: '2026-12-20',
      pay_period_type: 'biweekly',
      time_zone: 'America/Chicago',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    const janeEntry: Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_Entry = addManagerTimeEntry(records, {
      endTime: '17:00',
      personId: jane['id'],
      reasonCode: 'remote_work',
      startTime: '09:00',
      type: 'remote',
      workDate: '2026-12-25',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    editTimeEntry(records, janeEntry['id'], {
      endTime: '17:30',
      reasonCode: 'employee_request',
      reasonNote: 'Finished client call.',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    addManagerTimeEntry(records, {
      minutes: 480,
      personId: sam['id'],
      reasonCode: 'paid_time_off',
      type: 'pto',
      workDate: '2026-12-25',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    const allPage: Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_PageResult = queryHistory(records, {
      page: 1,
      pageSize: 10,
    });

    expect(allPage['totalCount']).toBeGreaterThanOrEqual(7);

    expect(allPage['availableActions']).toContain('edit');

    const janeOnly: Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_PageResult = queryHistory(records, {
      action: 'edit',
      personId: jane['id'],
      startDate: '2026-12-25',
    });

    expect(janeOnly['entries']).toHaveLength(1);

    expect(janeOnly['entries'][0] !== undefined && janeOnly['entries'][0]['fieldName']).toBe('end_at');

    // Employee edit trail for Jane includes ONLY Jane's time changes, never Sam's or company settings.
    const janeTrail: Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_Trail = listEmployeeEditTrail(records, jane['id'], janeEntry['payPeriodId']);

    expect(janeTrail.length).toBeGreaterThanOrEqual(2);

    expect(janeTrail.every((row) => row['entityType'] === 'time_entry' || row['entityType'] === 'review_item')).toBe(true);

    expect(janeTrail.some((row) => row['summary'].includes('Sam'))).toBe(false);

    return;
  });

  return;
});
