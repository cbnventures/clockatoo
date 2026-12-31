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
import {
  createPerson,
  listPeople,
  updatePerson,
} from '../../lib/people.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';
import { initializeSettings } from '../../lib/settings.js';

import type {
  Tests_Lib_People_PeopleStore_ActiveDatabase,
  Tests_Lib_People_PeopleStore_Clock,
  Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_Created,
  Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_People,
  Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_Updated,
  Tests_Lib_People_PeopleStore_Database,
  Tests_Lib_People_PeopleStore_Directory,
} from '../../types/tests/lib/people.test.d.ts';

/**
 * Tests - Lib - People - Store.
 *
 * Checks person creation, default overtime eligibility, photo/location
 * exemptions with logged reasons, archiving, and History integrity.
 *
 * @since 1.0.0
 */
describe('peopleStore', () => {
  let directory: Tests_Lib_People_PeopleStore_Directory = '';
  let database: Tests_Lib_People_PeopleStore_Database = undefined;
  let clock: Tests_Lib_People_PeopleStore_Clock = createFakeClock('2026-12-25T10:00:00.000Z');

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-people-test-'));
    clock = createFakeClock('2026-12-25T10:00:00.000Z');
    database = new Database(join(directory, 'records.sqlite'));

    migrateRecordsDatabase(database, clock);

    initializeSettings(database);

    database.run('INSERT INTO users (username, display_name, role, created_at) VALUES (?, ?, ?, ?);', [
      'ada',
      'Ada Lovelace',
      'admin',
      '2026-12-25T10:00:00.000Z',
    ]);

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

  it('creates, lists, updates exemptions, and archives with History logging', () => {
    if (database === undefined) {
      throw new Error('Database was not initialized.');
    }

    const activeDatabase: Tests_Lib_People_PeopleStore_ActiveDatabase = database;
    const created: Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_Created = createPerson(activeDatabase, {
      checkinName: 'Jane Doe',
      firstName: 'Jane',
      lastName: 'Doe',
      payrollId: '1001',
    }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    });

    expect(created['overtimeEligible']).toBe(true);

    expect(created['photoExempt']).toBe(false);

    // Turning on an exemption requires a reason code from the allowed list.
    expect(() => updatePerson(activeDatabase, created['id'], {
      photoExempt: true,
    }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    })).toThrow('reason');

    const updated: Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_Updated = updatePerson(database, created['id'], {
      exemptionReason: 'accommodation',
      overtimeEligible: false,
      photoExempt: true,
      status: 'archived',
    }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    });

    expect(updated['overtimeEligible']).toBe(false);

    expect(updated['photoExempt']).toBe(true);

    expect(updated['status']).toBe('archived');

    const people: Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_People = listPeople(database);

    expect(people.length).toBe(1);

    // Restoring archived person and updating fields.
    const restored: Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_Updated = updatePerson(activeDatabase, created['id'], {
      exemptionReason: 'other',
      firstName: 'Janet',
      lastName: 'Smith',
      locationExempt: true,
      payrollId: '2002',
      photoExempt: false,
      status: 'active',
    }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    });

    expect(restored['status']).toBe('active');

    expect(restored['locationExempt']).toBe(true);

    expect(() => updatePerson(activeDatabase, 9999, { firstName: 'Ghost' }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    })).toThrow();

    expect(() => createPerson(activeDatabase, {
      checkinName: restored['checkinName'].toUpperCase(),
      firstName: 'Dup',
      lastName: 'Person',
    }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    })).toThrow();

    expect(verifyHistoryChain(activeDatabase)['valid']).toBe(true);

    return;
  });

  it('persists and validates per-person geofence overrides (office, custom circle/polygon, anywhere)', () => {
    if (database === undefined) {
      throw new Error('Database was not initialized.');
    }

    const activeDatabase: Tests_Lib_People_PeopleStore_ActiveDatabase = database;
    const defaultPerson: Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_Created = createPerson(activeDatabase, {
      checkinName: 'Office Worker',
      firstName: 'Office',
      lastName: 'Worker',
    }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    });

    expect(defaultPerson['geofenceOverride']).toBe('office');

    expect(defaultPerson['geofenceMode']).toBe('circle');

    expect(defaultPerson['geofenceLatitude']).toBe(null);

    expect(defaultPerson['geofenceLongitude']).toBe(null);

    expect(defaultPerson['geofenceRadiusM']).toBe(150);

    expect(defaultPerson['geofencePolygon']).toBe(null);

    // Custom circle requires valid coordinates.
    expect(() => createPerson(activeDatabase, {
      checkinName: 'Missing Coords',
      firstName: 'Missing',
      geofenceMode: 'circle',
      geofenceOverride: 'custom',
      lastName: 'Coords',
    }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    })).toThrow();

    // Create with custom circle geofence.
    const customCircle: Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_Created = createPerson(activeDatabase, {
      checkinName: 'Home Worker',
      firstName: 'Home',
      geofenceLatitude: 40.7128,
      geofenceLongitude: -74.006,
      geofenceMode: 'circle',
      geofenceOverride: 'custom',
      geofenceRadiusM: 250,
      lastName: 'Worker',
    }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    });

    expect(customCircle['geofenceOverride']).toBe('custom');

    expect(customCircle['geofenceMode']).toBe('circle');

    expect(customCircle['geofenceLatitude']).toBe(40.7128);

    expect(customCircle['geofenceLongitude']).toBe(-74.006);

    expect(customCircle['geofenceRadiusM']).toBe(250);

    expect(customCircle['geofencePolygon']).toBe(null);

    // Update to custom polygon geofence (computes centroid and validates polygon).
    const customPolygon: Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_Updated = updatePerson(activeDatabase, customCircle['id'], {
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
    }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    });

    expect(customPolygon['geofenceOverride']).toBe('custom');

    expect(customPolygon['geofenceMode']).toBe('polygon');

    expect(customPolygon['geofencePolygon'] !== null && customPolygon['geofencePolygon'].length).toBe(4);

    expect(customPolygon['geofenceLatitude']).not.toBe(null);

    expect(customPolygon['geofenceLongitude']).not.toBe(null);

    // Switching to anywhere clears custom shape coordinates cleanly.
    const anywherePerson: Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_Updated = updatePerson(activeDatabase, customCircle['id'], {
      geofenceOverride: 'anywhere',
    }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    });

    expect(anywherePerson['geofenceOverride']).toBe('anywhere');

    expect(anywherePerson['geofenceLatitude']).toBe(null);

    expect(anywherePerson['geofenceLongitude']).toBe(null);

    expect(anywherePerson['geofencePolygon']).toBe(null);

    expect(verifyHistoryChain(activeDatabase)['valid']).toBe(true);

    return;
  });

  it('requires a non-empty check-in name on create and update while keeping case-insensitive active uniqueness', () => {
    if (database === undefined) {
      throw new Error('Database was not initialized.');
    }

    const activeDatabase: Tests_Lib_People_PeopleStore_ActiveDatabase = database;

    expect(() => createPerson(activeDatabase, {
      checkinName: '   ',
      firstName: 'Blank',
      lastName: 'User',
    }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    })).toThrow('Check-in name is required.');

    const created: Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_Created = createPerson(activeDatabase, {
      checkinName: 'j.doe',
      firstName: 'Jane',
      lastName: 'Doe',
    }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    });

    expect(created['checkinName']).toBe('j.doe');

    expect(() => updatePerson(activeDatabase, created['id'], {
      checkinName: '   ',
    }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    })).toThrow('Check-in name is required.');

    // Partial update without checkinName keeps the existing checkinName even when displayName changes.
    const renamed: Tests_Lib_People_PeopleStore_CreatesListsUpdatesExemptionsAndArchivesWithHistoryLogging_Updated = updatePerson(activeDatabase, created['id'], {
      displayName: 'Janet Doe',
    }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    });

    expect(renamed['checkinName']).toBe('j.doe');

    // Case-insensitive uniqueness across active people is enforced.
    expect(() => createPerson(activeDatabase, {
      checkinName: 'J.DOE',
      firstName: 'John',
      lastName: 'Doe',
    }, {
      actorId: 1,
      actorLabel: 'Ada Lovelace (Admin)',
      clock,
    })).toThrow('already uses that check-in name');

    return;
  });

  return;
});
