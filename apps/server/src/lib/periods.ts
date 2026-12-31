import { randomUUID } from 'node:crypto';

import { systemClock } from './clock.js';
import { appendHistory } from './history.js';
import { getPersonById } from './people.js';
import { getAllSettings } from './settings.js';
import {
  computePersonPeriodPayroll,
  getEffectiveRulesAt,
  syncOpenShiftFlags,
  syncShortMealBreakFlags,
} from './time-rules.js';
import {
  getOrCreatePayPeriodForDate,
  getWorkdayDateForInstant,
} from './time-utils.js';

import type {
  Lib_Periods_ApproveAllReadyInPeriod_Board,
  Lib_Periods_ApproveAllReadyInPeriod_Clock,
  Lib_Periods_ApproveAllReadyInPeriod_Context,
  Lib_Periods_ApproveAllReadyInPeriod_CorrelationId,
  Lib_Periods_ApproveAllReadyInPeriod_Ids,
  Lib_Periods_ApproveAllReadyInPeriod_OccurredAt,
  Lib_Periods_ApproveAllReadyInPeriod_PayPeriodId,
  Lib_Periods_ApproveAllReadyInPeriod_Records,
  Lib_Periods_ApproveAllReadyInPeriod_Returns,
  Lib_Periods_ApprovePersonPeriod_Bool,
  Lib_Periods_ApprovePersonPeriod_Clock,
  Lib_Periods_ApprovePersonPeriod_Context,
  Lib_Periods_ApprovePersonPeriod_OccurredAt,
  Lib_Periods_ApprovePersonPeriod_PayPeriodId,
  Lib_Periods_ApprovePersonPeriod_Period,
  Lib_Periods_ApprovePersonPeriod_Person,
  Lib_Periods_ApprovePersonPeriod_PersonId,
  Lib_Periods_ApprovePersonPeriod_Records,
  Lib_Periods_ApprovePersonPeriod_Returns,
  Lib_Periods_ApprovePersonPeriod_Settings,
  Lib_Periods_ApprovePersonPeriod_Status,
  Lib_Periods_ConfirmMyHours_Clock,
  Lib_Periods_ConfirmMyHours_Date,
  Lib_Periods_ConfirmMyHours_Now,
  Lib_Periods_ConfirmMyHours_OccurredAt,
  Lib_Periods_ConfirmMyHours_PayPeriodId,
  Lib_Periods_ConfirmMyHours_Period,
  Lib_Periods_ConfirmMyHours_Person,
  Lib_Periods_ConfirmMyHours_Records,
  Lib_Periods_ConfirmMyHours_Returns,
  Lib_Periods_ConfirmMyHours_Rules,
  Lib_Periods_ConfirmMyHours_Settings,
  Lib_Periods_ConfirmMyHours_Signoff,
  Lib_Periods_ConfirmMyHours_TimeZone,
  Lib_Periods_GetPeriodById_Clock,
  Lib_Periods_GetPeriodById_Date,
  Lib_Periods_GetPeriodById_Now,
  Lib_Periods_GetPeriodById_PayPeriodId,
  Lib_Periods_GetPeriodById_Records,
  Lib_Periods_GetPeriodById_Returns,
  Lib_Periods_GetPeriodById_Row,
  Lib_Periods_GetPeriodById_Rules,
  Lib_Periods_GetPeriodById_Settings,
  Lib_Periods_GetPeriodById_TimeZone,
  Lib_Periods_GetPeriodTimesheets_Bool,
  Lib_Periods_GetPeriodTimesheets_Clock,
  Lib_Periods_GetPeriodTimesheets_Input,
  Lib_Periods_GetPeriodTimesheets_Now,
  Lib_Periods_GetPeriodTimesheets_Number,
  Lib_Periods_GetPeriodTimesheets_PayPeriods,
  Lib_Periods_GetPeriodTimesheets_Payroll,
  Lib_Periods_GetPeriodTimesheets_PeopleRows,
  Lib_Periods_GetPeriodTimesheets_PersonStatus,
  Lib_Periods_GetPeriodTimesheets_Records,
  Lib_Periods_GetPeriodTimesheets_Returns,
  Lib_Periods_GetPeriodTimesheets_Revisions,
  Lib_Periods_GetPeriodTimesheets_Role,
  Lib_Periods_GetPeriodTimesheets_Rows,
  Lib_Periods_GetPeriodTimesheets_SelectedPeriod,
  Lib_Periods_GetPeriodTimesheets_Settings,
  Lib_Periods_GetPeriodTimesheets_Status,
  Lib_Periods_GetPeriodTimesheets_StringNullable,
  Lib_Periods_GetPersonPeriodSignoff_ApprovedBy,
  Lib_Periods_GetPersonPeriodSignoff_PayPeriodId,
  Lib_Periods_GetPersonPeriodSignoff_PersonId,
  Lib_Periods_GetPersonPeriodSignoff_Records,
  Lib_Periods_GetPersonPeriodSignoff_Returns,
  Lib_Periods_GetPersonPeriodSignoff_Row,
  Lib_Periods_GetPersonPeriodStatus_Bool,
  Lib_Periods_GetPersonPeriodStatus_CountRow,
  Lib_Periods_GetPersonPeriodStatus_Number,
  Lib_Periods_GetPersonPeriodStatus_Period,
  Lib_Periods_GetPersonPeriodStatus_PersonId,
  Lib_Periods_GetPersonPeriodStatus_Records,
  Lib_Periods_GetPersonPeriodStatus_Returns,
  Lib_Periods_GetPersonPeriodStatus_Settings,
  Lib_Periods_GetPersonPeriodStatus_Signoff,
  Lib_Periods_GetPersonPeriodStatus_StringNullable,
  Lib_Periods_GetPersonPeriodStatus_Viewer,
  Lib_Periods_HasConfirmationClearedByEdit_PayPeriodId,
  Lib_Periods_HasConfirmationClearedByEdit_PersonId,
  Lib_Periods_HasConfirmationClearedByEdit_Records,
  Lib_Periods_HasConfirmationClearedByEdit_Returns,
  Lib_Periods_HasConfirmationClearedByEdit_Row,
  Lib_Periods_ListPayPeriods_Clock,
  Lib_Periods_ListPayPeriods_Date,
  Lib_Periods_ListPayPeriods_Now,
  Lib_Periods_ListPayPeriods_Records,
  Lib_Periods_ListPayPeriods_Returns,
  Lib_Periods_ListPayPeriods_Rows,
  Lib_Periods_ListPayPeriods_Rules,
  Lib_Periods_ListPayPeriods_Settings,
  Lib_Periods_ListPayPeriods_TimeZone,
  Lib_Periods_ListPeriodRevisions_PayPeriodId,
  Lib_Periods_ListPeriodRevisions_Records,
  Lib_Periods_ListPeriodRevisions_Returns,
  Lib_Periods_ListPeriodRevisions_Rows,
  Lib_Periods_LockPayPeriod_Board,
  Lib_Periods_LockPayPeriod_Clock,
  Lib_Periods_LockPayPeriod_Context,
  Lib_Periods_LockPayPeriod_NextRevision,
  Lib_Periods_LockPayPeriod_Now,
  Lib_Periods_LockPayPeriod_OccurredAt,
  Lib_Periods_LockPayPeriod_PayPeriodId,
  Lib_Periods_LockPayPeriod_Payroll,
  Lib_Periods_LockPayPeriod_Period,
  Lib_Periods_LockPayPeriod_Records,
  Lib_Periods_LockPayPeriod_Returns,
  Lib_Periods_LockPayPeriod_Revision,
  Lib_Periods_LockPayPeriod_Revisions,
  Lib_Periods_LockPayPeriod_SnapshotPeople,
  Lib_Periods_LockPayPeriod_TotalsJson,
  Lib_Periods_ReopenPayPeriod_Clock,
  Lib_Periods_ReopenPayPeriod_Context,
  Lib_Periods_ReopenPayPeriod_OccurredAt,
  Lib_Periods_ReopenPayPeriod_PayPeriodId,
  Lib_Periods_ReopenPayPeriod_Period,
  Lib_Periods_ReopenPayPeriod_Reason,
  Lib_Periods_ReopenPayPeriod_Records,
  Lib_Periods_ReopenPayPeriod_Returns,
  Lib_Periods_ReopenPayPeriod_Trimmed,
} from '../types/lib/periods.d.ts';

