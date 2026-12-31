import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_ActorContext,
  Shared_AppSettings,
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_PayPeriodSummaries,
  Shared_PayPeriodSummary,
  Shared_PeriodPersonSignoff,
  Shared_PeriodRevisionRecord,
  Shared_PeriodRevisionRecords,
  Shared_PersonRole,
  Shared_PersonSummary,
  Shared_RuleSnapshot,
  Shared_TimesheetTotals,
} from '../shared.d.ts';
import type { Lib_TimeRules_ComputePersonPeriodPayroll_Returns } from './time-rules.d.ts';

/**
 * Lib - Periods - Manager Context.
 *
 * @since 1.0.0
 */
export type Lib_Periods_ManagerContext = Shared_ActorContext & {
  actorRole: Shared_PersonRole;
};

/**
 * Lib - Periods - Timesheet Summary Row.
 *
 * @since 1.0.0
 */
export type Lib_Periods_TimesheetRow_ApproveBlockReason = string | null;

export type Lib_Periods_TimesheetRow_CanApprove = boolean;

export type Lib_Periods_TimesheetRow_DisplayName = string;

export type Lib_Periods_TimesheetRow_HasDstChangeNight = boolean;

export type Lib_Periods_TimesheetRow_HasOpenShift = boolean;

export type Lib_Periods_TimesheetRow_HasTimeInPeriod = boolean;

export type Lib_Periods_TimesheetRow_HasWeekStillOpen = boolean;

export type Lib_Periods_TimesheetRow_HasWorkweekChanged = boolean;

export type Lib_Periods_TimesheetRow_IsReadyToApprove = boolean;

export type Lib_Periods_TimesheetRow_OpenFixRequestsCount = number;

export type Lib_Periods_TimesheetRow_OpenFlagsCount = number;

export type Lib_Periods_TimesheetRow_OvertimeEligible = boolean;

export type Lib_Periods_TimesheetRow_PayrollId = string | null;

export type Lib_Periods_TimesheetRow_PersonId = number;

export type Lib_Periods_TimesheetRow_Role = Shared_PersonRole;

export type Lib_Periods_TimesheetRow_Signoff = Shared_PeriodPersonSignoff;

export type Lib_Periods_TimesheetRow_Status = 'active' | 'archived';

export type Lib_Periods_TimesheetRow_Totals = Shared_TimesheetTotals;

export type Lib_Periods_TimesheetRow = {
  approveBlockReason: Lib_Periods_TimesheetRow_ApproveBlockReason;
  canApprove: Lib_Periods_TimesheetRow_CanApprove;
  displayName: Lib_Periods_TimesheetRow_DisplayName;
  hasDstChangeNight: Lib_Periods_TimesheetRow_HasDstChangeNight;
  hasOpenShift: Lib_Periods_TimesheetRow_HasOpenShift;
  hasTimeInPeriod: Lib_Periods_TimesheetRow_HasTimeInPeriod;
  hasWeekStillOpen: Lib_Periods_TimesheetRow_HasWeekStillOpen;
  hasWorkweekChanged: Lib_Periods_TimesheetRow_HasWorkweekChanged;
  isReadyToApprove: Lib_Periods_TimesheetRow_IsReadyToApprove;
  openFixRequestsCount: Lib_Periods_TimesheetRow_OpenFixRequestsCount;
  openFlagsCount: Lib_Periods_TimesheetRow_OpenFlagsCount;
  overtimeEligible: Lib_Periods_TimesheetRow_OvertimeEligible;
  payrollId: Lib_Periods_TimesheetRow_PayrollId;
  personId: Lib_Periods_TimesheetRow_PersonId;
  role: Lib_Periods_TimesheetRow_Role;
  signoff: Lib_Periods_TimesheetRow_Signoff;
  status: Lib_Periods_TimesheetRow_Status;
  totals: Lib_Periods_TimesheetRow_Totals;
};

export type Lib_Periods_TimesheetRows = Lib_Periods_TimesheetRow[];

/**
 * Lib - Periods - Approve All Ready In Period.
 *
 * @since 1.0.0
 */
export type Lib_Periods_ApproveAllReadyInPeriod_Records = Database;

export type Lib_Periods_ApproveAllReadyInPeriod_PayPeriodId = number;

export type Lib_Periods_ApproveAllReadyInPeriod_Context = Lib_Periods_ManagerContext;

export type Lib_Periods_ApproveAllReadyInPeriod_Returns_ApprovedPersonIds = number[];

