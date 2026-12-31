import { randomUUID } from 'node:crypto';

import { z } from 'zod';

import { systemClock } from './clock.js';
import { appendHistory } from './history.js';
import { getAllSettings } from './settings.js';
import {
  addCalendarDays,
  getLocalDateParts,
  getTimeZoneAbbreviation,
  getWorkdayBoundsUtc,
  getWorkdayDateForInstant,
  getWorkweekBoundsUtc,
  getWorkweekStartDate,
  isDstChangeDate,
  isIsoDateString,
  localDateTimeToUtcIso,
} from './time-utils.js';

import type {
  Lib_TimeRules_AllocateWeekOvertime_AllocatedSlices,
  Lib_TimeRules_AllocateWeekOvertime_Count,
  Lib_TimeRules_AllocateWeekOvertime_OvertimeEligible,
  Lib_TimeRules_AllocateWeekOvertime_Returns,
  Lib_TimeRules_AllocateWeekOvertime_Slices,
  Lib_TimeRules_AllocateWeekOvertime_Sorted,
  Lib_TimeRules_AllocateWeekOvertime_ThresholdMinutes,
  Lib_TimeRules_ApplyEntryBreakdownToView_Breakdown,
  Lib_TimeRules_ApplyEntryBreakdownToView_Entry,
  Lib_TimeRules_ApplyEntryBreakdownToView_Returns,
  Lib_TimeRules_BuildWorkweekTimeline_BaselineRules,
  Lib_TimeRules_BuildWorkweekTimeline_Bounds,
  Lib_TimeRules_BuildWorkweekTimeline_Date,
  Lib_TimeRules_BuildWorkweekTimeline_Key,
  Lib_TimeRules_BuildWorkweekTimeline_Ms,
  Lib_TimeRules_BuildWorkweekTimeline_RangeEndDate,
  Lib_TimeRules_BuildWorkweekTimeline_RangeStartDate,
  Lib_TimeRules_BuildWorkweekTimeline_Returns,
  Lib_TimeRules_BuildWorkweekTimeline_Rules,
  Lib_TimeRules_BuildWorkweekTimeline_SeenKeys,
  Lib_TimeRules_BuildWorkweekTimeline_TimeZone,
  Lib_TimeRules_BuildWorkweekTimeline_TransitionDefMaybe,
  Lib_TimeRules_BuildWorkweekTimeline_TransitionDefs,
  Lib_TimeRules_BuildWorkweekTimeline_VersionMaybe,
  Lib_TimeRules_BuildWorkweekTimeline_Versions,
  Lib_TimeRules_BuildWorkweekTimeline_WeekSpec,
  Lib_TimeRules_ComputePersonPeriodPayroll_Allocated,
  Lib_TimeRules_ComputePersonPeriodPayroll_Baseline,
  Lib_TimeRules_ComputePersonPeriodPayroll_Bool,
  Lib_TimeRules_ComputePersonPeriodPayroll_Breakdown,
  Lib_TimeRules_ComputePersonPeriodPayroll_BreakMap,
  Lib_TimeRules_ComputePersonPeriodPayroll_BreakMinutesMap,
  Lib_TimeRules_ComputePersonPeriodPayroll_DailyAllocationsList,
  Lib_TimeRules_ComputePersonPeriodPayroll_Date,
  Lib_TimeRules_ComputePersonPeriodPayroll_DayMap,
  Lib_TimeRules_ComputePersonPeriodPayroll_Decision,
  Lib_TimeRules_ComputePersonPeriodPayroll_DecisionMaybe,
  Lib_TimeRules_ComputePersonPeriodPayroll_Entries,
  Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdowns,
  Lib_TimeRules_ComputePersonPeriodPayroll_EntryMaybe,
  Lib_TimeRules_ComputePersonPeriodPayroll_Input,
  Lib_TimeRules_ComputePersonPeriodPayroll_Key,
  Lib_TimeRules_ComputePersonPeriodPayroll_NonWorkedEntries,
  Lib_TimeRules_ComputePersonPeriodPayroll_NullableNumber,
  Lib_TimeRules_ComputePersonPeriodPayroll_Number,
  Lib_TimeRules_ComputePersonPeriodPayroll_PaidBreakIntervals,
  Lib_TimeRules_ComputePersonPeriodPayroll_PeriodTotals,
  Lib_TimeRules_ComputePersonPeriodPayroll_Records,
  Lib_TimeRules_ComputePersonPeriodPayroll_Returns,
  Lib_TimeRules_ComputePersonPeriodPayroll_Rows,
  Lib_TimeRules_ComputePersonPeriodPayroll_Rules,
  Lib_TimeRules_ComputePersonPeriodPayroll_Settings,
  Lib_TimeRules_ComputePersonPeriodPayroll_Slices,
  Lib_TimeRules_ComputePersonPeriodPayroll_String,
  Lib_TimeRules_ComputePersonPeriodPayroll_Timeline,
  Lib_TimeRules_ComputePersonPeriodPayroll_TimeZone,
  Lib_TimeRules_ComputePersonPeriodPayroll_TransitionOutcome,
  Lib_TimeRules_ComputePersonPeriodPayroll_Versions,
  Lib_TimeRules_ComputePersonPeriodPayroll_WeekResult,
  Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummariesList,
  Lib_TimeRules_ComputeWorkweekWorkedMinutes_Bounds,
  Lib_TimeRules_ComputeWorkweekWorkedMinutes_Clock,
  Lib_TimeRules_ComputeWorkweekWorkedMinutes_Date,
  Lib_TimeRules_ComputeWorkweekWorkedMinutes_Minutes,
  Lib_TimeRules_ComputeWorkweekWorkedMinutes_Now,
  Lib_TimeRules_ComputeWorkweekWorkedMinutes_OpenRow,
  Lib_TimeRules_ComputeWorkweekWorkedMinutes_Payroll,
  Lib_TimeRules_ComputeWorkweekWorkedMinutes_PersonId,
  Lib_TimeRules_ComputeWorkweekWorkedMinutes_Records,
  Lib_TimeRules_ComputeWorkweekWorkedMinutes_Returns,
  Lib_TimeRules_ComputeWorkweekWorkedMinutes_Rules,
  Lib_TimeRules_ComputeWorkweekWorkedMinutes_Settings,
  Lib_TimeRules_ComputeWorkweekWorkedMinutes_TimeZone,
  Lib_TimeRules_ExtractRuleSnapshot_Returns,
  Lib_TimeRules_ExtractRuleSnapshot_Settings,
  Lib_TimeRules_GetEffectiveRulesAt_InstantIso,
  Lib_TimeRules_GetEffectiveRulesAt_Records,
  Lib_TimeRules_GetEffectiveRulesAt_Returns,
  Lib_TimeRules_GetEffectiveRulesAt_Settings,
  Lib_TimeRules_GetEffectiveRulesAt_SettingsResolved,
  Lib_TimeRules_GetEffectiveRulesAt_TimeZone,
  Lib_TimeRules_GetEffectiveRulesAt_Versions,
  Lib_TimeRules_GetNextWorkweekStartDate_CandidateIso,
  Lib_TimeRules_GetNextWorkweekStartDate_Date,
  Lib_TimeRules_GetNextWorkweekStartDate_Now,
  Lib_TimeRules_GetNextWorkweekStartDate_Parts,
  Lib_TimeRules_GetNextWorkweekStartDate_Returns,
  Lib_TimeRules_GetNextWorkweekStartDate_TimeZone,
  Lib_TimeRules_GetNextWorkweekStartDate_UtcDate,
  Lib_TimeRules_GetNextWorkweekStartDate_WorkweekStartDay,
  Lib_TimeRules_GetNextWorkweekStartDate_WorkweekStartHour,
  Lib_TimeRules_ListRuleVersions_EffectiveDate,
  Lib_TimeRules_ListRuleVersions_EffectiveFrom,
  Lib_TimeRules_ListRuleVersions_Parsed,
  Lib_TimeRules_ListRuleVersions_Records,
  Lib_TimeRules_ListRuleVersions_Returns,
  Lib_TimeRules_ListRuleVersions_Rows,
  Lib_TimeRules_ListRuleVersions_TimeZone,
  Lib_TimeRules_ListRuleVersions_Zone,
  Lib_TimeRules_MapRawEntryRow_Origin,
  Lib_TimeRules_MapRawEntryRow_Returns,
  Lib_TimeRules_MapRawEntryRow_Row,
  Lib_TimeRules_MapRawEntryRow_Type,
  Lib_TimeRules_ResolveRulesFromList_Active,
  Lib_TimeRules_ResolveRulesFromList_Baseline,
  Lib_TimeRules_ResolveRulesFromList_InstantIso,
  Lib_TimeRules_ResolveRulesFromList_Returns,
  Lib_TimeRules_ResolveRulesFromList_Versions,
  Lib_TimeRules_RoundTimestampNearestMinutes_ElapsedMs,
  Lib_TimeRules_RoundTimestampNearestMinutes_LocalMidnightMs,
  Lib_TimeRules_RoundTimestampNearestMinutes_LocalParts,
  Lib_TimeRules_RoundTimestampNearestMinutes_RemainderMs,
  Lib_TimeRules_RoundTimestampNearestMinutes_Returns,
  Lib_TimeRules_RoundTimestampNearestMinutes_StepMinutes,
  Lib_TimeRules_RoundTimestampNearestMinutes_StepMs,
  Lib_TimeRules_RoundTimestampNearestMinutes_TimeZone,
  Lib_TimeRules_RoundTimestampNearestMinutes_UtcMs,
  Lib_TimeRules_RuleSnapshotSchema,
  Lib_TimeRules_ScheduleRuleVersion_Bool,
  Lib_TimeRules_ScheduleRuleVersion_Clock,
  Lib_TimeRules_ScheduleRuleVersion_Context,
  Lib_TimeRules_ScheduleRuleVersion_CorrelationId,
  Lib_TimeRules_ScheduleRuleVersion_Date,
  Lib_TimeRules_ScheduleRuleVersion_DuplicateRow,
  Lib_TimeRules_ScheduleRuleVersion_EffectiveFrom,
  Lib_TimeRules_ScheduleRuleVersion_Existing,
  Lib_TimeRules_ScheduleRuleVersion_Input,
  Lib_TimeRules_ScheduleRuleVersion_Inserted,
  Lib_TimeRules_ScheduleRuleVersion_LatestRules,
  Lib_TimeRules_ScheduleRuleVersion_MergedCandidate,
  Lib_TimeRules_ScheduleRuleVersion_NextRules,
  Lib_TimeRules_ScheduleRuleVersion_Now,
  Lib_TimeRules_ScheduleRuleVersion_NowIso,
  Lib_TimeRules_ScheduleRuleVersion_Number,
  Lib_TimeRules_ScheduleRuleVersion_Parts,
  Lib_TimeRules_ScheduleRuleVersion_PatchValue,
  Lib_TimeRules_ScheduleRuleVersion_Reason,
  Lib_TimeRules_ScheduleRuleVersion_Records,
  Lib_TimeRules_ScheduleRuleVersion_Returns,
  Lib_TimeRules_ScheduleRuleVersion_Settings,
  Lib_TimeRules_ScheduleRuleVersion_TimeZone,
  Lib_TimeRules_ScheduleRuleVersion_VersionMaybe,
  Lib_TimeRules_ScheduleRuleVersion_Weekday,
  Lib_TimeRules_SliceIntervalByWorkdays_Bounds,
  Lib_TimeRules_SliceIntervalByWorkdays_CumMin,
  Lib_TimeRules_SliceIntervalByWorkdays_CursorMs,
  Lib_TimeRules_SliceIntervalByWorkdays_EndMs,
  Lib_TimeRules_SliceIntervalByWorkdays_EntryId,
  Lib_TimeRules_SliceIntervalByWorkdays_Index,
  Lib_TimeRules_SliceIntervalByWorkdays_PrevCumMin,
  Lib_TimeRules_SliceIntervalByWorkdays_Returns,
  Lib_TimeRules_SliceIntervalByWorkdays_RoundingDiffMinutes,
  Lib_TimeRules_SliceIntervalByWorkdays_SegEndMs,
  Lib_TimeRules_SliceIntervalByWorkdays_SegMin,
  Lib_TimeRules_SliceIntervalByWorkdays_Slices,
  Lib_TimeRules_SliceIntervalByWorkdays_StartMs,
  Lib_TimeRules_SliceIntervalByWorkdays_TimeZone,
  Lib_TimeRules_SliceIntervalByWorkdays_TotalMinutes,
  Lib_TimeRules_SliceIntervalByWorkdays_WorkdayDate,
  Lib_TimeRules_SliceIntervalByWorkdays_WorkweekStartHour,
  Lib_TimeRules_SolveTransitionPair_Allocated,
  Lib_TimeRules_SolveTransitionPair_AllSlices,
  Lib_TimeRules_SolveTransitionPair_NewWeek,
  Lib_TimeRules_SolveTransitionPair_Number,
  Lib_TimeRules_SolveTransitionPair_OldWeek,
  Lib_TimeRules_SolveTransitionPair_OvertimeEligible,
  Lib_TimeRules_SolveTransitionPair_Returns,
  Lib_TimeRules_SolveTransitionPair_Slices,
  Lib_TimeRules_SummarizePeriodWeek_AllocationKey,
  Lib_TimeRules_SummarizePeriodWeek_AllocationMap,
  Lib_TimeRules_SummarizePeriodWeek_AllocationMaybe,
  Lib_TimeRules_SummarizePeriodWeek_EntryIdSet,
  Lib_TimeRules_SummarizePeriodWeek_Input,
  Lib_TimeRules_SummarizePeriodWeek_Number,
  Lib_TimeRules_SummarizePeriodWeek_Returns,
  Lib_TimeRules_SyncOpenShiftFlags_Clock,
  Lib_TimeRules_SyncOpenShiftFlags_ElapsedMs,
  Lib_TimeRules_SyncOpenShiftFlags_EntryId,
  Lib_TimeRules_SyncOpenShiftFlags_Existing,
  Lib_TimeRules_SyncOpenShiftFlags_Now,
  Lib_TimeRules_SyncOpenShiftFlags_NowIso,
  Lib_TimeRules_SyncOpenShiftFlags_OpenRows,
  Lib_TimeRules_SyncOpenShiftFlags_Records,
  Lib_TimeRules_SyncOpenShiftFlags_Returns,
  Lib_TimeRules_SyncOpenShiftFlags_Rules,
  Lib_TimeRules_SyncOpenShiftFlags_Settings,
  Lib_TimeRules_SyncOpenShiftFlags_ThresholdMs,
  Lib_TimeRules_SyncOpenShiftFlags_TimeZone,
  Lib_TimeRules_SyncOpenShiftFlags_TodayDate,
  Lib_TimeRules_SyncShortMealBreakFlags_ActivePairs,
  Lib_TimeRules_SyncShortMealBreakFlags_Baseline,
  Lib_TimeRules_SyncShortMealBreakFlags_Clock,
  Lib_TimeRules_SyncShortMealBreakFlags_Entries,
  Lib_TimeRules_SyncShortMealBreakFlags_EntriesByDay,
  Lib_TimeRules_SyncShortMealBreakFlags_Entry,
  Lib_TimeRules_SyncShortMealBreakFlags_EntryMaybe,
  Lib_TimeRules_SyncShortMealBreakFlags_Key,
  Lib_TimeRules_SyncShortMealBreakFlags_NowIso,
  Lib_TimeRules_SyncShortMealBreakFlags_Number,
  Lib_TimeRules_SyncShortMealBreakFlags_Records,
  Lib_TimeRules_SyncShortMealBreakFlags_Returns,
  Lib_TimeRules_SyncShortMealBreakFlags_RowMaybe,
  Lib_TimeRules_SyncShortMealBreakFlags_Rows,
  Lib_TimeRules_SyncShortMealBreakFlags_Rules,
  Lib_TimeRules_SyncShortMealBreakFlags_Settings,
  Lib_TimeRules_SyncShortMealBreakFlags_TimeZone,
  Lib_TimeRules_SyncShortMealBreakFlags_Versions,
  Lib_TimeRules_TimeRuleSettingKeys,
} from '../types/lib/time-rules.d.ts';

