import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AppSettings,
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_PersonRole,
  Shared_PunchSummary,
  Shared_ReviewItemRecords,
  Shared_RuleSnapshot,
  Shared_TimeEntryRecord,
  Shared_TodayPersonCard,
  Shared_TodayPersonCards,
} from '../shared.d.ts';

/**
 * Lib - Today - Filter Mode.
 *
 * @since 1.0.0
 */
export type Lib_Today_FilterMode = 'all' | 'clocked_in' | 'needs_review';

/**
 * Lib - Today - Get Today Board.
 *
 * @since 1.0.0
 */
export type Lib_Today_GetTodayBoard_Records = Database;

export type Lib_Today_GetTodayBoard_Evidence = Database | undefined;

export type Lib_Today_GetTodayBoard_Input_Filter = Lib_Today_FilterMode | undefined;

export type Lib_Today_GetTodayBoard_Input_ViewerId = number;

export type Lib_Today_GetTodayBoard_Input_ViewerRole = Shared_PersonRole;

export type Lib_Today_GetTodayBoard_Input = {
  filter?: Lib_Today_GetTodayBoard_Input_Filter;
  viewerId: Lib_Today_GetTodayBoard_Input_ViewerId;
  viewerRole: Lib_Today_GetTodayBoard_Input_ViewerRole;
};

export type Lib_Today_GetTodayBoard_Clock = Shared_Clock;

export type Lib_Today_GetTodayBoard_Returns_Cards = Shared_TodayPersonCards;

export type Lib_Today_GetTodayBoard_Returns_ClockedInCount = number;

export type Lib_Today_GetTodayBoard_Returns_NeedsReviewCount = number;

export type Lib_Today_GetTodayBoard_Returns_OpenReviewCount = number;

export type Lib_Today_GetTodayBoard_Returns_RefusedTodayCount = number;

export type Lib_Today_GetTodayBoard_Returns_TodayDate = string;

export type Lib_Today_GetTodayBoard_Returns_TotalCount = number;

export type Lib_Today_GetTodayBoard_Returns_WorkweekStartDate = string;

export type Lib_Today_GetTodayBoard_Returns = {
  cards: Lib_Today_GetTodayBoard_Returns_Cards;
  clockedInCount: Lib_Today_GetTodayBoard_Returns_ClockedInCount;
  needsReviewCount: Lib_Today_GetTodayBoard_Returns_NeedsReviewCount;
  openReviewCount: Lib_Today_GetTodayBoard_Returns_OpenReviewCount;
  refusedTodayCount: Lib_Today_GetTodayBoard_Returns_RefusedTodayCount;
  todayDate: Lib_Today_GetTodayBoard_Returns_TodayDate;
  totalCount: Lib_Today_GetTodayBoard_Returns_TotalCount;
  workweekStartDate: Lib_Today_GetTodayBoard_Returns_WorkweekStartDate;
};

export type Lib_Today_GetTodayBoard_Settings = Shared_AppSettings;

export type Lib_Today_GetTodayBoard_Now = Date;

export type Lib_Today_GetTodayBoard_TimeZone = string;

export type Lib_Today_GetTodayBoard_TodayDate = string;

export type Lib_Today_GetTodayBoard_Rules = Shared_RuleSnapshot;

export type Lib_Today_GetTodayBoard_WorkweekStartDate = string;

export type Lib_Today_GetTodayBoard_TodayBounds = {
  endUtcExclusiveIso: string;
  startUtcIso: string;
};

export type Lib_Today_GetTodayBoard_RefusedRow = Shared_DatabaseRow | undefined;

export type Lib_Today_GetTodayBoard_RefusedTodayCount = number;

export type Lib_Today_GetTodayBoard_PeopleRows = Shared_DatabaseRows;

export type Lib_Today_GetTodayBoard_EntryRows = Shared_DatabaseRows;

export type Lib_Today_GetTodayBoard_FlagRows = Shared_DatabaseRows;

export type Lib_Today_GetTodayBoard_OpenReviewCount = number;

export type Lib_Today_GetTodayBoard_FlagsByPerson = Map<number, Shared_ReviewItemRecords>;

export type Lib_Today_GetTodayBoard_PersonId = number;

export type Lib_Today_GetTodayBoard_FlagList = Shared_ReviewItemRecords;

export type Lib_Today_GetTodayBoard_EntriesByPerson = Map<number, Shared_TimeEntryRecord[]>;

export type Lib_Today_GetTodayBoard_Entry = Shared_TimeEntryRecord;

export type Lib_Today_GetTodayBoard_EntryList = Shared_TimeEntryRecord[];

export type Lib_Today_GetTodayBoard_AllCards = Shared_TodayPersonCards;

export type Lib_Today_GetTodayBoard_Viewer = {
  id: number;
  role: Shared_PersonRole;
};

export type Lib_Today_GetTodayBoard_PersonEntries = Shared_TimeEntryRecord[];

export type Lib_Today_GetTodayBoard_PersonFlags = Shared_ReviewItemRecords;

export type Lib_Today_GetTodayBoard_IsWorkedType = boolean;

export type Lib_Today_GetTodayBoard_MinutesToday = number;

export type Lib_Today_GetTodayBoard_NonWorkedMinutesToday = number;

export type Lib_Today_GetTodayBoard_WorkweekWorkedMinutes = number;

export type Lib_Today_GetTodayBoard_OpenEntry = Shared_TimeEntryRecord | undefined;

export type Lib_Today_GetTodayBoard_LatestClosedToday = Shared_TimeEntryRecord | undefined;

export type Lib_Today_GetTodayBoard_Status = 'clocked_in' | 'clocked_out' | 'not_in';

export type Lib_Today_GetTodayBoard_LatestPunchRow = Shared_DatabaseRow | undefined;

export type Lib_Today_GetTodayBoard_LatestPunch = Shared_PunchSummary | null;

export type Lib_Today_GetTodayBoard_OvertimeEligible = boolean;

export type Lib_Today_GetTodayBoard_OvertimeStatus = 'in_overtime' | 'near_overtime' | 'normal';

export type Lib_Today_GetTodayBoard_Role = Shared_PersonRole;

export type Lib_Today_GetTodayBoard_Card = Shared_TodayPersonCard;

export type Lib_Today_GetTodayBoard_Filter = Lib_Today_FilterMode;

export type Lib_Today_GetTodayBoard_FilteredCards = Shared_TodayPersonCards;

export type Lib_Today_GetTodayBoard_ClockedInCount = number;

export type Lib_Today_GetTodayBoard_NeedsReviewCount = number;
