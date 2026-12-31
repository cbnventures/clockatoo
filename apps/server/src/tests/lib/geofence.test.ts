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
import {
  computePolygonAreaSqM,
  computePolygonCentroid,
  evaluatePolygonDistance,
  validatePolygon,
} from '../../lib/geofence.js';
import {
  acknowledgeNotice,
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
import { createUser } from '../../lib/users.js';

import type {
  Lib_Auth_IssuePhoneSignInLink_Returns,
  Lib_Auth_RedeemPhoneSignInLink_Returns,
} from '../../types/lib/auth.d.ts';
import type { Shared_NoticeVersion } from '../../types/shared.d.ts';
import type {
  Tests_Lib_Geofence_Clock,
  Tests_Lib_Geofence_Directory,
  Tests_Lib_Geofence_DistanceResult,
  Tests_Lib_Geofence_Evidence,
  Tests_Lib_Geofence_Number,
  Tests_Lib_Geofence_Office,
  Tests_Lib_Geofence_Outcome,
  Tests_Lib_Geofence_Person,
  Tests_Lib_Geofence_Point,
  Tests_Lib_Geofence_Points,
  Tests_Lib_Geofence_Records,
  Tests_Lib_Geofence_Row,
  Tests_Lib_Geofence_User,
  Tests_Lib_Geofence_ValidationResult,
} from '../../types/tests/lib/geofence.test.d.ts';

/**
 * Tests - Lib - Geofence - Geofence.
 *
 * Verifies pure-TypeScript polygon validation, centroid and area math,
 * point-in-polygon + edge-distance evaluation, Migration 11 schema columns,
 * and polygon punch classification.
 *
 * @since 1.0.0
 */
describe('geofence', () => {
  it('validates polygon vertices, rejects self-intersection, and computes centroid, area, and edge distance', () => {
    // ~200m x 200m square near Austin, TX (30.2672, -97.7431).
    const square: Tests_Lib_Geofence_Points = [
      {
        latitude: 30.2663,
        longitude: -97.7441,
      },
      {
        latitude: 30.2663,
        longitude: -97.7421,
      },
      {
        latitude: 30.2681,
        longitude: -97.7421,
      },
      {
        latitude: 30.2681,
        longitude: -97.7441,
      },
    ];
    const validRes: Tests_Lib_Geofence_ValidationResult = validatePolygon(square);

    expect(validRes['valid']).toBe(true);

    const centroid: Tests_Lib_Geofence_Point = computePolygonCentroid(square);

    expect(centroid['latitude']).toBeCloseTo(30.2672, 4);

    expect(centroid['longitude']).toBeCloseTo(-97.7431, 4);

    const area: Tests_Lib_Geofence_Number = computePolygonAreaSqM(square);

    expect(area).toBeGreaterThan(30000);

    expect(area).toBeLessThan(45000);

    // Center point is well inside (~95-100m from nearest edge).
    const insideEval: Tests_Lib_Geofence_DistanceResult = evaluatePolygonDistance(30.2672, -97.7431, square);

    expect(insideEval['inside']).toBe(true);

    expect(insideEval['edgeDistanceM']).toBeGreaterThan(80);

    // Point ~150m north of top edge is outside.
    const outsideEval: Tests_Lib_Geofence_DistanceResult = evaluatePolygonDistance(30.2695, -97.7431, square);

    expect(outsideEval['inside']).toBe(false);

    expect(outsideEval['edgeDistanceM']).toBeGreaterThan(130);

    // Bowtie self-intersecting polygon must be rejected.
    const bowtie: Tests_Lib_Geofence_Points = [
      {
        latitude: 30.2663,
        longitude: -97.7441,
      },
      {
        latitude: 30.2681,
        longitude: -97.7421,
      },
      {
        latitude: 30.2681,
        longitude: -97.7441,
      },
      {
        latitude: 30.2663,
        longitude: -97.7421,
      },
    ];

    expect(validatePolygon(bowtie)['valid']).toBe(false);

    // Too few vertices (<3) must be rejected.
    expect(validatePolygon(square.slice(0, 2))['valid']).toBe(false);

    return;
  });

  it('migrates offices in Migration 11, saves polygon centroid, and evaluates polygon punches with accuracy band', async () => {
    const directory: Tests_Lib_Geofence_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-geofence-test-'));

    try {
      const clock: Tests_Lib_Geofence_Clock = createFakeClock('2026-12-28T16:00:00.000Z');
      const records: Tests_Lib_Geofence_Records = new Database(join(directory, 'records.sqlite'));
      const evidence: Tests_Lib_Geofence_Evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

      migrateRecordsDatabase(records, clock, 10);

      migrateRecordsDatabase(records, clock);

      migrateEvidenceDatabase(evidence, clock);

      initializeSettings(records);

      const admin: Tests_Lib_Geofence_User = createUser(records, {
        displayName: 'Ada Lovelace',
        role: 'admin',
        username: 'ada',
      }, {
        actorId: 1,
        actorLabel: 'System',
        clock,
      });
      const employee: Tests_Lib_Geofence_Person = createPerson(records, {
        checkinName: 'Sam Rivera',
        firstName: 'Sam',
        lastName: 'Rivera',
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });

      updateSettings(records, {
        company_name: 'Acme Workshop',
        notice_backup_option: 'A',
        notice_fallback_device_info: 'Ask your manager.',
        pay_period_anchor_date: '2026-12-14',
        privacy_contact: 'HR (hr@example.com)',
        require_location: true,
        require_photo: false,
        time_zone: 'America/Chicago',
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });

      const polygon: Tests_Lib_Geofence_Points = [
        {
          latitude: 30.2663,
          longitude: -97.7441,
        },
        {
          latitude: 30.2663,
          longitude: -97.7421,
        },
        {
          latitude: 30.2681,
          longitude: -97.7421,
        },
        {
          latitude: 30.2681,
          longitude: -97.7441,
        },
      ];
      const savedOffice: Tests_Lib_Geofence_Office = updateOfficeLocation(records, {
        geofenceMode: 'polygon',
        geofencePolygon: polygon,
        latitude: null,
        longitude: null,
        name: 'Main Office',
        radiusM: 150,
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });

      expect(savedOffice['geofenceMode']).toBe('polygon');

      expect(savedOffice['geofencePolygon']).toHaveLength(4);

      expect(savedOffice['latitude']).toBeCloseTo(30.2672, 4);

      expect(savedOffice['longitude']).toBeCloseTo(-97.7431, 4);

      const notice: Shared_NoticeVersion = publishStaffNotice(records, evidence, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });
      const link: Lib_Auth_IssuePhoneSignInLink_Returns = issuePhoneSignInLink(records, employee['id'], admin['id'], clock);
      const device: Lib_Auth_RedeemPhoneSignInLink_Returns = redeemPhoneSignInLink(records, {
        clientAddress: '198.51.100.10',
        label: 'Sam Phone',
        token: link['token'],
      }, clock);

      acknowledgeNotice(records, {
        deviceId: device['deviceId'],
        personId: employee['id'],
        version: notice['version'],
      }, clock);

      // 1. Inside polygon with good accuracy -> inside, distance_m = 0.
      const insideOutcome: Tests_Lib_Geofence_Outcome = await submitPunch(records, evidence, {
        clientAddress: '198.51.100.10',
        deviceId: device['deviceId'],
        latitude: 30.2672,
        locationAccuracyM: 15,
        locationStatus: 'captured',
        longitude: -97.7431,
        personId: employee['id'],
        photoStatus: 'exempt',
      }, clock);

      expect(insideOutcome['outcome']).toBe('recorded');

      if (insideOutcome['outcome'] === 'recorded') {
        expect(insideOutcome['punch']['locationResult']).toBe('inside');

        const evRow: Tests_Lib_Geofence_Row = evidence.get(
          'SELECT distance_m FROM punch_evidence WHERE punch_id = ?;',
          [insideOutcome['punch']['id']],
        );

        expect((evRow !== undefined) ? evRow['distance_m'] : null).toBe(0);
      }

      // 2. Outside polygon with good accuracy -> outside, distance_m > 100.
      clock.advanceMilliseconds(2 * 60 * 60 * 1000);

      const outsideOutcome: Tests_Lib_Geofence_Outcome = await submitPunch(records, evidence, {
        clientAddress: '198.51.100.10',
        deviceId: device['deviceId'],
        latitude: 30.2695,
        locationAccuracyM: 15,
        locationStatus: 'captured',
        longitude: -97.7431,
        personId: employee['id'],
        photoStatus: 'exempt',
      }, clock);

      expect(outsideOutcome['outcome']).toBe('recorded');

      if (outsideOutcome['outcome'] === 'recorded') {
        expect(outsideOutcome['punch']['locationResult']).toBe('outside');

        const evRow: Tests_Lib_Geofence_Row = evidence.get(
          'SELECT distance_m FROM punch_evidence WHERE punch_id = ?;',
          [outsideOutcome['punch']['id']],
        );

        expect(Number((evRow !== undefined) ? evRow['distance_m'] : 0)).toBeGreaterThan(100);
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
