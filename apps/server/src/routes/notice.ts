import { z } from 'zod';

import { sendError } from '../lib/http.js';
import {
  acknowledgeNotice,
  adminNotLegalAdviceBanner,
  defaultNoticeTemplateMarkdown,
  getLatestNoticeVersion,
  hasPersonAcknowledgedNotice,
  listNoticeAcknowledgments,
  listNoticeVersions,
  publishStaffNotice,
  renderStaffNotice,
} from '../lib/notice.js';
import {
  buildRequestContext,
  formatZodIssues,
  requireStaffRole,
} from '../lib/request-context.js';
import {
  getAllSettings,
  getSetupChecklist,
  updateSettings,
} from '../lib/settings.js';

import type {
  Routes_Notice_AcknowledgeSchema,
  Routes_Notice_PublishSchema,
  Routes_Notice_RegisterNoticeRoutes_Ack,
  Routes_Notice_RegisterNoticeRoutes_Acknowledged,
  Routes_Notice_RegisterNoticeRoutes_Acknowledgments,
  Routes_Notice_RegisterNoticeRoutes_AckParsed,
  Routes_Notice_RegisterNoticeRoutes_ActorLabel,
  Routes_Notice_RegisterNoticeRoutes_App,
  Routes_Notice_RegisterNoticeRoutes_Context,
  Routes_Notice_RegisterNoticeRoutes_DeviceId,
  Routes_Notice_RegisterNoticeRoutes_Instance,
  Routes_Notice_RegisterNoticeRoutes_Latest,
  Routes_Notice_RegisterNoticeRoutes_Message,
  Routes_Notice_RegisterNoticeRoutes_Options,
  Routes_Notice_RegisterNoticeRoutes_PersonId,
  Routes_Notice_RegisterNoticeRoutes_Preview,
  Routes_Notice_RegisterNoticeRoutes_Published,
  Routes_Notice_RegisterNoticeRoutes_PublishParsed,
  Routes_Notice_RegisterNoticeRoutes_Records,
  Routes_Notice_RegisterNoticeRoutes_Returns,
  Routes_Notice_RegisterNoticeRoutes_Settings,
  Routes_Notice_RegisterNoticeRoutes_SetupChecklist,
  Routes_Notice_RegisterNoticeRoutes_Staff,
  Routes_Notice_RegisterNoticeRoutes_Versions,
} from '../types/routes/notice.d.ts';

/**
 * Routes - Notice - Acknowledge Schema.
 *
 * Validates the published staff notice version number submitted when an
 * employee taps "I've read this".
 *
 * @since 1.0.0
 */
const acknowledgeSchema: Routes_Notice_AcknowledgeSchema = z.object({
  version: z.string().uuid('Invalid notice version.'),
});

/**
 * Routes - Notice - Publish Schema.
 *
 * Validates an optional custom template body submitted alongside an Admin
 * publish request.
 *
 * @since 1.0.0
 */
const publishSchema: Routes_Notice_PublishSchema = z.object({
  templateMarkdown: z.string().trim().min(1).max(20000).nullable().optional(),
});