export type Lib_Periods_ApproveAllReadyInPeriod_Returns_Count = number;

export type Lib_Periods_ApproveAllReadyInPeriod_Returns = {
  approvedPersonIds: Lib_Periods_ApproveAllReadyInPeriod_Returns_ApprovedPersonIds;
  count: Lib_Periods_ApproveAllReadyInPeriod_Returns_Count;
};

export type Lib_Periods_ApproveAllReadyInPeriod_Clock = Shared_Clock;

export type Lib_Periods_ApproveAllReadyInPeriod_Board = Lib_Periods_GetPeriodTimesheets_Returns;

export type Lib_Periods_ApproveAllReadyInPeriod_Ids = number[];

export type Lib_Periods_ApproveAllReadyInPeriod_OccurredAt = string;

export type Lib_Periods_ApproveAllReadyInPeriod_CorrelationId = string;

/**
 * Lib - Periods - Approve Person Period.
 *
 * @since 1.0.0
 */
export type Lib_Periods_ApprovePersonPeriod_Records = Database;

export type Lib_Periods_ApprovePersonPeriod_PayPeriodId = number;

export type Lib_Periods_ApprovePersonPeriod_PersonId = number;

export type Lib_Periods_ApprovePersonPeriod_Context = Lib_Periods_ManagerContext;

export type Lib_Periods_ApprovePersonPeriod_Returns = Shared_PeriodPersonSignoff;

export type Lib_Periods_ApprovePersonPeriod_Clock = Shared_Clock;

export type Lib_Periods_ApprovePersonPeriod_Period = Shared_PayPeriodSummary | undefined;

export type Lib_Periods_ApprovePersonPeriod_Person = Shared_PersonSummary | undefined;

export type Lib_Periods_ApprovePersonPeriod_Settings = Shared_AppSettings;

export type Lib_Periods_ApprovePersonPeriod_Status = Lib_Periods_GetPersonPeriodStatus_Returns;

export type Lib_Periods_ApprovePersonPeriod_OccurredAt = string;

export type Lib_Periods_ApprovePersonPeriod_Bool = boolean;

/**
 * Lib - Periods - Confirm My Hours.
 *
 * @since 1.0.0
 */
export type Lib_Periods_ConfirmMyHours_Records = Database;

export type Lib_Periods_ConfirmMyHours_Person = Shared_PersonSummary;

export type Lib_Periods_ConfirmMyHours_PayPeriodId = number;

export type Lib_Periods_ConfirmMyHours_Clock = Shared_Clock;

export type Lib_Periods_ConfirmMyHours_Returns = Shared_PeriodPersonSignoff;

export type Lib_Periods_ConfirmMyHours_Settings = Shared_AppSettings;

export type Lib_Periods_ConfirmMyHours_TimeZone = string;

export type Lib_Periods_ConfirmMyHours_Now = Date;

export type Lib_Periods_ConfirmMyHours_Rules = Shared_RuleSnapshot;

export type Lib_Periods_ConfirmMyHours_Date = string;

export type Lib_Periods_ConfirmMyHours_Period = Shared_PayPeriodSummary | undefined;

export type Lib_Periods_ConfirmMyHours_Signoff = Shared_PeriodPersonSignoff;

export type Lib_Periods_ConfirmMyHours_OccurredAt = string;

/**
 * Lib - Periods - Get Period By ID.
 *
 * @since 1.0.0
 */
export type Lib_Periods_GetPeriodById_Records = Database;

export type Lib_Periods_GetPeriodById_PayPeriodId = number;

export type Lib_Periods_GetPeriodById_Clock = Shared_Clock;

export type Lib_Periods_GetPeriodById_Returns = Shared_PayPeriodSummary | undefined;

export type Lib_Periods_GetPeriodById_Settings = Shared_AppSettings;

export type Lib_Periods_GetPeriodById_TimeZone = string;

export type Lib_Periods_GetPeriodById_Now = Date;

export type Lib_Periods_GetPeriodById_Rules = Shared_RuleSnapshot;

export type Lib_Periods_GetPeriodById_Date = string;

export type Lib_Periods_GetPeriodById_Row = Shared_DatabaseRow | undefined;

/**
 * Lib - Periods - Get Period Timesheets.
 *
 * @since 1.0.0
 */
export type Lib_Periods_GetPeriodTimesheets_Records = Database;

export type Lib_Periods_GetPeriodTimesheets_Input_NeedsApproval = boolean | undefined;

export type Lib_Periods_GetPeriodTimesheets_Input_PayPeriodId = number | undefined;

