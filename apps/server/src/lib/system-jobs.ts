import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
} from 'node:fs';
import {
  dirname,
  join,
  resolve,
  sep,
} from 'node:path';
import { fileURLToPath } from 'node:url';

import { systemClock } from './clock.js';
import { appendHistory } from './history.js';
import { logWarn } from './logger.js';
import {
  getActiveLegalHoldScope,
  runEvidenceCleanup,
} from './privacy.js';
import { getOpenReviewCount } from './review.js';
import { getAllSettings } from './settings.js';

import type {
  Lib_SystemJobs_FormatLocalDateAndHour_Day,
  Lib_SystemJobs_FormatLocalDateAndHour_Hour,
  Lib_SystemJobs_FormatLocalDateAndHour_Instant,
  Lib_SystemJobs_FormatLocalDateAndHour_Minute,
  Lib_SystemJobs_FormatLocalDateAndHour_Month,
  Lib_SystemJobs_FormatLocalDateAndHour_Part,
  Lib_SystemJobs_FormatLocalDateAndHour_Parts,
  Lib_SystemJobs_FormatLocalDateAndHour_Returns,
  Lib_SystemJobs_FormatLocalDateAndHour_TimeZone,
  Lib_SystemJobs_FormatLocalDateAndHour_Weekday,
  Lib_SystemJobs_FormatLocalDateAndHour_Year,
  Lib_SystemJobs_GetSystemNotifications_BackupAgeMs,
  Lib_SystemJobs_GetSystemNotifications_Clock,
  Lib_SystemJobs_GetSystemNotifications_Config,
  Lib_SystemJobs_GetSystemNotifications_Evidence,
  Lib_SystemJobs_GetSystemNotifications_HoldScope,
  Lib_SystemJobs_GetSystemNotifications_Message,
  Lib_SystemJobs_GetSystemNotifications_Notifications,
  Lib_SystemJobs_GetSystemNotifications_NowMs,
  Lib_SystemJobs_GetSystemNotifications_OpenReviewCount,
  Lib_SystemJobs_GetSystemNotifications_Plural,
  Lib_SystemJobs_GetSystemNotifications_Records,
  Lib_SystemJobs_GetSystemNotifications_Returns,
  Lib_SystemJobs_GetSystemNotifications_Role,
  Lib_SystemJobs_GetSystemNotifications_Runs,
  Lib_SystemJobs_GetSystemRuns_JobKey,
  Lib_SystemJobs_GetSystemRuns_Mapped,
  Lib_SystemJobs_GetSystemRuns_ParsedDetails,
  Lib_SystemJobs_GetSystemRuns_Records,
  Lib_SystemJobs_GetSystemRuns_Result,
  Lib_SystemJobs_GetSystemRuns_Returns,
  Lib_SystemJobs_GetSystemRuns_Rows,
  Lib_SystemJobs_IsBackupFileName_DatePart,
  Lib_SystemJobs_IsBackupFileName_Day,
  Lib_SystemJobs_IsBackupFileName_Month,
  Lib_SystemJobs_IsBackupFileName_Name,
  Lib_SystemJobs_IsBackupFileName_Parts,
  Lib_SystemJobs_IsBackupFileName_Returns,
  Lib_SystemJobs_IsBackupFileName_Year,
  Lib_SystemJobs_ListBackupFiles_BackupsDirectory,
  Lib_SystemJobs_ListBackupFiles_BaseDir,
  Lib_SystemJobs_ListBackupFiles_Entries,
  Lib_SystemJobs_ListBackupFiles_Files,
  Lib_SystemJobs_ListBackupFiles_FullPath,
  Lib_SystemJobs_ListBackupFiles_Returns,
  Lib_SystemJobs_ListBackupFiles_Stats,
  Lib_SystemJobs_ReadAppVersion_PackagePath,
  Lib_SystemJobs_ReadAppVersion_Parsed,
  Lib_SystemJobs_ReadAppVersion_Raw,
  Lib_SystemJobs_ReadAppVersion_Returns,
  Lib_SystemJobs_ReadAppVersion_Version,
  Lib_SystemJobs_RunDatabaseBackup_Actor,
  Lib_SystemJobs_RunDatabaseBackup_BaseDir,
  Lib_SystemJobs_RunDatabaseBackup_Clock,
  Lib_SystemJobs_RunDatabaseBackup_Config,
  Lib_SystemJobs_RunDatabaseBackup_EffectiveActor,
  Lib_SystemJobs_RunDatabaseBackup_ExistingFiles,
  Lib_SystemJobs_RunDatabaseBackup_FileName,
  Lib_SystemJobs_RunDatabaseBackup_LocalDate,
  Lib_SystemJobs_RunDatabaseBackup_Now,
  Lib_SystemJobs_RunDatabaseBackup_NowIso,
  Lib_SystemJobs_RunDatabaseBackup_Plural,
  Lib_SystemJobs_RunDatabaseBackup_PrunedCount,
  Lib_SystemJobs_RunDatabaseBackup_PrunePath,
  Lib_SystemJobs_RunDatabaseBackup_Records,
  Lib_SystemJobs_RunDatabaseBackup_Returns,
  Lib_SystemJobs_RunDatabaseBackup_Settings,
  Lib_SystemJobs_RunDatabaseBackup_SizeBytes,
  Lib_SystemJobs_RunDatabaseBackup_Stats,
  Lib_SystemJobs_RunDatabaseBackup_SummaryText,
  Lib_SystemJobs_RunDatabaseBackup_TargetPath,
  Lib_SystemJobs_RunDatabaseBackup_TempPath,
  Lib_SystemJobs_RunDatabaseBackup_TimeZone,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_Actor,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_Clock,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_EffectiveActor,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_Evidence,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_EvidenceMessages,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_EvidenceOk,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_LocalDate,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_Now,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_NowIso,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_Records,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_RecordsMessages,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_RecordsOk,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_Returns,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_Settings,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_Status,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_SummaryText,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_TimeZone,
  Lib_SystemJobs_RunDueSystemJobs_BackupRan,
  Lib_SystemJobs_RunDueSystemJobs_CleanupRan,
  Lib_SystemJobs_RunDueSystemJobs_Clock,
  Lib_SystemJobs_RunDueSystemJobs_Config,
  Lib_SystemJobs_RunDueSystemJobs_DaysSinceIntegrity,
  Lib_SystemJobs_RunDueSystemJobs_Evidence,
  Lib_SystemJobs_RunDueSystemJobs_IntegrityCheckRan,
  Lib_SystemJobs_RunDueSystemJobs_Local,
  Lib_SystemJobs_RunDueSystemJobs_MinutesSinceMidnight,
  Lib_SystemJobs_RunDueSystemJobs_Now,
  Lib_SystemJobs_RunDueSystemJobs_Records,
  Lib_SystemJobs_RunDueSystemJobs_Returns,
  Lib_SystemJobs_RunDueSystemJobs_Runs,
  Lib_SystemJobs_RunDueSystemJobs_Settings,
  Lib_SystemJobs_RunDueSystemJobs_TimeZone,
  Lib_SystemJobs_StartSystemScheduler_Clock,
  Lib_SystemJobs_StartSystemScheduler_Config,
  Lib_SystemJobs_StartSystemScheduler_ErrorMessage,
  Lib_SystemJobs_StartSystemScheduler_Evidence,
  Lib_SystemJobs_StartSystemScheduler_Records,
  Lib_SystemJobs_StartSystemScheduler_Returns,
  Lib_SystemJobs_StartSystemScheduler_Timer,
} from '../types/lib/system-jobs.d.ts';

