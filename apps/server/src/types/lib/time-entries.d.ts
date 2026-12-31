import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_ActorContext,
  Shared_AppSettings,
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_EditReasonCode,
  Shared_GeoPoint,
  Shared_HistoryRecord,
  Shared_HistoryRecords,
  Shared_OfficeGeofenceMode,
  Shared_PayPeriodSummaries,
  Shared_PayPeriodSummary,
  Shared_PeriodPersonSignoff,
  Shared_PeriodRevisionRecords,
  Shared_PersonRole,
  Shared_PersonSummary,
  Shared_PunchLocationEvidence,
  Shared_PunchLocationResult,
  Shared_PunchPhotoResult,
  Shared_PunchSummary,
  Shared_ReviewItemKind,
  Shared_ReviewItemRecord,
  Shared_ReviewItemRecords,
  Shared_ReviewItemState,
  Shared_RuleSnapshot,
  Shared_TimeEntryOrigin,
  Shared_TimeEntryRecord,
  Shared_TimeEntryStatus,
  Shared_TimeEntryType,
  Shared_TimesheetEntryView,
  Shared_TimesheetEntryViews,
  Shared_TimesheetTotals,
  Shared_TimesheetWeekGroup,
  Shared_TimesheetWeekGroups,
} from '../shared.d.ts';
import type { Lib_Periods_GetPersonPeriodStatus_Returns } from './periods.d.ts';
import type { Lib_TimeRules_ComputePersonPeriodPayroll_Returns } from './time-rules.d.ts';