export type Lib_Periods_GetPeriodTimesheets_Input_ViewerId = number;

export type Lib_Periods_GetPeriodTimesheets_Input_ViewerRole = Shared_PersonRole;

export type Lib_Periods_GetPeriodTimesheets_Input = {
  needsApproval?: Lib_Periods_GetPeriodTimesheets_Input_NeedsApproval;
  payPeriodId?: Lib_Periods_GetPeriodTimesheets_Input_PayPeriodId;
  viewerId: Lib_Periods_GetPeriodTimesheets_Input_ViewerId;
  viewerRole: Lib_Periods_GetPeriodTimesheets_Input_ViewerRole;
};

export type Lib_Periods_GetPeriodTimesheets_Clock = Shared_Clock;

export type Lib_Periods_GetPeriodTimesheets_Returns_AllRowsCount = number;

export type Lib_Periods_GetPeriodTimesheets_Returns_ApprovedCount = number;

export type Lib_Periods_GetPeriodTimesheets_Returns_CanLock = boolean;

export type Lib_Periods_GetPeriodTimesheets_Returns_CanReopen = boolean;

export type Lib_Periods_GetPeriodTimesheets_Returns_EmployeeConfirmationRequired = boolean;

export type Lib_Periods_GetPeriodTimesheets_Returns_HasDstChangeNight = boolean;

export type Lib_Periods_GetPeriodTimesheets_Returns_HasWeekStillOpen = boolean;

export type Lib_Periods_GetPeriodTimesheets_Returns_HasWorkweekChanged = boolean;

export type Lib_Periods_GetPeriodTimesheets_Returns_LockBlockReason = string | null;

export type Lib_Periods_GetPeriodTimesheets_Returns_PayPeriods = Shared_PayPeriodSummaries;

export type Lib_Periods_GetPeriodTimesheets_Returns_Period = Shared_PayPeriodSummary;

export type Lib_Periods_GetPeriodTimesheets_Returns_ReadyCount = number;

export type Lib_Periods_GetPeriodTimesheets_Returns_Revisions = Shared_PeriodRevisionRecords;

export type Lib_Periods_GetPeriodTimesheets_Returns_Rows = Lib_Periods_TimesheetRows;

export type Lib_Periods_GetPeriodTimesheets_Returns = {
  allRowsCount: Lib_Periods_GetPeriodTimesheets_Returns_AllRowsCount;
  approvedCount: Lib_Periods_GetPeriodTimesheets_Returns_ApprovedCount;
  canLock: Lib_Periods_GetPeriodTimesheets_Returns_CanLock;
  canReopen: Lib_Periods_GetPeriodTimesheets_Returns_CanReopen;
  employeeConfirmationRequired: Lib_Periods_GetPeriodTimesheets_Returns_EmployeeConfirmationRequired;
  hasDstChangeNight: Lib_Periods_GetPeriodTimesheets_Returns_HasDstChangeNight;
  hasWeekStillOpen: Lib_Periods_GetPeriodTimesheets_Returns_HasWeekStillOpen;
  hasWorkweekChanged: Lib_Periods_GetPeriodTimesheets_Returns_HasWorkweekChanged;
  lockBlockReason: Lib_Periods_GetPeriodTimesheets_Returns_LockBlockReason;
  payPeriods: Lib_Periods_GetPeriodTimesheets_Returns_PayPeriods;
  period: Lib_Periods_GetPeriodTimesheets_Returns_Period;
  readyCount: Lib_Periods_GetPeriodTimesheets_Returns_ReadyCount;
  revisions: Lib_Periods_GetPeriodTimesheets_Returns_Revisions;
  rows: Lib_Periods_GetPeriodTimesheets_Returns_Rows;
};

export type Lib_Periods_GetPeriodTimesheets_Settings = Shared_AppSettings;

export type Lib_Periods_GetPeriodTimesheets_PayPeriods = Shared_PayPeriodSummaries;

export type Lib_Periods_GetPeriodTimesheets_SelectedPeriod = Shared_PayPeriodSummary | undefined;

export type Lib_Periods_GetPeriodTimesheets_PeopleRows = Shared_DatabaseRows;

export type Lib_Periods_GetPeriodTimesheets_Rows = Lib_Periods_TimesheetRows;

export type Lib_Periods_GetPeriodTimesheets_Now = Date;

export type Lib_Periods_GetPeriodTimesheets_Number = number;

export type Lib_Periods_GetPeriodTimesheets_Bool = boolean;

