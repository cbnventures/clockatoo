import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_ActorContext,
  Shared_AppSettings,
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_PersonRole,
  Shared_PersonSummary,
  Shared_PunchSummary,
  Shared_RefusedPunchRecords,
  Shared_ReviewItemRecord,
  Shared_ReviewItemRecords,
  Shared_TimeEntryRecord,
} from '../shared.d.ts';

/**
 * Lib - Review - Manager Context.
 *
 * @since 1.0.0
 */
export type Lib_Review_ManagerContext = Shared_ActorContext & {
  actorRole: Shared_PersonRole;
};

/**
 * Lib - Review - Accept Review Flag.
 *
 * @since 1.0.0
 */
export type Lib_Review_AcceptReviewFlag_Records = Database;

export type Lib_Review_AcceptReviewFlag_ItemId = number;

export type Lib_Review_AcceptReviewFlag_Input_BreakDecision = 'keep_unpaid' | 'pay' | undefined;

export type Lib_Review_AcceptReviewFlag_Input_DecisionNote = string | null | undefined;

export type Lib_Review_AcceptReviewFlag_Input = {
  breakDecision?: Lib_Review_AcceptReviewFlag_Input_BreakDecision;
  decisionNote?: Lib_Review_AcceptReviewFlag_Input_DecisionNote;
};

export type Lib_Review_AcceptReviewFlag_Context = Lib_Review_ManagerContext;

export type Lib_Review_AcceptReviewFlag_Returns = Shared_ReviewItemRecord;

export type Lib_Review_AcceptReviewFlag_Clock = Shared_Clock;

export type Lib_Review_AcceptReviewFlag_Row = Shared_DatabaseRow | undefined;

export type Lib_Review_AcceptReviewFlag_PersonId = number;

export type Lib_Review_AcceptReviewFlag_Kind = string;

export type Lib_Review_AcceptReviewFlag_State = string;

export type Lib_Review_AcceptReviewFlag_Note = string | null;

export type Lib_Review_AcceptReviewFlag_OccurredAt = string;

export type Lib_Review_AcceptReviewFlag_CorrelationId = string;

export type Lib_Review_AcceptReviewFlag_UpdatedRow = Shared_DatabaseRow | undefined;

export type Lib_Review_AcceptReviewFlag_BreakDecision = 'keep_unpaid' | 'pay' | null;

export type Lib_Review_AcceptReviewFlag_PeriodRow = Shared_DatabaseRow | undefined;

export type Lib_Review_AcceptReviewFlag_Summary = string;

export type Lib_Review_AcceptReviewFlag_EffectiveNote = string | null;

export type Lib_Review_AcceptReviewFlag_GapEntry = Shared_TimeEntryRecord | undefined;

/**
 * Lib - Review - Approve Fix Request.
 *
 * @since 1.0.0
 */
export type Lib_Review_ApproveFixRequest_Records = Database;

export type Lib_Review_ApproveFixRequest_ItemId = number;

export type Lib_Review_ApproveFixRequest_Input_DecisionNote = string | null | undefined;

export type Lib_Review_ApproveFixRequest_Input = {
  decisionNote?: Lib_Review_ApproveFixRequest_Input_DecisionNote;
};

export type Lib_Review_ApproveFixRequest_Context = Lib_Review_ManagerContext;

export type Lib_Review_ApproveFixRequest_Returns_Entry = Shared_TimeEntryRecord;

export type Lib_Review_ApproveFixRequest_Returns_Item = Shared_ReviewItemRecord;

export type Lib_Review_ApproveFixRequest_Returns = {
  entry: Lib_Review_ApproveFixRequest_Returns_Entry;
  item: Lib_Review_ApproveFixRequest_Returns_Item;
};

export type Lib_Review_ApproveFixRequest_Clock = Shared_Clock;

export type Lib_Review_ApproveFixRequest_Row = Shared_DatabaseRow | undefined;

export type Lib_Review_ApproveFixRequest_PersonId = number;

export type Lib_Review_ApproveFixRequest_RequestType = 'client_site' | 'remote' | 'worked';

export type Lib_Review_ApproveFixRequest_RequestDate = string;

export type Lib_Review_ApproveFixRequest_RequestStartAt = string;

export type Lib_Review_ApproveFixRequest_RequestEndAt = string;

export type Lib_Review_ApproveFixRequest_RequestSiteName = string | null;

export type Lib_Review_ApproveFixRequest_RequestNote = string | null;

export type Lib_Review_ApproveFixRequest_RequestMissedMealBreak = boolean;

export type Lib_Review_ApproveFixRequest_DecisionNote = string | null;

export type Lib_Review_ApproveFixRequest_Settings = Shared_AppSettings;

