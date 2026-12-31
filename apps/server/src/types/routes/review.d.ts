import type { Express } from 'express';
import type { z } from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_RefusedPunchRecords,
  Shared_RequestContext,
  Shared_ReviewItemRecord,
  Shared_ReviewItemRecords,
  Shared_ServerSettings,
  Shared_TimeEntryRecord,
} from '../shared.d.ts';

/**
 * Routes - Review - Queue Query Schema.
 *
 * @since 1.0.0
 */
export type Routes_Review_QueueQuerySchema = z.ZodType<{
  endDate?: string | undefined;
  kind?: 'all' | 'flags' | 'refused' | 'requests' | undefined;
  personId?: string | undefined;
  startDate?: string | undefined;
  state?: 'all' | 'open' | undefined;
}>;

/**
 * Routes - Review - Accept Schema.
 *
 * @since 1.0.0
 */
export type Routes_Review_AcceptSchema = z.ZodType<{
  breakDecision?: 'keep_unpaid' | 'pay' | undefined;
  decisionNote?: string | null | undefined;
}>;

/**
 * Routes - Review - Bulk Accept Schema.
 *
 * @since 1.0.0
 */
export type Routes_Review_BulkAcceptSchema = z.ZodType<{
  decisionNote?: string | null | undefined;
  itemIds: number[];
}>;

/**
 * Routes - Review - Decline Schema.
 *
 * @since 1.0.0
 */
export type Routes_Review_DeclineSchema = z.ZodType<{
  decisionNote: string;
}>;

/**
 * Routes - Review - Map Error Status.
 *
 * @since 1.0.0
 */
export type Routes_Review_MapErrorStatus_Message = string;

export type Routes_Review_MapErrorStatus_Returns = number;

/**
 * Routes - Review - Register Review Routes.
 *
 * @since 1.0.0
 */
export type Routes_Review_RegisterReviewRoutes_App = Express;

export type Routes_Review_RegisterReviewRoutes_Options_Clock = Shared_Clock;

export type Routes_Review_RegisterReviewRoutes_Options_Config = Shared_ServerSettings;

export type Routes_Review_RegisterReviewRoutes_Options_Evidence = Database | undefined;

export type Routes_Review_RegisterReviewRoutes_Options_Records = Database | undefined;

export type Routes_Review_RegisterReviewRoutes_Options = {
  clock: Routes_Review_RegisterReviewRoutes_Options_Clock;
  config: Routes_Review_RegisterReviewRoutes_Options_Config;
  evidence: Routes_Review_RegisterReviewRoutes_Options_Evidence;
  records: Routes_Review_RegisterReviewRoutes_Options_Records;
};

export type Routes_Review_RegisterReviewRoutes_Returns = void;

export type Routes_Review_RegisterReviewRoutes_Records = Database | undefined;

export type Routes_Review_RegisterReviewRoutes_Context = Shared_RequestContext;

export type Routes_Review_RegisterReviewRoutes_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_Review_RegisterReviewRoutes_QueryParsed = z.ZodSafeParseResult<z.infer<Routes_Review_QueueQuerySchema>>;

export type Routes_Review_RegisterReviewRoutes_PersonId = number | undefined;

export type Routes_Review_RegisterReviewRoutes_ItemId = number | undefined;

export type Routes_Review_RegisterReviewRoutes_Queue = {
  items: Shared_ReviewItemRecords;
  openCounts: {
    flags: number;
    refusedToday: number;
    requests: number;
    total: number;
  };
  refusedPunches: Shared_RefusedPunchRecords;
};

export type Routes_Review_RegisterReviewRoutes_AcceptParsed = z.ZodSafeParseResult<z.infer<Routes_Review_AcceptSchema>>;

export type Routes_Review_RegisterReviewRoutes_BulkParsed = z.ZodSafeParseResult<z.infer<Routes_Review_BulkAcceptSchema>>;

export type Routes_Review_RegisterReviewRoutes_DeclineParsed = z.ZodSafeParseResult<z.infer<Routes_Review_DeclineSchema>>;

export type Routes_Review_RegisterReviewRoutes_ActorLabel = string;

export type Routes_Review_RegisterReviewRoutes_Item = Shared_ReviewItemRecord;

export type Routes_Review_RegisterReviewRoutes_BulkResult = {
  acceptedIds: number[];
  count: number;
};

export type Routes_Review_RegisterReviewRoutes_Approved = {
  entry: Shared_TimeEntryRecord;
  item: Shared_ReviewItemRecord;
};

export type Routes_Review_RegisterReviewRoutes_Message = string;

export type Routes_Review_RegisterReviewRoutes_Status = number;