export type Lib_Periods_GetPeriodTimesheets_StringNullable = string | null;

export type Lib_Periods_GetPeriodTimesheets_Role = Shared_PersonRole;

export type Lib_Periods_GetPeriodTimesheets_Status = 'active' | 'archived';

export type Lib_Periods_GetPeriodTimesheets_Revisions = Shared_PeriodRevisionRecords;

export type Lib_Periods_GetPeriodTimesheets_Payroll = Lib_TimeRules_ComputePersonPeriodPayroll_Returns;

export type Lib_Periods_GetPeriodTimesheets_PersonStatus = Lib_Periods_GetPersonPeriodStatus_Returns;

/**
 * Lib - Periods - Get Person Period Signoff.
 *
 * @since 1.0.0
 */
export type Lib_Periods_GetPersonPeriodSignoff_Records = Database;

export type Lib_Periods_GetPersonPeriodSignoff_PayPeriodId = number;

export type Lib_Periods_GetPersonPeriodSignoff_PersonId = number;

export type Lib_Periods_GetPersonPeriodSignoff_Returns = Shared_PeriodPersonSignoff;

export type Lib_Periods_GetPersonPeriodSignoff_Row = Shared_DatabaseRow | undefined;

export type Lib_Periods_GetPersonPeriodSignoff_ApprovedBy = number | null;

/**
 * Lib - Periods - Get Person Period Status.
 *
 * @since 1.0.0
 */
export type Lib_Periods_GetPersonPeriodStatus_Records = Database;

export type Lib_Periods_GetPersonPeriodStatus_Period = Shared_PayPeriodSummary;

export type Lib_Periods_GetPersonPeriodStatus_PersonId = number;

export type Lib_Periods_GetPersonPeriodStatus_Viewer_Id = number;

export type Lib_Periods_GetPersonPeriodStatus_Viewer_Role = Shared_PersonRole;

export type Lib_Periods_GetPersonPeriodStatus_Viewer = {
  id: Lib_Periods_GetPersonPeriodStatus_Viewer_Id;
  role: Lib_Periods_GetPersonPeriodStatus_Viewer_Role;
};

export type Lib_Periods_GetPersonPeriodStatus_Settings = Shared_AppSettings;

export type Lib_Periods_GetPersonPeriodStatus_Returns_ApproveBlockReason = string | null;

export type Lib_Periods_GetPersonPeriodStatus_Returns_CanApprove = boolean;

export type Lib_Periods_GetPersonPeriodStatus_Returns_HasOpenShift = boolean;

export type Lib_Periods_GetPersonPeriodStatus_Returns_HasTimeInPeriod = boolean;

export type Lib_Periods_GetPersonPeriodStatus_Returns_IsReadyToApprove = boolean;

export type Lib_Periods_GetPersonPeriodStatus_Returns_OpenFixRequestsCount = number;

export type Lib_Periods_GetPersonPeriodStatus_Returns_OpenFlagsCount = number;

export type Lib_Periods_GetPersonPeriodStatus_Returns_Signoff = Shared_PeriodPersonSignoff;

export type Lib_Periods_GetPersonPeriodStatus_Returns = {
  approveBlockReason: Lib_Periods_GetPersonPeriodStatus_Returns_ApproveBlockReason;
  canApprove: Lib_Periods_GetPersonPeriodStatus_Returns_CanApprove;
  hasOpenShift: Lib_Periods_GetPersonPeriodStatus_Returns_HasOpenShift;
  hasTimeInPeriod: Lib_Periods_GetPersonPeriodStatus_Returns_HasTimeInPeriod;
  isReadyToApprove: Lib_Periods_GetPersonPeriodStatus_Returns_IsReadyToApprove;
  openFixRequestsCount: Lib_Periods_GetPersonPeriodStatus_Returns_OpenFixRequestsCount;
  openFlagsCount: Lib_Periods_GetPersonPeriodStatus_Returns_OpenFlagsCount;
  signoff: Lib_Periods_GetPersonPeriodStatus_Returns_Signoff;
};

export type Lib_Periods_GetPersonPeriodStatus_CountRow = Shared_DatabaseRow | undefined;

export type Lib_Periods_GetPersonPeriodStatus_Number = number;

export type Lib_Periods_GetPersonPeriodStatus_Bool = boolean;

export type Lib_Periods_GetPersonPeriodStatus_StringNullable = string | null;

export type Lib_Periods_GetPersonPeriodStatus_Signoff = Shared_PeriodPersonSignoff;

