import { systemClock } from './clock.js';
import { listEmployeeEditTrail } from './history-query.js';
import { hasConfirmationClearedByEdit } from './periods.js';
import { getAllSettings } from './settings.js';
import {
  getPersonTimesheet,
  mapReviewItemRow,
} from './time-entries.js';

import type {
  Lib_MyTime_GetMyTime_Bool,
  Lib_MyTime_GetMyTime_Clock,
  Lib_MyTime_GetMyTime_EditTrail,
  Lib_MyTime_GetMyTime_Evidence,
  Lib_MyTime_GetMyTime_FixRequests,
  Lib_MyTime_GetMyTime_PayPeriodId,
  Lib_MyTime_GetMyTime_Person,
  Lib_MyTime_GetMyTime_Records,
  Lib_MyTime_GetMyTime_RequestRows,
  Lib_MyTime_GetMyTime_Returns,
  Lib_MyTime_GetMyTime_Settings,
  Lib_MyTime_GetMyTime_Timesheet,
} from '../types/lib/my-time.d.ts';

/**
 * Lib - My Time - Get My Time.
 *
 * Returns one signed-in person's own time entries, own punch metadata (never
 * inflating Manager/Admin evidence_views), confirmation state, edit trail, and
 * fix requests.
 *
 * @param {Lib_MyTime_GetMyTime_Records}     records       - Records.
 * @param {Lib_MyTime_GetMyTime_Evidence}    evidence      - Evidence.
 * @param {Lib_MyTime_GetMyTime_Person}      person        - Person.
 * @param {Lib_MyTime_GetMyTime_PayPeriodId} [payPeriodId] - Pay period id.
 * @param {Lib_MyTime_GetMyTime_Clock}       [clock]       - Clock.
 *
 * @returns {Lib_MyTime_GetMyTime_Returns}
 *
 * @since 1.0.0
 */
export function getMyTime(records: Lib_MyTime_GetMyTime_Records, evidence: Lib_MyTime_GetMyTime_Evidence, person: Lib_MyTime_GetMyTime_Person, payPeriodId?: Lib_MyTime_GetMyTime_PayPeriodId, clock: Lib_MyTime_GetMyTime_Clock = systemClock): Lib_MyTime_GetMyTime_Returns {
  const settings: Lib_MyTime_GetMyTime_Settings = getAllSettings(records);
  const timesheet: Lib_MyTime_GetMyTime_Timesheet = getPersonTimesheet(records, evidence, {
    payPeriodId,
    personId: person['id'],
    viewerId: person['id'],
    viewerRole: 'employee',
  }, clock);
  const editTrail: Lib_MyTime_GetMyTime_EditTrail = listEmployeeEditTrail(records, person['id'], timesheet['period']['id']);
  const requestRows: Lib_MyTime_GetMyTime_RequestRows = records.all(
    'SELECT r.id, r.kind, r.person_id, p.display_name AS person_display_name, r.time_entry_id, r.gap_start_entry_id, r.punch_id, r.raised_at, r.state, r.break_decision, r.request_type, r.request_date, r.request_start_at, r.request_end_at, r.request_site_name, r.request_note, r.request_missed_meal_break, r.decision_note FROM review_items AS r INNER JOIN people AS p ON p.id = r.person_id WHERE r.person_id = ? AND r.kind = \'fix_request\' ORDER BY r.raised_at DESC, r.id DESC;',
    [person['id']],
  );
  const fixRequests: Lib_MyTime_GetMyTime_FixRequests = requestRows.map((row) => mapReviewItemRow(row, null, null));
  const canConfirm: Lib_MyTime_GetMyTime_Bool = (
    timesheet['period']['state'] === 'open'
    && timesheet['period']['hasEnded'] === true
    && timesheet['signoff']['confirmedAt'] === null
  );
  const confirmationClearedByEdit: Lib_MyTime_GetMyTime_Bool = (
    timesheet['period']['state'] === 'open'
    && timesheet['signoff']['confirmedAt'] === null
    && hasConfirmationClearedByEdit(records, timesheet['period']['id'], person['id']) === true
  );

  return {
    canConfirm,
    confirmationClearedByEdit,
    editTrail,
    employeeConfirmationRequired: settings['employee_confirmation_required'],
    fixRequests,
    hasDstChangeNight: timesheet['hasDstChangeNight'],
    hasWeekStillOpen: timesheet['hasWeekStillOpen'],
    hasWorkweekChanged: timesheet['hasWorkweekChanged'],
    mealDeductionEnabled: timesheet['mealDeductionEnabled'],
    payPeriods: timesheet['payPeriods'],
    period: timesheet['period'],
    person: timesheet['person'],
    signoff: timesheet['signoff'],
    totals: timesheet['totals'],
    weeks: timesheet['weeks'],
  };
}
