import type { Express } from 'express';
import type { z } from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Lib_Periods_ApproveAllReadyInPeriod_Returns,
  Lib_Periods_GetPeriodTimesheets_Returns,
  Lib_Periods_LockPayPeriod_Returns,
} from '../lib/periods.d.ts';
import type {
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_PayPeriodSummaries,
  Shared_PayPeriodSummary,
  Shared_PeriodPersonSignoff,
  Shared_RequestContext,
  Shared_ServerSettings,
} from '../shared.d.ts';

/**
 * Routes - Periods - Timesheets Query Schema.
 *
 * @since 1.0.0
 */
export type Routes_Periods_TimesheetsQuerySchema = z.ZodType<{
  needsApproval?: 'false' | 'true' | undefined;
}>;

/**
 * Routes - Periods - Reopen Schema.
 *
 * @since 1.0.0
 */
export type Routes_Periods_ReopenSchema = z.ZodType<{
  reason: string;
}>;

/**
 * Routes - Periods - Register Period Routes.
 *
 * @since 1.0.0
 */
export type Routes_Periods_RegisterPeriodRoutes_App = Express;

export type Routes_Periods_RegisterPeriodRoutes_Options_Clock = Shared_Clock;

export type Routes_Periods_RegisterPeriodRoutes_Options_Config = Shared_ServerSettings;

export type Routes_Periods_RegisterPeriodRoutes_Options_Records = Database | undefined;

export type Routes_Periods_RegisterPeriodRoutes_Options = {
  clock: Routes_Periods_RegisterPeriodRoutes_Options_Clock;
  config: Routes_Periods_RegisterPeriodRoutes_Options_Config;
  records: Routes_Periods_RegisterPeriodRoutes_Options_Records;
};

export type Routes_Periods_RegisterPeriodRoutes_Returns = void;

export type Routes_Periods_RegisterPeriodRoutes_Records = Database | undefined;

export type Routes_Periods_RegisterPeriodRoutes_Context = Shared_RequestContext;

export type Routes_Periods_RegisterPeriodRoutes_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_Periods_RegisterPeriodRoutes_Periods = Shared_PayPeriodSummaries;

export type Routes_Periods_RegisterPeriodRoutes_Id = number | undefined;

export type Routes_Periods_RegisterPeriodRoutes_QueryParsed = z.ZodSafeParseResult<z.infer<Routes_Periods_TimesheetsQuerySchema>>;

export type Routes_Periods_RegisterPeriodRoutes_Board = Lib_Periods_GetPeriodTimesheets_Returns;

export type Routes_Periods_RegisterPeriodRoutes_ActorLabel = string;

export type Routes_Periods_RegisterPeriodRoutes_Signoff = Shared_PeriodPersonSignoff;

export type Routes_Periods_RegisterPeriodRoutes_BulkResult = Lib_Periods_ApproveAllReadyInPeriod_Returns;

export type Routes_Periods_RegisterPeriodRoutes_LockResult = Lib_Periods_LockPayPeriod_Returns;

export type Routes_Periods_RegisterPeriodRoutes_ReopenParsed = z.ZodSafeParseResult<z.infer<Routes_Periods_ReopenSchema>>;

export type Routes_Periods_RegisterPeriodRoutes_Period = Shared_PayPeriodSummary;

export type Routes_Periods_RegisterPeriodRoutes_Message = string;

export type Routes_Periods_RegisterPeriodRoutes_Status = number;
