import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  formatBackupRunSummary,
  formatByteSize,
  formatCleanupRunSummary,
  formatSystemTimestamp,
} from '@/web/lib/system-formatters.ts';

/**
 * System Formatters - System Formatters.
 *
 * Verifies human-readable byte sizes and concise status summaries shown on
 * Settings -> System without raw byte counts or SQLite PRAGMA jargon.
 *
 * @since 1.0.0
 */
describe('systemFormatters', () => {
  it('formats byte sizes into human-readable units', () => {
    expect(formatByteSize(0)).toBe('0 B');

    expect(formatByteSize(512)).toBe('512 B');

    expect(formatByteSize(1536)).toBe('1.5 KB');

    expect(formatByteSize(262144)).toBe('256 KB');

    expect(formatByteSize(1258291)).toBe('1.2 MB');

    expect(formatByteSize(2097152)).toBe('2 MB');

    expect(formatByteSize(1610612736)).toBe('1.5 GB');

    return;
  });

  it('formats UTC system timestamps concisely', () => {
    expect(formatSystemTimestamp('2026-12-29T02:30:45.000Z')).toBe('2026-12-29 02:30 UTC');

    return;
  });

  it('formats backup run summaries with human-readable file sizes', () => {
    expect(formatBackupRunSummary(null)).toBe('Not run yet (nightly at 2:30 AM)');

    expect(formatBackupRunSummary({
      details: {
        fileName: 'records-2026-12-29.sqlite',
        sizeBytes: 262144,
      },
      jobKey: 'backup',
      lastLocalDate: '2026-12-29',
      lastRunAt: '2026-12-29T02:30:00.000Z',
      status: 'ok',
      summary: 'Saved records-2026-12-29.sqlite (262144 bytes), pruned 0 old backups.',
    })).toBe('2026-12-29 02:30 UTC · 256 KB');

    expect(formatBackupRunSummary({
      details: {},
      jobKey: 'backup',
      lastLocalDate: '2026-12-29',
      lastRunAt: '2026-12-29T02:30:00.000Z',
      status: 'failed',
      summary: 'Disk full.',
    })).toBe('Failed (2026-12-29 02:30 UTC) — Disk full.');

    return;
  });

  it('formats cleanup run summaries concisely without zero-count noise', () => {
    expect(formatCleanupRunSummary(null)).toBe('Not run yet (daily at 3:00 AM)');

    expect(formatCleanupRunSummary({
      details: {
        locationsDeleted: 0,
        photosDeleted: 0,
        refusedDeleted: 0,
        sessionsDeleted: 0,
        skippedByHold: 0,
        viewsDeleted: 0,
      },
      jobKey: 'cleanup',
      lastLocalDate: '2026-12-29',
      lastRunAt: '2026-12-29T03:00:00.000Z',
      status: 'ok',
      summary: 'Deleted 0 photos, 0 locations, 0 refused punches, 0 view logs, and 0 expired sessions (0 skipped under legal hold).',
    })).toBe('2026-12-29 03:00 UTC · Nothing to remove');

    expect(formatCleanupRunSummary({
      details: {
        locationsDeleted: 1,
        photosDeleted: 3,
        refusedDeleted: 0,
        sessionsDeleted: 2,
        skippedByHold: 1,
        viewsDeleted: 0,
      },
      jobKey: 'cleanup',
      lastLocalDate: '2026-12-29',
      lastRunAt: '2026-12-29T03:00:00.000Z',
      status: 'ok',
      summary: 'Deleted 3 photos, 1 locations, 0 refused punches, 0 view logs, and 2 expired sessions (1 skipped under legal hold).',
    })).toBe('2026-12-29 03:00 UTC · Removed 3 photos, 1 location, 2 expired sessions (1 held)');

    return;
  });

  return;
});
