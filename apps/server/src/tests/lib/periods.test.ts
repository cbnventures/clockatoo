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
import { verifyHistoryChain } from '../../lib/history.js';
import { createPerson } from '../../lib/people.js';
import {
  approveAllReadyInPeriod,
  approvePersonPeriod,
  confirmMyHours,
  getPeriodTimesheets,
  hasConfirmationClearedByEdit,
  listPeriodRevisions,
  lockPayPeriod,
  reopenPayPeriod,
} from '../../lib/periods.js';
import {
  declineFixRequest,
  submitFixRequest,
} from '../../lib/review.js';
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
  Tests_Lib_Periods_PeriodsWorkflow_Board,
  Tests_Lib_Periods_PeriodsWorkflow_Bool,
  Tests_Lib_Periods_PeriodsWorkflow_Bulk,
  Tests_Lib_Periods_PeriodsWorkflow_Clock,
  Tests_Lib_Periods_PeriodsWorkflow_Db,
  Tests_Lib_Periods_PeriodsWorkflow_Directory,
  Tests_Lib_Periods_PeriodsWorkflow_Entry,
  Tests_Lib_Periods_PeriodsWorkflow_HistoryRow,
  Tests_Lib_Periods_PeriodsWorkflow_LockResult,
  Tests_Lib_Periods_PeriodsWorkflow_Number,
  Tests_Lib_Periods_PeriodsWorkflow_Period,
  Tests_Lib_Periods_PeriodsWorkflow_Person,
  Tests_Lib_Periods_PeriodsWorkflow_Records,
  Tests_Lib_Periods_PeriodsWorkflow_Revisions,
  Tests_Lib_Periods_PeriodsWorkflow_Row,
  Tests_Lib_Periods_PeriodsWorkflow_Signoff,
  Tests_Lib_Periods_PeriodsWorkflow_User,
  Tests_Lib_Periods_PeriodsWorkflow_Verification,
} from '../../types/tests/lib/periods.test.d.ts';

/**
 * Tests - Lib - Periods - Workflow.
 *
 * Verifies employee confirmation, manager and admin approval rules, Approve
 * all ready, period locking with immutable revision snapshots, Admin-only
 * reopen with reason, and post-reopen Revision 2 locking.
 *
 * @since 1.0.0
 */
