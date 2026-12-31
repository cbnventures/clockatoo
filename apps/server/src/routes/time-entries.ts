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
  addManagerTimeEntry,
  clockOutTimeEntry,
  editTimeEntry,
  getPersonTimesheet,
  getPunchLocationDetails,
  voidTimeEntry,
} from '../lib/time-entries.js';

import type {
  Routes_TimeEntries_AddEntrySchema,
  Routes_TimeEntries_ClockOutSchema,
  Routes_TimeEntries_EditEntrySchema,
  Routes_TimeEntries_ReasonEnum,
  Routes_TimeEntries_RegisterTimeEntryRoutes_ActorLabel,
  Routes_TimeEntries_RegisterTimeEntryRoutes_AddParsed,
  Routes_TimeEntries_RegisterTimeEntryRoutes_App,
  Routes_TimeEntries_RegisterTimeEntryRoutes_ClockOutParsed,
  Routes_TimeEntries_RegisterTimeEntryRoutes_Context,
  Routes_TimeEntries_RegisterTimeEntryRoutes_EditParsed,
  Routes_TimeEntries_RegisterTimeEntryRoutes_Entry,
  Routes_TimeEntries_RegisterTimeEntryRoutes_EntryId,
  Routes_TimeEntries_RegisterTimeEntryRoutes_LocationResult,
  Routes_TimeEntries_RegisterTimeEntryRoutes_Message,
  Routes_TimeEntries_RegisterTimeEntryRoutes_Options,
  Routes_TimeEntries_RegisterTimeEntryRoutes_PayPeriodId,
  Routes_TimeEntries_RegisterTimeEntryRoutes_PersonId,
  Routes_TimeEntries_RegisterTimeEntryRoutes_PunchId,
  Routes_TimeEntries_RegisterTimeEntryRoutes_QueryParsed,
  Routes_TimeEntries_RegisterTimeEntryRoutes_Records,
  Routes_TimeEntries_RegisterTimeEntryRoutes_Returns,
  Routes_TimeEntries_RegisterTimeEntryRoutes_Staff,
  Routes_TimeEntries_RegisterTimeEntryRoutes_Status,
  Routes_TimeEntries_RegisterTimeEntryRoutes_Timesheet,
  Routes_TimeEntries_RegisterTimeEntryRoutes_ViewerId,
  Routes_TimeEntries_RegisterTimeEntryRoutes_ViewerRole,
  Routes_TimeEntries_RegisterTimeEntryRoutes_VoidParsed,
  Routes_TimeEntries_TimesheetQuerySchema,
  Routes_TimeEntries_VoidEntrySchema,
} from '../types/routes/time-entries.d.ts';

/**
 * Routes - Time Entries - Reason Enum.
 *
 * Validates the required edit reason code against the canonical v1 list used
 * across manager time additions, edits, voids, and manual clock-outs.
 *
 * @since 1.0.0
 */
const reasonEnum: Routes_TimeEntries_ReasonEnum = z.enum([
  'forgot_clock_in',
  'forgot_clock_out',
  'mistake_punch',
  'client_site',
  'remote_work',
  'paid_time_off',
  'employee_request',
  'other',
]);

/**
 * Routes - Time Entries - Timesheet Query Schema.
 *
 * Strict allowlist for Person timesheet query parameters accepting only an
 * opaque numeric payPeriodId.
 *
 * @since 1.0.0
 */
const timesheetQuerySchema: Routes_TimeEntries_TimesheetQuerySchema = z.object({
  payPeriodId: z.string().optional(),
}).strict();

/**
 * Routes - Time Entries - Add Entry Schema.
 *
 * Validates manager-added timed or non-timed entries along with their required
 * reason code and optional site or explanatory note.
 *
 * @since 1.0.0
 */
