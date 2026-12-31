import { randomUUID } from 'node:crypto';

import { systemClock } from './clock.js';
import { appendHistory } from './history.js';
import { getLocalDateString } from './punches.js';
import { getAllSettings } from './settings.js';
import {
  assertCanManagePersonTime,
  assertNoOverlappingTimedEntry,
  buildPunchSummary,
  clearPeriodSignoffs,
  entryTypeSummaryLabels,
  flagKindSummaryLabels,
  getTimeEntryById,
  mapReviewItemRow,
  resolveOpenFlagsForEntry,
  timeEntryFieldLabels,
} from './time-entries.js';
import {
  getEffectiveRulesAt,
  syncOpenShiftFlags,
  syncShortMealBreakFlags,
} from './time-rules.js';
import {
  getOrCreatePayPeriodForDate,
  isIsoDateString,
  localDateTimeToUtcIso,
  localDayBoundsUtc,
} from './time-utils.js';

import type {
  Lib_Review_AcceptReviewFlag_BreakDecision,
  Lib_Review_AcceptReviewFlag_Clock,
  Lib_Review_AcceptReviewFlag_Context,
  Lib_Review_AcceptReviewFlag_CorrelationId,
  Lib_Review_AcceptReviewFlag_EffectiveNote,
  Lib_Review_AcceptReviewFlag_GapEntry,
  Lib_Review_AcceptReviewFlag_Input,
  Lib_Review_AcceptReviewFlag_ItemId,
  Lib_Review_AcceptReviewFlag_Kind,
  Lib_Review_AcceptReviewFlag_Note,
  Lib_Review_AcceptReviewFlag_OccurredAt,
  Lib_Review_AcceptReviewFlag_PeriodRow,
  Lib_Review_AcceptReviewFlag_PersonId,
  Lib_Review_AcceptReviewFlag_Records,
  Lib_Review_AcceptReviewFlag_Returns,
  Lib_Review_AcceptReviewFlag_Row,
  Lib_Review_AcceptReviewFlag_State,
  Lib_Review_AcceptReviewFlag_Summary,
  Lib_Review_AcceptReviewFlag_UpdatedRow,
  Lib_Review_ApproveFixRequest_Changes,
  Lib_Review_ApproveFixRequest_Clock,
  Lib_Review_ApproveFixRequest_Context,
  Lib_Review_ApproveFixRequest_CorrelationId,
  Lib_Review_ApproveFixRequest_DecisionNote,
  Lib_Review_ApproveFixRequest_DurationMinutes,
  Lib_Review_ApproveFixRequest_Entry,
  Lib_Review_ApproveFixRequest_ExistingEntry,
  Lib_Review_ApproveFixRequest_ExistingEntryId,
  Lib_Review_ApproveFixRequest_Input,
  Lib_Review_ApproveFixRequest_Inserted,
  Lib_Review_ApproveFixRequest_ItemId,
  Lib_Review_ApproveFixRequest_LongLimit,
  Lib_Review_ApproveFixRequest_NextNote,
  Lib_Review_ApproveFixRequest_NextSiteName,
  Lib_Review_ApproveFixRequest_OccurredAt,
  Lib_Review_ApproveFixRequest_PayPeriodId,
  Lib_Review_ApproveFixRequest_PeriodRow,
  Lib_Review_ApproveFixRequest_PersonId,
  Lib_Review_ApproveFixRequest_Records,
  Lib_Review_ApproveFixRequest_RequestDate,
  Lib_Review_ApproveFixRequest_RequestEndAt,
  Lib_Review_ApproveFixRequest_RequestMissedMealBreak,
  Lib_Review_ApproveFixRequest_RequestNote,
  Lib_Review_ApproveFixRequest_RequestSiteName,
  Lib_Review_ApproveFixRequest_RequestStartAt,
  Lib_Review_ApproveFixRequest_RequestType,
  Lib_Review_ApproveFixRequest_Returns,
  Lib_Review_ApproveFixRequest_Row,
  Lib_Review_ApproveFixRequest_Settings,
  Lib_Review_ApproveFixRequest_ShortLimit,
  Lib_Review_ApproveFixRequest_TargetEntryId,
  Lib_Review_ApproveFixRequest_UpdatedRow,
  Lib_Review_BulkAcceptReviewFlags_AcceptedIds,
  Lib_Review_BulkAcceptReviewFlags_BreakDecision,
  Lib_Review_BulkAcceptReviewFlags_Clock,
  Lib_Review_BulkAcceptReviewFlags_Context,
  Lib_Review_BulkAcceptReviewFlags_CorrelationId,
  Lib_Review_BulkAcceptReviewFlags_Input,
  Lib_Review_BulkAcceptReviewFlags_ItemIds,
  Lib_Review_BulkAcceptReviewFlags_Kind,
  Lib_Review_BulkAcceptReviewFlags_Note,
  Lib_Review_BulkAcceptReviewFlags_OccurredAt,
  Lib_Review_BulkAcceptReviewFlags_PeriodRow,
  Lib_Review_BulkAcceptReviewFlags_PersonId,
  Lib_Review_BulkAcceptReviewFlags_Records,
  Lib_Review_BulkAcceptReviewFlags_Returns,
  Lib_Review_BulkAcceptReviewFlags_Row,
  Lib_Review_BulkAcceptReviewFlags_Summary,
  Lib_Review_BulkAcceptReviewFlags_UniqueIds,
  Lib_Review_DeclineFixRequest_Clock,
  Lib_Review_DeclineFixRequest_Context,
  Lib_Review_DeclineFixRequest_CorrelationId,
  Lib_Review_DeclineFixRequest_Input,
  Lib_Review_DeclineFixRequest_ItemId,
  Lib_Review_DeclineFixRequest_Note,
  Lib_Review_DeclineFixRequest_OccurredAt,
  Lib_Review_DeclineFixRequest_PersonId,
  Lib_Review_DeclineFixRequest_Records,
  Lib_Review_DeclineFixRequest_Returns,
  Lib_Review_DeclineFixRequest_Row,
  Lib_Review_DeclineFixRequest_UpdatedRow,
  Lib_Review_GetOpenReviewCount_Clock,
  Lib_Review_GetOpenReviewCount_Records,
  Lib_Review_GetOpenReviewCount_Returns,
  Lib_Review_GetOpenReviewCount_Row,
  Lib_Review_ListReviewQueue_Clock,
  Lib_Review_ListReviewQueue_Conditions,
  Lib_Review_ListReviewQueue_CountRows,
  Lib_Review_ListReviewQueue_DateBounds,
  Lib_Review_ListReviewQueue_Evidence,
  Lib_Review_ListReviewQueue_EvidenceRow,
  Lib_Review_ListReviewQueue_FlagsCount,
  Lib_Review_ListReviewQueue_GapStartEntry,
  Lib_Review_ListReviewQueue_Input,
  Lib_Review_ListReviewQueue_Items,
  Lib_Review_ListReviewQueue_Kind,
  Lib_Review_ListReviewQueue_Now,
  Lib_Review_ListReviewQueue_Params,
  Lib_Review_ListReviewQueue_Punch,
  Lib_Review_ListReviewQueue_Records,
  Lib_Review_ListReviewQueue_RefusedPunches,
  Lib_Review_ListReviewQueue_RefusedRows,
  Lib_Review_ListReviewQueue_RefusedTodayCount,
  Lib_Review_ListReviewQueue_RefusedTodayRow,
  Lib_Review_ListReviewQueue_RequestsCount,
  Lib_Review_ListReviewQueue_Returns,
  Lib_Review_ListReviewQueue_Rows,
  Lib_Review_ListReviewQueue_Settings,
  Lib_Review_ListReviewQueue_StateFilter,
  Lib_Review_ListReviewQueue_TimeEntry,
  Lib_Review_ListReviewQueue_TimeZone,
  Lib_Review_ListReviewQueue_TodayBounds,
  Lib_Review_ListReviewQueue_TodayDate,
  Lib_Review_ListReviewQueue_Viewer,
  Lib_Review_ListReviewQueue_WhereClause,
  Lib_Review_SubmitFixRequest_Clock,
  Lib_Review_SubmitFixRequest_EndAt,
  Lib_Review_SubmitFixRequest_Input,
  Lib_Review_SubmitFixRequest_Inserted,
  Lib_Review_SubmitFixRequest_ItemId,
  Lib_Review_SubmitFixRequest_LinkedEntry,
  Lib_Review_SubmitFixRequest_MissedBreak,
  Lib_Review_SubmitFixRequest_NowIso,
  Lib_Review_SubmitFixRequest_PayPeriodId,
  Lib_Review_SubmitFixRequest_PeriodRow,
  Lib_Review_SubmitFixRequest_Person,
  Lib_Review_SubmitFixRequest_Records,
  Lib_Review_SubmitFixRequest_Returns,
  Lib_Review_SubmitFixRequest_Row,
  Lib_Review_SubmitFixRequest_Rules,
  Lib_Review_SubmitFixRequest_Settings,
  Lib_Review_SubmitFixRequest_SiteName,
  Lib_Review_SubmitFixRequest_StartAt,
  Lib_Review_SubmitFixRequest_TimeZone,
  Lib_Review_SubmitFixRequest_TrimmedNote,
} from '../types/lib/review.d.ts';

