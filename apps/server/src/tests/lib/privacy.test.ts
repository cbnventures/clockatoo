import { existsSync } from 'node:fs';
import {
  mkdir,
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
  deletePersonEvidenceNow,
  exportPersonEvidenceArchive,
  liftLegalHold,
  placeLegalHold,
  previewRetentionDeletion,
  runEvidenceCleanup,
} from '../../lib/privacy.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../../lib/schema.js';
import {
  getAllSettings,
  initializeSettings,
} from '../../lib/settings.js';

import type {
  Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_Clock,
  Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_Fixture,
  Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_Hold,
  Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_PunchCount,
  Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_Remaining,
  Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_Result,
  Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Clock,
  Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Fixture,
  Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_HistoryRow,
  Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_LaterClock,
  Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Preview,
  Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Remaining,
  Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Summary,
  Tests_Lib_Privacy_PrivacyModule_Databases,
  Tests_Lib_Privacy_PrivacyModule_Directory,
  Tests_Lib_Privacy_PrivacyModule_ExportsOnePersonEvidenceAsZipArchiveWithLoggedReason_Clock,
  Tests_Lib_Privacy_PrivacyModule_ExportsOnePersonEvidenceAsZipArchiveWithLoggedReason_Exported,
  Tests_Lib_Privacy_PrivacyModule_ExportsOnePersonEvidenceAsZipArchiveWithLoggedReason_Fixture,
  Tests_Lib_Privacy_PrivacyModule_ExportsOnePersonEvidenceAsZipArchiveWithLoggedReason_HistoryRow,
  Tests_Lib_Privacy_PrivacyModule_HandlesValidationErrorsOpenReviewExtraDaysAndRefusedViewCleanup_Clock,
  Tests_Lib_Privacy_PrivacyModule_HandlesValidationErrorsOpenReviewExtraDaysAndRefusedViewCleanup_Fixture,
  Tests_Lib_Privacy_PrivacyModule_HandlesValidationErrorsOpenReviewExtraDaysAndRefusedViewCleanup_LaterClock,
  Tests_Lib_Privacy_PrivacyModule_HandlesValidationErrorsOpenReviewExtraDaysAndRefusedViewCleanup_Result,
  Tests_Lib_Privacy_PrivacyModule_HandlesValidationErrorsOpenReviewExtraDaysAndRefusedViewCleanup_Summary,
  Tests_Lib_Privacy_PrivacyModule_HeldDirectory,
  Tests_Lib_Privacy_PrivacyModule_SetupFixture,
  Tests_Lib_Privacy_PrivacyModule_SetupFixture_Evidence,
  Tests_Lib_Privacy_PrivacyModule_SetupFixture_Records,
} from '../../types/tests/lib/privacy.test.d.ts';

/**
 * Tests - Lib - Privacy - Module.
 *
 * Exercises legal holds, preservation copies, evidence cleanup, retention
 * preview, immediate deletion, and one-person ZIP evidence export.
 *
 * @since 1.0.0
 */