/**
 * Lib - Time Rules - Time Rule Setting Keys.
 *
 * Lists every policy setting governed by dated rule_versions so changes take
 * effect on a future workweek start and never rewrite past weeks.
 *
 * @since 1.0.0
 */
export const timeRuleSettingKeys: Lib_TimeRules_TimeRuleSettingKeys = [
  'meal_deduction_enabled',
  'meal_deduction_minutes',
  'meal_deduction_threshold_hours',
  'paid_short_break_minutes',
  'rounding_minutes',
  'short_meal_break_upper_minutes',
  'weekly_overtime_hours',
  'workweek_start_day',
  'workweek_start_hour',
];

/**
 * Lib - Time Rules - Rule Snapshot Schema.
 *
 * Validates every JSON snapshot persisted inside rule_versions against legal
 * and policy ranges before saving or reading back.
 *
 * @since 1.0.0
 */
const ruleSnapshotSchema: Lib_TimeRules_RuleSnapshotSchema = z.object({
  meal_deduction_enabled: z.boolean(),
  meal_deduction_minutes: z.number().int().min(30).max(60),
  meal_deduction_threshold_hours: z.number().int().min(4).max(12),
  paid_short_break_minutes: z.number().int().min(20).max(60),
  rounding_minutes: z.union([
    z.literal(0),
    z.literal(5),
    z.literal(6),
    z.literal(15),
  ]),
  short_meal_break_upper_minutes: z.number().int().min(30).max(60),
  weekly_overtime_hours: z.number().int().min(1).max(40),
  workweek_start_day: z.number().int().min(0).max(6),
  workweek_start_hour: z.number().int().min(0).max(23),
}).strict();

/**
 * Lib - Time Rules - Apply Entry Breakdown To View.
 *
 * Attaches computed rounding, break, meal deduction, and DST zone-abbreviation
 * details onto one Timesheet entry view object for display.
 *
 * @param {Lib_TimeRules_ApplyEntryBreakdownToView_Entry}     entry     - Entry.
 * @param {Lib_TimeRules_ApplyEntryBreakdownToView_Breakdown} breakdown - Breakdown.
 *
 * @returns {Lib_TimeRules_ApplyEntryBreakdownToView_Returns}
 *
 * @since 1.0.0
 */
export function applyEntryBreakdownToView(entry: Lib_TimeRules_ApplyEntryBreakdownToView_Entry, breakdown: Lib_TimeRules_ApplyEntryBreakdownToView_Breakdown): Lib_TimeRules_ApplyEntryBreakdownToView_Returns {
  if (breakdown === undefined) {
    return entry;
  }

  return {
    ...entry,
    durationMinutes: breakdown['payableMinutes'],
    effectiveEndAt: breakdown['effectiveEndAt'],
    effectiveStartAt: breakdown['effectiveStartAt'],
    endZoneAbbr: breakdown['endZoneAbbr'],
    mealDeductionCancelled: breakdown['mealDeductionCancelled'],
    mealDeductionMinutes: breakdown['mealDeductionMinutes'],
    paidBreakBeforeMinutes: breakdown['paidBreakBeforeMinutes'],
    roundingDiffMinutes: breakdown['roundingDiffMinutes'],
    showTimeZoneAbbr: breakdown['showTimeZoneAbbr'],
    startZoneAbbr: breakdown['startZoneAbbr'],
    unpaidBreakBeforeMinutes: breakdown['unpaidBreakBeforeMinutes'],
  };
}

/**
 * Lib - Time Rules - Compute Person Period Payroll.
 *
 * Computes outer-punch rounding, breaks, meal deductions, DST workday/workweek
 * splits, 29 CFR 778.302 transitions, and weekly overtime for one pay period.
 *
 * @param {Lib_TimeRules_ComputePersonPeriodPayroll_Records} records - Records.
 * @param {Lib_TimeRules_ComputePersonPeriodPayroll_Input}   input   - Input.
 *
 * @returns {Lib_TimeRules_ComputePersonPeriodPayroll_Returns}
 *
 * @since 1.0.0
 */
