import type { Express } from 'express';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Lib_Privacy_ListLegalHolds_Returns,
  Lib_Privacy_RunEvidenceCleanup_Returns,
} from '../lib/privacy.d.ts';
import type {
  Lib_SystemJobs_GetSystemNotifications_Returns,
  Lib_SystemJobs_GetSystemRuns_Returns,
  Lib_SystemJobs_ListBackupFiles_Returns,
  Lib_SystemJobs_RunDatabaseBackup_Returns,
  Lib_SystemJobs_RunDatabaseIntegrityCheck_Returns,
} from '../lib/system-jobs.d.ts';
import type {
  Shared_AppSettings,
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_RequestContext,
  Shared_ServerSettings,
} from '../shared.d.ts';

/**
 * Routes - System - Format Mode Label.
 *
 * @since 1.0.0
 */
export type Routes_System_FormatModeLabel_Mode = 'direct' | 'trusted_proxy' | 'tunnel';

export type Routes_System_FormatModeLabel_Returns = string;

/**
 * Routes - System - Register System Routes.
 *
 * @since 1.0.0
 */
export type Routes_System_RegisterSystemRoutes_App = Express;

export type Routes_System_RegisterSystemRoutes_Options = {
  clock: Shared_Clock;
  config: Shared_ServerSettings;
  evidence: Database | undefined;
  records: Database | undefined;
};

export type Routes_System_RegisterSystemRoutes_Returns = void;

export type Routes_System_RegisterSystemRoutes_Records = Database | undefined;

export type Routes_System_RegisterSystemRoutes_Context = Shared_RequestContext;

export type Routes_System_RegisterSystemRoutes_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_System_RegisterSystemRoutes_Settings = Shared_AppSettings;

export type Routes_System_RegisterSystemRoutes_Now = Date;

export type Routes_System_RegisterSystemRoutes_FriendlyTimeZone = string | null;

export type Routes_System_RegisterSystemRoutes_ActiveLegalHolds = Lib_Privacy_ListLegalHolds_Returns;

export type Routes_System_RegisterSystemRoutes_Backups = Lib_SystemJobs_ListBackupFiles_Returns;

export type Routes_System_RegisterSystemRoutes_Runs = Lib_SystemJobs_GetSystemRuns_Returns;

export type Routes_System_RegisterSystemRoutes_Notifications = Lib_SystemJobs_GetSystemNotifications_Returns;

export type Routes_System_RegisterSystemRoutes_ActorLabel = string;

export type Routes_System_RegisterSystemRoutes_BackupResult = Lib_SystemJobs_RunDatabaseBackup_Returns;

export type Routes_System_RegisterSystemRoutes_CleanupResult = Lib_Privacy_RunEvidenceCleanup_Returns;

export type Routes_System_RegisterSystemRoutes_IntegrityResult = Lib_SystemJobs_RunDatabaseIntegrityCheck_Returns;
