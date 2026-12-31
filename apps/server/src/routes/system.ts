import { sendError } from '../lib/http.js';
import {
  listLegalHolds,
  runEvidenceCleanup,
} from '../lib/privacy.js';
import {
  buildRequestContext,
  requireStaffRole,
} from '../lib/request-context.js';
import {
  defaultAppSettings,
  formatFriendlyTimeZone,
  getAllSettings,
  getSetupChecklist,
} from '../lib/settings.js';
import {
  getSystemNotifications,
  getSystemRuns,
  listBackupFiles,
  readAppVersion,
  runDatabaseBackup,
  runDatabaseIntegrityCheck,
} from '../lib/system-jobs.js';

import type {
  Routes_System_FormatModeLabel_Mode,
  Routes_System_FormatModeLabel_Returns,
  Routes_System_RegisterSystemRoutes_ActiveLegalHolds,
  Routes_System_RegisterSystemRoutes_ActorLabel,
  Routes_System_RegisterSystemRoutes_App,
  Routes_System_RegisterSystemRoutes_BackupResult,
  Routes_System_RegisterSystemRoutes_Backups,
  Routes_System_RegisterSystemRoutes_CleanupResult,
  Routes_System_RegisterSystemRoutes_Context,
  Routes_System_RegisterSystemRoutes_FriendlyTimeZone,
  Routes_System_RegisterSystemRoutes_IntegrityResult,
  Routes_System_RegisterSystemRoutes_Notifications,
  Routes_System_RegisterSystemRoutes_Now,
  Routes_System_RegisterSystemRoutes_Options,
  Routes_System_RegisterSystemRoutes_Records,
  Routes_System_RegisterSystemRoutes_Returns,
  Routes_System_RegisterSystemRoutes_Runs,
  Routes_System_RegisterSystemRoutes_Settings,
  Routes_System_RegisterSystemRoutes_Staff,
} from '../types/routes/system.d.ts';