/**
 * Lib - Periods - Has Confirmation Cleared By Edit.
 *
 * @since 1.0.0
 */
export type Lib_Periods_HasConfirmationClearedByEdit_Records = Database;

export type Lib_Periods_HasConfirmationClearedByEdit_PayPeriodId = number;

export type Lib_Periods_HasConfirmationClearedByEdit_PersonId = number;

export type Lib_Periods_HasConfirmationClearedByEdit_Returns = boolean;

export type Lib_Periods_HasConfirmationClearedByEdit_Row = Shared_DatabaseRow | undefined;

/**
 * Lib - Periods - List Pay Periods.
 *
 * @since 1.0.0
 */
export type Lib_Periods_ListPayPeriods_Records = Database;

export type Lib_Periods_ListPayPeriods_Clock = Shared_Clock;

export type Lib_Periods_ListPayPeriods_Returns = Shared_PayPeriodSummaries;

export type Lib_Periods_ListPayPeriods_Settings = Shared_AppSettings;

export type Lib_Periods_ListPayPeriods_TimeZone = string;

export type Lib_Periods_ListPayPeriods_Now = Date;

export type Lib_Periods_ListPayPeriods_Rules = Shared_RuleSnapshot;

export type Lib_Periods_ListPayPeriods_Date = string;

export type Lib_Periods_ListPayPeriods_Rows = Shared_DatabaseRows;

/**
 * Lib - Periods - List Period Revisions.
 *
 * @since 1.0.0
 */
export type Lib_Periods_ListPeriodRevisions_Records = Database;

export type Lib_Periods_ListPeriodRevisions_PayPeriodId = number;

export type Lib_Periods_ListPeriodRevisions_Returns = Shared_PeriodRevisionRecords;

export type Lib_Periods_ListPeriodRevisions_Rows = Shared_DatabaseRows;

/**
 * Lib - Periods - Lock Pay Period.
 *
 * @since 1.0.0
 */
export type Lib_Periods_LockPayPeriod_Records = Database;

export type Lib_Periods_LockPayPeriod_PayPeriodId = number;

export type Lib_Periods_LockPayPeriod_Context = Lib_Periods_ManagerContext;

export type Lib_Periods_LockPayPeriod_Returns_Period = Shared_PayPeriodSummary;

export type Lib_Periods_LockPayPeriod_Returns_Revision = Shared_PeriodRevisionRecord;

export type Lib_Periods_LockPayPeriod_Returns = {
  period: Lib_Periods_LockPayPeriod_Returns_Period;
  revision: Lib_Periods_LockPayPeriod_Returns_Revision;
};

export type Lib_Periods_LockPayPeriod_Clock = Shared_Clock;

export type Lib_Periods_LockPayPeriod_Board = Lib_Periods_GetPeriodTimesheets_Returns;

export type Lib_Periods_LockPayPeriod_NextRevision = number;

export type Lib_Periods_LockPayPeriod_OccurredAt = string;

export type Lib_Periods_LockPayPeriod_SnapshotPeople = unknown[];

export type Lib_Periods_LockPayPeriod_TotalsJson = string;

export type Lib_Periods_LockPayPeriod_Inserted = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

export type Lib_Periods_LockPayPeriod_Period = Shared_PayPeriodSummary | undefined;

export type Lib_Periods_LockPayPeriod_Revisions = Shared_PeriodRevisionRecords;

export type Lib_Periods_LockPayPeriod_Revision = Shared_PeriodRevisionRecord | undefined;

export type Lib_Periods_LockPayPeriod_Now = Date;

export type Lib_Periods_LockPayPeriod_Payroll = Lib_TimeRules_ComputePersonPeriodPayroll_Returns;

/**
 * Lib - Periods - Reopen Pay Period.
 *
 * @since 1.0.0
 */
export type Lib_Periods_ReopenPayPeriod_Records = Database;

export type Lib_Periods_ReopenPayPeriod_PayPeriodId = number;

export type Lib_Periods_ReopenPayPeriod_Reason = string;

export type Lib_Periods_ReopenPayPeriod_Context = Lib_Periods_ManagerContext;

export type Lib_Periods_ReopenPayPeriod_Returns = Shared_PayPeriodSummary;

export type Lib_Periods_ReopenPayPeriod_Clock = Shared_Clock;

export type Lib_Periods_ReopenPayPeriod_Trimmed = string;

export type Lib_Periods_ReopenPayPeriod_Period = Shared_PayPeriodSummary | undefined;

export type Lib_Periods_ReopenPayPeriod_OccurredAt = string;