/**
 * Lib - Periods - Approve All Ready In Period.
 *
 * Approves every person in the pay period who confirmed their hours and has
 * nothing open, skipping anyone the actor cannot approve (such as a Manager's
 * own row).
 *
 * @param {Lib_Periods_ApproveAllReadyInPeriod_Records}     records     - Records.
 * @param {Lib_Periods_ApproveAllReadyInPeriod_PayPeriodId} payPeriodId - Pay period id.
 * @param {Lib_Periods_ApproveAllReadyInPeriod_Context}     context     - Context.
 *
 * @returns {Lib_Periods_ApproveAllReadyInPeriod_Returns}
 *
 * @since 1.0.0
 */
export function approveAllReadyInPeriod(records: Lib_Periods_ApproveAllReadyInPeriod_Records, payPeriodId: Lib_Periods_ApproveAllReadyInPeriod_PayPeriodId, context: Lib_Periods_ApproveAllReadyInPeriod_Context): Lib_Periods_ApproveAllReadyInPeriod_Returns {
  if (context['actorRole'] !== 'admin' && context['actorRole'] !== 'manager') {
    throw new Error('Your role cannot approve timesheets.');
  }

  const clock: Lib_Periods_ApproveAllReadyInPeriod_Clock = context['clock'] ?? systemClock;

  return records.transaction(() => {
    const board: Lib_Periods_ApproveAllReadyInPeriod_Board = getPeriodTimesheets(records, {
      payPeriodId,
      viewerId: context['actorId'],
      viewerRole: context['actorRole'],
    }, clock);

    if (board['period']['id'] !== payPeriodId) {
      throw new Error('Pay period not found.');
    }

    if (board['period']['state'] === 'locked') {
      throw new Error('This pay period is locked.');
    }

    const occurredAt: Lib_Periods_ApproveAllReadyInPeriod_OccurredAt = clock.now().toISOString();
    const correlationId: Lib_Periods_ApproveAllReadyInPeriod_CorrelationId = randomUUID();
    const approvedPersonIds: Lib_Periods_ApproveAllReadyInPeriod_Ids = [];

    for (const row of board['rows']) {
      if (row['isReadyToApprove'] === false) {
        continue;
      }

      records.run(
        'INSERT INTO period_people (pay_period_id, person_id, approved_at, approved_by) VALUES (?, ?, ?, ?) ON CONFLICT(pay_period_id, person_id) DO UPDATE SET approved_at = excluded.approved_at, approved_by = excluded.approved_by;',
        [
          payPeriodId,
          row['personId'],
          occurredAt,
          context['actorId'],
        ],
      );

      appendHistory(records, {
        action: 'approve',
        actorId: context['actorId'],
        actorLabel: context['actorLabel'],
        actorType: 'person',
        correlationId,
        entityId: `${String(payPeriodId)}:${String(row['personId'])}`,
        entityType: 'period_person',
        fieldName: 'approved_at',
        metadataJson: JSON.stringify({
          bulk: true,
          ownTimesheet: context['actorId'] === row['personId'],
          payPeriodId,
          personId: row['personId'],
        }),
        newValue: occurredAt,
        occurredAt,
        oldValue: '',
        summary: (context['actorId'] === row['personId']) ? `Approved timesheet for ${row['displayName']} (own timesheet) for ${board['period']['startDate']} to ${board['period']['endDate']}.` : `Approved timesheet for ${row['displayName']} for ${board['period']['startDate']} to ${board['period']['endDate']}.`,
      });

      approvedPersonIds.push(row['personId']);
    }

    return {
      approvedPersonIds,
      count: approvedPersonIds.length,
    };
  });
}

/**
 * Lib - Periods - Approve Person Period.
 *
 * Approves one person's timesheet in an open pay period after enforcing role,
 * open-item, and confirmation rules and appending a History audit record.
 *
 * @param {Lib_Periods_ApprovePersonPeriod_Records}     records     - Records.
 * @param {Lib_Periods_ApprovePersonPeriod_PayPeriodId} payPeriodId - Pay period id.
 * @param {Lib_Periods_ApprovePersonPeriod_PersonId}    personId    - Person id.
 * @param {Lib_Periods_ApprovePersonPeriod_Context}     context     - Context.
 *
 * @returns {Lib_Periods_ApprovePersonPeriod_Returns}
 *
 * @since 1.0.0
 */
