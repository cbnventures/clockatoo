import {
  mkdir,
  mkdtemp,
  rm,
  writeFile,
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

import { loadConfig } from '../../config.js';
import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../../lib/schema.js';
import { initializeSettings } from '../../lib/settings.js';
import {
  getSystemNotifications,
  listBackupFiles,
  readAppVersion,
  runDatabaseBackup,
  runDatabaseIntegrityCheck,
  runDueSystemJobs,
  startSystemScheduler,
} from '../../lib/system-jobs.js';

import type {
  Tests_Lib_SystemJobs_SystemJobs_CreateConfig,
  Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_BackupDb,
  Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Clock,
  Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Config,
  Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Files,
  Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Records,
  Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Result,
  Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Tables,
  Tests_Lib_SystemJobs_SystemJobs_Databases,
  Tests_Lib_SystemJobs_SystemJobs_Directory,
  Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Clock,
  Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Config,
  Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Due,
  Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_EmptyFiles,
  Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Evidence,
  Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Notifications,
  Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Records,
  Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Stop,
  Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Check,
  Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Clock,
  Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Config,
  Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Evidence,
  Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Notifications,
  Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Records,
  Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Version,
} from '../../types/tests/lib/system-jobs.test.d.ts';

/**
 * Tests - Lib - System Jobs - System Jobs.
 *
 * Verifies nightly VACUUM INTO backups, retention pruning, weekly SQLite
 * integrity checks, dynamic app version reading, and admin notifications.
 *
 * @since 1.0.0
 */
describe('systemJobs', () => {
  let directory: Tests_Lib_SystemJobs_SystemJobs_Directory = '';
  let databases: Tests_Lib_SystemJobs_SystemJobs_Databases = [];

  /**
   * Tests - Lib - System Jobs - Create Config.
   *
   * Builds a temporary server config pointing all data directories inside the
   * isolated test folder with a short 2-day backup retention window.
   *
   * @param {Tests_Lib_SystemJobs_SystemJobs_CreateConfig_Directory} testDirectory - Test directory.
   *
   * @returns {Tests_Lib_SystemJobs_SystemJobs_CreateConfig_Returns}
   *
   * @since 1.0.0
   */
  const createConfig: Tests_Lib_SystemJobs_SystemJobs_CreateConfig = (testDirectory) => loadConfig({
    BACKUP_KEEP_DAYS: '2',
    CLOCKATOO_BACKUPS_DIRECTORY: join(testDirectory, 'backups'),
    CLOCKATOO_CONFIG_DIRECTORY: join(testDirectory, 'config'),
    CLOCKATOO_EPHEMERAL_DIRECTORY: join(testDirectory, 'ephemeral'),
    CLOCKATOO_HELD_DIRECTORY: join(testDirectory, 'held'),
  });

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-system-jobs-test-'));

    await mkdir(join(directory, 'backups'), { recursive: true });

    await mkdir(join(directory, 'config'), { recursive: true });

    await mkdir(join(directory, 'ephemeral'), { recursive: true });

    await mkdir(join(directory, 'held'), { recursive: true });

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

  it('creates nightly backup prunes old copies and excludes evidence', async () => {
    const clock: Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Clock = createFakeClock('2026-12-26T08:30:00.000Z');
    const config: Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Config = createConfig(directory);
    const records: Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Records = new Database(join(directory, 'config', 'records.sqlite'));

    databases.push(records);

    migrateRecordsDatabase(records, clock);

    initializeSettings(records);

    // Seed two older backup files so backupKeepDays=2 prunes the oldest once today's runs.
    await writeFile(join(config['backupsDirectory'], 'records-2026-12-20.sqlite'), 'old');

    await writeFile(join(config['backupsDirectory'], 'records-2026-12-25.sqlite'), 'older');

    const result: Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Result = runDatabaseBackup(records, config, clock);

    expect(result['status']).toBe('ok');

    expect(result['fileName']).toBe('records-2026-12-26.sqlite');

    expect(result['prunedCount']).toBe(1);

    expect(result['sizeBytes']).toBeGreaterThan(0);

    const files: Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Files = listBackupFiles(config['backupsDirectory']);

    expect(files.map((file) => file['fileName'])).toEqual([
      'records-2026-12-26.sqlite',
      'records-2026-12-25.sqlite',
    ]);

    const backupDb: Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_BackupDb = new Database(join(config['backupsDirectory'], result['fileName']));

    databases.push(backupDb);

    const tables: Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Tables = backupDb.all(
      'SELECT name FROM sqlite_master WHERE type = \'table\' AND name = \'punch_evidence\';',
      [],
    );

    expect(tables).toHaveLength(0);

    return;
  });

  it('runs weekly integrity check and builds admin notifications', () => {
    const clock: Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Clock = createFakeClock('2026-12-26T09:00:00.000Z');
    const config: Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Config = createConfig(directory);
    const records: Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Records = new Database(join(directory, 'config', 'records.sqlite'));
    const evidence: Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Evidence = new Database(join(directory, 'ephemeral', 'evidence.sqlite'), { secureDelete: true });

    databases.push(records, evidence);

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const check: Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Check = runDatabaseIntegrityCheck(records, evidence, clock);

    expect(check['status']).toBe('ok');

    expect(check['recordsOk']).toBe(true);

    expect(check['evidenceOk']).toBe(true);

    // Simulate a failed integrity run to verify admin notification surfacing.
    records.run(
      'UPDATE system_runs SET status = ?, summary = ? WHERE job_key = ?;',
      [
        'failed',
        'Database check failed.',
        'integrity_check',
      ],
    );

    const notifications: Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Notifications = getSystemNotifications(records, evidence, config, clock, 'admin');

    expect(notifications.some((item) => item['id'] === 'integrity_failed' && item['severity'] === 'error')).toBe(true);

    const version: Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Version = readAppVersion();

    expect(version.length).toBeGreaterThan(0);

    return;
  });

  it('runs due scheduled jobs and covers backup failure overdue and manager notifications', async () => {
    const clock: Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Clock = createFakeClock('2026-12-27T05:00:00.000Z');
    const config: Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Config = createConfig(directory);
    const records: Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Records = new Database(join(directory, 'config', 'records.sqlite'));
    const evidence: Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Evidence = new Database(join(directory, 'ephemeral', 'evidence.sqlite'), { secureDelete: true });

    databases.push(records, evidence);

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    await writeFile(join(config['backupsDirectory'], 'unrelated.txt'), 'skip');

    await writeFile(join(config['backupsDirectory'], 'records-2026-13-01.sqlite'), 'bad-month');

    await writeFile(join(config['backupsDirectory'], 'records-2026_12_01.sqlite'), 'bad-sep');

    const emptyMissing: Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_EmptyFiles = listBackupFiles(join(directory, 'missing-dir'));

    expect(emptyMissing).toEqual([]);

    const dueFirst: Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Due = runDueSystemJobs(records, evidence, config, clock);

    expect(dueFirst['backupRan']).toBe(true);

    expect(dueFirst['cleanupRan']).toBe(true);

    expect(dueFirst['integrityCheckRan']).toBe(true);

    const dueSecond: Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Due = runDueSystemJobs(records, evidence, config, clock);

    expect(dueSecond['backupRan']).toBe(false);

    expect(dueSecond['cleanupRan']).toBe(false);

    expect(dueSecond['integrityCheckRan']).toBe(false);

    const stop: Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Stop = startSystemScheduler(records, evidence, config, clock);

    stop();

    // Exercise backup_overdue, cleanup_failed, and backup_failed notifications.
    records.run('UPDATE system_runs SET last_run_at = ? WHERE job_key = ?;', [
      '2026-12-20T02:30:00.000Z',
      'backup',
    ]);

    records.run('UPDATE system_runs SET status = ? WHERE job_key = ?;', [
      'failed',
      'cleanup',
    ]);

    const overdueNotes: Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Notifications = getSystemNotifications(records, evidence, config, clock, 'admin');

    expect(overdueNotes.some((item) => item['id'] === 'backup_overdue')).toBe(true);

    expect(overdueNotes.some((item) => item['id'] === 'cleanup_failed')).toBe(true);

    records.run('UPDATE system_runs SET status = ? WHERE job_key = ?;', [
      'failed',
      'backup',
    ]);

    const failedNotes: Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Notifications = getSystemNotifications(records, evidence, config, clock, 'admin');

    expect(failedNotes.some((item) => item['id'] === 'backup_failed')).toBe(true);

    return;
  });

  return;
});
