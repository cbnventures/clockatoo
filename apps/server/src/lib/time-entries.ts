import { randomUUID } from 'node:crypto';

import { systemClock } from './clock.js';
import { listEmployeeEditTrail } from './history-query.js';
import { appendHistory } from './history.js';
import { getPersonById } from './people.js';
import {
  getPersonPeriodStatus,
  listPayPeriods,
  listPeriodRevisions,
} from './periods.js';
import { getLocalDateString } from './punches.js';
import { getAllSettings } from './settings.js';
import {
  applyEntryBreakdownToView,
  computePersonPeriodPayroll,
  getEffectiveRulesAt,
  syncOpenShiftFlags,
  syncShortMealBreakFlags,
} from './time-rules.js';
import {
  addCalendarDays,
  getLocalDateParts,
  getOrCreatePayPeriodForDate,
  getTimeZoneAbbreviation,
  getWorkweekStartDate,
  isDstChangeDate,
  isIsoDateString,
  localDateTimeToUtcIso,
} from './time-utils.js';

import type {
  Lib_TimeEntries_AddManagerTimeEntry_Clock,
  Lib_TimeEntries_AddManagerTimeEntry_Context,
  Lib_TimeEntries_AddManagerTimeEntry_CorrelationId,
  Lib_TimeEntries_AddManagerTimeEntry_Created,
  Lib_TimeEntries_AddManagerTimeEntry_EndAt,
  Lib_TimeEntries_AddManagerTimeEntry_EntryId,
  Lib_TimeEntries_AddManagerTimeEntry_Input,
  Lib_TimeEntries_AddManagerTimeEntry_Inserted,
  Lib_TimeEntries_AddManagerTimeEntry_IsTimed,
  Lib_TimeEntries_AddManagerTimeEntry_Minutes,
  Lib_TimeEntries_AddManagerTimeEntry_Note,
  Lib_TimeEntries_AddManagerTimeEntry_OccurredAt,
  Lib_TimeEntries_AddManagerTimeEntry_PayPeriodId,
  Lib_TimeEntries_AddManagerTimeEntry_Person,
  Lib_TimeEntries_AddManagerTimeEntry_ReasonNote,
  Lib_TimeEntries_AddManagerTimeEntry_Records,
  Lib_TimeEntries_AddManagerTimeEntry_Returns,
  Lib_TimeEntries_AddManagerTimeEntry_Settings,
  Lib_TimeEntries_AddManagerTimeEntry_SiteName,
  Lib_TimeEntries_AddManagerTimeEntry_StartAt,
  Lib_TimeEntries_AddManagerTimeEntry_TimeZone,
  Lib_TimeEntries_AddManagerTimeEntry_TrimmedSite,
  Lib_TimeEntries_AssertCanManagePersonTime_Actor,
  Lib_TimeEntries_AssertCanManagePersonTime_Returns,
  Lib_TimeEntries_AssertCanManagePersonTime_TargetPersonId,
  Lib_TimeEntries_AssertNoOverlappingTimedEntry_ExistingEnd,
  Lib_TimeEntries_AssertNoOverlappingTimedEntry_ExistingId,
  Lib_TimeEntries_AssertNoOverlappingTimedEntry_ExistingStart,
  Lib_TimeEntries_AssertNoOverlappingTimedEntry_ExistingWorkDate,
  Lib_TimeEntries_AssertNoOverlappingTimedEntry_Input,
  Lib_TimeEntries_AssertNoOverlappingTimedEntry_Records,
  Lib_TimeEntries_AssertNoOverlappingTimedEntry_Returns,
  Lib_TimeEntries_AssertNoOverlappingTimedEntry_Rows,
  Lib_TimeEntries_AssertPayPeriodUnlocked_PayPeriodId,
  Lib_TimeEntries_AssertPayPeriodUnlocked_Records,
  Lib_TimeEntries_AssertPayPeriodUnlocked_Returns,
  Lib_TimeEntries_AssertPayPeriodUnlocked_Row,
  Lib_TimeEntries_BuildPunchSummary_Clock,
  Lib_TimeEntries_BuildPunchSummary_Evidence,
  Lib_TimeEntries_BuildPunchSummary_EvidenceRow,
  Lib_TimeEntries_BuildPunchSummary_GeofenceMode,
  Lib_TimeEntries_BuildPunchSummary_GeofencePolygon,
  Lib_TimeEntries_BuildPunchSummary_HasCoords,
  Lib_TimeEntries_BuildPunchSummary_HasPhoto,
  Lib_TimeEntries_BuildPunchSummary_IncludeLocation,
  Lib_TimeEntries_BuildPunchSummary_Location,
  Lib_TimeEntries_BuildPunchSummary_LocationResult,
  Lib_TimeEntries_BuildPunchSummary_NumberOrNull,
  Lib_TimeEntries_BuildPunchSummary_OfficeRow,
  Lib_TimeEntries_BuildPunchSummary_ParsedPolygon,
  Lib_TimeEntries_BuildPunchSummary_Person,
  Lib_TimeEntries_BuildPunchSummary_PhotoResult,
  Lib_TimeEntries_BuildPunchSummary_PunchId,
  Lib_TimeEntries_BuildPunchSummary_PunchRow,
  Lib_TimeEntries_BuildPunchSummary_Records,
  Lib_TimeEntries_BuildPunchSummary_Returns,
  Lib_TimeEntries_BuildPunchSummary_UseCustom,
  Lib_TimeEntries_BuildPunchSummary_Viewer,
  Lib_TimeEntries_ClearPeriodSignoffs_Context,
  Lib_TimeEntries_ClearPeriodSignoffs_PayPeriodId,
  Lib_TimeEntries_ClearPeriodSignoffs_PersonId,
  Lib_TimeEntries_ClearPeriodSignoffs_Records,
  Lib_TimeEntries_ClearPeriodSignoffs_Returns,
  Lib_TimeEntries_ClearPeriodSignoffs_Row,
  Lib_TimeEntries_ClockOutTimeEntry_Clock,
  Lib_TimeEntries_ClockOutTimeEntry_Context,
  Lib_TimeEntries_ClockOutTimeEntry_CorrelationId,
  Lib_TimeEntries_ClockOutTimeEntry_Current,
  Lib_TimeEntries_ClockOutTimeEntry_EndAt,
  Lib_TimeEntries_ClockOutTimeEntry_EntryId,
  Lib_TimeEntries_ClockOutTimeEntry_Input,
  Lib_TimeEntries_ClockOutTimeEntry_OccurredAt,
  Lib_TimeEntries_ClockOutTimeEntry_Person,
  Lib_TimeEntries_ClockOutTimeEntry_PersonLabel,
  Lib_TimeEntries_ClockOutTimeEntry_ReasonNote,
  Lib_TimeEntries_ClockOutTimeEntry_Records,
  Lib_TimeEntries_ClockOutTimeEntry_Returns,
  Lib_TimeEntries_ClockOutTimeEntry_Settings,
  Lib_TimeEntries_ClockOutTimeEntry_TimeZone,
  Lib_TimeEntries_ClockOutTimeEntry_Updated,
  Lib_TimeEntries_ComputeEntryDurationMinutes_EndMs,
  Lib_TimeEntries_ComputeEntryDurationMinutes_Entry,
  Lib_TimeEntries_ComputeEntryDurationMinutes_Now,
  Lib_TimeEntries_ComputeEntryDurationMinutes_Returns,
  Lib_TimeEntries_ComputeEntryDurationMinutes_StartMs,
  Lib_TimeEntries_EditReasonCodes,
  Lib_TimeEntries_EditTimeEntry_Changes,
  Lib_TimeEntries_EditTimeEntry_Clock,
  Lib_TimeEntries_EditTimeEntry_Context,
  Lib_TimeEntries_EditTimeEntry_CorrelationId,
  Lib_TimeEntries_EditTimeEntry_Current,
  Lib_TimeEntries_EditTimeEntry_DurationMinutes,
  Lib_TimeEntries_EditTimeEntry_EntryId,
  Lib_TimeEntries_EditTimeEntry_IsTimed,
  Lib_TimeEntries_EditTimeEntry_LongLimit,
  Lib_TimeEntries_EditTimeEntry_NextEndAt,
  Lib_TimeEntries_EditTimeEntry_NextMinutes,
  Lib_TimeEntries_EditTimeEntry_NextMissedMealBreak,
  Lib_TimeEntries_EditTimeEntry_NextNote,
  Lib_TimeEntries_EditTimeEntry_NextPayPeriodId,
  Lib_TimeEntries_EditTimeEntry_NextSiteName,
  Lib_TimeEntries_EditTimeEntry_NextStartAt,
  Lib_TimeEntries_EditTimeEntry_NextType,
  Lib_TimeEntries_EditTimeEntry_NextWorkDate,
  Lib_TimeEntries_EditTimeEntry_OccurredAt,
  Lib_TimeEntries_EditTimeEntry_Patch,
  Lib_TimeEntries_EditTimeEntry_Person,
  Lib_TimeEntries_EditTimeEntry_PersonLabel,
  Lib_TimeEntries_EditTimeEntry_ReasonNote,
  Lib_TimeEntries_EditTimeEntry_Records,
  Lib_TimeEntries_EditTimeEntry_Returns,
  Lib_TimeEntries_EditTimeEntry_Settings,
  Lib_TimeEntries_EditTimeEntry_ShortLimit,
  Lib_TimeEntries_EditTimeEntry_TimeZone,
  Lib_TimeEntries_EditTimeEntry_Updated,
  Lib_TimeEntries_EntryTypeSummaryLabels,
  Lib_TimeEntries_FlagKindSummaryLabels,
  Lib_TimeEntries_GetPersonTimesheet_AssignedIds,
  Lib_TimeEntries_GetPersonTimesheet_Bool,
  Lib_TimeEntries_GetPersonTimesheet_Changes,
  Lib_TimeEntries_GetPersonTimesheet_Clock,
  Lib_TimeEntries_GetPersonTimesheet_EndPunch,
  Lib_TimeEntries_GetPersonTimesheet_Entry,
  Lib_TimeEntries_GetPersonTimesheet_EntryById,
  Lib_TimeEntries_GetPersonTimesheet_EntryId,
  Lib_TimeEntries_GetPersonTimesheet_EntryRows,
  Lib_TimeEntries_GetPersonTimesheet_EntryView,
  Lib_TimeEntries_GetPersonTimesheet_EntryViewMaybe,
  Lib_TimeEntries_GetPersonTimesheet_EntryViews,
  Lib_TimeEntries_GetPersonTimesheet_Evidence,
  Lib_TimeEntries_GetPersonTimesheet_FlagList,
  Lib_TimeEntries_GetPersonTimesheet_FlagRows,
  Lib_TimeEntries_GetPersonTimesheet_FlagsByEntry,
  Lib_TimeEntries_GetPersonTimesheet_GapStartEntry,
  Lib_TimeEntries_GetPersonTimesheet_Input,
  Lib_TimeEntries_GetPersonTimesheet_Now,
  Lib_TimeEntries_GetPersonTimesheet_Number,
  Lib_TimeEntries_GetPersonTimesheet_PayPeriods,
  Lib_TimeEntries_GetPersonTimesheet_Payroll,
  Lib_TimeEntries_GetPersonTimesheet_PeriodStatus,
  Lib_TimeEntries_GetPersonTimesheet_Person,
  Lib_TimeEntries_GetPersonTimesheet_Records,
  Lib_TimeEntries_GetPersonTimesheet_Returns,
  Lib_TimeEntries_GetPersonTimesheet_Revisions,
  Lib_TimeEntries_GetPersonTimesheet_Rules,
  Lib_TimeEntries_GetPersonTimesheet_SelectedPeriod,
  Lib_TimeEntries_GetPersonTimesheet_Settings,
  Lib_TimeEntries_GetPersonTimesheet_StartPunch,
  Lib_TimeEntries_GetPersonTimesheet_String,
  Lib_TimeEntries_GetPersonTimesheet_TimeZone,
  Lib_TimeEntries_GetPersonTimesheet_Totals,
  Lib_TimeEntries_GetPersonTimesheet_WeekGroup,
  Lib_TimeEntries_GetPersonTimesheet_WeekGroupMaybe,
  Lib_TimeEntries_GetPersonTimesheet_WeekKeys,
  Lib_TimeEntries_GetPersonTimesheet_WeekList,
  Lib_TimeEntries_GetPersonTimesheet_WeekMap,
  Lib_TimeEntries_GetPersonTimesheet_Weeks,
  Lib_TimeEntries_GetPersonTimesheet_WeekStart,
  Lib_TimeEntries_GetPersonTimesheet_WorkweekStartDay,
  Lib_TimeEntries_GetPunchLocationDetails_Clock,
  Lib_TimeEntries_GetPunchLocationDetails_Evidence,
  Lib_TimeEntries_GetPunchLocationDetails_Input,
  Lib_TimeEntries_GetPunchLocationDetails_IsManagerOrAdmin,
  Lib_TimeEntries_GetPunchLocationDetails_PunchPersonId,
  Lib_TimeEntries_GetPunchLocationDetails_PunchRow,
  Lib_TimeEntries_GetPunchLocationDetails_Records,
  Lib_TimeEntries_GetPunchLocationDetails_Returns,
  Lib_TimeEntries_GetPunchLocationDetails_Summary,
  Lib_TimeEntries_GetTimeEntryById_EntryId,
  Lib_TimeEntries_GetTimeEntryById_Records,
  Lib_TimeEntries_GetTimeEntryById_Returns,
  Lib_TimeEntries_GetTimeEntryById_Row,
  Lib_TimeEntries_MapHistoryRow_ActorType,
  Lib_TimeEntries_MapHistoryRow_Returns,
  Lib_TimeEntries_MapHistoryRow_Row,
  Lib_TimeEntries_MapReviewItemRow_BreakDecision,
  Lib_TimeEntries_MapReviewItemRow_GapMinutes,
  Lib_TimeEntries_MapReviewItemRow_GapStartEntry,
  Lib_TimeEntries_MapReviewItemRow_GapTimestamp,
  Lib_TimeEntries_MapReviewItemRow_Kind,
  Lib_TimeEntries_MapReviewItemRow_Punch,
  Lib_TimeEntries_MapReviewItemRow_RequestType,
  Lib_TimeEntries_MapReviewItemRow_Returns,
  Lib_TimeEntries_MapReviewItemRow_Row,
  Lib_TimeEntries_MapReviewItemRow_State,
  Lib_TimeEntries_MapReviewItemRow_TimeEntry,
  Lib_TimeEntries_MapTimeEntryRow_Origin,
  Lib_TimeEntries_MapTimeEntryRow_Returns,
  Lib_TimeEntries_MapTimeEntryRow_Row,
  Lib_TimeEntries_MapTimeEntryRow_Status,
  Lib_TimeEntries_MapTimeEntryRow_Type,
  Lib_TimeEntries_RecordLocationEvidenceView_Clock,
  Lib_TimeEntries_RecordLocationEvidenceView_IsManagerOrAdmin,
  Lib_TimeEntries_RecordLocationEvidenceView_Now,
  Lib_TimeEntries_RecordLocationEvidenceView_PunchId,
  Lib_TimeEntries_RecordLocationEvidenceView_PunchPersonId,
  Lib_TimeEntries_RecordLocationEvidenceView_Records,
  Lib_TimeEntries_RecordLocationEvidenceView_Returns,
  Lib_TimeEntries_RecordLocationEvidenceView_Settings,
  Lib_TimeEntries_RecordLocationEvidenceView_ViewDate,
  Lib_TimeEntries_RecordLocationEvidenceView_Viewer,
  Lib_TimeEntries_ResolveOpenFlagsForEntry_Context,
  Lib_TimeEntries_ResolveOpenFlagsForEntry_EntryId,
  Lib_TimeEntries_ResolveOpenFlagsForEntry_Kind,
  Lib_TimeEntries_ResolveOpenFlagsForEntry_Kinds,
  Lib_TimeEntries_ResolveOpenFlagsForEntry_Records,
  Lib_TimeEntries_ResolveOpenFlagsForEntry_Returns,
  Lib_TimeEntries_ResolveOpenFlagsForEntry_Rows,
  Lib_TimeEntries_SummarizeEntriesTotals_Entries,
  Lib_TimeEntries_SummarizeEntriesTotals_Holiday,
  Lib_TimeEntries_SummarizeEntriesTotals_Pto,
  Lib_TimeEntries_SummarizeEntriesTotals_Returns,
  Lib_TimeEntries_SummarizeEntriesTotals_Sick,
  Lib_TimeEntries_SummarizeEntriesTotals_Worked,
  Lib_TimeEntries_TimeEntryFieldLabels,
  Lib_TimeEntries_ValidateReason_ReasonCode,
  Lib_TimeEntries_ValidateReason_ReasonNote,
  Lib_TimeEntries_ValidateReason_Returns,
  Lib_TimeEntries_ValidateReason_Trimmed,
  Lib_TimeEntries_VoidTimeEntry_Clock,
  Lib_TimeEntries_VoidTimeEntry_Context,
  Lib_TimeEntries_VoidTimeEntry_CorrelationId,
  Lib_TimeEntries_VoidTimeEntry_Current,
  Lib_TimeEntries_VoidTimeEntry_EntryId,
  Lib_TimeEntries_VoidTimeEntry_Input,
  Lib_TimeEntries_VoidTimeEntry_OccurredAt,
  Lib_TimeEntries_VoidTimeEntry_Person,
  Lib_TimeEntries_VoidTimeEntry_PersonLabel,
  Lib_TimeEntries_VoidTimeEntry_ReasonNote,
  Lib_TimeEntries_VoidTimeEntry_Records,
  Lib_TimeEntries_VoidTimeEntry_Returns,
  Lib_TimeEntries_VoidTimeEntry_Updated,
} from '../types/lib/time-entries.d.ts';