/**
 * Routes - System - Register System Routes.
 *
 * Mounts Admin-only System overview and manual triggers for nightly backup,
 * daily evidence cleanup, and weekly database integrity check.
 *
 * @param {Routes_System_RegisterSystemRoutes_App}     app     - App.
 * @param {Routes_System_RegisterSystemRoutes_Options} options - Options.
 *
 * @returns {Routes_System_RegisterSystemRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerSystemRoutes(app: Routes_System_RegisterSystemRoutes_App, options: Routes_System_RegisterSystemRoutes_Options): Routes_System_RegisterSystemRoutes_Returns {
  app.get('/api/v1/system', (request, response) => {
    const records: Routes_System_RegisterSystemRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_System_RegisterSystemRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_System_RegisterSystemRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const settings: Routes_System_RegisterSystemRoutes_Settings = getAllSettings(records);
    const now: Routes_System_RegisterSystemRoutes_Now = options['clock'].now();
    const friendlyTimeZone: Routes_System_RegisterSystemRoutes_FriendlyTimeZone = (settings['time_zone'] === null) ? null : formatFriendlyTimeZone(settings['time_zone'], now);
    const activeLegalHolds: Routes_System_RegisterSystemRoutes_ActiveLegalHolds = listLegalHolds(records, options['config']['heldDirectory']).filter((hold) => hold['active'] === true);
    const backups: Routes_System_RegisterSystemRoutes_Backups = listBackupFiles(options['config']['backupsDirectory']);
    const runs: Routes_System_RegisterSystemRoutes_Runs = getSystemRuns(records);
    const notifications: Routes_System_RegisterSystemRoutes_Notifications = getSystemNotifications(records, options['evidence'], options['config'], options['clock'], staff['person']['role']);

    response.json({
      activeLegalHolds,
      appVersion: readAppVersion(),
      backupKeepDays: options['config']['backupKeepDays'],
      backups,
      clientIpHeader: options['config']['clientIpHeader'],
      friendlyTimeZone,
      nodeVersion: process.version,
      notifications,
      passkeyHostnames: records.all('SELECT DISTINCT hostname FROM passkeys ORDER BY hostname;', []).map((row) => String(row['hostname'])),
      publicBaseUrl: settings['public_base_url'],
      publicBaseUrlEnvironment: options['config']['publicBaseUrl'] ?? null,
      effectivePublicBaseUrl: context['baseUrl'],
      runs,
      securityDefaults: {
        phone_session_days: defaultAppSettings['phone_session_days'],
        staff_idle_timeout_minutes: defaultAppSettings['staff_idle_timeout_minutes'],
      },
      securitySettings: {
        phone_session_days: settings['phone_session_days'],
        staff_idle_timeout_minutes: settings['staff_idle_timeout_minutes'],
      },
      seenAddress: context['resolved']['address'] ?? null,
      serverTime: now.toISOString(),
      setupChecklist: getSetupChecklist(records),
      sqliteVersion: records.sqliteVersion(),
      timeZone: settings['time_zone'],
      trustedProxies: options['config']['trustedProxies'],
      visitorMode: context['resolved']['mode'],
      visitorModeLabel: formatModeLabel(context['resolved']['mode']),
    });

    return;
  });

  app.post('/api/v1/system/backup', (request, response) => {
    const records: Routes_System_RegisterSystemRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_System_RegisterSystemRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_System_RegisterSystemRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    try {
      const actorLabel: Routes_System_RegisterSystemRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const result: Routes_System_RegisterSystemRoutes_BackupResult = runDatabaseBackup(records, options['config'], options['clock'], {
        actorId: staff['person']['id'],
        actorLabel,
        actorType: 'person',
      });

      response.status(201).json({
        backups: listBackupFiles(options['config']['backupsDirectory']),
        notifications: getSystemNotifications(records, options['evidence'], options['config'], options['clock'], staff['person']['role']),
        result,
        runs: getSystemRuns(records),
      });
    } catch {
      sendError(response, 500, 'backup_failed', 'Could not run database backup.');
    }

    return;
  });

  app.post('/api/v1/system/cleanup', (request, response) => {
    const records: Routes_System_RegisterSystemRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_System_RegisterSystemRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_System_RegisterSystemRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    try {
      const actorLabel: Routes_System_RegisterSystemRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const result: Routes_System_RegisterSystemRoutes_CleanupResult = runEvidenceCleanup(records, options['evidence'], options['clock'], {
        actorId: staff['person']['id'],
        actorLabel,
        actorType: 'person',
      });

      response.json({
        notifications: getSystemNotifications(records, options['evidence'], options['config'], options['clock'], staff['person']['role']),
        result,
        runs: getSystemRuns(records),
      });
    } catch {
      sendError(response, 500, 'cleanup_failed', 'Could not run evidence cleanup.');
    }

    return;
  });

  app.post('/api/v1/system/integrity-check', (request, response) => {
    const records: Routes_System_RegisterSystemRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_System_RegisterSystemRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_System_RegisterSystemRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    try {
      const actorLabel: Routes_System_RegisterSystemRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const result: Routes_System_RegisterSystemRoutes_IntegrityResult = runDatabaseIntegrityCheck(records, options['evidence'], options['clock'], {
        actorId: staff['person']['id'],
        actorLabel,
        actorType: 'person',
      });

      response.json({
        notifications: getSystemNotifications(records, options['evidence'], options['config'], options['clock'], staff['person']['role']),
        result,
        runs: getSystemRuns(records),
      });
    } catch {
      sendError(response, 500, 'integrity_check_failed', 'Could not run database integrity check.');
    }

    return;
  });

  return;
}

/**
 * Routes - System - Format Mode Label.
 *
 * Maps the resolved visitor address mode into the plain-language label shown
 * on Settings -> System.
 *
 * @param {Routes_System_FormatModeLabel_Mode} mode - Mode.
 *
 * @returns {Routes_System_FormatModeLabel_Returns}
 *
 * @since 1.0.0
 */
function formatModeLabel(mode: Routes_System_FormatModeLabel_Mode): Routes_System_FormatModeLabel_Returns {
  if (mode === 'tunnel') {
    return 'Behind a tunnel';
  }

  if (mode === 'trusted_proxy') {
    return 'Behind a trusted proxy';
  }

  return 'Direct';
}
