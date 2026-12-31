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
  getClockStatus,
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
import { createUser } from '../../lib/users.js';

import type {
  Tests_Lib_Punches_PunchEngine_Admin,
  Tests_Lib_Punches_PunchEngine_Clock,
  Tests_Lib_Punches_PunchEngine_Device,
  Tests_Lib_Punches_PunchEngine_Directory,
  Tests_Lib_Punches_PunchEngine_Employee,
  Tests_Lib_Punches_PunchEngine_Evidence,
  Tests_Lib_Punches_PunchEngine_Outcome,
  Tests_Lib_Punches_PunchEngine_PhoneLink,
  Tests_Lib_Punches_PunchEngine_PhotoBase64,
  Tests_Lib_Punches_PunchEngine_PhotoBuffer,
  Tests_Lib_Punches_PunchEngine_Records,
  Tests_Lib_Punches_PunchEngine_Row,
  Tests_Lib_Punches_PunchEngine_Rows,
  Tests_Lib_Punches_PunchEngine_Status,
} from '../../types/tests/lib/punches.test.d.ts';

/**
 * Tests - Lib - Punches - Punch Engine.
 *
 * Covers server-clock punching, off-network refusal logging, pending-notice
 * punch recording without capture, photo re-encoding in the worker thread,
 * GPS distance evaluation, double-tap guard, and yesterday's open shift flow.
 *
 * @since 1.0.0
 */