/**
 * Lib - Review - Accept Review Flag.
 *
 * Accepts one open non-missing-clock-out review flag with an optional note,
 * enforcing manager own-time boundaries and appending an audit History row.
 *
 * @param {Lib_Review_AcceptReviewFlag_Records} records - Records.
 * @param {Lib_Review_AcceptReviewFlag_ItemId}  itemId  - Item id.
 * @param {Lib_Review_AcceptReviewFlag_Input}   input   - Input.
 * @param {Lib_Review_AcceptReviewFlag_Context} context - Context.
 *
 * @returns {Lib_Review_AcceptReviewFlag_Returns}
 *
 * @since 1.0.0
 */
export function acceptReviewFlag(records: Lib_Review_AcceptReviewFlag_Records, itemId: Lib_Review_AcceptReviewFlag_ItemId, input: Lib_Review_AcceptReviewFlag_Input, context: Lib_Review_AcceptReviewFlag_Context): Lib_Review_AcceptReviewFlag_Returns {
  const clock: Lib_Review_AcceptReviewFlag_Clock = context['clock'] ?? systemClock;

  return records.transaction(() => {
    const row: Lib_Review_AcceptReviewFlag_Row = records.get(
      'SELECT r.id, r.kind, r.person_id, p.display_name AS person_display_name, r.time_entry_id, r.gap_start_entry_id, r.punch_id, r.raised_at, r.state, r.break_decision, r.request_type, r.request_date, r.request_start_at, r.request_end_at, r.request_site_name, r.request_note, r.request_missed_meal_break, r.decision_note FROM review_items AS r INNER JOIN people AS p ON p.id = r.person_id WHERE r.id = ?;',
      [itemId],
    );

    if (row === undefined) {
      throw new Error('Review item not found.');
    }

    const personId: Lib_Review_AcceptReviewFlag_PersonId = Number(row['person_id']);

    assertCanManagePersonTime({
      id: context['actorId'],
      role: context['actorRole'],
    }, personId);

    const kind: Lib_Review_AcceptReviewFlag_Kind = String(row['kind']);
    const state: Lib_Review_AcceptReviewFlag_State = String(row['state']);

    if (state !== 'open') {
      throw new Error('This review item is already closed.');
    }

    if (kind === 'fix_request') {
      throw new Error('Approve or decline fix requests instead of accepting them as flags.');
    }

    if (kind === 'missing_clock_out') {
      throw new Error('Clock out or edit the open shift to clear a missing clock-out flag.');
    }

    if (typeof row['time_entry_id'] === 'number') {
      const periodRow: Lib_Review_AcceptReviewFlag_PeriodRow = records.get(
        'SELECT pp.id, pp.state FROM time_entries AS te INNER JOIN pay_periods AS pp ON pp.id = te.pay_period_id WHERE te.id = ?;',
        [row['time_entry_id']],
      );

      if (periodRow !== undefined && periodRow['state'] === 'locked') {
        throw new Error('This pay period is locked.');
      }
    }

    if (typeof row['gap_start_entry_id'] === 'number') {
      const gapPeriodRow: Lib_Review_AcceptReviewFlag_PeriodRow = records.get(
        'SELECT pp.id, pp.state FROM time_entries AS te INNER JOIN pay_periods AS pp ON pp.id = te.pay_period_id WHERE te.id = ?;',
        [row['gap_start_entry_id']],
      );

      if (gapPeriodRow !== undefined && gapPeriodRow['state'] === 'locked') {
        throw new Error('This pay period is locked.');
      }
    }

    const note: Lib_Review_AcceptReviewFlag_Note = (typeof input['decisionNote'] === 'string' && input['decisionNote'].trim() !== '') ? input['decisionNote'].trim() : null;
    let breakDecision: Lib_Review_AcceptReviewFlag_BreakDecision = null;
    let effectiveNote: Lib_Review_AcceptReviewFlag_EffectiveNote = note;
    let summary: Lib_Review_AcceptReviewFlag_Summary = `Accepted ${flagKindSummaryLabels[kind] ?? kind} flag for ${String(row['person_display_name'])}.`;

    if (kind === 'short_meal_break') {
      breakDecision = (input['breakDecision'] === 'keep_unpaid') ? 'keep_unpaid' : 'pay';

      if (breakDecision === 'keep_unpaid') {
        effectiveNote = (note !== null) ? `Keep unpaid: meal break, no work done. ${note}` : 'Keep unpaid: meal break, no work done';
        summary = `Kept short meal break unpaid for ${String(row['person_display_name'])}.`;
      } else {
        summary = `Paid short meal break for ${String(row['person_display_name'])}.`;
      }
    }

    records.run('UPDATE review_items SET state = \'accepted\', break_decision = ?, decision_note = ? WHERE id = ?;', [
      breakDecision,
      effectiveNote,
      itemId,
    ]);

    const occurredAt: Lib_Review_AcceptReviewFlag_OccurredAt = clock.now().toISOString();
    const correlationId: Lib_Review_AcceptReviewFlag_CorrelationId = randomUUID();

    if (kind === 'short_meal_break' && typeof row['time_entry_id'] === 'number') {
      const entryPeriodRow: Lib_Review_AcceptReviewFlag_PeriodRow = records.get(
        'SELECT pay_period_id FROM time_entries WHERE id = ?;',
        [row['time_entry_id']],
      );

      if (entryPeriodRow !== undefined && typeof entryPeriodRow['pay_period_id'] === 'number') {
        clearPeriodSignoffs(records, entryPeriodRow['pay_period_id'], personId, {
          actorId: context['actorId'],
          actorLabel: context['actorLabel'],
          correlationId,
          occurredAt,
        });
      }
    }

    appendHistory(records, {
      action: 'accept',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      correlationId,
      entityId: String(itemId),
      entityType: 'review_item',
      fieldName: (kind === 'short_meal_break') ? 'break_decision' : 'state',
      metadataJson: JSON.stringify({
        breakDecision,
        gapStartEntryId: (typeof row['gap_start_entry_id'] === 'number') ? row['gap_start_entry_id'] : null,
        kind,
        ownTime: context['actorId'] === personId,
        personId,
      }),
      newValue: (breakDecision !== null) ? breakDecision : 'accepted',
      occurredAt,
      oldValue: 'open',
      reasonNote: effectiveNote ?? undefined,
      summary,
    });

    const updatedRow: Lib_Review_AcceptReviewFlag_UpdatedRow = records.get(
      'SELECT r.id, r.kind, r.person_id, p.display_name AS person_display_name, r.time_entry_id, r.gap_start_entry_id, r.punch_id, r.raised_at, r.state, r.break_decision, r.request_type, r.request_date, r.request_start_at, r.request_end_at, r.request_site_name, r.request_note, r.request_missed_meal_break, r.decision_note FROM review_items AS r INNER JOIN people AS p ON p.id = r.person_id WHERE r.id = ?;',
      [itemId],
    );

    if (updatedRow === undefined) {
      throw new Error('Could not read updated review item.');
    }

    const endEntry: Lib_Review_AcceptReviewFlag_GapEntry = (typeof updatedRow['time_entry_id'] === 'number') ? getTimeEntryById(records, updatedRow['time_entry_id']) : undefined;
    const startEntry: Lib_Review_AcceptReviewFlag_GapEntry = (typeof updatedRow['gap_start_entry_id'] === 'number') ? getTimeEntryById(records, updatedRow['gap_start_entry_id']) : undefined;

    return mapReviewItemRow(updatedRow, null, endEntry ?? null, startEntry ?? null);
  });
}