/**
 * Lib - Time Entries - Edit Reason Codes.
 *
 * Canonical v1 reason codes required whenever a manager or administrator adds,
 * edits, voids, or clocks out a time entry.
 *
 * @since 1.0.0
 */
export const editReasonCodes: Lib_TimeEntries_EditReasonCodes = [
  'forgot_clock_in',
  'forgot_clock_out',
  'mistake_punch',
  'client_site',
  'remote_work',
  'paid_time_off',
  'employee_request',
  'other',
];

/**
 * Lib - Time Entries - Entry Type Summary Labels.
 *
 * Human-readable entry type labels used in History summary sentences so audit
 * records avoid raw snake_case identifiers.
 *
 * @since 1.0.0
 */
export const entryTypeSummaryLabels: Lib_TimeEntries_EntryTypeSummaryLabels = {
  client_site: 'client site',
  holiday: 'holiday',
  pto: 'PTO',
  remote: 'remote',
  sick: 'sick',
  worked: 'worked',
};

/**
 * Lib - Time Entries - Flag Kind Summary Labels.
 *
 * Human-readable review flag labels used in History summary sentences so audit
 * records avoid raw snake_case identifiers.
 *
 * @since 1.0.0
 */
export const flagKindSummaryLabels: Lib_TimeEntries_FlagKindSummaryLabels = {
  fix_request: 'fix request',
  location_unclear: 'location unclear',
  long_shift: 'long shift',
  missing_clock_out: 'missing clock-out',
  no_location: 'no location',
  no_photo: 'no photo',
  notice_not_acknowledged: 'notice not acknowledged',
  outside_area: 'outside the office area',
  short_meal_break: 'short meal break',
  short_shift: 'short shift',
};

/**
 * Lib - Time Entries - Time Entry Field Labels.
 *
 * Human-readable time entry field labels used in History summary sentences so
 * edit trails read naturally without raw database column names.
 *
 * @since 1.0.0
 */
export const timeEntryFieldLabels: Lib_TimeEntries_TimeEntryFieldLabels = {
  end_at: 'end time',
  minutes: 'hours',
  missed_meal_break: 'missed meal break',
  note: 'note',
  site_name: 'site name',
  start_at: 'start time',
  type: 'entry type',
  work_date: 'work date',
};

/**
 * Lib - Time Entries - Add Manager Time Entry.
 *
 * Creates a manager-added timed or non-timed entry (worked, client site,
 * remote, PTO, sick, or holiday) with required reason and correlated History.
 *
 * @param {Lib_TimeEntries_AddManagerTimeEntry_Records} records - Records.
 * @param {Lib_TimeEntries_AddManagerTimeEntry_Input}   input   - Input.
 * @param {Lib_TimeEntries_AddManagerTimeEntry_Context} context - Context.
 *
 * @returns {Lib_TimeEntries_AddManagerTimeEntry_Returns}
 *
 * @since 1.0.0
 */
export function addManagerTimeEntry(records: Lib_TimeEntries_AddManagerTimeEntry_Records, input: Lib_TimeEntries_AddManagerTimeEntry_Input, context: Lib_TimeEntries_AddManagerTimeEntry_Context): Lib_TimeEntries_AddManagerTimeEntry_Returns {
  const clock: Lib_TimeEntries_AddManagerTimeEntry_Clock = context['clock'] ?? systemClock;

  assertCanManagePersonTime({
    id: context['actorId'],
    role: context['actorRole'],
  }, input['personId']);

  const reasonNote: Lib_TimeEntries_AddManagerTimeEntry_ReasonNote = validateReason(input['reasonCode'], input['reasonNote']);

  if (isIsoDateString(input['workDate']) === false) {
    throw new Error('Use YYYY-MM-DD date format.');
  }

  return records.transaction(() => {
    const person: Lib_TimeEntries_AddManagerTimeEntry_Person = getPersonById(records, input['personId']);

    if (person === undefined) {
      throw new Error('Person not found.');
    }

    const settings: Lib_TimeEntries_AddManagerTimeEntry_Settings = getAllSettings(records);
    const timeZone: Lib_TimeEntries_AddManagerTimeEntry_TimeZone = (typeof settings['time_zone'] === 'string') ? settings['time_zone'] : 'UTC';
    const isTimed: Lib_TimeEntries_AddManagerTimeEntry_IsTimed = (
      input['type'] === 'worked'
      || input['type'] === 'client_site'
      || input['type'] === 'remote'
    );
    let startAt: Lib_TimeEntries_AddManagerTimeEntry_StartAt = null;
    let endAt: Lib_TimeEntries_AddManagerTimeEntry_EndAt = null;
    let minutes: Lib_TimeEntries_AddManagerTimeEntry_Minutes = null;
    let siteName: Lib_TimeEntries_AddManagerTimeEntry_SiteName = null;

    if (isTimed === true) {
      if (input['startAt'] !== undefined) {
        startAt = input['startAt'];
      } else if (input['startTime'] !== undefined) {
        startAt = localDateTimeToUtcIso(input['workDate'], input['startTime'], timeZone);
      } else {
        throw new Error('Fill in the start time.');
      }

      if (input['endAt'] !== undefined) {
        endAt = input['endAt'];
      } else if (input['endTime'] !== undefined) {
        endAt = localDateTimeToUtcIso(input['endDate'] ?? input['workDate'], input['endTime'], timeZone);
      } else {
        throw new Error('Fill in the end time.');
      }

      if (endAt <= startAt) {
        throw new Error('Enter an end time after the start time.');
      }

      if (input['type'] === 'client_site') {
        const trimmedSite: Lib_TimeEntries_AddManagerTimeEntry_TrimmedSite = (typeof input['siteName'] === 'string') ? input['siteName'].trim() : '';

        if (trimmedSite === '') {
          throw new Error('Fill in the client or site name.');
        }

        siteName = trimmedSite;
      }

      assertNoOverlappingTimedEntry(records, {
        endAt,
        personId: input['personId'],
        startAt,
        workDate: input['workDate'],
      });
    } else {
      if (
        input['minutes'] === undefined
        || Number.isInteger(input['minutes']) === false
        || input['minutes'] <= 0
        || input['minutes'] > 1440
      ) {
        throw new Error('Enter hours greater than 0 and up to 24.');
      }

      minutes = input['minutes'];
    }

    const note: Lib_TimeEntries_AddManagerTimeEntry_Note = (typeof input['note'] === 'string' && input['note'].trim() !== '') ? input['note'].trim() : null;
    const payPeriodId: Lib_TimeEntries_AddManagerTimeEntry_PayPeriodId = getOrCreatePayPeriodForDate(records, input['workDate'], settings);

    assertPayPeriodUnlocked(records, payPeriodId);

    const inserted: Lib_TimeEntries_AddManagerTimeEntry_Inserted = records.run(
      'INSERT INTO time_entries (person_id, pay_period_id, type, work_date, start_at, end_at, minutes, missed_meal_break, site_name, note, origin, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, \'manager_entry\', \'active\');',
      [
        input['personId'],
        payPeriodId,
        input['type'],
        input['workDate'],
        startAt,
        endAt,
        minutes,
        (input['missedMealBreak'] === true) ? 1 : 0,
        siteName,
        note,
      ],
    );
    const entryId: Lib_TimeEntries_AddManagerTimeEntry_EntryId = Number(inserted['lastInsertRowid']);
    const occurredAt: Lib_TimeEntries_AddManagerTimeEntry_OccurredAt = clock.now().toISOString();
    const correlationId: Lib_TimeEntries_AddManagerTimeEntry_CorrelationId = randomUUID();

    clearPeriodSignoffs(records, payPeriodId, input['personId'], {
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      correlationId,
      occurredAt,
    });

    appendHistory(records, {
      action: 'create',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      correlationId,
      entityId: String(entryId),
      entityType: 'time_entry',
      metadataJson: JSON.stringify({
        ownTime: context['actorId'] === input['personId'],
        personId: input['personId'],
        workDate: input['workDate'],
      }),
      newValue: JSON.stringify({
        endAt,
        minutes,
        siteName,
        startAt,
        type: input['type'],
        workDate: input['workDate'],
      }),
      occurredAt,
      origin: 'manager_entry',
      reasonCode: input['reasonCode'],
      reasonNote: reasonNote ?? undefined,
      summary: `Added ${entryTypeSummaryLabels[input['type']] ?? input['type']} entry on ${input['workDate']} for ${person['displayName']}.`,
    });

    const created: Lib_TimeEntries_AddManagerTimeEntry_Created = getTimeEntryById(records, entryId);

    if (created === undefined) {
      throw new Error('Could not read created time entry.');
    }

    syncShortMealBreakFlags(records, clock);

    return created;
  });
}

