import { z } from 'zod';

import { sendError } from '../lib/http.js';
import {
  approveAllReadyInPeriod,
  approvePersonPeriod,
  getPeriodTimesheets,
  listPayPeriods,
  lockPayPeriod,
  reopenPayPeriod,
} from '../lib/periods.js';
import {
  buildRequestContext,
  formatZodIssues,
  mapDomainErrorStatus,
  parsePositiveIntegerId,
  parseSafeQuery,
  requireStaffRole,
} from '../lib/request-context.js';

import type {
  Routes_Periods_RegisterPeriodRoutes_ActorLabel,
  Routes_Periods_RegisterPeriodRoutes_App,
  Routes_Periods_RegisterPeriodRoutes_Board,
  Routes_Periods_RegisterPeriodRoutes_BulkResult,
  Routes_Periods_RegisterPeriodRoutes_Context,
  Routes_Periods_RegisterPeriodRoutes_Id,
  Routes_Periods_RegisterPeriodRoutes_LockResult,
  Routes_Periods_RegisterPeriodRoutes_Message,
  Routes_Periods_RegisterPeriodRoutes_Options,
  Routes_Periods_RegisterPeriodRoutes_Period,
  Routes_Periods_RegisterPeriodRoutes_Periods,
  Routes_Periods_RegisterPeriodRoutes_QueryParsed,
  Routes_Periods_RegisterPeriodRoutes_Records,
  Routes_Periods_RegisterPeriodRoutes_ReopenParsed,
  Routes_Periods_RegisterPeriodRoutes_Returns,
  Routes_Periods_RegisterPeriodRoutes_Signoff,
  Routes_Periods_RegisterPeriodRoutes_Staff,
  Routes_Periods_RegisterPeriodRoutes_Status,
  Routes_Periods_ReopenSchema,
  Routes_Periods_TimesheetsQuerySchema,
} from '../types/routes/periods.d.ts';

/**
 * Routes - Periods - Timesheets Query Schema.
 *
 * Strict allowlist for Timesheets query parameters accepting only the boolean
 * needsApproval filter string.
 *
 * @since 1.0.0
 */
const timesheetsQuerySchema: Routes_Periods_TimesheetsQuerySchema = z.object({
  needsApproval: z.enum([
    'true',
    'false',
  ]).optional(),
}).strict();

/**
 * Routes - Periods - Reopen Schema.
 *
 * Validates the mandatory plain-language written reason required whenever an
 * Administrator reopens a locked pay period.
 *
 * @since 1.0.0
 */
const reopenSchema: Routes_Periods_ReopenSchema = z.object({
  reason: z.string().trim().min(1, 'Fill in this field.').max(500),
}).strict();