/**
 * Lib - System Jobs - Is Backup File Name.
 *
 * Checks whether a directory entry matches Clockatoo's dated SQLite backup
 * naming format (records-YYYY-MM-DD.sqlite) without regex literals.
 *
 * @param {Lib_SystemJobs_IsBackupFileName_Name} name - Name.
 *
 * @returns {Lib_SystemJobs_IsBackupFileName_Returns}
 *
 * @since 1.0.0
 */
function isBackupFileName(name: Lib_SystemJobs_IsBackupFileName_Name): Lib_SystemJobs_IsBackupFileName_Returns {
  if (
    name.startsWith('records-') === false
    || name.endsWith('.sqlite') === false
    || name.length !== 25
  ) {
    return false;
  }

  const datePart: Lib_SystemJobs_IsBackupFileName_DatePart = name.slice(8, 18);

  if (datePart[4] !== '-' || datePart[7] !== '-') {
    return false;
  }

  const parts: Lib_SystemJobs_IsBackupFileName_Parts = datePart.split('-');
  const year: Lib_SystemJobs_IsBackupFileName_Year = Number(parts[0]);
  const month: Lib_SystemJobs_IsBackupFileName_Month = Number(parts[1]);
  const day: Lib_SystemJobs_IsBackupFileName_Day = Number(parts[2]);

  return (
    Number.isInteger(year) === true
    && Number.isInteger(month) === true
    && Number.isInteger(day) === true
    && year >= 2000
    && month >= 1
    && month <= 12
    && day >= 1
    && day <= 31
  );
}