export function approvePersonPeriod(records: Lib_Periods_ApprovePersonPeriod_Records, payPeriodId: Lib_Periods_ApprovePersonPeriod_PayPeriodId, personId: Lib_Periods_ApprovePersonPeriod_PersonId, context: Lib_Periods_ApprovePersonPeriod_Context): Lib_Periods_ApprovePersonPeriod_Returns {
  if (context['actorRole'] !== 'admin' && context['actorRole'] !== 'manager') {
    throw new Error('Your role cannot approve timesheets.');
  }

  if (context['actorRole'] === 'manager' && context['actorId'] === personId) {
    throw new Error('Managers cannot approve their own hours. Ask an administrator.');
  }

  const clock: Lib_Periods_ApprovePersonPeriod_Clock = context['clock'] ?? systemClock;

  return records.transaction(() => {
    syncOpenShiftFlags(records, clock);

    syncShortMealBreakFlags(records, clock);

    const period: Lib_Periods_ApprovePersonPeriod_Period = getPeriodById(records, payPeriodId, clock);

    if (period === undefined) {
      throw new Error('Pay period not found.');
    }

    if (period['state'] === 'locked') {
      throw new Error('This pay period is locked.');
    }

    const person: Lib_Periods_ApprovePersonPeriod_Person = getPersonById(records, personId);

    if (person === undefined) {
      throw new Error('Person not found.');
    }

    const settings: Lib_Periods_ApprovePersonPeriod_Settings = getAllSettings(records);
    const status: Lib_Periods_ApprovePersonPeriod_Status = getPersonPeriodStatus(records, period, personId, {
      id: context['actorId'],
      role: context['actorRole'],
    }, settings);

    if (status['hasOpenShift'] === true) {
      throw new Error('Close the open shift before approving.');
    }

    if (status['openFlagsCount'] > 0 || status['openFixRequestsCount'] > 0) {
      throw new Error('Resolve open flags or fix requests before approving.');
    }

    if (
      settings['employee_confirmation_required'] === true
      && status['signoff']['confirmedAt'] === null
    ) {
      throw new Error('Employee must confirm their hours before approval.');
    }

    const occurredAt: Lib_Periods_ApprovePersonPeriod_OccurredAt = clock.now().toISOString();
    const ownTimesheet: Lib_Periods_ApprovePersonPeriod_Bool = context['actorId'] === personId;

    records.run(
      'INSERT INTO period_people (pay_period_id, person_id, approved_at, approved_by) VALUES (?, ?, ?, ?) ON CONFLICT(pay_period_id, person_id) DO UPDATE SET approved_at = excluded.approved_at, approved_by = excluded.approved_by;',
      [
        payPeriodId,
        personId,
        occurredAt,
        context['actorId'],
      ],
    );

    appendHistory(records, {
      action: 'approve',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      entityId: `${String(payPeriodId)}:${String(personId)}`,
      entityType: 'period_person',
      fieldName: 'approved_at',
      metadataJson: JSON.stringify({
        ownTimesheet,
        payPeriodId,
        personId,
      }),
      newValue: occurredAt,
      occurredAt,
      oldValue: status['signoff']['approvedAt'] ?? '',
      summary: (ownTimesheet === true) ? `Approved timesheet for ${person['displayName']} (own timesheet) for ${period['startDate']} to ${period['endDate']}.` : `Approved timesheet for ${person['displayName']} for ${period['startDate']} to ${period['endDate']}.`,
    });

    return getPersonPeriodSignoff(records, payPeriodId, personId);
  });
}

/**
 * Lib - Periods - Confirm My Hours.
 *
 * Records an employee's confirmation for an ended open pay period on My time
 * and writes a confirm entry to the append-only History log.
 *
 * @param {Lib_Periods_ConfirmMyHours_Records}     records     - Records.
 * @param {Lib_Periods_ConfirmMyHours_Person}      person      - Person.
 * @param {Lib_Periods_ConfirmMyHours_PayPeriodId} payPeriodId - Pay period id.
 * @param {Lib_Periods_ConfirmMyHours_Clock}       [clock]     - Clock.
 *
 * @returns {Lib_Periods_ConfirmMyHours_Returns}
 *
 * @since 1.0.0
 */
export function confirmMyHours(records: Lib_Periods_ConfirmMyHours_Records, person: Lib_Periods_ConfirmMyHours_Person, payPeriodId: Lib_Periods_ConfirmMyHours_PayPeriodId, clock: Lib_Periods_ConfirmMyHours_Clock = systemClock): Lib_Periods_ConfirmMyHours_Returns {
  return records.transaction(() => {
    const settings: Lib_Periods_ConfirmMyHours_Settings = getAllSettings(records);
    const timeZone: Lib_Periods_ConfirmMyHours_TimeZone = settings['time_zone'] ?? 'UTC';
    const now: Lib_Periods_ConfirmMyHours_Now = clock.now();
    const rules: Lib_Periods_ConfirmMyHours_Rules = getEffectiveRulesAt(records, now.toISOString(), settings);
    const todayDate: Lib_Periods_ConfirmMyHours_Date = getWorkdayDateForInstant(now, rules['workweek_start_hour'], timeZone);
    const period: Lib_Periods_ConfirmMyHours_Period = getPeriodById(records, payPeriodId, clock);

    if (period === undefined) {
      throw new Error('Pay period not found.');
    }

    if (period['state'] === 'locked') {
      throw new Error('This pay period is locked.');
    }

    if (todayDate <= period['endDate']) {
      throw new Error('You can confirm your hours after the pay period ends.');
    }

    const existing: Lib_Periods_ConfirmMyHours_Signoff = getPersonPeriodSignoff(records, payPeriodId, person['id']);

    if (existing['confirmedAt'] !== null) {
      return existing;
    }

    const occurredAt: Lib_Periods_ConfirmMyHours_OccurredAt = now.toISOString();

    records.run(
      'INSERT INTO period_people (pay_period_id, person_id, confirmed_at) VALUES (?, ?, ?) ON CONFLICT(pay_period_id, person_id) DO UPDATE SET confirmed_at = excluded.confirmed_at;',
      [
        payPeriodId,
        person['id'],
        occurredAt,
      ],
    );

    appendHistory(records, {
      action: 'confirm',
      actorId: person['id'],
      actorLabel: `${person['displayName']} (employee)`,
      actorType: 'person',
      entityId: `${String(payPeriodId)}:${String(person['id'])}`,
      entityType: 'period_person',
      fieldName: 'confirmed_at',
      metadataJson: JSON.stringify({
        payPeriodId,
        personId: person['id'],
      }),
      newValue: occurredAt,
      occurredAt,
      oldValue: '',
      summary: `${person['displayName']} confirmed hours for ${period['startDate']} to ${period['endDate']}.`,
    });

    return getPersonPeriodSignoff(records, payPeriodId, person['id']);
  });
}

