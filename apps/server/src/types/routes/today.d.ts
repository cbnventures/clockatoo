import type { Express } from 'express';
import type { z } from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_RequestContext,
  Shared_ServerSettings,
  Shared_TodayPersonCards,
} from '../shared.d.ts';

/**
 * Routes - Today - Query Schema.
 *
 * @since 1.0.0
 */
export type Routes_Today_QuerySchema = z.ZodObject<{
  filter: z.ZodOptional<z.ZodEnum<{
    all: 'all';
    clocked_in: 'clocked_in';
    needs_review: 'needs_review';
  }>>;
}>;

/**
 * Routes - Today - Register Today Routes.
 *
 * @since 1.0.0
 */
export type Routes_Today_RegisterTodayRoutes_App = Express;

export type Routes_Today_RegisterTodayRoutes_Options_Clock = Shared_Clock;

export type Routes_Today_RegisterTodayRoutes_Options_Config = Shared_ServerSettings;

export type Routes_Today_RegisterTodayRoutes_Options_Evidence = Database | undefined;

export type Routes_Today_RegisterTodayRoutes_Options_Records = Database | undefined;

export type Routes_Today_RegisterTodayRoutes_Options = {
  clock: Routes_Today_RegisterTodayRoutes_Options_Clock;
  config: Routes_Today_RegisterTodayRoutes_Options_Config;
  evidence: Routes_Today_RegisterTodayRoutes_Options_Evidence;
  records: Routes_Today_RegisterTodayRoutes_Options_Records;
};

export type Routes_Today_RegisterTodayRoutes_Returns = void;

export type Routes_Today_RegisterTodayRoutes_Records = Database | undefined;

export type Routes_Today_RegisterTodayRoutes_Context = Shared_RequestContext;

export type Routes_Today_RegisterTodayRoutes_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_Today_RegisterTodayRoutes_ParsedQuery = z.ZodSafeParseResult<z.infer<Routes_Today_QuerySchema>>;

export type Routes_Today_RegisterTodayRoutes_Board = {
  cards: Shared_TodayPersonCards;
  clockedInCount: number;
  needsReviewCount: number;
  openReviewCount: number;
  refusedTodayCount: number;
  todayDate: string;
  totalCount: number;
  workweekStartDate: string;
};