/**
 * Lib - System Jobs - Get System Notifications.
 *
 * Builds the active in-app alert list for Admins and Managers from real
 * database integrity, backup, cleanup, legal hold, and review status.
 *
 * @param {Lib_SystemJobs_GetSystemNotifications_Records}  records   - Records.
 * @param {Lib_SystemJobs_GetSystemNotifications_Evidence} _evidence - Evidence.
 * @param {Lib_SystemJobs_GetSystemNotifications_Config}   _config   - Config.
 * @param {Lib_SystemJobs_GetSystemNotifications_Clock}    clock     - Clock.
 * @param {Lib_SystemJobs_GetSystemNotifications_Role}     role      - Role.
 *
 * @returns {Lib_SystemJobs_GetSystemNotifications_Returns}
 *
 * @since 1.0.0
 */
export function getSystemNotifications(records: Lib_SystemJobs_GetSystemNotifications_Records, _evidence: Lib_SystemJobs_GetSystemNotifications_Evidence, _config: Lib_SystemJobs_GetSystemNotifications_Config, clock: Lib_SystemJobs_GetSystemNotifications_Clock, role: Lib_SystemJobs_GetSystemNotifications_Role): Lib_SystemJobs_GetSystemNotifications_Returns {
  const notifications: Lib_SystemJobs_GetSystemNotifications_Notifications = [];
  const runs: Lib_SystemJobs_GetSystemNotifications_Runs = getSystemRuns(records);
  const nowMs: Lib_SystemJobs_GetSystemNotifications_NowMs = clock.now().getTime();

  if (role === 'admin') {
    if (runs['integrityCheck'] !== null && runs['integrityCheck']['status'] === 'failed') {
      notifications.push({
        id: 'integrity_failed',
        message: runs['integrityCheck']['summary'],
        severity: 'error',
        targetSection: 'system',
        targetView: 'settings',
        title: 'Database integrity check failed',
      });
    }

    if (runs['backup'] !== null && runs['backup']['status'] === 'failed') {
      notifications.push({
        id: 'backup_failed',
        message: runs['backup']['summary'],
        severity: 'error',
        targetSection: 'system',
        targetView: 'settings',
        title: 'Nightly database backup failed',
      });
    } else if (runs['backup'] !== null) {
      const backupAgeMs: Lib_SystemJobs_GetSystemNotifications_BackupAgeMs = nowMs - Date.parse(runs['backup']['lastRunAt']);

      if (backupAgeMs > 48 * 60 * 60 * 1000) {
        notifications.push({
          id: 'backup_overdue',
          message: `The last successful backup ran on ${runs['backup']['lastLocalDate']}. Open Settings -> System to run a backup now.`,
          severity: 'warning',
          targetSection: 'system',
          targetView: 'settings',
          title: 'Database backup is overdue',
        });
      }
    }

    if (runs['cleanup'] !== null && runs['cleanup']['status'] === 'failed') {
      notifications.push({
        id: 'cleanup_failed',
        message: runs['cleanup']['summary'],
        severity: 'error',
        targetSection: 'system',
        targetView: 'settings',
        title: 'Evidence cleanup failed',
      });
    }

    const holdScope: Lib_SystemJobs_GetSystemNotifications_HoldScope = getActiveLegalHoldScope(records);

    if (holdScope['activeCount'] > 0) {
      const holdPlural: Lib_SystemJobs_GetSystemNotifications_Plural = (holdScope['activeCount'] === 1) ? '' : 's';
      let holdMessage: Lib_SystemJobs_GetSystemNotifications_Message = `${String(holdScope['activeCount'])} active legal hold${holdPlural} pausing cleanup for covered people.`;

      if (holdScope['holdEveryone'] === true) {
        holdMessage = 'An organization-wide legal hold is active. All scheduled cleanup and evidence deletions are paused.';
      }

      notifications.push({
        id: 'legal_hold_active',
        message: holdMessage,
        severity: 'info',
        targetSection: 'privacy',
        targetView: 'settings',
        title: 'Legal hold active',
      });
    }
  }

  if (role === 'admin' || role === 'manager') {
    const openReviewCount: Lib_SystemJobs_GetSystemNotifications_OpenReviewCount = getOpenReviewCount(records, clock);

    if (openReviewCount > 0) {
      const reviewPlural: Lib_SystemJobs_GetSystemNotifications_Plural = (openReviewCount === 1) ? '' : 's';

      notifications.push({
        id: 'open_reviews',
        message: `${String(openReviewCount)} open review item${reviewPlural} waiting for manager review.`,
        severity: 'info',
        targetView: 'review',
        title: 'Items waiting for review',
      });
    }
  }

  return notifications;
}

