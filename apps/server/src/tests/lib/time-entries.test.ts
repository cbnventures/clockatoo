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
import { Runner as Image } from '../../lib/image.js';
import {
  acknowledgeNotice,
  getLatestNoticeVersion,
  publishStaffNotice,
} from '../../lib/notice.js';
import { updateOfficeLocation } from '../../lib/office.js';
import { createPerson } from '../../lib/people.js';
import { submitPunch } from '../../lib/punches.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../../lib/schema.js';
import {
  initializeSettings,
  updateSettings,
} from '../../lib/settings.js';
import { createTestCard } from '../../lib/test-card.js';
import {
  addManagerTimeEntry,
  clockOutTimeEntry,
  editTimeEntry,
  getPersonTimesheet,
  getPunchLocationDetails,
  syncOpenShiftFlags,
  voidTimeEntry,
} from '../../lib/time-entries.js';
import { createUser } from '../../lib/users.js';

import type {
  Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_AdminOwn,
  Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_ClientSite,
  Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_Db,
  Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_EmployeePerson,
  Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_ManagerPerson,
  Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_Pto,
  Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_Verification,
  Tests_Lib_TimeEntries_TimeEntries_Admin,
  Tests_Lib_TimeEntries_TimeEntries_Clock,
  Tests_Lib_TimeEntries_TimeEntries_Directory,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_ClockedOut,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_DeviceLink,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_Edited,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_EditRows,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_EntryId,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_LocEmployee,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_LocForbidden,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_LocManager,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_OpenFlags,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_PunchId,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_PunchIn,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_PunchRow,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_SignedIn,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_Timesheet,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_ViewRows,
  Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_Voided,
  Tests_Lib_TimeEntries_TimeEntries_Employee,
  Tests_Lib_TimeEntries_TimeEntries_Evidence,
  Tests_Lib_TimeEntries_TimeEntries_Manager,
  Tests_Lib_TimeEntries_TimeEntries_Records,
} from '../../types/tests/lib/time-entries.test.d.ts';

/**
 * Tests - Lib - Time Entries - Time Entries.
 *
 * Verifies manager-added time, edits with reasons and correlated history,
 * void-not-delete, clock-out resolution, overlap checks, role boundaries,
 * person timesheet grouping, and location view logging.
 *
 * @since 1.0.0
 */