export function computePersonPeriodPayroll(records: Lib_TimeRules_ComputePersonPeriodPayroll_Records, input: Lib_TimeRules_ComputePersonPeriodPayroll_Input): Lib_TimeRules_ComputePersonPeriodPayroll_Returns {
  const settings: Lib_TimeRules_ComputePersonPeriodPayroll_Settings = getAllSettings(records);
  const timeZone: Lib_TimeRules_ComputePersonPeriodPayroll_TimeZone = settings['time_zone'] ?? 'UTC';
  const baseline: Lib_TimeRules_ComputePersonPeriodPayroll_Baseline = extractRuleSnapshot(settings);
  const versions: Lib_TimeRules_ComputePersonPeriodPayroll_Versions = listRuleVersions(records, timeZone);
  const fetchStartDate: Lib_TimeRules_ComputePersonPeriodPayroll_Date = addCalendarDays(input['startDate'], -15);
  const fetchEndDate: Lib_TimeRules_ComputePersonPeriodPayroll_Date = addCalendarDays(input['endDate'], 15);
  const entryRows: Lib_TimeRules_ComputePersonPeriodPayroll_Rows = records.all(
    'SELECT id, person_id, pay_period_id, type, work_date, start_at, end_at, minutes, start_punch_id, end_punch_id, missed_meal_break, site_name, note, origin, status FROM time_entries WHERE person_id = ? AND status = \'active\' AND work_date >= ? AND work_date <= ? ORDER BY work_date ASC, COALESCE(start_at, \'\') ASC, id ASC;',
    [
      input['personId'],
      fetchStartDate,
      fetchEndDate,
    ],
  );
  const entries: Lib_TimeRules_ComputePersonPeriodPayroll_Entries = entryRows.map((row) => mapRawEntryRow(row));
  const breakRows: Lib_TimeRules_ComputePersonPeriodPayroll_Rows = records.all(
    'SELECT gap_start_entry_id, time_entry_id, break_decision FROM review_items WHERE person_id = ? AND kind = \'short_meal_break\' AND state = \'accepted\' AND gap_start_entry_id IS NOT NULL AND time_entry_id IS NOT NULL AND break_decision IS NOT NULL;',
    [input['personId']],
  );
  const breakDecisions: Lib_TimeRules_ComputePersonPeriodPayroll_BreakMap = new Map();

  for (const row of breakRows) {
    const key: Lib_TimeRules_ComputePersonPeriodPayroll_Key = `${String(row['gap_start_entry_id'])}:${String(row['time_entry_id'])}`;
    const decision: Lib_TimeRules_ComputePersonPeriodPayroll_Decision = (row['break_decision'] === 'pay') ? 'pay' : 'keep_unpaid';

    breakDecisions.set(key, decision);
  }

  const timedByDay: Lib_TimeRules_ComputePersonPeriodPayroll_DayMap = new Map();
  const nonWorkedEntries: Lib_TimeRules_ComputePersonPeriodPayroll_NonWorkedEntries = [];
  const periodEntries: Lib_TimeRules_ComputePersonPeriodPayroll_Entries = [];

  for (const entry of entries) {
    if (entry['payPeriodId'] === input['payPeriodId']) {
      periodEntries.push(entry);
    }

    if (
      entry['type'] === 'pto'
      || entry['type'] === 'sick'
      || entry['type'] === 'holiday'
    ) {
      nonWorkedEntries.push(entry);

      continue;
    }

    if (entry['startAt'] !== null && entry['endAt'] !== null) {
      const list: Lib_TimeRules_ComputePersonPeriodPayroll_Entries = timedByDay.get(entry['workDate']) ?? [];

      list.push(entry);

      timedByDay.set(entry['workDate'], list);
    }
  }

  const entryBreakdowns: Lib_TimeRules_ComputePersonPeriodPayroll_EntryBreakdowns = new Map();
  const allSlices: Lib_TimeRules_ComputePersonPeriodPayroll_Slices = [];
  let hasDstChangeNight: Lib_TimeRules_ComputePersonPeriodPayroll_Bool = false;

  for (const dayPair of timedByDay.entries()) {
    const dayEntries: Lib_TimeRules_ComputePersonPeriodPayroll_Entries = dayPair[1].slice().sort((left, right) => {
      const leftStart: Lib_TimeRules_ComputePersonPeriodPayroll_String = left['startAt'] ?? '';
      const rightStart: Lib_TimeRules_ComputePersonPeriodPayroll_String = right['startAt'] ?? '';

      if (leftStart !== rightStart) {
        return leftStart.localeCompare(rightStart);
      }

      return left['id'] - right['id'];
    });
    const firstEntry: Lib_TimeRules_ComputePersonPeriodPayroll_EntryMaybe = dayEntries[0];
    const lastEntry: Lib_TimeRules_ComputePersonPeriodPayroll_EntryMaybe = dayEntries[dayEntries.length - 1];

    if (
      firstEntry === undefined
      || lastEntry === undefined
      || firstEntry['startAt'] === null
      || lastEntry['endAt'] === null
    ) {
      continue;
    }

    const firstStartIso: Lib_TimeRules_ComputePersonPeriodPayroll_String = firstEntry['startAt'];
    const rules: Lib_TimeRules_ComputePersonPeriodPayroll_Rules = resolveRulesFromList(versions, firstStartIso, baseline);

    // Step 1: Rounding applied ONLY to the first clock-in and last clock-out of the workday.
    const rawFirstStartMs: Lib_TimeRules_ComputePersonPeriodPayroll_Number = Date.parse(firstEntry['startAt']);
    const rawLastEndMs: Lib_TimeRules_ComputePersonPeriodPayroll_Number = Date.parse(lastEntry['endAt']);
    let roundedFirstStartMs: Lib_TimeRules_ComputePersonPeriodPayroll_Number = roundTimestampNearestMinutes(rawFirstStartMs, rules['rounding_minutes'], timeZone);
    let roundedLastEndMs: Lib_TimeRules_ComputePersonPeriodPayroll_Number = roundTimestampNearestMinutes(rawLastEndMs, rules['rounding_minutes'], timeZone);

    if (dayEntries.length === 1) {
      if (roundedLastEndMs < roundedFirstStartMs) {
        roundedLastEndMs = roundedFirstStartMs;
      }
    } else {
      const firstEndMs: Lib_TimeRules_ComputePersonPeriodPayroll_Number = Date.parse(firstEntry['endAt'] ?? firstEntry['startAt']);
      const lastStartMs: Lib_TimeRules_ComputePersonPeriodPayroll_Number = Date.parse(lastEntry['startAt'] ?? lastEntry['endAt']);

      if (roundedFirstStartMs > firstEndMs) {
        roundedFirstStartMs = firstEndMs;
      }

      if (roundedLastEndMs < lastStartMs) {
        roundedLastEndMs = lastStartMs;
      }
    }

    // Step 2: Evaluate gaps between consecutive shifts on this workday (paid short breaks vs short meal break vs unpaid).
    let hasRecordedUnpaidMealGap: Lib_TimeRules_ComputePersonPeriodPayroll_Bool = false;
    const paidBreakBeforeByEntry: Lib_TimeRules_ComputePersonPeriodPayroll_BreakMinutesMap = new Map();
    const unpaidBreakBeforeByEntry: Lib_TimeRules_ComputePersonPeriodPayroll_BreakMinutesMap = new Map();
    const paidBreakIntervals: Lib_TimeRules_ComputePersonPeriodPayroll_PaidBreakIntervals = [];

    for (let index = 1; index < dayEntries.length; index += 1) {
      const prev: Lib_TimeRules_ComputePersonPeriodPayroll_EntryMaybe = dayEntries[index - 1];
      const curr: Lib_TimeRules_ComputePersonPeriodPayroll_EntryMaybe = dayEntries[index];

      if (
        prev === undefined
        || curr === undefined
        || prev['endAt'] === null
        || curr['startAt'] === null
      ) {
        continue;
      }

      const gapStartMs: Lib_TimeRules_ComputePersonPeriodPayroll_Number = Date.parse(prev['endAt']);
      const gapEndMs: Lib_TimeRules_ComputePersonPeriodPayroll_Number = Date.parse(curr['startAt']);
      const gapMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = Math.floor((gapEndMs - gapStartMs) / 60000);

      if (gapMinutes <= 0) {
        continue;
      }

      if (gapMinutes <= rules['paid_short_break_minutes']) {
        paidBreakBeforeByEntry.set(curr['id'], gapMinutes);

        paidBreakIntervals.push({
          endMs: gapEndMs,
          entryId: curr['id'],
          startMs: gapStartMs,
        });
      } else if (
        rules['short_meal_break_upper_minutes'] > rules['paid_short_break_minutes']
        && gapMinutes < rules['short_meal_break_upper_minutes']
      ) {
        const decisionKey: Lib_TimeRules_ComputePersonPeriodPayroll_Key = `${String(prev['id'])}:${String(curr['id'])}`;
        const decision: Lib_TimeRules_ComputePersonPeriodPayroll_DecisionMaybe = breakDecisions.get(decisionKey);

        if (decision === 'pay') {
          paidBreakBeforeByEntry.set(curr['id'], gapMinutes);

          paidBreakIntervals.push({
            endMs: gapEndMs,
            entryId: curr['id'],
            startMs: gapStartMs,
          });
        } else {
          unpaidBreakBeforeByEntry.set(curr['id'], gapMinutes);

          hasRecordedUnpaidMealGap = true;
        }
      } else {
        unpaidBreakBeforeByEntry.set(curr['id'], gapMinutes);

        hasRecordedUnpaidMealGap = true;
      }
    }

    // Step 3: Automatic meal deduction and exact workday slicing.
    for (let index = 0; index < dayEntries.length; index += 1) {
      const entry: Lib_TimeRules_ComputePersonPeriodPayroll_EntryMaybe = dayEntries[index];

      if (
        entry === undefined
        || entry['startAt'] === null
        || entry['endAt'] === null
      ) {
        continue;
      }

      const rawStartMs: Lib_TimeRules_ComputePersonPeriodPayroll_Number = Date.parse(entry['startAt']);
      const rawEndMs: Lib_TimeRules_ComputePersonPeriodPayroll_Number = Date.parse(entry['endAt']);
      const effStartMs: Lib_TimeRules_ComputePersonPeriodPayroll_Number = (index === 0) ? roundedFirstStartMs : rawStartMs;
      const effEndMs: Lib_TimeRules_ComputePersonPeriodPayroll_Number = (index === dayEntries.length - 1) ? roundedLastEndMs : rawEndMs;
      const rawMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = Math.max(0, Math.floor((rawEndMs - rawStartMs) / 60000));
      const roundedMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = Math.max(0, Math.floor((effEndMs - effStartMs) / 60000));
      const roundingDiffMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = roundedMinutes - rawMinutes;
      const qualifiesForMealDeduction: Lib_TimeRules_ComputePersonPeriodPayroll_Bool = (
        rules['meal_deduction_enabled'] === true
        && hasRecordedUnpaidMealGap === false
        && roundedMinutes > rules['meal_deduction_threshold_hours'] * 60
      );
      let mealDeductionMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = 0;
      let mealDeductionCancelled: Lib_TimeRules_ComputePersonPeriodPayroll_Bool = false;

      if (qualifiesForMealDeduction === true) {
        if (entry['missedMealBreak'] === true) {
          mealDeductionCancelled = true;
        } else {
          mealDeductionMinutes = Math.min(roundedMinutes, rules['meal_deduction_minutes']);
        }
      }

      const payableShiftEndMs: Lib_TimeRules_ComputePersonPeriodPayroll_Number = Math.max(effStartMs, effEndMs - (mealDeductionMinutes * 60000));
      const startLocalDate: Lib_TimeRules_ComputePersonPeriodPayroll_Date = getLocalDateParts(new Date(rawStartMs), timeZone)['isoDate'];
      const endLocalDate: Lib_TimeRules_ComputePersonPeriodPayroll_Date = getLocalDateParts(new Date(rawEndMs), timeZone)['isoDate'];
      const startZoneAbbr: Lib_TimeRules_ComputePersonPeriodPayroll_String = getTimeZoneAbbreviation(entry['startAt'], timeZone);
      const endZoneAbbr: Lib_TimeRules_ComputePersonPeriodPayroll_String = getTimeZoneAbbreviation(entry['endAt'], timeZone);
      const showTimeZoneAbbr: Lib_TimeRules_ComputePersonPeriodPayroll_Bool = (
        isDstChangeDate(startLocalDate, timeZone) === true
        || isDstChangeDate(endLocalDate, timeZone) === true
        || startZoneAbbr !== endZoneAbbr
      );

      const inPeriodDateRange: Lib_TimeRules_ComputePersonPeriodPayroll_Bool = (
        (
          startLocalDate >= input['startDate']
          && startLocalDate <= input['endDate']
        )
        || (
          endLocalDate >= input['startDate']
          && endLocalDate <= input['endDate']
        )
        || entry['payPeriodId'] === input['payPeriodId']
      );

      if (showTimeZoneAbbr === true && inPeriodDateRange === true) {
        hasDstChangeNight = true;
      }

      const paidBreakBeforeMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = paidBreakBeforeByEntry.get(entry['id']) ?? 0;
      const unpaidBreakBeforeMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = unpaidBreakBeforeByEntry.get(entry['id']) ?? 0;
      const payableMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = Math.max(0, roundedMinutes - mealDeductionMinutes) + paidBreakBeforeMinutes;
      const breakdown: Lib_TimeRules_ComputePersonPeriodPayroll_Breakdown = {
        effectiveEndAt: new Date(effEndMs).toISOString(),
        effectiveStartAt: new Date(effStartMs).toISOString(),
        endZoneAbbr,
        mealDeductionCancelled,
        mealDeductionMinutes,
        paidBreakBeforeMinutes,
        payableMinutes,
        roundingDiffMinutes,
        showTimeZoneAbbr,
        startZoneAbbr,
        unpaidBreakBeforeMinutes,
      };

      entryBreakdowns.set(entry['id'], breakdown);

      allSlices.push(...sliceIntervalByWorkdays(
        effStartMs,
        payableShiftEndMs,
        rules['workweek_start_hour'],
        timeZone,
        entry['id'],
        roundingDiffMinutes,
      ));
    }

    for (const paidBreak of paidBreakIntervals) {
      allSlices.push(...sliceIntervalByWorkdays(
        paidBreak['startMs'],
        paidBreak['endMs'],
        rules['workweek_start_hour'],
        timeZone,
        paidBreak['entryId'],
        0,
      ));
    }
  }

  // Step 4: Build workweek timeline (including any 29 CFR 778.302 transition pairs) and split overtime.
  const timeline: Lib_TimeRules_ComputePersonPeriodPayroll_Timeline = buildWorkweekTimeline(
    versions,
    baseline,
    input['startDate'],
    input['endDate'],
    timeZone,
  );
  const weeks: Lib_TimeRules_ComputePersonPeriodPayroll_WeekSummariesList = [];
  let hasWeekStillOpen: Lib_TimeRules_ComputePersonPeriodPayroll_Bool = false;
  let hasWorkweekChanged: Lib_TimeRules_ComputePersonPeriodPayroll_Bool = false;

  for (const unit of timeline) {
    if (unit['kind'] === 'normal') {
      const weekSlices: Lib_TimeRules_ComputePersonPeriodPayroll_Slices = allSlices.filter((slice) => slice['startMs'] >= unit['week']['startMs'] && slice['startMs'] < unit['week']['endMs']);
      const allocated: Lib_TimeRules_ComputePersonPeriodPayroll_Allocated = allocateWeekOvertime(
        weekSlices,
        unit['week']['rules']['weekly_overtime_hours'] * 60,
        input['overtimeEligible'],
      );
      const dstHours: Lib_TimeRules_ComputePersonPeriodPayroll_NullableNumber = (unit['week']['durationHours'] === 168) ? null : unit['week']['durationHours'];
      const summary: Lib_TimeRules_ComputePersonPeriodPayroll_WeekResult = summarizePeriodWeek({
        allocated: allocated['allocated'],
        dstWeekHours: dstHours,
        effectiveEndDate: unit['week']['weekEndDate'],
        effectiveStartDate: unit['week']['weekStartDate'],
        nonWorkedEntries,
        periodEndDate: input['endDate'],
        periodEntries,
        periodStartDate: input['startDate'],
        transitionComparison: null,
        weekEndDate: unit['week']['weekEndDate'],
        weekStartDate: unit['week']['weekStartDate'],
        workweekChanged: false,
      });

      if (summary !== undefined) {
        if (summary['weekStillOpen'] === true) {
          hasWeekStillOpen = true;
        }

        if (summary['dstWeekHours'] !== null) {
          hasDstChangeNight = true;
        }

        weeks.push(summary);
      }

      continue;
    }

    const transitionOutcome: Lib_TimeRules_ComputePersonPeriodPayroll_TransitionOutcome = solveTransitionPair(
      allSlices,
      unit['oldWeek'],
      unit['newWeek'],
      input['overtimeEligible'],
    );
    const oldDstHours: Lib_TimeRules_ComputePersonPeriodPayroll_NullableNumber = (unit['oldWeek']['durationHours'] === 168) ? null : unit['oldWeek']['durationHours'];
    const newDstHours: Lib_TimeRules_ComputePersonPeriodPayroll_NullableNumber = (unit['newWeek']['durationHours'] === 168) ? null : unit['newWeek']['durationHours'];
    const oldSummary: Lib_TimeRules_ComputePersonPeriodPayroll_WeekResult = summarizePeriodWeek({
      allocated: transitionOutcome['oldAllocated'],
      dstWeekHours: oldDstHours,
      effectiveEndDate: transitionOutcome['oldEffectiveEndDate'],
      effectiveStartDate: unit['oldWeek']['weekStartDate'],
      nonWorkedEntries,
      periodEndDate: input['endDate'],
      periodEntries,
      periodStartDate: input['startDate'],
      transitionComparison: transitionOutcome['comparison'],
      weekEndDate: unit['oldWeek']['weekEndDate'],
      weekStartDate: unit['oldWeek']['weekStartDate'],
      workweekChanged: true,
    });
    const newSummary: Lib_TimeRules_ComputePersonPeriodPayroll_WeekResult = summarizePeriodWeek({
      allocated: transitionOutcome['newAllocated'],
      dstWeekHours: newDstHours,
      effectiveEndDate: unit['newWeek']['weekEndDate'],
      effectiveStartDate: transitionOutcome['newEffectiveStartDate'],
      nonWorkedEntries,
      periodEndDate: input['endDate'],
      periodEntries,
      periodStartDate: input['startDate'],
      transitionComparison: transitionOutcome['comparison'],
      weekEndDate: unit['newWeek']['weekEndDate'],
      weekStartDate: unit['newWeek']['weekStartDate'],
      workweekChanged: true,
    });

    if (oldSummary !== undefined) {
      hasWorkweekChanged = true;

      if (oldSummary['weekStillOpen'] === true) {
        hasWeekStillOpen = true;
      }

      if (oldSummary['dstWeekHours'] !== null) {
        hasDstChangeNight = true;
      }

      weeks.push(oldSummary);
    }

    if (newSummary !== undefined) {
      hasWorkweekChanged = true;

      if (newSummary['weekStillOpen'] === true) {
        hasWeekStillOpen = true;
      }

      if (newSummary['dstWeekHours'] !== null) {
        hasDstChangeNight = true;
      }

      weeks.push(newSummary);
    }
  }

  let totalHolidayMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = 0;
  let totalPtoMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = 0;
  let totalRegularMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = 0;
  let totalRoundingDiffMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = 0;
  let totalSickMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = 0;
  let totalAllMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = 0;
  let totalWeeklyOvertimeMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = 0;
  let totalWorkedMinutes: Lib_TimeRules_ComputePersonPeriodPayroll_Number = 0;

  const dailyAllocations: Lib_TimeRules_ComputePersonPeriodPayroll_DailyAllocationsList = [];

  for (const week of weeks) {
    totalRegularMinutes += week['totals']['regularMinutes'];
    totalWeeklyOvertimeMinutes += week['totals']['weeklyOvertimeMinutes'];
    totalWorkedMinutes += week['totals']['workedMinutes'];
    totalPtoMinutes += week['totals']['ptoMinutes'];
    totalSickMinutes += week['totals']['sickMinutes'];
    totalHolidayMinutes += week['totals']['holidayMinutes'];
    totalAllMinutes += week['totals']['totalMinutes'];
    totalRoundingDiffMinutes += week['totals']['roundingDiffMinutes'];

    dailyAllocations.push(...week['dailyAllocations']);
  }

  const periodTotals: Lib_TimeRules_ComputePersonPeriodPayroll_PeriodTotals = {
    holidayMinutes: totalHolidayMinutes,
    ptoMinutes: totalPtoMinutes,
    regularMinutes: totalRegularMinutes,
    roundingDiffMinutes: totalRoundingDiffMinutes,
    sickMinutes: totalSickMinutes,
    totalMinutes: totalAllMinutes,
    weeklyOvertimeMinutes: totalWeeklyOvertimeMinutes,
    workedMinutes: totalWorkedMinutes,
  };

  return {
    dailyAllocations,
    entryBreakdowns,
    hasDstChangeNight,
    hasWeekStillOpen,
    hasWorkweekChanged,
    totals: periodTotals,
    weeks,
  };
}

