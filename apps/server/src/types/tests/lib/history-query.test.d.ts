import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_FakeClock,
  Shared_HistoryRecords,
  Shared_PersonSummary,
  Shared_TimeEntryRecord,
  Shared_UserSummary,
} from '../../shared.d.ts';

/**
 * Tests - Lib - History Query - History Query And Employee Trail.
 *
 * @since 1.0.0
 */
export type Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_Directory = string;

export type Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_Clock = Shared_FakeClock;

export type Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_Records = Database | undefined;

/**
 * Tests - Lib - History Query - History Query And Employee Trail - Filters Paginates Full History And Scopes Employee Edit Trail.
 *
 * @since 1.0.0
 */
export type Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_Admin = Shared_UserSummary;

export type Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_Jane = Shared_PersonSummary;

export type Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_Sam = Shared_PersonSummary;

export type Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_Entry = Shared_TimeEntryRecord;

export type Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_PageResult = {
  availableActions: string[];
  entries: Shared_HistoryRecords;
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export type Tests_Lib_HistoryQuery_HistoryQueryAndEmployeeTrail_FiltersPaginatesFullHistoryAndScopesEmployeeEditTrail_Trail = Shared_HistoryRecords;