/**
 * Lib - Review - Approve Fix Request.
 *
 * Approves an open employee fix request by creating or updating the target
 * time entry after lock and overlap checks, writing correlated History rows.
 *
 * @param {Lib_Review_ApproveFixRequest_Records} records - Records.
 * @param {Lib_Review_ApproveFixRequest_ItemId}  itemId  - Item id.
 * @param {Lib_Review_ApproveFixRequest_Input}   input   - Input.
 * @param {Lib_Review_ApproveFixRequest_Context} context - Context.
 *
 * @returns {Lib_Review_ApproveFixRequest_Returns}
 *
 * @since 1.0.0
 */
export function approveFixRequest(records: Lib_Review_ApproveFixRequest_Records, itemId: Lib_Review_ApproveFixRequest_ItemId, input: Lib_Review_ApproveFixRequest_Input, context: Lib_Review_ApproveFixRequest_Context): Lib_Review_ApproveFixRequest_Returns {
  const clock: Lib_Review_ApproveFixRequest_Clock = context['clock'] ?? systemClock;

  return records.transaction(() => {
    const row: Lib_Review_ApproveFixRequest_Row = records.get(
      'SELECT r.id, r.kind, r.person_id, p.display_name AS person_display_name, r.time_entry_id, r.punch_id, r.raised_at, r.state, r.break_decision, r.request_type, r.request_date, r.request_start_at, r.request_end_at, r.request_site_name, r.request_note, r.request_missed_meal_break, r.decision_note FROM review_items AS r INNER JOIN people AS p ON p.id = r.person_id WHERE r.id = ?;',
      [itemId],
    );

    if (row === undefined) {
      throw new Error('Fix request not found.');
    }

    const personId: Lib_Review_ApproveFixRequest_PersonId = Number(row['person_id']);

    assertCanManagePersonTime({
      id: context['actorId'],
      role: context['actorRole'],
    }, personId);

    if (String(row['kind']) !== 'fix_request') {
      throw new Error('This review item is not a fix request.');
    }

    if (String(row['state']) !== 'open') {
      throw new Error('This fix request is already closed.');
    }

    const requestType: Lib_Review_ApproveFixRequest_RequestType = (row['request_type'] === 'client_site' || row['request_type'] === 'remote') ? row['request_type'] : 'worked';
    const requestDate: Lib_Review_ApproveFixRequest_RequestDate = String(row['request_date'] ?? '');
    const requestStartAt: Lib_Review_ApproveFixRequest_RequestStartAt = String(row['request_start_at'] ?? '');
    const requestEndAt: Lib_Review_ApproveFixRequest_RequestEndAt = String(row['request_end_at'] ?? '');
    const requestSiteName: Lib_Review_ApproveFixRequest_RequestSiteName = (typeof row['request_site_name'] === 'string' && row['request_site_name'].trim() !== '') ? row['request_site_name'].trim() : null;
    const requestNote: Lib_Review_ApproveFixRequest_RequestNote = (typeof row['request_note'] === 'string' && row['request_note'].trim() !== '') ? row['request_note'].trim() : null;
    const requestMissedMealBreak: Lib_Review_ApproveFixRequest_RequestMissedMealBreak = Number(row['request_missed_meal_break'] ?? 0) === 1;
    const decisionNote: Lib_Review_ApproveFixRequest_DecisionNote = (typeof input['decisionNote'] === 'string' && input['decisionNote'].trim() !== '') ? input['decisionNote'].trim() : null;

    if (
      requestDate === ''
      || requestStartAt === ''
      || requestEndAt === ''
    ) {
      throw new Error('This fix request is missing requested times.');
    }

    if (requestEndAt <= requestStartAt) {
      throw new Error('Enter an end time after the start time.');
    }

    if (requestType === 'client_site' && requestSiteName === null) {
      throw new Error('Fill in the client or site name.');
    }

    const settings: Lib_Review_ApproveFixRequest_Settings = getAllSettings(records);
    const payPeriodId: Lib_Review_ApproveFixRequest_PayPeriodId = getOrCreatePayPeriodForDate(records, requestDate, settings);
    const periodRow: Lib_Review_ApproveFixRequest_PeriodRow = records.get('SELECT state FROM pay_periods WHERE id = ?;', [payPeriodId]);

    if (periodRow !== undefined && periodRow['state'] === 'locked') {
      throw new Error('This pay period is locked.');
    }

    const occurredAt: Lib_Review_ApproveFixRequest_OccurredAt = clock.now().toISOString();
    const correlationId: Lib_Review_ApproveFixRequest_CorrelationId = randomUUID();
    const existingEntryId: Lib_Review_ApproveFixRequest_ExistingEntryId = (typeof row['time_entry_id'] === 'number') ? row['time_entry_id'] : null;
    const existingEntry: Lib_Review_ApproveFixRequest_ExistingEntry = (existingEntryId === null) ? undefined : getTimeEntryById(records, existingEntryId);
    let targetEntryId: Lib_Review_ApproveFixRequest_TargetEntryId = 0;

    if (
      existingEntry !== undefined
      && existingEntry['personId'] === personId
      && existingEntry['status'] === 'active'
    ) {
      const oldPeriodRow: Lib_Review_ApproveFixRequest_PeriodRow = records.get('SELECT state FROM pay_periods WHERE id = ?;', [existingEntry['payPeriodId']]);

      if (oldPeriodRow !== undefined && oldPeriodRow['state'] === 'locked') {
        throw new Error('This pay period is locked.');
      }

      assertNoOverlappingTimedEntry(records, {
        endAt: requestEndAt,
        excludeEntryId: existingEntry['id'],
        personId,
        startAt: requestStartAt,
        workDate: requestDate,
      });

      const nextSiteName: Lib_Review_ApproveFixRequest_NextSiteName = (requestType === 'client_site') ? requestSiteName : null;
      const nextNote: Lib_Review_ApproveFixRequest_NextNote = requestNote ?? existingEntry['note'];

      records.run(
        'UPDATE time_entries SET pay_period_id = ?, type = ?, work_date = ?, start_at = ?, end_at = ?, minutes = NULL, missed_meal_break = ?, site_name = ?, note = ? WHERE id = ?;',
        [
          payPeriodId,
          requestType,
          requestDate,
          requestStartAt,
          requestEndAt,
          (requestMissedMealBreak === true) ? 1 : 0,
          nextSiteName,
          nextNote,
          existingEntry['id'],
        ],
      );

      targetEntryId = existingEntry['id'];

      clearPeriodSignoffs(records, existingEntry['payPeriodId'], personId, {
        actorId: context['actorId'],
        actorLabel: context['actorLabel'],
        correlationId,
        occurredAt,
      });

      if (payPeriodId !== existingEntry['payPeriodId']) {
        clearPeriodSignoffs(records, payPeriodId, personId, {
          actorId: context['actorId'],
          actorLabel: context['actorLabel'],
          correlationId,
          occurredAt,
        });
      }

      const changes: Lib_Review_ApproveFixRequest_Changes = [];

      if (requestType !== existingEntry['type']) {
        changes.push({
          field: 'type',
          newValue: requestType,
          oldValue: existingEntry['type'],
        });
      }

      if (requestDate !== existingEntry['workDate']) {
        changes.push({
          field: 'work_date',
          newValue: requestDate,
          oldValue: existingEntry['workDate'],
        });
      }

      if (requestStartAt !== existingEntry['startAt']) {
        changes.push({
          field: 'start_at',
          newValue: requestStartAt,
          oldValue: existingEntry['startAt'] ?? '',
        });
      }

      if (requestEndAt !== existingEntry['endAt']) {
        changes.push({
          field: 'end_at',
          newValue: requestEndAt,
          oldValue: existingEntry['endAt'] ?? '',
        });
      }

      if (existingEntry['minutes'] !== null) {
        changes.push({
          field: 'minutes',
          newValue: '',
          oldValue: String(existingEntry['minutes']),
        });
      }

      if (requestMissedMealBreak !== existingEntry['missedMealBreak']) {
        changes.push({
          field: 'missed_meal_break',
          newValue: String(requestMissedMealBreak),
          oldValue: String(existingEntry['missedMealBreak']),
        });
      }

      if (nextSiteName !== existingEntry['siteName']) {
        changes.push({
          field: 'site_name',
          newValue: nextSiteName ?? '',
          oldValue: existingEntry['siteName'] ?? '',
        });
      }

      if (nextNote !== existingEntry['note']) {
        changes.push({
          field: 'note',
          newValue: nextNote ?? '',
          oldValue: existingEntry['note'] ?? '',
        });
      }

      for (const change of changes) {
        appendHistory(records, {
          action: 'edit',
          actorId: context['actorId'],
          actorLabel: context['actorLabel'],
          actorType: 'person',
          correlationId,
          entityId: String(targetEntryId),
          entityType: 'time_entry',
          fieldName: change['field'],
          metadataJson: JSON.stringify({
            fixRequestId: itemId,
            ownTime: context['actorId'] === personId,
            personId,
            workDate: requestDate,
          }),
          newValue: change['newValue'],
          occurredAt,
          oldValue: change['oldValue'],
          origin: 'employee_request',
          reasonCode: 'employee_request',
          reasonNote: (decisionNote !== null) ? decisionNote : (requestNote ?? undefined),
          summary: `Updated ${timeEntryFieldLabels[change['field']] ?? change['field']} from approved fix request for ${String(row['person_display_name'])}.`,
        });
      }

      resolveOpenFlagsForEntry(records, targetEntryId, ['missing_clock_out'], {
        actorId: context['actorId'],
        actorLabel: context['actorLabel'],
        correlationId,
        occurredAt,
        personId,
        reasonCode: 'employee_request',
        reasonNote: decisionNote ?? requestNote,
      });

      if (requestType === 'client_site' || requestType === 'remote') {
        resolveOpenFlagsForEntry(records, targetEntryId, ['outside_area'], {
          actorId: context['actorId'],
          actorLabel: context['actorLabel'],
          correlationId,
          occurredAt,
          personId,
          reasonCode: 'employee_request',
          reasonNote: decisionNote ?? requestNote,
        });
      }

      const durationMinutes: Lib_Review_ApproveFixRequest_DurationMinutes = Math.floor((Date.parse(requestEndAt) - Date.parse(requestStartAt)) / 60000);
      const shortLimit: Lib_Review_ApproveFixRequest_ShortLimit = Number(settings['short_shift_minutes']);
      const longLimit: Lib_Review_ApproveFixRequest_LongLimit = Number(settings['missing_clock_out_hours']) * 60;

      if (durationMinutes >= shortLimit) {
        resolveOpenFlagsForEntry(records, targetEntryId, ['short_shift'], {
          actorId: context['actorId'],
          actorLabel: context['actorLabel'],
          correlationId,
          occurredAt,
          personId,
          reasonCode: 'employee_request',
          reasonNote: decisionNote ?? requestNote,
        });
      }

      if (durationMinutes <= longLimit) {
        resolveOpenFlagsForEntry(records, targetEntryId, ['long_shift'], {
          actorId: context['actorId'],
          actorLabel: context['actorLabel'],
          correlationId,
          occurredAt,
          personId,
          reasonCode: 'employee_request',
          reasonNote: decisionNote ?? requestNote,
        });
      }
    } else {
      assertNoOverlappingTimedEntry(records, {
        endAt: requestEndAt,
        personId,
        startAt: requestStartAt,
        workDate: requestDate,
      });

      const inserted: Lib_Review_ApproveFixRequest_Inserted = records.run(
        'INSERT INTO time_entries (person_id, pay_period_id, type, work_date, start_at, end_at, minutes, missed_meal_break, site_name, note, origin, status) VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, \'employee_request\', \'active\');',
        [
          personId,
          payPeriodId,
          requestType,
          requestDate,
          requestStartAt,
          requestEndAt,
          (requestMissedMealBreak === true) ? 1 : 0,
          (requestType === 'client_site') ? requestSiteName : null,
          requestNote,
        ],
      );

      targetEntryId = Number(inserted['lastInsertRowid']);

      clearPeriodSignoffs(records, payPeriodId, personId, {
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
        entityId: String(targetEntryId),
        entityType: 'time_entry',
        metadataJson: JSON.stringify({
          fixRequestId: itemId,
          ownTime: context['actorId'] === personId,
          personId,
          workDate: requestDate,
        }),
        newValue: JSON.stringify({
          endAt: requestEndAt,
          siteName: requestSiteName,
          startAt: requestStartAt,
          type: requestType,
          workDate: requestDate,
        }),
        occurredAt,
        origin: 'employee_request',
        reasonCode: 'employee_request',
        reasonNote: (decisionNote !== null) ? decisionNote : (requestNote ?? undefined),
        summary: `Added ${entryTypeSummaryLabels[requestType] ?? requestType} entry on ${requestDate} for ${String(row['person_display_name'])}.`,
      });
    }

    records.run(
      'UPDATE review_items SET state = \'accepted\', time_entry_id = ?, decision_note = ? WHERE id = ?;',
      [
        targetEntryId,
        decisionNote,
        itemId,
      ],
    );

    appendHistory(records, {
      action: 'approve',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      correlationId,
      entityId: String(itemId),
      entityType: 'review_item',
      fieldName: 'state',
      metadataJson: JSON.stringify({
        kind: 'fix_request',
        ownTime: context['actorId'] === personId,
        personId,
        timeEntryId: targetEntryId,
      }),
      newValue: 'accepted',
      occurredAt,
      oldValue: 'open',
      origin: 'employee_request',
      reasonCode: 'employee_request',
      reasonNote: decisionNote ?? undefined,
      summary: `Approved fix request on ${requestDate} for ${String(row['person_display_name'])}.`,
    });

    const entry: Lib_Review_ApproveFixRequest_Entry = getTimeEntryById(records, targetEntryId);

    syncShortMealBreakFlags(records, clock);

    const updatedRow: Lib_Review_ApproveFixRequest_UpdatedRow = records.get(
      'SELECT r.id, r.kind, r.person_id, p.display_name AS person_display_name, r.time_entry_id, r.gap_start_entry_id, r.punch_id, r.raised_at, r.state, r.break_decision, r.request_type, r.request_date, r.request_start_at, r.request_end_at, r.request_site_name, r.request_note, r.request_missed_meal_break, r.decision_note FROM review_items AS r INNER JOIN people AS p ON p.id = r.person_id WHERE r.id = ?;',
      [itemId],
    );

    if (entry === undefined || updatedRow === undefined) {
      throw new Error('Could not read approved fix request.');
    }

    return {
      entry,
      item: mapReviewItemRow(updatedRow, null, entry),
    };
  });
}