/**
 * Lib - System Jobs - Get System Runs.
 *
 * Reads the latest recorded backup, cleanup, and integrity check run records
 * from records.sqlite for the System page and scheduler.
 *
 * @param {Lib_SystemJobs_GetSystemRuns_Records} records - Records.
 *
 * @returns {Lib_SystemJobs_GetSystemRuns_Returns}
 *
 * @since 1.0.0
 */
export function getSystemRuns(records: Lib_SystemJobs_GetSystemRuns_Records): Lib_SystemJobs_GetSystemRuns_Returns {
  const rows: Lib_SystemJobs_GetSystemRuns_Rows = records.all(
    'SELECT job_key, last_run_at, last_local_date, status, summary, details_json FROM system_runs;',
    [],
  );
  const result: Lib_SystemJobs_GetSystemRuns_Result = {
    backup: null,
    cleanup: null,
    integrityCheck: null,
  };

  for (const row of rows) {
    let parsedDetails: Lib_SystemJobs_GetSystemRuns_ParsedDetails = {};

    try {
      parsedDetails = JSON.parse(String(row['details_json'])) as Lib_SystemJobs_GetSystemRuns_ParsedDetails;
    } catch {
      parsedDetails = {};
    }

    const jobKey: Lib_SystemJobs_GetSystemRuns_JobKey = String(row['job_key']);
    const mapped: Lib_SystemJobs_GetSystemRuns_Mapped = {
      details: parsedDetails,
      jobKey: (jobKey === 'backup' || jobKey === 'cleanup') ? jobKey : 'integrity_check',
      lastLocalDate: String(row['last_local_date']),
      lastRunAt: String(row['last_run_at']),
      status: (row['status'] === 'ok') ? 'ok' : 'failed',
      summary: String(row['summary']),
    };

    if (jobKey === 'backup') {
      Reflect.set(result, 'backup', mapped);
    } else if (jobKey === 'cleanup') {
      Reflect.set(result, 'cleanup', mapped);
    } else if (jobKey === 'integrity_check') {
      Reflect.set(result, 'integrityCheck', mapped);
    }
  }

  return result;
}

/**
 * Lib - System Jobs - List Backup Files.
 *
 * Lists valid dated records-YYYY-MM-DD.sqlite files in /data/backups newest
 * first, ignoring symlinks and non-matching entries.
 *
 * @param {Lib_SystemJobs_ListBackupFiles_BackupsDirectory} backupsDirectory - Backups directory.
 *
 * @returns {Lib_SystemJobs_ListBackupFiles_Returns}
 *
 * @since 1.0.0
 */
export function listBackupFiles(backupsDirectory: Lib_SystemJobs_ListBackupFiles_BackupsDirectory): Lib_SystemJobs_ListBackupFiles_Returns {
  const baseDir: Lib_SystemJobs_ListBackupFiles_BaseDir = resolve(backupsDirectory);

  if (existsSync(baseDir) === false) {
    return [];
  }

  const entries: Lib_SystemJobs_ListBackupFiles_Entries = readdirSync(baseDir);
  const files: Lib_SystemJobs_ListBackupFiles_Files = [];

  for (const entry of entries) {
    if (isBackupFileName(entry) === false) {
      continue;
    }

    const fullPath: Lib_SystemJobs_ListBackupFiles_FullPath = resolve(join(baseDir, entry));

    if (fullPath.startsWith(`${baseDir}${sep}`) === false) {
      continue;
    }

    const stats: Lib_SystemJobs_ListBackupFiles_Stats = lstatSync(fullPath);

    if (stats.isSymbolicLink() === true || stats.isFile() === false) {
      continue;
    }

    files.push({
      fileName: entry,
      modifiedAt: stats['mtime'].toISOString(),
      sizeBytes: stats['size'],
    });
  }

  return files.sort((left, right) => right['fileName'].localeCompare(left['fileName']));
}

/**
 * Lib - System Jobs - Read App Version.
 *
 * Reads the current Clockatoo server version dynamically from package.json so
 * the System page never displays a hardcoded or stale version string.
 *
 * @returns {Lib_SystemJobs_ReadAppVersion_Returns}
 *
 * @since 1.0.0
 */
export function readAppVersion(): Lib_SystemJobs_ReadAppVersion_Returns {
  const packagePath: Lib_SystemJobs_ReadAppVersion_PackagePath = resolve(dirname(fileURLToPath(import.meta.url)), '../../package.json');

  try {
    const raw: Lib_SystemJobs_ReadAppVersion_Raw = readFileSync(packagePath, 'utf8');
    const parsed: Lib_SystemJobs_ReadAppVersion_Parsed = JSON.parse(raw) as Lib_SystemJobs_ReadAppVersion_Parsed;
    const version: Lib_SystemJobs_ReadAppVersion_Version = parsed['version'];

    if (typeof version === 'string' && version.trim() !== '') {
      return version.trim();
    }
  } catch {
    // Fall back safely if package.json cannot be read.
  }

  return '0.0.0';
}