describe('timeEntries', () => {
  let directory: Tests_Lib_TimeEntries_TimeEntries_Directory = '';
  let clock: Tests_Lib_TimeEntries_TimeEntries_Clock = createFakeClock('2026-12-25T14:00:00.000Z');
  let records: Tests_Lib_TimeEntries_TimeEntries_Records = undefined;
  let evidence: Tests_Lib_TimeEntries_TimeEntries_Evidence = undefined;
  let admin: Tests_Lib_TimeEntries_TimeEntries_Admin = undefined;
  let manager: Tests_Lib_TimeEntries_TimeEntries_Manager = undefined;
  let employee: Tests_Lib_TimeEntries_TimeEntries_Employee = undefined;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-time-entries-test-'));
    clock = createFakeClock('2026-12-25T14:00:00.000Z');
    records = new Database(join(directory, 'records.sqlite'));
    evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    admin = createUser(records, {
      displayName: 'Ada Lovelace',
      role: 'admin',
      username: 'ada',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });

    manager = createUser(records, {
      displayName: 'Grace Hopper',
      role: 'manager',
      username: 'grace',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    employee = createPerson(records, {
      checkinName: 'Jane Doe',
      firstName: 'Jane',
      lastName: 'Doe',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    updateSettings(records, {
      company_name: 'Acme Workshop',
      notice_backup_option: 'A',
      notice_fallback_device_info: 'Ask your manager for an alternative device.',
      pay_period_anchor_date: '2026-12-20',
      pay_period_type: 'biweekly',
      privacy_contact: 'HR (hr@example.com)',
      time_zone: 'America/Chicago',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    updateOfficeLocation(records, {
      latitude: 30,
      longitude: -95,
      name: 'Main Office',
      radiusM: 150,
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    publishStaffNotice(records, evidence, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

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

  it('adds manager entries with reasons enforces overlap and blocks manager own time', () => {
    if (
      records === undefined
      || admin === undefined
      || manager === undefined
      || employee === undefined
    ) {
      throw new Error('Fixture missing.');
    }

    const db: Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_Db = records;
    const managerPerson: Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_ManagerPerson = manager;
    const employeePerson: Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_EmployeePerson = employee;

    // Manager cannot add time for themself.
    expect(() => addManagerTimeEntry(db, {
      endTime: '17:00',
      personId: managerPerson['id'],
      reasonCode: 'remote_work',
      startTime: '09:00',
      type: 'remote',
      workDate: '2026-12-25',
    }, {
      actorId: managerPerson['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('Managers cannot edit or resolve their own time');

    // Reason "other" requires a written note.
    expect(() => addManagerTimeEntry(db, {
      endTime: '17:00',
      personId: employeePerson['id'],
      reasonCode: 'other',
      startTime: '09:00',
      type: 'remote',
      workDate: '2026-12-25',
    }, {
      actorId: managerPerson['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('Enter a note when choosing Other');

    // Client site requires a site name.
    expect(() => addManagerTimeEntry(db, {
      endTime: '12:00',
      personId: employeePerson['id'],
      reasonCode: 'client_site',
      startTime: '08:00',
      type: 'client_site',
      workDate: '2026-12-25',
    }, {
      actorId: managerPerson['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('Fill in the client or site name');

    const clientSite: Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_ClientSite = addManagerTimeEntry(db, {
      endTime: '12:00',
      personId: employeePerson['id'],
      reasonCode: 'client_site',
      siteName: 'North Plant',
      startTime: '08:00',
      type: 'client_site',
      workDate: '2026-12-25',
    }, {
      actorId: managerPerson['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    });

    expect(clientSite['origin']).toBe('manager_entry');

    expect(clientSite['siteName']).toBe('North Plant');

    // Overlapping timed entry on same day is rejected.
    expect(() => addManagerTimeEntry(db, {
      endTime: '14:00',
      personId: employeePerson['id'],
      reasonCode: 'remote_work',
      startTime: '11:30',
      type: 'remote',
      workDate: '2026-12-25',
    }, {
      actorId: managerPerson['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('This overlaps another entry on the same day.');

    // End before start is rejected.
    expect(() => addManagerTimeEntry(db, {
      endTime: '13:00',
      personId: employeePerson['id'],
      reasonCode: 'remote_work',
      startTime: '14:00',
      type: 'remote',
      workDate: '2026-12-25',
    }, {
      actorId: managerPerson['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('Enter an end time after the start time.');

    // Non-timed PTO entry stores whole minutes.
    const pto: Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_Pto = addManagerTimeEntry(records, {
      minutes: 240,
      personId: employee['id'],
      reasonCode: 'paid_time_off',
      type: 'pto',
      workDate: '2026-12-26',
    }, {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    });

    expect(pto['minutes']).toBe(240);

    expect(pto['startAt']).toBe(null);

    // Admin CAN add time for a separate check-in person record even if IDs match.
    const adminOwn: Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_AdminOwn = addManagerTimeEntry(records, {
      endTime: '16:00',
      personId: employee['id'],
      reasonCode: 'remote_work',
      startTime: '09:00',
      type: 'remote',
      workDate: '2026-12-27',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    expect(adminOwn['personId']).toBe(employee['id']);

    const verification: Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_Verification = verifyHistoryChain(records);

    expect(verification['valid']).toBe(true);

    return;
  });

  it('edits and voids entries with correlated history never touching punches and clears flags', async () => {
    if (
      records === undefined
      || evidence === undefined
      || admin === undefined
      || manager === undefined
      || employee === undefined
    ) {
      throw new Error('Fixture missing.');
    }

    const link: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_DeviceLink = issuePhoneSignInLink(records, employee['id'], manager['id'], clock);
    const signedIn: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_SignedIn = redeemPhoneSignInLink(records, {
      clientAddress: '198.51.100.10',
      label: 'iPhone, Safari',
      token: link['token'],
    }, clock);

    acknowledgeNotice(records, {
      deviceId: signedIn['deviceId'],
      personId: employee['id'],
      version: (getLatestNoticeVersion(records) ?? { version: '' })['version'],
    }, clock);

    // Employee clocks in outside office area at 08:00 CT (14:00 UTC).
    const punchIn: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_PunchIn = await submitPunch(records, evidence, {
      clientAddress: '198.51.100.10',
      deviceId: signedIn['deviceId'],
      latitude: 30.01,
      locationAccuracyM: 15,
      locationStatus: 'captured',
      longitude: -95.01,
      personId: employee['id'],
      photoBase64: Image.encodeRgba(createTestCard(320, 240), 320, 240, 85).toString('base64'),
      photoStatus: 'captured',
    }, clock);

    expect(punchIn['outcome']).toBe('recorded');

    const entryId: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_EntryId = punchIn['timeEntryId'] ?? 0;
    const punchId: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_PunchId = (punchIn['punch'] === undefined) ? 0 : punchIn['punch']['id'];

    // Advance 13 hours -> syncOpenShiftFlags raises missing_clock_out.
    clock.advanceMilliseconds(13 * 60 * 60 * 1000);

    syncOpenShiftFlags(records, clock);

    const openFlagsBefore: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_OpenFlags = records.all(
      'SELECT kind FROM review_items WHERE time_entry_id = ? AND state = \'open\' ORDER BY kind;',
      [entryId],
    );

    expect(openFlagsBefore.map((row) => String(row['kind']))).toEqual([
      'missing_clock_out',
      'outside_area',
    ]);

    // Manager clocks out employee at 17:00 CT (23:00 UTC), resolving missing_clock_out.
    const clockedOut: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_ClockedOut = clockOutTimeEntry(records, entryId, {
      endDate: '2026-12-25',
      endTime: '17:00',
      reasonCode: 'forgot_clock_out',
      reasonNote: 'Left at 5 PM after loading truck.',
    }, {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    });

    expect(clockedOut['endAt']).toBe('2026-12-25T23:00:00.000Z');

    // Editing type to client_site resolves outside_area and writes correlated per-field history.
    const edited: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_Edited = editTimeEntry(records, entryId, {
      endTime: '17:30',
      reasonCode: 'client_site',
      siteName: 'South Yard',
      type: 'client_site',
    }, {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    });

    expect(edited['type']).toBe('client_site');

    expect(edited['siteName']).toBe('South Yard');

    const editRows: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_EditRows = records.all(
      'SELECT field_name, correlation_id FROM history WHERE entity_type = \'time_entry\' AND entity_id = ? AND action = \'edit\' ORDER BY id ASC;',
      [String(entryId)],
    );

    expect(editRows.length).toBeGreaterThanOrEqual(3);

    const openFlagsAfterEdit: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_OpenFlags = records.all(
      'SELECT kind FROM review_items WHERE time_entry_id = ? AND state = \'open\';',
      [entryId],
    );

    expect(openFlagsAfterEdit).toHaveLength(0);

    // Original punch remains completely unchanged.
    const punchRow: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_PunchRow = records.get(
      'SELECT recorded_at, location_result FROM punches WHERE id = ?;',
      [punchId],
    );

    expect(punchRow !== undefined && punchRow['recorded_at']).toBe('2026-12-25T14:00:00.000Z');

    expect(punchRow !== undefined && punchRow['location_result']).toBe('outside');

    // Person timesheet groups entries and totals cleanly.
    const timesheet: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_Timesheet = getPersonTimesheet(records, evidence, {
      personId: employee['id'],
      viewerId: manager['id'],
      viewerRole: 'manager',
    }, clock);

    expect(timesheet['canEdit']).toBe(true);

    expect(timesheet['totals']['workedMinutes']).toBe(570);

    expect(timesheet['changes'].length).toBeGreaterThan(0);

    // Location details log evidence_views for Manager viewing employee, never for employee viewing own.
    const locManager: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_LocManager = getPunchLocationDetails(records, evidence, {
      punchId,
      viewerId: manager['id'],
      viewerRole: 'manager',
    }, clock);

    expect(typeof locManager).toBe('object');

    const locEmployee: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_LocEmployee = getPunchLocationDetails(records, evidence, {
      punchId,
      viewerId: employee['id'],
      viewerRole: 'employee',
    }, clock);

    expect(typeof locEmployee).toBe('object');

    const locForbidden: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_LocForbidden = getPunchLocationDetails(records, evidence, {
      punchId,
      viewerId: 9999,
      viewerRole: 'employee',
    }, clock);

    expect(locForbidden).toBe('forbidden');

    const viewRows: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_ViewRows = records.all(
      'SELECT viewer_id, punch_id, what FROM evidence_views;',
      [],
    );

    expect(viewRows).toEqual([{
      punch_id: punchId,
      viewer_id: manager['id'],
      what: 'location',
    }]);

    // Voiding keeps the row with status 'voided' and excludes it from totals.
    const voided: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_Voided = voidTimeEntry(records, entryId, {
      reasonCode: 'mistake_punch',
    }, {
      actorId: manager['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    });

    expect(voided['status']).toBe('voided');

    const timesheetAfterVoid: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_Timesheet = getPersonTimesheet(records, evidence, {
      personId: employee['id'],
      viewerId: manager['id'],
      viewerRole: 'manager',
    }, clock);

    expect(timesheetAfterVoid['totals']['workedMinutes']).toBe(0);

    // Additional validation, signoff clearing, locked-period, and edit/clock-out guards.
    const db: Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_Db = records;
    const mgr: Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_ManagerPerson = manager;
    const emp: Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_EmployeePerson = employee;

    expect(() => voidTimeEntry(db, entryId, { reasonCode: 'mistake_punch' }, {
      actorId: mgr['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('already voided');

    expect(() => editTimeEntry(db, entryId, { reasonCode: 'mistake_punch' }, {
      actorId: mgr['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('Voided');

    expect(() => editTimeEntry(db, 99999, { reasonCode: 'mistake_punch' }, {
      actorId: mgr['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('not found');

    expect(() => clockOutTimeEntry(db, entryId, { reasonCode: 'forgot_clock_out' }, {
      actorId: mgr['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('Voided');

    expect(() => addManagerTimeEntry(db, {
      endTime: '17:00',
      personId: emp['id'],
      reasonCode: 'other',
      startTime: '08:00',
      type: 'worked',
      workDate: '2026-12-21',
    }, {
      actorId: mgr['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('Enter a note');

    expect(() => addManagerTimeEntry(db, {
      endTime: '08:00',
      personId: emp['id'],
      reasonCode: 'forgot_clock_in',
      startTime: '17:00',
      type: 'worked',
      workDate: '2026-12-21',
    }, {
      actorId: mgr['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('end time after');

    expect(() => addManagerTimeEntry(db, {
      minutes: 0,
      personId: emp['id'],
      reasonCode: 'paid_time_off',
      type: 'pto',
      workDate: '2026-12-21',
    }, {
      actorId: mgr['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('greater than 0');

    expect(() => addManagerTimeEntry(db, {
      endTime: '12:00',
      personId: emp['id'],
      reasonCode: 'client_site',
      startTime: '09:00',
      type: 'client_site',
      workDate: '2026-12-21',
    }, {
      actorId: mgr['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('client or site name');

    // Add a sick entry, edit its minutes and type to holiday, and verify clearPeriodSignoffs clears prior confirmation/approval.
    const sickEntry: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_Edited = addManagerTimeEntry(db, {
      minutes: 240,
      note: 'Doctor visit.',
      personId: emp['id'],
      reasonCode: 'paid_time_off',
      type: 'sick',
      workDate: '2026-12-21',
    }, {
      actorId: mgr['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    });

    db.run(
      'INSERT INTO period_people (pay_period_id, person_id, confirmed_at, approved_at, approved_by) VALUES (?, ?, ?, ?, ?);',
      [
        sickEntry['payPeriodId'],
        emp['id'],
        clock.now().toISOString(),
        clock.now().toISOString(),
        mgr['id'],
      ],
    );

    const convertedHoliday: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_Edited = editTimeEntry(db, sickEntry['id'], {
      minutes: 480,
      note: 'Company holiday.',
      reasonCode: 'paid_time_off',
      type: 'holiday',
    }, {
      actorId: mgr['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    });

    expect(convertedHoliday['type']).toBe('holiday');

    expect(convertedHoliday['minutes']).toBe(480);

    const signoffRow: Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_PunchRow = db.get(
      'SELECT confirmed_at, approved_at FROM period_people WHERE pay_period_id = ? AND person_id = ?;',
      [
        sickEntry['payPeriodId'],
        emp['id'],
      ],
    );

    expect(signoffRow !== undefined && signoffRow['confirmed_at']).toBeNull();

    expect(signoffRow !== undefined && signoffRow['approved_at']).toBeNull();

    // Locked pay period blocks edits, voids, and additions.
    db.run('UPDATE pay_periods SET state = \'locked\' WHERE id = ?;', [sickEntry['payPeriodId']]);

    expect(() => editTimeEntry(db, sickEntry['id'], {
      minutes: 360,
      reasonCode: 'paid_time_off',
    }, {
      actorId: mgr['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('locked');

    expect(() => voidTimeEntry(db, sickEntry['id'], { reasonCode: 'mistake_punch' }, {
      actorId: mgr['id'],
      actorLabel: 'Grace Hopper (manager)',
      actorRole: 'manager',
      clock,
    })).toThrow('locked');

    expect(getPunchLocationDetails(db, evidence, {
      punchId: 99999,
      viewerId: mgr['id'],
      viewerRole: 'manager',
    }, clock)).toBe('not_found');

    return;
  });

  return;
});
