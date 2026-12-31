import { z } from 'zod';

import { sendError } from '../lib/http.js';
import {
  buildRequestContext,
  formatZodIssues,
  mapDomainErrorStatus,
  requireStaffRole,
} from '../lib/request-context.js';
import {
  defaultAppSettings,
  formatFriendlyTimeZone,
  getAllSettings,
} from '../lib/settings.js';
import {
  extractRuleSnapshot,
  getEffectiveRulesAt,
  getNextWorkweekStartDate,
  listRuleVersions,
  scheduleRuleVersion,
} from '../lib/time-rules.js';

import type {
  Routes_Rules_RegisterRuleRoutes_ActorLabel,
  Routes_Rules_RegisterRuleRoutes_App,
  Routes_Rules_RegisterRuleRoutes_Context,
  Routes_Rules_RegisterRuleRoutes_Date,
  Routes_Rules_RegisterRuleRoutes_FriendlyTimeZone,
  Routes_Rules_RegisterRuleRoutes_Message,
  Routes_Rules_RegisterRuleRoutes_Now,
  Routes_Rules_RegisterRuleRoutes_Options,
  Routes_Rules_RegisterRuleRoutes_Parsed,
  Routes_Rules_RegisterRuleRoutes_Records,
  Routes_Rules_RegisterRuleRoutes_Returns,
  Routes_Rules_RegisterRuleRoutes_Rules,
  Routes_Rules_RegisterRuleRoutes_Settings,
  Routes_Rules_RegisterRuleRoutes_Staff,
  Routes_Rules_RegisterRuleRoutes_Status,
  Routes_Rules_RegisterRuleRoutes_TimeZone,
  Routes_Rules_RegisterRuleRoutes_Version,
  Routes_Rules_RegisterRuleRoutes_VersionMaybe,
  Routes_Rules_RegisterRuleRoutes_Versions,
  Routes_Rules_ResolveNextWorkweekStartDate_LatestEffectiveFrom,
  Routes_Rules_ResolveNextWorkweekStartDate_LatestRules,
  Routes_Rules_ResolveNextWorkweekStartDate_Now,
  Routes_Rules_ResolveNextWorkweekStartDate_ReferenceNow,
  Routes_Rules_ResolveNextWorkweekStartDate_Returns,
  Routes_Rules_ResolveNextWorkweekStartDate_TimeZone,
  Routes_Rules_ScheduleRuleSchema,
} from '../types/routes/rules.d.ts';

/**
 * Routes - Rules - Schedule Rule Schema.
 *
 * Validates a dated future time-rule or workweek-start change payload sent
 * from Settings -> Rules before invoking scheduleRuleVersion.
 *
 * @since 1.0.0
 */
const scheduleRuleSchema: Routes_Rules_ScheduleRuleSchema = z.object({
  effectiveDate: z.string().trim().max(10).optional(),
  patch: z.object({
    meal_deduction_enabled: z.boolean().optional(),
    meal_deduction_minutes: z.number().int('Enter a number.').min(30, 'Enter 30 or more.').max(60, 'Enter 60 or less.').optional(),
    meal_deduction_threshold_hours: z.number().int('Enter a number.').min(4, 'Enter 4 or more.').max(12, 'Enter 12 or less.').optional(),
    paid_short_break_minutes: z.number().int('Enter a number.').min(20, 'Enter 20 or more.').max(60, 'Enter 60 or less.').optional(),
    rounding_minutes: z.union([
      z.literal(0),
      z.literal(5),
      z.literal(6),
      z.literal(15),
    ]).optional(),
    short_meal_break_upper_minutes: z.number().int('Enter a number.').min(30, 'Enter 30 or more.').max(60, 'Enter 60 or less.').optional(),
    weekly_overtime_hours: z.number().int('Enter a number.').min(1, 'Enter 1 or more.').max(40, 'Enter 40 or less.').optional(),
    workweek_start_day: z.number().int('Enter a number.').min(0).max(6).optional(),
    workweek_start_hour: z.number().int('Enter a number.').min(0).max(23).optional(),
  }).strict(),
  reason: z.string().trim().max(500).nullable().optional(),
}).strict();