/**
 * Lib - Time Rules - Compute Workweek Worked Minutes.
 *
 * Computes live worked minutes for one person in the active workweek (using
 * dated time rules for closed shifts plus live elapsed minutes for today's
 * active open shift) to drive Today's Near overtime badge accurately.
 *
 * @param {Lib_TimeRules_ComputeWorkweekWorkedMinutes_Records}  records  - Records.
 * @param {Lib_TimeRules_ComputeWorkweekWorkedMinutes_PersonId} personId - Person id.
 * @param {Lib_TimeRules_ComputeWorkweekWorkedMinutes_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_TimeRules_ComputeWorkweekWorkedMinutes_Returns}
 *
 * @since 1.0.0
 */
export function computeWorkweekWorkedMinutes(records: Lib_TimeRules_ComputeWorkweekWorkedMinutes_Records, personId: Lib_TimeRules_ComputeWorkweekWorkedMinutes_PersonId, clock: Lib_TimeRules_ComputeWorkweekWorkedMinutes_Clock = systemClock): Lib_TimeRules_ComputeWorkweekWorkedMinutes_Returns {
  const settings: Lib_TimeRules_ComputeWorkweekWorkedMinutes_Settings = getAllSettings(records);
  const timeZone: Lib_TimeRules_ComputeWorkweekWorkedMinutes_TimeZone = settings['time_zone'] ?? 'UTC';
  const now: Lib_TimeRules_ComputeWorkweekWorkedMinutes_Now = clock.now();
  const rules: Lib_TimeRules_ComputeWorkweekWorkedMinutes_Rules = getEffectiveRulesAt(records, now.toISOString(), settings);
  const todayDate: Lib_TimeRules_ComputeWorkweekWorkedMinutes_Date = getWorkdayDateForInstant(now, rules['workweek_start_hour'], timeZone);
  const weekStartDate: Lib_TimeRules_ComputeWorkweekWorkedMinutes_Date = getWorkweekStartDate(todayDate, rules['workweek_start_day']);
  const bounds: Lib_TimeRules_ComputeWorkweekWorkedMinutes_Bounds = getWorkweekBoundsUtc(weekStartDate, rules['workweek_start_hour'], timeZone);
  const payroll: Lib_TimeRules_ComputeWorkweekWorkedMinutes_Payroll = computePersonPeriodPayroll(records, {
    endDate: bounds['weekEndDate'],
    now,
    overtimeEligible: true,
    payPeriodId: -1,
    personId,
    startDate: weekStartDate,
  });
  let totalMinutes: Lib_TimeRules_ComputeWorkweekWorkedMinutes_Minutes = payroll['totals']['workedMinutes'];
  const openRow: Lib_TimeRules_ComputeWorkweekWorkedMinutes_OpenRow = records.get(
    'SELECT start_at FROM time_entries WHERE person_id = ? AND work_date = ? AND status = \'active\' AND start_at IS NOT NULL AND end_at IS NULL ORDER BY start_at DESC LIMIT 1;',
    [
      personId,
      todayDate,
    ],
  );

  if (openRow !== undefined && typeof openRow['start_at'] === 'string') {
    const elapsedMinutes: Lib_TimeRules_ComputeWorkweekWorkedMinutes_Minutes = Math.max(0, Math.floor((now.getTime() - Date.parse(openRow['start_at'])) / 60000));

    totalMinutes += elapsedMinutes;
  }

  return totalMinutes;
}

/**
 * Lib - Time Rules - Extract Rule Snapshot.
 *
 * Reads the nine dated time-rule fields from the full app settings object into
 * a validated Shared_RuleSnapshot baseline.
 *
 * @param {Lib_TimeRules_ExtractRuleSnapshot_Settings} settings - Settings.
 *
 * @returns {Lib_TimeRules_ExtractRuleSnapshot_Returns}
 *
 * @since 1.0.0
 */
export function extractRuleSnapshot(settings: Lib_TimeRules_ExtractRuleSnapshot_Settings): Lib_TimeRules_ExtractRuleSnapshot_Returns {
  return {
    meal_deduction_enabled: settings['meal_deduction_enabled'],
    meal_deduction_minutes: settings['meal_deduction_minutes'],
    meal_deduction_threshold_hours: settings['meal_deduction_threshold_hours'],
    paid_short_break_minutes: settings['paid_short_break_minutes'],
    rounding_minutes: settings['rounding_minutes'],
    short_meal_break_upper_minutes: settings['short_meal_break_upper_minutes'],
    weekly_overtime_hours: settings['weekly_overtime_hours'],
    workweek_start_day: settings['workweek_start_day'],
    workweek_start_hour: settings['workweek_start_hour'],
  };
}

/**
 * Lib - Time Rules - Get Effective Rules At.
 *
 * Resolves the dated time rules effective at a given UTC ISO instant from
 * rule_versions, falling back to current app settings when none are stored.
 *
 * @param {Lib_TimeRules_GetEffectiveRulesAt_Records}    records    - Records.
 * @param {Lib_TimeRules_GetEffectiveRulesAt_InstantIso} instantIso - Instant iso.
 * @param {Lib_TimeRules_GetEffectiveRulesAt_Settings}   [settings] - Settings.
 *
 * @returns {Lib_TimeRules_GetEffectiveRulesAt_Returns}
 *
 * @since 1.0.0
 */
export function getEffectiveRulesAt(records: Lib_TimeRules_GetEffectiveRulesAt_Records, instantIso: Lib_TimeRules_GetEffectiveRulesAt_InstantIso, settings?: Lib_TimeRules_GetEffectiveRulesAt_Settings): Lib_TimeRules_GetEffectiveRulesAt_Returns {
  const resolvedSettings: Lib_TimeRules_GetEffectiveRulesAt_SettingsResolved = settings ?? getAllSettings(records);
  const timeZone: Lib_TimeRules_GetEffectiveRulesAt_TimeZone = resolvedSettings['time_zone'] ?? 'UTC';
  const versions: Lib_TimeRules_GetEffectiveRulesAt_Versions = listRuleVersions(records, timeZone);

  return resolveRulesFromList(versions, instantIso, extractRuleSnapshot(resolvedSettings));
}

/**
 * Lib - Time Rules - Get Next Workweek Start Date.
 *
 * Finds the earliest YYYY-MM-DD date matching workweekStartDay whose local
 * wall-clock start hour lies strictly in the future relative to now.
 *
 * @param {Lib_TimeRules_GetNextWorkweekStartDate_Now}               now               - Now.
 * @param {Lib_TimeRules_GetNextWorkweekStartDate_WorkweekStartDay}  workweekStartDay  - Workweek start day.
 * @param {Lib_TimeRules_GetNextWorkweekStartDate_WorkweekStartHour} workweekStartHour - Workweek start hour.
 * @param {Lib_TimeRules_GetNextWorkweekStartDate_TimeZone}          timeZone          - Time zone.
 *
 * @returns {Lib_TimeRules_GetNextWorkweekStartDate_Returns}
 *
 * @since 1.0.0
 */
export function getNextWorkweekStartDate(now: Lib_TimeRules_GetNextWorkweekStartDate_Now, workweekStartDay: Lib_TimeRules_GetNextWorkweekStartDate_WorkweekStartDay, workweekStartHour: Lib_TimeRules_GetNextWorkweekStartDate_WorkweekStartHour, timeZone: Lib_TimeRules_GetNextWorkweekStartDate_TimeZone): Lib_TimeRules_GetNextWorkweekStartDate_Returns {
  let candidateDate: Lib_TimeRules_GetNextWorkweekStartDate_Date = getLocalDateParts(now, timeZone)['isoDate'];

  for (let offset = 0; offset < 14; offset += 1) {
    const parts: Lib_TimeRules_GetNextWorkweekStartDate_Parts = candidateDate.split('-');
    const utcDate: Lib_TimeRules_GetNextWorkweekStartDate_UtcDate = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));

    if (utcDate.getUTCDay() === workweekStartDay) {
      const candidateIso: Lib_TimeRules_GetNextWorkweekStartDate_CandidateIso = localDateTimeToUtcIso(
        candidateDate,
        `${String(workweekStartHour).padStart(2, '0')}:00`,
        timeZone,
      );

      if (Date.parse(candidateIso) > now.getTime()) {
        return candidateDate;
      }
    }

    candidateDate = addCalendarDays(candidateDate, 1);
  }

  return candidateDate;
}

/**
 * Lib - Time Rules - List Rule Versions.
 *
 * Loads every immutable rule_versions row ordered chronologically by
 * effective_from and id, pairing each parsed rule snapshot with its local date.
 *
 * @param {Lib_TimeRules_ListRuleVersions_Records}  records    - Records.
 * @param {Lib_TimeRules_ListRuleVersions_TimeZone} [timeZone] - Time zone.
 *
 * @returns {Lib_TimeRules_ListRuleVersions_Returns}
 *
 * @since 1.0.0
 */
