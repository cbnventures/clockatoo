import { getAllSettings } from './settings.js';
import { mapHistoryRow } from './time-entries.js';
import {
  isIsoDateString,
  localDayBoundsUtc,
} from './time-utils.js';

import type {
  Lib_HistoryQuery_ListEmployeeEditTrail_HistoryRows,
  Lib_HistoryQuery_ListEmployeeEditTrail_PayPeriodId,
  Lib_HistoryQuery_ListEmployeeEditTrail_PersonId,
  Lib_HistoryQuery_ListEmployeeEditTrail_Records,
  Lib_HistoryQuery_ListEmployeeEditTrail_Returns,
  Lib_HistoryQuery_QueryHistory_ActionRows,
  Lib_HistoryQuery_QueryHistory_Conditions,
  Lib_HistoryQuery_QueryHistory_CountRow,
  Lib_HistoryQuery_QueryHistory_Filters,
  Lib_HistoryQuery_QueryHistory_Offset,
  Lib_HistoryQuery_QueryHistory_Page,
  Lib_HistoryQuery_QueryHistory_PageSize,
  Lib_HistoryQuery_QueryHistory_Params,
  Lib_HistoryQuery_QueryHistory_Records,
  Lib_HistoryQuery_QueryHistory_Returns,
  Lib_HistoryQuery_QueryHistory_Rows,
  Lib_HistoryQuery_QueryHistory_SafePage,
  Lib_HistoryQuery_QueryHistory_Settings,
  Lib_HistoryQuery_QueryHistory_SortClause,
  Lib_HistoryQuery_QueryHistory_TimeZone,
  Lib_HistoryQuery_QueryHistory_TotalCount,
  Lib_HistoryQuery_QueryHistory_TotalPages,
  Lib_HistoryQuery_QueryHistory_WhereClause,
} from '../types/lib/history-query.d.ts';

/**
 * Lib - History Query - List Employee Edit Trail.
 *
 * Returns only History rows affecting the specified person's own time entries
 * and review items so employees see every manager edit without leaking others.
 *
 * @param {Lib_HistoryQuery_ListEmployeeEditTrail_Records}     records       - Records.
 * @param {Lib_HistoryQuery_ListEmployeeEditTrail_PersonId}    personId      - Person id.
 * @param {Lib_HistoryQuery_ListEmployeeEditTrail_PayPeriodId} [payPeriodId] - Pay period id.
 *
 * @returns {Lib_HistoryQuery_ListEmployeeEditTrail_Returns}
 *
 * @since 1.0.0
 */
export function listEmployeeEditTrail(records: Lib_HistoryQuery_ListEmployeeEditTrail_Records, personId: Lib_HistoryQuery_ListEmployeeEditTrail_PersonId, payPeriodId?: Lib_HistoryQuery_ListEmployeeEditTrail_PayPeriodId): Lib_HistoryQuery_ListEmployeeEditTrail_Returns {
  let historyRows: Lib_HistoryQuery_ListEmployeeEditTrail_HistoryRows = [];

  if (payPeriodId === undefined) {
    historyRows = records.all(
      [
        'SELECT id, occurred_at, entity_type, entity_id, action, field_name, old_value, new_value, actor_type, actor_id, actor_label, origin, reason_code, reason_note, correlation_id, summary',
        'FROM history',
        'WHERE (entity_type = \'time_entry\' AND CAST(entity_id AS INTEGER) IN (SELECT id FROM time_entries WHERE person_id = ?))',
        'OR (entity_type = \'review_item\' AND CAST(entity_id AS INTEGER) IN (SELECT id FROM review_items WHERE person_id = ?))',
        'ORDER BY occurred_at DESC, id DESC;',
      ].join(' '),
      [
        personId,
        personId,
      ],
    );
  } else {
    historyRows = records.all(
      [
        'SELECT id, occurred_at, entity_type, entity_id, action, field_name, old_value, new_value, actor_type, actor_id, actor_label, origin, reason_code, reason_note, correlation_id, summary',
        'FROM history',
        'WHERE (entity_type = \'time_entry\' AND CAST(entity_id AS INTEGER) IN (SELECT id FROM time_entries WHERE person_id = ? AND pay_period_id = ?))',
        'OR (entity_type = \'review_item\' AND CAST(entity_id AS INTEGER) IN (SELECT id FROM review_items WHERE person_id = ? AND (time_entry_id IS NULL OR time_entry_id IN (SELECT id FROM time_entries WHERE person_id = ? AND pay_period_id = ?))))',
        'ORDER BY occurred_at DESC, id DESC;',
      ].join(' '),
      [
        personId,
        payPeriodId,
        personId,
        personId,
        payPeriodId,
      ],
    );
  }

  return historyRows.map((row) => mapHistoryRow(row));
}