/**
 * Lib - System Jobs - Run Database Backup.
 *
 * Writes a compact VACUUM INTO copy of records.sqlite to /data/backups with
 * 0600 permissions, prunes copies past BACKUP_KEEP_DAYS, and excludes evidence.
 *
 * @param {Lib_SystemJobs_RunDatabaseBackup_Records} records - Records.
 * @param {Lib_SystemJobs_RunDatabaseBackup_Config}  config  - Config.
 * @param {Lib_SystemJobs_RunDatabaseBackup_Clock}   [clock] - Clock.
 * @param {Lib_SystemJobs_RunDatabaseBackup_Actor}   [actor] - Actor.
 *
 * @returns {Lib_SystemJobs_RunDatabaseBackup_Returns}
 *
 * @since 1.0.0
 */
export function runDatabaseBackup(records: Lib_SystemJobs_RunDatabaseBackup_Records, config: Lib_SystemJobs_RunDatabaseBackup_Config, clock: Lib_SystemJobs_RunDatabaseBackup_Clock = systemClock, actor?: Lib_SystemJobs_RunDatabaseBackup_Actor): Lib_SystemJobs_RunDatabaseBackup_Returns {
  const now: Lib_SystemJobs_RunDatabaseBackup_Now = clock.now();
  const nowIso: Lib_SystemJobs_RunDatabaseBackup_NowIso = now.toISOString();
  const settings: Lib_SystemJobs_RunDatabaseBackup_Settings = getAllSettings(records);
  const timeZone: Lib_SystemJobs_RunDatabaseBackup_TimeZone = settings['time_zone'] ?? 'UTC';
  const localDate: Lib_SystemJobs_RunDatabaseBackup_LocalDate = formatLocalDateAndHour(now, timeZone)['localDate'];
  const effectiveActor: Lib_SystemJobs_RunDatabaseBackup_EffectiveActor = actor ?? {
    actorLabel: 'System',
    actorType: 'system',
  };
  const baseDir: Lib_SystemJobs_RunDatabaseBackup_BaseDir = resolve(config['backupsDirectory']);

  mkdirSync(baseDir, { recursive: true });

  const fileName: Lib_SystemJobs_RunDatabaseBackup_FileName = `records-${localDate}.sqlite`;
  const targetPath: Lib_SystemJobs_RunDatabaseBackup_TargetPath = resolve(join(baseDir, fileName));
  const tempPath: Lib_SystemJobs_RunDatabaseBackup_TempPath = resolve(join(baseDir, `${fileName}.tmp`));

  if (targetPath.startsWith(`${baseDir}${sep}`) === false || tempPath.startsWith(`${baseDir}${sep}`) === false) {
    throw new Error('Backup path escaped the backups directory.');
  }

  rmSync(tempPath, { force: true });

  records.vacuumInto(tempPath);

  chmodSync(tempPath, 384);

  renameSync(tempPath, targetPath);

  const stats: Lib_SystemJobs_RunDatabaseBackup_Stats = lstatSync(targetPath);
  const sizeBytes: Lib_SystemJobs_RunDatabaseBackup_SizeBytes = stats['size'];
  const existingFiles: Lib_SystemJobs_RunDatabaseBackup_ExistingFiles = listBackupFiles(baseDir);
  let prunedCount: Lib_SystemJobs_RunDatabaseBackup_PrunedCount = 0;

  if (existingFiles.length > config['backupKeepDays']) {
    for (const staleFile of existingFiles.slice(config['backupKeepDays'])) {
      const prunePath: Lib_SystemJobs_RunDatabaseBackup_PrunePath = resolve(join(baseDir, staleFile['fileName']));

      if (prunePath.startsWith(`${baseDir}${sep}`) === true) {
        rmSync(prunePath, { force: true });

        prunedCount += 1;
      }
    }
  }

  const backupPlural: Lib_SystemJobs_RunDatabaseBackup_Plural = (prunedCount === 1) ? '' : 's';
  const summaryText: Lib_SystemJobs_RunDatabaseBackup_SummaryText = `Saved ${fileName} (${String(sizeBytes)} bytes), pruned ${String(prunedCount)} old backup${backupPlural}.`;

  records.transaction(() => {
    appendHistory(records, {
      action: 'database_backup',
      actorId: effectiveActor['actorId'],
      actorLabel: effectiveActor['actorLabel'],
      actorType: effectiveActor['actorType'],
      entityId: fileName,
      entityType: 'system',
      metadataJson: JSON.stringify({
        fileName,
        keepDays: config['backupKeepDays'],
        prunedCount,
        sizeBytes,
      }),
      occurredAt: nowIso,
      summary: summaryText,
    });

    records.run(
      'INSERT OR REPLACE INTO system_runs (job_key, last_run_at, last_local_date, status, summary, details_json) VALUES (?, ?, ?, ?, ?, ?);',
      [
        'backup',
        nowIso,
        localDate,
        'ok',
        summaryText,
        JSON.stringify({
          fileName,
          keepDays: config['backupKeepDays'],
          prunedCount,
          sizeBytes,
        }),
      ],
    );

    return;
  });

  return {
    fileName,
    prunedCount,
    sizeBytes,
    status: 'ok',
  };
}