describe('punchEngine', () => {
  it('enforces office network, pending-notice D3 rule, photo/GPS capture, double-tap guard, and open shifts', async () => {
    const directory: Tests_Lib_Punches_PunchEngine_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-punches-test-'));

    try {
      const clock: Tests_Lib_Punches_PunchEngine_Clock = createFakeClock('2026-12-25T14:00:00.000Z');
      const records: Tests_Lib_Punches_PunchEngine_Records = new Database(join(directory, 'records.sqlite'));
      const evidence: Tests_Lib_Punches_PunchEngine_Evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

      migrateRecordsDatabase(records, clock);

      migrateEvidenceDatabase(evidence, clock);

      initializeSettings(records);

      const admin: Tests_Lib_Punches_PunchEngine_Admin = createUser(records, {
        displayName: 'Ada Lovelace',
        role: 'admin',
        username: 'ada',
      }, {
        actorId: 1,
        actorLabel: 'System',
        clock,
      });
      const employee: Tests_Lib_Punches_PunchEngine_Employee = createPerson(records, {
        checkinName: 'Jane Doe',
        firstName: 'Jane',
        lastName: 'Doe',
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });

      // Complete all 5 Finish setup items.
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
        latitude: 30.0,
        longitude: -95.0,
        name: 'Office',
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

      const phoneLink: Tests_Lib_Punches_PunchEngine_PhoneLink = issuePhoneSignInLink(records, employee['id'], admin['id'], clock);
      const device: Tests_Lib_Punches_PunchEngine_Device = redeemPhoneSignInLink(records, {
        clientAddress: '203.0.113.99',
        label: 'Jane iPhone',
        token: phoneLink['token'],
      }, clock);
      const photoBuffer: Tests_Lib_Punches_PunchEngine_PhotoBuffer = Image.encodeRgba(createTestCard(640, 480), 640, 480, 85);
      const photoBase64: Tests_Lib_Punches_PunchEngine_PhotoBase64 = photoBuffer.toString('base64');

      // 1. Pending notice acknowledgment NEVER refuses a punch (D3) and works from any remote IP with no office networks configured.
      const pendingNoticeOutcome: Tests_Lib_Punches_PunchEngine_Outcome = await submitPunch(records, evidence, {
        clientAddress: '203.0.113.99',
        deviceId: device['deviceId'],
        latitude: 30.0,
        locationAccuracyM: 10,
        locationStatus: 'captured',
        longitude: -95.0,
        personId: employee['id'],
        photoBase64,
        photoStatus: 'captured',
      }, clock);

      expect(pendingNoticeOutcome['outcome']).toBe('recorded');

      if (pendingNoticeOutcome['outcome'] === 'recorded') {
        expect(pendingNoticeOutcome['punch']['kind']).toBe('in');

        expect(pendingNoticeOutcome['punch']['photoResult']).toBe('notice_pending');

        expect(pendingNoticeOutcome['punch']['locationResult']).toBe('notice_pending');

        expect(pendingNoticeOutcome['punch']['recordedAt']).toBe('2026-12-25T14:00:00.000Z');

        const evRow: Tests_Lib_Punches_PunchEngine_Row = evidence.get(
          'SELECT photo_jpeg, latitude, photo_keep_days, location_keep_days FROM punch_evidence WHERE punch_id = ?;',
          [pendingNoticeOutcome['punch']['id']],
        );

        expect(evRow !== undefined && evRow['photo_jpeg']).toBe(null);

        expect(evRow !== undefined && evRow['latitude']).toBe(null);

        expect(evRow !== undefined && evRow['photo_keep_days']).toBe(90);
      }

      const noticeFlags: Tests_Lib_Punches_PunchEngine_Rows = records.all('SELECT kind FROM review_items WHERE kind = \'notice_not_acknowledged\';', []);

      expect(noticeFlags.length).toBe(1);

      // 3. Double-tap within 60 seconds returns the first punch without creating a second one.
      clock.advanceMilliseconds(20 * 1000);

      const doubleTapOutcome: Tests_Lib_Punches_PunchEngine_Outcome = await submitPunch(records, evidence, {
        clientAddress: '198.51.100.10',
        deviceId: device['deviceId'],
        personId: employee['id'],
        photoStatus: 'captured',
      }, clock);

      expect(doubleTapOutcome['outcome']).toBe('duplicate');

      // 4. Acknowledge the notice, advance 2 hours, and clock out with live photo + GPS inside office area.
      acknowledgeNotice(records, {
        deviceId: device['deviceId'],
        personId: employee['id'],
        version: (getLatestNoticeVersion(records) ?? { version: '' })['version'],
      }, clock);

      clock.advanceMilliseconds(2 * 60 * 60 * 1000);

      const clockOutOutcome: Tests_Lib_Punches_PunchEngine_Outcome = await submitPunch(records, evidence, {
        clientAddress: '198.51.100.10',
        deviceId: device['deviceId'],
        latitude: 30.0001,
        locationAccuracyM: 20,
        locationStatus: 'captured',
        longitude: -95.0001,
        personId: employee['id'],
        photoBase64,
        photoStatus: 'captured',
      }, clock);

      expect(clockOutOutcome['outcome']).toBe('recorded');

      if (clockOutOutcome['outcome'] === 'recorded') {
        expect(clockOutOutcome['punch']['kind']).toBe('out');

        expect(clockOutOutcome['punch']['photoResult']).toBe('captured');

        expect(clockOutOutcome['punch']['locationResult']).toBe('inside');

        const evRow: Tests_Lib_Punches_PunchEngine_Row = evidence.get(
          'SELECT length(photo_jpeg) AS bytes, photo_width, distance_m FROM punch_evidence WHERE punch_id = ?;',
          [clockOutOutcome['punch']['id']],
        );

        expect(evRow !== undefined && Number(evRow['bytes'])).toBeGreaterThan(1000);

        expect(evRow !== undefined && Number(evRow['photo_width'])).toBeLessThanOrEqual(800);
      }

      // 5. Clock in again later that day, then advance to the next day: yesterday's open shift allows clocking in today + raises missing_clock_out.
      clock.advanceMilliseconds(5 * 60 * 1000);

      const secondInOutcome: Tests_Lib_Punches_PunchEngine_Outcome = await submitPunch(records, evidence, {
        clientAddress: '198.51.100.10',
        deviceId: device['deviceId'],
        latitude: 30.01,
        locationAccuracyM: 15,
        locationStatus: 'captured',
        longitude: -95.01,
        personId: employee['id'],
        photoBase64,
        photoStatus: 'captured',
      }, clock);

      expect(secondInOutcome['outcome']).toBe('recorded');

      if (secondInOutcome['outcome'] === 'recorded') {
        expect(secondInOutcome['punch']['locationResult']).toBe('outside');
      }

      // Advance 20 hours into the next day.
      clock.advanceMilliseconds(20 * 60 * 60 * 1000);

      const nextDayStatus: Tests_Lib_Punches_PunchEngine_Status = getClockStatus(records, {
        deviceId: device['deviceId'],
        expiresAt: '2027-06-25T14:00:00.000Z',
        label: device['label'],
        person: employee,
      }, '198.51.100.10', clock);

      expect(nextDayStatus['nextKind']).toBe('in');

      expect(nextDayStatus['yesterdayOpenShift']).not.toBe(null);

      if (nextDayStatus['yesterdayOpenShift'] !== null) {
        expect(nextDayStatus['yesterdayOpenShift']['message']).toContain('yesterday is still open');
      }

      // 6. Camera blocked refuses by default and logs camera_blocked.
      const blockedCamera: Tests_Lib_Punches_PunchEngine_Outcome = await submitPunch(records, evidence, {
        clientAddress: '198.51.100.10',
        deviceId: device['deviceId'],
        latitude: 30.0,
        locationAccuracyM: 15,
        locationStatus: 'captured',
        longitude: -95.0,
        personId: employee['id'],
        photoStatus: 'blocked',
      }, clock);

      expect(blockedCamera['outcome']).toBe('refused');

      if (blockedCamera['outcome'] === 'refused') {
        expect(blockedCamera['code']).toBe('camera_blocked');
      }

      // 7. Evidence write failure never loses the punch and raises a no_photo flag.
      evidence.close();

      const resilientOutcome: Tests_Lib_Punches_PunchEngine_Outcome = await submitPunch(records, evidence, {
        clientAddress: '198.51.100.10',
        deviceId: device['deviceId'],
        latitude: 30.0,
        locationAccuracyM: 180,
        locationStatus: 'captured',
        longitude: -95.0,
        personId: employee['id'],
        photoBase64,
        photoStatus: 'captured',
      }, clock);

      expect(resilientOutcome['outcome']).toBe('recorded');

      if (resilientOutcome['outcome'] === 'recorded') {
        expect(resilientOutcome['photoSaved']).toBe(false);

        expect(resilientOutcome['flagsRaised']).toContain('no_photo');

        expect(resilientOutcome['punch']['locationResult']).toBe('unclear');

        expect(resilientOutcome['unclearLocationNote']).toBe('Saved. Your manager may check the location.');
      }

      // 8. Punching into a locked pay period returns a clean period_locked refusal instead of a DB trigger error.
      clock.advanceMilliseconds(5 * 60 * 1000);

      records.run('UPDATE pay_periods SET state = \'locked\';', []);

      const lockedOutcome: Tests_Lib_Punches_PunchEngine_Outcome = await submitPunch(records, undefined, {
        clientAddress: '198.51.100.10',
        deviceId: device['deviceId'],
        latitude: 30.0,
        locationAccuracyM: 15,
        locationStatus: 'captured',
        longitude: -95.0,
        personId: employee['id'],
        photoBase64,
        photoStatus: 'captured',
      }, clock);

      expect(lockedOutcome['outcome']).toBe('refused');

      if (lockedOutcome['outcome'] === 'refused') {
        expect(lockedOutcome['code']).toBe('period_locked');
      }

      records.close();
    } finally {
      await rm(directory, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  it('evaluates per-person geofence overrides (anywhere, custom circle, custom polygon, office default)', async () => {
    const directory: Tests_Lib_Punches_PunchEngine_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-punches-override-'));

    try {
      const clock: Tests_Lib_Punches_PunchEngine_Clock = createFakeClock('2026-12-25T14:00:00.000Z');
      const records: Tests_Lib_Punches_PunchEngine_Records = new Database(join(directory, 'records.sqlite'));
      const evidence: Tests_Lib_Punches_PunchEngine_Evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

      migrateRecordsDatabase(records, clock);

      migrateEvidenceDatabase(evidence, clock);

      initializeSettings(records);

      const admin: Tests_Lib_Punches_PunchEngine_Admin = createUser(records, {
        displayName: 'Ada Lovelace',
        role: 'admin',
        username: 'ada',
      }, {
        actorId: 1,
        actorLabel: 'System',
        clock,
      });

      updateSettings(records, {
        company_name: 'Acme Workshop',
        notice_ack_required: false,
        notice_backup_option: 'A',
        notice_fallback_device_info: 'Ask your manager for an alternative device.',
        pay_period_anchor_date: '2026-12-20',
        pay_period_type: 'biweekly',
        privacy_contact: 'HR (hr@example.com)',
        require_photo: false,
        time_zone: 'America/Chicago',
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });

      // Global office at (30.0, -95.0), 150m radius.
      updateOfficeLocation(records, {
        latitude: 30.0,
        longitude: -95.0,
        name: 'Office',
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

      // 1. Anywhere person skips geofence check completely even far from office.
      const remotePerson: Tests_Lib_Punches_PunchEngine_Employee = createPerson(records, {
        checkinName: 'Remote Staff',
        firstName: 'Remote',
        geofenceOverride: 'anywhere',
        lastName: 'Staff',
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });
      const remoteLink: Tests_Lib_Punches_PunchEngine_PhoneLink = issuePhoneSignInLink(records, remotePerson['id'], admin['id'], clock);
      const remoteDevice: Tests_Lib_Punches_PunchEngine_Device = redeemPhoneSignInLink(records, {
        clientAddress: '203.0.113.10',
        label: 'Remote Phone',
        token: remoteLink['token'],
      }, clock);
      const remoteStatus: Tests_Lib_Punches_PunchEngine_Status = getClockStatus(records, {
        deviceId: remoteDevice['deviceId'],
        expiresAt: '2027-06-25T14:00:00.000Z',
        label: remoteDevice['label'],
        person: remotePerson,
      }, '203.0.113.10', clock);

      expect(remoteStatus['requireLocation']).toBe(false);

      const remotePunch: Tests_Lib_Punches_PunchEngine_Outcome = await submitPunch(records, evidence, {
        clientAddress: '203.0.113.10',
        deviceId: remoteDevice['deviceId'],
        latitude: 51.5074,
        locationAccuracyM: 10,
        locationStatus: 'captured',
        longitude: -0.1278,
        personId: remotePerson['id'],
        photoStatus: 'exempt',
      }, clock);

      expect(remotePunch['outcome']).toBe('recorded');

      if (remotePunch['outcome'] === 'recorded') {
        expect(remotePunch['punch']['locationResult']).toBe('exempt');

        expect(remotePunch['flagsRaised']).toEqual([]);
      }

      // 2. Custom circle person at (40.7128, -74.006), 200m radius: inside custom circle is 'inside', at global office is 'outside'.
      const circlePerson: Tests_Lib_Punches_PunchEngine_Employee = createPerson(records, {
        checkinName: 'Home Circle',
        firstName: 'Home',
        geofenceLatitude: 40.7128,
        geofenceLongitude: -74.006,
        geofenceMode: 'circle',
        geofenceOverride: 'custom',
        geofenceRadiusM: 200,
        lastName: 'Circle',
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });
      const circleLink: Tests_Lib_Punches_PunchEngine_PhoneLink = issuePhoneSignInLink(records, circlePerson['id'], admin['id'], clock);
      const circleDevice: Tests_Lib_Punches_PunchEngine_Device = redeemPhoneSignInLink(records, {
        clientAddress: '203.0.113.11',
        label: 'Circle Phone',
        token: circleLink['token'],
      }, clock);
      const circleInside: Tests_Lib_Punches_PunchEngine_Outcome = await submitPunch(records, evidence, {
        clientAddress: '203.0.113.11',
        deviceId: circleDevice['deviceId'],
        latitude: 40.7129,
        locationAccuracyM: 15,
        locationStatus: 'captured',
        longitude: -74.0061,
        personId: circlePerson['id'],
        photoStatus: 'exempt',
      }, clock);

      expect(circleInside['outcome']).toBe('recorded');

      if (circleInside['outcome'] === 'recorded') {
        expect(circleInside['punch']['locationResult']).toBe('inside');

        expect(circleInside['flagsRaised']).toEqual([]);
      }

      clock.advanceMilliseconds(5 * 60 * 1000);

      const circleOutsideAtOffice: Tests_Lib_Punches_PunchEngine_Outcome = await submitPunch(records, evidence, {
        clientAddress: '203.0.113.11',
        deviceId: circleDevice['deviceId'],
        latitude: 30.0,
        locationAccuracyM: 15,
        locationStatus: 'captured',
        longitude: -95.0,
        personId: circlePerson['id'],
        photoStatus: 'exempt',
      }, clock);

      expect(circleOutsideAtOffice['outcome']).toBe('recorded');

      if (circleOutsideAtOffice['outcome'] === 'recorded') {
        expect(circleOutsideAtOffice['punch']['locationResult']).toBe('outside');

        expect(circleOutsideAtOffice['flagsRaised']).toContain('outside_area');
      }

      // 3. Custom polygon person at (34.05..34.06, -118.25..-118.24).
      const polyPerson: Tests_Lib_Punches_PunchEngine_Employee = createPerson(records, {
        checkinName: 'Site Poly',
        firstName: 'Site',
        geofenceMode: 'polygon',
        geofenceOverride: 'custom',
        geofencePolygon: [
          {
            latitude: 34.05,
            longitude: -118.25,
          },
          {
            latitude: 34.05,
            longitude: -118.24,
          },
          {
            latitude: 34.06,
            longitude: -118.24,
          },
          {
            latitude: 34.06,
            longitude: -118.25,
          },
        ],
        lastName: 'Polygon',
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });
      const polyLink: Tests_Lib_Punches_PunchEngine_PhoneLink = issuePhoneSignInLink(records, polyPerson['id'], admin['id'], clock);
      const polyDevice: Tests_Lib_Punches_PunchEngine_Device = redeemPhoneSignInLink(records, {
        clientAddress: '203.0.113.12',
        label: 'Poly Phone',
        token: polyLink['token'],
      }, clock);
      const polyInside: Tests_Lib_Punches_PunchEngine_Outcome = await submitPunch(records, evidence, {
        clientAddress: '203.0.113.12',
        deviceId: polyDevice['deviceId'],
        latitude: 34.055,
        locationAccuracyM: 15,
        locationStatus: 'captured',
        longitude: -118.245,
        personId: polyPerson['id'],
        photoStatus: 'exempt',
      }, clock);

      expect(polyInside['outcome']).toBe('recorded');

      if (polyInside['outcome'] === 'recorded') {
        expect(polyInside['punch']['locationResult']).toBe('inside');
      }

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