/**
 * Lib - Periods - Get Period By ID.
 *
 * Loads one pay period summary with ended status, revision counter, and lock
 * metadata by primary key for timesheet, approval, and lock checks.
 *
 * @param {Lib_Periods_GetPeriodById_Records}     records     - Records.
 * @param {Lib_Periods_GetPeriodById_PayPeriodId} payPeriodId - Pay period id.
 * @param {Lib_Periods_GetPeriodById_Clock}       [clock]     - Clock.
 *
 * @returns {Lib_Periods_GetPeriodById_Returns}
 *
 * @since 1.0.0
 */
export function getPeriodById(records: Lib_Periods_GetPeriodById_Records, payPeriodId: Lib_Periods_GetPeriodById_PayPeriodId, clock: Lib_Periods_GetPeriodById_Clock = systemClock): Lib_Periods_GetPeriodById_Returns {
  const settings: Lib_Periods_GetPeriodById_Settings = getAllSettings(records);
  const timeZone: Lib_Periods_GetPeriodById_TimeZone = settings['time_zone'] ?? 'UTC';
  const now: Lib_Periods_GetPeriodById_Now = clock.now();
  const rules: Lib_Periods_GetPeriodById_Rules = getEffectiveRulesAt(records, now.toISOString(), settings);
  const todayDate: Lib_Periods_GetPeriodById_Date = getWorkdayDateForInstant(now, rules['workweek_start_hour'], timeZone);
  const row: Lib_Periods_GetPeriodById_Row = records.get(
    'SELECT pp.id, pp.start_date, pp.end_date, pp.state, pp.revision, pp.locked_at, pp.locked_by, p.display_name AS locked_by_name FROM pay_periods AS pp LEFT JOIN users AS p ON p.id = pp.locked_by WHERE pp.id = ?;',
    [payPeriodId],
  );

  if (row === undefined) {
    return undefined;
  }

  const endDate: Lib_Periods_GetPeriodById_Date = String(row['end_date']);

  return {
    endDate,
    hasEnded: todayDate > endDate,
    id: Number(row['id']),
    lockedAt: (typeof row['locked_at'] === 'string') ? row['locked_at'] : null,
    lockedBy: (typeof row['locked_by'] === 'number') ? row['locked_by'] : null,
    lockedByName: (typeof row['locked_by_name'] === 'string') ? row['locked_by_name'] : null,
    revision: Number(row['revision']),
    startDate: String(row['start_date']),
    state: (row['state'] === 'locked') ? 'locked' : 'open',
  };
}

/**
 * Lib - Periods - Get Period Timesheets.
 *
 * Builds the Timesheets overview for one pay period with per-person payroll
 * totals, signoff state, open-item counts, and lock/reopen readiness.
 *
 * @param {Lib_Periods_GetPeriodTimesheets_Records} records - Records.
 * @param {Lib_Periods_GetPeriodTimesheets_Input}   input   - Input.
 * @param {Lib_Periods_GetPeriodTimesheets_Clock}   [clock] - Clock.
 *
 * @returns {Lib_Periods_GetPeriodTimesheets_Returns}
 *
 * @since 1.0.0
 */
