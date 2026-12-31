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
import { Runner as Image } from '../../lib/image.js';
import {
  acknowledgeNotice,
  getLatestNoticeVersion,
  publishStaffNotice,
} from '../../lib/notice.js';
import { updateOfficeLocation } from '../../lib/office.js';
import { createPerson } from '../../lib/people.js';
import {
  logRefusedPunch,
  submitPunch,
} from '../../lib/punches.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../../lib/schema.js';
import {
  initializeSettings,
  updateSettings,
} from '../../lib/settings.js';
import { createTestCard } from '../../lib/test-card.js';
import { addManagerTimeEntry } from '../../lib/time-entries.js';
import { getTodayBoard } from '../../lib/today.js';
import { createUser } from '../../lib/users.js';

import type {
  Tests_Lib_Today_TodayBoard_Clock,
  Tests_Lib_Today_TodayBoard_Directory,
  Tests_Lib_Today_TodayBoard_Evidence,
  Tests_Lib_Today_TodayBoard_Records,
  Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Admin,
  Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Board,
  Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Device,
  Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Employee,
  Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_EmployeeCard,
  Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Link,
  Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Manager,
  Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_ViewRows,
} from '../../types/tests/lib/today.test.d.ts';

/**
 * Tests - Lib - Today - Board.
 *
 * Verifies live Today board cards, hours today and this workweek, near-overtime
 * badge, refused-punch banner counts, filters, and location view logging.
 *
 * @since 1.0.0
 */
describe('todayBoard', () => {
  let directory: Tests_Lib_Today_TodayBoard_Directory = '';
  let clock: Tests_Lib_Today_TodayBoard_Clock = createFakeClock('2026-12-25T14:00:00.000Z');
  let records: Tests_Lib_Today_TodayBoard_Records = undefined;
  let evidence: Tests_Lib_Today_TodayBoard_Evidence = undefined;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-today-test-'));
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

  it('summarizes live status hours near overtime refused count and logs location views', async () => {
    if (records === undefined || evidence === undefined) {
      throw new Error('Fixture missing.');
    }

    const admin: Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Admin = createUser(records, {
      displayName: 'Ada Lovelace',
      role: 'admin',
      username: 'ada',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const manager: Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Manager = createUser(records, {
      displayName: 'Grace Hopper',
      role: 'manager',
      username: 'grace',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });
    const employee: Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Employee = createPerson(records, {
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

    // Add 35 hours earlier in the workweek (Mon-Thu: 2026-12-21..24) so today's 2h puts Jane into near_overtime (37h >= 36h).
    for (const day of [
      '2026-12-21',
      '2026-12-22',
      '2026-12-23',
      '2026-12-24',
    ]) {
      addManagerTimeEntry(records, {
        endTime: '16:45',
        personId: employee['id'],
        reasonCode: 'remote_work',
        startTime: '08:00',
        type: 'remote',
        workDate: day,
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        actorRole: 'admin',
        clock,
      });
    }

    const link: Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Link = issuePhoneSignInLink(records, employee['id'], manager['id'], clock);
    const device: Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Device = redeemPhoneSignInLink(records, {
      clientAddress: '198.51.100.10',
      label: 'iPhone, Safari',
      token: link['token'],
    }, clock);

    acknowledgeNotice(records, {
      deviceId: device['deviceId'],
      personId: employee['id'],
      version: (getLatestNoticeVersion(records) ?? { version: '' })['version'],
    }, clock);

    await submitPunch(records, evidence, {
      clientAddress: '198.51.100.10',
      deviceId: device['deviceId'],
      latitude: 30.0001,
      locationAccuracyM: 15,
      locationStatus: 'captured',
      longitude: -95.0001,
      personId: employee['id'],
      photoBase64: Image.encodeRgba(createTestCard(320, 240), 320, 240, 85).toString('base64'),
      photoStatus: 'captured',
    }, clock);

    // Log 2 refused punches today.
    logRefusedPunch(records, evidence, {
      attemptedAt: clock.now().toISOString(),
      clientAddress: '203.0.113.55',
      deviceId: device['deviceId'],
      personId: employee['id'],
      reason: 'off_network',
    });

    logRefusedPunch(records, evidence, {
      attemptedAt: clock.now().toISOString(),
      clientAddress: '203.0.113.56',
      reason: 'off_network',
    });

    // Advance 2 hours so Jane has 120 minutes today and 37 hours this week.
    clock.advanceMilliseconds(2 * 60 * 60 * 1000);

    const board: Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Board = getTodayBoard(records, evidence, {
      filter: 'all',
      viewerId: manager['id'],
      viewerRole: 'manager',
    }, clock);

    expect(board['totalCount']).toBe(1);

    expect(board['clockedInCount']).toBe(1);

    expect(board['refusedTodayCount']).toBe(2);

    const janeCard: Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_EmployeeCard = board['cards'].find((card) => card['personId'] === employee['id']);

    expect(janeCard).toBeDefined();

    if (janeCard !== undefined) {
      expect(janeCard['status']).toBe('clocked_in');

      expect(janeCard['minutesToday']).toBe(120);

      expect(janeCard['overtimeStatus']).toBe('near_overtime');

      expect(janeCard['latestPunch'] !== null && janeCard['latestPunch']['hasPhoto']).toBe(true);

      expect(
        janeCard['latestPunch'] !== null
        && janeCard['latestPunch']['location'] !== null
        && janeCard['latestPunch']['location']['hasCoordinates'],
      ).toBe(true);
    }

    // Viewing Today as Manager logs location view in evidence_views.
    const views: Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_ViewRows = records.all(
      'SELECT viewer_id, what FROM evidence_views;',
      [],
    );

    expect(views).toEqual([{
      viewer_id: manager['id'],
      what: 'location',
    }]);

    // Filter 'clocked_in' returns only Jane.
    const clockedInBoard: Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Board = getTodayBoard(records, evidence, {
      filter: 'clocked_in',
      viewerId: manager['id'],
      viewerRole: 'manager',
    }, clock);

    expect(clockedInBoard['cards']).toHaveLength(1);

    return;
  });

  return;
});