describe('periodsWorkflow', () => {
  let directory: Tests_Lib_Periods_PeriodsWorkflow_Directory = '';
  let clock: Tests_Lib_Periods_PeriodsWorkflow_Clock = createFakeClock('2026-12-10T15:00:00.000Z');
  let records: Tests_Lib_Periods_PeriodsWorkflow_Records = undefined;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-periods-test-'));
    clock = createFakeClock('2026-12-10T15:00:00.000Z');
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

  it('enforces confirm, approve, approve all ready, lock, Admin-only reopen, and Revision 2 snapshots', () => {
    if (records === undefined) {
      throw new Error('Fixture missing.');
    }

    const db: Tests_Lib_Periods_PeriodsWorkflow_Db = records;
    const admin: Tests_Lib_Periods_PeriodsWorkflow_User = createUser(db, {
      displayName: 'Ada Lovelace',
      role: 'admin',
      username: 'ada',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const manager: Tests_Lib_Periods_PeriodsWorkflow_User = createUser(db, {
      displayName: 'Grace Hopper',
      role: 'manager',
      username: 'grace',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });
    const adaPerson: Tests_Lib_Periods_PeriodsWorkflow_Person = createPerson(db, {
      checkinName: 'Ada Lovelace',
      firstName: 'Ada',
      lastName: 'Lovelace',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });
    const gracePerson: Tests_Lib_Periods_PeriodsWorkflow_Person = createPerson(db, {
      checkinName: 'Grace Hopper',
      firstName: 'Grace',
      lastName: 'Hopper',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });
    const jane: Tests_Lib_Periods_PeriodsWorkflow_Person = createPerson(db, {
      checkinName: 'Jane Doe',
      firstName: 'Jane',
      lastName: 'Doe',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });
    const sam: Tests_Lib_Periods_PeriodsWorkflow_Person = createPerson(db, {
      checkinName: 'Sam Lee',
      firstName: 'Sam',
      lastName: 'Lee',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    expect(adaPerson['id']).toBe(admin['id']);

    expect(gracePerson['id']).toBe(manager['id']);

    updateSettings(db, {
      company_name: 'Acme Workshop',
      pay_period_anchor_date: '2026-12-06',
      pay_period_type: 'weekly',
      time_zone: 'America/Chicago',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    // Weekly period 2026-12-06 .. 2026-12-12.
    const janeEntry: Tests_Lib_Periods_PeriodsWorkflow_Entry = addManagerTimeEntry(db, {
      endTime: '17:00',
      personId: jane['id'],
      reasonCode: 'forgot_clock_in',
      startTime: '08:00',
      type: 'worked',
      workDate: '2026-12-07',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });
    const periodId: Tests_Lib_Periods_PeriodsWorkflow_Number = janeEntry['payPeriodId'];

    addManagerTimeEntry(db, {
      endTime: '16:00',
      personId: sam['id'],
      reasonCode: 'forgot_clock_in',
      startTime: '08:00',
      type: 'worked',
      workDate: '2026-12-08',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    addManagerTimeEntry(db, {
      endTime: '16:00',
      personId: manager['id'],
      reasonCode: 'forgot_clock_in',
      startTime: '08:00',
      type: 'worked',
      workDate: '2026-12-08',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    addManagerTimeEntry(db, {
      endTime: '15:00',
      personId: admin['id'],
      reasonCode: 'forgot_clock_in',
      startTime: '08:00',
      type: 'worked',
      workDate: '2026-12-09',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    // Before period ends (Dec 10), employee cannot confirm yet.
    expect(() => confirmMyHours(db, jane, periodId, clock)).toThrow('after the pay period ends');

    // Advance past period end (Dec 13 10:00 AM CT).
    clock.set('2026-12-13T16:00:00.000Z');

    // Jane confirms her hours.
    const janeConfirm: Tests_Lib_Periods_PeriodsWorkflow_Signoff = confirmMyHours(db, jane, periodId, clock);

    expect(janeConfirm['confirmedAt']).not.toBeNull();

    // Open fix request on Sam blocks approval for Sam.
    const samReq: Tests_Lib_Periods_PeriodsWorkflow_HistoryRow = submitFixRequest(db, sam, {
      endTime: '17:00',
      note: 'Missed client check-in.',
      siteName: 'North Yard',
      startTime: '16:00',
      type: 'client_site',
      workDate: '2026-12-08',
    }, clock);

    expect(() => approvePersonPeriod(db, periodId, sam['id'], {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('open flags or fix requests');

    // Manager cannot approve their own hours.
    expect(() => approvePersonPeriod(db, periodId, manager['id'], {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('Managers cannot approve their own hours');

    // Manager approves all ready: Jane is confirmed with nothing open -> approved; Sam (open request), Grace (own), Ada (not confirmed) skipped.
    const bulk: Tests_Lib_Periods_PeriodsWorkflow_Bulk = approveAllReadyInPeriod(db, periodId, {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    });

    expect(bulk['approvedPersonIds']).toEqual([jane['id']]);

    // Decline Sam's open fix request before approving Sam and locking the period.
    const openReq: Tests_Lib_Periods_PeriodsWorkflow_Board = getPeriodTimesheets(db, {
      payPeriodId: periodId,
      viewerId: admin['id'],
      viewerRole: 'admin',
    }, clock);
    const samRow: Tests_Lib_Periods_PeriodsWorkflow_Row = openReq['rows'].find((row) => row['personId'] === sam['id']);

    expect(samRow).toBeDefined();

    if (samRow !== undefined) {
      expect(samRow['openFixRequestsCount']).toBe(1);
    }

    expect(openReq['canLock']).toBe(false);

    // Editing Jane's hours clears her confirmation and approval, and marks confirmationClearedByEdit.
    editTimeEntry(db, janeEntry['id'], {
      endTime: '17:30',
      reasonCode: 'forgot_clock_out',
    }, {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    });

    const clearedFlag: Tests_Lib_Periods_PeriodsWorkflow_Bool = hasConfirmationClearedByEdit(db, periodId, jane['id']);

    expect(clearedFlag).toBe(true);

    // When employee_confirmation_required is enabled, approving unconfirmed Jane is blocked.
    updateSettings(db, { employee_confirmation_required: true }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    expect(() => approvePersonPeriod(db, periodId, jane['id'], {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('confirm');

    // Turn optional back on so Sam (unconfirmed) can be approved individually after clearing his fix request.
    updateSettings(db, { employee_confirmation_required: false }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    // Jane re-confirms; Admin approves Jane, Manager, and Admin (own timesheet recorded!).
    confirmMyHours(db, jane, periodId, clock);

    approvePersonPeriod(db, periodId, jane['id'], {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    });

    const graceApproved: Tests_Lib_Periods_PeriodsWorkflow_Signoff = approvePersonPeriod(db, periodId, manager['id'], {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    expect(graceApproved['ownTimesheet']).toBe(false);

    const adaApproved: Tests_Lib_Periods_PeriodsWorkflow_Signoff = approvePersonPeriod(db, periodId, admin['id'], {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    expect(adaApproved['ownTimesheet']).toBe(true);

    if (samReq !== undefined) {
      declineFixRequest(db, Number(samReq['id']), {
        decisionNote: 'Duplicate request.',
      }, {
        actorId: manager['id'],
        actorLabel: 'Grace Hopper (manager)',
        actorRole: 'manager',
        clock,
      });
    }

    approvePersonPeriod(db, periodId, sam['id'], {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    });

    // Now lock the period -> Revision 1 created with snapshot.
    const lock1: Tests_Lib_Periods_PeriodsWorkflow_LockResult = lockPayPeriod(db, periodId, {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    });

    expect(lock1['period']['state']).toBe('locked');

    expect(lock1['period']['revision']).toBe(1);

    expect(lock1['revision']['revision']).toBe(1);

    // Locked period blocks edits.
    expect(() => editTimeEntry(db, janeEntry['id'], {
      endTime: '18:00',
      reasonCode: 'forgot_clock_out',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    })).toThrow('locked');

    // Manager cannot reopen; Admin must give a reason.
    expect(() => reopenPayPeriod(db, periodId, 'Need adjustment.', {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('Only an administrator');

    expect(() => reopenPayPeriod(db, periodId, '   ', {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    })).toThrow('Enter a reason');

    // Admin reopens -> existing approvals stay intact until a person's time changes!
    const reopened: Tests_Lib_Periods_PeriodsWorkflow_Period = reopenPayPeriod(db, periodId, 'Missed half-hour adjustment for Jane.', {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    expect(reopened['state']).toBe('open');

    expect(reopened['revision']).toBe(1);

    // Edit Jane -> only Jane's approval clears; Sam, Grace, Ada stay approved.
    editTimeEntry(db, janeEntry['id'], {
      endTime: '18:00',
      reasonCode: 'forgot_clock_out',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    const afterEditBoard: Tests_Lib_Periods_PeriodsWorkflow_Board = getPeriodTimesheets(db, {
      payPeriodId: periodId,
      viewerId: admin['id'],
      viewerRole: 'admin',
    }, clock);

    expect(afterEditBoard['canLock']).toBe(false);

    expect(afterEditBoard['approvedCount']).toBe(3);

    // Re-approve Jane and lock again -> Revision 2!
    approvePersonPeriod(db, periodId, jane['id'], {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    const lock2: Tests_Lib_Periods_PeriodsWorkflow_LockResult = lockPayPeriod(db, periodId, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    expect(lock2['period']['revision']).toBe(2);

    const revisions: Tests_Lib_Periods_PeriodsWorkflow_Revisions = listPeriodRevisions(db, periodId);

    expect(revisions).toHaveLength(2);

    const verification: Tests_Lib_Periods_PeriodsWorkflow_Verification = verifyHistoryChain(db);

    expect(verification['valid']).toBe(true);

    return;
  });

  return;
});
