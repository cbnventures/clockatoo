import { systemClock } from './clock.js';
import { getAllSettings } from './settings.js';
import {
  buildPunchSummary,
  computeEntryDurationMinutes,
  mapReviewItemRow,
  mapTimeEntryRow,
} from './time-entries.js';
import {
  computeWorkweekWorkedMinutes,
  getEffectiveRulesAt,
  syncOpenShiftFlags,
  syncShortMealBreakFlags,
} from './time-rules.js';
import {
  getWorkdayDateForInstant,
  getWorkweekStartDate,
  localDayBoundsUtc,
} from './time-utils.js';

import type {
  Lib_Today_GetTodayBoard_AllCards,
  Lib_Today_GetTodayBoard_Card,
  Lib_Today_GetTodayBoard_Clock,
  Lib_Today_GetTodayBoard_ClockedInCount,
  Lib_Today_GetTodayBoard_EntriesByPerson,
  Lib_Today_GetTodayBoard_Entry,
  Lib_Today_GetTodayBoard_EntryList,
  Lib_Today_GetTodayBoard_EntryRows,
  Lib_Today_GetTodayBoard_Evidence,
  Lib_Today_GetTodayBoard_Filter,
  Lib_Today_GetTodayBoard_FilteredCards,
  Lib_Today_GetTodayBoard_FlagList,
  Lib_Today_GetTodayBoard_FlagRows,
  Lib_Today_GetTodayBoard_FlagsByPerson,
  Lib_Today_GetTodayBoard_Input,
  Lib_Today_GetTodayBoard_IsWorkedType,
  Lib_Today_GetTodayBoard_LatestClosedToday,
  Lib_Today_GetTodayBoard_LatestPunch,
  Lib_Today_GetTodayBoard_LatestPunchRow,
  Lib_Today_GetTodayBoard_MinutesToday,
  Lib_Today_GetTodayBoard_NeedsReviewCount,
  Lib_Today_GetTodayBoard_NonWorkedMinutesToday,
  Lib_Today_GetTodayBoard_Now,
  Lib_Today_GetTodayBoard_OpenEntry,
  Lib_Today_GetTodayBoard_OpenReviewCount,
  Lib_Today_GetTodayBoard_OvertimeEligible,
  Lib_Today_GetTodayBoard_OvertimeStatus,
  Lib_Today_GetTodayBoard_PeopleRows,
  Lib_Today_GetTodayBoard_PersonEntries,
  Lib_Today_GetTodayBoard_PersonFlags,
  Lib_Today_GetTodayBoard_PersonId,
  Lib_Today_GetTodayBoard_Records,
  Lib_Today_GetTodayBoard_RefusedRow,
  Lib_Today_GetTodayBoard_RefusedTodayCount,
  Lib_Today_GetTodayBoard_Returns,
  Lib_Today_GetTodayBoard_Role,
  Lib_Today_GetTodayBoard_Rules,
  Lib_Today_GetTodayBoard_Settings,
  Lib_Today_GetTodayBoard_Status,
  Lib_Today_GetTodayBoard_TimeZone,
  Lib_Today_GetTodayBoard_TodayBounds,
  Lib_Today_GetTodayBoard_TodayDate,
  Lib_Today_GetTodayBoard_Viewer,
  Lib_Today_GetTodayBoard_WorkweekStartDate,
  Lib_Today_GetTodayBoard_WorkweekWorkedMinutes,
} from '../types/lib/today.d.ts';

/**
 * Lib - Today - Get Today Board.
 *
 * Builds the manager Today board with one card per active person, live status,
 * hours today and this workweek, near-overtime status, latest punch photo and
 * location diagram evidence, open flags, and refused-today count.
 *
 * @param {Lib_Today_GetTodayBoard_Records}  records  - Records.
 * @param {Lib_Today_GetTodayBoard_Evidence} evidence - Evidence.
 * @param {Lib_Today_GetTodayBoard_Input}    input    - Input.
 * @param {Lib_Today_GetTodayBoard_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Today_GetTodayBoard_Returns}
 *
 * @since 1.0.0
 */
