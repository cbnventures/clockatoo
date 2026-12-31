import { z } from 'zod';

import { sendError } from '../lib/http.js';
import {
  buildRequestContext,
  formatZodIssues,
  parseSafeQuery,
  requireStaffRole,
} from '../lib/request-context.js';
import { getTodayBoard } from '../lib/today.js';

import type {
  Routes_Today_QuerySchema,
  Routes_Today_RegisterTodayRoutes_App,
  Routes_Today_RegisterTodayRoutes_Board,
  Routes_Today_RegisterTodayRoutes_Context,
  Routes_Today_RegisterTodayRoutes_Options,
  Routes_Today_RegisterTodayRoutes_ParsedQuery,
  Routes_Today_RegisterTodayRoutes_Records,
  Routes_Today_RegisterTodayRoutes_Returns,
  Routes_Today_RegisterTodayRoutes_Staff,
} from '../types/routes/today.d.ts';

/**
 * Routes - Today - Query Schema.
 *
 * Strict allowlist for Today board query parameters accepting only the view
 * filter code so personal data can never appear in URLs.
 *
 * @since 1.0.0
 */
const querySchema: Routes_Today_QuerySchema = z.object({
  filter: z.enum([
    'all',
    'clocked_in',
    'needs_review',
  ]).optional(),
}).strict();

/**
 * Routes - Today - Register Today Routes.
 *
 * Mounts the Manager and Administrator Today board endpoint returning live
 * shift status, hours today and this week, evidence summaries, and flags.
 *
 * @param {Routes_Today_RegisterTodayRoutes_App}     app     - App.
 * @param {Routes_Today_RegisterTodayRoutes_Options} options - Options.
 *
 * @returns {Routes_Today_RegisterTodayRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerTodayRoutes(app: Routes_Today_RegisterTodayRoutes_App, options: Routes_Today_RegisterTodayRoutes_Options): Routes_Today_RegisterTodayRoutes_Returns {
  app.get('/api/v1/today', (request, response) => {
    const records: Routes_Today_RegisterTodayRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Today_RegisterTodayRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Today_RegisterTodayRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const parsedQuery: Routes_Today_RegisterTodayRoutes_ParsedQuery = parseSafeQuery(request.query, querySchema);

    if (parsedQuery['success'] === false) {
      sendError(response, 400, 'invalid_query', 'Check the filter parameters and try again.', formatZodIssues(parsedQuery['error']));

      return;
    }

    const board: Routes_Today_RegisterTodayRoutes_Board = getTodayBoard(records, options['evidence'], {
      filter: parsedQuery['data']['filter'],
      viewerId: staff['person']['id'],
      viewerRole: staff['person']['role'],
    }, options['clock']);

    response.json(board);

    return;
  });

  return;
}