/**
 * Lib - Review - Bulk Accept Review Flags.
 *
 * Accepts multiple eligible open flags atomically with one shared History
 * correlation_id while rejecting fix requests, missing clock-outs, and own time.
 *
 * @param {Lib_Review_BulkAcceptReviewFlags_Records} records - Records.
 * @param {Lib_Review_BulkAcceptReviewFlags_ItemIds} itemIds - Item ids.
 * @param {Lib_Review_BulkAcceptReviewFlags_Input}   input   - Input.
 * @param {Lib_Review_BulkAcceptReviewFlags_Context} context - Context.
 *
 * @returns {Lib_Review_BulkAcceptReviewFlags_Returns}
 *
 * @since 1.0.0
 */
export function bulkAcceptReviewFlags(records: Lib_Review_BulkAcceptReviewFlags_Records, itemIds: Lib_Review_BulkAcceptReviewFlags_ItemIds, input: Lib_Review_BulkAcceptReviewFlags_Input, context: Lib_Review_BulkAcceptReviewFlags_Context): Lib_Review_BulkAcceptReviewFlags_Returns {
  const uniqueIds: Lib_Review_BulkAcceptReviewFlags_UniqueIds = [...new Set(itemIds)];

  if (uniqueIds.length === 0) {
    throw new Error('Select at least one flag to accept.');
  }

  const clock: Lib_Review_BulkAcceptReviewFlags_Clock = context['clock'] ?? systemClock;
  const note: Lib_Review_BulkAcceptReviewFlags_Note = (typeof input['decisionNote'] === 'string' && input['decisionNote'].trim() !== '') ? input['decisionNote'].trim() : null;

  return records.transaction(() => {
    const occurredAt: Lib_Review_BulkAcceptReviewFlags_OccurredAt = clock.now().toISOString();
    const correlationId: Lib_Review_BulkAcceptReviewFlags_CorrelationId = randomUUID();
    const acceptedIds: Lib_Review_BulkAcceptReviewFlags_AcceptedIds = [];

    for (const itemId of uniqueIds) {
      const row: Lib_Review_BulkAcceptReviewFlags_Row = records.get(
        'SELECT r.id, r.kind, r.person_id, p.display_name AS person_display_name, r.time_entry_id, r.gap_start_entry_id, r.state FROM review_items AS r INNER JOIN people AS p ON p.id = r.person_id WHERE r.id = ?;',
        [itemId],
      );

      if (row === undefined) {
        throw new Error('One of the selected review items was not found.');
      }

      const personId: Lib_Review_BulkAcceptReviewFlags_PersonId = Number(row['person_id']);

      assertCanManagePersonTime({
        id: context['actorId'],
        role: context['actorRole'],
      }, personId);

      const kind: Lib_Review_BulkAcceptReviewFlags_Kind = String(row['kind']);

      if (String(row['state']) !== 'open') {
        throw new Error('One of the selected review items is already closed.');
      }

      if (kind === 'fix_request' || kind === 'missing_clock_out') {
        throw new Error('Missing clock-outs and fix requests cannot be bulk accepted.');
      }

      if (typeof row['gap_start_entry_id'] === 'number') {
        const gapPeriodRow: Lib_Review_BulkAcceptReviewFlags_PeriodRow = records.get(
          'SELECT pp.id, pp.state FROM time_entries AS te INNER JOIN pay_periods AS pp ON pp.id = te.pay_period_id WHERE te.id = ?;',
          [row['gap_start_entry_id']],
        );

        if (gapPeriodRow !== undefined && gapPeriodRow['state'] === 'locked') {
          throw new Error('This pay period is locked.');
        }
      }

      if (typeof row['time_entry_id'] === 'number') {
        const periodRow: Lib_Review_BulkAcceptReviewFlags_PeriodRow = records.get(
          'SELECT pp.id, pp.state FROM time_entries AS te INNER JOIN pay_periods AS pp ON pp.id = te.pay_period_id WHERE te.id = ?;',
          [row['time_entry_id']],
        );

        if (periodRow !== undefined && periodRow['state'] === 'locked') {
          throw new Error('This pay period is locked.');
        }

        if (
          kind === 'short_meal_break'
          && periodRow !== undefined
          && typeof periodRow['id'] === 'number'
        ) {
          clearPeriodSignoffs(records, periodRow['id'], personId, {
            actorId: context['actorId'],
            actorLabel: context['actorLabel'],
            correlationId,
            occurredAt,
          });
        }
      }

      // Bulk Accept always pays short_meal_break; keep_unpaid is single-item only.
      const breakDecision: Lib_Review_BulkAcceptReviewFlags_BreakDecision = (kind === 'short_meal_break') ? 'pay' : null;
      const summary: Lib_Review_BulkAcceptReviewFlags_Summary = (kind === 'short_meal_break') ? `Paid short meal break for ${String(row['person_display_name'])}.` : `Accepted ${flagKindSummaryLabels[kind] ?? kind} flag for ${String(row['person_display_name'])}.`;

      records.run('UPDATE review_items SET state = \'accepted\', break_decision = ?, decision_note = ? WHERE id = ?;', [
        breakDecision,
        note,
        itemId,
      ]);

      appendHistory(records, {
        action: 'accept',
        actorId: context['actorId'],
        actorLabel: context['actorLabel'],
        actorType: 'person',
        correlationId,
        entityId: String(itemId),
        entityType: 'review_item',
        fieldName: (kind === 'short_meal_break') ? 'break_decision' : 'state',
        metadataJson: JSON.stringify({
          breakDecision,
          bulk: true,
          gapStartEntryId: (typeof row['gap_start_entry_id'] === 'number') ? row['gap_start_entry_id'] : null,
          kind,
          ownTime: context['actorId'] === personId,
          personId,
        }),
        newValue: (breakDecision !== null) ? breakDecision : 'accepted',
        occurredAt,
        oldValue: 'open',
        reasonNote: note ?? undefined,
        summary,
      });

      acceptedIds.push(itemId);
    }

    return {
      acceptedIds,
      count: acceptedIds.length,
    };
  });
}

