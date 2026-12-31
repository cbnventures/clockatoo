import { z } from 'zod';

import { queryHistory } from '../lib/history-query.js';
import { sendError } from '../lib/http.js';
import {
  buildRequestContext,
  formatZodIssues,
  parsePositiveIntegerId,
  parseSafeQuery,
  requireStaffRole,
} from '../lib/request-context.js';

import type {
  Routes_History_QuerySchema,
  Routes_History_RegisterHistoryRoutes_ActorId,
  Routes_History_RegisterHistoryRoutes_App,
  Routes_History_RegisterHistoryRoutes_Context,
  Routes_History_RegisterHistoryRoutes_Message,
  Routes_History_RegisterHistoryRoutes_Options,
  Routes_History_RegisterHistoryRoutes_Page,
  Routes_History_RegisterHistoryRoutes_PageSize,
  Routes_History_RegisterHistoryRoutes_Parsed,
  Routes_History_RegisterHistoryRoutes_PersonId,
  Routes_History_RegisterHistoryRoutes_Records,
  Routes_History_RegisterHistoryRoutes_Result,
  Routes_History_RegisterHistoryRoutes_Returns,
  Routes_History_RegisterHistoryRoutes_Staff,
} from '../types/routes/history.d.ts';

/**
 * Routes - History - Query Schema.
 *
 * Strict allowlist for read-only History filters accepting only opaque IDs,
 * action codes, YYYY-MM-DD dates, sort direction, and page settings.
 *
 * @since 1.0.0
 */
const querySchema: Routes_History_QuerySchema = z.object({
  action: z.string().trim().max(40).optional(),
  actorId: z.string().optional(),
  endDate: z.string().trim().max(10).optional(),
  page: z.string().optional(),
  pageSize: z.enum([
    '10',
    '25',
    '50',
    '100',
  ]).optional(),
  personId: z.string().optional(),
  sortDir: z.enum([
    'asc',
    'desc',
  ]).optional(),
  startDate: z.string().trim().max(10).optional(),
}).strict();

/**
 * Routes - History - Register History Routes.
 *
 * Mounts the read-only History query endpoint for Managers and Administrators
 * with strict non-personal URL parameter enforcement.
 *
 * @param {Routes_History_RegisterHistoryRoutes_App}     app     - App.
 * @param {Routes_History_RegisterHistoryRoutes_Options} options - Options.
 *
 * @returns {Routes_History_RegisterHistoryRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerHistoryRoutes(app: Routes_History_RegisterHistoryRoutes_App, options: Routes_History_RegisterHistoryRoutes_Options): Routes_History_RegisterHistoryRoutes_Returns {
  app.get('/api/v1/history', (request, response) => {
    const records: Routes_History_RegisterHistoryRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_History_RegisterHistoryRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_History_RegisterHistoryRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_History_RegisterHistoryRoutes_Parsed = parseSafeQuery(request.query, querySchema);

    if (parsed['success'] === false) {
      sendError(response, 400, 'invalid_query', 'Check the filter parameters and try again.', formatZodIssues(parsed['error']));

      return;
    }

    let personId: Routes_History_RegisterHistoryRoutes_PersonId = undefined;

    if (parsed['data']['personId'] !== undefined) {
      personId = parsePositiveIntegerId(parsed['data']['personId']);

      if (personId === undefined) {
        sendError(response, 400, 'invalid_query', 'Invalid person identifier.');

        return;
      }
    }

    let actorId: Routes_History_RegisterHistoryRoutes_ActorId = undefined;

    if (parsed['data']['actorId'] !== undefined) {
      actorId = parsePositiveIntegerId(parsed['data']['actorId']);

      if (actorId === undefined) {
        sendError(response, 400, 'invalid_query', 'Invalid actor identifier.');

        return;
      }
    }

    let page: Routes_History_RegisterHistoryRoutes_Page = undefined;

    if (parsed['data']['page'] !== undefined) {
      page = parsePositiveIntegerId(parsed['data']['page']);

      if (page === undefined) {
        sendError(response, 400, 'invalid_query', 'Invalid page number.');

        return;
      }
    }

    let pageSize: Routes_History_RegisterHistoryRoutes_PageSize = undefined;

    if (parsed['data']['pageSize'] === '10') {
      pageSize = 10;
    } else if (parsed['data']['pageSize'] === '25') {
      pageSize = 25;
    } else if (parsed['data']['pageSize'] === '50') {
      pageSize = 50;
    } else if (parsed['data']['pageSize'] === '100') {
      pageSize = 100;
    }

    try {
      const result: Routes_History_RegisterHistoryRoutes_Result = queryHistory(records, {
        action: parsed['data']['action'],
        actorId,
        endDate: parsed['data']['endDate'],
        page,
        pageSize,
        personId,
        sortDir: parsed['data']['sortDir'],
        startDate: parsed['data']['startDate'],
      });

      response.json(result);
    } catch (error) {
      const message: Routes_History_RegisterHistoryRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not load history.';

      sendError(response, 400, 'history_query_failed', message);
    }

    return;
  });

  return;
}