export type Lib_Review_ApproveFixRequest_PayPeriodId = number;

export type Lib_Review_ApproveFixRequest_PeriodRow = Shared_DatabaseRow | undefined;

export type Lib_Review_ApproveFixRequest_OccurredAt = string;

export type Lib_Review_ApproveFixRequest_CorrelationId = string;

export type Lib_Review_ApproveFixRequest_ExistingEntryId = number | null;

export type Lib_Review_ApproveFixRequest_ExistingEntry = Shared_TimeEntryRecord | undefined;

export type Lib_Review_ApproveFixRequest_TargetEntryId = number;

export type Lib_Review_ApproveFixRequest_NextSiteName = string | null;

export type Lib_Review_ApproveFixRequest_NextNote = string | null;

export type Lib_Review_ApproveFixRequest_DurationMinutes = number;

export type Lib_Review_ApproveFixRequest_ShortLimit = number;

export type Lib_Review_ApproveFixRequest_LongLimit = number;

export type Lib_Review_ApproveFixRequest_Inserted = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

export type Lib_Review_ApproveFixRequest_Entry = Shared_TimeEntryRecord | undefined;

export type Lib_Review_ApproveFixRequest_UpdatedRow = Shared_DatabaseRow | undefined;

export type Lib_Review_ApproveFixRequest_Change_Field = string;

export type Lib_Review_ApproveFixRequest_Change_NewValue = string;

export type Lib_Review_ApproveFixRequest_Change_OldValue = string;

export type Lib_Review_ApproveFixRequest_Change = {
  field: Lib_Review_ApproveFixRequest_Change_Field;
  newValue: Lib_Review_ApproveFixRequest_Change_NewValue;
  oldValue: Lib_Review_ApproveFixRequest_Change_OldValue;
};

export type Lib_Review_ApproveFixRequest_Changes = Lib_Review_ApproveFixRequest_Change[];

/**
 * Lib - Review - Bulk Accept Review Flags.
 *
 * @since 1.0.0
 */
export type Lib_Review_BulkAcceptReviewFlags_Records = Database;

export type Lib_Review_BulkAcceptReviewFlags_ItemIds = number[];

export type Lib_Review_BulkAcceptReviewFlags_Input_DecisionNote = string | null | undefined;

export type Lib_Review_BulkAcceptReviewFlags_Input = {
  decisionNote?: Lib_Review_BulkAcceptReviewFlags_Input_DecisionNote;
};

export type Lib_Review_BulkAcceptReviewFlags_Context = Lib_Review_ManagerContext;

export type Lib_Review_BulkAcceptReviewFlags_Returns_AcceptedIds = number[];

export type Lib_Review_BulkAcceptReviewFlags_Returns_Count = number;

export type Lib_Review_BulkAcceptReviewFlags_Returns = {
  acceptedIds: Lib_Review_BulkAcceptReviewFlags_Returns_AcceptedIds;
  count: Lib_Review_BulkAcceptReviewFlags_Returns_Count;
};

export type Lib_Review_BulkAcceptReviewFlags_Clock = Shared_Clock;

export type Lib_Review_BulkAcceptReviewFlags_UniqueIds = number[];

export type Lib_Review_BulkAcceptReviewFlags_Note = string | null;

export type Lib_Review_BulkAcceptReviewFlags_OccurredAt = string;

export type Lib_Review_BulkAcceptReviewFlags_CorrelationId = string;

export type Lib_Review_BulkAcceptReviewFlags_Row = Shared_DatabaseRow | undefined;

export type Lib_Review_BulkAcceptReviewFlags_PersonId = number;

export type Lib_Review_BulkAcceptReviewFlags_Kind = string;

export type Lib_Review_BulkAcceptReviewFlags_AcceptedIds = number[];

export type Lib_Review_BulkAcceptReviewFlags_PeriodRow = Shared_DatabaseRow | undefined;

export type Lib_Review_BulkAcceptReviewFlags_BreakDecision = 'pay' | null;

export type Lib_Review_BulkAcceptReviewFlags_Summary = string;

/**
 * Lib - Review - Decline Fix Request.
 *
 * @since 1.0.0
 */
export type Lib_Review_DeclineFixRequest_Records = Database;

export type Lib_Review_DeclineFixRequest_ItemId = number;

export type Lib_Review_DeclineFixRequest_Input_DecisionNote = string;

export type Lib_Review_DeclineFixRequest_Input = {
  decisionNote: Lib_Review_DeclineFixRequest_Input_DecisionNote;
};

export type Lib_Review_DeclineFixRequest_Context = Lib_Review_ManagerContext;

export type Lib_Review_DeclineFixRequest_Returns = Shared_ReviewItemRecord;

