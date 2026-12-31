import { z } from 'zod';

import { sendError } from '../lib/http.js';
import {
  assertPinAvailable,
  clearPersonPin,
  createPerson,
  listPeople,
  setPersonPin,
  updatePerson,
} from '../lib/people.js';
import {
  buildRequestContext,
  formatZodIssues,
  parsePositiveIntegerId,
  requireStaffRole,
} from '../lib/request-context.js';

import type {
  Routes_People_CreatePersonSchema,
  Routes_People_RegisterPeopleRoutes_ActorContext,
  Routes_People_RegisterPeopleRoutes_ActorLabel,
  Routes_People_RegisterPeopleRoutes_App,
  Routes_People_RegisterPeopleRoutes_Context,
  Routes_People_RegisterPeopleRoutes_CreateParsed,
  Routes_People_RegisterPeopleRoutes_Message,
  Routes_People_RegisterPeopleRoutes_Options,
  Routes_People_RegisterPeopleRoutes_People,
  Routes_People_RegisterPeopleRoutes_Person,
  Routes_People_RegisterPeopleRoutes_PersonId,
  Routes_People_RegisterPeopleRoutes_PinValue,
  Routes_People_RegisterPeopleRoutes_Records,
  Routes_People_RegisterPeopleRoutes_Returns,
  Routes_People_RegisterPeopleRoutes_Staff,
  Routes_People_RegisterPeopleRoutes_UpdateParsed,
  Routes_People_UpdatePersonSchema,
} from '../types/routes/people.d.ts';

/**
 * Routes - People - Create Person Schema.
 *
 * Validates administrator requests to add a person record with name, role,
 * payroll identifier, and optional sign-in name.
 *
 * @since 1.0.0
 */
const createPersonSchema: Routes_People_CreatePersonSchema = z.object({
  checkinName: z.string().trim().min(1, 'Fill in this field.').max(120),
  displayName: z.string().trim().max(120).optional(),
  firstName: z.string().trim().min(1, 'Fill in this field.').max(80),
  geofenceLatitude: z.number().min(-90, 'Enter -90 or more.').max(90, 'Enter 90 or less.').nullable().optional(),
  geofenceLongitude: z.number().min(-180, 'Enter -180 or more.').max(180, 'Enter 180 or less.').nullable().optional(),
  geofenceMode: z.enum([
    'circle',
    'polygon',
  ]).optional(),
  geofenceOverride: z.enum([
    'office',
    'custom',
    'anywhere',
  ]).optional(),
  geofencePolygon: z.array(z.object({
    latitude: z.number().min(-90, 'Enter -90 or more.').max(90, 'Enter 90 or less.'),
    longitude: z.number().min(-180, 'Enter -180 or more.').max(180, 'Enter 180 or less.'),
  }).strict()).max(50, 'Use at most 50 corners.').nullable().optional(),
  geofenceRadiusM: z.number().int('Enter a number.').min(25, 'Enter 25 or more.').max(2000, 'Enter 2000 or less.').optional(),
  lastName: z.string().trim().min(1, 'Fill in this field.').max(80),
  overtimeEligible: z.boolean().optional(),
  payrollId: z.string().trim().max(80).nullable().optional(),
  pin: z.string().trim().max(16).nullable().optional(),
}).strict();

/**
 * Routes - People - Update Person Schema.
 *
 * Validates partial administrator updates to a check-in staff member's profile,
 * overtime eligibility, archive status, PIN, and photo or location exemptions.
 *
 * @since 1.0.0
 */
const updatePersonSchema: Routes_People_UpdatePersonSchema = z.object({
  checkinName: z.string().trim().min(1, 'Fill in this field.').max(120).optional(),
  clearPin: z.boolean().optional(),
  displayName: z.string().trim().min(1, 'Fill in this field.').max(120).optional(),
  exemptionReason: z.enum([
    'accommodation',
    'device_limitation',
    'other',
  ]).optional(),
  firstName: z.string().trim().min(1, 'Fill in this field.').max(80).optional(),
  geofenceLatitude: z.number().min(-90, 'Enter -90 or more.').max(90, 'Enter 90 or less.').nullable().optional(),
  geofenceLongitude: z.number().min(-180, 'Enter -180 or more.').max(180, 'Enter 180 or less.').nullable().optional(),
  geofenceMode: z.enum([
    'circle',
    'polygon',
  ]).optional(),
  geofenceOverride: z.enum([
    'office',
    'custom',
    'anywhere',
  ]).optional(),
  geofencePolygon: z.array(z.object({
    latitude: z.number().min(-90, 'Enter -90 or more.').max(90, 'Enter 90 or less.'),
    longitude: z.number().min(-180, 'Enter -180 or more.').max(180, 'Enter 180 or less.'),
  }).strict()).max(50, 'Use at most 50 corners.').nullable().optional(),
  geofenceRadiusM: z.number().int('Enter a number.').min(25, 'Enter 25 or more.').max(2000, 'Enter 2000 or less.').optional(),
  lastName: z.string().trim().max(80).optional(),
  locationExempt: z.boolean().optional(),
  overtimeEligible: z.boolean().optional(),
  payrollId: z.string().trim().max(80).nullable().optional(),
  photoExempt: z.boolean().optional(),
  pin: z.string().trim().max(16).nullable().optional(),
  status: z.enum([
    'active',
    'archived',
  ]).optional(),
}).strict();