/**
 * Lib - Time Entries - Edit Reason Codes.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_EditReasonCodes = readonly Shared_EditReasonCode[];

export type Lib_TimeEntries_EntryTypeSummaryLabels = Readonly<Record<string, string>>;

export type Lib_TimeEntries_FlagKindSummaryLabels = Readonly<Record<string, string>>;

export type Lib_TimeEntries_TimeEntryFieldLabels = Readonly<Record<string, string>>;

/**
 * Lib - Time Entries - Manager Actor Context.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_ManagerContext = Shared_ActorContext & {
  actorRole: Shared_PersonRole;
};

/**
 * Lib - Time Entries - Add Manager Time Entry.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_AddManagerTimeEntry_Records = Database;

export type Lib_TimeEntries_AddManagerTimeEntry_Input_EndAt = string | undefined;

export type Lib_TimeEntries_AddManagerTimeEntry_Input_EndDate = string | undefined;

export type Lib_TimeEntries_AddManagerTimeEntry_Input_EndTime = string | undefined;

export type Lib_TimeEntries_AddManagerTimeEntry_Input_Minutes = number | undefined;

export type Lib_TimeEntries_AddManagerTimeEntry_Input_MissedMealBreak = boolean | undefined;

export type Lib_TimeEntries_AddManagerTimeEntry_Input_Note = string | null | undefined;

export type Lib_TimeEntries_AddManagerTimeEntry_Input_PersonId = number;

export type Lib_TimeEntries_AddManagerTimeEntry_Input_ReasonCode = Shared_EditReasonCode;

export type Lib_TimeEntries_AddManagerTimeEntry_Input_ReasonNote = string | null | undefined;

export type Lib_TimeEntries_AddManagerTimeEntry_Input_SiteName = string | null | undefined;

export type Lib_TimeEntries_AddManagerTimeEntry_Input_StartAt = string | undefined;

export type Lib_TimeEntries_AddManagerTimeEntry_Input_StartTime = string | undefined;

export type Lib_TimeEntries_AddManagerTimeEntry_Input_Type = Shared_TimeEntryType;

export type Lib_TimeEntries_AddManagerTimeEntry_Input_WorkDate = string;

export type Lib_TimeEntries_AddManagerTimeEntry_Input = {
  endAt?: Lib_TimeEntries_AddManagerTimeEntry_Input_EndAt;
  endDate?: Lib_TimeEntries_AddManagerTimeEntry_Input_EndDate;
  endTime?: Lib_TimeEntries_AddManagerTimeEntry_Input_EndTime;
  minutes?: Lib_TimeEntries_AddManagerTimeEntry_Input_Minutes;
  missedMealBreak?: Lib_TimeEntries_AddManagerTimeEntry_Input_MissedMealBreak;
  note?: Lib_TimeEntries_AddManagerTimeEntry_Input_Note;
  personId: Lib_TimeEntries_AddManagerTimeEntry_Input_PersonId;
  reasonCode: Lib_TimeEntries_AddManagerTimeEntry_Input_ReasonCode;
  reasonNote?: Lib_TimeEntries_AddManagerTimeEntry_Input_ReasonNote;
  siteName?: Lib_TimeEntries_AddManagerTimeEntry_Input_SiteName;
  startAt?: Lib_TimeEntries_AddManagerTimeEntry_Input_StartAt;
  startTime?: Lib_TimeEntries_AddManagerTimeEntry_Input_StartTime;
  type: Lib_TimeEntries_AddManagerTimeEntry_Input_Type;
  workDate: Lib_TimeEntries_AddManagerTimeEntry_Input_WorkDate;
};

export type Lib_TimeEntries_AddManagerTimeEntry_Context = Lib_TimeEntries_ManagerContext;

export type Lib_TimeEntries_AddManagerTimeEntry_Returns = Shared_TimeEntryRecord;

export type Lib_TimeEntries_AddManagerTimeEntry_Clock = Shared_Clock;

export type Lib_TimeEntries_AddManagerTimeEntry_ReasonNote = string | null;

export type Lib_TimeEntries_AddManagerTimeEntry_Person = Shared_PersonSummary | undefined;

export type Lib_TimeEntries_AddManagerTimeEntry_Settings = Shared_AppSettings;

export type Lib_TimeEntries_AddManagerTimeEntry_TimeZone = string;

export type Lib_TimeEntries_AddManagerTimeEntry_IsTimed = boolean;

export type Lib_TimeEntries_AddManagerTimeEntry_StartAt = string | null;

export type Lib_TimeEntries_AddManagerTimeEntry_EndAt = string | null;

export type Lib_TimeEntries_AddManagerTimeEntry_Minutes = number | null;

export type Lib_TimeEntries_AddManagerTimeEntry_SiteName = string | null;

export type Lib_TimeEntries_AddManagerTimeEntry_TrimmedSite = string;

export type Lib_TimeEntries_AddManagerTimeEntry_Note = string | null;

export type Lib_TimeEntries_AddManagerTimeEntry_PayPeriodId = number;

export type Lib_TimeEntries_AddManagerTimeEntry_Inserted = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

export type Lib_TimeEntries_AddManagerTimeEntry_EntryId = number;

export type Lib_TimeEntries_AddManagerTimeEntry_OccurredAt = string;

export type Lib_TimeEntries_AddManagerTimeEntry_CorrelationId = string;

export type Lib_TimeEntries_AddManagerTimeEntry_Created = Shared_TimeEntryRecord | undefined;

/**
 * Lib - Time Entries - Assert Can Manage Person Time.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_AssertCanManagePersonTime_Actor_Id = number;

export type Lib_TimeEntries_AssertCanManagePersonTime_Actor_Role = Shared_PersonRole;

export type Lib_TimeEntries_AssertCanManagePersonTime_Actor = {
  id: Lib_TimeEntries_AssertCanManagePersonTime_Actor_Id;
  role: Lib_TimeEntries_AssertCanManagePersonTime_Actor_Role;
};

export type Lib_TimeEntries_AssertCanManagePersonTime_TargetPersonId = number;

export type Lib_TimeEntries_AssertCanManagePersonTime_Returns = void;

/**
 * Lib - Time Entries - Assert No Overlapping Timed Entry.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_AssertNoOverlappingTimedEntry_Records = Database;

export type Lib_TimeEntries_AssertNoOverlappingTimedEntry_Input_EndAt = string | null;

export type Lib_TimeEntries_AssertNoOverlappingTimedEntry_Input_ExcludeEntryId = number | undefined;

export type Lib_TimeEntries_AssertNoOverlappingTimedEntry_Input_PersonId = number;

export type Lib_TimeEntries_AssertNoOverlappingTimedEntry_Input_StartAt = string;

export type Lib_TimeEntries_AssertNoOverlappingTimedEntry_Input_WorkDate = string;

export type Lib_TimeEntries_AssertNoOverlappingTimedEntry_Input = {
  endAt: Lib_TimeEntries_AssertNoOverlappingTimedEntry_Input_EndAt;
  excludeEntryId?: Lib_TimeEntries_AssertNoOverlappingTimedEntry_Input_ExcludeEntryId;
  personId: Lib_TimeEntries_AssertNoOverlappingTimedEntry_Input_PersonId;
  startAt: Lib_TimeEntries_AssertNoOverlappingTimedEntry_Input_StartAt;
  workDate: Lib_TimeEntries_AssertNoOverlappingTimedEntry_Input_WorkDate;
};

export type Lib_TimeEntries_AssertNoOverlappingTimedEntry_Returns = void;

export type Lib_TimeEntries_AssertNoOverlappingTimedEntry_Rows = Shared_DatabaseRows;

export type Lib_TimeEntries_AssertNoOverlappingTimedEntry_ExistingId = number;

export type Lib_TimeEntries_AssertNoOverlappingTimedEntry_ExistingStart = string;

export type Lib_TimeEntries_AssertNoOverlappingTimedEntry_ExistingEnd = string | null;

export type Lib_TimeEntries_AssertNoOverlappingTimedEntry_ExistingWorkDate = string;

/**
 * Lib - Time Entries - Assert Pay Period Unlocked.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_AssertPayPeriodUnlocked_Records = Database;

export type Lib_TimeEntries_AssertPayPeriodUnlocked_PayPeriodId = number;

export type Lib_TimeEntries_AssertPayPeriodUnlocked_Returns = void;

export type Lib_TimeEntries_AssertPayPeriodUnlocked_Row = Shared_DatabaseRow | undefined;

/**
 * Lib - Time Entries - Build Punch Summary.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_BuildPunchSummary_Records = Database;

export type Lib_TimeEntries_BuildPunchSummary_Evidence = Database | undefined;

export type Lib_TimeEntries_BuildPunchSummary_PunchId = number;

export type Lib_TimeEntries_BuildPunchSummary_Viewer = Lib_TimeEntries_AssertCanManagePersonTime_Actor;

export type Lib_TimeEntries_BuildPunchSummary_IncludeLocation = boolean;

export type Lib_TimeEntries_BuildPunchSummary_Clock = Shared_Clock;

export type Lib_TimeEntries_BuildPunchSummary_Returns = Shared_PunchSummary | null;

export type Lib_TimeEntries_BuildPunchSummary_PunchRow = Shared_DatabaseRow | undefined;

export type Lib_TimeEntries_BuildPunchSummary_OfficeRow = Shared_DatabaseRow | undefined;

export type Lib_TimeEntries_BuildPunchSummary_Person = Shared_PersonSummary | undefined;

export type Lib_TimeEntries_BuildPunchSummary_UseCustom = boolean;

export type Lib_TimeEntries_BuildPunchSummary_GeofenceMode = Shared_OfficeGeofenceMode;

export type Lib_TimeEntries_BuildPunchSummary_GeofencePolygon = Shared_GeoPoint[] | null;

export type Lib_TimeEntries_BuildPunchSummary_ParsedPolygon = unknown;

export type Lib_TimeEntries_BuildPunchSummary_NumberOrNull = number | null;

export type Lib_TimeEntries_BuildPunchSummary_EvidenceRow = Shared_DatabaseRow | undefined;

export type Lib_TimeEntries_BuildPunchSummary_HasPhoto = boolean;

export type Lib_TimeEntries_BuildPunchSummary_HasCoords = boolean;

export type Lib_TimeEntries_BuildPunchSummary_Location = Shared_PunchLocationEvidence | null;

export type Lib_TimeEntries_BuildPunchSummary_LocationResult = Shared_PunchLocationResult;

export type Lib_TimeEntries_BuildPunchSummary_PhotoResult = Shared_PunchPhotoResult;

/**
 * Lib - Time Entries - Clear Period Signoffs.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_ClearPeriodSignoffs_Records = Database;

export type Lib_TimeEntries_ClearPeriodSignoffs_PayPeriodId = number;

export type Lib_TimeEntries_ClearPeriodSignoffs_PersonId = number;

export type Lib_TimeEntries_ClearPeriodSignoffs_Context_ActorId = number;

export type Lib_TimeEntries_ClearPeriodSignoffs_Context_ActorLabel = string;

export type Lib_TimeEntries_ClearPeriodSignoffs_Context_CorrelationId = string;

export type Lib_TimeEntries_ClearPeriodSignoffs_Context_OccurredAt = string;

export type Lib_TimeEntries_ClearPeriodSignoffs_Context = {
  actorId: Lib_TimeEntries_ClearPeriodSignoffs_Context_ActorId;
  actorLabel: Lib_TimeEntries_ClearPeriodSignoffs_Context_ActorLabel;
  correlationId: Lib_TimeEntries_ClearPeriodSignoffs_Context_CorrelationId;
  occurredAt: Lib_TimeEntries_ClearPeriodSignoffs_Context_OccurredAt;
};

export type Lib_TimeEntries_ClearPeriodSignoffs_Returns = void;

export type Lib_TimeEntries_ClearPeriodSignoffs_Row = Shared_DatabaseRow | undefined;

/**
 * Lib - Time Entries - Clock Out Time Entry.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_ClockOutTimeEntry_Records = Database;

export type Lib_TimeEntries_ClockOutTimeEntry_EntryId = number;

export type Lib_TimeEntries_ClockOutTimeEntry_Input_EndAt = string | undefined;

export type Lib_TimeEntries_ClockOutTimeEntry_Input_EndDate = string | undefined;

export type Lib_TimeEntries_ClockOutTimeEntry_Input_EndTime = string | undefined;

export type Lib_TimeEntries_ClockOutTimeEntry_Input_ReasonCode = Shared_EditReasonCode;

export type Lib_TimeEntries_ClockOutTimeEntry_Input_ReasonNote = string | null | undefined;

export type Lib_TimeEntries_ClockOutTimeEntry_Input = {
  endAt?: Lib_TimeEntries_ClockOutTimeEntry_Input_EndAt;
  endDate?: Lib_TimeEntries_ClockOutTimeEntry_Input_EndDate;
  endTime?: Lib_TimeEntries_ClockOutTimeEntry_Input_EndTime;
  reasonCode: Lib_TimeEntries_ClockOutTimeEntry_Input_ReasonCode;
  reasonNote?: Lib_TimeEntries_ClockOutTimeEntry_Input_ReasonNote;
};

export type Lib_TimeEntries_ClockOutTimeEntry_Context = Lib_TimeEntries_ManagerContext;

export type Lib_TimeEntries_ClockOutTimeEntry_Returns = Shared_TimeEntryRecord;

export type Lib_TimeEntries_ClockOutTimeEntry_Clock = Shared_Clock;

export type Lib_TimeEntries_ClockOutTimeEntry_ReasonNote = string | null;

export type Lib_TimeEntries_ClockOutTimeEntry_Current = Shared_TimeEntryRecord | undefined;

export type Lib_TimeEntries_ClockOutTimeEntry_Settings = Record<string, unknown>;

export type Lib_TimeEntries_ClockOutTimeEntry_TimeZone = string;

export type Lib_TimeEntries_ClockOutTimeEntry_EndAt = string;

export type Lib_TimeEntries_ClockOutTimeEntry_OccurredAt = string;

export type Lib_TimeEntries_ClockOutTimeEntry_CorrelationId = string;

export type Lib_TimeEntries_ClockOutTimeEntry_Person = Shared_PersonSummary | undefined;

export type Lib_TimeEntries_ClockOutTimeEntry_PersonLabel = string;

export type Lib_TimeEntries_ClockOutTimeEntry_Updated = Shared_TimeEntryRecord | undefined;

/**
 * Lib - Time Entries - Compute Entry Duration Minutes.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_ComputeEntryDurationMinutes_Entry = Shared_TimeEntryRecord;

export type Lib_TimeEntries_ComputeEntryDurationMinutes_Now = Date;

export type Lib_TimeEntries_ComputeEntryDurationMinutes_Returns = number;

export type Lib_TimeEntries_ComputeEntryDurationMinutes_StartMs = number;

export type Lib_TimeEntries_ComputeEntryDurationMinutes_EndMs = number;

/**
 * Lib - Time Entries - Edit Time Entry.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_EditTimeEntry_Records = Database;

export type Lib_TimeEntries_EditTimeEntry_EntryId = number;

export type Lib_TimeEntries_EditTimeEntry_Patch_EndAt = string | null | undefined;

export type Lib_TimeEntries_EditTimeEntry_Patch_EndDate = string | undefined;

export type Lib_TimeEntries_EditTimeEntry_Patch_EndTime = string | null | undefined;

export type Lib_TimeEntries_EditTimeEntry_Patch_Minutes = number | null | undefined;

export type Lib_TimeEntries_EditTimeEntry_Patch_MissedMealBreak = boolean | undefined;

export type Lib_TimeEntries_EditTimeEntry_Patch_Note = string | null | undefined;

export type Lib_TimeEntries_EditTimeEntry_Patch_ReasonCode = Shared_EditReasonCode;

export type Lib_TimeEntries_EditTimeEntry_Patch_ReasonNote = string | null | undefined;

export type Lib_TimeEntries_EditTimeEntry_Patch_SiteName = string | null | undefined;

export type Lib_TimeEntries_EditTimeEntry_Patch_StartAt = string | undefined;

export type Lib_TimeEntries_EditTimeEntry_Patch_StartTime = string | undefined;

export type Lib_TimeEntries_EditTimeEntry_Patch_Type = Shared_TimeEntryType | undefined;

export type Lib_TimeEntries_EditTimeEntry_Patch_WorkDate = string | undefined;

export type Lib_TimeEntries_EditTimeEntry_Patch = {
  endAt?: Lib_TimeEntries_EditTimeEntry_Patch_EndAt;
  endDate?: Lib_TimeEntries_EditTimeEntry_Patch_EndDate;
  endTime?: Lib_TimeEntries_EditTimeEntry_Patch_EndTime;
  minutes?: Lib_TimeEntries_EditTimeEntry_Patch_Minutes;
  missedMealBreak?: Lib_TimeEntries_EditTimeEntry_Patch_MissedMealBreak;
  note?: Lib_TimeEntries_EditTimeEntry_Patch_Note;
  reasonCode: Lib_TimeEntries_EditTimeEntry_Patch_ReasonCode;
  reasonNote?: Lib_TimeEntries_EditTimeEntry_Patch_ReasonNote;
  siteName?: Lib_TimeEntries_EditTimeEntry_Patch_SiteName;
  startAt?: Lib_TimeEntries_EditTimeEntry_Patch_StartAt;
  startTime?: Lib_TimeEntries_EditTimeEntry_Patch_StartTime;
  type?: Lib_TimeEntries_EditTimeEntry_Patch_Type;
  workDate?: Lib_TimeEntries_EditTimeEntry_Patch_WorkDate;
};

export type Lib_TimeEntries_EditTimeEntry_Context = Lib_TimeEntries_ManagerContext;

export type Lib_TimeEntries_EditTimeEntry_Returns = Shared_TimeEntryRecord;

export type Lib_TimeEntries_EditTimeEntry_Clock = Shared_Clock;

export type Lib_TimeEntries_EditTimeEntry_ReasonNote = string | null;

export type Lib_TimeEntries_EditTimeEntry_Current = Shared_TimeEntryRecord | undefined;

export type Lib_TimeEntries_EditTimeEntry_Settings = Shared_AppSettings;

export type Lib_TimeEntries_EditTimeEntry_TimeZone = string;

export type Lib_TimeEntries_EditTimeEntry_NextType = Shared_TimeEntryType;

export type Lib_TimeEntries_EditTimeEntry_NextWorkDate = string;

export type Lib_TimeEntries_EditTimeEntry_IsTimed = boolean;

export type Lib_TimeEntries_EditTimeEntry_NextStartAt = string | null;

export type Lib_TimeEntries_EditTimeEntry_NextEndAt = string | null;

export type Lib_TimeEntries_EditTimeEntry_NextMinutes = number | null;

export type Lib_TimeEntries_EditTimeEntry_NextSiteName = string | null;

export type Lib_TimeEntries_EditTimeEntry_NextNote = string | null;

export type Lib_TimeEntries_EditTimeEntry_NextMissedMealBreak = boolean;

export type Lib_TimeEntries_EditTimeEntry_NextPayPeriodId = number;

export type Lib_TimeEntries_EditTimeEntry_OccurredAt = string;

export type Lib_TimeEntries_EditTimeEntry_CorrelationId = string;

export type Lib_TimeEntries_EditTimeEntry_Change_Field = string;

export type Lib_TimeEntries_EditTimeEntry_Change_NewValue = string;

export type Lib_TimeEntries_EditTimeEntry_Change_OldValue = string;

export type Lib_TimeEntries_EditTimeEntry_Change = {
  field: Lib_TimeEntries_EditTimeEntry_Change_Field;
  newValue: Lib_TimeEntries_EditTimeEntry_Change_NewValue;
  oldValue: Lib_TimeEntries_EditTimeEntry_Change_OldValue;
};

export type Lib_TimeEntries_EditTimeEntry_Changes = Lib_TimeEntries_EditTimeEntry_Change[];

export type Lib_TimeEntries_EditTimeEntry_Person = Shared_PersonSummary | undefined;

export type Lib_TimeEntries_EditTimeEntry_PersonLabel = string;

export type Lib_TimeEntries_EditTimeEntry_DurationMinutes = number;

export type Lib_TimeEntries_EditTimeEntry_ShortLimit = number;

export type Lib_TimeEntries_EditTimeEntry_LongLimit = number;

export type Lib_TimeEntries_EditTimeEntry_Updated = Shared_TimeEntryRecord | undefined;

/**
 * Lib - Time Entries - Get Person Timesheet.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_GetPersonTimesheet_Records = Database;

export type Lib_TimeEntries_GetPersonTimesheet_Evidence = Database | undefined;

export type Lib_TimeEntries_GetPersonTimesheet_Input_PayPeriodId = number | undefined;

export type Lib_TimeEntries_GetPersonTimesheet_Input_PersonId = number;

export type Lib_TimeEntries_GetPersonTimesheet_Input_ViewerId = number;

export type Lib_TimeEntries_GetPersonTimesheet_Input_ViewerRole = Shared_PersonRole;

export type Lib_TimeEntries_GetPersonTimesheet_Input = {
  payPeriodId?: Lib_TimeEntries_GetPersonTimesheet_Input_PayPeriodId;
  personId: Lib_TimeEntries_GetPersonTimesheet_Input_PersonId;
  viewerId: Lib_TimeEntries_GetPersonTimesheet_Input_ViewerId;
  viewerRole: Lib_TimeEntries_GetPersonTimesheet_Input_ViewerRole;
};

export type Lib_TimeEntries_GetPersonTimesheet_Clock = Shared_Clock;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_ApproveBlockReason = string | null;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_CanApprove = boolean;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_CanEdit = boolean;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_Changes = Shared_HistoryRecords;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_HasDstChangeNight = boolean;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_HasOpenShift = boolean;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_HasWeekStillOpen = boolean;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_HasWorkweekChanged = boolean;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_MealDeductionEnabled = boolean;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_OpenPeriodFixRequestsCount = number;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_OpenPeriodFlagsCount = number;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_PayPeriods = Shared_PayPeriodSummaries;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_Period = Shared_PayPeriodSummary;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_Person = Shared_PersonSummary;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_Revisions = Shared_PeriodRevisionRecords;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_Signoff = Shared_PeriodPersonSignoff;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_Totals = Shared_TimesheetTotals;

export type Lib_TimeEntries_GetPersonTimesheet_Returns_Weeks = Shared_TimesheetWeekGroups;

export type Lib_TimeEntries_GetPersonTimesheet_Returns = {
  approveBlockReason: Lib_TimeEntries_GetPersonTimesheet_Returns_ApproveBlockReason;
  canApprove: Lib_TimeEntries_GetPersonTimesheet_Returns_CanApprove;
  canEdit: Lib_TimeEntries_GetPersonTimesheet_Returns_CanEdit;
  changes: Lib_TimeEntries_GetPersonTimesheet_Returns_Changes;
  hasDstChangeNight: Lib_TimeEntries_GetPersonTimesheet_Returns_HasDstChangeNight;
  hasOpenShift: Lib_TimeEntries_GetPersonTimesheet_Returns_HasOpenShift;
  hasWeekStillOpen: Lib_TimeEntries_GetPersonTimesheet_Returns_HasWeekStillOpen;
  hasWorkweekChanged: Lib_TimeEntries_GetPersonTimesheet_Returns_HasWorkweekChanged;
  mealDeductionEnabled: Lib_TimeEntries_GetPersonTimesheet_Returns_MealDeductionEnabled;
  openPeriodFixRequestsCount: Lib_TimeEntries_GetPersonTimesheet_Returns_OpenPeriodFixRequestsCount;
  openPeriodFlagsCount: Lib_TimeEntries_GetPersonTimesheet_Returns_OpenPeriodFlagsCount;
  payPeriods: Lib_TimeEntries_GetPersonTimesheet_Returns_PayPeriods;
  period: Lib_TimeEntries_GetPersonTimesheet_Returns_Period;
  person: Lib_TimeEntries_GetPersonTimesheet_Returns_Person;
  revisions: Lib_TimeEntries_GetPersonTimesheet_Returns_Revisions;
  signoff: Lib_TimeEntries_GetPersonTimesheet_Returns_Signoff;
  totals: Lib_TimeEntries_GetPersonTimesheet_Returns_Totals;
  weeks: Lib_TimeEntries_GetPersonTimesheet_Returns_Weeks;
};

export type Lib_TimeEntries_GetPersonTimesheet_Person = Shared_PersonSummary | undefined;

export type Lib_TimeEntries_GetPersonTimesheet_Settings = Shared_AppSettings;

export type Lib_TimeEntries_GetPersonTimesheet_Now = Date;

export type Lib_TimeEntries_GetPersonTimesheet_TimeZone = string;

export type Lib_TimeEntries_GetPersonTimesheet_TodayDate = string;

export type Lib_TimeEntries_GetPersonTimesheet_CurrentPeriodId = number;

export type Lib_TimeEntries_GetPersonTimesheet_PeriodRows = Shared_DatabaseRows;

export type Lib_TimeEntries_GetPersonTimesheet_PayPeriods = Shared_PayPeriodSummaries;

export type Lib_TimeEntries_GetPersonTimesheet_SelectedPeriod = Shared_PayPeriodSummary | undefined;

export type Lib_TimeEntries_GetPersonTimesheet_EntryRows = Shared_DatabaseRows;

export type Lib_TimeEntries_GetPersonTimesheet_FlagRows = Shared_DatabaseRows;

export type Lib_TimeEntries_GetPersonTimesheet_FlagsByEntry = Map<number, Shared_ReviewItemRecords>;

export type Lib_TimeEntries_GetPersonTimesheet_EntryId = number;

export type Lib_TimeEntries_GetPersonTimesheet_FlagList = Shared_ReviewItemRecords;

export type Lib_TimeEntries_GetPersonTimesheet_EntryViews = Shared_TimesheetEntryViews;

export type Lib_TimeEntries_GetPersonTimesheet_Entry = Shared_TimeEntryRecord;

export type Lib_TimeEntries_GetPersonTimesheet_StartPunch = Shared_PunchSummary | null;

export type Lib_TimeEntries_GetPersonTimesheet_EndPunch = Shared_PunchSummary | null;

export type Lib_TimeEntries_GetPersonTimesheet_EntryView = Shared_TimesheetEntryView;

export type Lib_TimeEntries_GetPersonTimesheet_WeekMap = Map<string, Shared_TimesheetEntryViews>;

export type Lib_TimeEntries_GetPersonTimesheet_WorkweekStartDay = number;

export type Lib_TimeEntries_GetPersonTimesheet_WeekStart = string;

export type Lib_TimeEntries_GetPersonTimesheet_WeekList = Shared_TimesheetEntryViews;

export type Lib_TimeEntries_GetPersonTimesheet_WeekKeys = string[];

export type Lib_TimeEntries_GetPersonTimesheet_Weeks = Shared_TimesheetWeekGroups;

export type Lib_TimeEntries_GetPersonTimesheet_WeekGroup = Shared_TimesheetWeekGroup;

export type Lib_TimeEntries_GetPersonTimesheet_Totals = Shared_TimesheetTotals;

export type Lib_TimeEntries_GetPersonTimesheet_Changes = Shared_HistoryRecords;

export type Lib_TimeEntries_GetPersonTimesheet_GapStartEntry = Shared_TimeEntryRecord | null;

export type Lib_TimeEntries_GetPersonTimesheet_EntryById = Map<number, Shared_TimesheetEntryView>;

export type Lib_TimeEntries_GetPersonTimesheet_AssignedIds = Set<number>;

export type Lib_TimeEntries_GetPersonTimesheet_Rules = Shared_RuleSnapshot;

export type Lib_TimeEntries_GetPersonTimesheet_String = string;

export type Lib_TimeEntries_GetPersonTimesheet_Bool = boolean;

export type Lib_TimeEntries_GetPersonTimesheet_Number = number;

export type Lib_TimeEntries_GetPersonTimesheet_Revisions = Shared_PeriodRevisionRecords;

export type Lib_TimeEntries_GetPersonTimesheet_Payroll = Lib_TimeRules_ComputePersonPeriodPayroll_Returns;

export type Lib_TimeEntries_GetPersonTimesheet_EntryViewMaybe = Shared_TimesheetEntryView | undefined;

export type Lib_TimeEntries_GetPersonTimesheet_WeekGroupMaybe = Shared_TimesheetWeekGroup | undefined;

export type Lib_TimeEntries_GetPersonTimesheet_PeriodStatus = Lib_Periods_GetPersonPeriodStatus_Returns;

/**
 * Lib - Time Entries - Get Punch Location Details.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_GetPunchLocationDetails_Records = Database;

export type Lib_TimeEntries_GetPunchLocationDetails_Evidence = Database | undefined;

export type Lib_TimeEntries_GetPunchLocationDetails_Input_PunchId = number;

export type Lib_TimeEntries_GetPunchLocationDetails_Input_ViewerId = number;

export type Lib_TimeEntries_GetPunchLocationDetails_Input_ViewerRole = Shared_PersonRole;

export type Lib_TimeEntries_GetPunchLocationDetails_Input = {
  punchId: Lib_TimeEntries_GetPunchLocationDetails_Input_PunchId;
  viewerId: Lib_TimeEntries_GetPunchLocationDetails_Input_ViewerId;
  viewerRole: Lib_TimeEntries_GetPunchLocationDetails_Input_ViewerRole;
};

export type Lib_TimeEntries_GetPunchLocationDetails_Clock = Shared_Clock;

export type Lib_TimeEntries_GetPunchLocationDetails_Returns = Shared_PunchLocationEvidence | 'forbidden' | 'not_found';

export type Lib_TimeEntries_GetPunchLocationDetails_PunchRow = Shared_DatabaseRow | undefined;

export type Lib_TimeEntries_GetPunchLocationDetails_PunchPersonId = number;

export type Lib_TimeEntries_GetPunchLocationDetails_IsManagerOrAdmin = boolean;

export type Lib_TimeEntries_GetPunchLocationDetails_Summary = Shared_PunchSummary | null;

/**
 * Lib - Time Entries - Get Time Entry By ID.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_GetTimeEntryById_Records = Database;

export type Lib_TimeEntries_GetTimeEntryById_EntryId = number;

export type Lib_TimeEntries_GetTimeEntryById_Returns = Shared_TimeEntryRecord | undefined;

export type Lib_TimeEntries_GetTimeEntryById_Row = Shared_DatabaseRow | undefined;

/**
 * Lib - Time Entries - List Person Period History.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_ListPersonPeriodHistory_Records = Database;

export type Lib_TimeEntries_ListPersonPeriodHistory_PersonId = number;

export type Lib_TimeEntries_ListPersonPeriodHistory_PayPeriodId = number;

export type Lib_TimeEntries_ListPersonPeriodHistory_Returns = Shared_HistoryRecords;

export type Lib_TimeEntries_ListPersonPeriodHistory_Rows = Shared_DatabaseRows;

/**
 * Lib - Time Entries - Map History Row.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_MapHistoryRow_Row = Shared_DatabaseRow;

export type Lib_TimeEntries_MapHistoryRow_ActorType = Shared_HistoryRecord['actorType'];

export type Lib_TimeEntries_MapHistoryRow_Returns = Shared_HistoryRecord;

/**
 * Lib - Time Entries - Map Review Item Row.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_MapReviewItemRow_Row = Shared_DatabaseRow;

export type Lib_TimeEntries_MapReviewItemRow_Punch = Shared_PunchSummary | null;

export type Lib_TimeEntries_MapReviewItemRow_TimeEntry = Shared_TimeEntryRecord | null;

export type Lib_TimeEntries_MapReviewItemRow_GapStartEntry = Shared_TimeEntryRecord | null | undefined;

export type Lib_TimeEntries_MapReviewItemRow_Returns = Shared_ReviewItemRecord;

export type Lib_TimeEntries_MapReviewItemRow_GapMinutes = number | null;

export type Lib_TimeEntries_MapReviewItemRow_GapTimestamp = string | null;

export type Lib_TimeEntries_MapReviewItemRow_Kind = Shared_ReviewItemKind;

export type Lib_TimeEntries_MapReviewItemRow_State = Shared_ReviewItemState;

export type Lib_TimeEntries_MapReviewItemRow_BreakDecision = 'keep_unpaid' | 'pay' | null;

export type Lib_TimeEntries_MapReviewItemRow_RequestType = 'client_site' | 'remote' | 'worked' | null;

/**
 * Lib - Time Entries - Map Time Entry Row.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_MapTimeEntryRow_Row = Shared_DatabaseRow;

export type Lib_TimeEntries_MapTimeEntryRow_Returns = Shared_TimeEntryRecord;

export type Lib_TimeEntries_MapTimeEntryRow_Type = Shared_TimeEntryType;

export type Lib_TimeEntries_MapTimeEntryRow_Origin = Shared_TimeEntryOrigin;

export type Lib_TimeEntries_MapTimeEntryRow_Status = Shared_TimeEntryStatus;

/**
 * Lib - Time Entries - Record Location Evidence View.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_RecordLocationEvidenceView_Records = Database;

export type Lib_TimeEntries_RecordLocationEvidenceView_Viewer = Lib_TimeEntries_AssertCanManagePersonTime_Actor;

export type Lib_TimeEntries_RecordLocationEvidenceView_PunchPersonId = number;

export type Lib_TimeEntries_RecordLocationEvidenceView_PunchId = number;

export type Lib_TimeEntries_RecordLocationEvidenceView_Clock = Shared_Clock;

export type Lib_TimeEntries_RecordLocationEvidenceView_Returns = void;

export type Lib_TimeEntries_RecordLocationEvidenceView_IsManagerOrAdmin = boolean;

export type Lib_TimeEntries_RecordLocationEvidenceView_Settings = Record<string, unknown>;

export type Lib_TimeEntries_RecordLocationEvidenceView_Now = Date;

export type Lib_TimeEntries_RecordLocationEvidenceView_ViewDate = string;

/**
 * Lib - Time Entries - Resolve Open Flags For Entry.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_ResolveOpenFlagsForEntry_Records = Database;

export type Lib_TimeEntries_ResolveOpenFlagsForEntry_EntryId = number;

export type Lib_TimeEntries_ResolveOpenFlagsForEntry_Kinds = Shared_ReviewItemKind[] | 'all';

export type Lib_TimeEntries_ResolveOpenFlagsForEntry_Context = Lib_TimeEntries_ClearPeriodSignoffs_Context & {
  personId: number;
  reasonCode?: Shared_EditReasonCode;
  reasonNote?: string | null;
};

export type Lib_TimeEntries_ResolveOpenFlagsForEntry_Returns = void;

export type Lib_TimeEntries_ResolveOpenFlagsForEntry_Rows = Shared_DatabaseRows;

export type Lib_TimeEntries_ResolveOpenFlagsForEntry_Kind = Shared_ReviewItemKind;

/**
 * Lib - Time Entries - Summarize Entries Totals.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_SummarizeEntriesTotals_Entries = Shared_TimesheetEntryViews;

export type Lib_TimeEntries_SummarizeEntriesTotals_Returns = Shared_TimesheetTotals;

export type Lib_TimeEntries_SummarizeEntriesTotals_Worked = number;

export type Lib_TimeEntries_SummarizeEntriesTotals_Pto = number;

export type Lib_TimeEntries_SummarizeEntriesTotals_Sick = number;

export type Lib_TimeEntries_SummarizeEntriesTotals_Holiday = number;

/**
 * Lib - Time Entries - Sync Open Shift Flags.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_SyncOpenShiftFlags_Records = Database;

export type Lib_TimeEntries_SyncOpenShiftFlags_Clock = Shared_Clock;

export type Lib_TimeEntries_SyncOpenShiftFlags_Returns = void;

export type Lib_TimeEntries_SyncOpenShiftFlags_Settings = Record<string, unknown>;

export type Lib_TimeEntries_SyncOpenShiftFlags_Now = Date;

export type Lib_TimeEntries_SyncOpenShiftFlags_NowIso = string;

export type Lib_TimeEntries_SyncOpenShiftFlags_TodayDate = string;

export type Lib_TimeEntries_SyncOpenShiftFlags_ThresholdMs = number;

export type Lib_TimeEntries_SyncOpenShiftFlags_OpenRows = Shared_DatabaseRows;

export type Lib_TimeEntries_SyncOpenShiftFlags_ElapsedMs = number;

export type Lib_TimeEntries_SyncOpenShiftFlags_EntryId = number;

export type Lib_TimeEntries_SyncOpenShiftFlags_Existing = Shared_DatabaseRow | undefined;

/**
 * Lib - Time Entries - Validate Reason.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_ValidateReason_ReasonCode = Shared_EditReasonCode;

export type Lib_TimeEntries_ValidateReason_ReasonNote = string | null | undefined;

export type Lib_TimeEntries_ValidateReason_Returns = string | null;

export type Lib_TimeEntries_ValidateReason_Trimmed = string;

/**
 * Lib - Time Entries - Void Time Entry.
 *
 * @since 1.0.0
 */