export type Lib_Review_DeclineFixRequest_Clock = Shared_Clock;

export type Lib_Review_DeclineFixRequest_Note = string;

export type Lib_Review_DeclineFixRequest_Row = Shared_DatabaseRow | undefined;

export type Lib_Review_DeclineFixRequest_PersonId = number;

export type Lib_Review_DeclineFixRequest_OccurredAt = string;

export type Lib_Review_DeclineFixRequest_CorrelationId = string;

export type Lib_Review_DeclineFixRequest_UpdatedRow = Shared_DatabaseRow | undefined;

/**
 * Lib - Review - Get Open Review Count.
 *
 * @since 1.0.0
 */
export type Lib_Review_GetOpenReviewCount_Records = Database;

export type Lib_Review_GetOpenReviewCount_Clock = Shared_Clock;

export type Lib_Review_GetOpenReviewCount_Returns = number;

export type Lib_Review_GetOpenReviewCount_Row = Shared_DatabaseRow | undefined;

/**
 * Lib - Review - List Review Queue.
 *
 * @since 1.0.0
 */
export type Lib_Review_ListReviewQueue_Records = Database;

export type Lib_Review_ListReviewQueue_Evidence = Database | undefined;

export type Lib_Review_ListReviewQueue_Input_EndDate = string | undefined;

export type Lib_Review_ListReviewQueue_Input_Kind = 'all' | 'flags' | 'refused' | 'requests' | undefined;

export type Lib_Review_ListReviewQueue_Input_PersonId = number | undefined;

export type Lib_Review_ListReviewQueue_Input_StartDate = string | undefined;

export type Lib_Review_ListReviewQueue_Input_State = 'all' | 'open' | undefined;

export type Lib_Review_ListReviewQueue_Input_ViewerId = number;

export type Lib_Review_ListReviewQueue_Input_ViewerRole = Shared_PersonRole;

export type Lib_Review_ListReviewQueue_Input = {
  endDate?: Lib_Review_ListReviewQueue_Input_EndDate;
  kind?: Lib_Review_ListReviewQueue_Input_Kind;
  personId?: Lib_Review_ListReviewQueue_Input_PersonId;
  startDate?: Lib_Review_ListReviewQueue_Input_StartDate;
  state?: Lib_Review_ListReviewQueue_Input_State;
  viewerId: Lib_Review_ListReviewQueue_Input_ViewerId;
  viewerRole: Lib_Review_ListReviewQueue_Input_ViewerRole;
};

export type Lib_Review_ListReviewQueue_Clock = Shared_Clock;

export type Lib_Review_ListReviewQueue_Returns_Items = Shared_ReviewItemRecords;

export type Lib_Review_ListReviewQueue_Returns_OpenCounts_Flags = number;

export type Lib_Review_ListReviewQueue_Returns_OpenCounts_RefusedToday = number;

export type Lib_Review_ListReviewQueue_Returns_OpenCounts_Requests = number;

export type Lib_Review_ListReviewQueue_Returns_OpenCounts_Total = number;

export type Lib_Review_ListReviewQueue_Returns_OpenCounts = {
  flags: Lib_Review_ListReviewQueue_Returns_OpenCounts_Flags;
  refusedToday: Lib_Review_ListReviewQueue_Returns_OpenCounts_RefusedToday;
  requests: Lib_Review_ListReviewQueue_Returns_OpenCounts_Requests;
  total: Lib_Review_ListReviewQueue_Returns_OpenCounts_Total;
};

export type Lib_Review_ListReviewQueue_Returns_RefusedPunches = Shared_RefusedPunchRecords;

export type Lib_Review_ListReviewQueue_Returns = {
  items: Lib_Review_ListReviewQueue_Returns_Items;
  openCounts: Lib_Review_ListReviewQueue_Returns_OpenCounts;
  refusedPunches: Lib_Review_ListReviewQueue_Returns_RefusedPunches;
};

export type Lib_Review_ListReviewQueue_Settings = Shared_AppSettings;

export type Lib_Review_ListReviewQueue_TimeZone = string;

export type Lib_Review_ListReviewQueue_Now = Date;

export type Lib_Review_ListReviewQueue_TodayDate = string;

export type Lib_Review_ListReviewQueue_TodayBounds = {
  endUtcExclusiveIso: string;
  startUtcIso: string;
};

export type Lib_Review_ListReviewQueue_Kind = 'all' | 'flags' | 'refused' | 'requests';

export type Lib_Review_ListReviewQueue_StateFilter = 'all' | 'open';

export type Lib_Review_ListReviewQueue_DateBounds = {
  endUtcExclusiveIso: string | undefined;
  startUtcIso: string | undefined;
};

export type Lib_Review_ListReviewQueue_Viewer = {
  id: number;
  role: Shared_PersonRole;
};