export function getPeriodTimesheets(records: Lib_Periods_GetPeriodTimesheets_Records, input: Lib_Periods_GetPeriodTimesheets_Input, clock: Lib_Periods_GetPeriodTimesheets_Clock = systemClock): Lib_Periods_GetPeriodTimesheets_Returns {
  syncOpenShiftFlags(records, clock);

  syncShortMealBreakFlags(records, clock);

  const settings: Lib_Periods_GetPeriodTimesheets_Settings = getAllSettings(records);
  const now: Lib_Periods_GetPeriodTimesheets_Now = clock.now();
  const payPeriods: Lib_Periods_GetPeriodTimesheets_PayPeriods = listPayPeriods(records, clock);
  let selectedPeriod: Lib_Periods_GetPeriodTimesheets_SelectedPeriod = payPeriods[0];

  if (input['payPeriodId'] !== undefined) {
    selectedPeriod = payPeriods.find((period) => period['id'] === input['payPeriodId']);
  }

  if (selectedPeriod === undefined) {
    throw new Error('Pay period not found.');
  }

  const peopleRows: Lib_Periods_GetPeriodTimesheets_PeopleRows = records.all(
    'SELECT DISTINCT p.id, p.display_name, p.payroll_id, p.status, p.overtime_eligible FROM people AS p LEFT JOIN time_entries AS te ON te.person_id = p.id AND te.pay_period_id = ? AND te.status = \'active\' WHERE p.status = \'active\' OR te.id IS NOT NULL ORDER BY p.display_name COLLATE NOCASE ASC;',
    [selectedPeriod['id']],
  );
  const allRows: Lib_Periods_GetPeriodTimesheets_Rows = [];
  let hasWeekStillOpen: Lib_Periods_GetPeriodTimesheets_Bool = false;
  let hasWorkweekChanged: Lib_Periods_GetPeriodTimesheets_Bool = false;
  let hasDstChangeNight: Lib_Periods_GetPeriodTimesheets_Bool = false;
  let approvedCount: Lib_Periods_GetPeriodTimesheets_Number = 0;
  let readyCount: Lib_Periods_GetPeriodTimesheets_Number = 0;
  let requiredPeopleCount: Lib_Periods_GetPeriodTimesheets_Number = 0;
  let unapprovedRequiredCount: Lib_Periods_GetPeriodTimesheets_Number = 0;
  let openIssuesTotal: Lib_Periods_GetPeriodTimesheets_Number = 0;

  for (const personRow of peopleRows) {
    const personId: Lib_Periods_GetPeriodTimesheets_Number = Number(personRow['id']);
    const overtimeEligible: Lib_Periods_GetPeriodTimesheets_Bool = Number(personRow['overtime_eligible']) === 1;
    const role: Lib_Periods_GetPeriodTimesheets_Role = 'employee';
    const status: Lib_Periods_GetPeriodTimesheets_Status = (personRow['status'] === 'archived') ? 'archived' : 'active';
    const payroll: Lib_Periods_GetPeriodTimesheets_Payroll = computePersonPeriodPayroll(records, {
      endDate: selectedPeriod['endDate'],
      now,
      overtimeEligible,
      payPeriodId: selectedPeriod['id'],
      personId,
      startDate: selectedPeriod['startDate'],
    });
    const personStatus: Lib_Periods_GetPeriodTimesheets_PersonStatus = getPersonPeriodStatus(records, selectedPeriod, personId, {
      id: input['viewerId'],
      role: input['viewerRole'],
    }, settings);

    if (payroll['hasWeekStillOpen'] === true) {
      hasWeekStillOpen = true;
    }

    if (payroll['hasWorkweekChanged'] === true) {
      hasWorkweekChanged = true;
    }

    if (payroll['hasDstChangeNight'] === true) {
      hasDstChangeNight = true;
    }

    if (personStatus['signoff']['approvedAt'] !== null) {
      approvedCount += 1;
    }

    if (personStatus['isReadyToApprove'] === true) {
      readyCount += 1;
    }

    const needsApprovalForLock: Lib_Periods_GetPeriodTimesheets_Bool = (
      personStatus['hasTimeInPeriod'] === true
      || personStatus['openFlagsCount'] > 0
      || personStatus['openFixRequestsCount'] > 0
      || personStatus['hasOpenShift'] === true
    );

    if (needsApprovalForLock === true) {
      requiredPeopleCount += 1;

      if (personStatus['signoff']['approvedAt'] === null) {
        unapprovedRequiredCount += 1;
      }
    }

    openIssuesTotal += personStatus['openFlagsCount'] + personStatus['openFixRequestsCount'] + ((personStatus['hasOpenShift'] === true) ? 1 : 0);

    allRows.push({
      approveBlockReason: personStatus['approveBlockReason'],
      canApprove: personStatus['canApprove'],
      displayName: String(personRow['display_name']),
      hasDstChangeNight: payroll['hasDstChangeNight'],
      hasOpenShift: personStatus['hasOpenShift'],
      hasTimeInPeriod: personStatus['hasTimeInPeriod'],
      hasWeekStillOpen: payroll['hasWeekStillOpen'],
      hasWorkweekChanged: payroll['hasWorkweekChanged'],
      isReadyToApprove: personStatus['isReadyToApprove'],
      openFixRequestsCount: personStatus['openFixRequestsCount'],
      openFlagsCount: personStatus['openFlagsCount'],
      overtimeEligible,
      payrollId: (typeof personRow['payroll_id'] === 'string') ? personRow['payroll_id'] : null,
      personId,
      role,
      signoff: personStatus['signoff'],
      status,
      totals: payroll['totals'],
    });
  }

  let canLock: Lib_Periods_GetPeriodTimesheets_Bool = false;
  let lockBlockReason: Lib_Periods_GetPeriodTimesheets_StringNullable = null;

  if (selectedPeriod['state'] === 'locked') {
    lockBlockReason = 'This pay period is already locked.';
  } else if (openIssuesTotal > 0) {
    lockBlockReason = 'Resolve every open flag, fix request, and open shift before locking.';
  } else if (requiredPeopleCount === 0 && approvedCount === 0) {
    lockBlockReason = 'Approve at least one timesheet before locking.';
  } else if (unapprovedRequiredCount > 0) {
    lockBlockReason = 'Approve every person with time in this period before locking.';
  } else {
    canLock = true;
  }

  let visibleRows: Lib_Periods_GetPeriodTimesheets_Rows = allRows;

  if (input['needsApproval'] === true) {
    visibleRows = allRows.filter((row) => (
      row['signoff']['approvedAt'] === null
      && (
        row['hasTimeInPeriod'] === true
        || row['openFlagsCount'] > 0
        || row['openFixRequestsCount'] > 0
        || row['hasOpenShift'] === true
      )
    ));
  }
  const revisions: Lib_Periods_GetPeriodTimesheets_Revisions = listPeriodRevisions(records, selectedPeriod['id']);

  return {
    allRowsCount: allRows.length,
    approvedCount,
    canLock,
    canReopen: selectedPeriod['state'] === 'locked' && input['viewerRole'] === 'admin',
    employeeConfirmationRequired: settings['employee_confirmation_required'],
    hasDstChangeNight,
    hasWeekStillOpen,
    hasWorkweekChanged,
    lockBlockReason,
    payPeriods,
    period: selectedPeriod,
    readyCount,
    revisions,
    rows: visibleRows,
  };
}

/**
 * Lib - Periods - Get Person Period Signoff.
 *
 * Reads employee confirmation and manager approval timestamps plus approver
 * display name for one person inside a given pay period.
 *
 * @param {Lib_Periods_GetPersonPeriodSignoff_Records}     records     - Records.
 * @param {Lib_Periods_GetPersonPeriodSignoff_PayPeriodId} payPeriodId - Pay period id.
 * @param {Lib_Periods_GetPersonPeriodSignoff_PersonId}    personId    - Person id.
 *
 * @returns {Lib_Periods_GetPersonPeriodSignoff_Returns}
 *
 * @since 1.0.0
 */
export function getPersonPeriodSignoff(records: Lib_Periods_GetPersonPeriodSignoff_Records, payPeriodId: Lib_Periods_GetPersonPeriodSignoff_PayPeriodId, personId: Lib_Periods_GetPersonPeriodSignoff_PersonId): Lib_Periods_GetPersonPeriodSignoff_Returns {
  const row: Lib_Periods_GetPersonPeriodSignoff_Row = records.get(
    'SELECT pp.confirmed_at, pp.approved_at, pp.approved_by, p.display_name AS approved_by_name FROM period_people AS pp LEFT JOIN users AS p ON p.id = pp.approved_by WHERE pp.pay_period_id = ? AND pp.person_id = ?;',
    [
      payPeriodId,
      personId,
    ],
  );

  if (row === undefined) {
    return {
      approvedAt: null,
      approvedBy: null,
      approvedByName: null,
      confirmedAt: null,
      ownTimesheet: false,
    };
  }

  const approvedBy: Lib_Periods_GetPersonPeriodSignoff_ApprovedBy = (typeof row['approved_by'] === 'number') ? row['approved_by'] : null;

  return {
    approvedAt: (typeof row['approved_at'] === 'string') ? row['approved_at'] : null,
    approvedBy,
    approvedByName: (typeof row['approved_by_name'] === 'string') ? row['approved_by_name'] : null,
    confirmedAt: (typeof row['confirmed_at'] === 'string') ? row['confirmed_at'] : null,
    ownTimesheet: approvedBy !== null && approvedBy === personId,
  };
}