/**
 * Lib - Time Entries - Assert Can Manage Person Time.
 *
 * Enforces role boundaries on the server: employees cannot edit time, managers
 * cannot edit or resolve their own time, and administrators may manage anyone.
 *
 * @param {Lib_TimeEntries_AssertCanManagePersonTime_Actor}          actor          - Actor.
 * @param {Lib_TimeEntries_AssertCanManagePersonTime_TargetPersonId} targetPersonId - Target person id.
 *
 * @returns {Lib_TimeEntries_AssertCanManagePersonTime_Returns}
 *
 * @since 1.0.0
 */
export function assertCanManagePersonTime(actor: Lib_TimeEntries_AssertCanManagePersonTime_Actor, targetPersonId: Lib_TimeEntries_AssertCanManagePersonTime_TargetPersonId): Lib_TimeEntries_AssertCanManagePersonTime_Returns {
  if (actor['role'] !== 'admin' && actor['role'] !== 'manager') {
    throw new Error('Your role cannot perform this action.');
  }

  if (actor['role'] === 'manager' && actor['id'] === targetPersonId) {
    throw new Error('Managers cannot edit or resolve their own time. Ask an administrator.');
  }

  return;
}

/**
 * Lib - Time Entries - Assert No Overlapping Timed Entry.
 *
 * Checks that a proposed active timed entry does not overlap any other active
 * timed entry for the same person while still permitting yesterday's open shift.
 *
 * @param {Lib_TimeEntries_AssertNoOverlappingTimedEntry_Records} records - Records.
 * @param {Lib_TimeEntries_AssertNoOverlappingTimedEntry_Input}   input   - Input.
 *
 * @returns {Lib_TimeEntries_AssertNoOverlappingTimedEntry_Returns}
 *
 * @since 1.0.0
 */
export function assertNoOverlappingTimedEntry(records: Lib_TimeEntries_AssertNoOverlappingTimedEntry_Records, input: Lib_TimeEntries_AssertNoOverlappingTimedEntry_Input): Lib_TimeEntries_AssertNoOverlappingTimedEntry_Returns {
  if (input['endAt'] !== null && input['endAt'] <= input['startAt']) {
    throw new Error('Enter an end time after the start time.');
  }

  const rows: Lib_TimeEntries_AssertNoOverlappingTimedEntry_Rows = records.all(
    'SELECT id, work_date, start_at, end_at FROM time_entries WHERE person_id = ? AND status = \'active\' AND start_at IS NOT NULL;',
    [input['personId']],
  );

  for (const row of rows) {
    const existingId: Lib_TimeEntries_AssertNoOverlappingTimedEntry_ExistingId = Number(row['id']);

    if (input['excludeEntryId'] !== undefined && existingId === input['excludeEntryId']) {
      continue;
    }

    const existingStart: Lib_TimeEntries_AssertNoOverlappingTimedEntry_ExistingStart = String(row['start_at']);
    const existingEnd: Lib_TimeEntries_AssertNoOverlappingTimedEntry_ExistingEnd = (typeof row['end_at'] === 'string') ? row['end_at'] : null;
    const existingWorkDate: Lib_TimeEntries_AssertNoOverlappingTimedEntry_ExistingWorkDate = String(row['work_date']);

    if (existingEnd !== null && input['endAt'] !== null) {
      if (input['startAt'] < existingEnd && existingStart < input['endAt']) {
        throw new Error('This overlaps another entry on the same day.');
      }

      continue;
    }

    if (existingEnd === null) {
      if (
        existingWorkDate === input['workDate']
        && (
          input['endAt'] === null
          || input['endAt'] > existingStart
        )
      ) {
        throw new Error('This overlaps another entry on the same day.');
      }

      if (
        existingWorkDate > input['workDate']
        && input['endAt'] !== null
        && input['endAt'] > existingStart
      ) {
        throw new Error('This overlaps another entry on the same day.');
      }

      continue;
    }

    if (
      input['endAt'] === null
      && existingWorkDate === input['workDate']
      && existingEnd > input['startAt']
    ) {
      throw new Error('This overlaps another entry on the same day.');
    }
  }

  return;
}

/**
 * Lib - Time Entries - Build Punch Summary.
 *
 * Loads immutable punch metadata alongside evidence availability and, when
 * requested, exact coordinates while logging Manager/Admin location views.
 *
 * @param {Lib_TimeEntries_BuildPunchSummary_Records}         records         - Records.
 * @param {Lib_TimeEntries_BuildPunchSummary_Evidence}        evidence        - Evidence.
 * @param {Lib_TimeEntries_BuildPunchSummary_PunchId}         punchId         - Punch id.
 * @param {Lib_TimeEntries_BuildPunchSummary_Viewer}          viewer          - Viewer.
 * @param {Lib_TimeEntries_BuildPunchSummary_IncludeLocation} includeLocation - Include location.
 * @param {Lib_TimeEntries_BuildPunchSummary_Clock}           [clock]         - Clock.
 *
 * @returns {Lib_TimeEntries_BuildPunchSummary_Returns}
 *
 * @since 1.0.0
 */
export function buildPunchSummary(records: Lib_TimeEntries_BuildPunchSummary_Records, evidence: Lib_TimeEntries_BuildPunchSummary_Evidence, punchId: Lib_TimeEntries_BuildPunchSummary_PunchId, viewer: Lib_TimeEntries_BuildPunchSummary_Viewer, includeLocation: Lib_TimeEntries_BuildPunchSummary_IncludeLocation, clock: Lib_TimeEntries_BuildPunchSummary_Clock = systemClock): Lib_TimeEntries_BuildPunchSummary_Returns {
  const punchRow: Lib_TimeEntries_BuildPunchSummary_PunchRow = records.get(
    'SELECT id, person_id, kind, recorded_at, office_id, location_result, photo_result FROM punches WHERE id = ?;',
    [punchId],
  );

  if (punchRow === undefined) {
    return null;
  }

  const officeRow: Lib_TimeEntries_BuildPunchSummary_OfficeRow = (typeof punchRow['office_id'] === 'number') ? records.get(
    'SELECT name, latitude, longitude, radius_m, geofence_mode, geofence_polygon_json FROM offices WHERE id = ?;',
    [punchRow['office_id']],
  ) : undefined;
  const person: Lib_TimeEntries_BuildPunchSummary_Person = (includeLocation === true) ? getPersonById(records, Number(punchRow['person_id'])) : undefined;
  const evidenceRow: Lib_TimeEntries_BuildPunchSummary_EvidenceRow = (evidence === undefined) ? undefined : evidence.get(
    'SELECT latitude, longitude, accuracy_m, distance_m, photo_jpeg IS NOT NULL AS has_photo FROM punch_evidence WHERE punch_id = ?;',
    [punchId],
  );
  const hasPhoto: Lib_TimeEntries_BuildPunchSummary_HasPhoto = evidenceRow !== undefined && Number(evidenceRow['has_photo']) === 1;
  const hasCoords: Lib_TimeEntries_BuildPunchSummary_HasCoords = (
    evidenceRow !== undefined
    && typeof evidenceRow['latitude'] === 'number'
    && typeof evidenceRow['longitude'] === 'number'
  );
  const locationResult: Lib_TimeEntries_BuildPunchSummary_LocationResult = String(punchRow['location_result']) as Lib_TimeEntries_BuildPunchSummary_LocationResult;
  const photoResult: Lib_TimeEntries_BuildPunchSummary_PhotoResult = String(punchRow['photo_result']) as Lib_TimeEntries_BuildPunchSummary_PhotoResult;
  let location: Lib_TimeEntries_BuildPunchSummary_Location = null;

  if (includeLocation === true) {
    if (hasCoords === true) {
      recordLocationEvidenceView(records, viewer, Number(punchRow['person_id']), punchId, clock);
    }

    const useCustom: Lib_TimeEntries_BuildPunchSummary_UseCustom = person !== undefined && person['geofenceOverride'] === 'custom';
    let geofenceMode: Lib_TimeEntries_BuildPunchSummary_GeofenceMode = (officeRow !== undefined && officeRow['geofence_mode'] === 'polygon') ? 'polygon' : 'circle';
    let geofencePolygon: Lib_TimeEntries_BuildPunchSummary_GeofencePolygon = null;
    let officeLatitude: Lib_TimeEntries_BuildPunchSummary_NumberOrNull = (officeRow !== undefined && typeof officeRow['latitude'] === 'number') ? officeRow['latitude'] : null;
    let officeLongitude: Lib_TimeEntries_BuildPunchSummary_NumberOrNull = (officeRow !== undefined && typeof officeRow['longitude'] === 'number') ? officeRow['longitude'] : null;
    let officeRadiusM: Lib_TimeEntries_BuildPunchSummary_NumberOrNull = (officeRow !== undefined && typeof officeRow['radius_m'] === 'number') ? officeRow['radius_m'] : null;

    if (useCustom === true && person !== undefined) {
      geofenceMode = person['geofenceMode'];
      geofencePolygon = person['geofencePolygon'];
      officeLatitude = person['geofenceLatitude'];
      officeLongitude = person['geofenceLongitude'];
      officeRadiusM = person['geofenceRadiusM'];
    } else if (
      officeRow !== undefined
      && typeof officeRow['geofence_polygon_json'] === 'string'
      && officeRow['geofence_polygon_json'].trim() !== ''
    ) {
      try {
        const parsedPolygon: Lib_TimeEntries_BuildPunchSummary_ParsedPolygon = JSON.parse(officeRow['geofence_polygon_json']);

        if (Array.isArray(parsedPolygon) === true && parsedPolygon.length >= 3) {
          geofencePolygon = parsedPolygon;
        }
      } catch {
        geofencePolygon = null;
      }
    }

    location = {
      accuracyM: (evidenceRow !== undefined && typeof evidenceRow['accuracy_m'] === 'number') ? evidenceRow['accuracy_m'] : null,
      distanceM: (evidenceRow !== undefined && typeof evidenceRow['distance_m'] === 'number') ? evidenceRow['distance_m'] : null,
      geofenceMode,
      geofencePolygon,
      hasCoordinates: hasCoords,
      latitude: (evidenceRow !== undefined && typeof evidenceRow['latitude'] === 'number') ? evidenceRow['latitude'] : null,
      locationResult,
      longitude: (evidenceRow !== undefined && typeof evidenceRow['longitude'] === 'number') ? evidenceRow['longitude'] : null,
      officeLatitude,
      officeLongitude,
      officeName: (officeRow !== undefined && typeof officeRow['name'] === 'string') ? officeRow['name'] : null,
      officeRadiusM,
      punchId,
      recordedAt: String(punchRow['recorded_at']),
    };
  }

  return {
    hasLocationEvidence: hasCoords,
    hasPhoto,
    id: punchId,
    kind: (punchRow['kind'] === 'out') ? 'out' : 'in',
    location,
    locationResult,
    photoResult,
    recordedAt: String(punchRow['recorded_at']),
  };
}