/**
 * Lib - System Jobs - Run Database Integrity Check.
 *
 * Runs PRAGMA quick_check on both records.sqlite and evidence.sqlite, records
 * the result in system_runs, and logs the check in History.
 *
 * @param {Lib_SystemJobs_RunDatabaseIntegrityCheck_Records}  records  - Records.
 * @param {Lib_SystemJobs_RunDatabaseIntegrityCheck_Evidence} evidence - Evidence.
 * @param {Lib_SystemJobs_RunDatabaseIntegrityCheck_Clock}    [clock]  - Clock.
 * @param {Lib_SystemJobs_RunDatabaseIntegrityCheck_Actor}    [actor]  - Actor.
 *
 * @returns {Lib_SystemJobs_RunDatabaseIntegrityCheck_Returns}
 *
 * @since 1.0.0
 */
export function runDatabaseIntegrityCheck(records: Lib_SystemJobs_RunDatabaseIntegrityCheck_Records, evidence: Lib_SystemJobs_RunDatabaseIntegrityCheck_Evidence, clock: Lib_SystemJobs_RunDatabaseIntegrityCheck_Clock = systemClock, actor?: Lib_SystemJobs_RunDatabaseIntegrityCheck_Actor): Lib_SystemJobs_RunDatabaseIntegrityCheck_Returns {
  const now: Lib_SystemJobs_RunDatabaseIntegrityCheck_Now = clock.now();
  const nowIso: Lib_SystemJobs_RunDatabaseIntegrityCheck_NowIso = now.toISOString();
  const settings: Lib_SystemJobs_RunDatabaseIntegrityCheck_Settings = getAllSettings(records);
  const timeZone: Lib_SystemJobs_RunDatabaseIntegrityCheck_TimeZone = settings['time_zone'] ?? 'UTC';
  const localDate: Lib_SystemJobs_RunDatabaseIntegrityCheck_LocalDate = formatLocalDateAndHour(now, timeZone)['localDate'];
  const effectiveActor: Lib_SystemJobs_RunDatabaseIntegrityCheck_EffectiveActor = actor ?? {
    actorLabel: 'System',
    actorType: 'system',
  };
  const recordsMessages: Lib_SystemJobs_RunDatabaseIntegrityCheck_RecordsMessages = records.quickCheck();
  const recordsOk: Lib_SystemJobs_RunDatabaseIntegrityCheck_RecordsOk = recordsMessages.length === 1 && recordsMessages[0] === 'ok';
  const evidenceMessages: Lib_SystemJobs_RunDatabaseIntegrityCheck_EvidenceMessages = (evidence === undefined) ? ['ok'] : evidence.quickCheck();
  const evidenceOk: Lib_SystemJobs_RunDatabaseIntegrityCheck_EvidenceOk = evidenceMessages.length === 1 && evidenceMessages[0] === 'ok';
  const status: Lib_SystemJobs_RunDatabaseIntegrityCheck_Status = (recordsOk === true && evidenceOk === true) ? 'ok' : 'failed';
  let summaryText: Lib_SystemJobs_RunDatabaseIntegrityCheck_SummaryText = `Database integrity check found issues (records: ${recordsMessages.join('; ')}; evidence: ${evidenceMessages.join('; ')}).`;

  if (status === 'ok') {
    summaryText = 'Both records.sqlite and evidence.sqlite passed PRAGMA quick_check.';
  }

  records.transaction(() => {
    appendHistory(records, {
      action: 'database_integrity_check',
      actorId: effectiveActor['actorId'],
      actorLabel: effectiveActor['actorLabel'],
      actorType: effectiveActor['actorType'],
      entityId: localDate,
      entityType: 'system',
      metadataJson: JSON.stringify({
        evidenceMessages,
        evidenceOk,
        recordsMessages,
        recordsOk,
        status,
      }),
      occurredAt: nowIso,
      summary: summaryText,
    });

    records.run(
      'INSERT OR REPLACE INTO system_runs (job_key, last_run_at, last_local_date, status, summary, details_json) VALUES (?, ?, ?, ?, ?, ?);',
      [
        'integrity_check',
        nowIso,
        localDate,
        status,
        summaryText,
        JSON.stringify({
          evidenceMessages,
          evidenceOk,
          recordsMessages,
          recordsOk,
        }),
      ],
    );

    return;
  });

  return {
    evidenceMessages,
    evidenceOk,
    recordsMessages,
    recordsOk,
    status,
  };
}