/**
 * Lib - Periods - Get Person Period Status.
 *
 * Computes signoff state, open flag/request counts, open-shift presence, and
 * approval eligibility for one person in a pay period.
 *
 * @param {Lib_Periods_GetPersonPeriodStatus_Records}  records  - Records.
 * @param {Lib_Periods_GetPersonPeriodStatus_Period}   period   - Period.
 * @param {Lib_Periods_GetPersonPeriodStatus_PersonId} personId - Person id.
 * @param {Lib_Periods_GetPersonPeriodStatus_Viewer}   viewer   - Viewer.
 * @param {Lib_Periods_GetPersonPeriodStatus_Settings} settings - Settings.
 *
 * @returns {Lib_Periods_GetPersonPeriodStatus_Returns}
 *
 * @since 1.0.0
 */
export function getPersonPeriodStatus(records: Lib_Periods_GetPersonPeriodStatus_Records, period: Lib_Periods_GetPersonPeriodStatus_Period, personId: Lib_Periods_GetPersonPeriodStatus_PersonId, viewer: Lib_Periods_GetPersonPeriodStatus_Viewer, settings: Lib_Periods_GetPersonPeriodStatus_Settings): Lib_Periods_GetPersonPeriodStatus_Returns {
  const signoff: Lib_Periods_GetPersonPeriodStatus_Signoff = getPersonPeriodSignoff(records, period['id'], personId);
  const entryCountRow: Lib_Periods_GetPersonPeriodStatus_CountRow = records.get(
    'SELECT COUNT(*) AS count FROM time_entries WHERE person_id = ? AND pay_period_id = ? AND status = \'active\';',
    [
      personId,
      period['id'],
    ],
  );
  const openShiftRow: Lib_Periods_GetPersonPeriodStatus_CountRow = records.get(
    'SELECT COUNT(*) AS count FROM time_entries WHERE person_id = ? AND pay_period_id = ? AND status = \'active\' AND start_at IS NOT NULL AND end_at IS NULL;',
    [
      personId,
      period['id'],
    ],
  );
  const flagsRow: Lib_Periods_GetPersonPeriodStatus_CountRow = records.get(
    'SELECT COUNT(*) AS count FROM review_items AS r INNER JOIN time_entries AS te ON te.id = r.time_entry_id WHERE r.person_id = ? AND r.state = \'open\' AND r.kind != \'fix_request\' AND te.pay_period_id = ?;',
    [
      personId,
      period['id'],
    ],
  );
  const fixRequestsRow: Lib_Periods_GetPersonPeriodStatus_CountRow = records.get(
    'SELECT COUNT(*) AS count FROM review_items AS r LEFT JOIN time_entries AS te ON te.id = r.time_entry_id WHERE r.person_id = ? AND r.state = \'open\' AND r.kind = \'fix_request\' AND (te.pay_period_id = ? OR (r.time_entry_id IS NULL AND r.request_date >= ? AND r.request_date <= ?));',
    [
      personId,
      period['id'],
      period['startDate'],
      period['endDate'],
    ],
  );
  const hasTimeInPeriod: Lib_Periods_GetPersonPeriodStatus_Bool = entryCountRow !== undefined && Number(entryCountRow['count']) > 0;
  const hasOpenShift: Lib_Periods_GetPersonPeriodStatus_Bool = openShiftRow !== undefined && Number(openShiftRow['count']) > 0;
  const openFlagsCount: Lib_Periods_GetPersonPeriodStatus_Number = (flagsRow === undefined) ? 0 : Number(flagsRow['count']);
  const openFixRequestsCount: Lib_Periods_GetPersonPeriodStatus_Number = (fixRequestsRow === undefined) ? 0 : Number(fixRequestsRow['count']);
  let canApprove: Lib_Periods_GetPersonPeriodStatus_Bool = false;
  let approveBlockReason: Lib_Periods_GetPersonPeriodStatus_StringNullable = null;

  if (period['state'] === 'locked') {
    approveBlockReason = 'This pay period is locked.';
  } else if (signoff['approvedAt'] !== null) {
    approveBlockReason = 'Already approved.';
  } else if (viewer['role'] !== 'admin' && viewer['role'] !== 'manager') {
    approveBlockReason = 'Your role cannot approve timesheets.';
  } else if (viewer['role'] === 'manager' && viewer['id'] === personId) {
    approveBlockReason = 'Managers cannot approve their own hours. Ask an administrator.';
  } else if (hasOpenShift === true) {
    approveBlockReason = 'Close the open shift before approving.';
  } else if (openFlagsCount > 0 || openFixRequestsCount > 0) {
    approveBlockReason = 'Resolve open flags or fix requests before approving.';
  } else if (
    settings['employee_confirmation_required'] === true
    && signoff['confirmedAt'] === null
  ) {
    approveBlockReason = 'Waiting for employee confirmation.';
  } else {
    canApprove = true;
  }

  const isReadyToApprove: Lib_Periods_GetPersonPeriodStatus_Bool = (
    canApprove === true
    && signoff['confirmedAt'] !== null
    && hasTimeInPeriod === true
  );

  return {
    approveBlockReason,
    canApprove,
    hasOpenShift,
    hasTimeInPeriod,
    isReadyToApprove,
    openFixRequestsCount,
    openFlagsCount,
    signoff,
  };
}

/**
 * Lib - Periods - Has Confirmation Cleared By Edit.
 *
 * Checks History to report whether a manager edit cleared the employee's prior
 * confirmation in this open pay period so My time prompts them to re-confirm.
 *
 * @param {Lib_Periods_HasConfirmationClearedByEdit_Records}     records     - Records.
 * @param {Lib_Periods_HasConfirmationClearedByEdit_PayPeriodId} payPeriodId - Pay period id.
 * @param {Lib_Periods_HasConfirmationClearedByEdit_PersonId}    personId    - Person id.
 *
 * @returns {Lib_Periods_HasConfirmationClearedByEdit_Returns}
 *
 * @since 1.0.0
 */