export type Lib_Review_ListReviewQueue_Items = Shared_ReviewItemRecords;

export type Lib_Review_ListReviewQueue_Conditions = string[];

export type Lib_Review_ListReviewQueue_Params = (number | string)[];

export type Lib_Review_ListReviewQueue_WhereClause = string;

export type Lib_Review_ListReviewQueue_Rows = Shared_DatabaseRows;

export type Lib_Review_ListReviewQueue_Punch = Shared_PunchSummary | null;

export type Lib_Review_ListReviewQueue_TimeEntry = Shared_TimeEntryRecord | null;

export type Lib_Review_ListReviewQueue_GapStartEntry = Shared_TimeEntryRecord | null;

export type Lib_Review_ListReviewQueue_RefusedPunches = Shared_RefusedPunchRecords;

export type Lib_Review_ListReviewQueue_RefusedRows = Shared_DatabaseRows;

export type Lib_Review_ListReviewQueue_EvidenceRow = Shared_DatabaseRow | undefined;

export type Lib_Review_ListReviewQueue_CountRows = Shared_DatabaseRows;

export type Lib_Review_ListReviewQueue_FlagsCount = number;

export type Lib_Review_ListReviewQueue_RequestsCount = number;

export type Lib_Review_ListReviewQueue_RefusedTodayRow = Shared_DatabaseRow | undefined;

export type Lib_Review_ListReviewQueue_RefusedTodayCount = number;

/**
 * Lib - Review - Submit Fix Request.
 *
 * @since 1.0.0
 */
export type Lib_Review_SubmitFixRequest_Records = Database;

export type Lib_Review_SubmitFixRequest_Person = Shared_PersonSummary;

export type Lib_Review_SubmitFixRequest_Input_EndDate = string | undefined;

export type Lib_Review_SubmitFixRequest_Input_EndTime = string;

export type Lib_Review_SubmitFixRequest_Input_MissedMealBreak = boolean | undefined;

export type Lib_Review_SubmitFixRequest_Input_Note = string;

export type Lib_Review_SubmitFixRequest_Input_SiteName = string | null | undefined;

export type Lib_Review_SubmitFixRequest_Input_StartTime = string;

export type Lib_Review_SubmitFixRequest_Input_TimeEntryId = number | undefined;

export type Lib_Review_SubmitFixRequest_Input_Type = 'client_site' | 'remote' | 'worked';

export type Lib_Review_SubmitFixRequest_Input_WorkDate = string;

export type Lib_Review_SubmitFixRequest_Input = {
  endDate?: Lib_Review_SubmitFixRequest_Input_EndDate;
  endTime: Lib_Review_SubmitFixRequest_Input_EndTime;
  missedMealBreak?: Lib_Review_SubmitFixRequest_Input_MissedMealBreak;
  note: Lib_Review_SubmitFixRequest_Input_Note;
  siteName?: Lib_Review_SubmitFixRequest_Input_SiteName;
  startTime: Lib_Review_SubmitFixRequest_Input_StartTime;
  timeEntryId?: Lib_Review_SubmitFixRequest_Input_TimeEntryId;
  type: Lib_Review_SubmitFixRequest_Input_Type;
  workDate: Lib_Review_SubmitFixRequest_Input_WorkDate;
};

export type Lib_Review_SubmitFixRequest_Clock = Shared_Clock;

export type Lib_Review_SubmitFixRequest_Returns = Shared_ReviewItemRecord;

export type Lib_Review_SubmitFixRequest_Settings = Shared_AppSettings;

export type Lib_Review_SubmitFixRequest_Rules = {
  meal_deduction_enabled: boolean;
};

export type Lib_Review_SubmitFixRequest_TimeZone = string;

export type Lib_Review_SubmitFixRequest_TrimmedNote = string;

export type Lib_Review_SubmitFixRequest_SiteName = string | null;

export type Lib_Review_SubmitFixRequest_StartAt = string;

export type Lib_Review_SubmitFixRequest_EndAt = string;

export type Lib_Review_SubmitFixRequest_PayPeriodId = number;

export type Lib_Review_SubmitFixRequest_PeriodRow = Shared_DatabaseRow | undefined;

export type Lib_Review_SubmitFixRequest_LinkedEntry = Shared_TimeEntryRecord | undefined;

export type Lib_Review_SubmitFixRequest_MissedBreak = boolean;

export type Lib_Review_SubmitFixRequest_NowIso = string;

export type Lib_Review_SubmitFixRequest_Inserted = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

export type Lib_Review_SubmitFixRequest_ItemId = number;

export type Lib_Review_SubmitFixRequest_Row = Shared_DatabaseRow | undefined;
