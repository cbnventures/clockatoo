import { z } from 'zod';

import {
  generatePeriodExport,
  getPeriodExportOverview,
} from '../lib/exports.js';
import { sendError } from '../lib/http.js';
import {
  buildRequestContext,
  formatZodIssues,
  mapDomainErrorStatus,
  parsePositiveIntegerId,
  requireStaffRole,
} from '../lib/request-context.js';
import {
  defaultAppSettings,
  getAllSettings,
} from '../lib/settings.js';

import type {
  Routes_Exports_DownloadSchema,
  Routes_Exports_RegisterExportRoutes_ActorLabel,
  Routes_Exports_RegisterExportRoutes_App,
  Routes_Exports_RegisterExportRoutes_Context,
  Routes_Exports_RegisterExportRoutes_Download,
  Routes_Exports_RegisterExportRoutes_Id,
  Routes_Exports_RegisterExportRoutes_Message,
  Routes_Exports_RegisterExportRoutes_Options,
  Routes_Exports_RegisterExportRoutes_Overview,
  Routes_Exports_RegisterExportRoutes_Parsed,
  Routes_Exports_RegisterExportRoutes_Records,
  Routes_Exports_RegisterExportRoutes_Returns,
  Routes_Exports_RegisterExportRoutes_Settings,
  Routes_Exports_RegisterExportRoutes_Staff,
  Routes_Exports_RegisterExportRoutes_Status,
} from '../types/routes/exports.d.ts';

/**
 * Routes - Exports - Download Schema.
 *
 * Strictly validates payroll export download requests so only allowlisted
 * formats, optional payroll presets, and positive person IDs are accepted.
 *
 * @since 1.0.0
 */
const downloadSchema: Routes_Exports_DownloadSchema = z.object({
  format: z.enum([
    'csv_daily',
    'csv_period',
    'csv_workweek',
    'pdf',
    'preset',
    'xlsx',
  ]),
  personId: z.number().int('Enter a number.').positive('Invalid person identifier.').optional(),
  preset: z.enum([
    'adp_run',
    'paychex_flex',
    'quickbooks_payroll',
  ]).optional(),
}).strict();

/**
 * Routes - Exports - Register Export Routes.
 *
 * Mounts Manager and Administrator export settings reads, pay-period export
 * overviews, and CSRF-protected no-store file download endpoints.
 *
 * @param {Routes_Exports_RegisterExportRoutes_App}     app     - App.
 * @param {Routes_Exports_RegisterExportRoutes_Options} options - Options.
 *
 * @returns {Routes_Exports_RegisterExportRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerExportRoutes(app: Routes_Exports_RegisterExportRoutes_App, options: Routes_Exports_RegisterExportRoutes_Options): Routes_Exports_RegisterExportRoutes_Returns {
  app.get('/api/v1/exports/settings', (request, response) => {
    const records: Routes_Exports_RegisterExportRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Exports_RegisterExportRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Exports_RegisterExportRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const settings: Routes_Exports_RegisterExportRoutes_Settings = getAllSettings(records);

    response.json({
      defaults: {
        export_adp_company_code: defaultAppSettings['export_adp_company_code'],
        export_adp_pay_frequency: defaultAppSettings['export_adp_pay_frequency'],
        export_adp_rate_code: defaultAppSettings['export_adp_rate_code'],
        export_code_double_time: defaultAppSettings['export_code_double_time'],
        export_code_holiday: defaultAppSettings['export_code_holiday'],
        export_code_overtime: defaultAppSettings['export_code_overtime'],
        export_code_pto: defaultAppSettings['export_code_pto'],
        export_code_regular: defaultAppSettings['export_code_regular'],
        export_code_sick: defaultAppSettings['export_code_sick'],
        export_csv_date_format: defaultAppSettings['export_csv_date_format'],
        export_hours_format: defaultAppSettings['export_hours_format'],
        export_paychex_client_id: defaultAppSettings['export_paychex_client_id'],
        export_pdf_signature_lines: defaultAppSettings['export_pdf_signature_lines'],
        export_presets: defaultAppSettings['export_presets'],
      },
      settings: {
        export_adp_company_code: settings['export_adp_company_code'],
        export_adp_pay_frequency: settings['export_adp_pay_frequency'],
        export_adp_rate_code: settings['export_adp_rate_code'],
        export_code_double_time: settings['export_code_double_time'],
        export_code_holiday: settings['export_code_holiday'],
        export_code_overtime: settings['export_code_overtime'],
        export_code_pto: settings['export_code_pto'],
        export_code_regular: settings['export_code_regular'],
        export_code_sick: settings['export_code_sick'],
        export_csv_date_format: settings['export_csv_date_format'],
        export_hours_format: settings['export_hours_format'],
        export_paychex_client_id: settings['export_paychex_client_id'],
        export_pdf_signature_lines: settings['export_pdf_signature_lines'],
        export_presets: settings['export_presets'],
      },
    });

    return;
  });

  app.get('/api/v1/periods/:id/exports', (request, response) => {
    const records: Routes_Exports_RegisterExportRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Exports_RegisterExportRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Exports_RegisterExportRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const payPeriodId: Routes_Exports_RegisterExportRoutes_Id = parsePositiveIntegerId(request.params['id']);

    if (payPeriodId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid pay period identifier.');

      return;
    }

    try {
      const overview: Routes_Exports_RegisterExportRoutes_Overview = getPeriodExportOverview(records, payPeriodId, {
        id: staff['person']['id'],
        role: staff['person']['role'],
      }, options['clock']);

      response.json(overview);
    } catch (error) {
      const message: Routes_Exports_RegisterExportRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not load export details.';
      const status: Routes_Exports_RegisterExportRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'exports_overview_failed', message);
    }

    return;
  });

  app.post('/api/v1/periods/:id/exports/download', async (request, response) => {
    const records: Routes_Exports_RegisterExportRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Exports_RegisterExportRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Exports_RegisterExportRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const payPeriodId: Routes_Exports_RegisterExportRoutes_Id = parsePositiveIntegerId(request.params['id']);

    if (payPeriodId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid pay period identifier.');

      return;
    }

    const parsed: Routes_Exports_RegisterExportRoutes_Parsed = downloadSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the export options and try again.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_Exports_RegisterExportRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const result: Routes_Exports_RegisterExportRoutes_Download = await generatePeriodExport(records, {
        format: parsed['data']['format'],
        payPeriodId,
        personId: parsed['data']['personId'],
        preset: parsed['data']['preset'],
      }, {
        actorId: staff['person']['id'],
        actorLabel,
        actorRole: staff['person']['role'],
        clock: options['clock'],
        configDirectory: options['config']['configDirectory'],
      });

      response.set({
        'Cache-Control': 'no-store',
        'Content-Disposition': `attachment; filename="${result['fileName']}"`,
        'Content-Type': result['contentType'],
        'Pragma': 'no-cache',
        'X-Clockatoo-Export-Draft': (result['isDraft'] === true) ? 'true' : 'false',
        'X-Clockatoo-Export-Id': String(result['exportId']),
        'X-Clockatoo-Export-Revision': String(result['revision']),
        'X-Clockatoo-Export-Sha256': result['fileSha256'],
        'X-Content-Type-Options': 'nosniff',
      });

      response.status(200).send(result['content']);
    } catch (error) {
      const message: Routes_Exports_RegisterExportRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not build this export.';
      const status: Routes_Exports_RegisterExportRoutes_Status = mapDomainErrorStatus(message);

      sendError(response, status, 'export_download_failed', message);
    }

    return;
  });

  return;
}
