import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AppSettings,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_HistoryRecords,
} from '../shared.d.ts';

/**
 * Lib - History Query - List Employee Edit Trail.
 *
 * @since 1.0.0
 */
export type Lib_HistoryQuery_ListEmployeeEditTrail_Records = Database;

export type Lib_HistoryQuery_ListEmployeeEditTrail_PersonId = number;

export type Lib_HistoryQuery_ListEmployeeEditTrail_PayPeriodId = number | undefined;

export type Lib_HistoryQuery_ListEmployeeEditTrail_Returns = Shared_HistoryRecords;

export type Lib_HistoryQuery_ListEmployeeEditTrail_EntryRows = Shared_DatabaseRows;

export type Lib_HistoryQuery_ListEmployeeEditTrail_EntryIds = Set<string>;

export type Lib_HistoryQuery_ListEmployeeEditTrail_ReviewRows = Shared_DatabaseRows;

export type Lib_HistoryQuery_ListEmployeeEditTrail_ReviewIds = Set<string>;

export type Lib_HistoryQuery_ListEmployeeEditTrail_HistoryRows = Shared_DatabaseRows;

export type Lib_HistoryQuery_ListEmployeeEditTrail_Results = Shared_HistoryRecords;

export type Lib_HistoryQuery_ListEmployeeEditTrail_EntityType = string;

export type Lib_HistoryQuery_ListEmployeeEditTrail_EntityId = string;

/**
 * Lib - History Query - Query History.
 *
 * @since 1.0.0
 */
export type Lib_HistoryQuery_QueryHistory_Records = Database;

export type Lib_HistoryQuery_QueryHistory_Filters_Action = string | undefined;

export type Lib_HistoryQuery_QueryHistory_Filters_ActorId = number | undefined;

export type Lib_HistoryQuery_QueryHistory_Filters_EndDate = string | undefined;

export type Lib_HistoryQuery_QueryHistory_Filters_Page = number | undefined;

export type Lib_HistoryQuery_QueryHistory_Filters_PageSize = 10 | 25 | 50 | 100 | undefined;

export type Lib_HistoryQuery_QueryHistory_Filters_PersonId = number | undefined;

export type Lib_HistoryQuery_QueryHistory_Filters_SortDir = 'asc' | 'desc' | undefined;

export type Lib_HistoryQuery_QueryHistory_Filters_StartDate = string | undefined;

export type Lib_HistoryQuery_QueryHistory_Filters = {
  action?: Lib_HistoryQuery_QueryHistory_Filters_Action;
  actorId?: Lib_HistoryQuery_QueryHistory_Filters_ActorId;
  endDate?: Lib_HistoryQuery_QueryHistory_Filters_EndDate;
  page?: Lib_HistoryQuery_QueryHistory_Filters_Page;
  pageSize?: Lib_HistoryQuery_QueryHistory_Filters_PageSize;
  personId?: Lib_HistoryQuery_QueryHistory_Filters_PersonId;
  sortDir?: Lib_HistoryQuery_QueryHistory_Filters_SortDir;
  startDate?: Lib_HistoryQuery_QueryHistory_Filters_StartDate;
};

export type Lib_HistoryQuery_QueryHistory_Returns_AvailableActions = string[];

export type Lib_HistoryQuery_QueryHistory_Returns_Entries = Shared_HistoryRecords;

export type Lib_HistoryQuery_QueryHistory_Returns_Page = number;

export type Lib_HistoryQuery_QueryHistory_Returns_PageSize = number;

export type Lib_HistoryQuery_QueryHistory_Returns_TotalCount = number;

export type Lib_HistoryQuery_QueryHistory_Returns_TotalPages = number;

export type Lib_HistoryQuery_QueryHistory_Returns = {
  availableActions: Lib_HistoryQuery_QueryHistory_Returns_AvailableActions;
  entries: Lib_HistoryQuery_QueryHistory_Returns_Entries;
  page: Lib_HistoryQuery_QueryHistory_Returns_Page;
  pageSize: Lib_HistoryQuery_QueryHistory_Returns_PageSize;
  totalCount: Lib_HistoryQuery_QueryHistory_Returns_TotalCount;
  totalPages: Lib_HistoryQuery_QueryHistory_Returns_TotalPages;
};

export type Lib_HistoryQuery_QueryHistory_Settings = Shared_AppSettings;

export type Lib_HistoryQuery_QueryHistory_TimeZone = string;

export type Lib_HistoryQuery_QueryHistory_PageSize = 10 | 25 | 50 | 100;

export type Lib_HistoryQuery_QueryHistory_Page = number;

export type Lib_HistoryQuery_QueryHistory_SortClause = string;

export type Lib_HistoryQuery_QueryHistory_Conditions = string[];

export type Lib_HistoryQuery_QueryHistory_Params = (number | string)[];

export type Lib_HistoryQuery_QueryHistory_WhereClause = string;

export type Lib_HistoryQuery_QueryHistory_CountRow = Shared_DatabaseRow | undefined;

export type Lib_HistoryQuery_QueryHistory_TotalCount = number;

export type Lib_HistoryQuery_QueryHistory_TotalPages = number;

export type Lib_HistoryQuery_QueryHistory_SafePage = number;

export type Lib_HistoryQuery_QueryHistory_Offset = number;

export type Lib_HistoryQuery_QueryHistory_Rows = Shared_DatabaseRows;

export type Lib_HistoryQuery_QueryHistory_ActionRows = Shared_DatabaseRows;
