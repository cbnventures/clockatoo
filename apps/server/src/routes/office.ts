import { z } from 'zod';

import { getCompanyLogoUrl } from '../lib/branding.js';
import { sendError } from '../lib/http.js';
import {
  buildQrPosterInfo,
  getOfficeOverview,
  updateOfficeLocation,
} from '../lib/office.js';
import {
  buildRequestContext,
  formatZodIssues,
  requireStaffRole,
} from '../lib/request-context.js';
import {
  hasDisplayToken,
  revokeDisplayToken,
  rotateDisplayToken,
} from '../lib/rotating-qr.js';
import {
  formatFriendlyTimeZone,
  getAllSettings,
  getSetupChecklist,
  settingSchemas,
  updateSettings,
} from '../lib/settings.js';
import { timeRuleSettingKeys } from '../lib/time-rules.js';

import type {
  Routes_Office_LocationSchema,
  Routes_Office_RegisterOfficeRoutes_ActorLabel,
  Routes_Office_RegisterOfficeRoutes_App,
  Routes_Office_RegisterOfficeRoutes_Context,
  Routes_Office_RegisterOfficeRoutes_FriendlyTimeZone,
  Routes_Office_RegisterOfficeRoutes_HasTimeRuleKeys,
  Routes_Office_RegisterOfficeRoutes_LocationParsed,
  Routes_Office_RegisterOfficeRoutes_Message,
  Routes_Office_RegisterOfficeRoutes_Office,
  Routes_Office_RegisterOfficeRoutes_Options,
  Routes_Office_RegisterOfficeRoutes_Overview,
  Routes_Office_RegisterOfficeRoutes_Poster,
  Routes_Office_RegisterOfficeRoutes_Records,
  Routes_Office_RegisterOfficeRoutes_RepublishedVersion,
  Routes_Office_RegisterOfficeRoutes_Returns,
  Routes_Office_RegisterOfficeRoutes_Settings,
  Routes_Office_RegisterOfficeRoutes_SettingsParsed,
  Routes_Office_RegisterOfficeRoutes_SetupChecklist,
  Routes_Office_RegisterOfficeRoutes_Staff,
  Routes_Office_SettingsPatchSchema,
} from '../types/routes/office.d.ts';

/**
 * Routes - Office - Location Schema.
 *
 * Validates office name, nullable coordinates, and check-in radius updates
 * from Settings -> Office.
 *
 * @since 1.0.0
 */
const locationSchema: Routes_Office_LocationSchema = z.object({
  geofenceMode: z.enum([
    'circle',
    'polygon',
  ]).optional(),
  geofencePolygon: z.array(z.object({
    latitude: z.number().min(-90, 'Enter -90 or more.').max(90, 'Enter 90 or less.'),
    longitude: z.number().min(-180, 'Enter -180 or more.').max(180, 'Enter 180 or less.'),
  }).strict()).max(50, 'Use at most 50 corners.').nullable().optional(),
  latitude: z.number().min(-90, 'Enter -90 or more.').max(90, 'Enter 90 or less.').nullable(),
  longitude: z.number().min(-180, 'Enter -180 or more.').max(180, 'Enter 180 or less.').nullable(),
  name: z.string().trim().min(1, 'Fill in this field.').max(80).optional(),
  radiusM: z.number().int('Enter a number.').min(25, 'Enter 25 or more.').max(2000, 'Enter 2000 or less.'),
}).strict();

/**
 * Routes - Office - Settings Patch Schema.
 *
 * Validates partial admin updates to app settings through the shared settings
 * Zod schema.
 *
 * @since 1.0.0
 */
const settingsPatchSchema: Routes_Office_SettingsPatchSchema = settingSchemas.partial();