/**
 * Routes - Periods - Register Period Routes.
 *
 * Mounts Manager and Administrator pay-period listing, Timesheets summary,
 * per-person approval, Approve all ready, Lock period, and Admin-only Reopen.
 *
 * @param {Routes_Periods_RegisterPeriodRoutes_App}     app     - App.
 * @param {Routes_Periods_RegisterPeriodRoutes_Options} options - Options.
 *
 * @returns {Routes_Periods_RegisterPeriodRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerPeriodRoutes(app: Routes_Periods_RegisterPeriodRoutes_App, options: Routes_Periods_RegisterPeriodRoutes_Options): Routes_Periods_RegisterPeriodRoutes_Returns {
  app.get('/api/v1/periods', (request, response) => {
    const records: Routes_Periods_RegisterPeriodRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Periods_RegisterPeriodRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Periods_RegisterPeriodRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const periods: Routes_Periods_RegisterPeriodRoutes_Periods = listPayPeriods(records, options['clock']);

    response.json({ periods });

    return;
  });

  app.get('/api/v1/periods/:id/timesheets', (request, response) => {
    const records: Routes_Periods_RegisterPeriodRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Periods_RegisterPeriodRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Periods_RegisterPeriodRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const payPeriodId: Routes_Periods_RegisterPeriodRoutes_Id = parsePositiveIntegerId(request.params['id']);

    if (payPeriodId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid pay period identifier.');

      return;
    }

    const queryParsed: Routes_Periods_RegisterPeriodRoutes_QueryParsed = parseSafeQuery(request.query, timesheetsQuerySchema);

    if (queryParsed['success'] === false) {
      sendError(response, 400, 'invalid_query', 'Check the filter parameters and try again.', formatZodIssues(queryParsed['error']));

      return;
    }

    try {
      const board: Routes_Periods_RegisterPeriodRoutes_Board = getPeriodTimesheets(records, {
        needsApproval: queryParsed['data']['needsApproval'] === 'true',
        payPeriodId,
        viewerId: staff['person']['id'],
        viewerRole: staff['person']['role'],
      }, options['clock']);

      response.json(board);
    } catch (error) {
      const message: Routes_Periods_RegisterPeriodRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not load timesheets.';
      const status: Routes_Periods_RegisterPeriodRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'timesheets_load_failed', message);
    }

    return;
  });

  app.post('/api/v1/periods/:id/people/:personId/approve', (request, response) => {
    const records: Routes_Periods_RegisterPeriodRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Periods_RegisterPeriodRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Periods_RegisterPeriodRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const payPeriodId: Routes_Periods_RegisterPeriodRoutes_Id = parsePositiveIntegerId(request.params['id']);
    const personId: Routes_Periods_RegisterPeriodRoutes_Id = parsePositiveIntegerId(request.params['personId']);

    if (payPeriodId === undefined || personId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid pay period or person identifier.');

      return;
    }

    try {
      const actorLabel: Routes_Periods_RegisterPeriodRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const signoff: Routes_Periods_RegisterPeriodRoutes_Signoff = approvePersonPeriod(records, payPeriodId, personId, {
        actorId: staff['person']['id'],
        actorLabel,
        actorRole: staff['person']['role'],
        clock: options['clock'],
      });

      response.json({ signoff });
    } catch (error) {
      const message: Routes_Periods_RegisterPeriodRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not approve this timesheet.';
      const status: Routes_Periods_RegisterPeriodRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'approve_failed', message);
    }

    return;
  });

  app.post('/api/v1/periods/:id/approve-ready', (request, response) => {
    const records: Routes_Periods_RegisterPeriodRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Periods_RegisterPeriodRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Periods_RegisterPeriodRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const payPeriodId: Routes_Periods_RegisterPeriodRoutes_Id = parsePositiveIntegerId(request.params['id']);

    if (payPeriodId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid pay period identifier.');

      return;
    }

    try {
      const actorLabel: Routes_Periods_RegisterPeriodRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const result: Routes_Periods_RegisterPeriodRoutes_BulkResult = approveAllReadyInPeriod(records, payPeriodId, {
        actorId: staff['person']['id'],
        actorLabel,
        actorRole: staff['person']['role'],
        clock: options['clock'],
      });

      response.json(result);
    } catch (error) {
      const message: Routes_Periods_RegisterPeriodRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not approve ready timesheets.';
      const status: Routes_Periods_RegisterPeriodRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'approve_ready_failed', message);
    }

    return;
  });

  app.post('/api/v1/periods/:id/lock', (request, response) => {
    const records: Routes_Periods_RegisterPeriodRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Periods_RegisterPeriodRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Periods_RegisterPeriodRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const payPeriodId: Routes_Periods_RegisterPeriodRoutes_Id = parsePositiveIntegerId(request.params['id']);

    if (payPeriodId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid pay period identifier.');

      return;
    }

    try {
      const actorLabel: Routes_Periods_RegisterPeriodRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const result: Routes_Periods_RegisterPeriodRoutes_LockResult = lockPayPeriod(records, payPeriodId, {
        actorId: staff['person']['id'],
        actorLabel,
        actorRole: staff['person']['role'],
        clock: options['clock'],
      });

      response.json(result);
    } catch (error) {
      const message: Routes_Periods_RegisterPeriodRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not lock this pay period.';
      const status: Routes_Periods_RegisterPeriodRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'lock_period_failed', message);
    }

    return;
  });

  app.post('/api/v1/periods/:id/reopen', (request, response) => {
    const records: Routes_Periods_RegisterPeriodRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Periods_RegisterPeriodRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Periods_RegisterPeriodRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const payPeriodId: Routes_Periods_RegisterPeriodRoutes_Id = parsePositiveIntegerId(request.params['id']);

    if (payPeriodId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid pay period identifier.');

      return;
    }

    const parsed: Routes_Periods_RegisterPeriodRoutes_ReopenParsed = reopenSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_Periods_RegisterPeriodRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const period: Routes_Periods_RegisterPeriodRoutes_Period = reopenPayPeriod(records, payPeriodId, parsed['data']['reason'], {
        actorId: staff['person']['id'],
        actorLabel,
        actorRole: staff['person']['role'],
        clock: options['clock'],
      });

      response.json({ period });
    } catch (error) {
      const message: Routes_Periods_RegisterPeriodRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not reopen this pay period.';
      const status: Routes_Periods_RegisterPeriodRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'reopen_period_failed', message);
    }

    return;
  });

  return;
}