/**
 * Routes - People - Register People Routes.
 *
 * Mounts role-gated endpoints for listing people, Admin person creation and
 * updates, staff check-in PIN management, and console password links.
 *
 * @param {Routes_People_RegisterPeopleRoutes_App}     app     - App.
 * @param {Routes_People_RegisterPeopleRoutes_Options} options - Options.
 *
 * @returns {Routes_People_RegisterPeopleRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerPeopleRoutes(app: Routes_People_RegisterPeopleRoutes_App, options: Routes_People_RegisterPeopleRoutes_Options): Routes_People_RegisterPeopleRoutes_Returns {
  app.get('/api/v1/people', (request, response) => {
    const records: Routes_People_RegisterPeopleRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_People_RegisterPeopleRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_People_RegisterPeopleRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const people: Routes_People_RegisterPeopleRoutes_People = listPeople(records);

    response.json({
      mapConfig: {
        geocoderEnabled: typeof options['config']['geocoderUrl'] === 'string',
        tilesEnabled: typeof options['config']['mapTilesUrl'] === 'string',
      },
      people,
    });

    return;
  });

  app.post('/api/v1/people', async (request, response) => {
    const records: Routes_People_RegisterPeopleRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_People_RegisterPeopleRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_People_RegisterPeopleRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_People_RegisterPeopleRoutes_CreateParsed = createPersonSchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_People_RegisterPeopleRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const pinValue: Routes_People_RegisterPeopleRoutes_PinValue = (typeof parsed['data']['pin'] === 'string' && parsed['data']['pin'].trim() !== '') ? parsed['data']['pin'].trim() : undefined;

      if (pinValue !== undefined) {
        assertPinAvailable(records, pinValue);
      }

      let person: Routes_People_RegisterPeopleRoutes_Person = createPerson(records, parsed['data'], {
        actorId: staff['person']['id'],
        actorLabel,
        clock: options['clock'],
      });

      if (pinValue !== undefined) {
        person = await setPersonPin(records, person['id'], pinValue, {
          actorId: staff['person']['id'],
          actorLabel,
          clock: options['clock'],
        });
      }

      response.status(201).json({ person });
    } catch (error) {
      const message: Routes_People_RegisterPeopleRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not add this person.';

      if (message.includes('already uses that check-in name') === true) {
        sendError(response, 409, 'checkin_name_in_use', message, [{
          field: 'checkinName',
          message,
        }]);

        return;
      }

      if (message.includes('4 to 8 digit PIN') === true) {
        sendError(response, 400, 'validation_error', message, [{
          field: 'pin',
          message,
        }]);

        return;
      }

      sendError(response, 400, 'person_create_failed', message);
    }

    return;
  });

  app.patch('/api/v1/people/:id', async (request, response) => {
    const records: Routes_People_RegisterPeopleRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_People_RegisterPeopleRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_People_RegisterPeopleRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const personId: Routes_People_RegisterPeopleRoutes_PersonId = parsePositiveIntegerId(request.params['id']);

    if (personId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid person identifier.');

      return;
    }

    const parsed: Routes_People_RegisterPeopleRoutes_UpdateParsed = updatePersonSchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_People_RegisterPeopleRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const actorContext: Routes_People_RegisterPeopleRoutes_ActorContext = {
        actorId: staff['person']['id'],
        actorLabel,
        clock: options['clock'],
      };
      const pinValue: Routes_People_RegisterPeopleRoutes_PinValue = (
        parsed['data']['clearPin'] !== true
        && typeof parsed['data']['pin'] === 'string'
        && parsed['data']['pin'].trim() !== ''
      ) ? parsed['data']['pin'].trim() : undefined;

      if (pinValue !== undefined) {
        if (parsed['data']['status'] === 'archived') {
          throw new Error('Cannot set a check-in PIN for an archived person.');
        }

        assertPinAvailable(records, pinValue, personId);
      }

      let person: Routes_People_RegisterPeopleRoutes_Person = updatePerson(records, personId, parsed['data'], actorContext);

      if (parsed['data']['clearPin'] === true) {
        person = clearPersonPin(records, personId, actorContext);
      } else if (pinValue !== undefined) {
        person = await setPersonPin(records, personId, pinValue, actorContext);
      }

      response.json({ person });
    } catch (error) {
      const message: Routes_People_RegisterPeopleRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not save person changes.';

      if (message.includes('already uses that check-in name') === true) {
        sendError(response, 409, 'checkin_name_in_use', message, [{
          field: 'checkinName',
          message,
        }]);

        return;
      }

      if (message.includes('4 to 8 digit PIN') === true) {
        sendError(response, 400, 'validation_error', message, [{
          field: 'pin',
          message,
        }]);

        return;
      }

      sendError(response, 400, 'person_update_failed', message);
    }

    return;
  });

  return;
}
