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

import {
  issuePhoneSignInLink,
  redeemPhoneSignInLink,
} from '../../lib/auth.js';
import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import { verifyHistoryChain } from '../../lib/history.js';
import { publishStaffNotice } from '../../lib/notice.js';
import { updateOfficeLocation } from '../../lib/office.js';
import { createPerson } from '../../lib/people.js';
import {
  logRefusedPunch,
  submitPunch,
} from '../../lib/punches.js';
import {
  acceptReviewFlag,
  approveFixRequest,
  bulkAcceptReviewFlags,
  declineFixRequest,
  listReviewQueue,
  submitFixRequest,
} from '../../lib/review.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../../lib/schema.js';
import {
  initializeSettings,
  updateSettings,
} from '../../lib/settings.js';
import { addManagerTimeEntry } from '../../lib/time-entries.js';
import { createUser } from '../../lib/users.js';

import type {
  Tests_Lib_Review_ReviewQueueAndFixRequests_Clock,
  Tests_Lib_Review_ReviewQueueAndFixRequests_Directory,
  Tests_Lib_Review_ReviewQueueAndFixRequests_Evidence,
  Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Admin,
  Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Approved,
  Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_BulkResult,
  Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Db,
  Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Declined,
  Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Device,
  Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Employee,
  Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_FlagItem,
  Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Link,
  Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Manager,
  Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Queue,
  Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Request,
  Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Verification,
  Tests_Lib_Review_ReviewQueueAndFixRequests_Records,
  Tests_Lib_Review_ReviewQueueAndFixRequests_ShortMealBreak_HistoryRow,
  Tests_Lib_Review_ReviewQueueAndFixRequests_ShortMealBreak_Items,
} from '../../types/tests/lib/review.test.d.ts';

/**
 * Tests - Lib - Review - Queue And Fix Requests.
 *
 * Verifies Review queue listing (flags, fix requests, info-only refused
 * punches), flag acceptance, bulk acceptance, missing_clock_out guard,
 * fix request submission/approval/decline, and manager own-time rules.
 *
 * @since 1.0.0
 */