/**
 * Routes - Rules - Register Rule Routes.
 *
 * Mounts Settings -> Rules inspection (Manager and Admin) and future-only
 * dated rule_versions scheduling (Admin only).
 *
 * @param {Routes_Rules_RegisterRuleRoutes_App}     app     - App.
 * @param {Routes_Rules_RegisterRuleRoutes_Options} options - Options.
 *
 * @returns {Routes_Rules_RegisterRuleRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerRuleRoutes(app: Routes_Rules_RegisterRuleRoutes_App, options: Routes_Rules_RegisterRuleRoutes_Options): Routes_Rules_RegisterRuleRoutes_Returns {
  app.get('/api/v1/rules', (request, response) => {
    const records: Routes_Rules_RegisterRuleRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Rules_RegisterRuleRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Rules_RegisterRuleRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const settings: Routes_Rules_RegisterRuleRoutes_Settings = getAllSettings(records);
    const timeZone: Routes_Rules_RegisterRuleRoutes_TimeZone = settings['time_zone'] ?? 'UTC';
    const now: Routes_Rules_RegisterRuleRoutes_Now = options['clock'].now();
    const versions: Routes_Rules_RegisterRuleRoutes_Versions = listRuleVersions(records, timeZone);
    const activeRules: Routes_Rules_RegisterRuleRoutes_Rules = getEffectiveRulesAt(records, now.toISOString(), settings);
    const lastVersion: Routes_Rules_RegisterRuleRoutes_VersionMaybe = versions[versions.length - 1];
    const latestRules: Routes_Rules_RegisterRuleRoutes_Rules = (lastVersion !== undefined) ? lastVersion['rules'] : extractRuleSnapshot(settings);
    const nextWorkweekStartDate: Routes_Rules_RegisterRuleRoutes_Date = resolveNextWorkweekStartDate(
      now,
      latestRules,
      (lastVersion !== undefined) ? lastVersion['effectiveFrom'] : undefined,
      timeZone,
    );
    const friendlyTimeZone: Routes_Rules_RegisterRuleRoutes_FriendlyTimeZone = (settings['time_zone'] === null) ? null : formatFriendlyTimeZone(settings['time_zone'], now);

    response.json({
      activeRules,
      defaults: defaultAppSettings,
      friendlyTimeZone,
      latestRules,
      nextWorkweekStartDate,
      settings,
      versions,
    });

    return;
  });

  app.post('/api/v1/rules/versions', (request, response) => {
    const records: Routes_Rules_RegisterRuleRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Rules_RegisterRuleRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Rules_RegisterRuleRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Rules_RegisterRuleRoutes_Parsed = scheduleRuleSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_Rules_RegisterRuleRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const version: Routes_Rules_RegisterRuleRoutes_Version = scheduleRuleVersion(records, parsed['data'], {
        actorId: staff['person']['id'],
        actorLabel,
        clock: options['clock'],
      });
      const settings: Routes_Rules_RegisterRuleRoutes_Settings = getAllSettings(records);
      const timeZone: Routes_Rules_RegisterRuleRoutes_TimeZone = settings['time_zone'] ?? 'UTC';
      const now: Routes_Rules_RegisterRuleRoutes_Now = options['clock'].now();
      const versions: Routes_Rules_RegisterRuleRoutes_Versions = listRuleVersions(records, timeZone);
      const activeRules: Routes_Rules_RegisterRuleRoutes_Rules = getEffectiveRulesAt(records, now.toISOString(), settings);
      const nextWorkweekStartDate: Routes_Rules_RegisterRuleRoutes_Date = resolveNextWorkweekStartDate(
        now,
        version['rules'],
        version['effectiveFrom'],
        timeZone,
      );

      response.status(201).json({
        activeRules,
        latestRules: version['rules'],
        nextWorkweekStartDate,
        settings,
        version,
        versions,
      });
    } catch (error) {
      const message: Routes_Rules_RegisterRuleRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not schedule time rule changes.';
      const status: Routes_Rules_RegisterRuleRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'rule_version_failed', message);
    }

    return;
  });

  return;
}

/**
 * Routes - Rules - Resolve Next Workweek Start Date.
 *
 * Computes the next schedulable workweek start date anchored after the latest
 * scheduled future rule version so Settings -> Rules never proposes an out-of-
 * order effective date.
 *
 * @param {Routes_Rules_ResolveNextWorkweekStartDate_Now}                 now                 - Now.
 * @param {Routes_Rules_ResolveNextWorkweekStartDate_LatestRules}         latestRules         - Latest rules.
 * @param {Routes_Rules_ResolveNextWorkweekStartDate_LatestEffectiveFrom} latestEffectiveFrom - Latest effective from.
 * @param {Routes_Rules_ResolveNextWorkweekStartDate_TimeZone}            timeZone            - Time zone.
 *
 * @returns {Routes_Rules_ResolveNextWorkweekStartDate_Returns}
 *
 * @since 1.0.0
 */
function resolveNextWorkweekStartDate(now: Routes_Rules_ResolveNextWorkweekStartDate_Now, latestRules: Routes_Rules_ResolveNextWorkweekStartDate_LatestRules, latestEffectiveFrom: Routes_Rules_ResolveNextWorkweekStartDate_LatestEffectiveFrom, timeZone: Routes_Rules_ResolveNextWorkweekStartDate_TimeZone): Routes_Rules_ResolveNextWorkweekStartDate_Returns {
  const referenceNow: Routes_Rules_ResolveNextWorkweekStartDate_ReferenceNow = (
    latestEffectiveFrom !== undefined
    && Date.parse(latestEffectiveFrom) > now.getTime()
  ) ? new Date(Date.parse(latestEffectiveFrom)) : now;

  return getNextWorkweekStartDate(
    referenceNow,
    latestRules['workweek_start_day'],
    latestRules['workweek_start_hour'],
    timeZone,
  );
}