export type Lib_TimeEntries_VoidTimeEntry_Records = Database;

export type Lib_TimeEntries_VoidTimeEntry_EntryId = number;

export type Lib_TimeEntries_VoidTimeEntry_Input_ReasonCode = Shared_EditReasonCode;

export type Lib_TimeEntries_VoidTimeEntry_Input_ReasonNote = string | null | undefined;

export type Lib_TimeEntries_VoidTimeEntry_Input = {
  reasonCode: Lib_TimeEntries_VoidTimeEntry_Input_ReasonCode;
  reasonNote?: Lib_TimeEntries_VoidTimeEntry_Input_ReasonNote;
};

export type Lib_TimeEntries_VoidTimeEntry_Context = Lib_TimeEntries_ManagerContext;

export type Lib_TimeEntries_VoidTimeEntry_Returns = Shared_TimeEntryRecord;

export type Lib_TimeEntries_VoidTimeEntry_Clock = Shared_Clock;

export type Lib_TimeEntries_VoidTimeEntry_ReasonNote = string | null;

export type Lib_TimeEntries_VoidTimeEntry_Current = Shared_TimeEntryRecord | undefined;

export type Lib_TimeEntries_VoidTimeEntry_OccurredAt = string;

export type Lib_TimeEntries_VoidTimeEntry_CorrelationId = string;

export type Lib_TimeEntries_VoidTimeEntry_Person = Shared_PersonSummary | undefined;

export type Lib_TimeEntries_VoidTimeEntry_PersonLabel = string;

export type Lib_TimeEntries_VoidTimeEntry_Updated = Shared_TimeEntryRecord | undefined;
