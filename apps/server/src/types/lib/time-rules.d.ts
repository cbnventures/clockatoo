import type { ZodObject } from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_ActorContext,
  Shared_AppSettings,
  Shared_Clock,
  Shared_DailyAllocation,
  Shared_DailyAllocations,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_RuleSnapshot,
  Shared_RuleVersionRecord,
  Shared_RuleVersionRecords,
  Shared_TimeEntryRecord,
  Shared_TimesheetEntryView,
  Shared_TimesheetTotals,
  Shared_TransitionComparison,
} from '../shared.d.ts';

/**
 * Lib - Time Rules - Allocate Week Overtime.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_AllocateWeekOvertime_Slices = Lib_TimeRules_WorkdaySlice[];

export type Lib_TimeRules_AllocateWeekOvertime_ThresholdMinutes = number;

export type Lib_TimeRules_AllocateWeekOvertime_OvertimeEligible = boolean;

export type Lib_TimeRules_AllocateWeekOvertime_AllocatedSlice_OvertimeMinutes = number;

export type Lib_TimeRules_AllocateWeekOvertime_AllocatedSlice_RegularMinutes = number;

export type Lib_TimeRules_AllocateWeekOvertime_AllocatedSlice_Slice = Lib_TimeRules_WorkdaySlice;

export type Lib_TimeRules_AllocateWeekOvertime_AllocatedSlice = {
  overtimeMinutes: Lib_TimeRules_AllocateWeekOvertime_AllocatedSlice_OvertimeMinutes;
  regularMinutes: Lib_TimeRules_AllocateWeekOvertime_AllocatedSlice_RegularMinutes;
  slice: Lib_TimeRules_AllocateWeekOvertime_AllocatedSlice_Slice;
};

export type Lib_TimeRules_AllocateWeekOvertime_AllocatedSlices = Lib_TimeRules_AllocateWeekOvertime_AllocatedSlice[];

export type Lib_TimeRules_AllocateWeekOvertime_Returns_Allocated = Lib_TimeRules_AllocateWeekOvertime_AllocatedSlices;

export type Lib_TimeRules_AllocateWeekOvertime_Returns_OvertimeMinutes = number;

export type Lib_TimeRules_AllocateWeekOvertime_Returns_RegularMinutes = number;

export type Lib_TimeRules_AllocateWeekOvertime_Returns = {
  allocated: Lib_TimeRules_AllocateWeekOvertime_Returns_Allocated;
  overtimeMinutes: Lib_TimeRules_AllocateWeekOvertime_Returns_OvertimeMinutes;
  regularMinutes: Lib_TimeRules_AllocateWeekOvertime_Returns_RegularMinutes;
};

export type Lib_TimeRules_AllocateWeekOvertime_Sorted = Lib_TimeRules_WorkdaySlice[];

export type Lib_TimeRules_AllocateWeekOvertime_Count = number;

/**
 * Lib - Time Rules - Apply Entry Breakdown To View.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_ApplyEntryBreakdownToView_Entry = Shared_TimesheetEntryView;

export type Lib_TimeRules_ApplyEntryBreakdownToView_Breakdown = Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown | undefined;

export type Lib_TimeRules_ApplyEntryBreakdownToView_Returns = Shared_TimesheetEntryView;

/**
 * Lib - Time Rules - Build Workweek Timeline.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_BuildWorkweekTimeline_Versions = Shared_RuleVersionRecords;

export type Lib_TimeRules_BuildWorkweekTimeline_BaselineRules = Shared_RuleSnapshot;

export type Lib_TimeRules_BuildWorkweekTimeline_RangeStartDate = string;

export type Lib_TimeRules_BuildWorkweekTimeline_RangeEndDate = string;

export type Lib_TimeRules_BuildWorkweekTimeline_TimeZone = string;

export type Lib_TimeRules_BuildWorkweekTimeline_WeekSpec_DurationHours = number;

export type Lib_TimeRules_BuildWorkweekTimeline_WeekSpec_EndMs = number;

export type Lib_TimeRules_BuildWorkweekTimeline_WeekSpec_Rules = Shared_RuleSnapshot;

export type Lib_TimeRules_BuildWorkweekTimeline_WeekSpec_StartMs = number;

export type Lib_TimeRules_BuildWorkweekTimeline_WeekSpec_WeekEndDate = string;

export type Lib_TimeRules_BuildWorkweekTimeline_WeekSpec_WeekStartDate = string;

export type Lib_TimeRules_BuildWorkweekTimeline_WeekSpec = {
  durationHours: Lib_TimeRules_BuildWorkweekTimeline_WeekSpec_DurationHours;
  endMs: Lib_TimeRules_BuildWorkweekTimeline_WeekSpec_EndMs;
  rules: Lib_TimeRules_BuildWorkweekTimeline_WeekSpec_Rules;
  startMs: Lib_TimeRules_BuildWorkweekTimeline_WeekSpec_StartMs;
  weekEndDate: Lib_TimeRules_BuildWorkweekTimeline_WeekSpec_WeekEndDate;
  weekStartDate: Lib_TimeRules_BuildWorkweekTimeline_WeekSpec_WeekStartDate;
};

export type Lib_TimeRules_BuildWorkweekTimeline_NormalUnit_Kind = 'normal';

export type Lib_TimeRules_BuildWorkweekTimeline_NormalUnit_Week = Lib_TimeRules_BuildWorkweekTimeline_WeekSpec;

export type Lib_TimeRules_BuildWorkweekTimeline_NormalUnit = {
  kind: Lib_TimeRules_BuildWorkweekTimeline_NormalUnit_Kind;
  week: Lib_TimeRules_BuildWorkweekTimeline_NormalUnit_Week;
};

export type Lib_TimeRules_BuildWorkweekTimeline_TransitionUnit_Kind = 'transition';

export type Lib_TimeRules_BuildWorkweekTimeline_TransitionUnit_NewWeek = Lib_TimeRules_BuildWorkweekTimeline_WeekSpec;

export type Lib_TimeRules_BuildWorkweekTimeline_TransitionUnit_OldWeek = Lib_TimeRules_BuildWorkweekTimeline_WeekSpec;

export type Lib_TimeRules_BuildWorkweekTimeline_TransitionUnit = {
  kind: Lib_TimeRules_BuildWorkweekTimeline_TransitionUnit_Kind;
  newWeek: Lib_TimeRules_BuildWorkweekTimeline_TransitionUnit_NewWeek;
  oldWeek: Lib_TimeRules_BuildWorkweekTimeline_TransitionUnit_OldWeek;
};

export type Lib_TimeRules_BuildWorkweekTimeline_Unit = Lib_TimeRules_BuildWorkweekTimeline_NormalUnit | Lib_TimeRules_BuildWorkweekTimeline_TransitionUnit;

export type Lib_TimeRules_BuildWorkweekTimeline_Returns = Lib_TimeRules_BuildWorkweekTimeline_Unit[];

export type Lib_TimeRules_BuildWorkweekTimeline_TransitionDef_NewRules = Shared_RuleSnapshot;

export type Lib_TimeRules_BuildWorkweekTimeline_TransitionDef_NewWeek = Lib_TimeRules_BuildWorkweekTimeline_WeekSpec;

export type Lib_TimeRules_BuildWorkweekTimeline_TransitionDef_OldRules = Shared_RuleSnapshot;

export type Lib_TimeRules_BuildWorkweekTimeline_TransitionDef_OldWeek = Lib_TimeRules_BuildWorkweekTimeline_WeekSpec;

export type Lib_TimeRules_BuildWorkweekTimeline_TransitionDef = {
  newRules: Lib_TimeRules_BuildWorkweekTimeline_TransitionDef_NewRules;
  newWeek: Lib_TimeRules_BuildWorkweekTimeline_TransitionDef_NewWeek;
  oldRules: Lib_TimeRules_BuildWorkweekTimeline_TransitionDef_OldRules;
  oldWeek: Lib_TimeRules_BuildWorkweekTimeline_TransitionDef_OldWeek;
};

export type Lib_TimeRules_BuildWorkweekTimeline_TransitionDefMaybe = Lib_TimeRules_BuildWorkweekTimeline_TransitionDef | undefined;

export type Lib_TimeRules_BuildWorkweekTimeline_VersionMaybe = Shared_RuleVersionRecord | undefined;

export type Lib_TimeRules_BuildWorkweekTimeline_TransitionDefs = Lib_TimeRules_BuildWorkweekTimeline_TransitionDef[];

export type Lib_TimeRules_BuildWorkweekTimeline_Date = string;

export type Lib_TimeRules_BuildWorkweekTimeline_Ms = number;

export type Lib_TimeRules_BuildWorkweekTimeline_Bounds = {
  durationHours: number;
  endUtcIso: string;
  startUtcIso: string;
  weekEndDate: string;
};

export type Lib_TimeRules_BuildWorkweekTimeline_Rules = Shared_RuleSnapshot;

export type Lib_TimeRules_BuildWorkweekTimeline_SeenKeys = Set<string>;

export type Lib_TimeRules_BuildWorkweekTimeline_Key = string;

/**
 * Lib - Time Rules - Compute Person Period Payroll.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_ComputePersonPeriodPayroll_Records = Database;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Input_EndDate = string;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Input_Now = Date | undefined;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Input_OvertimeEligible = boolean;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Input_PayPeriodId = number;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Input_PersonId = number;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Input_StartDate = string;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Input = {
  endDate: Lib_TimeRules_ComputePersonPeriodPayroll_Input_EndDate;
  now?: Lib_TimeRules_ComputePersonPeriodPayroll_Input_Now;
  overtimeEligible: Lib_TimeRules_ComputePersonPeriodPayroll_Input_OvertimeEligible;
  payPeriodId: Lib_TimeRules_ComputePersonPeriodPayroll_Input_PayPeriodId;
  personId: Lib_TimeRules_ComputePersonPeriodPayroll_Input_PersonId;
  startDate: Lib_TimeRules_ComputePersonPeriodPayroll_Input_StartDate;
};

export type Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_EffectiveEndAt = string | null;

export type Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_EffectiveStartAt = string | null;

export type Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_EndZoneAbbr = string | null;

export type Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_MealDeductionCancelled = boolean;

export type Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_MealDeductionMinutes = number;

export type Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_PaidBreakBeforeMinutes = number;

export type Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_PayableMinutes = number;

export type Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_RoundingDiffMinutes = number;

export type Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_ShowTimeZoneAbbr = boolean;

export type Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_StartZoneAbbr = string | null;

export type Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_UnpaidBreakBeforeMinutes = number;

export type Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown = {
  effectiveEndAt: Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_EffectiveEndAt;
  effectiveStartAt: Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_EffectiveStartAt;
  endZoneAbbr: Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_EndZoneAbbr;
  mealDeductionCancelled: Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_MealDeductionCancelled;
  mealDeductionMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_MealDeductionMinutes;
  paidBreakBeforeMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_PaidBreakBeforeMinutes;
  payableMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_PayableMinutes;
  roundingDiffMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_RoundingDiffMinutes;
  showTimeZoneAbbr: Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_ShowTimeZoneAbbr;
  startZoneAbbr: Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_StartZoneAbbr;
  unpaidBreakBeforeMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown_UnpaidBreakBeforeMinutes;
};

export type Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_DailyAllocations = Shared_DailyAllocations;

export type Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_DstWeekHours = number | null;

export type Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_EntryId = number;

export type Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_EntryIds = Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_EntryId[];

export type Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_Totals = Shared_TimesheetTotals;

export type Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_TransitionComparison = Shared_TransitionComparison | null;

export type Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_WeekEndDate = string;

export type Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_WeekStartDate = string;

export type Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_WeekStillOpen = boolean;

export type Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_WorkweekChanged = boolean;

export type Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary = {
  dailyAllocations: Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_DailyAllocations;
  dstWeekHours: Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_DstWeekHours;
  entryIds: Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_EntryIds;
  totals: Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_Totals;
  transitionComparison: Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_TransitionComparison;
  weekEndDate: Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_WeekEndDate;
  weekStartDate: Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_WeekStartDate;
  weekStillOpen: Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_WeekStillOpen;
  workweekChanged: Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary_WorkweekChanged;
};

export type Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummaries = Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary[];

export type Lib_TimeRules_ComputePersonPeriodPayroll_Returns_DailyAllocations = Shared_DailyAllocations;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Returns_EntryBreakdowns = Map<number, Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown>;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Returns_HasDstChangeNight = boolean;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Returns_HasWeekStillOpen = boolean;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Returns_HasWorkweekChanged = boolean;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Returns_Totals = Shared_TimesheetTotals;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Returns_Weeks = Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummaries;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Returns = {
  dailyAllocations: Lib_TimeRules_ComputePersonPeriodPayroll_Returns_DailyAllocations;
  entryBreakdowns: Lib_TimeRules_ComputePersonPeriodPayroll_Returns_EntryBreakdowns;
  hasDstChangeNight: Lib_TimeRules_ComputePersonPeriodPayroll_Returns_HasDstChangeNight;
  hasWeekStillOpen: Lib_TimeRules_ComputePersonPeriodPayroll_Returns_HasWeekStillOpen;
  hasWorkweekChanged: Lib_TimeRules_ComputePersonPeriodPayroll_Returns_HasWorkweekChanged;
  totals: Lib_TimeRules_ComputePersonPeriodPayroll_Returns_Totals;
  weeks: Lib_TimeRules_ComputePersonPeriodPayroll_Returns_Weeks;
};

export type Lib_TimeRules_ComputePersonPeriodPayroll_Settings = Shared_AppSettings;

export type Lib_TimeRules_ComputePersonPeriodPayroll_TimeZone = string;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Baseline = Shared_RuleSnapshot;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Versions = Shared_RuleVersionRecords;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Date = string;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Rows = Shared_DatabaseRows;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Entries = Shared_TimeEntryRecord[];

export type Lib_TimeRules_ComputePersonPeriodPayroll_BreakMap = Map<string, 'keep_unpaid' | 'pay'>;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Key = string;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Decision = 'keep_unpaid' | 'pay';

export type Lib_TimeRules_ComputePersonPeriodPayroll_DecisionMaybe = Lib_TimeRules_ComputePersonPeriodPayroll_Decision | undefined;

export type Lib_TimeRules_ComputePersonPeriodPayroll_DayMap = Map<string, Shared_TimeEntryRecord[]>;

export type Lib_TimeRules_ComputePersonPeriodPayroll_BreakMinutesMap = Map<number, number>;

export type Lib_TimeRules_ComputePersonPeriodPayroll_PaidBreakInterval_EndMs = number;

export type Lib_TimeRules_ComputePersonPeriodPayroll_PaidBreakInterval_EntryId = number;

export type Lib_TimeRules_ComputePersonPeriodPayroll_PaidBreakInterval_StartMs = number;

export type Lib_TimeRules_ComputePersonPeriodPayroll_PaidBreakInterval = {
  endMs: Lib_TimeRules_ComputePersonPeriodPayroll_PaidBreakInterval_EndMs;
  entryId: Lib_TimeRules_ComputePersonPeriodPayroll_PaidBreakInterval_EntryId;
  startMs: Lib_TimeRules_ComputePersonPeriodPayroll_PaidBreakInterval_StartMs;
};

export type Lib_TimeRules_ComputePersonPeriodPayroll_PaidBreakIntervals = Lib_TimeRules_ComputePersonPeriodPayroll_PaidBreakInterval[];

export type Lib_TimeRules_ComputePersonPeriodPayroll_NullableNumber = number | null;

export type Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdowns = Map<number, Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown>;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Slices = Lib_TimeRules_WorkdaySlice[];

export type Lib_TimeRules_ComputePersonPeriodPayroll_Bool = boolean;

export type Lib_TimeRules_ComputePersonPeriodPayroll_NonWorkedEntries = Shared_TimeEntryRecord[];

export type Lib_TimeRules_ComputePersonPeriodPayroll_Rules = Shared_RuleSnapshot;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Number = number;

export type Lib_TimeRules_ComputePersonPeriodPayroll_String = string;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Timeline = Lib_TimeRules_BuildWorkweekTimeline_Returns;

export type Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummariesList = Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummaries;

export type Lib_TimeRules_ComputePersonPeriodPayroll_DailyAllocationsList = Shared_DailyAllocations;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Allocated = Lib_TimeRules_AllocateWeekOvertime_Returns;

export type Lib_TimeRules_ComputePersonPeriodPayroll_EntryIdSet = Set<number>;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Breakdown = Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdown;

export type Lib_TimeRules_ComputePersonPeriodPayroll_Entry = Shared_TimeEntryRecord;

export type Lib_TimeRules_ComputePersonPeriodPayroll_EntryMaybe = Shared_TimeEntryRecord | undefined;

export type Lib_TimeRules_ComputePersonPeriodPayroll_PeriodTotals = Shared_TimesheetTotals;

export type Lib_TimeRules_ComputePersonPeriodPayroll_WeekResult = Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary | undefined;

export type Lib_TimeRules_ComputePersonPeriodPayroll_TransitionOutcome = Lib_TimeRules_SolveTransitionPair_Returns;

/**
 * Lib - Time Rules - Compute Workweek Worked Minutes.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_ComputeWorkweekWorkedMinutes_Records = Database;

export type Lib_TimeRules_ComputeWorkweekWorkedMinutes_PersonId = number;

export type Lib_TimeRules_ComputeWorkweekWorkedMinutes_Clock = Shared_Clock | undefined;

export type Lib_TimeRules_ComputeWorkweekWorkedMinutes_Returns = number;

export type Lib_TimeRules_ComputeWorkweekWorkedMinutes_Settings = Shared_AppSettings;

export type Lib_TimeRules_ComputeWorkweekWorkedMinutes_TimeZone = string;

export type Lib_TimeRules_ComputeWorkweekWorkedMinutes_Now = Date;

export type Lib_TimeRules_ComputeWorkweekWorkedMinutes_Rules = Shared_RuleSnapshot;

export type Lib_TimeRules_ComputeWorkweekWorkedMinutes_Date = string;

export type Lib_TimeRules_ComputeWorkweekWorkedMinutes_Bounds = {
  durationHours: number;
  endUtcIso: string;
  startUtcIso: string;
  weekEndDate: string;
};

export type Lib_TimeRules_ComputeWorkweekWorkedMinutes_Payroll = Lib_TimeRules_ComputePersonPeriodPayroll_Returns;

export type Lib_TimeRules_ComputeWorkweekWorkedMinutes_OpenRow = Shared_DatabaseRow | undefined;

export type Lib_TimeRules_ComputeWorkweekWorkedMinutes_Minutes = number;

/**
 * Lib - Time Rules - Extract Rule Snapshot.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_ExtractRuleSnapshot_Settings = Shared_AppSettings;

export type Lib_TimeRules_ExtractRuleSnapshot_Returns = Shared_RuleSnapshot;

/**
 * Lib - Time Rules - Format Rules From List.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_ResolveRulesFromList_Versions = Shared_RuleVersionRecords;

export type Lib_TimeRules_ResolveRulesFromList_InstantIso = string;

export type Lib_TimeRules_ResolveRulesFromList_Baseline = Shared_RuleSnapshot;

export type Lib_TimeRules_ResolveRulesFromList_Returns = Shared_RuleSnapshot;

export type Lib_TimeRules_ResolveRulesFromList_Active = Shared_RuleSnapshot;

/**
 * Lib - Time Rules - Get Effective Rules At.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_GetEffectiveRulesAt_Records = Database;

export type Lib_TimeRules_GetEffectiveRulesAt_InstantIso = string;

export type Lib_TimeRules_GetEffectiveRulesAt_Settings = Shared_AppSettings | undefined;

export type Lib_TimeRules_GetEffectiveRulesAt_Returns = Shared_RuleSnapshot;

export type Lib_TimeRules_GetEffectiveRulesAt_SettingsResolved = Shared_AppSettings;

export type Lib_TimeRules_GetEffectiveRulesAt_TimeZone = string;

export type Lib_TimeRules_GetEffectiveRulesAt_Versions = Shared_RuleVersionRecords;

/**
 * Lib - Time Rules - Get Next Workweek Start Date.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_GetNextWorkweekStartDate_Now = Date;

export type Lib_TimeRules_GetNextWorkweekStartDate_WorkweekStartDay = number;

export type Lib_TimeRules_GetNextWorkweekStartDate_WorkweekStartHour = number;

export type Lib_TimeRules_GetNextWorkweekStartDate_TimeZone = string;

export type Lib_TimeRules_GetNextWorkweekStartDate_Returns = string;

export type Lib_TimeRules_GetNextWorkweekStartDate_Date = string;

export type Lib_TimeRules_GetNextWorkweekStartDate_CandidateIso = string;

export type Lib_TimeRules_GetNextWorkweekStartDate_Parts = string[];

export type Lib_TimeRules_GetNextWorkweekStartDate_UtcDate = Date;

/**
 * Lib - Time Rules - List Rule Versions.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_ListRuleVersions_Records = Database;

export type Lib_TimeRules_ListRuleVersions_TimeZone = string | undefined;

export type Lib_TimeRules_ListRuleVersions_Returns = Shared_RuleVersionRecords;

export type Lib_TimeRules_ListRuleVersions_Rows = Shared_DatabaseRows;

export type Lib_TimeRules_ListRuleVersions_Zone = string;

export type Lib_TimeRules_ListRuleVersions_Parsed = Shared_RuleSnapshot;

export type Lib_TimeRules_ListRuleVersions_EffectiveFrom = string;

export type Lib_TimeRules_ListRuleVersions_EffectiveDate = string;

/**
 * Lib - Time Rules - Map Raw Entry Row.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_MapRawEntryRow_Row = Shared_DatabaseRow;

export type Lib_TimeRules_MapRawEntryRow_Returns = Shared_TimeEntryRecord;

export type Lib_TimeRules_MapRawEntryRow_Type = Shared_TimeEntryRecord['type'];

export type Lib_TimeRules_MapRawEntryRow_Origin = Shared_TimeEntryRecord['origin'];

/**
 * Lib - Time Rules - Round Timestamp Nearest Minutes.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_RoundTimestampNearestMinutes_UtcMs = number;

export type Lib_TimeRules_RoundTimestampNearestMinutes_StepMinutes = 0 | 5 | 6 | 15;

export type Lib_TimeRules_RoundTimestampNearestMinutes_TimeZone = string;

export type Lib_TimeRules_RoundTimestampNearestMinutes_Returns = number;

export type Lib_TimeRules_RoundTimestampNearestMinutes_LocalParts = {
  day: number;
  hour: number;
  isoDate: string;
  minute: number;
  month: number;
  second: number;
  weekday: number;
  year: number;
};

export type Lib_TimeRules_RoundTimestampNearestMinutes_LocalMidnightMs = number;

export type Lib_TimeRules_RoundTimestampNearestMinutes_StepMs = number;

export type Lib_TimeRules_RoundTimestampNearestMinutes_ElapsedMs = number;

export type Lib_TimeRules_RoundTimestampNearestMinutes_RemainderMs = number;

/**
 * Lib - Time Rules - Rule Snapshot Schema.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_RuleSnapshotSchema = ZodObject;

/**
 * Lib - Time Rules - Schedule Rule Version.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_ScheduleRuleVersion_Records = Database;

export type Lib_TimeRules_ScheduleRuleVersion_Input_EffectiveDate = string | undefined;

export type Lib_TimeRules_ScheduleRuleVersion_Input_Patch = {
  [K in keyof Shared_RuleSnapshot]?: Shared_RuleSnapshot[K] | undefined;
};

export type Lib_TimeRules_ScheduleRuleVersion_MergedCandidate = Record<string, unknown>;

export type Lib_TimeRules_ScheduleRuleVersion_PatchValue = unknown;

export type Lib_TimeRules_ScheduleRuleVersion_Input_Reason = string | null | undefined;

export type Lib_TimeRules_ScheduleRuleVersion_Input = {
  effectiveDate?: Lib_TimeRules_ScheduleRuleVersion_Input_EffectiveDate;
  patch: Lib_TimeRules_ScheduleRuleVersion_Input_Patch;
  reason?: Lib_TimeRules_ScheduleRuleVersion_Input_Reason;
};

export type Lib_TimeRules_ScheduleRuleVersion_Context = Shared_ActorContext;

export type Lib_TimeRules_ScheduleRuleVersion_Returns = Shared_RuleVersionRecord;

export type Lib_TimeRules_ScheduleRuleVersion_Clock = Shared_Clock;

export type Lib_TimeRules_ScheduleRuleVersion_Now = Date;

export type Lib_TimeRules_ScheduleRuleVersion_NowIso = string;

export type Lib_TimeRules_ScheduleRuleVersion_Settings = Shared_AppSettings;

export type Lib_TimeRules_ScheduleRuleVersion_TimeZone = string;

export type Lib_TimeRules_ScheduleRuleVersion_Existing = Shared_RuleVersionRecords;

export type Lib_TimeRules_ScheduleRuleVersion_VersionMaybe = Shared_RuleVersionRecord | undefined;

export type Lib_TimeRules_ScheduleRuleVersion_LatestRules = Shared_RuleSnapshot;

export type Lib_TimeRules_ScheduleRuleVersion_NextRules = Shared_RuleSnapshot;

export type Lib_TimeRules_ScheduleRuleVersion_Bool = boolean;

export type Lib_TimeRules_ScheduleRuleVersion_Reason = string | null;

export type Lib_TimeRules_ScheduleRuleVersion_Date = string;

export type Lib_TimeRules_ScheduleRuleVersion_Parts = string[];

export type Lib_TimeRules_ScheduleRuleVersion_Weekday = number;

export type Lib_TimeRules_ScheduleRuleVersion_EffectiveFrom = string;

export type Lib_TimeRules_ScheduleRuleVersion_DuplicateRow = Shared_DatabaseRow | undefined;

export type Lib_TimeRules_ScheduleRuleVersion_Inserted = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

export type Lib_TimeRules_ScheduleRuleVersion_CorrelationId = string;

export type Lib_TimeRules_ScheduleRuleVersion_Number = number;

/**
 * Lib - Time Rules - Slice Interval By Workdays.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_SliceIntervalByWorkdays_StartMs = number;

export type Lib_TimeRules_SliceIntervalByWorkdays_EndMs = number;

export type Lib_TimeRules_SliceIntervalByWorkdays_WorkweekStartHour = number;

export type Lib_TimeRules_SliceIntervalByWorkdays_TimeZone = string;

export type Lib_TimeRules_SliceIntervalByWorkdays_EntryId = number;

export type Lib_TimeRules_SliceIntervalByWorkdays_RoundingDiffMinutes = number;

export type Lib_TimeRules_SliceIntervalByWorkdays_Returns = Lib_TimeRules_WorkdaySlice[];

export type Lib_TimeRules_SliceIntervalByWorkdays_TotalMinutes = number;

export type Lib_TimeRules_SliceIntervalByWorkdays_Slices = Lib_TimeRules_WorkdaySlice[];

export type Lib_TimeRules_SliceIntervalByWorkdays_CursorMs = number;

export type Lib_TimeRules_SliceIntervalByWorkdays_PrevCumMin = number;

export type Lib_TimeRules_SliceIntervalByWorkdays_WorkdayDate = string;

export type Lib_TimeRules_SliceIntervalByWorkdays_Bounds = {
  endUtcIso: string;
  startUtcIso: string;
};

export type Lib_TimeRules_SliceIntervalByWorkdays_SegEndMs = number;

export type Lib_TimeRules_SliceIntervalByWorkdays_CumMin = number;

export type Lib_TimeRules_SliceIntervalByWorkdays_SegMin = number;

export type Lib_TimeRules_SliceIntervalByWorkdays_Index = number;

/**
 * Lib - Time Rules - Solve Transition Pair.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_SolveTransitionPair_AllSlices = Lib_TimeRules_WorkdaySlice[];

export type Lib_TimeRules_SolveTransitionPair_OldWeek = Lib_TimeRules_BuildWorkweekTimeline_WeekSpec;

export type Lib_TimeRules_SolveTransitionPair_NewWeek = Lib_TimeRules_BuildWorkweekTimeline_WeekSpec;

export type Lib_TimeRules_SolveTransitionPair_OvertimeEligible = boolean;

export type Lib_TimeRules_SolveTransitionPair_Returns_Comparison = Shared_TransitionComparison;

export type Lib_TimeRules_SolveTransitionPair_Returns_NewAllocated = Lib_TimeRules_AllocateWeekOvertime_AllocatedSlices;

export type Lib_TimeRules_SolveTransitionPair_Returns_NewEffectiveStartDate = string;

export type Lib_TimeRules_SolveTransitionPair_Returns_OldAllocated = Lib_TimeRules_AllocateWeekOvertime_AllocatedSlices;

export type Lib_TimeRules_SolveTransitionPair_Returns_OldEffectiveEndDate = string;

export type Lib_TimeRules_SolveTransitionPair_Returns = {
  comparison: Lib_TimeRules_SolveTransitionPair_Returns_Comparison;
  newAllocated: Lib_TimeRules_SolveTransitionPair_Returns_NewAllocated;
  newEffectiveStartDate: Lib_TimeRules_SolveTransitionPair_Returns_NewEffectiveStartDate;
  oldAllocated: Lib_TimeRules_SolveTransitionPair_Returns_OldAllocated;
  oldEffectiveEndDate: Lib_TimeRules_SolveTransitionPair_Returns_OldEffectiveEndDate;
};

export type Lib_TimeRules_SolveTransitionPair_Slices = Lib_TimeRules_WorkdaySlice[];

export type Lib_TimeRules_SolveTransitionPair_Allocated = Lib_TimeRules_AllocateWeekOvertime_Returns;

export type Lib_TimeRules_SolveTransitionPair_Number = number;

/**
 * Lib - Time Rules - Summarize Period Week.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_SummarizePeriodWeek_Input_Allocated = Lib_TimeRules_AllocateWeekOvertime_AllocatedSlices;

export type Lib_TimeRules_SummarizePeriodWeek_Input_DstWeekHours = number | null;

export type Lib_TimeRules_SummarizePeriodWeek_Input_EffectiveEndDate = string;

export type Lib_TimeRules_SummarizePeriodWeek_Input_EffectiveStartDate = string;

export type Lib_TimeRules_SummarizePeriodWeek_Input_NonWorkedEntries = Shared_TimeEntryRecord[];

export type Lib_TimeRules_SummarizePeriodWeek_Input_PeriodEndDate = string;

export type Lib_TimeRules_SummarizePeriodWeek_Input_PeriodEntries = Shared_TimeEntryRecord[];

export type Lib_TimeRules_SummarizePeriodWeek_Input_PeriodStartDate = string;

export type Lib_TimeRules_SummarizePeriodWeek_Input_TransitionComparison = Shared_TransitionComparison | null;

export type Lib_TimeRules_SummarizePeriodWeek_Input_WeekEndDate = string;

export type Lib_TimeRules_SummarizePeriodWeek_Input_WeekStartDate = string;

export type Lib_TimeRules_SummarizePeriodWeek_Input_WorkweekChanged = boolean;

export type Lib_TimeRules_SummarizePeriodWeek_Input = {
  allocated: Lib_TimeRules_SummarizePeriodWeek_Input_Allocated;
  dstWeekHours: Lib_TimeRules_SummarizePeriodWeek_Input_DstWeekHours;
  effectiveEndDate: Lib_TimeRules_SummarizePeriodWeek_Input_EffectiveEndDate;
  effectiveStartDate: Lib_TimeRules_SummarizePeriodWeek_Input_EffectiveStartDate;
  nonWorkedEntries: Lib_TimeRules_SummarizePeriodWeek_Input_NonWorkedEntries;
  periodEndDate: Lib_TimeRules_SummarizePeriodWeek_Input_PeriodEndDate;
  periodEntries: Lib_TimeRules_SummarizePeriodWeek_Input_PeriodEntries;
  periodStartDate: Lib_TimeRules_SummarizePeriodWeek_Input_PeriodStartDate;
  transitionComparison: Lib_TimeRules_SummarizePeriodWeek_Input_TransitionComparison;
  weekEndDate: Lib_TimeRules_SummarizePeriodWeek_Input_WeekEndDate;
  weekStartDate: Lib_TimeRules_SummarizePeriodWeek_Input_WeekStartDate;
  workweekChanged: Lib_TimeRules_SummarizePeriodWeek_Input_WorkweekChanged;
};

export type Lib_TimeRules_SummarizePeriodWeek_Returns = Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummary | undefined;

export type Lib_TimeRules_SummarizePeriodWeek_Number = number;

export type Lib_TimeRules_SummarizePeriodWeek_EntryIdSet = Set<number>;

export type Lib_TimeRules_SummarizePeriodWeek_AllocationMap = Map<string, Shared_DailyAllocation>;

export type Lib_TimeRules_SummarizePeriodWeek_AllocationKey = string;

export type Lib_TimeRules_SummarizePeriodWeek_AllocationMaybe = Shared_DailyAllocation | undefined;

/**
 * Lib - Time Rules - Sync Open Shift Flags.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_SyncOpenShiftFlags_Records = Database;

export type Lib_TimeRules_SyncOpenShiftFlags_Clock = Shared_Clock | undefined;

export type Lib_TimeRules_SyncOpenShiftFlags_Returns = void;

export type Lib_TimeRules_SyncOpenShiftFlags_Settings = Shared_AppSettings;

export type Lib_TimeRules_SyncOpenShiftFlags_Now = Date;

export type Lib_TimeRules_SyncOpenShiftFlags_NowIso = string;

export type Lib_TimeRules_SyncOpenShiftFlags_TimeZone = string;

export type Lib_TimeRules_SyncOpenShiftFlags_Rules = Shared_RuleSnapshot;

export type Lib_TimeRules_SyncOpenShiftFlags_TodayDate = string;

export type Lib_TimeRules_SyncOpenShiftFlags_ThresholdMs = number;

export type Lib_TimeRules_SyncOpenShiftFlags_OpenRows = Shared_DatabaseRows;

export type Lib_TimeRules_SyncOpenShiftFlags_ElapsedMs = number;

export type Lib_TimeRules_SyncOpenShiftFlags_EntryId = number;

export type Lib_TimeRules_SyncOpenShiftFlags_Existing = Shared_DatabaseRow | undefined;

/**
 * Lib - Time Rules - Sync Short Meal Break Flags.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_SyncShortMealBreakFlags_Records = Database;

export type Lib_TimeRules_SyncShortMealBreakFlags_Clock = Shared_Clock | undefined;

export type Lib_TimeRules_SyncShortMealBreakFlags_Returns = void;

export type Lib_TimeRules_SyncShortMealBreakFlags_Settings = Shared_AppSettings;

export type Lib_TimeRules_SyncShortMealBreakFlags_TimeZone = string;

export type Lib_TimeRules_SyncShortMealBreakFlags_Baseline = Shared_RuleSnapshot;

export type Lib_TimeRules_SyncShortMealBreakFlags_Versions = Shared_RuleVersionRecords;

export type Lib_TimeRules_SyncShortMealBreakFlags_NowIso = string;

export type Lib_TimeRules_SyncShortMealBreakFlags_Rows = Shared_DatabaseRows;

export type Lib_TimeRules_SyncShortMealBreakFlags_EntriesByDay = Map<string, Shared_TimeEntryRecord[]>;

export type Lib_TimeRules_SyncShortMealBreakFlags_Entry = Shared_TimeEntryRecord;

export type Lib_TimeRules_SyncShortMealBreakFlags_EntryMaybe = Shared_TimeEntryRecord | undefined;

export type Lib_TimeRules_SyncShortMealBreakFlags_Entries = Shared_TimeEntryRecord[];

export type Lib_TimeRules_SyncShortMealBreakFlags_Key = string;

export type Lib_TimeRules_SyncShortMealBreakFlags_ActivePairs = Set<string>;

export type Lib_TimeRules_SyncShortMealBreakFlags_Rules = Shared_RuleSnapshot;

export type Lib_TimeRules_SyncShortMealBreakFlags_Number = number;

export type Lib_TimeRules_SyncShortMealBreakFlags_RowMaybe = Shared_DatabaseRow | undefined;

/**
 * Lib - Time Rules - Time Rule Setting Keys.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_TimeRuleSettingKeys = (keyof Shared_RuleSnapshot)[];

/**
 * Lib - Time Rules - Workday Slice.
 *
 * @since 1.0.0
 */
export type Lib_TimeRules_WorkdaySlice_EndMs = number;

export type Lib_TimeRules_WorkdaySlice_EntryId = number;

export type Lib_TimeRules_WorkdaySlice_Minutes = number;

export type Lib_TimeRules_WorkdaySlice_RoundingDiffMinutes = number;

export type Lib_TimeRules_WorkdaySlice_StartMs = number;

export type Lib_TimeRules_WorkdaySlice_WorkdayDate = string;

export type Lib_TimeRules_WorkdaySlice = {
  endMs: Lib_TimeRules_WorkdaySlice_EndMs;
  entryId: Lib_TimeRules_WorkdaySlice_EntryId;
  minutes: Lib_TimeRules_WorkdaySlice_Minutes;
  roundingDiffMinutes: Lib_TimeRules_WorkdaySlice_RoundingDiffMinutes;
  startMs: Lib_TimeRules_WorkdaySlice_StartMs;
  workdayDate: Lib_TimeRules_WorkdaySlice_WorkdayDate;
};