export function listRuleVersions(records: Lib_TimeRules_ListRuleVersions_Records, timeZone?: Lib_TimeRules_ListRuleVersions_TimeZone): Lib_TimeRules_ListRuleVersions_Returns {
  const zone: Lib_TimeRules_ListRuleVersions_Zone = (
    timeZone
    ?? getAllSettings(records)['time_zone']
    ?? 'UTC'
  );
  const rows: Lib_TimeRules_ListRuleVersions_Rows = records.all(
    'SELECT id, effective_from, rules_json, reason, published_by FROM rule_versions ORDER BY effective_from ASC, id ASC;',
    [],
  );

  return rows.map((row) => {
    const parsed: Lib_TimeRules_ListRuleVersions_Parsed = ruleSnapshotSchema.parse(JSON.parse(String(row['rules_json']))) as Lib_TimeRules_ListRuleVersions_Parsed;
    const effectiveFrom: Lib_TimeRules_ListRuleVersions_EffectiveFrom = String(row['effective_from']);
    const effectiveDate: Lib_TimeRules_ListRuleVersions_EffectiveDate = (effectiveFrom.startsWith('1970-01-01') === true) ? '1970-01-01' : getLocalDateParts(new Date(effectiveFrom), zone)['isoDate'];

    return {
      effectiveDate,
      effectiveFrom,
      id: Number(row['id']),
      publishedBy: Number(row['published_by']),
      reason: (typeof row['reason'] === 'string') ? row['reason'] : null,
      rules: parsed,
    };
  });
}

/**
 * Lib - Time Rules - Round Timestamp Nearest Minutes.
 *
 * Rounds one UTC millisecond timestamp to the nearest 5, 6, or 15 local
 * wall-clock minutes (half-up, neutral on its face) for outer workday punches.
 *
 * @param {Lib_TimeRules_RoundTimestampNearestMinutes_UtcMs}       utcMs       - Utc ms.
 * @param {Lib_TimeRules_RoundTimestampNearestMinutes_StepMinutes} stepMinutes - Step minutes.
 * @param {Lib_TimeRules_RoundTimestampNearestMinutes_TimeZone}    timeZone    - Time zone.
 *
 * @returns {Lib_TimeRules_RoundTimestampNearestMinutes_Returns}
 *
 * @since 1.0.0
 */
export function roundTimestampNearestMinutes(utcMs: Lib_TimeRules_RoundTimestampNearestMinutes_UtcMs, stepMinutes: Lib_TimeRules_RoundTimestampNearestMinutes_StepMinutes, timeZone: Lib_TimeRules_RoundTimestampNearestMinutes_TimeZone): Lib_TimeRules_RoundTimestampNearestMinutes_Returns {
  if (stepMinutes === 0) {
    return utcMs;
  }

  const localParts: Lib_TimeRules_RoundTimestampNearestMinutes_LocalParts = getLocalDateParts(new Date(utcMs), timeZone);
  const localMidnightMs: Lib_TimeRules_RoundTimestampNearestMinutes_LocalMidnightMs = Date.parse(localDateTimeToUtcIso(localParts['isoDate'], '00:00', timeZone));
  const stepMs: Lib_TimeRules_RoundTimestampNearestMinutes_StepMs = stepMinutes * 60000;
  const elapsedMs: Lib_TimeRules_RoundTimestampNearestMinutes_ElapsedMs = utcMs - localMidnightMs;
  const remainderMs: Lib_TimeRules_RoundTimestampNearestMinutes_RemainderMs = ((elapsedMs % stepMs) + stepMs) % stepMs;

  if (remainderMs >= stepMs / 2) {
    return utcMs + (stepMs - remainderMs);
  }

  return utcMs - remainderMs;
}

/**
 * Lib - Time Rules - Schedule Rule Version.
 *
 * Validates a future dated time-rule or workweek-start change, captures an
 * initial baseline snapshot on first change so past weeks never change, writes
 * the immutable rule_versions row, and logs a rule_change entry in History.
 *
 * @param {Lib_TimeRules_ScheduleRuleVersion_Records} records - Records.
 * @param {Lib_TimeRules_ScheduleRuleVersion_Input}   input   - Input.
 * @param {Lib_TimeRules_ScheduleRuleVersion_Context} context - Context.
 *
 * @returns {Lib_TimeRules_ScheduleRuleVersion_Returns}
 *
 * @since 1.0.0
 */
export function scheduleRuleVersion(records: Lib_TimeRules_ScheduleRuleVersion_Records, input: Lib_TimeRules_ScheduleRuleVersion_Input, context: Lib_TimeRules_ScheduleRuleVersion_Context): Lib_TimeRules_ScheduleRuleVersion_Returns {
  const clock: Lib_TimeRules_ScheduleRuleVersion_Clock = context['clock'] ?? systemClock;
  const now: Lib_TimeRules_ScheduleRuleVersion_Now = clock.now();
  const nowIso: Lib_TimeRules_ScheduleRuleVersion_NowIso = now.toISOString();

  return records.transaction(() => {
    const settings: Lib_TimeRules_ScheduleRuleVersion_Settings = getAllSettings(records);
    const timeZone: Lib_TimeRules_ScheduleRuleVersion_TimeZone = settings['time_zone'] ?? 'UTC';
    const existing: Lib_TimeRules_ScheduleRuleVersion_Existing = listRuleVersions(records, timeZone);
    const lastExisting: Lib_TimeRules_ScheduleRuleVersion_VersionMaybe = existing[existing.length - 1];
    const latestRules: Lib_TimeRules_ScheduleRuleVersion_LatestRules = (lastExisting !== undefined) ? lastExisting['rules'] : extractRuleSnapshot(settings);
    const mergedCandidate: Lib_TimeRules_ScheduleRuleVersion_MergedCandidate = { ...latestRules };

    for (const key of Object.keys(input['patch'])) {
      const value: Lib_TimeRules_ScheduleRuleVersion_PatchValue = Reflect.get(input['patch'], key);

      if (value !== undefined) {
        Reflect.set(mergedCandidate, key, value);
      }
    }

    const nextRules: Lib_TimeRules_ScheduleRuleVersion_NextRules = ruleSnapshotSchema.parse(mergedCandidate) as Lib_TimeRules_ScheduleRuleVersion_NextRules;

    if (nextRules['short_meal_break_upper_minutes'] < nextRules['paid_short_break_minutes']) {
      throw new Error('Short meal break upper limit cannot be lower than paid short breaks.');
    }

    const workweekChanged: Lib_TimeRules_ScheduleRuleVersion_Bool = (
      nextRules['workweek_start_day'] !== latestRules['workweek_start_day']
      || nextRules['workweek_start_hour'] !== latestRules['workweek_start_hour']
    );
    const reason: Lib_TimeRules_ScheduleRuleVersion_Reason = (typeof input['reason'] === 'string' && input['reason'].trim() !== '') ? input['reason'].trim() : null;

    if (workweekChanged === true && reason === null) {
      throw new Error('Enter a written reason when changing the workweek start.');
    }

    let effectiveDate: Lib_TimeRules_ScheduleRuleVersion_Date = '';

    const referenceNow: Lib_TimeRules_ScheduleRuleVersion_Now = (
      lastExisting !== undefined
      && Date.parse(lastExisting['effectiveFrom']) > now.getTime()
    ) ? new Date(Date.parse(lastExisting['effectiveFrom'])) : now;

    if (input['effectiveDate'] !== undefined && input['effectiveDate'].trim() !== '') {
      effectiveDate = input['effectiveDate'].trim();

      if (isIsoDateString(effectiveDate) === false) {
        throw new Error('Use YYYY-MM-DD date format.');
      }

      const parts: Lib_TimeRules_ScheduleRuleVersion_Parts = effectiveDate.split('-');
      const weekday: Lib_TimeRules_ScheduleRuleVersion_Weekday = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))).getUTCDay();

      if (weekday !== nextRules['workweek_start_day']) {
        throw new Error('Choose a start date that matches the selected workweek start day.');
      }
    } else {
      effectiveDate = getNextWorkweekStartDate(referenceNow, nextRules['workweek_start_day'], nextRules['workweek_start_hour'], timeZone);
    }

    const effectiveFrom: Lib_TimeRules_ScheduleRuleVersion_EffectiveFrom = localDateTimeToUtcIso(
      effectiveDate,
      `${String(nextRules['workweek_start_hour']).padStart(2, '0')}:00`,
      timeZone,
    );

    if (Date.parse(effectiveFrom) <= now.getTime()) {
      throw new Error('Choose a future workweek start date. Rule changes cannot be backdated.');
    }

    if (
      lastExisting !== undefined
      && Date.parse(lastExisting['effectiveFrom']) > now.getTime()
      && Date.parse(effectiveFrom) <= Date.parse(lastExisting['effectiveFrom'])
    ) {
      throw new Error('Choose a workweek start date after the latest scheduled rule change.');
    }

    if (workweekChanged === true) {
      for (let index = 1; index < existing.length; index += 1) {
        const prior: Lib_TimeRules_ScheduleRuleVersion_VersionMaybe = existing[index];
        const beforePrior: Lib_TimeRules_ScheduleRuleVersion_VersionMaybe = existing[index - 1];

        if (prior === undefined || beforePrior === undefined) {
          continue;
        }

        const priorMovedWorkweek: Lib_TimeRules_ScheduleRuleVersion_Bool = (
          prior['rules']['workweek_start_day'] !== beforePrior['rules']['workweek_start_day']
          || prior['rules']['workweek_start_hour'] !== beforePrior['rules']['workweek_start_hour']
        );

        if (
          priorMovedWorkweek === true
          && Math.abs(Date.parse(effectiveFrom) - Date.parse(prior['effectiveFrom'])) < 7 * 86400000
        ) {
          throw new Error('Choose a start date at least 7 days away from an existing workweek start change.');
        }
      }
    }

    const duplicateRow: Lib_TimeRules_ScheduleRuleVersion_DuplicateRow = records.get(
      'SELECT id FROM rule_versions WHERE effective_from = ? LIMIT 1;',
      [effectiveFrom],
    );

    if (duplicateRow !== undefined) {
      throw new Error(`A time rule change is already scheduled for ${effectiveDate}. Choose a later workweek start date.`);
    }

    if (existing.length === 0) {
      records.run(
        'INSERT INTO rule_versions (effective_from, rules_json, reason, published_by) VALUES (?, ?, ?, ?);',
        [
          '1970-01-01T00:00:00.000Z',
          JSON.stringify(extractRuleSnapshot(settings)),
          'Initial time rules baseline',
          context['actorId'],
        ],
      );
    }

    const inserted: Lib_TimeRules_ScheduleRuleVersion_Inserted = records.run(
      'INSERT INTO rule_versions (effective_from, rules_json, reason, published_by) VALUES (?, ?, ?, ?);',
      [
        effectiveFrom,
        JSON.stringify(nextRules),
        reason,
        context['actorId'],
      ],
    );
    const versionId: Lib_TimeRules_ScheduleRuleVersion_Number = Number(inserted['lastInsertRowid']);
    const correlationId: Lib_TimeRules_ScheduleRuleVersion_CorrelationId = randomUUID();

    if (settings['near_overtime_hours'] > nextRules['weekly_overtime_hours']) {
      records.run('INSERT OR REPLACE INTO settings (key, value_json) VALUES (?, ?);', [
        'near_overtime_hours',
        JSON.stringify(nextRules['weekly_overtime_hours']),
      ]);

      appendHistory(records, {
        action: 'setting_change',
        actorId: context['actorId'],
        actorLabel: context['actorLabel'],
        actorType: 'person',
        correlationId,
        entityId: 'near_overtime_hours',
        entityType: 'setting',
        fieldName: 'near_overtime_hours',
        newValue: JSON.stringify(nextRules['weekly_overtime_hours']),
        occurredAt: nowIso,
        oldValue: JSON.stringify(settings['near_overtime_hours']),
        summary: 'Adjusted near-overtime threshold to match updated weekly overtime limit.',
      });
    }

    appendHistory(records, {
      action: 'rule_change',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      correlationId,
      entityId: String(versionId),
      entityType: 'rule_version',
      metadataJson: JSON.stringify({
        effectiveDate,
        effectiveFrom,
        workweekChanged,
      }),
      newValue: JSON.stringify(nextRules),
      occurredAt: nowIso,
      oldValue: JSON.stringify(latestRules),
      reasonNote: reason ?? undefined,
      summary: (workweekChanged === true) ? `Scheduled workweek start change effective ${effectiveDate}.` : `Scheduled time rules update effective ${effectiveDate}.`,
    });

    return {
      effectiveDate,
      effectiveFrom,
      id: versionId,
      publishedBy: context['actorId'],
      reason,
      rules: nextRules,
    };
  });
}