/**
 * Lib - Review - Decline Fix Request.
 *
 * Declines an open employee fix request with a mandatory reason shown back to
 * the employee on My time and recorded in the append-only History table.
 *
 * @param {Lib_Review_DeclineFixRequest_Records} records - Records.
 * @param {Lib_Review_DeclineFixRequest_ItemId}  itemId  - Item id.
 * @param {Lib_Review_DeclineFixRequest_Input}   input   - Input.
 * @param {Lib_Review_DeclineFixRequest_Context} context - Context.
 *
 * @returns {Lib_Review_DeclineFixRequest_Returns}
 *
 * @since 1.0.0
 */
export function declineFixRequest(records: Lib_Review_DeclineFixRequest_Records, itemId: Lib_Review_DeclineFixRequest_ItemId, input: Lib_Review_DeclineFixRequest_Input, context: Lib_Review_DeclineFixRequest_Context): Lib_Review_DeclineFixRequest_Returns {
  const note: Lib_Review_DeclineFixRequest_Note = input['decisionNote'].trim();

  if (note === '') {
    throw new Error('Fill in a reason when declining a fix request.');
  }

  const clock: Lib_Review_DeclineFixRequest_Clock = context['clock'] ?? systemClock;

  return records.transaction(() => {
    const row: Lib_Review_DeclineFixRequest_Row = records.get(
      'SELECT r.id, r.kind, r.person_id, p.display_name AS person_display_name, r.state, r.request_date FROM review_items AS r INNER JOIN people AS p ON p.id = r.person_id WHERE r.id = ?;',
      [itemId],
    );

    if (row === undefined) {
      throw new Error('Fix request not found.');
    }

    const personId: Lib_Review_DeclineFixRequest_PersonId = Number(row['person_id']);

    assertCanManagePersonTime({
      id: context['actorId'],
      role: context['actorRole'],
    }, personId);

    if (String(row['kind']) !== 'fix_request') {
      throw new Error('This review item is not a fix request.');
    }

    if (String(row['state']) !== 'open') {
      throw new Error('This fix request is already closed.');
    }

    records.run('UPDATE review_items SET state = \'declined\', decision_note = ? WHERE id = ?;', [
      note,
      itemId,
    ]);

    const occurredAt: Lib_Review_DeclineFixRequest_OccurredAt = clock.now().toISOString();
    const correlationId: Lib_Review_DeclineFixRequest_CorrelationId = randomUUID();

    appendHistory(records, {
      action: 'decline',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      correlationId,
      entityId: String(itemId),
      entityType: 'review_item',
      fieldName: 'state',
      metadataJson: JSON.stringify({
        kind: 'fix_request',
        ownTime: context['actorId'] === personId,
        personId,
      }),
      newValue: 'declined',
      occurredAt,
      oldValue: 'open',
      origin: 'employee_request',
      reasonNote: note,
      summary: `Declined fix request on ${String(row['request_date'] ?? '')} for ${String(row['person_display_name'])}.`,
    });

    const updatedRow: Lib_Review_DeclineFixRequest_UpdatedRow = records.get(
      'SELECT r.id, r.kind, r.person_id, p.display_name AS person_display_name, r.time_entry_id, r.punch_id, r.raised_at, r.state, r.break_decision, r.request_type, r.request_date, r.request_start_at, r.request_end_at, r.request_site_name, r.request_note, r.request_missed_meal_break, r.decision_note FROM review_items AS r INNER JOIN people AS p ON p.id = r.person_id WHERE r.id = ?;',
      [itemId],
    );

    if (updatedRow === undefined) {
      throw new Error('Could not read declined fix request.');
    }

    return mapReviewItemRow(updatedRow, null, null);
  });
}