/**
 * Lib - System Jobs - Run Due System Jobs.
 *
 * Executes any due or missed nightly backup (02:30), daily cleanup (03:00), or
 * weekly database integrity check (Sunday 03:30 or 7+ days overdue).
 *
 * @param {Lib_SystemJobs_RunDueSystemJobs_Records}  records  - Records.
 * @param {Lib_SystemJobs_RunDueSystemJobs_Evidence} evidence - Evidence.
 * @param {Lib_SystemJobs_RunDueSystemJobs_Config}   config   - Config.
 * @param {Lib_SystemJobs_RunDueSystemJobs_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_SystemJobs_RunDueSystemJobs_Returns}
 *
 * @since 1.0.0
 */
export function runDueSystemJobs(records: Lib_SystemJobs_RunDueSystemJobs_Records, evidence: Lib_SystemJobs_RunDueSystemJobs_Evidence, config: Lib_SystemJobs_RunDueSystemJobs_Config, clock: Lib_SystemJobs_RunDueSystemJobs_Clock = systemClock): Lib_SystemJobs_RunDueSystemJobs_Returns {
  const now: Lib_SystemJobs_RunDueSystemJobs_Now = clock.now();
  const settings: Lib_SystemJobs_RunDueSystemJobs_Settings = getAllSettings(records);
  const timeZone: Lib_SystemJobs_RunDueSystemJobs_TimeZone = settings['time_zone'] ?? 'UTC';
  const local: Lib_SystemJobs_RunDueSystemJobs_Local = formatLocalDateAndHour(now, timeZone);
  const runs: Lib_SystemJobs_RunDueSystemJobs_Runs = getSystemRuns(records);
  const minutesSinceMidnight: Lib_SystemJobs_RunDueSystemJobs_MinutesSinceMidnight = (local['hour'] * 60) + local['minute'];
  let backupRan: Lib_SystemJobs_RunDueSystemJobs_BackupRan = false;
  let cleanupRan: Lib_SystemJobs_RunDueSystemJobs_CleanupRan = false;
  let integrityCheckRan: Lib_SystemJobs_RunDueSystemJobs_IntegrityCheckRan = false;

  // Nightly backup at 02:30 company time (or catch up after 02:30 if today's run is missing).
  if (
    minutesSinceMidnight >= 150
    && (
      runs['backup'] === null
      || runs['backup']['lastLocalDate'] < local['localDate']
    )
  ) {
    runDatabaseBackup(records, config, clock);

    backupRan = true;
  }

  // Daily cleanup at 03:00 company time (or catch up after 03:00 if today's run is missing).
  if (
    minutesSinceMidnight >= 180
    && (
      runs['cleanup'] === null
      || runs['cleanup']['lastLocalDate'] < local['localDate']
    )
  ) {
    runEvidenceCleanup(records, evidence, clock);

    cleanupRan = true;
  }

  // Weekly integrity check on Sunday at 03:30 company time or when 7+ days have elapsed.
  let daysSinceIntegrity: Lib_SystemJobs_RunDueSystemJobs_DaysSinceIntegrity = 999;

  if (runs['integrityCheck'] !== null) {
    daysSinceIntegrity = (now.getTime() - Date.parse(runs['integrityCheck']['lastRunAt'])) / (24 * 60 * 60 * 1000);
  }

  if (
    daysSinceIntegrity >= 7
    || (
      local['weekday'] === 'Sun'
      && minutesSinceMidnight >= 210
      && (
        runs['integrityCheck'] === null
        || runs['integrityCheck']['lastLocalDate'] < local['localDate']
      )
    )
  ) {
    runDatabaseIntegrityCheck(records, evidence, clock);

    integrityCheckRan = true;
  }

  return {
    backupRan,
    cleanupRan,
    integrityCheckRan,
  };
}

