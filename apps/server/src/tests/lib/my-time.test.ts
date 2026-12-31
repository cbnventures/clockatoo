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
import { getMyTime } from '../../lib/my-time.js';
import {
  acknowledgeNotice,
  getLatestNoticeVersion,
  publishStaffNotice,
} from '../../lib/notice.js';
import { updateOfficeLocation } from '../../lib/office.js';
import { createPerson } from '../../lib/people.js';
import {
  servePunchPhoto,
  submitPunch,
} from '../../lib/punches.js';
import { submitFixRequest } from '../../lib/review.js';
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
import { createUser } from '../../lib/users.js';

import type {
  Tests_Lib_MyTime_MyTime_Clock,
  Tests_Lib_MyTime_MyTime_Directory,
  Tests_Lib_MyTime_MyTime_Evidence,
  Tests_Lib_MyTime_MyTime_Records,
  Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Admin,
  Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Device,
  Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Jane,
  Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Link,
  Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Result,
  Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Sam,
  Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Views,
} from '../../types/tests/lib/my-time.test.d.ts';

/**
 * Tests - Lib - My Time - My Time.
 *
 * Verifies employee My time scoping: own entries, own photos without writing
 * Manager/Admin evidence_views rows, own edit trail, and own fix requests.
 *
 * @since 1.0.0
 */
describe('myTime', () => {
  let directory: Tests_Lib_MyTime_MyTime_Directory = '';
  let clock: Tests_Lib_MyTime_MyTime_Clock = createFakeClock('2026-12-25T14:00:00.000Z');
  let records: Tests_Lib_MyTime_MyTime_Records = undefined;
  let evidence: Tests_Lib_MyTime_MyTime_Evidence = undefined;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-my-time-test-'));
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

  it('returns own entries edit trail and fix requests without logging evidence views', async () => {
    if (records === undefined || evidence === undefined) {
      throw new Error('Fixture missing.');
    }

    const admin: Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Admin = createUser(records, {
      displayName: 'Ada Lovelace',
      role: 'admin',
      username: 'ada',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const jane: Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Jane = createPerson(records, {
      checkinName: 'Jane Doe',
      firstName: 'Jane',
      lastName: 'Doe',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });
    const sam: Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Sam = createPerson(records, {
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

    const link: Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Link = issuePhoneSignInLink(records, jane['id'], admin['id'], clock);
    const device: Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Device = redeemPhoneSignInLink(records, {
      clientAddress: '198.51.100.10',
      label: 'iPhone, Safari',
      token: link['token'],
    }, clock);

    acknowledgeNotice(records, {
      deviceId: device['deviceId'],
      personId: jane['id'],
      version: (getLatestNoticeVersion(records) ?? { version: '' })['version'],
    }, clock);

    await submitPunch(records, evidence, {
      clientAddress: '198.51.100.10',
      deviceId: device['deviceId'],
      latitude: 30,
      locationAccuracyM: 10,
      locationStatus: 'captured',
      longitude: -95,
      personId: jane['id'],
      photoBase64: Image.encodeRgba(createTestCard(320, 240), 320, 240, 85).toString('base64'),
      photoStatus: 'captured',
    }, clock);

    // Add an entry for Sam so we verify Jane never sees Sam's entries or edits.
    addManagerTimeEntry(records, {
      endTime: '17:00',
      personId: sam['id'],
      reasonCode: 'remote_work',
      startTime: '09:00',
      type: 'remote',
      workDate: '2026-12-24',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    submitFixRequest(records, jane, {
      endTime: '16:00',
      note: 'Missed clock-in yesterday.',
      startTime: '08:00',
      type: 'worked',
      workDate: '2026-12-24',
    }, clock);

    clock.advanceMilliseconds(60 * 60 * 1000);

    const myTime: Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Result = getMyTime(records, evidence, jane, undefined, clock);

    expect(myTime['totals']['workedMinutes']).toBe(60);

    expect(myTime['fixRequests']).toHaveLength(1);

    expect(myTime['editTrail'].some((row) => row['summary'].includes('Sam'))).toBe(false);

    // Employee viewing own photo never logs to evidence_views.
    servePunchPhoto(records, evidence, {
      punchId: 1,
      viewerId: jane['id'],
      viewerRole: 'employee',
    }, clock);

    const views: Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Views = records.all('SELECT id FROM evidence_views;', []);

    expect(views).toHaveLength(0);

    return;
  });

  return;
});