/**
 * Lib - Time Entries - Clear Period Signoffs.
 *
 * Clears any prior employee confirmation or manager approval in period_people
 * whenever a time entry in that period changes, recording old values in History.
 *
 * @param {Lib_TimeEntries_ClearPeriodSignoffs_Records}     records     - Records.
 * @param {Lib_TimeEntries_ClearPeriodSignoffs_PayPeriodId} payPeriodId - Pay period id.
 * @param {Lib_TimeEntries_ClearPeriodSignoffs_PersonId}    personId    - Person id.
 * @param {Lib_TimeEntries_ClearPeriodSignoffs_Context}     context     - Context.
 *
 * @returns {Lib_TimeEntries_ClearPeriodSignoffs_Returns}
 *
 * @since 1.0.0
 */
export function clearPeriodSignoffs(records: Lib_TimeEntries_ClearPeriodSignoffs_Records, payPeriodId: Lib_TimeEntries_ClearPeriodSignoffs_PayPeriodId, personId: Lib_TimeEntries_ClearPeriodSignoffs_PersonId, context: Lib_TimeEntries_ClearPeriodSignoffs_Context): Lib_TimeEntries_ClearPeriodSignoffs_Returns {
  const row: Lib_TimeEntries_ClearPeriodSignoffs_Row = records.get(
    'SELECT confirmed_at, approved_at FROM period_people WHERE pay_period_id = ? AND person_id = ?;',
    [
      payPeriodId,
      personId,
    ],
  );

  if (row === undefined) {
    return;
  }

  if (row['confirmed_at'] === null && row['approved_at'] === null) {
    return;
  }

  records.run(
    'UPDATE period_people SET confirmed_at = NULL, approved_at = NULL, approved_by = NULL WHERE pay_period_id = ? AND person_id = ?;',
    [
      payPeriodId,
      personId,
    ],
  );

  if (typeof row['confirmed_at'] === 'string') {
    appendHistory(records, {
      action: 'edit',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      correlationId: context['correlationId'],
      entityId: `${String(payPeriodId)}:${String(personId)}`,
      entityType: 'period_person',
      fieldName: 'confirmed_at',
      metadataJson: JSON.stringify({
        payPeriodId,
        personId,
      }),
      newValue: '',
      occurredAt: context['occurredAt'],
      oldValue: row['confirmed_at'],
      summary: 'Cleared employee confirmation after a time entry changed.',
    });
  }

  if (typeof row['approved_at'] === 'string') {
    appendHistory(records, {
      action: 'edit',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      correlationId: context['correlationId'],
      entityId: `${String(payPeriodId)}:${String(personId)}`,
      entityType: 'period_person',
      fieldName: 'approved_at',
      metadataJson: JSON.stringify({
        payPeriodId,
        personId,
      }),
      newValue: '',
      occurredAt: context['occurredAt'],
      oldValue: row['approved_at'],
      summary: 'Cleared manager approval after a time entry changed.',
    });
  }

  return;
}

/**
 * Lib - Time Entries - Clock Out Time Entry.
 *
 * Ends an open active shift using the manager's chosen real end time (or now),
 * requires a reason, resolves missing_clock_out, and writes correlated History.
 *
 * @param {Lib_TimeEntries_ClockOutTimeEntry_Records} records - Records.
 * @param {Lib_TimeEntries_ClockOutTimeEntry_EntryId} entryId - Entry id.
 * @param {Lib_TimeEntries_ClockOutTimeEntry_Input}   input   - Input.
 * @param {Lib_TimeEntries_ClockOutTimeEntry_Context} context - Context.
 *
 * @returns {Lib_TimeEntries_ClockOutTimeEntry_Returns}
 *
 * @since 1.0.0
 */
export function clockOutTimeEntry(records: Lib_TimeEntries_ClockOutTimeEntry_Records, entryId: Lib_TimeEntries_ClockOutTimeEntry_EntryId, input: Lib_TimeEntries_ClockOutTimeEntry_Input, context: Lib_TimeEntries_ClockOutTimeEntry_Context): Lib_TimeEntries_ClockOutTimeEntry_Returns {
  const clock: Lib_TimeEntries_ClockOutTimeEntry_Clock = context['clock'] ?? systemClock;
  const reasonNote: Lib_TimeEntries_ClockOutTimeEntry_ReasonNote = validateReason(input['reasonCode'], input['reasonNote']);

  return records.transaction(() => {
    const current: Lib_TimeEntries_ClockOutTimeEntry_Current = getTimeEntryById(records, entryId);

    if (current === undefined) {
      throw new Error('Time entry not found.');
    }

    assertCanManagePersonTime({
      id: context['actorId'],
      role: context['actorRole'],
    }, current['personId']);

    if (current['status'] !== 'active') {
      throw new Error('Voided entries cannot be changed.');
    }

    if (current['startAt'] === null || current['endAt'] !== null) {
      throw new Error('This shift is already closed.');
    }

    assertPayPeriodUnlocked(records, current['payPeriodId']);

    const settings: Lib_TimeEntries_ClockOutTimeEntry_Settings = getAllSettings(records);
    const timeZone: Lib_TimeEntries_ClockOutTimeEntry_TimeZone = (typeof settings['time_zone'] === 'string') ? settings['time_zone'] : 'UTC';
    let endAt: Lib_TimeEntries_ClockOutTimeEntry_EndAt = clock.now().toISOString();

    if (input['endAt'] !== undefined) {
      endAt = input['endAt'];
    } else if (input['endTime'] !== undefined) {
      endAt = localDateTimeToUtcIso(input['endDate'] ?? current['workDate'], input['endTime'], timeZone);
    }

    if (endAt <= current['startAt']) {
      throw new Error('Enter an end time after the start time.');
    }

    assertNoOverlappingTimedEntry(records, {
      endAt,
      excludeEntryId: entryId,
      personId: current['personId'],
      startAt: current['startAt'],
      workDate: current['workDate'],
    });

    records.run('UPDATE time_entries SET end_at = ? WHERE id = ?;', [
      endAt,
      entryId,
    ]);

    const occurredAt: Lib_TimeEntries_ClockOutTimeEntry_OccurredAt = clock.now().toISOString();
    const correlationId: Lib_TimeEntries_ClockOutTimeEntry_CorrelationId = randomUUID();
    const person: Lib_TimeEntries_ClockOutTimeEntry_Person = getPersonById(records, current['personId']);
    const personLabel: Lib_TimeEntries_ClockOutTimeEntry_PersonLabel = (person === undefined) ? 'employee' : person['displayName'];

    clearPeriodSignoffs(records, current['payPeriodId'], current['personId'], {
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      correlationId,
      occurredAt,
    });

    appendHistory(records, {
      action: 'edit',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      correlationId,
      entityId: String(entryId),
      entityType: 'time_entry',
      fieldName: 'end_at',
      metadataJson: JSON.stringify({
        ownTime: context['actorId'] === current['personId'],
        personId: current['personId'],
        workDate: current['workDate'],
      }),
      newValue: endAt,
      occurredAt,
      oldValue: '',
      origin: current['origin'],
      reasonCode: input['reasonCode'],
      reasonNote: reasonNote ?? undefined,
      summary: `Clocked out ${personLabel} on ${current['workDate']}.`,
    });

    resolveOpenFlagsForEntry(records, entryId, ['missing_clock_out'], {
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      correlationId,
      occurredAt,
      personId: current['personId'],
      reasonCode: input['reasonCode'],
      reasonNote,
    });

    const updated: Lib_TimeEntries_ClockOutTimeEntry_Updated = getTimeEntryById(records, entryId);

    if (updated === undefined) {
      throw new Error('Could not read updated time entry.');
    }

    syncShortMealBreakFlags(records, clock);

    return updated;
  });
}

/**
 * Lib - Time Entries - Compute Entry Duration Minutes.
 *
 * Computes whole payable minutes for an active time entry (returning 0 for
 * voided rows and elapsed minutes for open shifts).
 *
 * @param {Lib_TimeEntries_ComputeEntryDurationMinutes_Entry} entry - Entry.
 * @param {Lib_TimeEntries_ComputeEntryDurationMinutes_Now}   now   - Now.
 *
 * @returns {Lib_TimeEntries_ComputeEntryDurationMinutes_Returns}
 *
 * @since 1.0.0
 */
export function computeEntryDurationMinutes(entry: Lib_TimeEntries_ComputeEntryDurationMinutes_Entry, now: Lib_TimeEntries_ComputeEntryDurationMinutes_Now): Lib_TimeEntries_ComputeEntryDurationMinutes_Returns {
  if (entry['status'] !== 'active') {
    return 0;
  }

  if (entry['minutes'] !== null) {
    return Math.max(0, entry['minutes']);
  }

  if (entry['startAt'] === null) {
    return 0;
  }

  const startMs: Lib_TimeEntries_ComputeEntryDurationMinutes_StartMs = Date.parse(entry['startAt']);
  const endMs: Lib_TimeEntries_ComputeEntryDurationMinutes_EndMs = (entry['endAt'] !== null) ? Date.parse(entry['endAt']) : now.getTime();

  return (endMs > startMs) ? Math.floor((endMs - startMs) / 60000) : 0;
}

/**
 * Lib - Time Entries - Edit Time Entry.
 *
 * Applies manager/admin edits to an active time entry without ever altering
 * underlying punches, writing one correlated History row per changed field.
 *
 * @param {Lib_TimeEntries_EditTimeEntry_Records} records - Records.
 * @param {Lib_TimeEntries_EditTimeEntry_EntryId} entryId - Entry id.
 * @param {Lib_TimeEntries_EditTimeEntry_Patch}   patch   - Patch.
 * @param {Lib_TimeEntries_EditTimeEntry_Context} context - Context.
 *
 * @returns {Lib_TimeEntries_EditTimeEntry_Returns}
 *
 * @since 1.0.0
 */