export function getTodayBoard(records: Lib_Today_GetTodayBoard_Records, evidence: Lib_Today_GetTodayBoard_Evidence, input: Lib_Today_GetTodayBoard_Input, clock: Lib_Today_GetTodayBoard_Clock = systemClock): Lib_Today_GetTodayBoard_Returns {
  syncOpenShiftFlags(records, clock);

  syncShortMealBreakFlags(records, clock);

  const settings: Lib_Today_GetTodayBoard_Settings = getAllSettings(records);
  const now: Lib_Today_GetTodayBoard_Now = clock.now();
  const timeZone: Lib_Today_GetTodayBoard_TimeZone = settings['time_zone'] ?? 'UTC';
  const activeRules: Lib_Today_GetTodayBoard_Rules = getEffectiveRulesAt(records, now.toISOString(), settings);
  const todayDate: Lib_Today_GetTodayBoard_TodayDate = getWorkdayDateForInstant(now, activeRules['workweek_start_hour'], timeZone);
  const workweekStartDate: Lib_Today_GetTodayBoard_WorkweekStartDate = getWorkweekStartDate(todayDate, activeRules['workweek_start_day']);
  const todayBounds: Lib_Today_GetTodayBoard_TodayBounds = localDayBoundsUtc(todayDate, todayDate, timeZone);
  const refusedRow: Lib_Today_GetTodayBoard_RefusedRow = records.get(
    'SELECT COUNT(*) AS count FROM refused_punches WHERE attempted_at >= ? AND attempted_at < ?;',
    [
      todayBounds['startUtcIso'],
      todayBounds['endUtcExclusiveIso'],
    ],
  );
  const refusedTodayCount: Lib_Today_GetTodayBoard_RefusedTodayCount = (refusedRow === undefined) ? 0 : Number(refusedRow['count']);
  const peopleRows: Lib_Today_GetTodayBoard_PeopleRows = records.all(
    'SELECT id, first_name, last_name, display_name, payroll_id, overtime_eligible FROM people WHERE status = \'active\' ORDER BY display_name COLLATE NOCASE ASC;',
    [],
  );
  const entryRows: Lib_Today_GetTodayBoard_EntryRows = records.all(
    'SELECT id, person_id, pay_period_id, type, work_date, start_at, end_at, minutes, start_punch_id, end_punch_id, missed_meal_break, site_name, note, origin, status FROM time_entries WHERE status = \'active\' AND (work_date >= ? OR (start_at IS NOT NULL AND end_at IS NULL)) ORDER BY work_date ASC, COALESCE(start_at, \'\') ASC, id ASC;',
    [workweekStartDate],
  );
  const flagRows: Lib_Today_GetTodayBoard_FlagRows = records.all(
    'SELECT r.id, r.kind, r.person_id, p.display_name AS person_display_name, r.time_entry_id, r.gap_start_entry_id, r.punch_id, r.raised_at, r.state, r.break_decision, r.request_type, r.request_date, r.request_start_at, r.request_end_at, r.request_site_name, r.request_note, r.request_missed_meal_break, r.decision_note FROM review_items AS r INNER JOIN people AS p ON p.id = r.person_id WHERE r.state = \'open\' ORDER BY r.raised_at DESC, r.id DESC;',
    [],
  );
  const openReviewCount: Lib_Today_GetTodayBoard_OpenReviewCount = flagRows.length;
  const flagsByPerson: Lib_Today_GetTodayBoard_FlagsByPerson = new Map();

  for (const row of flagRows) {
    const personId: Lib_Today_GetTodayBoard_PersonId = Number(row['person_id']);
    const list: Lib_Today_GetTodayBoard_FlagList = flagsByPerson.get(personId) ?? [];

    list.push(mapReviewItemRow(row, null, null));

    flagsByPerson.set(personId, list);
  }

  const entriesByPerson: Lib_Today_GetTodayBoard_EntriesByPerson = new Map();

  for (const row of entryRows) {
    const entry: Lib_Today_GetTodayBoard_Entry = mapTimeEntryRow(row);
    const list: Lib_Today_GetTodayBoard_EntryList = entriesByPerson.get(entry['personId']) ?? [];

    list.push(entry);

    entriesByPerson.set(entry['personId'], list);
  }

  const viewer: Lib_Today_GetTodayBoard_Viewer = {
    id: input['viewerId'],
    role: input['viewerRole'],
  };
  const allCards: Lib_Today_GetTodayBoard_AllCards = [];

  for (const row of peopleRows) {
    const personId: Lib_Today_GetTodayBoard_PersonId = Number(row['id']);
    const personEntries: Lib_Today_GetTodayBoard_PersonEntries = entriesByPerson.get(personId) ?? [];
    const personFlags: Lib_Today_GetTodayBoard_PersonFlags = flagsByPerson.get(personId) ?? [];
    let minutesToday: Lib_Today_GetTodayBoard_MinutesToday = 0;
    let nonWorkedMinutesToday: Lib_Today_GetTodayBoard_NonWorkedMinutesToday = 0;
    let openTodayEntry: Lib_Today_GetTodayBoard_OpenEntry = undefined;
    let olderOpenEntry: Lib_Today_GetTodayBoard_OpenEntry = undefined;
    let latestClosedToday: Lib_Today_GetTodayBoard_LatestClosedToday = undefined;

    for (const entry of personEntries) {
      const isWorkedType: Lib_Today_GetTodayBoard_IsWorkedType = (
        entry['type'] === 'worked'
        || entry['type'] === 'client_site'
        || entry['type'] === 'remote'
      );

      if (entry['startAt'] !== null && entry['endAt'] === null) {
        if (entry['workDate'] === todayDate) {
          openTodayEntry = entry;
        } else {
          olderOpenEntry = entry;
        }
      }

      if (entry['workDate'] === todayDate) {
        if (isWorkedType === true) {
          minutesToday += computeEntryDurationMinutes(entry, now);

          if (
            entry['endAt'] !== null
            && (
              latestClosedToday === undefined
              || (
                latestClosedToday['endAt'] !== null
                && entry['endAt'] > latestClosedToday['endAt']
              )
            )
          ) {
            latestClosedToday = entry;
          }
        } else {
          nonWorkedMinutesToday += computeEntryDurationMinutes(entry, now);
        }
      }
    }

    const workweekWorkedMinutes: Lib_Today_GetTodayBoard_WorkweekWorkedMinutes = computeWorkweekWorkedMinutes(records, personId, clock);

    let status: Lib_Today_GetTodayBoard_Status = 'not_in';

    if (openTodayEntry !== undefined) {
      status = 'clocked_in';
    } else if (latestClosedToday !== undefined) {
      status = 'clocked_out';
    }

    const latestPunchRow: Lib_Today_GetTodayBoard_LatestPunchRow = records.get(
      'SELECT id FROM punches WHERE person_id = ? AND recorded_at >= ? AND recorded_at < ? ORDER BY recorded_at DESC, id DESC LIMIT 1;',
      [
        personId,
        todayBounds['startUtcIso'],
        todayBounds['endUtcExclusiveIso'],
      ],
    );
    let latestPunch: Lib_Today_GetTodayBoard_LatestPunch = null;

    if (latestPunchRow !== undefined) {
      latestPunch = buildPunchSummary(records, evidence, Number(latestPunchRow['id']), viewer, true, clock);
    } else if (olderOpenEntry !== undefined && olderOpenEntry['startPunchId'] !== null) {
      latestPunch = buildPunchSummary(records, evidence, olderOpenEntry['startPunchId'], viewer, true, clock);
    }

    const overtimeEligible: Lib_Today_GetTodayBoard_OvertimeEligible = Number(row['overtime_eligible']) === 1;
    let overtimeStatus: Lib_Today_GetTodayBoard_OvertimeStatus = 'normal';

    if (overtimeEligible === true) {
      if (workweekWorkedMinutes > activeRules['weekly_overtime_hours'] * 60) {
        overtimeStatus = 'in_overtime';
      } else if (workweekWorkedMinutes >= settings['near_overtime_hours'] * 60) {
        overtimeStatus = 'near_overtime';
      }
    }

    const role: Lib_Today_GetTodayBoard_Role = (row['role'] === 'admin' || row['role'] === 'manager') ? row['role'] : 'employee';
    const openEntry: Lib_Today_GetTodayBoard_OpenEntry = openTodayEntry ?? olderOpenEntry;
    const card: Lib_Today_GetTodayBoard_Card = {
      clockedInSince: (openTodayEntry === undefined) ? null : openTodayEntry['startAt'],
      clockedOutAt: (latestClosedToday === undefined) ? null : latestClosedToday['endAt'],
      displayName: String(row['display_name']),
      firstName: String(row['first_name']),
      lastName: String(row['last_name']),
      latestPunch,
      minutesToday,
      nonWorkedMinutesToday,
      openEntryId: (openEntry === undefined) ? null : openEntry['id'],
      openFlags: personFlags,
      overtimeEligible,
      overtimeStatus,
      payrollId: (typeof row['payroll_id'] === 'string') ? row['payroll_id'] : null,
      personId,
      role,
      status,
      usesTimeClock: true,
      workweekWorkedMinutes,
    };

    allCards.push(card);
  }

  const clockedInCount: Lib_Today_GetTodayBoard_ClockedInCount = allCards.filter((card) => card['status'] === 'clocked_in').length;
  const needsReviewCount: Lib_Today_GetTodayBoard_NeedsReviewCount = allCards.filter((card) => card['openFlags'].length > 0).length;
  const filter: Lib_Today_GetTodayBoard_Filter = input['filter'] ?? 'all';
  let filteredCards: Lib_Today_GetTodayBoard_FilteredCards = allCards;

  if (filter === 'clocked_in') {
    filteredCards = allCards.filter((card) => card['status'] === 'clocked_in');
  } else if (filter === 'needs_review') {
    filteredCards = allCards.filter((card) => card['openFlags'].length > 0);
  }

  return {
    cards: filteredCards,
    clockedInCount,
    needsReviewCount,
    openReviewCount,
    refusedTodayCount,
    todayDate,
    totalCount: allCards.length,
    workweekStartDate,
  };
}
