import type { Express } from 'express';
import type { z } from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_HistoryRecords,
  Shared_RequestContext,
  Shared_ServerSettings,
} from '../shared.d.ts';

/**
 * Routes - History - Query Schema.
 *
 * @since 1.0.0
 */
export type Routes_History_QuerySchema = z.ZodType<{
  action?: string | undefined;
  actorId?: string | undefined;
  endDate?: string | undefined;
  page?: string | undefined;
  pageSize?: '10' | '25' | '50' | '100' | undefined;
  personId?: string | undefined;
  sortDir?: 'asc' | 'desc' | undefined;
  startDate?: string | undefined;
}>;

/**
 * Routes - History - Register History Routes.
 *
 * @since 1.0.0
 */
export type Routes_History_RegisterHistoryRoutes_App = Express;

export type Routes_History_RegisterHistoryRoutes_Options_Clock = Shared_Clock;

export type Routes_History_RegisterHistoryRoutes_Options_Config = Shared_ServerSettings;

export type Routes_History_RegisterHistoryRoutes_Options_Records = Database | undefined;

export type Routes_History_RegisterHistoryRoutes_Options = {
  clock: Routes_History_RegisterHistoryRoutes_Options_Clock;
  config: Routes_History_RegisterHistoryRoutes_Options_Config;
  records: Routes_History_RegisterHistoryRoutes_Options_Records;
};

export type Routes_History_RegisterHistoryRoutes_Returns = void;

export type Routes_History_RegisterHistoryRoutes_Records = Database | undefined;

export type Routes_History_RegisterHistoryRoutes_Context = Shared_RequestContext;

export type Routes_History_RegisterHistoryRoutes_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_History_RegisterHistoryRoutes_Parsed = z.ZodSafeParseResult<z.infer<Routes_History_QuerySchema>>;

export type Routes_History_RegisterHistoryRoutes_PersonId = number | undefined;

export type Routes_History_RegisterHistoryRoutes_ActorId = number | undefined;

export type Routes_History_RegisterHistoryRoutes_Page = number | undefined;

export type Routes_History_RegisterHistoryRoutes_PageSize = 10 | 25 | 50 | 100 | undefined;

export type Routes_History_RegisterHistoryRoutes_Result = {
  availableActions: string[];
  entries: Shared_HistoryRecords;
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export type Routes_History_RegisterHistoryRoutes_Message = string;