/**
 * Lib - Review - Get Open Review Count.
 *
 * Counts currently open review items after syncing overdue open shifts so
 * the Review navigation badge stays accurate across requests.
 *
 * @param {Lib_Review_GetOpenReviewCount_Records} records - Records.
 * @param {Lib_Review_GetOpenReviewCount_Clock}   [clock] - Clock.
 *
 * @returns {Lib_Review_GetOpenReviewCount_Returns}
 *
 * @since 1.0.0
 */
export function getOpenReviewCount(records: Lib_Review_GetOpenReviewCount_Records, clock: Lib_Review_GetOpenReviewCount_Clock = systemClock): Lib_Review_GetOpenReviewCount_Returns {
  syncOpenShiftFlags(records, clock);

  syncShortMealBreakFlags(records, clock);

  const row: Lib_Review_GetOpenReviewCount_Row = records.get(
    'SELECT COUNT(*) AS count FROM review_items WHERE state = \'open\';',
    [],
  );

  return (row === undefined) ? 0 : Number(row['count']);
}

/**
 * Lib - Review - List Review Queue.
 *
 * Loads filtered open or settled flags, employee fix requests (newest first)
 * with photo and location diagram evidence, and the info-only refused log.
 *
 * @param {Lib_Review_ListReviewQueue_Records}  records  - Records.
 * @param {Lib_Review_ListReviewQueue_Evidence} evidence - Evidence.
 * @param {Lib_Review_ListReviewQueue_Input}    input    - Input.
 * @param {Lib_Review_ListReviewQueue_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Review_ListReviewQueue_Returns}
 *
 * @since 1.0.0
 */