/**
 * Lib - System Jobs - Start System Scheduler.
 *
 * Runs any missed daily or weekly upkeep jobs at startup and polls every five
 * minutes with an unref'd timer so process shutdown stays clean.
 *
 * @param {Lib_SystemJobs_StartSystemScheduler_Records}  records  - Records.
 * @param {Lib_SystemJobs_StartSystemScheduler_Evidence} evidence - Evidence.
 * @param {Lib_SystemJobs_StartSystemScheduler_Config}   config   - Config.
 * @param {Lib_SystemJobs_StartSystemScheduler_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_SystemJobs_StartSystemScheduler_Returns}
 *
 * @since 1.0.0
 */
export function startSystemScheduler(records: Lib_SystemJobs_StartSystemScheduler_Records, evidence: Lib_SystemJobs_StartSystemScheduler_Evidence, config: Lib_SystemJobs_StartSystemScheduler_Config, clock: Lib_SystemJobs_StartSystemScheduler_Clock = systemClock): Lib_SystemJobs_StartSystemScheduler_Returns {
  try {
    runDueSystemJobs(records, evidence, config, clock);
  } catch (error) {
    const errorMessage: Lib_SystemJobs_StartSystemScheduler_ErrorMessage = (error instanceof Error) ? error['message'] : String(error);

    logWarn('scheduler', `System scheduler startup warning: ${errorMessage}`);
  }

  const timer: Lib_SystemJobs_StartSystemScheduler_Timer = setInterval(() => {
    try {
      runDueSystemJobs(records, evidence, config, clock);
    } catch (error) {
      const errorMessage: Lib_SystemJobs_StartSystemScheduler_ErrorMessage = (error instanceof Error) ? error['message'] : String(error);

      logWarn('scheduler', `System scheduler warning: ${errorMessage}`);
    }

    return;
  }, 5 * 60 * 1000);

  timer.unref();

  return () => {
    clearInterval(timer);

    return;
  };
}

/**
 * Lib - System Jobs - Format Local Date And Hour.
 *
 * Extracts the YYYY-MM-DD local date, weekday, hour, and minute in the company
 * time zone for daily and weekly job scheduling.
 *
 * @param {Lib_SystemJobs_FormatLocalDateAndHour_Instant}  instant  - Instant.
 * @param {Lib_SystemJobs_FormatLocalDateAndHour_TimeZone} timeZone - Time zone.
 *
 * @returns {Lib_SystemJobs_FormatLocalDateAndHour_Returns}
 *
 * @since 1.0.0
 */
function formatLocalDateAndHour(instant: Lib_SystemJobs_FormatLocalDateAndHour_Instant, timeZone: Lib_SystemJobs_FormatLocalDateAndHour_TimeZone): Lib_SystemJobs_FormatLocalDateAndHour_Returns {
  const parts: Lib_SystemJobs_FormatLocalDateAndHour_Parts = new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    month: '2-digit',
    timeZone,
    weekday: 'short',
    year: 'numeric',
  }).formatToParts(instant);
  const yearPart: Lib_SystemJobs_FormatLocalDateAndHour_Part = parts.find((part) => part['type'] === 'year');
  const monthPart: Lib_SystemJobs_FormatLocalDateAndHour_Part = parts.find((part) => part['type'] === 'month');
  const dayPart: Lib_SystemJobs_FormatLocalDateAndHour_Part = parts.find((part) => part['type'] === 'day');
  const hourPart: Lib_SystemJobs_FormatLocalDateAndHour_Part = parts.find((part) => part['type'] === 'hour');
  const minutePart: Lib_SystemJobs_FormatLocalDateAndHour_Part = parts.find((part) => part['type'] === 'minute');
  const weekdayPart: Lib_SystemJobs_FormatLocalDateAndHour_Part = parts.find((part) => part['type'] === 'weekday');
  const year: Lib_SystemJobs_FormatLocalDateAndHour_Year = (yearPart !== undefined) ? yearPart['value'] : '1970';
  const month: Lib_SystemJobs_FormatLocalDateAndHour_Month = (monthPart !== undefined) ? monthPart['value'] : '01';
  const day: Lib_SystemJobs_FormatLocalDateAndHour_Day = (dayPart !== undefined) ? dayPart['value'] : '01';
  const hour: Lib_SystemJobs_FormatLocalDateAndHour_Hour = Number((hourPart !== undefined) ? hourPart['value'] : '0');
  const minute: Lib_SystemJobs_FormatLocalDateAndHour_Minute = Number((minutePart !== undefined) ? minutePart['value'] : '0');
  const weekday: Lib_SystemJobs_FormatLocalDateAndHour_Weekday = (weekdayPart !== undefined) ? weekdayPart['value'] : 'Sun';

  return {
    hour,
    localDate: `${year}-${month}-${day}`,
    minute,
    weekday,
  };
}
