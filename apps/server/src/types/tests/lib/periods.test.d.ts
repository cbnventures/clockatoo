import type { Runner as Database } from '../../../lib/database.js';
import type {
  Lib_Periods_ApproveAllReadyInPeriod_Returns,
  Lib_Periods_GetPeriodTimesheets_Returns,
  Lib_Periods_LockPayPeriod_Returns,
  Lib_Periods_TimesheetRow,
} from '../../lib/periods.d.ts';
import type {
  Shared_FakeClock,
  Shared_HistoryVerification,
  Shared_PayPeriodSummary,
  Shared_PeriodPersonSignoff,
  Shared_PeriodRevisionRecords,
  Shared_PersonSummary,
  Shared_ReviewItemRecord,
  Shared_TimeEntryRecord,
  Shared_UserSummary,
} from '../../shared.d.ts';

/**
 * Tests - Lib - Periods - Periods Workflow.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Periods_PeriodsWorkflow_Directory = string;

export type Tests_Lib_Periods_PeriodsWorkflow_Clock = Shared_FakeClock;

export type Tests_Lib_Periods_PeriodsWorkflow_Records = Database | undefined;

export type Tests_Lib_Periods_PeriodsWorkflow_Db = Database;

export type Tests_Lib_Periods_PeriodsWorkflow_Person = Shared_PersonSummary;

export type Tests_Lib_Periods_PeriodsWorkflow_User = Shared_UserSummary;

export type Tests_Lib_Periods_PeriodsWorkflow_Entry = Shared_TimeEntryRecord;

export type Tests_Lib_Periods_PeriodsWorkflow_Number = number;

export type Tests_Lib_Periods_PeriodsWorkflow_Board = Lib_Periods_GetPeriodTimesheets_Returns;

export type Tests_Lib_Periods_PeriodsWorkflow_Row = Lib_Periods_TimesheetRow | undefined;

export type Tests_Lib_Periods_PeriodsWorkflow_Signoff = Shared_PeriodPersonSignoff;

export type Tests_Lib_Periods_PeriodsWorkflow_Bulk = Lib_Periods_ApproveAllReadyInPeriod_Returns;

export type Tests_Lib_Periods_PeriodsWorkflow_LockResult = Lib_Periods_LockPayPeriod_Returns;

export type Tests_Lib_Periods_PeriodsWorkflow_Period = Shared_PayPeriodSummary;

export type Tests_Lib_Periods_PeriodsWorkflow_Revisions = Shared_PeriodRevisionRecords;

export type Tests_Lib_Periods_PeriodsWorkflow_HistoryRow = Shared_ReviewItemRecord;

export type Tests_Lib_Periods_PeriodsWorkflow_Verification = Shared_HistoryVerification;

export type Tests_Lib_Periods_PeriodsWorkflow_Bool = boolean;