/**
 * Lib - Time Rules - Sync Open Shift Flags.
 *
 * Ensures every active open shift from an earlier workday or older than
 * missing_clock_out_hours has an open missing_clock_out review item.
 *
 * @param {Lib_TimeRules_SyncOpenShiftFlags_Records} records - Records.
 * @param {Lib_TimeRules_SyncOpenShiftFlags_Clock}   [clock] - Clock.
 *
 * @returns {Lib_TimeRules_SyncOpenShiftFlags_Returns}
 *
 * @since 1.0.0
 */
export function syncOpenShiftFlags(records: Lib_TimeRules_SyncOpenShiftFlags_Records, clock: Lib_TimeRules_SyncOpenShiftFlags_Clock = systemClock): Lib_TimeRules_SyncOpenShiftFlags_Returns {
  const settings: Lib_TimeRules_SyncOpenShiftFlags_Settings = getAllSettings(records);
  const now: Lib_TimeRules_SyncOpenShiftFlags_Now = clock.now();
  const nowIso: Lib_TimeRules_SyncOpenShiftFlags_NowIso = now.toISOString();
  const timeZone: Lib_TimeRules_SyncOpenShiftFlags_TimeZone = settings['time_zone'] ?? 'UTC';
  const rules: Lib_TimeRules_SyncOpenShiftFlags_Rules = getEffectiveRulesAt(records, nowIso, settings);
  const todayDate: Lib_TimeRules_SyncOpenShiftFlags_TodayDate = getWorkdayDateForInstant(now, rules['workweek_start_hour'], timeZone);
  const thresholdMs: Lib_TimeRules_SyncOpenShiftFlags_ThresholdMs = Number(settings['missing_clock_out_hours']) * 3600000;
  const openRows: Lib_TimeRules_SyncOpenShiftFlags_OpenRows = records.all(
    'SELECT id, person_id, work_date, start_at FROM time_entries WHERE status = \'active\' AND start_at IS NOT NULL AND end_at IS NULL;',
    [],
  );

  for (const row of openRows) {
    const elapsedMs: Lib_TimeRules_SyncOpenShiftFlags_ElapsedMs = now.getTime() - Date.parse(String(row['start_at']));

    if (String(row['work_date']) >= todayDate && elapsedMs < thresholdMs) {
      continue;
    }

    const entryId: Lib_TimeRules_SyncOpenShiftFlags_EntryId = Number(row['id']);
    const existing: Lib_TimeRules_SyncOpenShiftFlags_Existing = records.get(
      'SELECT id FROM review_items WHERE kind = \'missing_clock_out\' AND time_entry_id = ? AND state = \'open\' LIMIT 1;',
      [entryId],
    );

    if (existing === undefined) {
      records.run(
        'INSERT INTO review_items (kind, person_id, time_entry_id, raised_at, state) VALUES (\'missing_clock_out\', ?, ?, ?, \'open\');',
        [
          Number(row['person_id']),
          entryId,
          nowIso,
        ],
      );
    }
  }

  return;
}

/**
 * Lib - Time Rules - Sync Short Meal Break Flags.
 *
 * Detects unpaid gaps strictly between paid_short_break_minutes and
 * short_meal_break_upper_minutes across open pay periods and resolves stale
 * open break flags when edits move a gap outside the window.
 *
 * @param {Lib_TimeRules_SyncShortMealBreakFlags_Records} records - Records.
 * @param {Lib_TimeRules_SyncShortMealBreakFlags_Clock}   [clock] - Clock.
 *
 * @returns {Lib_TimeRules_SyncShortMealBreakFlags_Returns}
 *
 * @since 1.0.0
 */
export function syncShortMealBreakFlags(records: Lib_TimeRules_SyncShortMealBreakFlags_Records, clock: Lib_TimeRules_SyncShortMealBreakFlags_Clock = systemClock): Lib_TimeRules_SyncShortMealBreakFlags_Returns {
  const settings: Lib_TimeRules_SyncShortMealBreakFlags_Settings = getAllSettings(records);
  const timeZone: Lib_TimeRules_SyncShortMealBreakFlags_TimeZone = settings['time_zone'] ?? 'UTC';
  const baseline: Lib_TimeRules_SyncShortMealBreakFlags_Baseline = extractRuleSnapshot(settings);
  const versions: Lib_TimeRules_SyncShortMealBreakFlags_Versions = listRuleVersions(records, timeZone);
  const nowIso: Lib_TimeRules_SyncShortMealBreakFlags_NowIso = clock.now().toISOString();
  const entryRows: Lib_TimeRules_SyncShortMealBreakFlags_Rows = records.all(
    'SELECT te.id, te.person_id, te.pay_period_id, te.type, te.work_date, te.start_at, te.end_at, te.minutes, te.start_punch_id, te.end_punch_id, te.missed_meal_break, te.site_name, te.note, te.origin, te.status FROM time_entries AS te INNER JOIN pay_periods AS pp ON pp.id = te.pay_period_id WHERE pp.state = \'open\' AND te.status = \'active\' AND te.start_at IS NOT NULL ORDER BY te.person_id ASC, te.work_date ASC, te.start_at ASC, te.id ASC;',
    [],
  );
  const entriesByDay: Lib_TimeRules_SyncShortMealBreakFlags_EntriesByDay = new Map();

  for (const row of entryRows) {
    const entry: Lib_TimeRules_SyncShortMealBreakFlags_Entry = mapRawEntryRow(row);
    const key: Lib_TimeRules_SyncShortMealBreakFlags_Key = `${String(entry['personId'])}:${entry['workDate']}`;
    const list: Lib_TimeRules_SyncShortMealBreakFlags_Entries = entriesByDay.get(key) ?? [];

    list.push(entry);

    entriesByDay.set(key, list);
  }

  const activePairs: Lib_TimeRules_SyncShortMealBreakFlags_ActivePairs = new Set();

  for (const dayEntries of entriesByDay.values()) {
    if (dayEntries.length < 2) {
      continue;
    }

    const first: Lib_TimeRules_SyncShortMealBreakFlags_EntryMaybe = dayEntries[0];

    if (first === undefined || first['startAt'] === null) {
      continue;
    }

    const rules: Lib_TimeRules_SyncShortMealBreakFlags_Rules = resolveRulesFromList(versions, first['startAt'], baseline);

    if (rules['short_meal_break_upper_minutes'] <= rules['paid_short_break_minutes']) {
      continue;
    }

    for (let index = 1; index < dayEntries.length; index += 1) {
      const prev: Lib_TimeRules_SyncShortMealBreakFlags_EntryMaybe = dayEntries[index - 1];
      const curr: Lib_TimeRules_SyncShortMealBreakFlags_EntryMaybe = dayEntries[index];

      if (
        prev === undefined
        || curr === undefined
        || prev['endAt'] === null
        || curr['startAt'] === null
      ) {
        continue;
      }

      const gapMinutes: Lib_TimeRules_SyncShortMealBreakFlags_Number = Math.floor((Date.parse(curr['startAt']) - Date.parse(prev['endAt'])) / 60000);

      if (
        gapMinutes > rules['paid_short_break_minutes']
        && gapMinutes < rules['short_meal_break_upper_minutes']
      ) {
        const pairKey: Lib_TimeRules_SyncShortMealBreakFlags_Key = `${String(prev['id'])}:${String(curr['id'])}`;

        activePairs.add(pairKey);

        const existing: Lib_TimeRules_SyncShortMealBreakFlags_RowMaybe = records.get(
          'SELECT id FROM review_items WHERE kind = \'short_meal_break\' AND gap_start_entry_id = ? AND time_entry_id = ? AND state IN (\'open\', \'accepted\') LIMIT 1;',
          [
            prev['id'],
            curr['id'],
          ],
        );

        if (existing === undefined) {
          records.run(
            'INSERT INTO review_items (kind, person_id, time_entry_id, gap_start_entry_id, raised_at, state) VALUES (\'short_meal_break\', ?, ?, ?, ?, \'open\');',
            [
              curr['personId'],
              curr['id'],
              prev['id'],
              nowIso,
            ],
          );
        }
      }
    }
  }

  const openBreakRows: Lib_TimeRules_SyncShortMealBreakFlags_Rows = records.all(
    'SELECT r.id, r.gap_start_entry_id, r.time_entry_id FROM review_items AS r LEFT JOIN time_entries AS te ON te.id = r.time_entry_id LEFT JOIN pay_periods AS pp ON pp.id = te.pay_period_id WHERE r.kind = \'short_meal_break\' AND r.state = \'open\' AND (pp.state IS NULL OR pp.state = \'open\');',
    [],
  );

  for (const row of openBreakRows) {
    const pairKey: Lib_TimeRules_SyncShortMealBreakFlags_Key = `${String(row['gap_start_entry_id'] ?? '')}:${String(row['time_entry_id'] ?? '')}`;

    if (activePairs.has(pairKey) === false) {
      records.run('UPDATE review_items SET state = \'resolved\' WHERE id = ?;', [Number(row['id'])]);
    }
  }

  return;
}

/**
 * Lib - Time Rules - Allocate Week Overtime.
 *
 * Splits one workweek's chronologically ordered worked slices into Regular
 * and Weekly overtime minutes after the configured weekly threshold.
 *
 * @param {Lib_TimeRules_AllocateWeekOvertime_Slices}           slices           - Slices.
 * @param {Lib_TimeRules_AllocateWeekOvertime_ThresholdMinutes} thresholdMinutes - Threshold minutes.
 * @param {Lib_TimeRules_AllocateWeekOvertime_OvertimeEligible} overtimeEligible - Overtime eligible.
 *
 * @returns {Lib_TimeRules_AllocateWeekOvertime_Returns}
 *
 * @since 1.0.0
 */
function allocateWeekOvertime(slices: Lib_TimeRules_AllocateWeekOvertime_Slices, thresholdMinutes: Lib_TimeRules_AllocateWeekOvertime_ThresholdMinutes, overtimeEligible: Lib_TimeRules_AllocateWeekOvertime_OvertimeEligible): Lib_TimeRules_AllocateWeekOvertime_Returns {
  const sorted: Lib_TimeRules_AllocateWeekOvertime_Sorted = slices.slice().sort((left, right) => {
    if (left['startMs'] !== right['startMs']) {
      return left['startMs'] - right['startMs'];
    }

    return left['entryId'] - right['entryId'];
  });
  const allocated: Lib_TimeRules_AllocateWeekOvertime_AllocatedSlices = [];
  let cumulativeWorked: Lib_TimeRules_AllocateWeekOvertime_Count = 0;
  let totalRegular: Lib_TimeRules_AllocateWeekOvertime_Count = 0;
  let totalOvertime: Lib_TimeRules_AllocateWeekOvertime_Count = 0;

  for (const slice of sorted) {
    let regularMinutes: Lib_TimeRules_AllocateWeekOvertime_Count = slice['minutes'];
    let overtimeMinutes: Lib_TimeRules_AllocateWeekOvertime_Count = 0;

    if (overtimeEligible === true) {
      const remainingRegular: Lib_TimeRules_AllocateWeekOvertime_Count = Math.max(0, thresholdMinutes - cumulativeWorked);

      regularMinutes = Math.min(slice['minutes'], remainingRegular);
      overtimeMinutes = slice['minutes'] - regularMinutes;
    }

    cumulativeWorked += slice['minutes'];
    totalRegular += regularMinutes;
    totalOvertime += overtimeMinutes;

    allocated.push({
      overtimeMinutes,
      regularMinutes,
      slice,
    });
  }

  return {
    allocated,
    overtimeMinutes: totalOvertime,
    regularMinutes: totalRegular,
  };
}

/**
 * Lib - Time Rules - Build Workweek Timeline.
 *
 * Generates the ordered sequence of normal workweeks and 29 CFR 778.302
 * transition week pairs spanning a pay period's bounding date window.
 *
 * @param {Lib_TimeRules_BuildWorkweekTimeline_Versions}       versions       - Versions.
 * @param {Lib_TimeRules_BuildWorkweekTimeline_BaselineRules}  baselineRules  - Baseline rules.
 * @param {Lib_TimeRules_BuildWorkweekTimeline_RangeStartDate} rangeStartDate - Range start date.
 * @param {Lib_TimeRules_BuildWorkweekTimeline_RangeEndDate}   rangeEndDate   - Range end date.
 * @param {Lib_TimeRules_BuildWorkweekTimeline_TimeZone}       timeZone       - Time zone.
 *
 * @returns {Lib_TimeRules_BuildWorkweekTimeline_Returns}
 *
 * @since 1.0.0
 */