/**
 * Routes - Notice - Register Notice Routes.
 *
 * Mounts staff-facing notice retrieval and acknowledgment routes alongside the
 * Admin editor preview, publish, version list, and acknowledgment table routes.
 *
 * @param {Routes_Notice_RegisterNoticeRoutes_App}     app     - App.
 * @param {Routes_Notice_RegisterNoticeRoutes_Options} options - Options.
 *
 * @returns {Routes_Notice_RegisterNoticeRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerNoticeRoutes(app: Routes_Notice_RegisterNoticeRoutes_App, options: Routes_Notice_RegisterNoticeRoutes_Options): Routes_Notice_RegisterNoticeRoutes_Returns {
  app.get('/api/v1/notice/current', (request, response) => {
    const records: Routes_Notice_RegisterNoticeRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Notice_RegisterNoticeRoutes_Context = buildRequestContext(request, options);

    if (context['device'] === undefined && context['staff'] === undefined) {
      sendError(response, 401, 'sign_in_required', 'Sign in to view the staff notice.');

      return;
    }

    const settings: Routes_Notice_RegisterNoticeRoutes_Settings = getAllSettings(records);
    const latest: Routes_Notice_RegisterNoticeRoutes_Latest = getLatestNoticeVersion(records);

    if (latest === null) {
      response.json({
        notice: null,
        noticeAckRequired: settings['notice_ack_required'],
      });

      return;
    }

    const acknowledged: Routes_Notice_RegisterNoticeRoutes_Acknowledged = (context['device'] !== undefined) ? hasPersonAcknowledgedNotice(records, context['device']['person']['id'], latest['version']) : false;

    response.json({
      notice: {
        acknowledged,
        bodyMarkdown: latest['bodyMarkdown'],
        publishedAt: latest['publishedAt'],
        version: latest['version'],
      },
      noticeAckRequired: settings['notice_ack_required'],
    });

    return;
  });

  app.post('/api/v1/notice/acknowledge', (request, response) => {
    const records: Routes_Notice_RegisterNoticeRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Notice_RegisterNoticeRoutes_Context = buildRequestContext(request, options);
    const personId: Routes_Notice_RegisterNoticeRoutes_PersonId = (context['device'] !== undefined) ? context['device']['person']['id'] : undefined;
    const deviceId: Routes_Notice_RegisterNoticeRoutes_DeviceId = (context['device'] !== undefined) ? context['device']['deviceId'] : undefined;

    if (personId === undefined) {
      sendError(response, 401, 'sign_in_required', 'Sign in to acknowledge the staff notice.');

      return;
    }

    const parsed: Routes_Notice_RegisterNoticeRoutes_AckParsed = acknowledgeSchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const ack: Routes_Notice_RegisterNoticeRoutes_Ack = acknowledgeNotice(records, {
        deviceId,
        personId,
        version: parsed['data']['version'],
      }, options['clock']);

      response.json({
        acknowledged: true,
        acknowledgedAt: ack['acknowledgedAt'],
        version: ack['version'],
      });
    } catch (error) {
      const message: Routes_Notice_RegisterNoticeRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not save your acknowledgment.';

      sendError(response, 400, 'notice_acknowledge_failed', message);
    }

    return;
  });

  app.get('/api/v1/notice/admin', (request, response) => {
    const records: Routes_Notice_RegisterNoticeRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Notice_RegisterNoticeRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Notice_RegisterNoticeRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const settings: Routes_Notice_RegisterNoticeRoutes_Settings = getAllSettings(records);
    const instance: Routes_Notice_RegisterNoticeRoutes_Instance = records.get(
      'SELECT json_extract(value_json, \'$\') AS id FROM settings WHERE key = \'staff_notice_instance_id\';',
      [],
    );

    if (instance === undefined || typeof instance['id'] !== 'string') {
      sendError(response, 503, 'notice_instance_unavailable', 'Could not load staff notice settings.');

      return;
    }

    const preview: Routes_Notice_RegisterNoticeRoutes_Preview = renderStaffNotice(records, options['evidence'], { clock: options['clock'] });
    const latest: Routes_Notice_RegisterNoticeRoutes_Latest = getLatestNoticeVersion(records);
    const versions: Routes_Notice_RegisterNoticeRoutes_Versions = listNoticeVersions(records);
    const acknowledgments: Routes_Notice_RegisterNoticeRoutes_Acknowledgments = listNoticeAcknowledgments(records);

    response.json({
      acknowledgments,
      adminBanner: adminNotLegalAdviceBanner,
      defaultTemplateMarkdown: defaultNoticeTemplateMarkdown,
      instanceId: instance['id'],
      latestVersion: latest,
      preview,
      settings: {
        away_clock_in_enabled: settings['away_clock_in_enabled'],
        company_name: settings['company_name'],
        location_retention_days: settings['location_retention_days'],
        notice_ack_required: settings['notice_ack_required'],
        notice_backup_option: settings['notice_backup_option'],
        notice_backup_rolling_days: settings['notice_backup_rolling_days'],
        notice_fallback_device_info: settings['notice_fallback_device_info'],
        notice_network_provider: settings['notice_network_provider'],
        notice_template_markdown: settings['notice_template_markdown'],
        photo_retention_days: settings['photo_retention_days'],
        privacy_contact: settings['privacy_contact'],
        records_retention_years: settings['records_retention_years'],
        refused_log_retention_days: settings['refused_log_retention_days'],
        require_location: settings['require_location'],
        require_photo: settings['require_photo'],
        review_extra_days: settings['review_extra_days'],
        shared_office_devices_enabled: settings['shared_office_devices_enabled'],
        time_zone: settings['time_zone'],
        timesheet_contact: settings['timesheet_contact'],
        view_log_retention_days: settings['view_log_retention_days'],
      },
      templateMarkdown: settings['notice_template_markdown'] ?? defaultNoticeTemplateMarkdown,
      versions,
    });

    return;
  });

  app.post('/api/v1/notice/publish', (request, response) => {
    const records: Routes_Notice_RegisterNoticeRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Notice_RegisterNoticeRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Notice_RegisterNoticeRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Notice_RegisterNoticeRoutes_PublishParsed = publishSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_Notice_RegisterNoticeRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;

      if (parsed['data']['templateMarkdown'] !== undefined) {
        updateSettings(records, { notice_template_markdown: parsed['data']['templateMarkdown'] }, {
          actorId: staff['person']['id'],
          actorLabel,
          clock: options['clock'],
        });
      }

      const version: Routes_Notice_RegisterNoticeRoutes_Published = publishStaffNotice(records, options['evidence'], {
        actorId: staff['person']['id'],
        actorLabel,
        clock: options['clock'],
      });
      const setupChecklist: Routes_Notice_RegisterNoticeRoutes_SetupChecklist = getSetupChecklist(records);

      response.status(201).json({
        setupChecklist,
        version,
      });
    } catch (error) {
      const message: Routes_Notice_RegisterNoticeRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not publish the staff notice.';

      sendError(response, 400, 'notice_publish_failed', message);
    }

    return;
  });

  return;
}