export function editTimeEntry(records: Lib_TimeEntries_EditTimeEntry_Records, entryId: Lib_TimeEntries_EditTimeEntry_EntryId, patch: Lib_TimeEntries_EditTimeEntry_Patch, context: Lib_TimeEntries_EditTimeEntry_Context): Lib_TimeEntries_EditTimeEntry_Returns {
  const clock: Lib_TimeEntries_EditTimeEntry_Clock = context['clock'] ?? systemClock;
  const reasonNote: Lib_TimeEntries_EditTimeEntry_ReasonNote = validateReason(patch['reasonCode'], patch['reasonNote']);

  return records.transaction(() => {
    const current: Lib_TimeEntries_EditTimeEntry_Current = getTimeEntryById(records, entryId);

    if (current === undefined) {
      throw new Error('Time entry not found.');
    }

    assertCanManagePersonTime({
      id: context['actorId'],
      role: context['actorRole'],
    }, current['personId']);

    if (current['status'] !== 'active') {
      throw new Error('Voided entries cannot be changed.');
    }

    assertPayPeriodUnlocked(records, current['payPeriodId']);

    const settings: Lib_TimeEntries_EditTimeEntry_Settings = getAllSettings(records);
    const timeZone: Lib_TimeEntries_EditTimeEntry_TimeZone = (typeof settings['time_zone'] === 'string') ? settings['time_zone'] : 'UTC';
    const nextType: Lib_TimeEntries_EditTimeEntry_NextType = patch['type'] ?? current['type'];
    const nextWorkDate: Lib_TimeEntries_EditTimeEntry_NextWorkDate = patch['workDate'] ?? current['workDate'];

    if (isIsoDateString(nextWorkDate) === false) {
      throw new Error('Use YYYY-MM-DD date format.');
    }

    const isTimed: Lib_TimeEntries_EditTimeEntry_IsTimed = (
      nextType === 'worked'
      || nextType === 'client_site'
      || nextType === 'remote'
    );
    let nextStartAt: Lib_TimeEntries_EditTimeEntry_NextStartAt = current['startAt'];
    let nextEndAt: Lib_TimeEntries_EditTimeEntry_NextEndAt = current['endAt'];
    let nextMinutes: Lib_TimeEntries_EditTimeEntry_NextMinutes = current['minutes'];
    let nextSiteName: Lib_TimeEntries_EditTimeEntry_NextSiteName = current['siteName'];

    if (patch['siteName'] !== undefined) {
      nextSiteName = (patch['siteName'] === null || patch['siteName'].trim() === '') ? null : patch['siteName'].trim();
    }

    let nextNote: Lib_TimeEntries_EditTimeEntry_NextNote = current['note'];

    if (patch['note'] !== undefined) {
      nextNote = (patch['note'] === null || patch['note'].trim() === '') ? null : patch['note'].trim();
    }
    const nextMissedMealBreak: Lib_TimeEntries_EditTimeEntry_NextMissedMealBreak = patch['missedMealBreak'] ?? current['missedMealBreak'];

    if (isTimed === true) {
      nextMinutes = null;

      if (patch['startAt'] !== undefined) {
        nextStartAt = patch['startAt'];
      } else if (patch['startTime'] !== undefined) {
        nextStartAt = localDateTimeToUtcIso(nextWorkDate, patch['startTime'], timeZone);
      }

      if (patch['endAt'] !== undefined) {
        nextEndAt = patch['endAt'];
      } else if (patch['endTime'] !== undefined) {
        nextEndAt = (patch['endTime'] === null || patch['endTime'].trim() === '') ? null : localDateTimeToUtcIso(patch['endDate'] ?? nextWorkDate, patch['endTime'], timeZone);
      }

      if (nextStartAt === null) {
        throw new Error('Fill in the start time.');
      }

      if (nextEndAt !== null && nextEndAt <= nextStartAt) {
        throw new Error('Enter an end time after the start time.');
      }

      if (nextType === 'client_site') {
        if (nextSiteName === null || nextSiteName === '') {
          throw new Error('Fill in the client or site name.');
        }
      } else {
        nextSiteName = null;
      }

      assertNoOverlappingTimedEntry(records, {
        endAt: nextEndAt,
        excludeEntryId: entryId,
        personId: current['personId'],
        startAt: nextStartAt,
        workDate: nextWorkDate,
      });
    } else {
      nextStartAt = null;
      nextEndAt = null;
      nextSiteName = null;

      if (patch['minutes'] !== undefined) {
        nextMinutes = patch['minutes'];
      }

      if (
        nextMinutes === null
        || Number.isInteger(nextMinutes) === false
        || nextMinutes <= 0
        || nextMinutes > 1440
      ) {
        throw new Error('Enter hours greater than 0 and up to 24.');
      }
    }

    const nextPayPeriodId: Lib_TimeEntries_EditTimeEntry_NextPayPeriodId = getOrCreatePayPeriodForDate(records, nextWorkDate, settings);

    if (nextPayPeriodId !== current['payPeriodId']) {
      assertPayPeriodUnlocked(records, nextPayPeriodId);
    }

    const changes: Lib_TimeEntries_EditTimeEntry_Changes = [];

    if (nextType !== current['type']) {
      changes.push({
        field: 'type',
        newValue: nextType,
        oldValue: current['type'],
      });
    }

    if (nextWorkDate !== current['workDate']) {
      changes.push({
        field: 'work_date',
        newValue: nextWorkDate,
        oldValue: current['workDate'],
      });
    }

    if (nextStartAt !== current['startAt']) {
      changes.push({
        field: 'start_at',
        newValue: nextStartAt ?? '',
        oldValue: current['startAt'] ?? '',
      });
    }

    if (nextEndAt !== current['endAt']) {
      changes.push({
        field: 'end_at',
        newValue: nextEndAt ?? '',
        oldValue: current['endAt'] ?? '',
      });
    }

    if (nextMinutes !== current['minutes']) {
      changes.push({
        field: 'minutes',
        newValue: (nextMinutes === null) ? '' : String(nextMinutes),
        oldValue: (current['minutes'] === null) ? '' : String(current['minutes']),
      });
    }

    if (nextSiteName !== current['siteName']) {
      changes.push({
        field: 'site_name',
        newValue: nextSiteName ?? '',
        oldValue: current['siteName'] ?? '',
      });
    }

    if (nextNote !== current['note']) {
      changes.push({
        field: 'note',
        newValue: nextNote ?? '',
        oldValue: current['note'] ?? '',
      });
    }

    if (nextMissedMealBreak !== current['missedMealBreak']) {
      changes.push({
        field: 'missed_meal_break',
        newValue: String(nextMissedMealBreak),
        oldValue: String(current['missedMealBreak']),
      });
    }

    if (changes.length === 0) {
      return current;
    }

    records.run(
      'UPDATE time_entries SET pay_period_id = ?, type = ?, work_date = ?, start_at = ?, end_at = ?, minutes = ?, missed_meal_break = ?, site_name = ?, note = ? WHERE id = ?;',
      [
        nextPayPeriodId,
        nextType,
        nextWorkDate,
        nextStartAt,
        nextEndAt,
        nextMinutes,
        (nextMissedMealBreak === true) ? 1 : 0,
        nextSiteName,
        nextNote,
        entryId,
      ],
    );

    const occurredAt: Lib_TimeEntries_EditTimeEntry_OccurredAt = clock.now().toISOString();
    const correlationId: Lib_TimeEntries_EditTimeEntry_CorrelationId = randomUUID();
    const person: Lib_TimeEntries_EditTimeEntry_Person = getPersonById(records, current['personId']);
    const personLabel: Lib_TimeEntries_EditTimeEntry_PersonLabel = (person === undefined) ? 'employee' : person['displayName'];

    clearPeriodSignoffs(records, current['payPeriodId'], current['personId'], {
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      correlationId,
      occurredAt,
    });

    if (nextPayPeriodId !== current['payPeriodId']) {
      clearPeriodSignoffs(records, nextPayPeriodId, current['personId'], {
        actorId: context['actorId'],
        actorLabel: context['actorLabel'],
        correlationId,
        occurredAt,
      });
    }

    for (const change of changes) {
      appendHistory(records, {
        action: 'edit',
        actorId: context['actorId'],
        actorLabel: context['actorLabel'],
        actorType: 'person',
        correlationId,
        entityId: String(entryId),
        entityType: 'time_entry',
        fieldName: change['field'],
        metadataJson: JSON.stringify({
          ownTime: context['actorId'] === current['personId'],
          personId: current['personId'],
          workDate: nextWorkDate,
        }),
        newValue: change['newValue'],
        occurredAt,
        oldValue: change['oldValue'],
        origin: current['origin'],
        reasonCode: patch['reasonCode'],
        reasonNote: reasonNote ?? undefined,
        summary: `Updated ${timeEntryFieldLabels[change['field']] ?? change['field']} on ${nextWorkDate} for ${personLabel}.`,
      });
    }

    if (current['endAt'] === null && nextEndAt !== null) {
      resolveOpenFlagsForEntry(records, entryId, ['missing_clock_out'], {
        actorId: context['actorId'],
        actorLabel: context['actorLabel'],
        correlationId,
        occurredAt,
        personId: current['personId'],
        reasonCode: patch['reasonCode'],
        reasonNote,
      });
    }

    if (nextType === 'client_site' || nextType === 'remote') {
      resolveOpenFlagsForEntry(records, entryId, ['outside_area'], {
        actorId: context['actorId'],
        actorLabel: context['actorLabel'],
        correlationId,
        occurredAt,
        personId: current['personId'],
        reasonCode: patch['reasonCode'],
        reasonNote,
      });
    }

    if (nextStartAt !== null && nextEndAt !== null) {
      const durationMinutes: Lib_TimeEntries_EditTimeEntry_DurationMinutes = Math.floor((Date.parse(nextEndAt) - Date.parse(nextStartAt)) / 60000);
      const shortLimit: Lib_TimeEntries_EditTimeEntry_ShortLimit = Number(settings['short_shift_minutes']);
      const longLimit: Lib_TimeEntries_EditTimeEntry_LongLimit = Number(settings['missing_clock_out_hours']) * 60;

      if (durationMinutes >= shortLimit) {
        resolveOpenFlagsForEntry(records, entryId, ['short_shift'], {
          actorId: context['actorId'],
          actorLabel: context['actorLabel'],
          correlationId,
          occurredAt,
          personId: current['personId'],
          reasonCode: patch['reasonCode'],
          reasonNote,
        });
      }

      if (durationMinutes <= longLimit) {
        resolveOpenFlagsForEntry(records, entryId, ['long_shift'], {
          actorId: context['actorId'],
          actorLabel: context['actorLabel'],
          correlationId,
          occurredAt,
          personId: current['personId'],
          reasonCode: patch['reasonCode'],
          reasonNote,
        });
      }
    }

    const updated: Lib_TimeEntries_EditTimeEntry_Updated = getTimeEntryById(records, entryId);

    if (updated === undefined) {
      throw new Error('Could not read updated time entry.');
    }

    syncShortMealBreakFlags(records, clock);

    return updated;
  });
}

/**
 * Lib - Time Entries - Get Person Timesheet.
 *
 * Loads one person's entries for a pay period grouped by workweek, paired with
 * punch metadata, open flags, weekly and period totals, and the edit trail.
 *
 * @param {Lib_TimeEntries_GetPersonTimesheet_Records}  records  - Records.
 * @param {Lib_TimeEntries_GetPersonTimesheet_Evidence} evidence - Evidence.
 * @param {Lib_TimeEntries_GetPersonTimesheet_Input}    input    - Input.
 * @param {Lib_TimeEntries_GetPersonTimesheet_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_TimeEntries_GetPersonTimesheet_Returns}
 *
 * @since 1.0.0
 */