export function listReviewQueue(records: Lib_Review_ListReviewQueue_Records, evidence: Lib_Review_ListReviewQueue_Evidence, input: Lib_Review_ListReviewQueue_Input, clock: Lib_Review_ListReviewQueue_Clock = systemClock): Lib_Review_ListReviewQueue_Returns {
  syncOpenShiftFlags(records, clock);

  syncShortMealBreakFlags(records, clock);

  const settings: Lib_Review_ListReviewQueue_Settings = getAllSettings(records);
  const timeZone: Lib_Review_ListReviewQueue_TimeZone = settings['time_zone'] ?? 'UTC';
  const now: Lib_Review_ListReviewQueue_Now = clock.now();
  const todayDate: Lib_Review_ListReviewQueue_TodayDate = getLocalDateString(now, timeZone);
  const todayBounds: Lib_Review_ListReviewQueue_TodayBounds = localDayBoundsUtc(todayDate, todayDate, timeZone);
  const kind: Lib_Review_ListReviewQueue_Kind = input['kind'] ?? 'all';
  const stateFilter: Lib_Review_ListReviewQueue_StateFilter = input['state'] ?? 'open';
  const dateBounds: Lib_Review_ListReviewQueue_DateBounds = {
    endUtcExclusiveIso: (
      input['endDate'] !== undefined
      && isIsoDateString(input['endDate']) === true
    ) ? localDayBoundsUtc(input['endDate'], input['endDate'], timeZone)['endUtcExclusiveIso'] : undefined,
    startUtcIso: (
      input['startDate'] !== undefined
      && isIsoDateString(input['startDate']) === true
    ) ? localDayBoundsUtc(input['startDate'], input['startDate'], timeZone)['startUtcIso'] : undefined,
  };
  const viewer: Lib_Review_ListReviewQueue_Viewer = {
    id: input['viewerId'],
    role: input['viewerRole'],
  };
  const items: Lib_Review_ListReviewQueue_Items = [];

  if (kind !== 'refused') {
    const conditions: Lib_Review_ListReviewQueue_Conditions = [];
    const params: Lib_Review_ListReviewQueue_Params = [];

    if (stateFilter === 'open') {
      conditions.push('r.state = \'open\'');
    }

    if (kind === 'flags') {
      conditions.push('r.kind != \'fix_request\'');
    } else if (kind === 'requests') {
      conditions.push('r.kind = \'fix_request\'');
    }

    if (input['personId'] !== undefined) {
      conditions.push('r.person_id = ?');

      params.push(input['personId']);
    }

    if (dateBounds['startUtcIso'] !== undefined) {
      conditions.push('r.raised_at >= ?');

      params.push(dateBounds['startUtcIso']);
    }

    if (dateBounds['endUtcExclusiveIso'] !== undefined) {
      conditions.push('r.raised_at < ?');

      params.push(dateBounds['endUtcExclusiveIso']);
    }

    const whereClause: Lib_Review_ListReviewQueue_WhereClause = (conditions.length > 0) ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows: Lib_Review_ListReviewQueue_Rows = records.all(
      `SELECT r.id, r.kind, r.person_id, p.display_name AS person_display_name, r.time_entry_id, r.gap_start_entry_id, r.punch_id, r.raised_at, r.state, r.break_decision, r.request_type, r.request_date, r.request_start_at, r.request_end_at, r.request_site_name, r.request_note, r.request_missed_meal_break, r.decision_note FROM review_items AS r INNER JOIN people AS p ON p.id = r.person_id ${whereClause} ORDER BY r.raised_at DESC, r.id DESC;`,
      params,
    );

    for (const row of rows) {
      const punch: Lib_Review_ListReviewQueue_Punch = (typeof row['punch_id'] === 'number') ? buildPunchSummary(records, evidence, row['punch_id'], viewer, true, clock) : null;
      const timeEntry: Lib_Review_ListReviewQueue_TimeEntry = (typeof row['time_entry_id'] === 'number') ? (getTimeEntryById(records, row['time_entry_id']) ?? null) : null;
      const gapStartEntry: Lib_Review_ListReviewQueue_GapStartEntry = (typeof row['gap_start_entry_id'] === 'number') ? (getTimeEntryById(records, row['gap_start_entry_id']) ?? null) : null;

      items.push(mapReviewItemRow(row, punch, timeEntry, gapStartEntry));
    }
  }

  const refusedPunches: Lib_Review_ListReviewQueue_RefusedPunches = [];

  if (kind === 'all' || kind === 'refused') {
    const conditions: Lib_Review_ListReviewQueue_Conditions = [];
    const params: Lib_Review_ListReviewQueue_Params = [];

    if (input['personId'] !== undefined) {
      conditions.push('rp.person_id = ?');

      params.push(input['personId']);
    }

    if (dateBounds['startUtcIso'] !== undefined) {
      conditions.push('rp.attempted_at >= ?');

      params.push(dateBounds['startUtcIso']);
    }

    if (dateBounds['endUtcExclusiveIso'] !== undefined) {
      conditions.push('rp.attempted_at < ?');

      params.push(dateBounds['endUtcExclusiveIso']);
    }

    const whereClause: Lib_Review_ListReviewQueue_WhereClause = (conditions.length > 0) ? `WHERE ${conditions.join(' AND ')}` : '';
    const refusedRows: Lib_Review_ListReviewQueue_RefusedRows = records.all(
      `SELECT rp.id, rp.attempted_at, rp.person_id, p.display_name AS person_display_name, rp.device_id, d.label AS device_label, rp.reason FROM refused_punches AS rp LEFT JOIN people AS p ON p.id = rp.person_id LEFT JOIN devices AS d ON d.id = rp.device_id ${whereClause} ORDER BY rp.attempted_at DESC, rp.id DESC LIMIT 100;`,
      params,
    );

    for (const row of refusedRows) {
      const evidenceRow: Lib_Review_ListReviewQueue_EvidenceRow = (evidence === undefined) ? undefined : evidence.get(
        'SELECT client_ip FROM refused_evidence WHERE refused_punch_id = ?;',
        [Number(row['id'])],
      );

      refusedPunches.push({
        attemptedAt: String(row['attempted_at']),
        clientIp: (evidenceRow !== undefined && typeof evidenceRow['client_ip'] === 'string') ? evidenceRow['client_ip'] : null,
        deviceId: (typeof row['device_id'] === 'number') ? row['device_id'] : null,
        deviceLabel: (typeof row['device_label'] === 'string') ? row['device_label'] : null,
        id: Number(row['id']),
        personDisplayName: (typeof row['person_display_name'] === 'string') ? row['person_display_name'] : null,
        personId: (typeof row['person_id'] === 'number') ? row['person_id'] : null,
        reason: String(row['reason']),
      });
    }
  }

  const countRows: Lib_Review_ListReviewQueue_CountRows = records.all(
    'SELECT kind, COUNT(*) AS count FROM review_items WHERE state = \'open\' GROUP BY kind;',
    [],
  );
  let flagsCount: Lib_Review_ListReviewQueue_FlagsCount = 0;
  let requestsCount: Lib_Review_ListReviewQueue_RequestsCount = 0;

  for (const row of countRows) {
    if (String(row['kind']) === 'fix_request') {
      requestsCount += Number(row['count']);
    } else {
      flagsCount += Number(row['count']);
    }
  }

  const refusedTodayRow: Lib_Review_ListReviewQueue_RefusedTodayRow = records.get(
    'SELECT COUNT(*) AS count FROM refused_punches WHERE attempted_at >= ? AND attempted_at < ?;',
    [
      todayBounds['startUtcIso'],
      todayBounds['endUtcExclusiveIso'],
    ],
  );
  const refusedTodayCount: Lib_Review_ListReviewQueue_RefusedTodayCount = (refusedTodayRow === undefined) ? 0 : Number(refusedTodayRow['count']);

  return {
    items,
    openCounts: {
      flags: flagsCount,
      refusedToday: refusedTodayCount,
      requests: requestsCount,
      total: flagsCount + requestsCount,
    },
    refusedPunches,
  };
}