function buildWorkweekTimeline(versions: Lib_TimeRules_BuildWorkweekTimeline_Versions, baselineRules: Lib_TimeRules_BuildWorkweekTimeline_BaselineRules, rangeStartDate: Lib_TimeRules_BuildWorkweekTimeline_RangeStartDate, rangeEndDate: Lib_TimeRules_BuildWorkweekTimeline_RangeEndDate, timeZone: Lib_TimeRules_BuildWorkweekTimeline_TimeZone): Lib_TimeRules_BuildWorkweekTimeline_Returns {
  const transitions: Lib_TimeRules_BuildWorkweekTimeline_TransitionDefs = [];

  for (let index = 1; index < versions.length; index += 1) {
    const prevVersion: Lib_TimeRules_BuildWorkweekTimeline_VersionMaybe = versions[index - 1];
    const nextVersion: Lib_TimeRules_BuildWorkweekTimeline_VersionMaybe = versions[index];

    if (prevVersion === undefined || nextVersion === undefined) {
      continue;
    }

    if (
      prevVersion['rules']['workweek_start_day'] === nextVersion['rules']['workweek_start_day']
      && prevVersion['rules']['workweek_start_hour'] === nextVersion['rules']['workweek_start_hour']
    ) {
      continue;
    }

    const newStartMs: Lib_TimeRules_BuildWorkweekTimeline_Ms = Date.parse(nextVersion['effectiveFrom']);
    const workdayAtNew: Lib_TimeRules_BuildWorkweekTimeline_Date = getWorkdayDateForInstant(nextVersion['effectiveFrom'], prevVersion['rules']['workweek_start_hour'], timeZone);
    const oldWeekStartDate: Lib_TimeRules_BuildWorkweekTimeline_Date = getWorkweekStartDate(workdayAtNew, prevVersion['rules']['workweek_start_day']);
    const oldBounds: Lib_TimeRules_BuildWorkweekTimeline_Bounds = getWorkweekBoundsUtc(oldWeekStartDate, prevVersion['rules']['workweek_start_hour'], timeZone);
    const oldStartMs: Lib_TimeRules_BuildWorkweekTimeline_Ms = Date.parse(oldBounds['startUtcIso']);
    const oldEndMs: Lib_TimeRules_BuildWorkweekTimeline_Ms = Date.parse(oldBounds['endUtcIso']);

    if (oldStartMs < newStartMs && newStartMs < oldEndMs) {
      const newBounds: Lib_TimeRules_BuildWorkweekTimeline_Bounds = getWorkweekBoundsUtc(nextVersion['effectiveDate'], nextVersion['rules']['workweek_start_hour'], timeZone);

      transitions.push({
        newRules: nextVersion['rules'],
        newWeek: {
          durationHours: newBounds['durationHours'],
          endMs: Date.parse(newBounds['endUtcIso']),
          rules: nextVersion['rules'],
          startMs: Date.parse(newBounds['startUtcIso']),
          weekEndDate: newBounds['weekEndDate'],
          weekStartDate: nextVersion['effectiveDate'],
        },
        oldRules: prevVersion['rules'],
        oldWeek: {
          durationHours: oldBounds['durationHours'],
          endMs: oldEndMs,
          rules: resolveRulesFromList(versions, oldBounds['startUtcIso'], baselineRules),
          startMs: oldStartMs,
          weekEndDate: oldBounds['weekEndDate'],
          weekStartDate: oldWeekStartDate,
        },
      });
    }
  }

  const windowStartDate: Lib_TimeRules_BuildWorkweekTimeline_Date = addCalendarDays(rangeStartDate, -7);
  const windowEndDate: Lib_TimeRules_BuildWorkweekTimeline_Date = addCalendarDays(rangeEndDate, 7);
  const windowStartMs: Lib_TimeRules_BuildWorkweekTimeline_Ms = Date.parse(localDateTimeToUtcIso(windowStartDate, '00:00', timeZone));
  const windowEndMs: Lib_TimeRules_BuildWorkweekTimeline_Ms = Date.parse(localDateTimeToUtcIso(addCalendarDays(windowEndDate, 1), '00:00', timeZone));
  const relevantTransitions: Lib_TimeRules_BuildWorkweekTimeline_TransitionDefs = transitions.filter((item) => item['newWeek']['endMs'] > windowStartMs && item['oldWeek']['startMs'] < windowEndMs);
  const units: Lib_TimeRules_BuildWorkweekTimeline_Returns = [];
  const seen: Lib_TimeRules_BuildWorkweekTimeline_SeenKeys = new Set();

  if (relevantTransitions.length === 0) {
    const anchorRules: Lib_TimeRules_BuildWorkweekTimeline_Rules = resolveRulesFromList(
      versions,
      localDateTimeToUtcIso(rangeStartDate, '12:00', timeZone),
      baselineRules,
    );
    let cursorDate: Lib_TimeRules_BuildWorkweekTimeline_Date = getWorkweekStartDate(windowStartDate, anchorRules['workweek_start_day']);

    while (cursorDate <= windowEndDate) {
      const bounds: Lib_TimeRules_BuildWorkweekTimeline_Bounds = getWorkweekBoundsUtc(cursorDate, anchorRules['workweek_start_hour'], timeZone);
      const weekRules: Lib_TimeRules_BuildWorkweekTimeline_Rules = resolveRulesFromList(versions, bounds['startUtcIso'], baselineRules);
      const weekSpec: Lib_TimeRules_BuildWorkweekTimeline_WeekSpec = {
        durationHours: bounds['durationHours'],
        endMs: Date.parse(bounds['endUtcIso']),
        rules: weekRules,
        startMs: Date.parse(bounds['startUtcIso']),
        weekEndDate: bounds['weekEndDate'],
        weekStartDate: cursorDate,
      };

      units.push({
        kind: 'normal',
        week: weekSpec,
      });

      cursorDate = addCalendarDays(cursorDate, 7);
    }

    return units;
  }

  // Emit normal weeks before the first transition, each transition pair, and normal weeks between/after transitions.
  const firstTransition: Lib_TimeRules_BuildWorkweekTimeline_TransitionDefMaybe = relevantTransitions[0];

  if (firstTransition !== undefined) {
    const preWeeks: Lib_TimeRules_BuildWorkweekTimeline_Returns = [];
    let backDate: Lib_TimeRules_BuildWorkweekTimeline_Date = addCalendarDays(firstTransition['oldWeek']['weekStartDate'], -7);

    while (addCalendarDays(backDate, 6) >= windowStartDate) {
      const bounds: Lib_TimeRules_BuildWorkweekTimeline_Bounds = getWorkweekBoundsUtc(backDate, firstTransition['oldRules']['workweek_start_hour'], timeZone);
      const weekRules: Lib_TimeRules_BuildWorkweekTimeline_Rules = resolveRulesFromList(versions, bounds['startUtcIso'], baselineRules);

      preWeeks.unshift({
        kind: 'normal',
        week: {
          durationHours: bounds['durationHours'],
          endMs: Date.parse(bounds['endUtcIso']),
          rules: weekRules,
          startMs: Date.parse(bounds['startUtcIso']),
          weekEndDate: bounds['weekEndDate'],
          weekStartDate: backDate,
        },
      });

      backDate = addCalendarDays(backDate, -7);
    }

    units.push(...preWeeks);
  }

  for (let index = 0; index < relevantTransitions.length; index += 1) {
    const current: Lib_TimeRules_BuildWorkweekTimeline_TransitionDefMaybe = relevantTransitions[index];

    if (current === undefined) {
      continue;
    }

    const key: Lib_TimeRules_BuildWorkweekTimeline_Key = `tr:${current['oldWeek']['weekStartDate']}:${current['newWeek']['weekStartDate']}`;

    if (seen.has(key) === false) {
      seen.add(key);

      units.push({
        kind: 'transition',
        newWeek: current['newWeek'],
        oldWeek: current['oldWeek'],
      });
    }

    const nextTransition: Lib_TimeRules_BuildWorkweekTimeline_TransitionDefMaybe = relevantTransitions[index + 1];
    let forwardDate: Lib_TimeRules_BuildWorkweekTimeline_Date = addCalendarDays(current['newWeek']['weekStartDate'], 7);

    while (forwardDate <= windowEndDate) {
      const bounds: Lib_TimeRules_BuildWorkweekTimeline_Bounds = getWorkweekBoundsUtc(forwardDate, current['newRules']['workweek_start_hour'], timeZone);
      const startMs: Lib_TimeRules_BuildWorkweekTimeline_Ms = Date.parse(bounds['startUtcIso']);

      if (nextTransition !== undefined && startMs >= nextTransition['oldWeek']['startMs']) {
        break;
      }

      const weekRules: Lib_TimeRules_BuildWorkweekTimeline_Rules = resolveRulesFromList(versions, bounds['startUtcIso'], baselineRules);

      units.push({
        kind: 'normal',
        week: {
          durationHours: bounds['durationHours'],
          endMs: Date.parse(bounds['endUtcIso']),
          rules: weekRules,
          startMs,
          weekEndDate: bounds['weekEndDate'],
          weekStartDate: forwardDate,
        },
      });

      forwardDate = addCalendarDays(forwardDate, 7);
    }
  }

  return units;
}

/**
 * Lib - Time Rules - Map Raw Entry Row.
 *
 * Maps a raw SQLite time_entries row into Shared_TimeEntryRecord without
 * creating circular imports with time-entries.ts.
 *
 * @param {Lib_TimeRules_MapRawEntryRow_Row} row - Row.
 *
 * @returns {Lib_TimeRules_MapRawEntryRow_Returns}
 *
 * @since 1.0.0
 */
function mapRawEntryRow(row: Lib_TimeRules_MapRawEntryRow_Row): Lib_TimeRules_MapRawEntryRow_Returns {
  const type: Lib_TimeRules_MapRawEntryRow_Type = String(row['type']) as Lib_TimeRules_MapRawEntryRow_Type;
  const origin: Lib_TimeRules_MapRawEntryRow_Origin = String(row['origin']) as Lib_TimeRules_MapRawEntryRow_Origin;

  return {
    endAt: (typeof row['end_at'] === 'string') ? row['end_at'] : null,
    endPunchId: (typeof row['end_punch_id'] === 'number') ? row['end_punch_id'] : null,
    id: Number(row['id']),
    minutes: (typeof row['minutes'] === 'number') ? row['minutes'] : null,
    missedMealBreak: Number(row['missed_meal_break']) === 1,
    note: (typeof row['note'] === 'string') ? row['note'] : null,
    origin,
    payPeriodId: Number(row['pay_period_id']),
    personId: Number(row['person_id']),
    siteName: (typeof row['site_name'] === 'string') ? row['site_name'] : null,
    startAt: (typeof row['start_at'] === 'string') ? row['start_at'] : null,
    startPunchId: (typeof row['start_punch_id'] === 'number') ? row['start_punch_id'] : null,
    status: (row['status'] === 'voided') ? 'voided' : 'active',
    type,
    workDate: String(row['work_date']),
  };
}

/**
 * Lib - Time Rules - Resolve Rules From List.
 *
 * Selects the rule_versions snapshot in effect at instantIso from an already
 * loaded chronological list so per-day calculations avoid repeated queries.
 *
 * @param {Lib_TimeRules_ResolveRulesFromList_Versions}   versions   - Versions.
 * @param {Lib_TimeRules_ResolveRulesFromList_InstantIso} instantIso - Instant iso.
 * @param {Lib_TimeRules_ResolveRulesFromList_Baseline}   baseline   - Baseline.
 *
 * @returns {Lib_TimeRules_ResolveRulesFromList_Returns}
 *
 * @since 1.0.0
 */
function resolveRulesFromList(versions: Lib_TimeRules_ResolveRulesFromList_Versions, instantIso: Lib_TimeRules_ResolveRulesFromList_InstantIso, baseline: Lib_TimeRules_ResolveRulesFromList_Baseline): Lib_TimeRules_ResolveRulesFromList_Returns {
  const firstVersion: Lib_TimeRules_BuildWorkweekTimeline_VersionMaybe = versions[0];

  if (firstVersion === undefined) {
    return baseline;
  }

  let active: Lib_TimeRules_ResolveRulesFromList_Active = firstVersion['rules'];

  for (const version of versions) {
    if (version['effectiveFrom'] <= instantIso) {
      active = version['rules'];
    } else {
      break;
    }
  }

  return active;
}

