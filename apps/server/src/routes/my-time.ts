import { z } from 'zod';

import { sendError } from '../lib/http.js';
import { getMyTime } from '../lib/my-time.js';
import { confirmMyHours } from '../lib/periods.js';
import {
  buildRequestContext,
  formatZodIssues,
  mapDomainErrorStatus,
  parsePositiveIntegerId,
  parseSafeQuery,
  requireAnySession,
} from '../lib/request-context.js';
import { submitFixRequest } from '../lib/review.js';

import type {
  Routes_MyTime_ConfirmSchema,
  Routes_MyTime_FixRequestSchema,
  Routes_MyTime_QuerySchema,
  Routes_MyTime_RegisterMyTimeRoutes_App,
  Routes_MyTime_RegisterMyTimeRoutes_BodyParsed,
  Routes_MyTime_RegisterMyTimeRoutes_ConfirmParsed,
  Routes_MyTime_RegisterMyTimeRoutes_Context,
  Routes_MyTime_RegisterMyTimeRoutes_Created,
  Routes_MyTime_RegisterMyTimeRoutes_Message,
  Routes_MyTime_RegisterMyTimeRoutes_Options,
  Routes_MyTime_RegisterMyTimeRoutes_Payload,
  Routes_MyTime_RegisterMyTimeRoutes_PayPeriodId,
  Routes_MyTime_RegisterMyTimeRoutes_QueryParsed,
  Routes_MyTime_RegisterMyTimeRoutes_Records,
  Routes_MyTime_RegisterMyTimeRoutes_Returns,
  Routes_MyTime_RegisterMyTimeRoutes_Session,
  Routes_MyTime_RegisterMyTimeRoutes_Signoff,
  Routes_MyTime_RegisterMyTimeRoutes_Status,
} from '../types/routes/my-time.d.ts';

/**
 * Routes - My Time - Query Schema.
 *
 * Strict allowlist for My time query parameters accepting only an opaque
 * numeric payPeriodId.
 *
 * @since 1.0.0
 */
const querySchema: Routes_MyTime_QuerySchema = z.object({
  payPeriodId: z.string().optional(),
}).strict();

/**
 * Routes - My Time - Confirm Schema.
 *
 * Validates the payPeriodId submitted when an employee confirms their hours on
 * My time after a pay period has ended.
 *
 * @since 1.0.0
 */
const confirmSchema: Routes_MyTime_ConfirmSchema = z.object({
  payPeriodId: z.number().int().positive(),
}).strict();

/**
 * Routes - My Time - Fix Request Schema.
 *
 * Validates employee fix-request submissions for worked, client-site, or
 * remote time along with optional shift links and missed meal break flags.
 *
 * @since 1.0.0
 */
const fixRequestSchema: Routes_MyTime_FixRequestSchema = z.object({
  endDate: z.string().trim().max(10).optional(),
  endTime: z.string().trim().min(1, 'Fill in this field.').max(20),
  missedMealBreak: z.boolean().optional(),
  note: z.string().trim().min(1, 'Fill in this field.').max(500),
  siteName: z.string().trim().max(120).nullable().optional(),
  startTime: z.string().trim().min(1, 'Fill in this field.').max(20),
  timeEntryId: z.number().int().positive().optional(),
  type: z.enum([
    'worked',
    'client_site',
    'remote',
  ]),
  workDate: z.string().trim().min(10, 'Fill in this field.').max(10),
}).strict();

/**
 * Routes - My Time - Register My Time Routes.
 *
 * Mounts self-service My time and Request a fix endpoints strictly scoped to
 * the signed-in phone or staff member's own person ID.
 *
 * @param {Routes_MyTime_RegisterMyTimeRoutes_App}     app     - App.
 * @param {Routes_MyTime_RegisterMyTimeRoutes_Options} options - Options.
 *
 * @returns {Routes_MyTime_RegisterMyTimeRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerMyTimeRoutes(app: Routes_MyTime_RegisterMyTimeRoutes_App, options: Routes_MyTime_RegisterMyTimeRoutes_Options): Routes_MyTime_RegisterMyTimeRoutes_Returns {
  app.get('/api/v1/my-time', (request, response) => {
    const records: Routes_MyTime_RegisterMyTimeRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_MyTime_RegisterMyTimeRoutes_Context = buildRequestContext(request, options);
    const session: Routes_MyTime_RegisterMyTimeRoutes_Session = requireAnySession(context, response);

    if (session === undefined) {
      return;
    }

    const queryParsed: Routes_MyTime_RegisterMyTimeRoutes_QueryParsed = parseSafeQuery(request.query, querySchema);

    if (queryParsed['success'] === false) {
      sendError(response, 400, 'invalid_query', 'Check the filter parameters and try again.', formatZodIssues(queryParsed['error']));

      return;
    }

    let payPeriodId: Routes_MyTime_RegisterMyTimeRoutes_PayPeriodId = undefined;

    if (queryParsed['data']['payPeriodId'] !== undefined) {
      payPeriodId = parsePositiveIntegerId(queryParsed['data']['payPeriodId']);

      if (payPeriodId === undefined) {
        sendError(response, 400, 'invalid_query', 'Invalid pay period identifier.');

        return;
      }
    }

    const payload: Routes_MyTime_RegisterMyTimeRoutes_Payload = getMyTime(records, options['evidence'], session['person'], payPeriodId, options['clock']);

    response.json(payload);

    return;
  });

  app.post('/api/v1/my-time/fix-requests', (request, response) => {
    const records: Routes_MyTime_RegisterMyTimeRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_MyTime_RegisterMyTimeRoutes_Context = buildRequestContext(request, options);
    const session: Routes_MyTime_RegisterMyTimeRoutes_Session = requireAnySession(context, response);

    if (session === undefined) {
      return;
    }

    const parsed: Routes_MyTime_RegisterMyTimeRoutes_BodyParsed = fixRequestSchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const item: Routes_MyTime_RegisterMyTimeRoutes_Created = submitFixRequest(records, session['person'], parsed['data'], options['clock']);

      response.status(201).json({ item });
    } catch (error) {
      const message: Routes_MyTime_RegisterMyTimeRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not submit your fix request.';
      const status: Routes_MyTime_RegisterMyTimeRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'fix_request_failed', message);
    }

    return;
  });

  app.post('/api/v1/my-time/confirm', (request, response) => {
    const records: Routes_MyTime_RegisterMyTimeRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_MyTime_RegisterMyTimeRoutes_Context = buildRequestContext(request, options);
    const session: Routes_MyTime_RegisterMyTimeRoutes_Session = requireAnySession(context, response);

    if (session === undefined) {
      return;
    }

    const parsed: Routes_MyTime_RegisterMyTimeRoutes_ConfirmParsed = confirmSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const signoff: Routes_MyTime_RegisterMyTimeRoutes_Signoff = confirmMyHours(records, session['person'], parsed['data']['payPeriodId'], options['clock']);

      response.json({ signoff });
    } catch (error) {
      const message: Routes_MyTime_RegisterMyTimeRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not confirm your hours.';
      const status: Routes_MyTime_RegisterMyTimeRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'confirm_hours_failed', message);
    }

    return;
  });

  return;
}