/**
 * Lib - Review - Submit Fix Request.
 *
 * Allows a signed-in employee (or manager for themself) to submit a worked,
 * client-site, or remote fix request that lands in Review with History logging.
 *
 * @param {Lib_Review_SubmitFixRequest_Records} records - Records.
 * @param {Lib_Review_SubmitFixRequest_Person}  person  - Person.
 * @param {Lib_Review_SubmitFixRequest_Input}   input   - Input.
 * @param {Lib_Review_SubmitFixRequest_Clock}   [clock] - Clock.
 *
 * @returns {Lib_Review_SubmitFixRequest_Returns}
 *
 * @since 1.0.0
 */
export function submitFixRequest(records: Lib_Review_SubmitFixRequest_Records, person: Lib_Review_SubmitFixRequest_Person, input: Lib_Review_SubmitFixRequest_Input, clock: Lib_Review_SubmitFixRequest_Clock = systemClock): Lib_Review_SubmitFixRequest_Returns {
  if (isIsoDateString(input['workDate']) === false) {
    throw new Error('Use YYYY-MM-DD date format.');
  }

  const trimmedNote: Lib_Review_SubmitFixRequest_TrimmedNote = input['note'].trim();

  if (trimmedNote === '') {
    throw new Error('Fill in a note explaining this request.');
  }

  const siteName: Lib_Review_SubmitFixRequest_SiteName = (typeof input['siteName'] === 'string' && input['siteName'].trim() !== '') ? input['siteName'].trim() : null;

  if (input['type'] === 'client_site' && siteName === null) {
    throw new Error('Fill in the client or site name.');
  }

  const settings: Lib_Review_SubmitFixRequest_Settings = getAllSettings(records);
  const timeZone: Lib_Review_SubmitFixRequest_TimeZone = settings['time_zone'] ?? 'UTC';
  const startAt: Lib_Review_SubmitFixRequest_StartAt = localDateTimeToUtcIso(input['workDate'], input['startTime'], timeZone);
  const endAt: Lib_Review_SubmitFixRequest_EndAt = localDateTimeToUtcIso(input['endDate'] ?? input['workDate'], input['endTime'], timeZone);

  if (endAt <= startAt) {
    throw new Error('Enter an end time after the start time.');
  }

  return records.transaction(() => {
    const payPeriodId: Lib_Review_SubmitFixRequest_PayPeriodId = getOrCreatePayPeriodForDate(records, input['workDate'], settings);
    const periodRow: Lib_Review_SubmitFixRequest_PeriodRow = records.get('SELECT state FROM pay_periods WHERE id = ?;', [payPeriodId]);

    if (periodRow !== undefined && periodRow['state'] === 'locked') {
      throw new Error('This pay period is locked. Ask an administrator.');
    }

    if (input['timeEntryId'] !== undefined) {
      const linkedEntry: Lib_Review_SubmitFixRequest_LinkedEntry = getTimeEntryById(records, input['timeEntryId']);

      if (
        linkedEntry === undefined
        || linkedEntry['personId'] !== person['id']
        || linkedEntry['status'] !== 'active'
      ) {
        throw new Error('Selected time entry was not found.');
      }

      const linkedPeriodRow: Lib_Review_SubmitFixRequest_PeriodRow = records.get('SELECT state FROM pay_periods WHERE id = ?;', [linkedEntry['payPeriodId']]);

      if (linkedPeriodRow !== undefined && linkedPeriodRow['state'] === 'locked') {
        throw new Error('This pay period is locked. Ask an administrator.');
      }
    }

    const activeRules: Lib_Review_SubmitFixRequest_Rules = getEffectiveRulesAt(records, startAt, settings);
    const missedBreak: Lib_Review_SubmitFixRequest_MissedBreak = activeRules['meal_deduction_enabled'] === true && input['missedMealBreak'] === true;
    const nowIso: Lib_Review_SubmitFixRequest_NowIso = clock.now().toISOString();
    const inserted: Lib_Review_SubmitFixRequest_Inserted = records.run(
      'INSERT INTO review_items (kind, person_id, time_entry_id, raised_at, state, request_type, request_date, request_start_at, request_end_at, request_site_name, request_note, request_missed_meal_break) VALUES (\'fix_request\', ?, ?, ?, \'open\', ?, ?, ?, ?, ?, ?, ?);',
      [
        person['id'],
        input['timeEntryId'] ?? null,
        nowIso,
        input['type'],
        input['workDate'],
        startAt,
        endAt,
        (input['type'] === 'client_site') ? siteName : null,
        trimmedNote,
        (missedBreak === true) ? 1 : 0,
      ],
    );
    const itemId: Lib_Review_SubmitFixRequest_ItemId = Number(inserted['lastInsertRowid']);

    appendHistory(records, {
      action: 'create',
      actorId: person['id'],
      actorLabel: `${person['displayName']} (employee)`,
      actorType: 'person',
      entityId: String(itemId),
      entityType: 'review_item',
      metadataJson: JSON.stringify({
        kind: 'fix_request',
        personId: person['id'],
        workDate: input['workDate'],
      }),
      newValue: JSON.stringify({
        endAt,
        siteName,
        startAt,
        type: input['type'],
        workDate: input['workDate'],
      }),
      occurredAt: nowIso,
      origin: 'employee_request',
      reasonNote: trimmedNote,
      summary: `${person['displayName']} requested a fix for ${input['workDate']}.`,
    });

    const row: Lib_Review_SubmitFixRequest_Row = records.get(
      'SELECT r.id, r.kind, r.person_id, p.display_name AS person_display_name, r.time_entry_id, r.punch_id, r.raised_at, r.state, r.break_decision, r.request_type, r.request_date, r.request_start_at, r.request_end_at, r.request_site_name, r.request_note, r.request_missed_meal_break, r.decision_note FROM review_items AS r INNER JOIN people AS p ON p.id = r.person_id WHERE r.id = ?;',
      [itemId],
    );

    if (row === undefined) {
      throw new Error('Could not read submitted fix request.');
    }

    return mapReviewItemRow(row, null, null);
  });
}