export function getPersonTimesheet(records: Lib_TimeEntries_GetPersonTimesheet_Records, evidence: Lib_TimeEntries_GetPersonTimesheet_Evidence, input: Lib_TimeEntries_GetPersonTimesheet_Input, clock: Lib_TimeEntries_GetPersonTimesheet_Clock = systemClock): Lib_TimeEntries_GetPersonTimesheet_Returns {
  const person: Lib_TimeEntries_GetPersonTimesheet_Person = getPersonById(records, input['personId']);

  if (person === undefined) {
    throw new Error('Person not found.');
  }

  syncOpenShiftFlags(records, clock);

  syncShortMealBreakFlags(records, clock);

  const settings: Lib_TimeEntries_GetPersonTimesheet_Settings = getAllSettings(records);
  const now: Lib_TimeEntries_GetPersonTimesheet_Now = clock.now();
  const timeZone: Lib_TimeEntries_GetPersonTimesheet_TimeZone = (typeof settings['time_zone'] === 'string') ? settings['time_zone'] : 'UTC';
  const payPeriods: Lib_TimeEntries_GetPersonTimesheet_PayPeriods = listPayPeriods(records, clock);
  let selectedPeriod: Lib_TimeEntries_GetPersonTimesheet_SelectedPeriod = payPeriods[0];

  if (input['payPeriodId'] !== undefined) {
    selectedPeriod = payPeriods.find((period) => period['id'] === input['payPeriodId']);
  }

  if (selectedPeriod === undefined) {
    throw new Error('Pay period not found.');
  }

  const entryRows: Lib_TimeEntries_GetPersonTimesheet_EntryRows = records.all(
    'SELECT id, person_id, pay_period_id, type, work_date, start_at, end_at, minutes, start_punch_id, end_punch_id, missed_meal_break, site_name, note, origin, status FROM time_entries WHERE person_id = ? AND pay_period_id = ? ORDER BY work_date ASC, COALESCE(start_at, \'\') ASC, id ASC;',
    [
      input['personId'],
      selectedPeriod['id'],
    ],
  );
  const flagRows: Lib_TimeEntries_GetPersonTimesheet_FlagRows = records.all(
    'SELECT r.id, r.kind, r.person_id, p.display_name AS person_display_name, r.time_entry_id, r.gap_start_entry_id, r.punch_id, r.raised_at, r.state, r.break_decision, r.request_type, r.request_date, r.request_start_at, r.request_end_at, r.request_site_name, r.request_note, r.request_missed_meal_break, r.decision_note FROM review_items AS r INNER JOIN people AS p ON p.id = r.person_id WHERE r.person_id = ? AND r.state = \'open\' AND r.time_entry_id IS NOT NULL ORDER BY r.raised_at DESC, r.id DESC;',
    [input['personId']],
  );
  const flagsByEntry: Lib_TimeEntries_GetPersonTimesheet_FlagsByEntry = new Map();

  for (const row of flagRows) {
    const entryId: Lib_TimeEntries_GetPersonTimesheet_EntryId = Number(row['time_entry_id']);
    const gapStartEntry: Lib_TimeEntries_GetPersonTimesheet_GapStartEntry = (typeof row['gap_start_entry_id'] === 'number') ? (getTimeEntryById(records, row['gap_start_entry_id']) ?? null) : null;
    const targetEntry: Lib_TimeEntries_GetPersonTimesheet_GapStartEntry = getTimeEntryById(records, entryId) ?? null;
    const list: Lib_TimeEntries_GetPersonTimesheet_FlagList = flagsByEntry.get(entryId) ?? [];

    list.push(mapReviewItemRow(row, null, targetEntry, gapStartEntry));

    flagsByEntry.set(entryId, list);
  }

  const payroll: Lib_TimeEntries_GetPersonTimesheet_Payroll = computePersonPeriodPayroll(records, {
    endDate: selectedPeriod['endDate'],
    now,
    overtimeEligible: person['overtimeEligible'],
    payPeriodId: selectedPeriod['id'],
    personId: person['id'],
    startDate: selectedPeriod['startDate'],
  });
  const entryViews: Lib_TimeEntries_GetPersonTimesheet_EntryViews = [];
  const entryById: Lib_TimeEntries_GetPersonTimesheet_EntryById = new Map();
  let hasDstChangeNight: Lib_TimeEntries_GetPersonTimesheet_Bool = payroll['hasDstChangeNight'];

  for (const row of entryRows) {
    const entry: Lib_TimeEntries_GetPersonTimesheet_Entry = mapTimeEntryRow(row);
    const startPunch: Lib_TimeEntries_GetPersonTimesheet_StartPunch = (entry['startPunchId'] !== null) ? buildPunchSummary(records, evidence, entry['startPunchId'], {
      id: input['viewerId'],
      role: input['viewerRole'],
    }, false, clock) : null;
    const endPunch: Lib_TimeEntries_GetPersonTimesheet_EndPunch = (entry['endPunchId'] !== null) ? buildPunchSummary(records, evidence, entry['endPunchId'], {
      id: input['viewerId'],
      role: input['viewerRole'],
    }, false, clock) : null;
    const baseView: Lib_TimeEntries_GetPersonTimesheet_EntryView = {
      ...entry,
      durationMinutes: computeEntryDurationMinutes(entry, now),
      endPunch,
      openFlags: flagsByEntry.get(entry['id']) ?? [],
      startPunch,
    };
    let entryView: Lib_TimeEntries_GetPersonTimesheet_EntryView = applyEntryBreakdownToView(baseView, payroll['entryBreakdowns'].get(entry['id']));

    if (
      entryView['showTimeZoneAbbr'] === undefined
      && entry['startAt'] !== null
    ) {
      const startLocalDate: Lib_TimeEntries_GetPersonTimesheet_String = getLocalDateParts(new Date(entry['startAt']), timeZone)['isoDate'];
      const startZoneAbbr: Lib_TimeEntries_GetPersonTimesheet_String = getTimeZoneAbbreviation(entry['startAt'], timeZone);
      const isDstNight: Lib_TimeEntries_GetPersonTimesheet_Bool = isDstChangeDate(startLocalDate, timeZone);

      if (isDstNight === true) {
        hasDstChangeNight = true;
      }

      entryView = {
        ...entryView,
        showTimeZoneAbbr: isDstNight,
        startZoneAbbr,
      };
    }

    entryViews.push(entryView);

    entryById.set(entryView['id'], entryView);
  }

  const assignedEntryIds: Lib_TimeEntries_GetPersonTimesheet_AssignedIds = new Set();
  const weeks: Lib_TimeEntries_GetPersonTimesheet_Weeks = [];
  let extraOpenRegularMinutes: Lib_TimeEntries_GetPersonTimesheet_Number = 0;

  for (const payrollWeek of payroll['weeks']) {
    const entriesInWeek: Lib_TimeEntries_GetPersonTimesheet_WeekList = [];
    let openShiftMinutesInWeek: Lib_TimeEntries_GetPersonTimesheet_Number = 0;

    for (const entryId of payrollWeek['entryIds']) {
      const view: Lib_TimeEntries_GetPersonTimesheet_EntryViewMaybe = entryById.get(entryId);

      if (view !== undefined && assignedEntryIds.has(entryId) === false) {
        assignedEntryIds.add(entryId);

        entriesInWeek.push(view);

        if (
          view['status'] === 'active'
          && view['startAt'] !== null
          && view['endAt'] === null
        ) {
          openShiftMinutesInWeek += view['durationMinutes'];
        }
      }
    }

    entriesInWeek.sort((left, right) => {
      if (left['workDate'] !== right['workDate']) {
        return left['workDate'].localeCompare(right['workDate']);
      }

      const leftStart: Lib_TimeEntries_GetPersonTimesheet_String = left['startAt'] ?? '';
      const rightStart: Lib_TimeEntries_GetPersonTimesheet_String = right['startAt'] ?? '';

      if (leftStart !== rightStart) {
        return leftStart.localeCompare(rightStart);
      }

      return left['id'] - right['id'];
    });

    extraOpenRegularMinutes += openShiftMinutesInWeek;

    const weekGroup: Lib_TimeEntries_GetPersonTimesheet_WeekGroup = {
      dstWeekHours: payrollWeek['dstWeekHours'],
      entries: entriesInWeek,
      totals: {
        ...payrollWeek['totals'],
        regularMinutes: payrollWeek['totals']['regularMinutes'] + openShiftMinutesInWeek,
        totalMinutes: payrollWeek['totals']['totalMinutes'] + openShiftMinutesInWeek,
        workedMinutes: payrollWeek['totals']['workedMinutes'] + openShiftMinutesInWeek,
      },
      transitionComparison: payrollWeek['transitionComparison'],
      weekEndDate: payrollWeek['weekEndDate'],
      weekStartDate: payrollWeek['weekStartDate'],
      weekStillOpen: payrollWeek['weekStillOpen'],
      workweekChanged: payrollWeek['workweekChanged'],
    };

    weeks.push(weekGroup);
  }

  // Attach any leftover entries (e.g. voided-only weeks or open-only weeks) cleanly to a week group.
  const activeRules: Lib_TimeEntries_GetPersonTimesheet_Rules = getEffectiveRulesAt(records, now.toISOString(), settings);
  const workweekStartDay: Lib_TimeEntries_GetPersonTimesheet_WorkweekStartDay = activeRules['workweek_start_day'];
  const leftoverMap: Lib_TimeEntries_GetPersonTimesheet_WeekMap = new Map();

  for (const entryView of entryViews) {
    if (assignedEntryIds.has(entryView['id']) === true) {
      continue;
    }

    const weekStart: Lib_TimeEntries_GetPersonTimesheet_WeekStart = getWorkweekStartDate(entryView['workDate'], workweekStartDay);
    const list: Lib_TimeEntries_GetPersonTimesheet_WeekList = leftoverMap.get(weekStart) ?? [];

    list.push(entryView);

    leftoverMap.set(weekStart, list);
  }

  const leftoverKeys: Lib_TimeEntries_GetPersonTimesheet_WeekKeys = [...leftoverMap.keys()].sort();

  for (const weekStart of leftoverKeys) {
    const list: Lib_TimeEntries_GetPersonTimesheet_WeekList = leftoverMap.get(weekStart) ?? [];
    const existingWeek: Lib_TimeEntries_GetPersonTimesheet_WeekGroupMaybe = weeks.find((week) => week['weekStartDate'] === weekStart);

    if (existingWeek !== undefined) {
      existingWeek['entries'].push(...list);
    } else {
      const leftoverTotals: Lib_TimeEntries_GetPersonTimesheet_Totals = summarizeEntriesTotals(list);

      extraOpenRegularMinutes += leftoverTotals['workedMinutes'];

      weeks.push({
        dstWeekHours: null,
        entries: list,
        totals: leftoverTotals,
        transitionComparison: null,
        weekEndDate: addCalendarDays(weekStart, 6),
        weekStartDate: weekStart,
        weekStillOpen: addCalendarDays(weekStart, 6) > selectedPeriod['endDate'],
        workweekChanged: false,
      });
    }
  }

  weeks.sort((left, right) => left['weekStartDate'].localeCompare(right['weekStartDate']));

  const totals: Lib_TimeEntries_GetPersonTimesheet_Totals = {
    ...payroll['totals'],
    regularMinutes: payroll['totals']['regularMinutes'] + extraOpenRegularMinutes,
    totalMinutes: payroll['totals']['totalMinutes'] + extraOpenRegularMinutes,
    workedMinutes: payroll['totals']['workedMinutes'] + extraOpenRegularMinutes,
  };
  const changes: Lib_TimeEntries_GetPersonTimesheet_Changes = listEmployeeEditTrail(
    records,
    input['personId'],
    selectedPeriod['id'],
  );
  const periodStatus: Lib_TimeEntries_GetPersonTimesheet_PeriodStatus = getPersonPeriodStatus(records, selectedPeriod, person['id'], {
    id: input['viewerId'],
    role: input['viewerRole'],
  }, settings);
  const revisions: Lib_TimeEntries_GetPersonTimesheet_Revisions = listPeriodRevisions(records, selectedPeriod['id']);
  const periodAnchorIso: Lib_TimeEntries_GetPersonTimesheet_String = localDateTimeToUtcIso(selectedPeriod['startDate'], '12:00', timeZone);
  const periodRules: Lib_TimeEntries_GetPersonTimesheet_Rules = getEffectiveRulesAt(records, periodAnchorIso, settings);

  return {
    approveBlockReason: periodStatus['approveBlockReason'],
    canApprove: periodStatus['canApprove'],
    canEdit: (
      input['viewerRole'] === 'admin'
      || (
        input['viewerRole'] === 'manager'
        && input['viewerId'] !== input['personId']
      )
    ),
    changes,
    hasDstChangeNight,
    hasOpenShift: periodStatus['hasOpenShift'],
    hasWeekStillOpen: payroll['hasWeekStillOpen'],
    hasWorkweekChanged: payroll['hasWorkweekChanged'],
    mealDeductionEnabled: periodRules['meal_deduction_enabled'] === true || activeRules['meal_deduction_enabled'] === true,
    openPeriodFixRequestsCount: periodStatus['openFixRequestsCount'],
    openPeriodFlagsCount: periodStatus['openFlagsCount'],
    payPeriods,
    period: selectedPeriod,
    person,
    revisions,
    signoff: periodStatus['signoff'],
    totals,
    weeks,
  };
}