export function hasConfirmationClearedByEdit(records: Lib_Periods_HasConfirmationClearedByEdit_Records, payPeriodId: Lib_Periods_HasConfirmationClearedByEdit_PayPeriodId, personId: Lib_Periods_HasConfirmationClearedByEdit_PersonId): Lib_Periods_HasConfirmationClearedByEdit_Returns {
  const row: Lib_Periods_HasConfirmationClearedByEdit_Row = records.get(
    'SELECT action, new_value FROM history WHERE entity_type = \'period_person\' AND entity_id = ? AND field_name = \'confirmed_at\' ORDER BY id DESC LIMIT 1;',
    [`${String(payPeriodId)}:${String(personId)}`],
  );

  if (row === undefined) {
    return false;
  }

  return row['action'] === 'edit' && row['new_value'] === '';
}

/**
 * Lib - Periods - List Pay Periods.
 *
 * Ensures the active pay period exists for today's company workday and lists
 * all pay periods ordered newest first with ended and lock metadata.
 *
 * @param {Lib_Periods_ListPayPeriods_Records} records - Records.
 * @param {Lib_Periods_ListPayPeriods_Clock}   [clock] - Clock.
 *
 * @returns {Lib_Periods_ListPayPeriods_Returns}
 *
 * @since 1.0.0
 */
export function listPayPeriods(records: Lib_Periods_ListPayPeriods_Records, clock: Lib_Periods_ListPayPeriods_Clock = systemClock): Lib_Periods_ListPayPeriods_Returns {
  const settings: Lib_Periods_ListPayPeriods_Settings = getAllSettings(records);
  const timeZone: Lib_Periods_ListPayPeriods_TimeZone = settings['time_zone'] ?? 'UTC';
  const now: Lib_Periods_ListPayPeriods_Now = clock.now();
  const rules: Lib_Periods_ListPayPeriods_Rules = getEffectiveRulesAt(records, now.toISOString(), settings);
  const todayDate: Lib_Periods_ListPayPeriods_Date = getWorkdayDateForInstant(now, rules['workweek_start_hour'], timeZone);

  getOrCreatePayPeriodForDate(records, todayDate, settings);

  const rows: Lib_Periods_ListPayPeriods_Rows = records.all(
    'SELECT pp.id, pp.start_date, pp.end_date, pp.state, pp.revision, pp.locked_at, pp.locked_by, p.display_name AS locked_by_name FROM pay_periods AS pp LEFT JOIN users AS p ON p.id = pp.locked_by ORDER BY pp.start_date DESC, pp.id DESC;',
    [],
  );

  return rows.map((row) => {
    const endDate: Lib_Periods_ListPayPeriods_Date = String(row['end_date']);

    return {
      endDate,
      hasEnded: todayDate > endDate,
      id: Number(row['id']),
      lockedAt: (typeof row['locked_at'] === 'string') ? row['locked_at'] : null,
      lockedBy: (typeof row['locked_by'] === 'number') ? row['locked_by'] : null,
      lockedByName: (typeof row['locked_by_name'] === 'string') ? row['locked_by_name'] : null,
      revision: Number(row['revision']),
      startDate: String(row['start_date']),
      state: (row['state'] === 'locked') ? 'locked' : 'open',
    };
  });
}

/**
 * Lib - Periods - List Period Revisions.
 *
 * Lists immutable period_revisions lock snapshots for one pay period in
 * ascending revision order so M4 diffs and Timesheets can inspect history.
 *
 * @param {Lib_Periods_ListPeriodRevisions_Records}     records     - Records.
 * @param {Lib_Periods_ListPeriodRevisions_PayPeriodId} payPeriodId - Pay period id.
 *
 * @returns {Lib_Periods_ListPeriodRevisions_Returns}
 *
 * @since 1.0.0
 */
export function listPeriodRevisions(records: Lib_Periods_ListPeriodRevisions_Records, payPeriodId: Lib_Periods_ListPeriodRevisions_PayPeriodId): Lib_Periods_ListPeriodRevisions_Returns {
  const rows: Lib_Periods_ListPeriodRevisions_Rows = records.all(
    'SELECT pr.id, pr.pay_period_id, pr.revision, pr.locked_at, pr.locked_by, p.display_name AS locked_by_name, pr.totals_json FROM period_revisions AS pr INNER JOIN users AS p ON p.id = pr.locked_by WHERE pr.pay_period_id = ? ORDER BY pr.revision ASC;',
    [payPeriodId],
  );

  return rows.map((row) => ({
    id: Number(row['id']),
    lockedAt: String(row['locked_at']),
    lockedBy: Number(row['locked_by']),
    lockedByName: String(row['locked_by_name']),
    payPeriodId: Number(row['pay_period_id']),
    revision: Number(row['revision']),
    totalsJson: String(row['totals_json']),
  }));
}

/**
 * Lib - Periods - Lock Pay Period.
 *
 * Locks an open pay period once every person with time is approved, increments
 * the revision number, stores an immutable totals snapshot, and logs History.
 *
 * @param {Lib_Periods_LockPayPeriod_Records}     records     - Records.
 * @param {Lib_Periods_LockPayPeriod_PayPeriodId} payPeriodId - Pay period id.
 * @param {Lib_Periods_LockPayPeriod_Context}     context     - Context.
 *
 * @returns {Lib_Periods_LockPayPeriod_Returns}
 *
 * @since 1.0.0
 */