const addEntrySchema: Routes_TimeEntries_AddEntrySchema = z.object({
  endAt: z.iso.datetime().optional(),
  endDate: z.string().trim().max(10).optional(),
  endTime: z.string().trim().max(20).optional(),
  minutes: z.number().int('Enter a number.').min(1, 'Enter 1 or more.').max(1440, 'Enter 1440 or less.').optional(),
  missedMealBreak: z.boolean().optional(),
  note: z.string().trim().max(500).nullable().optional(),
  personId: z.number().int().positive(),
  reasonCode: reasonEnum,
  reasonNote: z.string().trim().max(500).nullable().optional(),
  siteName: z.string().trim().max(120).nullable().optional(),
  startAt: z.iso.datetime().optional(),
  startTime: z.string().trim().max(20).optional(),
  type: z.enum([
    'worked',
    'client_site',
    'remote',
    'pto',
    'sick',
    'holiday',
  ]),
  workDate: z.string().trim().min(10, 'Fill in this field.').max(10),
}).strict();

/**
 * Routes - Time Entries - Edit Entry Schema.
 *
 * Validates partial manager or administrator updates to an existing active
 * time entry, always requiring a reason code.
 *
 * @since 1.0.0
 */
const editEntrySchema: Routes_TimeEntries_EditEntrySchema = z.object({
  endAt: z.iso.datetime().nullable().optional(),
  endDate: z.string().trim().max(10).optional(),
  endTime: z.string().trim().max(20).nullable().optional(),
  minutes: z.number().int('Enter a number.').min(1, 'Enter 1 or more.').max(1440, 'Enter 1440 or less.').nullable().optional(),
  missedMealBreak: z.boolean().optional(),
  note: z.string().trim().max(500).nullable().optional(),
  reasonCode: reasonEnum,
  reasonNote: z.string().trim().max(500).nullable().optional(),
  siteName: z.string().trim().max(120).nullable().optional(),
  startAt: z.iso.datetime().optional(),
  startTime: z.string().trim().max(20).optional(),
  type: z.enum([
    'worked',
    'client_site',
    'remote',
    'pto',
    'sick',
    'holiday',
  ]).optional(),
  workDate: z.string().trim().min(10).max(10).optional(),
}).strict();

/**
 * Routes - Time Entries - Void Entry Schema.
 *
 * Validates the mandatory reason payload when voiding a time entry instead of
 * deleting it.
 *
 * @since 1.0.0
 */
const voidEntrySchema: Routes_TimeEntries_VoidEntrySchema = z.object({
  reasonCode: reasonEnum,
  reasonNote: z.string().trim().max(500).nullable().optional(),
}).strict();

/**
 * Routes - Time Entries - Clock Out Schema.
 *
 * Validates manager clock-out submissions for an open shift with optional
 * explicit end time and mandatory reason.
 *
 * @since 1.0.0
 */
const clockOutSchema: Routes_TimeEntries_ClockOutSchema = z.object({
  endAt: z.iso.datetime().optional(),
  endDate: z.string().trim().max(10).optional(),
  endTime: z.string().trim().max(20).optional(),
  reasonCode: reasonEnum,
  reasonNote: z.string().trim().max(500).nullable().optional(),
}).strict();

