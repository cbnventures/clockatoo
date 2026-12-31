import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AppSettings,
  Shared_Clock,
  Shared_DatabaseRows,
  Shared_PersonRole,
  Shared_ServerSettings,
} from '../shared.d.ts';

/**
 * Lib - System Jobs - Is Backup File Name.
 *
 * @since 1.0.0
 */
export type Lib_SystemJobs_IsBackupFileName_Name = string;

export type Lib_SystemJobs_IsBackupFileName_Returns = boolean;

export type Lib_SystemJobs_IsBackupFileName_DatePart = string;

export type Lib_SystemJobs_IsBackupFileName_Parts = string[];

export type Lib_SystemJobs_IsBackupFileName_Year = number;

export type Lib_SystemJobs_IsBackupFileName_Month = number;

export type Lib_SystemJobs_IsBackupFileName_Day = number;

/**
 * Lib - System Jobs - Format Local Date And Hour.
 *
 * @since 1.0.0
 */
export type Lib_SystemJobs_FormatLocalDateAndHour_Instant = Date;

export type Lib_SystemJobs_FormatLocalDateAndHour_TimeZone = string;

export type Lib_SystemJobs_FormatLocalDateAndHour_Returns = {
  hour: number;
  localDate: string;
  minute: number;
  weekday: string;
};

export type Lib_SystemJobs_FormatLocalDateAndHour_Parts = Intl.DateTimeFormatPart[];

export type Lib_SystemJobs_FormatLocalDateAndHour_Part = Intl.DateTimeFormatPart | undefined;

export type Lib_SystemJobs_FormatLocalDateAndHour_Year = string;

export type Lib_SystemJobs_FormatLocalDateAndHour_Month = string;

export type Lib_SystemJobs_FormatLocalDateAndHour_Day = string;

export type Lib_SystemJobs_FormatLocalDateAndHour_Hour = number;

export type Lib_SystemJobs_FormatLocalDateAndHour_Minute = number;

export type Lib_SystemJobs_FormatLocalDateAndHour_Weekday = string;

/**
 * Lib - System Jobs - Get System Notifications.
 *
 * @since 1.0.0
 */
export type Lib_SystemJobs_GetSystemNotifications_Records = Database;

export type Lib_SystemJobs_GetSystemNotifications_Evidence = Database | undefined;

export type Lib_SystemJobs_GetSystemNotifications_Config = Shared_ServerSettings;

export type Lib_SystemJobs_GetSystemNotifications_Clock = Shared_Clock;

export type Lib_SystemJobs_GetSystemNotifications_Role = Shared_PersonRole;

export type Lib_SystemJobs_GetSystemNotifications_Notification = {
  id: string;
  message: string;
  severity: 'error' | 'info' | 'warning';
  targetSection?: string;
  targetView: 'review' | 'settings';
  title: string;
};

export type Lib_SystemJobs_GetSystemNotifications_Returns = Lib_SystemJobs_GetSystemNotifications_Notification[];

export type Lib_SystemJobs_GetSystemNotifications_Notifications = Lib_SystemJobs_GetSystemNotifications_Returns;

export type Lib_SystemJobs_GetSystemNotifications_Runs = Lib_SystemJobs_GetSystemRuns_Returns;

export type Lib_SystemJobs_GetSystemNotifications_NowMs = number;

export type Lib_SystemJobs_GetSystemNotifications_BackupAgeMs = number;

export type Lib_SystemJobs_GetSystemNotifications_HoldScope = {
  activeCount: number;
  heldPersonIds: Set<number>;
  holdEveryone: boolean;
};

export type Lib_SystemJobs_GetSystemNotifications_Banner = {
  distinctDevices: number;
  refusedCount: number;
  suggestedAddress: string;
  suggestedCidr: string;
} | null;

export type Lib_SystemJobs_GetSystemNotifications_OpenReviewCount = number;

export type Lib_SystemJobs_GetSystemNotifications_Plural = string;

export type Lib_SystemJobs_GetSystemNotifications_Message = string;

/**
 * Lib - System Jobs - Get System Runs.
 *
 * @since 1.0.0
 */
export type Lib_SystemJobs_GetSystemRuns_Records = Database;

