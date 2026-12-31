import type { Runner as Database } from '../../../lib/database.js';
import type { Shared_Clock, Shared_ServerSettings } from '../../shared.d.ts';

/**
 * Tests - Lib - System Jobs - System Jobs.
 *
 * @since 1.0.0
 */
export type Tests_Lib_SystemJobs_SystemJobs_Directory = string;

export type Tests_Lib_SystemJobs_SystemJobs_Databases = Database[];

export type Tests_Lib_SystemJobs_SystemJobs_CreateConfig_Directory = string;

export type Tests_Lib_SystemJobs_SystemJobs_CreateConfig_Returns = Shared_ServerSettings;

export type Tests_Lib_SystemJobs_SystemJobs_CreateConfig = (directory: Tests_Lib_SystemJobs_SystemJobs_CreateConfig_Directory) => Tests_Lib_SystemJobs_SystemJobs_CreateConfig_Returns;

/**
 * Tests - Lib - System Jobs - System Jobs - Creates Nightly Backup Prunes Old Copies And Excludes Evidence.
 *
 * @since 1.0.0
 */
export type Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Clock = Shared_Clock;

export type Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Records = Database;

export type Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Config = Shared_ServerSettings;

export type Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Result = {
  fileName: string;
  prunedCount: number;
  sizeBytes: number;
  status: 'failed' | 'ok';
};

export type Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Files = {
  fileName: string;
  modifiedAt: string;
  sizeBytes: number;
}[];

export type Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_BackupDb = Database;

export type Tests_Lib_SystemJobs_SystemJobs_CreatesNightlyBackupPrunesOldCopiesAndExcludesEvidence_Tables = Record<string, unknown>[];

/**
 * Tests - Lib - System Jobs - System Jobs - Runs Weekly Integrity Check And Builds Admin Notifications.
 *
 * @since 1.0.0
 */
export type Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Clock = Shared_Clock;

export type Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Records = Database;

export type Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Evidence = Database;

export type Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Config = Shared_ServerSettings;

export type Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Check = {
  evidenceMessages: string[];
  evidenceOk: boolean;
  recordsMessages: string[];
  recordsOk: boolean;
  status: 'failed' | 'ok';
};

export type Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Notifications = {
  id: string;
  message: string;
  severity: 'error' | 'info' | 'warning';
  title: string;
}[];

export type Tests_Lib_SystemJobs_SystemJobs_RunsWeeklyIntegrityCheckAndBuildsAdminNotifications_Version = string;

/**
 * Tests - Lib - System Jobs - System Jobs - Runs Due Scheduled Jobs And Covers Backup Failure Overdue And Manager Notifications.
 *
 * @since 1.0.0
 */
export type Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Clock = Shared_Clock;

export type Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Config = Shared_ServerSettings;

export type Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Records = Database;

export type Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Evidence = Database;

export type Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Due = {
  backupRan: boolean;
  cleanupRan: boolean;
  integrityCheckRan: boolean;
};

export type Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Stop = () => void;

export type Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_Notifications = {
  id: string;
  message: string;
  severity: 'error' | 'info' | 'warning';
  title: string;
}[];

export type Tests_Lib_SystemJobs_SystemJobs_RunsDueScheduledJobsAndCoversBackupFailureOverdueAndManagerNotifications_EmptyFiles = {
  fileName: string;
  modifiedAt: string;
  sizeBytes: number;
}[];