/**
 * Lib - Time Entries - Get Punch Location Details.
 *
 * Returns office geometry and retained GPS evidence for one punch, logging an
 * evidence_views row whenever a Manager or Admin inspects another person's GPS.
 *
 * @param {Lib_TimeEntries_GetPunchLocationDetails_Records}  records  - Records.
 * @param {Lib_TimeEntries_GetPunchLocationDetails_Evidence} evidence - Evidence.
 * @param {Lib_TimeEntries_GetPunchLocationDetails_Input}    input    - Input.
 * @param {Lib_TimeEntries_GetPunchLocationDetails_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_TimeEntries_GetPunchLocationDetails_Returns}
 *
 * @since 1.0.0
 */
export function getPunchLocationDetails(records: Lib_TimeEntries_GetPunchLocationDetails_Records, evidence: Lib_TimeEntries_GetPunchLocationDetails_Evidence, input: Lib_TimeEntries_GetPunchLocationDetails_Input, clock: Lib_TimeEntries_GetPunchLocationDetails_Clock = systemClock): Lib_TimeEntries_GetPunchLocationDetails_Returns {
  const punchRow: Lib_TimeEntries_GetPunchLocationDetails_PunchRow = records.get(
    'SELECT id, person_id FROM punches WHERE id = ?;',
    [input['punchId']],
  );

  if (punchRow === undefined) {
    return 'not_found';
  }

  const punchPersonId: Lib_TimeEntries_GetPunchLocationDetails_PunchPersonId = Number(punchRow['person_id']);
  const isManagerOrAdmin: Lib_TimeEntries_GetPunchLocationDetails_IsManagerOrAdmin = input['viewerRole'] === 'admin' || input['viewerRole'] === 'manager';

  if (isManagerOrAdmin === false && punchPersonId !== input['viewerId']) {
    return 'forbidden';
  }

  const summary: Lib_TimeEntries_GetPunchLocationDetails_Summary = buildPunchSummary(
    records,
    evidence,
    input['punchId'],
    {
      id: input['viewerId'],
      role: input['viewerRole'],
    },
    true,
    clock,
  );

  if (summary === null || summary['location'] === null) {
    return 'not_found';
  }

  return summary['location'];
}

/**
 * Lib - Time Entries - Get Time Entry By ID.
 *
 * Reads one time_entries row by primary key and maps it into a typed record
 * so edit, void, and clock-out operations share one consistent lookup path.
 *
 * @param {Lib_TimeEntries_GetTimeEntryById_Records} records - Records.
 * @param {Lib_TimeEntries_GetTimeEntryById_EntryId} entryId - Entry id.
 *
 * @returns {Lib_TimeEntries_GetTimeEntryById_Returns}
 *
 * @since 1.0.0
 */
export function getTimeEntryById(records: Lib_TimeEntries_GetTimeEntryById_Records, entryId: Lib_TimeEntries_GetTimeEntryById_EntryId): Lib_TimeEntries_GetTimeEntryById_Returns {
  const row: Lib_TimeEntries_GetTimeEntryById_Row = records.get(
    'SELECT id, person_id, pay_period_id, type, work_date, start_at, end_at, minutes, start_punch_id, end_punch_id, missed_meal_break, site_name, note, origin, status FROM time_entries WHERE id = ?;',
    [entryId],
  );

  return (row === undefined) ? undefined : mapTimeEntryRow(row);
}

/**
 * Lib - Time Entries - Map History Row.
 *
 * Converts a raw SQLite history row into a typed Shared_HistoryRecord with
 * normalized nullable text and numeric fields for display and API responses.
 *
 * @param {Lib_TimeEntries_MapHistoryRow_Row} row - Row.
 *
 * @returns {Lib_TimeEntries_MapHistoryRow_Returns}
 *
 * @since 1.0.0
 */
export function mapHistoryRow(row: Lib_TimeEntries_MapHistoryRow_Row): Lib_TimeEntries_MapHistoryRow_Returns {
  let actorType: Lib_TimeEntries_MapHistoryRow_ActorType = 'system';

  if (row['actor_type'] === 'user') {
    actorType = 'user';
  } else if (row['actor_type'] === 'person') {
    actorType = 'person';
  }

  return {
    action: String(row['action']),
    actorId: (typeof row['actor_id'] === 'number') ? row['actor_id'] : null,
    actorLabel: String(row['actor_label']),
    actorType,
    correlationId: (typeof row['correlation_id'] === 'string') ? row['correlation_id'] : null,
    entityId: (typeof row['entity_id'] === 'string') ? row['entity_id'] : null,
    entityType: String(row['entity_type']),
    fieldName: (typeof row['field_name'] === 'string') ? row['field_name'] : null,
    id: Number(row['id']),
    newValue: (typeof row['new_value'] === 'string') ? row['new_value'] : null,
    occurredAt: String(row['occurred_at']),
    oldValue: (typeof row['old_value'] === 'string') ? row['old_value'] : null,
    origin: (typeof row['origin'] === 'string') ? row['origin'] : null,
    reasonCode: (typeof row['reason_code'] === 'string') ? row['reason_code'] : null,
    reasonNote: (typeof row['reason_note'] === 'string') ? row['reason_note'] : null,
    summary: String(row['summary']),
  };
}

/**
 * Lib - Time Entries - Map Review Item Row.
 *
 * Converts a joined review_items row plus optional punch and time entry objects
 * into a typed Shared_ReviewItemRecord.
 *
 * @param {Lib_TimeEntries_MapReviewItemRow_Row}       row       - Row.
 * @param {Lib_TimeEntries_MapReviewItemRow_Punch}     punch     - Punch.
 * @param {Lib_TimeEntries_MapReviewItemRow_TimeEntry} timeEntry - Time entry.
 *
 * @returns {Lib_TimeEntries_MapReviewItemRow_Returns}
 *
 * @since 1.0.0
 */
export function mapReviewItemRow(row: Lib_TimeEntries_MapReviewItemRow_Row, punch: Lib_TimeEntries_MapReviewItemRow_Punch, timeEntry: Lib_TimeEntries_MapReviewItemRow_TimeEntry, gapStartEntry?: Lib_TimeEntries_MapReviewItemRow_GapStartEntry): Lib_TimeEntries_MapReviewItemRow_Returns {
  const kind: Lib_TimeEntries_MapReviewItemRow_Kind = String(row['kind']) as Lib_TimeEntries_MapReviewItemRow_Kind;
  const state: Lib_TimeEntries_MapReviewItemRow_State = String(row['state']) as Lib_TimeEntries_MapReviewItemRow_State;
  const breakDecision: Lib_TimeEntries_MapReviewItemRow_BreakDecision = (row['break_decision'] === 'pay' || row['break_decision'] === 'keep_unpaid') ? row['break_decision'] : null;
  let requestType: Lib_TimeEntries_MapReviewItemRow_RequestType = null;

  if (
    row['request_type'] === 'worked'
    || row['request_type'] === 'client_site'
    || row['request_type'] === 'remote'
  ) {
    requestType = row['request_type'];
  }

  const gapStartAt: Lib_TimeEntries_MapReviewItemRow_GapTimestamp = (
    gapStartEntry !== undefined
    && gapStartEntry !== null
    && gapStartEntry['endAt'] !== null
  ) ? gapStartEntry['endAt'] : null;
  const gapEndAt: Lib_TimeEntries_MapReviewItemRow_GapTimestamp = (
    timeEntry !== null
    && timeEntry['startAt'] !== null
    && kind === 'short_meal_break'
  ) ? timeEntry['startAt'] : null;
  let gapMinutes: Lib_TimeEntries_MapReviewItemRow_GapMinutes = null;

  if (gapStartAt !== null && gapEndAt !== null) {
    gapMinutes = Math.max(0, Math.floor((Date.parse(gapEndAt) - Date.parse(gapStartAt)) / 60000));
  }

  return {
    breakDecision,
    decisionNote: (typeof row['decision_note'] === 'string') ? row['decision_note'] : null,
    gapEndAt,
    gapMinutes,
    gapStartAt,
    gapStartEntryId: (typeof row['gap_start_entry_id'] === 'number') ? row['gap_start_entry_id'] : null,
    id: Number(row['id']),
    kind,
    personDisplayName: (typeof row['person_display_name'] === 'string') ? row['person_display_name'] : '',
    personId: Number(row['person_id']),
    punch,
    punchId: (typeof row['punch_id'] === 'number') ? row['punch_id'] : null,
    raisedAt: String(row['raised_at']),
    requestDate: (typeof row['request_date'] === 'string') ? row['request_date'] : null,
    requestEndAt: (typeof row['request_end_at'] === 'string') ? row['request_end_at'] : null,
    requestMissedMealBreak: Number(row['request_missed_meal_break'] ?? 0) === 1,
    requestNote: (typeof row['request_note'] === 'string') ? row['request_note'] : null,
    requestSiteName: (typeof row['request_site_name'] === 'string') ? row['request_site_name'] : null,
    requestStartAt: (typeof row['request_start_at'] === 'string') ? row['request_start_at'] : null,
    requestType,
    state,
    timeEntry,
    timeEntryId: (typeof row['time_entry_id'] === 'number') ? row['time_entry_id'] : null,
  };
}

/**
 * Lib - Time Entries - Map Time Entry Row.
 *
 * Converts a raw time_entries SQLite row into a typed Shared_TimeEntryRecord
 * with normalized enum types and nullable punch references.
 *
 * @param {Lib_TimeEntries_MapTimeEntryRow_Row} row - Row.
 *
 * @returns {Lib_TimeEntries_MapTimeEntryRow_Returns}
 *
 * @since 1.0.0
 */
export function mapTimeEntryRow(row: Lib_TimeEntries_MapTimeEntryRow_Row): Lib_TimeEntries_MapTimeEntryRow_Returns {
  const type: Lib_TimeEntries_MapTimeEntryRow_Type = String(row['type']) as Lib_TimeEntries_MapTimeEntryRow_Type;
  const origin: Lib_TimeEntries_MapTimeEntryRow_Origin = String(row['origin']) as Lib_TimeEntries_MapTimeEntryRow_Origin;
  const status: Lib_TimeEntries_MapTimeEntryRow_Status = (row['status'] === 'voided') ? 'voided' : 'active';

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
    status,
    type,
    workDate: String(row['work_date']),
  };
}

/**
 * Lib - Time Entries - Record Location Evidence View.
 *
 * Writes one evidence_views row per viewer, punch, and company day when a
 * Manager or Admin views another person's punch coordinates.
 *
 * @param {Lib_TimeEntries_RecordLocationEvidenceView_Records}       records       - Records.
 * @param {Lib_TimeEntries_RecordLocationEvidenceView_Viewer}        viewer        - Viewer.
 * @param {Lib_TimeEntries_RecordLocationEvidenceView_PunchPersonId} punchPersonId - Punch person id.
 * @param {Lib_TimeEntries_RecordLocationEvidenceView_PunchId}       punchId       - Punch id.
 * @param {Lib_TimeEntries_RecordLocationEvidenceView_Clock}         [clock]       - Clock.
 *
 * @returns {Lib_TimeEntries_RecordLocationEvidenceView_Returns}
 *
 * @since 1.0.0
 */