/**
 * Routes - Office - Register Office Routes.
 *
 * Mounts office location, office network CRUD, Network check, Save as office
 * network, QR poster, and app settings endpoints.
 *
 * @param {Routes_Office_RegisterOfficeRoutes_App}     app     - App.
 * @param {Routes_Office_RegisterOfficeRoutes_Options} options - Options.
 *
 * @returns {Routes_Office_RegisterOfficeRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerOfficeRoutes(app: Routes_Office_RegisterOfficeRoutes_App, options: Routes_Office_RegisterOfficeRoutes_Options): Routes_Office_RegisterOfficeRoutes_Returns {
  app.get('/api/v1/office', (request, response) => {
    const records: Routes_Office_RegisterOfficeRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Office_RegisterOfficeRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Office_RegisterOfficeRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const overview: Routes_Office_RegisterOfficeRoutes_Overview = getOfficeOverview(records);
    const settings: Routes_Office_RegisterOfficeRoutes_Settings = getAllSettings(records);
    const friendlyTimeZone: Routes_Office_RegisterOfficeRoutes_FriendlyTimeZone = (settings['time_zone'] === null) ? null : formatFriendlyTimeZone(settings['time_zone'], options['clock'].now());

    response.json({
      companyLogoUrl: getCompanyLogoUrl(records),
      displayLinkActive: hasDisplayToken(records),
      friendlyTimeZone,
      mapConfig: {
        geocoderEnabled: (options['config']['geocoderUrl'] ?? null) !== null,
        tilesEnabled: (options['config']['mapTilesUrl'] ?? null) !== null,
      },
      office: overview['office'],
      settings,
      setupChecklist: getSetupChecklist(records),
    });

    return;
  });

  app.patch('/api/v1/office/location', (request, response) => {
    const records: Routes_Office_RegisterOfficeRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Office_RegisterOfficeRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Office_RegisterOfficeRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Office_RegisterOfficeRoutes_LocationParsed = locationSchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_Office_RegisterOfficeRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const office: Routes_Office_RegisterOfficeRoutes_Office = updateOfficeLocation(records, parsed['data'], {
        actorId: staff['person']['id'],
        actorLabel,
        clock: options['clock'],
      });
      const setupChecklist: Routes_Office_RegisterOfficeRoutes_SetupChecklist = getSetupChecklist(records);

      response.json({
        office,
        setupChecklist,
      });
    } catch (error) {
      const message: Routes_Office_RegisterOfficeRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not save the office location.';

      sendError(response, 400, 'office_location_failed', message);
    }

    return;
  });

  app.get('/api/v1/office/qr-poster', async (request, response) => {
    const records: Routes_Office_RegisterOfficeRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Office_RegisterOfficeRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Office_RegisterOfficeRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    try {
      const settings: Routes_Office_RegisterOfficeRoutes_Settings = getAllSettings(records);

      if (settings['office_qr_mode'] === 'rotating') {
        sendError(response, 409, 'rotating_qr_active', 'Print poster is disabled while rotating QR mode is active. Switch back to static mode or open the live display screen.');

        return;
      }

      const poster: Routes_Office_RegisterOfficeRoutes_Poster = await buildQrPosterInfo(context['baseUrl']);

      response.json({
        ...poster,
        companyLogoUrl: getCompanyLogoUrl(records),
        companyName: settings['company_name'] ?? 'Clockatoo',
      });
    } catch (error) {
      const message: Routes_Office_RegisterOfficeRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not build the QR poster.';

      sendError(response, 400, 'qr_poster_failed', message);
    }

    return;
  });

  app.post('/api/v1/office/display-link', (request, response) => {
    const records: Routes_Office_RegisterOfficeRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Office_RegisterOfficeRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Office_RegisterOfficeRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const actorLabel: Routes_Office_RegisterOfficeRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
    const rotated: Routes_Office_RegisterOfficeRoutes_Message = rotateDisplayToken(records, {
      actorId: staff['person']['id'],
      actorLabel,
      clock: options['clock'],
    })['token'];

    response.status(201).json({
      url: `${context['baseUrl']}/display/qr#token=${rotated}`,
    });

    return;
  });

  app.delete('/api/v1/office/display-link', (request, response) => {
    const records: Routes_Office_RegisterOfficeRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Office_RegisterOfficeRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Office_RegisterOfficeRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const actorLabel: Routes_Office_RegisterOfficeRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;

    revokeDisplayToken(records, {
      actorId: staff['person']['id'],
      actorLabel,
      clock: options['clock'],
    });

    response.json({ revoked: true });

    return;
  });

  app.patch('/api/v1/settings', (request, response) => {
    const records: Routes_Office_RegisterOfficeRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Office_RegisterOfficeRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Office_RegisterOfficeRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Office_RegisterOfficeRoutes_SettingsParsed = settingsPatchSchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    const hasTimeRuleKeys: Routes_Office_RegisterOfficeRoutes_HasTimeRuleKeys = Object.keys(parsed['data']).some((key) => timeRuleSettingKeys.some((ruleKey) => ruleKey === key));

    if (hasTimeRuleKeys === true) {
      sendError(response, 400, 'use_rules_endpoint', 'Schedule time rule changes through Rules so past weeks stay unchanged.');

      return;
    }

    try {
      const actorLabel: Routes_Office_RegisterOfficeRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      let noticeRepublishedVersion: Routes_Office_RegisterOfficeRoutes_RepublishedVersion = undefined;
      const settings: Routes_Office_RegisterOfficeRoutes_Settings = updateSettings(records, parsed['data'], {
        actorId: staff['person']['id'],
        actorLabel,
        clock: options['clock'],
        onNoticeSettingsChanged: (nextSettings) => {
          if (options['onNoticeSettingsChanged'] !== undefined) {
            noticeRepublishedVersion = options.onNoticeSettingsChanged(nextSettings, staff['person']['id'], actorLabel);
          }

          return;
        },
      });
      const friendlyTimeZone: Routes_Office_RegisterOfficeRoutes_FriendlyTimeZone = (settings['time_zone'] === null) ? null : formatFriendlyTimeZone(settings['time_zone'], options['clock'].now());
      const setupChecklist: Routes_Office_RegisterOfficeRoutes_SetupChecklist = getSetupChecklist(records);

      response.json({
        friendlyTimeZone,
        noticeRepublishedVersion: noticeRepublishedVersion ?? null,
        settings,
        setupChecklist,
      });
    } catch (error) {
      const message: Routes_Office_RegisterOfficeRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not save settings.';

      sendError(response, 400, 'settings_update_failed', message);
    }

    return;
  });

  return;
}
