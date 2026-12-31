import type { Express } from 'express';
import type { z } from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AppSettings,
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_RequestContext,
  Shared_RuleSnapshot,
  Shared_RuleVersionRecord,
  Shared_RuleVersionRecords,
  Shared_ServerSettings,
} from '../shared.d.ts';

/**
 * Routes - Rules - Schedule Rule Schema.
 *
 * @since 1.0.0
 */
export type Routes_Rules_ScheduleRulePatch = {
  [K in keyof Shared_RuleSnapshot]?: Shared_RuleSnapshot[K] | undefined;
};

export type Routes_Rules_ScheduleRuleSchema = z.ZodType<{
  effectiveDate?: string | undefined;
  patch: Routes_Rules_ScheduleRulePatch;
  reason?: string | null | undefined;
}>;

/**
 * Routes - Rules - Register Rule Routes.
 *
 * @since 1.0.0
 */
export type Routes_Rules_RegisterRuleRoutes_App = Express;

export type Routes_Rules_RegisterRuleRoutes_Options_Clock = Shared_Clock;

export type Routes_Rules_RegisterRuleRoutes_Options_Config = Shared_ServerSettings;

export type Routes_Rules_RegisterRuleRoutes_Options_Records = Database | undefined;

export type Routes_Rules_RegisterRuleRoutes_Options = {
  clock: Routes_Rules_RegisterRuleRoutes_Options_Clock;
  config: Routes_Rules_RegisterRuleRoutes_Options_Config;
  records: Routes_Rules_RegisterRuleRoutes_Options_Records;
};

export type Routes_Rules_RegisterRuleRoutes_Returns = void;

export type Routes_Rules_RegisterRuleRoutes_Records = Database | undefined;

export type Routes_Rules_RegisterRuleRoutes_Context = Shared_RequestContext;

export type Routes_Rules_RegisterRuleRoutes_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_Rules_RegisterRuleRoutes_Settings = Shared_AppSettings;

export type Routes_Rules_RegisterRuleRoutes_TimeZone = string;

export type Routes_Rules_RegisterRuleRoutes_Now = Date;

export type Routes_Rules_RegisterRuleRoutes_Rules = Shared_RuleSnapshot;

export type Routes_Rules_RegisterRuleRoutes_Versions = Shared_RuleVersionRecords;

export type Routes_Rules_RegisterRuleRoutes_VersionMaybe = Shared_RuleVersionRecord | undefined;

export type Routes_Rules_RegisterRuleRoutes_Date = string;

export type Routes_Rules_RegisterRuleRoutes_FriendlyTimeZone = string | null;

export type Routes_Rules_RegisterRuleRoutes_Parsed = z.ZodSafeParseResult<z.infer<Routes_Rules_ScheduleRuleSchema>>;

export type Routes_Rules_RegisterRuleRoutes_ActorLabel = string;

export type Routes_Rules_RegisterRuleRoutes_Version = Shared_RuleVersionRecord;

export type Routes_Rules_RegisterRuleRoutes_Message = string;

export type Routes_Rules_RegisterRuleRoutes_Status = number;

/**
 * Routes - Rules - Resolve Next Workweek Start Date.
 *
 * @since 1.0.0
 */
export type Routes_Rules_ResolveNextWorkweekStartDate_Now = Date;

export type Routes_Rules_ResolveNextWorkweekStartDate_LatestRules = Shared_RuleSnapshot;

export type Routes_Rules_ResolveNextWorkweekStartDate_LatestEffectiveFrom = string | undefined;

export type Routes_Rules_ResolveNextWorkweekStartDate_TimeZone = string;

export type Routes_Rules_ResolveNextWorkweekStartDate_Returns = string;

export type Routes_Rules_ResolveNextWorkweekStartDate_ReferenceNow = Date;