export function recordLocationEvidenceView(records: Lib_TimeEntries_RecordLocationEvidenceView_Records, viewer: Lib_TimeEntries_RecordLocationEvidenceView_Viewer, _punchPersonId: Lib_TimeEntries_RecordLocationEvidenceView_PunchPersonId, punchId: Lib_TimeEntries_RecordLocationEvidenceView_PunchId, clock: Lib_TimeEntries_RecordLocationEvidenceView_Clock = systemClock): Lib_TimeEntries_RecordLocationEvidenceView_Returns {
  const isManagerOrAdmin: Lib_TimeEntries_RecordLocationEvidenceView_IsManagerOrAdmin = viewer['role'] === 'admin' || viewer['role'] === 'manager';

  if (isManagerOrAdmin === false) {
    return;
  }

  const settings: Lib_TimeEntries_RecordLocationEvidenceView_Settings = getAllSettings(records);
  const now: Lib_TimeEntries_RecordLocationEvidenceView_Now = clock.now();
  const viewDate: Lib_TimeEntries_RecordLocationEvidenceView_ViewDate = getLocalDateString(now, (typeof settings['time_zone'] === 'string') ? settings['time_zone'] : 'UTC');

  records.run(
    'INSERT OR IGNORE INTO evidence_views (viewed_at, view_date, viewer_id, punch_id, what) VALUES (?, ?, ?, ?, \'location\');',
    [
      now.toISOString(),
      viewDate,
      viewer['id'],
      punchId,
    ],
  );

  return;
}

/**
 * Lib - Time Entries - Resolve Open Flags For Entry.
 *
 * Marks matching open review flags on a time entry as resolved and appends
 * correlated History rows whenever an edit or void fixes their cause.
 *
 * @param {Lib_TimeEntries_ResolveOpenFlagsForEntry_Records} records - Records.
 * @param {Lib_TimeEntries_ResolveOpenFlagsForEntry_EntryId} entryId - Entry id.
 * @param {Lib_TimeEntries_ResolveOpenFlagsForEntry_Kinds}   kinds   - Kinds.
 * @param {Lib_TimeEntries_ResolveOpenFlagsForEntry_Context} context - Context.
 *
 * @returns {Lib_TimeEntries_ResolveOpenFlagsForEntry_Returns}
 *
 * @since 1.0.0
 */
export function resolveOpenFlagsForEntry(records: Lib_TimeEntries_ResolveOpenFlagsForEntry_Records, entryId: Lib_TimeEntries_ResolveOpenFlagsForEntry_EntryId, kinds: Lib_TimeEntries_ResolveOpenFlagsForEntry_Kinds, context: Lib_TimeEntries_ResolveOpenFlagsForEntry_Context): Lib_TimeEntries_ResolveOpenFlagsForEntry_Returns {
  const rows: Lib_TimeEntries_ResolveOpenFlagsForEntry_Rows = records.all(
    'SELECT id, kind FROM review_items WHERE (time_entry_id = ? OR gap_start_entry_id = ?) AND state = \'open\';',
    [
      entryId,
      entryId,
    ],
  );

  for (const row of rows) {
    const kind: Lib_TimeEntries_ResolveOpenFlagsForEntry_Kind = String(row['kind']) as Lib_TimeEntries_ResolveOpenFlagsForEntry_Kind;

    if (kinds !== 'all' && kinds.includes(kind) === false) {
      continue;
    }

    records.run('UPDATE review_items SET state = \'resolved\' WHERE id = ?;', [Number(row['id'])]);

    appendHistory(records, {
      action: 'resolve',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      correlationId: context['correlationId'],
      entityId: String(row['id']),
      entityType: 'review_item',
      fieldName: 'state',
      metadataJson: JSON.stringify({
        kind,
        personId: context['personId'],
        timeEntryId: entryId,
      }),
      newValue: 'resolved',
      occurredAt: context['occurredAt'],
      oldValue: 'open',
      reasonCode: context['reasonCode'],
      reasonNote: context['reasonNote'] ?? undefined,
      summary: `Resolved ${flagKindSummaryLabels[kind] ?? kind} review item after updating time entry.`,
    });
  }

  return;
}

/**
 * Lib - Time Entries - Summarize Entries Totals.
 *
 * Aggregates whole active minutes by category (worked, PTO, sick, holiday) and
 * overall total, excluding voided entries from payable totals.
 *
 * @param {Lib_TimeEntries_SummarizeEntriesTotals_Entries} entries - Entries.
 *
 * @returns {Lib_TimeEntries_SummarizeEntriesTotals_Returns}
 *
 * @since 1.0.0
 */
export function summarizeEntriesTotals(entries: Lib_TimeEntries_SummarizeEntriesTotals_Entries): Lib_TimeEntries_SummarizeEntriesTotals_Returns {
  let worked: Lib_TimeEntries_SummarizeEntriesTotals_Worked = 0;
  let pto: Lib_TimeEntries_SummarizeEntriesTotals_Pto = 0;
  let sick: Lib_TimeEntries_SummarizeEntriesTotals_Sick = 0;
  let holiday: Lib_TimeEntries_SummarizeEntriesTotals_Holiday = 0;

  for (const entry of entries) {
    if (entry['status'] !== 'active') {
      continue;
    }

    if (entry['type'] === 'pto') {
      pto += entry['durationMinutes'];
    } else if (entry['type'] === 'sick') {
      sick += entry['durationMinutes'];
    } else if (entry['type'] === 'holiday') {
      holiday += entry['durationMinutes'];
    } else {
      worked += entry['durationMinutes'];
    }
  }

  return {
    holidayMinutes: holiday,
    ptoMinutes: pto,
    regularMinutes: worked,
    roundingDiffMinutes: 0,
    sickMinutes: sick,
    totalMinutes: worked + pto + sick + holiday,
    weeklyOvertimeMinutes: 0,
    workedMinutes: worked,
  };
}

export { syncOpenShiftFlags };

/**
 * Lib - Time Entries - Void Time Entry.
 *
 * Marks an active time entry as voided instead of deleting it, resolves its
 * open review items, and records the mandatory reason in History.
 *
 * @param {Lib_TimeEntries_VoidTimeEntry_Records} records - Records.
 * @param {Lib_TimeEntries_VoidTimeEntry_EntryId} entryId - Entry id.
 * @param {Lib_TimeEntries_VoidTimeEntry_Input}   input   - Input.
 * @param {Lib_TimeEntries_VoidTimeEntry_Context} context - Context.
 *
 * @returns {Lib_TimeEntries_VoidTimeEntry_Returns}
 *
 * @since 1.0.0
 */
export function voidTimeEntry(records: Lib_TimeEntries_VoidTimeEntry_Records, entryId: Lib_TimeEntries_VoidTimeEntry_EntryId, input: Lib_TimeEntries_VoidTimeEntry_Input, context: Lib_TimeEntries_VoidTimeEntry_Context): Lib_TimeEntries_VoidTimeEntry_Returns {
  const clock: Lib_TimeEntries_VoidTimeEntry_Clock = context['clock'] ?? systemClock;
  const reasonNote: Lib_TimeEntries_VoidTimeEntry_ReasonNote = validateReason(input['reasonCode'], input['reasonNote']);

  return records.transaction(() => {
    const current: Lib_TimeEntries_VoidTimeEntry_Current = getTimeEntryById(records, entryId);

    if (current === undefined) {
      throw new Error('Time entry not found.');
    }

    assertCanManagePersonTime({
      id: context['actorId'],
      role: context['actorRole'],
    }, current['personId']);

    if (current['status'] === 'voided') {
      throw new Error('This time entry is already voided.');
    }

    assertPayPeriodUnlocked(records, current['payPeriodId']);

    records.run('UPDATE time_entries SET status = \'voided\' WHERE id = ?;', [entryId]);

    const occurredAt: Lib_TimeEntries_VoidTimeEntry_OccurredAt = clock.now().toISOString();
    const correlationId: Lib_TimeEntries_VoidTimeEntry_CorrelationId = randomUUID();
    const person: Lib_TimeEntries_VoidTimeEntry_Person = getPersonById(records, current['personId']);
    const personLabel: Lib_TimeEntries_VoidTimeEntry_PersonLabel = (person === undefined) ? 'employee' : person['displayName'];

    clearPeriodSignoffs(records, current['payPeriodId'], current['personId'], {
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      correlationId,
      occurredAt,
    });

    appendHistory(records, {
      action: 'void',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      correlationId,
      entityId: String(entryId),
      entityType: 'time_entry',
      fieldName: 'status',
      metadataJson: JSON.stringify({
        ownTime: context['actorId'] === current['personId'],
        personId: current['personId'],
        workDate: current['workDate'],
      }),
      newValue: 'voided',
      occurredAt,
      oldValue: 'active',
      origin: current['origin'],
      reasonCode: input['reasonCode'],
      reasonNote: reasonNote ?? undefined,
      summary: `Voided ${entryTypeSummaryLabels[current['type']] ?? current['type']} entry on ${current['workDate']} for ${personLabel}.`,
    });

    resolveOpenFlagsForEntry(records, entryId, 'all', {
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      correlationId,
      occurredAt,
      personId: current['personId'],
      reasonCode: input['reasonCode'],
      reasonNote,
    });

    const updated: Lib_TimeEntries_VoidTimeEntry_Updated = getTimeEntryById(records, entryId);

    if (updated === undefined) {
      throw new Error('Could not read voided time entry.');
    }

    syncShortMealBreakFlags(records, clock);

    return updated;
  });
}

/**
 * Lib - Time Entries - Assert Pay Period Unlocked.
 *
 * Verifies that the target pay period is still open before modifying or adding
 * a time entry so callers receive a clean user-facing error.
 *
 * @param {Lib_TimeEntries_AssertPayPeriodUnlocked_Records}     records     - Records.
 * @param {Lib_TimeEntries_AssertPayPeriodUnlocked_PayPeriodId} payPeriodId - Pay period id.
 *
 * @returns {Lib_TimeEntries_AssertPayPeriodUnlocked_Returns}
 *
 * @since 1.0.0
 */
function assertPayPeriodUnlocked(records: Lib_TimeEntries_AssertPayPeriodUnlocked_Records, payPeriodId: Lib_TimeEntries_AssertPayPeriodUnlocked_PayPeriodId): Lib_TimeEntries_AssertPayPeriodUnlocked_Returns {
  const row: Lib_TimeEntries_AssertPayPeriodUnlocked_Row = records.get(
    'SELECT state FROM pay_periods WHERE id = ?;',
    [payPeriodId],
  );

  if (row !== undefined && row['state'] === 'locked') {
    throw new Error('This pay period is locked.');
  }

  return;
}

/**
 * Lib - Time Entries - Validate Reason.
 *
 * Validates that the edit reason code belongs to the v1 list and enforces a
 * non-empty written note whenever the reason code is "other".
 *
 * @param {Lib_TimeEntries_ValidateReason_ReasonCode} reasonCode - Reason code.
 * @param {Lib_TimeEntries_ValidateReason_ReasonNote} reasonNote - Reason note.
 *
 * @returns {Lib_TimeEntries_ValidateReason_Returns}
 *
 * @since 1.0.0
 */
function validateReason(reasonCode: Lib_TimeEntries_ValidateReason_ReasonCode, reasonNote: Lib_TimeEntries_ValidateReason_ReasonNote): Lib_TimeEntries_ValidateReason_Returns {
  if (editReasonCodes.includes(reasonCode) === false) {
    throw new Error('Choose a valid reason.');
  }

  const trimmed: Lib_TimeEntries_ValidateReason_Trimmed = (typeof reasonNote === 'string') ? reasonNote.trim() : '';

  if (reasonCode === 'other' && trimmed === '') {
    throw new Error('Enter a note when choosing Other.');
  }

  return (trimmed === '') ? null : trimmed;
}
