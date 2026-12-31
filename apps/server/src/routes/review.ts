import { z } from 'zod';

import { sendError } from '../lib/http.js';
import {
  buildRequestContext,
  formatZodIssues,
  mapDomainErrorStatus,
  parsePositiveIntegerId,
  parseSafeQuery,
  requireStaffRole,
} from '../lib/request-context.js';
import {
  acceptReviewFlag,
  approveFixRequest,
  bulkAcceptReviewFlags,
  declineFixRequest,
  listReviewQueue,
} from '../lib/review.js';

import type {
  Routes_Review_AcceptSchema,
  Routes_Review_BulkAcceptSchema,
  Routes_Review_DeclineSchema,
  Routes_Review_QueueQuerySchema,
  Routes_Review_RegisterReviewRoutes_AcceptParsed,
  Routes_Review_RegisterReviewRoutes_ActorLabel,
  Routes_Review_RegisterReviewRoutes_App,
  Routes_Review_RegisterReviewRoutes_Approved,
  Routes_Review_RegisterReviewRoutes_BulkParsed,
  Routes_Review_RegisterReviewRoutes_BulkResult,
  Routes_Review_RegisterReviewRoutes_Context,
  Routes_Review_RegisterReviewRoutes_DeclineParsed,
  Routes_Review_RegisterReviewRoutes_Item,
  Routes_Review_RegisterReviewRoutes_ItemId,
  Routes_Review_RegisterReviewRoutes_Message,
  Routes_Review_RegisterReviewRoutes_Options,
  Routes_Review_RegisterReviewRoutes_PersonId,
  Routes_Review_RegisterReviewRoutes_QueryParsed,
  Routes_Review_RegisterReviewRoutes_Queue,
  Routes_Review_RegisterReviewRoutes_Records,
  Routes_Review_RegisterReviewRoutes_Returns,
  Routes_Review_RegisterReviewRoutes_Staff,
  Routes_Review_RegisterReviewRoutes_Status,
} from '../types/routes/review.d.ts';

/**
 * Routes - Review - Queue Query Schema.
 *
 * Strict allowlist for Review queue query parameters accepting only enum kind
 * or state codes, opaque personId, and YYYY-MM-DD date bounds.
 *
 * @since 1.0.0
 */
const queueQuerySchema: Routes_Review_QueueQuerySchema = z.object({
  endDate: z.string().trim().max(10).optional(),
  kind: z.enum([
    'all',
    'flags',
    'requests',
    'refused',
  ]).optional(),
  personId: z.string().optional(),
  startDate: z.string().trim().max(10).optional(),
  state: z.enum([
    'open',
    'all',
  ]).optional(),
}).strict();

/**
 * Routes - Review - Accept Schema.
 *
 * Validates optional manager notes when accepting a flag or approving a fix
 * request in the Review queue.
 *
 * @since 1.0.0
 */
const acceptSchema: Routes_Review_AcceptSchema = z.object({
  breakDecision: z.enum([
    'pay',
    'keep_unpaid',
  ]).optional(),
  decisionNote: z.string().trim().max(500).nullable().optional(),
}).strict();

/**
 * Routes - Review - Bulk Accept Schema.
 *
 * Validates a non-empty list of review item IDs and optional shared note for
 * bulk flag acceptance. Strict parsing rejects breakDecision so keep_unpaid is
 * never permitted in bulk.
 *
 * @since 1.0.0
 */
const bulkAcceptSchema: Routes_Review_BulkAcceptSchema = z.object({
  decisionNote: z.string().trim().max(500).nullable().optional(),
  itemIds: z.array(z.number().int().positive()).min(1, 'Select at least one flag.').max(100),
}).strict();

/**
 * Routes - Review - Decline Schema.
 *
 * Validates the mandatory plain-language reason shown to an employee when a
 * manager declines their fix request.
 *
 * @since 1.0.0
 */
const declineSchema: Routes_Review_DeclineSchema = z.object({
  decisionNote: z.string().trim().min(1, 'Fill in this field.').max(500),
}).strict();

