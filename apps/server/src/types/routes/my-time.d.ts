import type { Express } from 'express';
import type { z } from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_Clock,
  Shared_HistoryRecords,
  Shared_PayPeriodSummaries,
  Shared_PayPeriodSummary,
  Shared_PeriodPersonSignoff,
  Shared_PersonSummary,
  Shared_RequestContext,
  Shared_ReviewItemRecord,
  Shared_ReviewItemRecords,
  Shared_ServerSettings,
  Shared_TimesheetTotals,
  Shared_TimesheetWeekGroups,
} from '../shared.d.ts';

/**
 * Routes - My Time - Query Schema.
 *
 * @since 1.0.0
 */
export type Routes_MyTime_QuerySchema = z.ZodType<{
  payPeriodId?: string | undefined;
}>;

/**
 * Routes - My Time - Confirm Schema.
 *
 * @since 1.0.0
 */
export type Routes_MyTime_ConfirmSchema = z.ZodType<{
  payPeriodId: number;
}>;

/**
 * Routes - My Time - Fix Request Schema.
 *
 * @since 1.0.0
 */
export type Routes_MyTime_FixRequestSchema = z.ZodType<{
  endDate?: string | undefined;
  endTime: string;
  missedMealBreak?: boolean | undefined;
  note: string;
  siteName?: string | null | undefined;
  startTime: string;
  timeEntryId?: number | undefined;
  type: 'client_site' | 'remote' | 'worked';
  workDate: string;
}>;

/**
 * Routes - My Time - Register My Time Routes.
 *
 * @since 1.0.0
 */
export type Routes_MyTime_RegisterMyTimeRoutes_App = Express;

export type Routes_MyTime_RegisterMyTimeRoutes_Options_Clock = Shared_Clock;

export type Routes_MyTime_RegisterMyTimeRoutes_Options_Config = Shared_ServerSettings;

export type Routes_MyTime_RegisterMyTimeRoutes_Options_Evidence = Database | undefined;

export type Routes_MyTime_RegisterMyTimeRoutes_Options_Records = Database | undefined;

export type Routes_MyTime_RegisterMyTimeRoutes_Options = {
  clock: Routes_MyTime_RegisterMyTimeRoutes_Options_Clock;
  config: Routes_MyTime_RegisterMyTimeRoutes_Options_Config;
  evidence: Routes_MyTime_RegisterMyTimeRoutes_Options_Evidence;
  records: Routes_MyTime_RegisterMyTimeRoutes_Options_Records;
};

export type Routes_MyTime_RegisterMyTimeRoutes_Returns = void;

export type Routes_MyTime_RegisterMyTimeRoutes_Records = Database | undefined;

export type Routes_MyTime_RegisterMyTimeRoutes_Context = Shared_RequestContext;

export type Routes_MyTime_RegisterMyTimeRoutes_Session = {
  person: Shared_PersonSummary;
  source: 'device' | 'staff';
} | undefined;

export type Routes_MyTime_RegisterMyTimeRoutes_QueryParsed = z.ZodSafeParseResult<z.infer<Routes_MyTime_QuerySchema>>;

export type Routes_MyTime_RegisterMyTimeRoutes_PayPeriodId = number | undefined;

export type Routes_MyTime_RegisterMyTimeRoutes_Payload = {
  canConfirm: boolean;
  confirmationClearedByEdit: boolean;
  editTrail: Shared_HistoryRecords;
  employeeConfirmationRequired: boolean;
  fixRequests: Shared_ReviewItemRecords;
  hasDstChangeNight: boolean;
  hasWeekStillOpen: boolean;
  hasWorkweekChanged: boolean;
  mealDeductionEnabled: boolean;
  payPeriods: Shared_PayPeriodSummaries;
  period: Shared_PayPeriodSummary;
  person: Shared_PersonSummary;
  signoff: Shared_PeriodPersonSignoff;
  totals: Shared_TimesheetTotals;
  weeks: Shared_TimesheetWeekGroups;
};

export type Routes_MyTime_RegisterMyTimeRoutes_BodyParsed = z.ZodSafeParseResult<z.infer<Routes_MyTime_FixRequestSchema>>;

export type Routes_MyTime_RegisterMyTimeRoutes_ConfirmParsed = z.ZodSafeParseResult<z.infer<Routes_MyTime_ConfirmSchema>>;

export type Routes_MyTime_RegisterMyTimeRoutes_Signoff = Shared_PeriodPersonSignoff;

export type Routes_MyTime_RegisterMyTimeRoutes_Status = number;

export type Routes_MyTime_RegisterMyTimeRoutes_Created = Shared_ReviewItemRecord;

export type Routes_MyTime_RegisterMyTimeRoutes_Message = string;