/**
 * Lib - History Query - Query History.
 *
 * Executes read-only filtered, sorted, and paginated queries over the full
 * append-only History table for Managers and Administrators.
 *
 * @param {Lib_HistoryQuery_QueryHistory_Records} records - Records.
 * @param {Lib_HistoryQuery_QueryHistory_Filters} filters - Filters.
 *
 * @returns {Lib_HistoryQuery_QueryHistory_Returns}
 *
 * @since 1.0.0
 */
export function queryHistory(records: Lib_HistoryQuery_QueryHistory_Records, filters: Lib_HistoryQuery_QueryHistory_Filters): Lib_HistoryQuery_QueryHistory_Returns {
  const settings: Lib_HistoryQuery_QueryHistory_Settings = getAllSettings(records);
  const timeZone: Lib_HistoryQuery_QueryHistory_TimeZone = settings['time_zone'] ?? 'UTC';
  const pageSize: Lib_HistoryQuery_QueryHistory_PageSize = filters['pageSize'] ?? 25;
  const page: Lib_HistoryQuery_QueryHistory_Page = Math.max(1, filters['page'] ?? 1);
  const sortClause: Lib_HistoryQuery_QueryHistory_SortClause = (filters['sortDir'] === 'asc') ? 'ORDER BY occurred_at ASC, id ASC' : 'ORDER BY occurred_at DESC, id DESC';
  const conditions: Lib_HistoryQuery_QueryHistory_Conditions = [];
  const params: Lib_HistoryQuery_QueryHistory_Params = [];

  if (filters['action'] !== undefined && filters['action'].trim() !== '') {
    conditions.push('action = ?');

    params.push(filters['action'].trim());
  }

  if (filters['actorId'] !== undefined) {
    conditions.push('actor_id = ?');

    params.push(filters['actorId']);
  }

  if (filters['personId'] !== undefined) {
    conditions.push([
      '(',
      '(entity_type = \'person\' AND entity_id = ?)',
      'OR (entity_type = \'time_entry\' AND CAST(entity_id AS INTEGER) IN (SELECT id FROM time_entries WHERE person_id = ?))',
      'OR (entity_type = \'review_item\' AND CAST(entity_id AS INTEGER) IN (SELECT id FROM review_items WHERE person_id = ?))',
      'OR (entity_type = \'device\' AND CAST(entity_id AS INTEGER) IN (SELECT id FROM devices WHERE person_id = ?))',
      'OR (entity_type = \'notice_acknowledgment\' AND actor_id = ?)',
      'OR (metadata_json IS NOT NULL AND json_extract(metadata_json, \'$.personId\') = ?)',
      ')',
    ].join(' '));

    params.push(
      String(filters['personId']),
      filters['personId'],
      filters['personId'],
      filters['personId'],
      filters['personId'],
      filters['personId'],
    );
  }

  if (filters['startDate'] !== undefined && isIsoDateString(filters['startDate']) === true) {
    conditions.push('occurred_at >= ?');

    params.push(localDayBoundsUtc(filters['startDate'], filters['startDate'], timeZone)['startUtcIso']);
  }

  if (filters['endDate'] !== undefined && isIsoDateString(filters['endDate']) === true) {
    conditions.push('occurred_at < ?');

    params.push(localDayBoundsUtc(filters['endDate'], filters['endDate'], timeZone)['endUtcExclusiveIso']);
  }

  const whereClause: Lib_HistoryQuery_QueryHistory_WhereClause = (conditions.length > 0) ? `WHERE ${conditions.join(' AND ')}` : '';
  const countRow: Lib_HistoryQuery_QueryHistory_CountRow = records.get(
    `SELECT COUNT(*) AS count FROM history ${whereClause};`,
    params,
  );
  const totalCount: Lib_HistoryQuery_QueryHistory_TotalCount = (countRow === undefined) ? 0 : Number(countRow['count']);
  const totalPages: Lib_HistoryQuery_QueryHistory_TotalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage: Lib_HistoryQuery_QueryHistory_SafePage = Math.min(page, totalPages);
  const offset: Lib_HistoryQuery_QueryHistory_Offset = (safePage - 1) * pageSize;
  const rows: Lib_HistoryQuery_QueryHistory_Rows = records.all(
    `SELECT id, occurred_at, entity_type, entity_id, action, field_name, old_value, new_value, actor_type, actor_id, actor_label, origin, reason_code, reason_note, correlation_id, summary FROM history ${whereClause} ${sortClause} LIMIT ? OFFSET ?;`,
    [
      ...params,
      pageSize,
      offset,
    ],
  );
  const actionRows: Lib_HistoryQuery_QueryHistory_ActionRows = records.all(
    'SELECT DISTINCT action FROM history ORDER BY action ASC;',
    [],
  );

  return {
    availableActions: actionRows.map((row) => String(row['action'])),
    entries: rows.map((row) => mapHistoryRow(row)),
    page: safePage,
    pageSize,
    totalCount,
    totalPages,
  };
}