/**
 * Lib - Time Rules - Slice Interval By Workdays.
 *
 * Splits a continuous payable UTC interval across company workday boundaries
 * while preserving exact whole-minute totals without rounding drift.
 *
 * @param {Lib_TimeRules_SliceIntervalByWorkdays_StartMs}             startMs             - Start ms.
 * @param {Lib_TimeRules_SliceIntervalByWorkdays_EndMs}               endMs               - End ms.
 * @param {Lib_TimeRules_SliceIntervalByWorkdays_WorkweekStartHour}   workweekStartHour   - Workweek start hour.
 * @param {Lib_TimeRules_SliceIntervalByWorkdays_TimeZone}            timeZone            - Time zone.
 * @param {Lib_TimeRules_SliceIntervalByWorkdays_EntryId}             entryId             - Entry id.
 * @param {Lib_TimeRules_SliceIntervalByWorkdays_RoundingDiffMinutes} roundingDiffMinutes - Rounding diff minutes.
 *
 * @returns {Lib_TimeRules_SliceIntervalByWorkdays_Returns}
 *
 * @since 1.0.0
 */
function sliceIntervalByWorkdays(startMs: Lib_TimeRules_SliceIntervalByWorkdays_StartMs, endMs: Lib_TimeRules_SliceIntervalByWorkdays_EndMs, workweekStartHour: Lib_TimeRules_SliceIntervalByWorkdays_WorkweekStartHour, timeZone: Lib_TimeRules_SliceIntervalByWorkdays_TimeZone, entryId: Lib_TimeRules_SliceIntervalByWorkdays_EntryId, roundingDiffMinutes: Lib_TimeRules_SliceIntervalByWorkdays_RoundingDiffMinutes): Lib_TimeRules_SliceIntervalByWorkdays_Returns {
  const totalMinutes: Lib_TimeRules_SliceIntervalByWorkdays_TotalMinutes = Math.floor((endMs - startMs) / 60000);

  if (totalMinutes <= 0 || endMs <= startMs) {
    return [];
  }

  const slices: Lib_TimeRules_SliceIntervalByWorkdays_Slices = [];
  let cursorMs: Lib_TimeRules_SliceIntervalByWorkdays_CursorMs = startMs;
  let prevCumMin: Lib_TimeRules_SliceIntervalByWorkdays_PrevCumMin = 0;
  let index: Lib_TimeRules_SliceIntervalByWorkdays_Index = 0;

  while (cursorMs < endMs && index < 14) {
    const workdayDate: Lib_TimeRules_SliceIntervalByWorkdays_WorkdayDate = getWorkdayDateForInstant(new Date(cursorMs), workweekStartHour, timeZone);
    const bounds: Lib_TimeRules_SliceIntervalByWorkdays_Bounds = getWorkdayBoundsUtc(workdayDate, workweekStartHour, timeZone);
    const segEndMs: Lib_TimeRules_SliceIntervalByWorkdays_SegEndMs = Math.min(endMs, Date.parse(bounds['endUtcIso']));
    const cumMin: Lib_TimeRules_SliceIntervalByWorkdays_CumMin = Math.floor((segEndMs - startMs) / 60000);
    const segMin: Lib_TimeRules_SliceIntervalByWorkdays_SegMin = cumMin - prevCumMin;

    if (segMin > 0) {
      slices.push({
        endMs: segEndMs,
        entryId,
        minutes: segMin,
        roundingDiffMinutes: (slices.length === 0) ? roundingDiffMinutes : 0,
        startMs: cursorMs,
        workdayDate,
      });
    }

    prevCumMin = cumMin;

    if (segEndMs <= cursorMs) {
      break;
    }

    cursorMs = segEndMs;
    index += 1;
  }

  return slices;
}

/**
 * Lib - Time Rules - Solve Transition Pair.
 *
 * Implements 29 CFR 778.302 for a workweek-start change: computes the overlap
 * hours in the old week only vs in the new week only and selects the version
 * producing the larger total weekly overtime hours.
 *
 * @param {Lib_TimeRules_SolveTransitionPair_AllSlices}        allSlices        - All slices.
 * @param {Lib_TimeRules_SolveTransitionPair_OldWeek}          oldWeek          - Old week.
 * @param {Lib_TimeRules_SolveTransitionPair_NewWeek}          newWeek          - New week.
 * @param {Lib_TimeRules_SolveTransitionPair_OvertimeEligible} overtimeEligible - Overtime eligible.
 *
 * @returns {Lib_TimeRules_SolveTransitionPair_Returns}
 *
 * @since 1.0.0
 */
function solveTransitionPair(allSlices: Lib_TimeRules_SolveTransitionPair_AllSlices, oldWeek: Lib_TimeRules_SolveTransitionPair_OldWeek, newWeek: Lib_TimeRules_SolveTransitionPair_NewWeek, overtimeEligible: Lib_TimeRules_SolveTransitionPair_OvertimeEligible): Lib_TimeRules_SolveTransitionPair_Returns {
  const oldThreshold: Lib_TimeRules_SolveTransitionPair_Number = oldWeek['rules']['weekly_overtime_hours'] * 60;
  const newThreshold: Lib_TimeRules_SolveTransitionPair_Number = newWeek['rules']['weekly_overtime_hours'] * 60;

  // Method 1: overlap hours [newWeek.startMs, oldWeek.endMs) counted in the old week only.
  const m1OldSlices: Lib_TimeRules_SolveTransitionPair_Slices = allSlices.filter((slice) => slice['startMs'] >= oldWeek['startMs'] && slice['startMs'] < oldWeek['endMs']);
  const m1NewSlices: Lib_TimeRules_SolveTransitionPair_Slices = allSlices.filter((slice) => slice['startMs'] >= oldWeek['endMs'] && slice['startMs'] < newWeek['endMs']);
  const m1OldAlloc: Lib_TimeRules_SolveTransitionPair_Allocated = allocateWeekOvertime(m1OldSlices, oldThreshold, overtimeEligible);
  const m1NewAlloc: Lib_TimeRules_SolveTransitionPair_Allocated = allocateWeekOvertime(m1NewSlices, newThreshold, overtimeEligible);
  const m1TotalOt: Lib_TimeRules_SolveTransitionPair_Number = m1OldAlloc['overtimeMinutes'] + m1NewAlloc['overtimeMinutes'];

  // Method 2: overlap hours [newWeek.startMs, oldWeek.endMs) counted in the new week only.
  const m2OldSlices: Lib_TimeRules_SolveTransitionPair_Slices = allSlices.filter((slice) => slice['startMs'] >= oldWeek['startMs'] && slice['startMs'] < newWeek['startMs']);
  const m2NewSlices: Lib_TimeRules_SolveTransitionPair_Slices = allSlices.filter((slice) => slice['startMs'] >= newWeek['startMs'] && slice['startMs'] < newWeek['endMs']);
  const m2OldAlloc: Lib_TimeRules_SolveTransitionPair_Allocated = allocateWeekOvertime(m2OldSlices, oldThreshold, overtimeEligible);
  const m2NewAlloc: Lib_TimeRules_SolveTransitionPair_Allocated = allocateWeekOvertime(m2NewSlices, newThreshold, overtimeEligible);
  const m2TotalOt: Lib_TimeRules_SolveTransitionPair_Number = m2OldAlloc['overtimeMinutes'] + m2NewAlloc['overtimeMinutes'];

  if (m1TotalOt > m2TotalOt) {
    return {
      comparison: {
        newWeekOvertimeMinutes: m2TotalOt,
        oldWeekOvertimeMinutes: m1TotalOt,
        selectedMethod: 'old_week',
      },
      newAllocated: m1NewAlloc['allocated'],
      newEffectiveStartDate: addCalendarDays(oldWeek['weekEndDate'], 1),
      oldAllocated: m1OldAlloc['allocated'],
      oldEffectiveEndDate: oldWeek['weekEndDate'],
    };
  }

  return {
    comparison: {
      newWeekOvertimeMinutes: m2TotalOt,
      oldWeekOvertimeMinutes: m1TotalOt,
      selectedMethod: 'new_week',
    },
    newAllocated: m2NewAlloc['allocated'],
    newEffectiveStartDate: newWeek['weekStartDate'],
    oldAllocated: m2OldAlloc['allocated'],
    oldEffectiveEndDate: addCalendarDays(newWeek['weekStartDate'], -1),
  };
}

/**
 * Lib - Time Rules - Summarize Period Week.
 *
 * Slices one allocated workweek's worked and non-worked totals strictly to the
 * target pay period's inclusive date bounds and sets split-week status flags.
 *
 * @param {Lib_TimeRules_SummarizePeriodWeek_Input} input - Input.
 *
 * @returns {Lib_TimeRules_SummarizePeriodWeek_Returns}
 *
 * @since 1.0.0
 */
function summarizePeriodWeek(input: Lib_TimeRules_SummarizePeriodWeek_Input): Lib_TimeRules_SummarizePeriodWeek_Returns {
  let regularMinutes: Lib_TimeRules_SummarizePeriodWeek_Number = 0;
  let weeklyOvertimeMinutes: Lib_TimeRules_SummarizePeriodWeek_Number = 0;
  let roundingDiffMinutes: Lib_TimeRules_SummarizePeriodWeek_Number = 0;
  let ptoMinutes: Lib_TimeRules_SummarizePeriodWeek_Number = 0;
  let sickMinutes: Lib_TimeRules_SummarizePeriodWeek_Number = 0;
  let holidayMinutes: Lib_TimeRules_SummarizePeriodWeek_Number = 0;
  const entryIds: Lib_TimeRules_SummarizePeriodWeek_EntryIdSet = new Set();
  const dailyMap: Lib_TimeRules_SummarizePeriodWeek_AllocationMap = new Map();

  for (const item of input['allocated']) {
    if (
      item['slice']['workdayDate'] >= input['periodStartDate']
      && item['slice']['workdayDate'] <= input['periodEndDate']
    ) {
      regularMinutes += item['regularMinutes'];
      weeklyOvertimeMinutes += item['overtimeMinutes'];
      roundingDiffMinutes += item['slice']['roundingDiffMinutes'];

      entryIds.add(item['slice']['entryId']);

      const allocKey: Lib_TimeRules_SummarizePeriodWeek_AllocationKey = `${String(item['slice']['entryId'])}:${item['slice']['workdayDate']}`;
      const existingAlloc: Lib_TimeRules_SummarizePeriodWeek_AllocationMaybe = dailyMap.get(allocKey);

      if (existingAlloc !== undefined) {
        Reflect.set(existingAlloc, 'regularMinutes', existingAlloc['regularMinutes'] + item['regularMinutes']);

        Reflect.set(existingAlloc, 'overtimeMinutes', existingAlloc['overtimeMinutes'] + item['overtimeMinutes']);
      } else {
        dailyMap.set(allocKey, {
          entryId: item['slice']['entryId'],
          overtimeMinutes: item['overtimeMinutes'],
          regularMinutes: item['regularMinutes'],
          weekStartDate: input['weekStartDate'],
          workdayDate: item['slice']['workdayDate'],
        });
      }
    }
  }

  for (const entry of input['nonWorkedEntries']) {
    if (
      entry['workDate'] >= input['periodStartDate']
      && entry['workDate'] <= input['periodEndDate']
      && entry['workDate'] >= input['effectiveStartDate']
      && entry['workDate'] <= input['effectiveEndDate']
    ) {
      const minutes: Lib_TimeRules_SummarizePeriodWeek_Number = Math.max(0, entry['minutes'] ?? 0);

      if (entry['type'] === 'pto') {
        ptoMinutes += minutes;
      } else if (entry['type'] === 'sick') {
        sickMinutes += minutes;
      } else if (entry['type'] === 'holiday') {
        holidayMinutes += minutes;
      }

      entryIds.add(entry['id']);
    }
  }

  for (const entry of input['periodEntries']) {
    if (entry['workDate'] >= input['effectiveStartDate'] && entry['workDate'] <= input['effectiveEndDate']) {
      entryIds.add(entry['id']);
    }
  }

  const workedMinutes: Lib_TimeRules_SummarizePeriodWeek_Number = regularMinutes + weeklyOvertimeMinutes;
  const totalMinutes: Lib_TimeRules_SummarizePeriodWeek_Number = workedMinutes + ptoMinutes + sickMinutes + holidayMinutes;

  if (entryIds.size === 0 && totalMinutes === 0) {
    return undefined;
  }

  return {
    dailyAllocations: [...dailyMap.values()],
    dstWeekHours: input['dstWeekHours'],
    entryIds: [...entryIds],
    totals: {
      holidayMinutes,
      ptoMinutes,
      regularMinutes,
      roundingDiffMinutes,
      sickMinutes,
      totalMinutes,
      weeklyOvertimeMinutes,
      workedMinutes,
    },
    transitionComparison: input['transitionComparison'],
    weekEndDate: input['weekEndDate'],
    weekStartDate: input['weekStartDate'],
    weekStillOpen: input['effectiveEndDate'] > input['periodEndDate'],
    workweekChanged: input['workweekChanged'],
  };
}