describe('privacyModule', () => {
  let directory: Tests_Lib_Privacy_PrivacyModule_Directory = '';
  let heldDirectory: Tests_Lib_Privacy_PrivacyModule_HeldDirectory = '';
  let databases: Tests_Lib_Privacy_PrivacyModule_Databases = [];

  /**
   * Tests - Lib - Privacy - Setup Fixture.
   *
   * Creates migrated records and evidence databases with an admin, employee,
   * office, device, punch, and sample punch evidence row.
   *
   * @param {Tests_Lib_Privacy_PrivacyModule_SetupFixture_Clock} clock - Clock.
   *
   * @returns {Tests_Lib_Privacy_PrivacyModule_SetupFixture_Returns}
   *
   * @since 1.0.0
   */
  const setupFixture: Tests_Lib_Privacy_PrivacyModule_SetupFixture = (clock) => {
    const records: Tests_Lib_Privacy_PrivacyModule_SetupFixture_Records = new Database(join(directory, 'records.sqlite'));
    const evidence: Tests_Lib_Privacy_PrivacyModule_SetupFixture_Evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    databases.push(records, evidence);

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    records.run('INSERT INTO users (id, username, display_name, role, created_at) VALUES (?, ?, ?, ?, ?);', [
      1,
      'alice',
      'Alice Admin',
      'admin',
      '2026-01-01T08:00:00.000Z',
    ]);

    records.run('INSERT INTO people (id, first_name, last_name, display_name) VALUES (?, ?, ?, ?);', [
      2,
      'Bob',
      'Worker',
      'Bob Worker',
    ]);

    records.run('INSERT INTO offices (name, radius_m) VALUES (?, ?);', [
      'HQ',
      150,
    ]);

    records.run('INSERT INTO office_networks (office_id, name, cidr) VALUES (?, ?, ?);', [
      1,
      'Office',
      '127.0.0.1/32',
    ]);

    records.run('INSERT INTO devices (kind, person_id, label, token_hash, signed_in_at, last_seen_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?);', [
      'personal',
      2,
      'Phone',
      'hash-1',
      '2026-01-01T08:00:00.000Z',
      '2026-01-01T08:00:00.000Z',
      '2026-07-01T08:00:00.000Z',
    ]);

    records.run('INSERT INTO punches (person_id, device_id, kind, recorded_at, office_id, network_id, location_result, photo_result) VALUES (?, ?, ?, ?, ?, ?, ?, ?);', [
      2,
      1,
      'in',
      '2026-01-01T08:00:00.000Z',
      1,
      1,
      'inside',
      'captured',
    ]);

    evidence.run(
      'INSERT INTO punch_evidence (punch_id, person_id, recorded_at, photo_keep_days, location_keep_days, review_extra_days, client_ip, latitude, longitude, accuracy_m, distance_m, photo_jpeg, photo_sha256, photo_width, photo_height) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);',
      [
        1,
        2,
        '2026-01-01T08:00:00.000Z',
        90,
        90,
        0,
        '127.0.0.1',
        30.2672,
        -97.7431,
        12,
        8,
        Buffer.from('ffd8ffe000104a464946', 'hex'),
        'deadbeef',
        640,
        480,
      ],
    );

    return {
      adminId: 1,
      employeeId: 2,
      evidence,
      records,
    };
  };

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-privacy-test-'));
    heldDirectory = join(directory, 'held');

    await mkdir(heldDirectory, { recursive: true });

    return;
  });

  afterEach(async () => {
    for (const database of databases) {
      database.close();
    }

    databases = [];

    await rm(directory, {
      force: true,
      recursive: true,
    });

    return;
  });

  it('cleans up expired evidence while respecting capture period open reviews and legal holds', () => {
    const clock: Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Clock = createFakeClock('2026-01-01T09:00:00.000Z');
    const fixture: Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Fixture = setupFixture(clock);
    const laterClock: Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_LaterClock = createFakeClock('2026-04-15T09:00:00.000Z');

    // Preview shortening before hold.
    const preview: Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Preview = previewRetentionDeletion(
      fixture['records'],
      fixture['evidence'],
      getAllSettings(fixture['records']),
      laterClock,
    );

    expect(preview['photosToDelete']).toBe(1);

    expect(preview['locationsToDelete']).toBe(1);

    // Place a legal hold: cleanup must skip the held person completely.
    placeLegalHold(fixture['records'], fixture['evidence'], {
      personId: fixture['employeeId'],
      reason: 'Pending wage inquiry',
      scope: 'person',
    }, {
      actorId: fixture['adminId'],
      actorLabel: 'Alice Admin (admin)',
      clock: laterClock,
      heldDirectory,
    });

    const skippedSummary: Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Summary = runEvidenceCleanup(
      fixture['records'],
      fixture['evidence'],
      laterClock,
    );

    expect(skippedSummary['photosDeleted']).toBe(0);

    expect(skippedSummary['skippedByHold']).toBe(1);

    // Lift the hold: cleanup now deletes expired photo and location and writes History.
    liftLegalHold(fixture['records'], 1, 'Inquiry resolved', {
      actorId: fixture['adminId'],
      actorLabel: 'Alice Admin (admin)',
      clock: laterClock,
      heldDirectory,
    });

    const cleanedSummary: Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Summary = runEvidenceCleanup(
      fixture['records'],
      fixture['evidence'],
      laterClock,
    );

    expect(cleanedSummary['photosDeleted']).toBe(1);

    expect(cleanedSummary['locationsDeleted']).toBe(1);

    const remaining: Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Remaining = fixture['evidence'].all('SELECT * FROM punch_evidence;', []);

    expect(remaining).toHaveLength(0);

    const historyRow: Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_HistoryRow = fixture['records'].get(
      'SELECT summary FROM history WHERE action = ? ORDER BY id DESC LIMIT 1;',
      ['evidence_cleanup'],
    );

    expect(historyRow).toBeDefined();

    return;
  });

  it('blocks immediate deletion under legal hold and returns reply dates once lifted', () => {
    const clock: Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_Clock = createFakeClock('2026-12-26T15:00:00.000Z');
    const fixture: Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_Fixture = setupFixture(clock);
    const hold: Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_Hold = placeLegalHold(fixture['records'], fixture['evidence'], {
      reason: 'Hold all records',
      scope: 'everyone',
    }, {
      actorId: fixture['adminId'],
      actorLabel: 'Alice Admin (admin)',
      clock,
      heldDirectory,
    });

    expect(hold['preservationExists']).toBe(true);

    expect(existsSync(join(heldDirectory, hold['preservationFileName']))).toBe(true);

    expect(() => deletePersonEvidenceNow(fixture['records'], fixture['evidence'], fixture['employeeId'], {
      actorId: fixture['adminId'],
      actorLabel: 'Alice Admin (admin)',
      clock,
    })).toThrow('legal hold');

    liftLegalHold(fixture['records'], hold['id'], 'Matter closed', {
      actorId: fixture['adminId'],
      actorLabel: 'Alice Admin (admin)',
      clock,
      heldDirectory,
    });

    expect(existsSync(join(heldDirectory, hold['preservationFileName']))).toBe(false);

    const result: Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_Result = deletePersonEvidenceNow(fixture['records'], fixture['evidence'], fixture['employeeId'], {
      actorId: fixture['adminId'],
      actorLabel: 'Alice Admin (admin)',
      clock,
    });

    expect(result['deletedPhotos']).toBe(1);

    expect(result['deletedOn']).toBe('2026-12-26');

    expect(result['recordsKeptUntil']).toBe('2030-12-26');

    expect(result['replyMessage']).toContain('2026-12-26');

    expect(result['replyMessage']).toContain('2030-12-26');

    const remaining: Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_Remaining = fixture['evidence'].get('SELECT COUNT(*) AS count FROM punch_evidence;', []);
    const punchCount: Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_PunchCount = fixture['records'].get('SELECT COUNT(*) AS count FROM punches;', []);

    expect(Number((remaining !== undefined) ? remaining['count'] : -1)).toBe(0);

    expect(Number((punchCount !== undefined) ? punchCount['count'] : -1)).toBe(1);

    return;
  });

  it('exports one person evidence as zip archive with logged reason', () => {
    const clock: Tests_Lib_Privacy_PrivacyModule_ExportsOnePersonEvidenceAsZipArchiveWithLoggedReason_Clock = createFakeClock('2026-12-26T15:00:00.000Z');
    const fixture: Tests_Lib_Privacy_PrivacyModule_ExportsOnePersonEvidenceAsZipArchiveWithLoggedReason_Fixture = setupFixture(clock);
    const exported: Tests_Lib_Privacy_PrivacyModule_ExportsOnePersonEvidenceAsZipArchiveWithLoggedReason_Exported = exportPersonEvidenceArchive(
      fixture['records'],
      fixture['evidence'],
      fixture['employeeId'],
      'Employee privacy access request',
      {
        actorId: fixture['adminId'],
        actorLabel: 'Alice Admin (admin)',
        clock,
      },
    );

    expect(exported['contentType']).toBe('application/zip');

    expect(exported['photoCount']).toBe(1);

    expect(exported['locationCount']).toBe(1);

    // ZIP files start with PK\x03\x04 local file header signature.
    expect(exported['buffer'][0]).toBe(80);

    expect(exported['buffer'][1]).toBe(75);

    expect(exported['buffer'][2]).toBe(3);

    expect(exported['buffer'][3]).toBe(4);

    const historyRow: Tests_Lib_Privacy_PrivacyModule_ExportsOnePersonEvidenceAsZipArchiveWithLoggedReason_HistoryRow = fixture['records'].get(
      'SELECT reason_note FROM history WHERE action = ? ORDER BY id DESC LIMIT 1;',
      ['export_person_evidence'],
    );

    expect((historyRow !== undefined) ? historyRow['reason_note'] : undefined).toBe('Employee privacy access request');

    return;
  });

  it('handles validation errors open review extra days and refused view cleanup', () => {
    const clock: Tests_Lib_Privacy_PrivacyModule_HandlesValidationErrorsOpenReviewExtraDaysAndRefusedViewCleanup_Clock = createFakeClock('2026-01-01T09:00:00.000Z');
    const fixture: Tests_Lib_Privacy_PrivacyModule_HandlesValidationErrorsOpenReviewExtraDaysAndRefusedViewCleanup_Fixture = setupFixture(clock);

    expect(() => placeLegalHold(fixture['records'], fixture['evidence'], {
      reason: '   ',
      scope: 'everyone',
    }, {
      actorId: fixture['adminId'],
      actorLabel: 'Alice Admin (admin)',
      clock,
      heldDirectory,
    })).toThrow('Enter a reason');

    expect(() => placeLegalHold(fixture['records'], fixture['evidence'], {
      personId: null,
      reason: 'Missing person',
      scope: 'person',
    }, {
      actorId: fixture['adminId'],
      actorLabel: 'Alice Admin (admin)',
      clock,
      heldDirectory,
    })).toThrow('Choose a person');

    expect(() => placeLegalHold(fixture['records'], fixture['evidence'], {
      personId: 999,
      reason: 'Unknown person',
      scope: 'person',
    }, {
      actorId: fixture['adminId'],
      actorLabel: 'Alice Admin (admin)',
      clock,
      heldDirectory,
    })).toThrow('Person not found.');

    expect(() => liftLegalHold(fixture['records'], 999, '   ', {
      actorId: fixture['adminId'],
      actorLabel: 'Alice Admin (admin)',
      clock,
      heldDirectory,
    })).toThrow('Enter a reason');

    expect(() => liftLegalHold(fixture['records'], 999, 'No hold', {
      actorId: fixture['adminId'],
      actorLabel: 'Alice Admin (admin)',
      clock,
      heldDirectory,
    })).toThrow('Legal hold not found.');

    expect(() => deletePersonEvidenceNow(fixture['records'], fixture['evidence'], 999, {
      actorId: fixture['adminId'],
      actorLabel: 'Alice Admin (admin)',
      clock,
    })).toThrow('Person not found.');

    expect(() => exportPersonEvidenceArchive(fixture['records'], fixture['evidence'], fixture['employeeId'], '  ', {
      actorId: fixture['adminId'],
      actorLabel: 'Alice Admin (admin)',
      clock,
    })).toThrow('Enter a reason');

    expect(() => exportPersonEvidenceArchive(fixture['records'], fixture['evidence'], 999, 'Valid reason', {
      actorId: fixture['adminId'],
      actorLabel: 'Alice Admin (admin)',
      clock,
    })).toThrow('Person not found.');

    // Exercise review_extra_days protection, refused punches, view log, and forever retention reply.
    fixture['records'].run('UPDATE settings SET value_json = ? WHERE key = ?;', [
      '30',
      'review_extra_days',
    ]);

    fixture['records'].run('UPDATE settings SET value_json = ? WHERE key = ?;', [
      'null',
      'records_retention_years',
    ]);

    fixture['evidence'].run('UPDATE punch_evidence SET review_extra_days = 30 WHERE punch_id = 1;', []);

    fixture['records'].run(
      'INSERT INTO review_items (kind, person_id, punch_id, raised_at, state) VALUES (?, ?, ?, ?, ?);',
      [
        'outside_area',
        fixture['employeeId'],
        1,
        '2026-01-01T08:05:00.000Z',
        'open',
      ],
    );

    fixture['records'].run(
      'INSERT INTO refused_punches (attempted_at, person_id, device_id, reason) VALUES (?, ?, ?, ?);',
      [
        '2025-01-01T08:00:00.000Z',
        fixture['employeeId'],
        1,
        'off_network',
      ],
    );

    fixture['evidence'].run(
      'INSERT INTO refused_evidence (refused_punch_id, attempted_at, client_ip, address_keep_days) VALUES (?, ?, ?, ?);',
      [
        1,
        '2025-01-01T08:00:00.000Z',
        '10.0.0.5',
        90,
      ],
    );

    fixture['records'].run(
      'INSERT INTO evidence_views (viewed_at, view_date, viewer_id, punch_id, what) VALUES (?, ?, ?, ?, ?);',
      [
        '2024-01-01T08:00:00.000Z',
        '2024-01-01',
        fixture['adminId'],
        1,
        'photo',
      ],
    );

    const laterClock: Tests_Lib_Privacy_PrivacyModule_HandlesValidationErrorsOpenReviewExtraDaysAndRefusedViewCleanup_LaterClock = createFakeClock('2026-04-05T09:00:00.000Z');
    const summary: Tests_Lib_Privacy_PrivacyModule_HandlesValidationErrorsOpenReviewExtraDaysAndRefusedViewCleanup_Summary = runEvidenceCleanup(
      fixture['records'],
      fixture['evidence'],
      laterClock,
    );

    expect(summary['skippedByReview']).toBe(1);

    expect(summary['refusedDeleted']).toBe(1);

    expect(summary['viewsDeleted']).toBe(1);

    const foreverResult: Tests_Lib_Privacy_PrivacyModule_HandlesValidationErrorsOpenReviewExtraDaysAndRefusedViewCleanup_Result = deletePersonEvidenceNow(
      fixture['records'],
      fixture['evidence'],
      fixture['employeeId'],
      {
        actorId: fixture['adminId'],
        actorLabel: 'Alice Admin (admin)',
        clock: laterClock,
      },
    );

    expect(foreverResult['recordsKeptUntil']).toBeNull();

    expect(foreverResult['replyMessage']).toContain('no planned deletion date');

    return;
  });

  return;
});