export type Lib_SystemJobs_GetSystemRuns_Run = {
  details: Record<string, unknown>;
  jobKey: 'backup' | 'cleanup' | 'integrity_check';
  lastLocalDate: string;
  lastRunAt: string;
  status: 'failed' | 'ok';
  summary: string;
};

export type Lib_SystemJobs_GetSystemRuns_Returns = {
  backup: Lib_SystemJobs_GetSystemRuns_Run | null;
  cleanup: Lib_SystemJobs_GetSystemRuns_Run | null;
  integrityCheck: Lib_SystemJobs_GetSystemRuns_Run | null;
};

export type Lib_SystemJobs_GetSystemRuns_Rows = Shared_DatabaseRows;

export type Lib_SystemJobs_GetSystemRuns_Result = Lib_SystemJobs_GetSystemRuns_Returns;

export type Lib_SystemJobs_GetSystemRuns_ParsedDetails = Record<string, unknown>;

export type Lib_SystemJobs_GetSystemRuns_JobKey = string;

export type Lib_SystemJobs_GetSystemRuns_Mapped = Lib_SystemJobs_GetSystemRuns_Run;

/**
 * Lib - System Jobs - List Backup Files.
 *
 * @since 1.0.0
 */
export type Lib_SystemJobs_ListBackupFiles_BackupsDirectory = string;

export type Lib_SystemJobs_ListBackupFiles_File = {
  fileName: string;
  modifiedAt: string;
  sizeBytes: number;
};

export type Lib_SystemJobs_ListBackupFiles_Returns = Lib_SystemJobs_ListBackupFiles_File[];

export type Lib_SystemJobs_ListBackupFiles_BaseDir = string;

export type Lib_SystemJobs_ListBackupFiles_Entries = string[];

export type Lib_SystemJobs_ListBackupFiles_Files = Lib_SystemJobs_ListBackupFiles_Returns;

export type Lib_SystemJobs_ListBackupFiles_FullPath = string;

export type Lib_SystemJobs_ListBackupFiles_Stats = {
  isFile: () => boolean;
  isSymbolicLink: () => boolean;
  mtime: Date;
  size: number;
};

/**
 * Lib - System Jobs - Read App Version.
 *
 * @since 1.0.0
 */
export type Lib_SystemJobs_ReadAppVersion_Returns = string;

export type Lib_SystemJobs_ReadAppVersion_PackagePath = string;

export type Lib_SystemJobs_ReadAppVersion_Raw = string;

export type Lib_SystemJobs_ReadAppVersion_Parsed = Record<string, unknown>;

export type Lib_SystemJobs_ReadAppVersion_Version = unknown;

/**
 * Lib - System Jobs - Run Database Backup.
 *
 * @since 1.0.0
 */
export type Lib_SystemJobs_RunDatabaseBackup_Records = Database;

export type Lib_SystemJobs_RunDatabaseBackup_Config = Shared_ServerSettings;

export type Lib_SystemJobs_RunDatabaseBackup_Clock = Shared_Clock;

export type Lib_SystemJobs_RunDatabaseBackup_Actor = {
  actorId?: number;
  actorLabel: string;
  actorType: 'person' | 'system';
};

export type Lib_SystemJobs_RunDatabaseBackup_Returns = {
  fileName: string;
  prunedCount: number;
  sizeBytes: number;
  status: 'failed' | 'ok';
};

export type Lib_SystemJobs_RunDatabaseBackup_Now = Date;

export type Lib_SystemJobs_RunDatabaseBackup_NowIso = string;

export type Lib_SystemJobs_RunDatabaseBackup_Settings = Shared_AppSettings;

export type Lib_SystemJobs_RunDatabaseBackup_TimeZone = string;

export type Lib_SystemJobs_RunDatabaseBackup_LocalDate = string;

export type Lib_SystemJobs_RunDatabaseBackup_EffectiveActor = Lib_SystemJobs_RunDatabaseBackup_Actor;

export type Lib_SystemJobs_RunDatabaseBackup_BaseDir = string;

export type Lib_SystemJobs_RunDatabaseBackup_FileName = string;

export type Lib_SystemJobs_RunDatabaseBackup_TargetPath = string;