/**
 * Routes - Time Entries - Register Time Entry Routes.
 *
 * Mounts Person timesheet, manager-added time, time entry edits, voids,
 * manager clock-out, and audited punch location inspection endpoints.
 *
 * @param {Routes_TimeEntries_RegisterTimeEntryRoutes_App}     app     - App.
 * @param {Routes_TimeEntries_RegisterTimeEntryRoutes_Options} options - Options.
 *
 * @returns {Routes_TimeEntries_RegisterTimeEntryRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerTimeEntryRoutes(app: Routes_TimeEntries_RegisterTimeEntryRoutes_App, options: Routes_TimeEntries_RegisterTimeEntryRoutes_Options): Routes_TimeEntries_RegisterTimeEntryRoutes_Returns {
  app.get('/api/v1/people/:id/timesheet', (request, response) => {
    const records: Routes_TimeEntries_RegisterTimeEntryRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_TimeEntries_RegisterTimeEntryRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_TimeEntries_RegisterTimeEntryRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const personId: Routes_TimeEntries_RegisterTimeEntryRoutes_PersonId = parsePositiveIntegerId(request.params['id']);

    if (personId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid person identifier.');

      return;
    }

    const queryParsed: Routes_TimeEntries_RegisterTimeEntryRoutes_QueryParsed = parseSafeQuery(request.query, timesheetQuerySchema);

    if (queryParsed['success'] === false) {
      sendError(response, 400, 'invalid_query', 'Check the filter parameters and try again.', formatZodIssues(queryParsed['error']));

      return;
    }

    let payPeriodId: Routes_TimeEntries_RegisterTimeEntryRoutes_PayPeriodId = undefined;

    if (queryParsed['data']['payPeriodId'] !== undefined) {
      payPeriodId = parsePositiveIntegerId(queryParsed['data']['payPeriodId']);

      if (payPeriodId === undefined) {
        sendError(response, 400, 'invalid_query', 'Invalid pay period identifier.');

        return;
      }
    }

    try {
      const timesheet: Routes_TimeEntries_RegisterTimeEntryRoutes_Timesheet = getPersonTimesheet(records, options['evidence'], {
        payPeriodId,
        personId,
        viewerId: staff['person']['id'],
        viewerRole: staff['person']['role'],
      }, options['clock']);

      response.json(timesheet);
    } catch (error) {
      const message: Routes_TimeEntries_RegisterTimeEntryRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not load timesheet.';

      sendError(response, mapDomainErrorStatus(message), 'timesheet_error', message);
    }

    return;
  });

  app.post('/api/v1/time-entries', (request, response) => {
    const records: Routes_TimeEntries_RegisterTimeEntryRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_TimeEntries_RegisterTimeEntryRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_TimeEntries_RegisterTimeEntryRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_TimeEntries_RegisterTimeEntryRoutes_AddParsed = addEntrySchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_TimeEntries_RegisterTimeEntryRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const entry: Routes_TimeEntries_RegisterTimeEntryRoutes_Entry = addManagerTimeEntry(records, parsed['data'], {
        actorId: staff['person']['id'],
        actorLabel,
        actorRole: staff['person']['role'],
        clock: options['clock'],
      });

      response.status(201).json({ entry });
    } catch (error) {
      const message: Routes_TimeEntries_RegisterTimeEntryRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not add time entry.';
      const status: Routes_TimeEntries_RegisterTimeEntryRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'time_entry_add_failed', message);
    }

    return;
  });

  app.patch('/api/v1/time-entries/:id', (request, response) => {
    const records: Routes_TimeEntries_RegisterTimeEntryRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_TimeEntries_RegisterTimeEntryRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_TimeEntries_RegisterTimeEntryRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const entryId: Routes_TimeEntries_RegisterTimeEntryRoutes_EntryId = parsePositiveIntegerId(request.params['id']);

    if (entryId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid time entry identifier.');

      return;
    }

    const parsed: Routes_TimeEntries_RegisterTimeEntryRoutes_EditParsed = editEntrySchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_TimeEntries_RegisterTimeEntryRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const entry: Routes_TimeEntries_RegisterTimeEntryRoutes_Entry = editTimeEntry(records, entryId, parsed['data'], {
        actorId: staff['person']['id'],
        actorLabel,
        actorRole: staff['person']['role'],
        clock: options['clock'],
      });

      response.json({ entry });
    } catch (error) {
      const message: Routes_TimeEntries_RegisterTimeEntryRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not save time entry changes.';
      const status: Routes_TimeEntries_RegisterTimeEntryRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'time_entry_edit_failed', message);
    }

    return;
  });

  app.post('/api/v1/time-entries/:id/void', (request, response) => {
    const records: Routes_TimeEntries_RegisterTimeEntryRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_TimeEntries_RegisterTimeEntryRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_TimeEntries_RegisterTimeEntryRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const entryId: Routes_TimeEntries_RegisterTimeEntryRoutes_EntryId = parsePositiveIntegerId(request.params['id']);

    if (entryId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid time entry identifier.');

      return;
    }

    const parsed: Routes_TimeEntries_RegisterTimeEntryRoutes_VoidParsed = voidEntrySchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_TimeEntries_RegisterTimeEntryRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const entry: Routes_TimeEntries_RegisterTimeEntryRoutes_Entry = voidTimeEntry(records, entryId, parsed['data'], {
        actorId: staff['person']['id'],
        actorLabel,
        actorRole: staff['person']['role'],
        clock: options['clock'],
      });

      response.json({ entry });
    } catch (error) {
      const message: Routes_TimeEntries_RegisterTimeEntryRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not void time entry.';
      const status: Routes_TimeEntries_RegisterTimeEntryRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'time_entry_void_failed', message);
    }

    return;
  });

  app.post('/api/v1/time-entries/:id/clock-out', (request, response) => {
    const records: Routes_TimeEntries_RegisterTimeEntryRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_TimeEntries_RegisterTimeEntryRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_TimeEntries_RegisterTimeEntryRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const entryId: Routes_TimeEntries_RegisterTimeEntryRoutes_EntryId = parsePositiveIntegerId(request.params['id']);

    if (entryId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid time entry identifier.');

      return;
    }

    const parsed: Routes_TimeEntries_RegisterTimeEntryRoutes_ClockOutParsed = clockOutSchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_TimeEntries_RegisterTimeEntryRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const entry: Routes_TimeEntries_RegisterTimeEntryRoutes_Entry = clockOutTimeEntry(records, entryId, parsed['data'], {
        actorId: staff['person']['id'],
        actorLabel,
        actorRole: staff['person']['role'],
        clock: options['clock'],
      });

      response.json({ entry });
    } catch (error) {
      const message: Routes_TimeEntries_RegisterTimeEntryRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not clock out this shift.';
      const status: Routes_TimeEntries_RegisterTimeEntryRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'clock_out_failed', message);
    }

    return;
  });

  app.get('/api/v1/punches/:id/location', (request, response) => {
    const records: Routes_TimeEntries_RegisterTimeEntryRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_TimeEntries_RegisterTimeEntryRoutes_Context = buildRequestContext(request, options);
    const punchId: Routes_TimeEntries_RegisterTimeEntryRoutes_PunchId = parsePositiveIntegerId(request.params['id']);

    if (punchId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid punch identifier.');

      return;
    }

    let viewerId: Routes_TimeEntries_RegisterTimeEntryRoutes_ViewerId = undefined;
    let viewerRole: Routes_TimeEntries_RegisterTimeEntryRoutes_ViewerRole = undefined;

    if (context['staff'] !== undefined) {
      viewerId = context['staff']['person']['id'];
      viewerRole = context['staff']['person']['role'];
    } else if (context['device'] !== undefined) {
      viewerId = context['device']['person']['id'];
      viewerRole = 'employee';
    }

    if (viewerId === undefined || viewerRole === undefined) {
      sendError(response, 401, 'sign_in_required', 'Sign in to view punch locations.');

      return;
    }

    const result: Routes_TimeEntries_RegisterTimeEntryRoutes_LocationResult = getPunchLocationDetails(records, options['evidence'], {
      punchId,
      viewerId,
      viewerRole,
    }, options['clock']);

    if (result === 'not_found') {
      sendError(response, 404, 'location_not_found', 'Punch location is not available.');

      return;
    }

    if (result === 'forbidden') {
      sendError(response, 403, 'forbidden', 'You cannot view another person\'s punch location.');

      return;
    }

    response.json({ location: result });

    return;
  });

  return;
}