/**
 * Routes - Review - Register Review Routes.
 *
 * Mounts Manager and Administrator Review queue listing, single and bulk flag
 * acceptance, and fix request approval or decline endpoints.
 *
 * @param {Routes_Review_RegisterReviewRoutes_App}     app     - App.
 * @param {Routes_Review_RegisterReviewRoutes_Options} options - Options.
 *
 * @returns {Routes_Review_RegisterReviewRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerReviewRoutes(app: Routes_Review_RegisterReviewRoutes_App, options: Routes_Review_RegisterReviewRoutes_Options): Routes_Review_RegisterReviewRoutes_Returns {
  app.get('/api/v1/review', (request, response) => {
    const records: Routes_Review_RegisterReviewRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Review_RegisterReviewRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Review_RegisterReviewRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const queryParsed: Routes_Review_RegisterReviewRoutes_QueryParsed = parseSafeQuery(request.query, queueQuerySchema);

    if (queryParsed['success'] === false) {
      sendError(response, 400, 'invalid_query', 'Check the filter parameters and try again.', formatZodIssues(queryParsed['error']));

      return;
    }

    let personId: Routes_Review_RegisterReviewRoutes_PersonId = undefined;

    if (queryParsed['data']['personId'] !== undefined) {
      personId = parsePositiveIntegerId(queryParsed['data']['personId']);

      if (personId === undefined) {
        sendError(response, 400, 'invalid_query', 'Invalid person identifier.');

        return;
      }
    }

    const queue: Routes_Review_RegisterReviewRoutes_Queue = listReviewQueue(records, options['evidence'], {
      endDate: queryParsed['data']['endDate'],
      kind: queryParsed['data']['kind'],
      personId,
      startDate: queryParsed['data']['startDate'],
      state: queryParsed['data']['state'],
      viewerId: staff['person']['id'],
      viewerRole: staff['person']['role'],
    }, options['clock']);

    response.json(queue);

    return;
  });

  app.post('/api/v1/review-items/bulk-accept', (request, response) => {
    const records: Routes_Review_RegisterReviewRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Review_RegisterReviewRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Review_RegisterReviewRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Review_RegisterReviewRoutes_BulkParsed = bulkAcceptSchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the selected items and try again.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_Review_RegisterReviewRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const result: Routes_Review_RegisterReviewRoutes_BulkResult = bulkAcceptReviewFlags(
        records,
        parsed['data']['itemIds'],
        { decisionNote: parsed['data']['decisionNote'] },
        {
          actorId: staff['person']['id'],
          actorLabel,
          actorRole: staff['person']['role'],
          clock: options['clock'],
        },
      );

      response.json(result);
    } catch (error) {
      const message: Routes_Review_RegisterReviewRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not accept selected flags.';
      const status: Routes_Review_RegisterReviewRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'bulk_accept_failed', message);
    }

    return;
  });

  app.post('/api/v1/review-items/:id/accept', (request, response) => {
    const records: Routes_Review_RegisterReviewRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Review_RegisterReviewRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Review_RegisterReviewRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const itemId: Routes_Review_RegisterReviewRoutes_ItemId = parsePositiveIntegerId(request.params['id']);

    if (itemId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid review item identifier.');

      return;
    }

    const parsed: Routes_Review_RegisterReviewRoutes_AcceptParsed = acceptSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_Review_RegisterReviewRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const item: Routes_Review_RegisterReviewRoutes_Item = acceptReviewFlag(records, itemId, parsed['data'], {
        actorId: staff['person']['id'],
        actorLabel,
        actorRole: staff['person']['role'],
        clock: options['clock'],
      });

      response.json({ item });
    } catch (error) {
      const message: Routes_Review_RegisterReviewRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not accept this flag.';
      const status: Routes_Review_RegisterReviewRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'review_accept_failed', message);
    }

    return;
  });

  app.post('/api/v1/review-items/:id/approve', (request, response) => {
    const records: Routes_Review_RegisterReviewRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Review_RegisterReviewRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Review_RegisterReviewRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const itemId: Routes_Review_RegisterReviewRoutes_ItemId = parsePositiveIntegerId(request.params['id']);

    if (itemId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid fix request identifier.');

      return;
    }

    const parsed: Routes_Review_RegisterReviewRoutes_AcceptParsed = acceptSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_Review_RegisterReviewRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const approved: Routes_Review_RegisterReviewRoutes_Approved = approveFixRequest(records, itemId, parsed['data'], {
        actorId: staff['person']['id'],
        actorLabel,
        actorRole: staff['person']['role'],
        clock: options['clock'],
      });

      response.json(approved);
    } catch (error) {
      const message: Routes_Review_RegisterReviewRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not approve this fix request.';
      const status: Routes_Review_RegisterReviewRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'fix_request_approve_failed', message);
    }

    return;
  });

  app.post('/api/v1/review-items/:id/decline', (request, response) => {
    const records: Routes_Review_RegisterReviewRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Review_RegisterReviewRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Review_RegisterReviewRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const itemId: Routes_Review_RegisterReviewRoutes_ItemId = parsePositiveIntegerId(request.params['id']);

    if (itemId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid fix request identifier.');

      return;
    }

    const parsed: Routes_Review_RegisterReviewRoutes_DeclineParsed = declineSchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_Review_RegisterReviewRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const item: Routes_Review_RegisterReviewRoutes_Item = declineFixRequest(records, itemId, parsed['data'], {
        actorId: staff['person']['id'],
        actorLabel,
        actorRole: staff['person']['role'],
        clock: options['clock'],
      });

      response.json({ item });
    } catch (error) {
      const message: Routes_Review_RegisterReviewRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not decline this fix request.';
      const status: Routes_Review_RegisterReviewRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'fix_request_decline_failed', message);
    }

    return;
  });

  return;
}