export function lockPayPeriod(records: Lib_Periods_LockPayPeriod_Records, payPeriodId: Lib_Periods_LockPayPeriod_PayPeriodId, context: Lib_Periods_LockPayPeriod_Context): Lib_Periods_LockPayPeriod_Returns {
  if (context['actorRole'] !== 'admin' && context['actorRole'] !== 'manager') {
    throw new Error('Your role cannot lock pay periods.');
  }

  const clock: Lib_Periods_LockPayPeriod_Clock = context['clock'] ?? systemClock;
  const now: Lib_Periods_LockPayPeriod_Now = clock.now();

  return records.transaction(() => {
    const board: Lib_Periods_LockPayPeriod_Board = getPeriodTimesheets(records, {
      payPeriodId,
      viewerId: context['actorId'],
      viewerRole: context['actorRole'],
    }, clock);

    if (board['period']['id'] !== payPeriodId) {
      throw new Error('Pay period not found.');
    }

    if (board['period']['state'] === 'locked') {
      throw new Error('This pay period is already locked.');
    }

    if (board['canLock'] === false) {
      throw new Error(board['lockBlockReason'] ?? 'Approve every person with time in this period before locking.');
    }

    const nextRevision: Lib_Periods_LockPayPeriod_NextRevision = board['period']['revision'] + 1;
    const occurredAt: Lib_Periods_LockPayPeriod_OccurredAt = now.toISOString();
    const snapshotPeople: Lib_Periods_LockPayPeriod_SnapshotPeople = [];

    for (const row of board['rows']) {
      if (row['hasTimeInPeriod'] === false && row['signoff']['approvedAt'] === null) {
        continue;
      }

      const payroll: Lib_Periods_LockPayPeriod_Payroll = computePersonPeriodPayroll(records, {
        endDate: board['period']['endDate'],
        now,
        overtimeEligible: row['overtimeEligible'],
        payPeriodId,
        personId: row['personId'],
        startDate: board['period']['startDate'],
      });

      snapshotPeople.push({
        displayName: row['displayName'],
        overtimeEligible: row['overtimeEligible'],
        payrollId: row['payrollId'],
        personId: row['personId'],
        signoff: row['signoff'],
        totals: payroll['totals'],
        weeks: payroll['weeks'].map((week) => ({
          dstWeekHours: week['dstWeekHours'],
          totals: week['totals'],
          transitionComparison: week['transitionComparison'],
          weekEndDate: week['weekEndDate'],
          weekStartDate: week['weekStartDate'],
          weekStillOpen: week['weekStillOpen'],
          workweekChanged: week['workweekChanged'],
        })),
      });
    }

    const totalsJson: Lib_Periods_LockPayPeriod_TotalsJson = JSON.stringify({
      endDate: board['period']['endDate'],
      lockedAt: occurredAt,
      lockedBy: context['actorId'],
      payPeriodId,
      people: snapshotPeople,
      revision: nextRevision,
      startDate: board['period']['startDate'],
    });

    records.run(
      'UPDATE pay_periods SET state = \'locked\', revision = ?, locked_at = ?, locked_by = ? WHERE id = ?;',
      [
        nextRevision,
        occurredAt,
        context['actorId'],
        payPeriodId,
      ],
    );

    records.run(
      'INSERT INTO period_revisions (pay_period_id, revision, locked_at, locked_by, totals_json) VALUES (?, ?, ?, ?, ?);',
      [
        payPeriodId,
        nextRevision,
        occurredAt,
        context['actorId'],
        totalsJson,
      ],
    );

    appendHistory(records, {
      action: 'lock',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      entityId: String(payPeriodId),
      entityType: 'pay_period',
      fieldName: 'state',
      metadataJson: JSON.stringify({
        endDate: board['period']['endDate'],
        payPeriodId,
        revision: nextRevision,
        startDate: board['period']['startDate'],
      }),
      newValue: `locked (revision ${String(nextRevision)})`,
      occurredAt,
      oldValue: 'open',
      summary: `Locked pay period ${board['period']['startDate']} to ${board['period']['endDate']} (Revision ${String(nextRevision)}).`,
    });

    const updatedPeriod: Lib_Periods_LockPayPeriod_Period = getPeriodById(records, payPeriodId, clock);
    const revisions: Lib_Periods_LockPayPeriod_Revisions = listPeriodRevisions(records, payPeriodId);
    const createdRevision: Lib_Periods_LockPayPeriod_Revision = revisions[revisions.length - 1];

    if (updatedPeriod === undefined || createdRevision === undefined) {
      throw new Error('Could not read locked pay period.');
    }

    return {
      period: updatedPeriod,
      revision: createdRevision,
    };
  });
}

/**
 * Lib - Periods - Reopen Pay Period.
 *
 * Reopens a locked pay period for administrators with a mandatory written
 * reason while preserving existing approvals until a person's time changes.
 *
 * @param {Lib_Periods_ReopenPayPeriod_Records}     records     - Records.
 * @param {Lib_Periods_ReopenPayPeriod_PayPeriodId} payPeriodId - Pay period id.
 * @param {Lib_Periods_ReopenPayPeriod_Reason}      reason      - Reason.
 * @param {Lib_Periods_ReopenPayPeriod_Context}     context     - Context.
 *
 * @returns {Lib_Periods_ReopenPayPeriod_Returns}
 *
 * @since 1.0.0
 */
export function reopenPayPeriod(records: Lib_Periods_ReopenPayPeriod_Records, payPeriodId: Lib_Periods_ReopenPayPeriod_PayPeriodId, reason: Lib_Periods_ReopenPayPeriod_Reason, context: Lib_Periods_ReopenPayPeriod_Context): Lib_Periods_ReopenPayPeriod_Returns {
  if (context['actorRole'] !== 'admin') {
    throw new Error('Only an administrator can reopen a locked pay period.');
  }

  const trimmedReason: Lib_Periods_ReopenPayPeriod_Trimmed = reason.trim();

  if (trimmedReason === '') {
    throw new Error('Enter a reason for reopening this pay period.');
  }

  const clock: Lib_Periods_ReopenPayPeriod_Clock = context['clock'] ?? systemClock;

  return records.transaction(() => {
    const period: Lib_Periods_ReopenPayPeriod_Period = getPeriodById(records, payPeriodId, clock);

    if (period === undefined) {
      throw new Error('Pay period not found.');
    }

    if (period['state'] !== 'locked') {
      throw new Error('This pay period is already open.');
    }

    const occurredAt: Lib_Periods_ReopenPayPeriod_OccurredAt = clock.now().toISOString();

    records.run(
      'UPDATE pay_periods SET state = \'open\', locked_at = NULL, locked_by = NULL WHERE id = ?;',
      [payPeriodId],
    );

    appendHistory(records, {
      action: 'reopen',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      entityId: String(payPeriodId),
      entityType: 'pay_period',
      fieldName: 'state',
      metadataJson: JSON.stringify({
        endDate: period['endDate'],
        payPeriodId,
        revision: period['revision'],
        startDate: period['startDate'],
      }),
      newValue: 'open',
      occurredAt,
      oldValue: `locked (revision ${String(period['revision'])})`,
      reasonNote: trimmedReason,
      summary: `Reopened pay period ${period['startDate']} to ${period['endDate']} (from Revision ${String(period['revision'])}).`,
    });

    const reopened: Lib_Periods_ReopenPayPeriod_Period = getPeriodById(records, payPeriodId, clock);

    if (reopened === undefined) {
      throw new Error('Could not read reopened pay period.');
    }

    return reopened;
  });
}