describe('reviewQueueAndFixRequests', () => {
  let directory: Tests_Lib_Review_ReviewQueueAndFixRequests_Directory = '';
  let clock: Tests_Lib_Review_ReviewQueueAndFixRequests_Clock = createFakeClock('2026-12-25T14:00:00.000Z');
  let records: Tests_Lib_Review_ReviewQueueAndFixRequests_Records = undefined;
  let evidence: Tests_Lib_Review_ReviewQueueAndFixRequests_Evidence = undefined;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-review-test-'));
    clock = createFakeClock('2026-12-25T14:00:00.000Z');
    records = new Database(join(directory, 'records.sqlite'));
    evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    return;
  });

  afterEach(async () => {
    if (records !== undefined) {
      records.close();
      records = undefined;
    }

    if (evidence !== undefined) {
      evidence.close();
      evidence = undefined;
    }

    await rm(directory, {
      force: true,
      recursive: true,
    });

    return;
  });

  it('handles flags bulk accept fix requests approval decline and role limits', async () => {
    if (records === undefined || evidence === undefined) {
      throw new Error('Fixture missing.');
    }

    const db: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Db = records;
    const admin: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Admin = createUser(db, {
      displayName: 'Ada Lovelace',
      role: 'admin',
      username: 'ada',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const manager: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Manager = createUser(db, {
      displayName: 'Grace Hopper',
      role: 'manager',
      username: 'grace',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });
    const employee: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Employee = createPerson(db, {
      checkinName: 'Jane Doe',
      firstName: 'Jane',
      lastName: 'Doe',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    updateSettings(db, {
      company_name: 'Acme Workshop',
      notice_backup_option: 'A',
      notice_fallback_device_info: 'Ask your manager.',
      pay_period_anchor_date: '2026-12-20',
      pay_period_type: 'biweekly',
      privacy_contact: 'HR (hr@example.com)',
      time_zone: 'America/Chicago',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    updateOfficeLocation(db, {
      latitude: 30,
      longitude: -95,
      name: 'Main Office',
      radiusM: 150,
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    publishStaffNotice(db, evidence, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    // Pending-notice punch raises notice_not_acknowledged flag (D3).
    const link: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Link = issuePhoneSignInLink(db, employee['id'], manager['id'], clock);
    const device: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Device = redeemPhoneSignInLink(db, {
      clientAddress: '198.51.100.10',
      label: 'iPhone, Safari',
      token: link['token'],
    }, clock);

    await submitPunch(db, evidence, {
      clientAddress: '198.51.100.10',
      deviceId: device['deviceId'],
      locationStatus: 'exempt',
      personId: employee['id'],
      photoStatus: 'exempt',
    }, clock);

    logRefusedPunch(db, evidence, {
      attemptedAt: clock.now().toISOString(),
      clientAddress: '203.0.113.19',
      deviceId: device['deviceId'],
      personId: employee['id'],
      reason: 'off_network',
    });

    // Employee submits a client-site fix request for yesterday.
    const fixReq: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Request = submitFixRequest(db, employee, {
      endTime: '16:30',
      note: 'Worked at North Plant with inspection team.',
      siteName: 'North Plant',
      startTime: '08:30',
      type: 'client_site',
      workDate: '2026-12-24',
    }, clock);

    expect(fixReq['kind']).toBe('fix_request');

    expect(fixReq['requestSiteName']).toBe('North Plant');

    // A manager who also clocks in has a separate person record; manager cannot approve own request; Admin can.
    const managerPerson: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Employee = createPerson(db, {
      checkinName: 'Grace Hopper',
      firstName: 'Grace',
      lastName: 'Hopper',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });
    const managerReq: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Request = submitFixRequest(db, managerPerson, {
      endTime: '15:00',
      note: 'Remote planning session.',
      startTime: '13:00',
      type: 'remote',
      workDate: '2026-12-24',
    }, clock);

    expect(() => approveFixRequest(db, managerReq['id'], {}, {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('Managers cannot edit or resolve their own time');

    // Advance 13 hours to raise missing_clock_out as well.
    clock.advanceMilliseconds(13 * 60 * 60 * 1000);

    const queue: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Queue = listReviewQueue(db, evidence, {
      kind: 'all',
      state: 'open',
      viewerId: manager['id'],
      viewerRole: 'manager',
    }, clock);

    expect(queue['openCounts']['flags']).toBe(2);

    expect(queue['openCounts']['requests']).toBe(2);

    expect(queue['refusedPunches']).toHaveLength(1);

    const missingFlag: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_FlagItem = queue['items'].find((item) => item['kind'] === 'missing_clock_out');
    const noticeFlag: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_FlagItem = queue['items'].find((item) => item['kind'] === 'notice_not_acknowledged');

    expect(missingFlag).toBeDefined();

    expect(noticeFlag).toBeDefined();

    // Missing clock-out cannot be accepted without ending the shift.
    if (missingFlag !== undefined) {
      expect(() => acceptReviewFlag(db, missingFlag['id'], {}, {
        actorId: manager['id'],
        actorLabel: 'Grace Hopper (manager)',
        actorRole: 'manager',
        clock,
      })).toThrow('Clock out');
    }

    // Bulk accept works on eligible flags.
    if (noticeFlag !== undefined) {
      const bulkResult: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_BulkResult = bulkAcceptReviewFlags(db, [noticeFlag['id']], {
        decisionNote: 'Spoke with Jane to acknowledge notice.',
      }, {
        actorId: manager['id'],
        actorLabel: 'Grace Hopper (manager)',
        actorRole: 'manager',
        clock,
      });

      expect(bulkResult['count']).toBe(1);
    }

    // Manager approves Jane's fix request -> creates time_entry with origin employee_request.
    const approved: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Approved = approveFixRequest(db, fixReq['id'], {
      decisionNote: 'Confirmed client visit.',
    }, {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    });

    expect(approved['entry']['origin']).toBe('employee_request');

    expect(approved['entry']['siteName']).toBe('North Plant');

    expect(approved['item']['state']).toBe('accepted');

    // Admin declines Grace's request with required reason.
    expect(() => declineFixRequest(db, managerReq['id'], { decisionNote: '   ' }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    })).toThrow('Fill in a reason');

    const declined: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Declined = declineFixRequest(db, managerReq['id'], {
      decisionNote: 'Session was on Wednesday instead of Thursday.',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    expect(declined['state']).toBe('declined');

    expect(declined['decisionNote']).toBe('Session was on Wednesday instead of Thursday.');

    const verification: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Verification = verifyHistoryChain(db);

    expect(verification['valid']).toBe(true);

    // Exercise queue filters (flags, requests, refused, all states, personId, dates) and linked-entry fix request approval.
    const filteredFlags: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Queue = listReviewQueue(db, evidence, {
      endDate: '2026-12-31',
      kind: 'flags',
      personId: employee['id'],
      startDate: '2026-12-01',
      state: 'all',
      viewerId: manager['id'],
      viewerRole: 'manager',
    }, clock);

    expect(filteredFlags['items'].length).toBeGreaterThan(0);

    const filteredRequests: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Queue = listReviewQueue(db, evidence, {
      kind: 'requests',
      state: 'all',
      viewerId: manager['id'],
      viewerRole: 'manager',
    }, clock);

    expect(filteredRequests['items'].length).toBeGreaterThanOrEqual(2);

    const filteredRefused: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Queue = listReviewQueue(db, evidence, {
      endDate: '2026-12-31',
      kind: 'refused',
      personId: employee['id'],
      startDate: '2026-12-01',
      viewerId: manager['id'],
      viewerRole: 'manager',
    }, clock);

    expect(filteredRefused['refusedPunches']).toHaveLength(1);

    // Validation & guard paths on submitFixRequest, acceptReviewFlag, bulkAcceptReviewFlags, approveFixRequest, declineFixRequest.
    expect(() => submitFixRequest(db, employee, {
      endTime: '17:00',
      note: 'Bad date.',
      startTime: '08:00',
      type: 'worked',
      workDate: 'not-a-date',
    }, clock)).toThrow('YYYY-MM-DD');

    expect(() => submitFixRequest(db, employee, {
      endTime: '17:00',
      note: '   ',
      startTime: '08:00',
      type: 'worked',
      workDate: '2026-12-23',
    }, clock)).toThrow('Fill in a note');

    expect(() => submitFixRequest(db, employee, {
      endTime: '17:00',
      note: 'Missing site.',
      startTime: '08:00',
      type: 'client_site',
      workDate: '2026-12-23',
    }, clock)).toThrow('client or site name');

    expect(() => submitFixRequest(db, employee, {
      endTime: '08:00',
      note: 'Backwards times.',
      startTime: '17:00',
      type: 'worked',
      workDate: '2026-12-23',
    }, clock)).toThrow('end time after');

    expect(() => submitFixRequest(db, employee, {
      endTime: '17:00',
      note: 'Bad entry link.',
      startTime: '08:00',
      timeEntryId: 99999,
      type: 'worked',
      workDate: '2026-12-23',
    }, clock)).toThrow('not found');

    expect(() => acceptReviewFlag(db, 99999, {}, {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('not found');

    expect(() => acceptReviewFlag(db, fixReq['id'], {}, {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('already closed');

    expect(() => bulkAcceptReviewFlags(db, [], {}, {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('Select at least one');

    if (missingFlag !== undefined) {
      expect(() => bulkAcceptReviewFlags(db, [missingFlag['id']], {}, {
        actorId: manager['id'],
        actorLabel: 'Grace Hopper (manager)',
        actorRole: 'manager',
        clock,
      })).toThrow('cannot be bulk accepted');

      // Submit a linked fix request for the open shift and approve it -> updates existing entry & clears missing_clock_out.
      const linkedReq: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Request = submitFixRequest(db, employee, {
        endTime: '16:00',
        missedMealBreak: true,
        note: 'Forgot to punch out after client site transition.',
        siteName: 'West Annex',
        startTime: '08:15',
        timeEntryId: missingFlag['timeEntryId'] ?? undefined,
        type: 'client_site',
        workDate: '2026-12-25',
      }, clock);

      expect(() => acceptReviewFlag(db, linkedReq['id'], {}, {
        actorId: manager['id'],
        actorLabel: 'Grace Hopper (manager)',
        actorRole: 'manager',
        clock,
      })).toThrow('Approve or decline');

      const linkedApproved: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Approved = approveFixRequest(db, linkedReq['id'], {
        decisionNote: 'Updated open shift.',
      }, {
        actorId: manager['id'],
        actorLabel: 'Grace Hopper (manager)',
        actorRole: 'manager',
        clock,
      });

      expect(linkedApproved['entry']['type']).toBe('client_site');

      expect(linkedApproved['entry']['endAt']).not.toBeNull();

      expect(linkedApproved['entry']['siteName']).toBe('West Annex');

      expect(linkedApproved['entry']['note']).toBe('Forgot to punch out after client site transition.');

      // Verify site_name and note edits were recorded in History and hash chain stays valid.
      const linkedHistoryFields: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Verification = verifyHistoryChain(db);

      expect(linkedHistoryFields['valid']).toBe(true);

      const siteHistoryRow: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_FlagItem = db.get(
        'SELECT id FROM history WHERE entity_type = \'time_entry\' AND entity_id = ? AND field_name = \'site_name\';',
        [String(linkedApproved['entry']['id'])],
      ) as Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_FlagItem;
      const noteHistoryRow: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_FlagItem = db.get(
        'SELECT id FROM history WHERE entity_type = \'time_entry\' AND entity_id = ? AND field_name = \'note\';',
        [String(linkedApproved['entry']['id'])],
      ) as Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_FlagItem;

      expect(siteHistoryRow).toBeDefined();

      expect(noteHistoryRow).toBeDefined();
    }

    expect(() => approveFixRequest(db, 99999, {}, {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('not found');

    expect(() => declineFixRequest(db, 99999, { decisionNote: 'No.' }, {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('not found');

    return;
  });

  it('detects short meal break gaps and supports Pay this break, single-item Keep unpaid, and bulk Accept pay', () => {
    if (records === undefined || evidence === undefined) {
      throw new Error('Fixture missing.');
    }

    const db: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Db = records;
    const admin: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Admin = createUser(db, {
      displayName: 'Ada Lovelace',
      role: 'admin',
      username: 'ada',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const manager: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Manager = createUser(db, {
      displayName: 'Grace Hopper',
      role: 'manager',
      username: 'grace',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });
    const jane: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Employee = createPerson(db, {
      checkinName: 'Jane Doe',
      firstName: 'Jane',
      lastName: 'Doe',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    updateSettings(db, {
      company_name: 'Acme Workshop',
      pay_period_anchor_date: '2026-12-20',
      pay_period_type: 'biweekly',
      time_zone: 'America/Chicago',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    // Day 1: 25-minute gap (between 20m paid short break and 30m upper limit) -> raises short_meal_break.
    addManagerTimeEntry(db, {
      endTime: '12:00',
      personId: jane['id'],
      reasonCode: 'forgot_clock_in',
      startTime: '08:00',
      type: 'worked',
      workDate: '2026-12-21',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    addManagerTimeEntry(db, {
      endTime: '16:25',
      personId: jane['id'],
      reasonCode: 'forgot_clock_in',
      startTime: '12:25',
      type: 'worked',
      workDate: '2026-12-21',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    // Day 2: 24-minute gap -> raises a second short_meal_break for bulk Accept test.
    addManagerTimeEntry(db, {
      endTime: '12:00',
      personId: jane['id'],
      reasonCode: 'forgot_clock_in',
      startTime: '08:00',
      type: 'worked',
      workDate: '2026-12-22',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    addManagerTimeEntry(db, {
      endTime: '16:24',
      personId: jane['id'],
      reasonCode: 'forgot_clock_in',
      startTime: '12:24',
      type: 'worked',
      workDate: '2026-12-22',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    // Day 3: 15-minute gap (<= 20m paid short break) and 35-minute gap (>= 30m) must NOT raise short_meal_break.
    addManagerTimeEntry(db, {
      endTime: '10:00',
      personId: jane['id'],
      reasonCode: 'forgot_clock_in',
      startTime: '08:00',
      type: 'worked',
      workDate: '2026-12-23',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    addManagerTimeEntry(db, {
      endTime: '12:00',
      personId: jane['id'],
      reasonCode: 'forgot_clock_in',
      startTime: '10:15',
      type: 'worked',
      workDate: '2026-12-23',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    addManagerTimeEntry(db, {
      endTime: '16:35',
      personId: jane['id'],
      reasonCode: 'forgot_clock_in',
      startTime: '12:35',
      type: 'worked',
      workDate: '2026-12-23',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    const queue: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Queue = listReviewQueue(db, evidence, {
      kind: 'flags',
      state: 'open',
      viewerId: manager['id'],
      viewerRole: 'manager',
    }, clock);
    const shortMealFlags: Tests_Lib_Review_ReviewQueueAndFixRequests_ShortMealBreak_Items = queue['items'].filter((item) => item['kind'] === 'short_meal_break');

    expect(shortMealFlags).toHaveLength(2);

    const firstFlag: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_FlagItem = shortMealFlags[0];
    const secondFlag: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_FlagItem = shortMealFlags[1];

    expect(firstFlag).toBeDefined();

    expect(secondFlag).toBeDefined();

    if (firstFlag !== undefined && secondFlag !== undefined) {
      expect(firstFlag['gapMinutes']).toBeGreaterThan(20);

      expect(firstFlag['gapMinutes']).toBeLessThan(30);

      // Single-item keep_unpaid logs the exact Policy Lawyer reason.
      const keptUnpaid: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Request = acceptReviewFlag(db, firstFlag['id'], {
        breakDecision: 'keep_unpaid',
      }, {
        actorId: manager['id'],
        actorLabel: 'Grace Hopper (manager)',
        actorRole: 'manager',
        clock,
      });

      expect(keptUnpaid['breakDecision']).toBe('keep_unpaid');

      const unpaidHistory: Tests_Lib_Review_ReviewQueueAndFixRequests_ShortMealBreak_HistoryRow = db.get(
        'SELECT reason_note FROM history WHERE entity_type = \'review_item\' AND entity_id = ? AND action = \'accept\' ORDER BY id DESC LIMIT 1;',
        [String(firstFlag['id'])],
      );

      expect(unpaidHistory).toBeDefined();

      if (unpaidHistory !== undefined) {
        expect(String(unpaidHistory['reason_note'])).toContain('Keep unpaid: meal break, no work done');
      }

      // Bulk accept ALWAYS pays short_meal_break (break_decision = 'pay').
      const bulkPaid: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_BulkResult = bulkAcceptReviewFlags(db, [secondFlag['id']], {}, {
        actorId: manager['id'],
        actorLabel: 'Grace Hopper (manager)',
        actorRole: 'manager',
        clock,
      });

      expect(bulkPaid['count']).toBe(1);

      const paidRow: Tests_Lib_Review_ReviewQueueAndFixRequests_ShortMealBreak_HistoryRow = db.get(
        'SELECT break_decision FROM review_items WHERE id = ?;',
        [secondFlag['id']],
      );

      expect(paidRow).toBeDefined();

      if (paidRow !== undefined) {
        expect(paidRow['break_decision']).toBe('pay');
      }
    }

    const verification: Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Verification = verifyHistoryChain(db);

    expect(verification['valid']).toBe(true);

    return;
  });

  return;
});
