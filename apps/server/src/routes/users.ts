import { z } from 'zod';

import { issueSetPasswordLink } from '../lib/auth.js';
import { sendError } from '../lib/http.js';
import {
  buildRequestContext,
  formatZodIssues,
  requireStaffRole,
} from '../lib/request-context.js';
import {
  createUser,
  listUsers,
  updateUser,
} from '../lib/users.js';

import type {
  Routes_Users_CreateSchema,
  Routes_Users_RegisterUsersRoutes_ActorContext,
  Routes_Users_RegisterUsersRoutes_ActorLabel,
  Routes_Users_RegisterUsersRoutes_App,
  Routes_Users_RegisterUsersRoutes_Context,
  Routes_Users_RegisterUsersRoutes_CreateParsed,
  Routes_Users_RegisterUsersRoutes_Link,
  Routes_Users_RegisterUsersRoutes_Message,
  Routes_Users_RegisterUsersRoutes_Options,
  Routes_Users_RegisterUsersRoutes_Records,
  Routes_Users_RegisterUsersRoutes_Returns,
  Routes_Users_RegisterUsersRoutes_Staff,
  Routes_Users_RegisterUsersRoutes_UpdateParsed,
  Routes_Users_RegisterUsersRoutes_Url,
  Routes_Users_RegisterUsersRoutes_User,
  Routes_Users_RegisterUsersRoutes_UserId,
  Routes_Users_UpdateSchema,
} from '../types/routes/users.d.ts';

/**
 * Routes - Users - Create User Schema.
 *
 * Validates administrator requests to create a console user account with a
 * unique username, display name, and admin or manager role.
 *
 * @since 1.0.0
 */
const createUserSchema: Routes_Users_CreateSchema = z.object({
  displayName: z.string().trim().min(1, 'Fill in this field.').max(120),
  role: z.enum([
    'admin',
    'manager',
  ]),
  username: z.string().trim().min(1, 'Fill in this field.').max(80),
}).strict();

/**
 * Routes - Users - Update User Schema.
 *
 * Validates administrator updates to a console user's username, display name,
 * role, or active/archived status.
 *
 * @since 1.0.0
 */
const updateUserSchema: Routes_Users_UpdateSchema = z.object({
  displayName: z.string().trim().min(1, 'Fill in this field.').max(120).optional(),
  role: z.enum([
    'admin',
    'manager',
  ]).optional(),
  status: z.enum([
    'active',
    'archived',
  ]).optional(),
  username: z.string().trim().min(1, 'Fill in this field.').max(80).optional(),
}).strict();

/**
 * Routes - Users - Register Users Routes.
 *
 * Mounts admin-only console user management routes (/api/v1/users/*) strictly
 * backed by the users table, decoupled from check-in staff in people.
 *
 * @param {Routes_Users_RegisterUsersRoutes_App}     app     - App.
 * @param {Routes_Users_RegisterUsersRoutes_Options} options - Options.
 *
 * @returns {Routes_Users_RegisterUsersRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerUsersRoutes(app: Routes_Users_RegisterUsersRoutes_App, options: Routes_Users_RegisterUsersRoutes_Options): Routes_Users_RegisterUsersRoutes_Returns {
  app.get('/api/v1/users', (request, response) => {
    const records: Routes_Users_RegisterUsersRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Users_RegisterUsersRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Users_RegisterUsersRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    response.json({ users: listUsers(records) });

    return;
  });

  app.post('/api/v1/users', (request, response) => {
    const records: Routes_Users_RegisterUsersRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Users_RegisterUsersRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Users_RegisterUsersRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Users_RegisterUsersRoutes_CreateParsed = createUserSchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_Users_RegisterUsersRoutes_ActorLabel = `${staff['user']['displayName']} (${staff['user']['role']})`;
      const user: Routes_Users_RegisterUsersRoutes_User = createUser(records, parsed['data'], {
        actorId: staff['user']['id'],
        actorLabel,
        clock: options['clock'],
      });

      response.status(201).json({ user });
    } catch (error) {
      const message: Routes_Users_RegisterUsersRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not add this user.';

      if (message.includes('already taken') === true) {
        sendError(response, 409, 'username_in_use', message, [{
          field: 'username',
          message,
        }]);

        return;
      }

      sendError(response, 400, 'user_create_failed', message);
    }

    return;
  });

  app.patch('/api/v1/users/:id', (request, response) => {
    const records: Routes_Users_RegisterUsersRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Users_RegisterUsersRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Users_RegisterUsersRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const userId: Routes_Users_RegisterUsersRoutes_UserId = Number(request.params['id']);

    if (Number.isInteger(userId) === false || userId <= 0) {
      sendError(response, 400, 'invalid_user_id', 'User was not found.');

      return;
    }

    const parsed: Routes_Users_RegisterUsersRoutes_UpdateParsed = updateUserSchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorContext: Routes_Users_RegisterUsersRoutes_ActorContext = {
        actorId: staff['user']['id'],
        actorLabel: `${staff['user']['displayName']} (${staff['user']['role']})`,
        clock: options['clock'],
      };
      const user: Routes_Users_RegisterUsersRoutes_User = updateUser(records, userId, parsed['data'], actorContext);

      response.json({ user });
    } catch (error) {
      const message: Routes_Users_RegisterUsersRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not save user changes.';

      if (message.includes('already taken') === true) {
        sendError(response, 409, 'username_in_use', message, [{
          field: 'username',
          message,
        }]);

        return;
      }

      if (message.includes('your own account') === true) {
        sendError(response, 400, 'cannot_archive_self', message);

        return;
      }

      if (message.includes('active administrator') === true) {
        sendError(response, 400, 'last_admin_required', message);

        return;
      }

      sendError(response, 400, 'user_update_failed', message);
    }

    return;
  });

  app.post('/api/v1/users/:id/password-link', (request, response) => {
    const records: Routes_Users_RegisterUsersRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Users_RegisterUsersRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Users_RegisterUsersRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const userId: Routes_Users_RegisterUsersRoutes_UserId = Number(request.params['id']);

    if (Number.isInteger(userId) === false || userId <= 0) {
      sendError(response, 400, 'invalid_user_id', 'User was not found.');

      return;
    }

    try {
      const link: Routes_Users_RegisterUsersRoutes_Link = issueSetPasswordLink(records, userId, staff['user']['id'], options['clock']);
      const url: Routes_Users_RegisterUsersRoutes_Url = `${context['baseUrl']}/#set-password=${encodeURIComponent(link['token'])}`;

      response.status(201).json({
        expiresAt: link['expiresAt'],
        url,
      });
    } catch (error) {
      const message: Routes_Users_RegisterUsersRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not create password link.';

      sendError(response, 400, 'password_link_failed', message);
    }

    return;
  });

  return;
}