export type Lib_SystemJobs_RunDatabaseBackup_TempPath = string;

export type Lib_SystemJobs_RunDatabaseBackup_Stats = {
  size: number;
};

export type Lib_SystemJobs_RunDatabaseBackup_SizeBytes = number;

export type Lib_SystemJobs_RunDatabaseBackup_ExistingFiles = Lib_SystemJobs_ListBackupFiles_Returns;

export type Lib_SystemJobs_RunDatabaseBackup_PrunedCount = number;

export type Lib_SystemJobs_RunDatabaseBackup_PrunePath = string;

export type Lib_SystemJobs_RunDatabaseBackup_Plural = string;

export type Lib_SystemJobs_RunDatabaseBackup_SummaryText = string;

/**
 * Lib - System Jobs - Run Database Integrity Check.
 *
 * @since 1.0.0
 */
export type Lib_SystemJobs_RunDatabaseIntegrityCheck_Records = Database;

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_Evidence = Database | undefined;

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_Clock = Shared_Clock;

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_Actor = {
  actorId?: number;
  actorLabel: string;
  actorType: 'person' | 'system';
};

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_Returns = {
  evidenceMessages: string[];
  evidenceOk: boolean;
  recordsMessages: string[];
  recordsOk: boolean;
  status: 'failed' | 'ok';
};

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_Now = Date;

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_NowIso = string;

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_Settings = Shared_AppSettings;

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_TimeZone = string;

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_LocalDate = string;

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_EffectiveActor = Lib_SystemJobs_RunDatabaseIntegrityCheck_Actor;

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_RecordsMessages = string[];

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_RecordsOk = boolean;

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_EvidenceMessages = string[];

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_EvidenceOk = boolean;

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_Status = 'failed' | 'ok';

export type Lib_SystemJobs_RunDatabaseIntegrityCheck_SummaryText = string;

/**
 * Lib - System Jobs - Run Due System Jobs.
 *
 * @since 1.0.0
 */
export type Lib_SystemJobs_RunDueSystemJobs_Records = Database;

export type Lib_SystemJobs_RunDueSystemJobs_Evidence = Database | undefined;

export type Lib_SystemJobs_RunDueSystemJobs_Config = Shared_ServerSettings;

export type Lib_SystemJobs_RunDueSystemJobs_Clock = Shared_Clock;

export type Lib_SystemJobs_RunDueSystemJobs_Returns = {
  backupRan: boolean;
  cleanupRan: boolean;
  integrityCheckRan: boolean;
};

export type Lib_SystemJobs_RunDueSystemJobs_Now = Date;

export type Lib_SystemJobs_RunDueSystemJobs_Settings = Shared_AppSettings;

export type Lib_SystemJobs_RunDueSystemJobs_TimeZone = string;

export type Lib_SystemJobs_RunDueSystemJobs_Local = Lib_SystemJobs_FormatLocalDateAndHour_Returns;

export type Lib_SystemJobs_RunDueSystemJobs_Runs = Lib_SystemJobs_GetSystemRuns_Returns;

export type Lib_SystemJobs_RunDueSystemJobs_BackupRan = boolean;

export type Lib_SystemJobs_RunDueSystemJobs_CleanupRan = boolean;

export type Lib_SystemJobs_RunDueSystemJobs_IntegrityCheckRan = boolean;

export type Lib_SystemJobs_RunDueSystemJobs_MinutesSinceMidnight = number;

export type Lib_SystemJobs_RunDueSystemJobs_DaysSinceIntegrity = number;

/**
 * Lib - System Jobs - Start System Scheduler.
 *
 * @since 1.0.0
 */
export type Lib_SystemJobs_StartSystemScheduler_Records = Database;

export type Lib_SystemJobs_StartSystemScheduler_Evidence = Database | undefined;

export type Lib_SystemJobs_StartSystemScheduler_Config = Shared_ServerSettings;

export type Lib_SystemJobs_StartSystemScheduler_Clock = Shared_Clock;

export type Lib_SystemJobs_StartSystemScheduler_Returns = () => void;

export type Lib_SystemJobs_StartSystemScheduler_Timer = ReturnType<typeof setInterval>;

export type Lib_SystemJobs_StartSystemScheduler_ErrorMessage = string;
