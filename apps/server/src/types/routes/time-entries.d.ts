import type { Express } from 'express';
import type { z } from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_EditReasonCode,
  Shared_HistoryRecords,
  Shared_PayPeriodSummaries,
  Shared_PayPeriodSummary,
  Shared_PersonRole,
  Shared_PersonSummary,
  Shared_PunchLocationEvidence,
  Shared_RequestContext,
  Shared_ServerSettings,
  Shared_TimeEntryRecord,
  Shared_TimesheetTotals,
  Shared_TimesheetWeekGroups,
} from '../shared.d.ts';

/**
 * Routes - Time Entries - Reason Enum.
 *
 * @since 1.0.0
 */
export type Routes_TimeEntries_ReasonEnum = z.ZodType<Shared_EditReasonCode>;

/**
 * Routes - Time Entries - Timesheet Query Schema.
 *
 * @since 1.0.0
 */
export type Routes_TimeEntries_TimesheetQuerySchema = z.ZodType<{
  payPeriodId?: string | undefined;
}>;

/**
 * Routes - Time Entries - Add Entry Schema.
 *
 * @since 1.0.0
 */
export type Routes_TimeEntries_AddEntrySchema = z.ZodType<{
  endAt?: string | undefined;
  endDate?: string | undefined;
  endTime?: string | undefined;
  minutes?: number | undefined;
  missedMealBreak?: boolean | undefined;
  note?: string | null | undefined;
  personId: number;
  reasonCode: Shared_EditReasonCode;
  reasonNote?: string | null | undefined;
  siteName?: string | null | undefined;
  startAt?: string | undefined;
  startTime?: string | undefined;
  type: 'client_site' | 'holiday' | 'pto' | 'remote' | 'sick' | 'worked';
  workDate: string;
}>;

/**
 * Routes - Time Entries - Edit Entry Schema.
 *
 * @since 1.0.0
 */
export type Routes_TimeEntries_EditEntrySchema = z.ZodType<{
  endAt?: string | null | undefined;
  endDate?: string | undefined;
  endTime?: string | null | undefined;
  minutes?: number | null | undefined;
  missedMealBreak?: boolean | undefined;
  note?: string | null | undefined;
  reasonCode: Shared_EditReasonCode;
  reasonNote?: string | null | undefined;
  siteName?: string | null | undefined;
  startAt?: string | undefined;
  startTime?: string | undefined;
  type?: 'client_site' | 'holiday' | 'pto' | 'remote' | 'sick' | 'worked' | undefined;
  workDate?: string | undefined;
}>;

/**
 * Routes - Time Entries - Void Entry Schema.
 *
 * @since 1.0.0
 */
export type Routes_TimeEntries_VoidEntrySchema = z.ZodType<{
  reasonCode: Shared_EditReasonCode;
  reasonNote?: string | null | undefined;
}>;

/**
 * Routes - Time Entries - Clock Out Schema.
 *
 * @since 1.0.0
 */
export type Routes_TimeEntries_ClockOutSchema = z.ZodType<{
  endAt?: string | undefined;
  endDate?: string | undefined;
  endTime?: string | undefined;
  reasonCode: Shared_EditReasonCode;
  reasonNote?: string | null | undefined;
}>;

/**
 * Routes - Time Entries - Map Error Status.
 *
 * @since 1.0.0
 */
export type Routes_TimeEntries_MapErrorStatus_Message = string;

export type Routes_TimeEntries_MapErrorStatus_Returns = number;

/**
 * Routes - Time Entries - Register Time Entry Routes.
 *
 * @since 1.0.0
 */
export type Routes_TimeEntries_RegisterTimeEntryRoutes_App = Express;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_Options_Clock = Shared_Clock;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_Options_Config = Shared_ServerSettings;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_Options_Evidence = Database | undefined;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_Options_Records = Database | undefined;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_Options = {
  clock: Routes_TimeEntries_RegisterTimeEntryRoutes_Options_Clock;
  config: Routes_TimeEntries_RegisterTimeEntryRoutes_Options_Config;
  evidence: Routes_TimeEntries_RegisterTimeEntryRoutes_Options_Evidence;
  records: Routes_TimeEntries_RegisterTimeEntryRoutes_Options_Records;
};

export type Routes_TimeEntries_RegisterTimeEntryRoutes_Returns = void;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_Records = Database | undefined;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_Context = Shared_RequestContext;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_PersonId = number | undefined;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_EntryId = number | undefined;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_PunchId = number | undefined;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_PayPeriodId = number | undefined;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_QueryParsed = z.ZodSafeParseResult<z.infer<Routes_TimeEntries_TimesheetQuerySchema>>;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_AddParsed = z.ZodSafeParseResult<z.infer<Routes_TimeEntries_AddEntrySchema>>;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_EditParsed = z.ZodSafeParseResult<z.infer<Routes_TimeEntries_EditEntrySchema>>;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_VoidParsed = z.ZodSafeParseResult<z.infer<Routes_TimeEntries_VoidEntrySchema>>;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_ClockOutParsed = z.ZodSafeParseResult<z.infer<Routes_TimeEntries_ClockOutSchema>>;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_ActorLabel = string;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_Entry = Shared_TimeEntryRecord;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_Message = string;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_Status = number;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_Timesheet = {
  canEdit: boolean;
  changes: Shared_HistoryRecords;
  payPeriods: Shared_PayPeriodSummaries;
  period: Shared_PayPeriodSummary;
  person: Shared_PersonSummary;
  totals: Shared_TimesheetTotals;
  weeks: Shared_TimesheetWeekGroups;
};

export type Routes_TimeEntries_RegisterTimeEntryRoutes_ViewerId = number | undefined;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_ViewerRole = Shared_PersonRole | undefined;

export type Routes_TimeEntries_RegisterTimeEntryRoutes_LocationResult = Shared_PunchLocationEvidence | 'forbidden' | 'not_found';
