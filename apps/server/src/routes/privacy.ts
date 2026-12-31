import { z } from 'zod';

import { sendError } from '../lib/http.js';
import {
  deletePersonEvidenceNow,
  exportPersonEvidenceArchive,
  getActiveLegalHoldScope,
  liftLegalHold,
  listLegalHolds,
  placeLegalHold,
  previewRetentionDeletion,
} from '../lib/privacy.js';
import {
  buildRequestContext,
  formatZodIssues,
  parsePositiveIntegerId,
  requireStaffRole,
} from '../lib/request-context.js';
import {
  defaultAppSettings,
  getAllSettings,
} from '../lib/settings.js';

import type {
  Routes_Privacy_ClassifyDomainError_Error,
  Routes_Privacy_ClassifyDomainError_Fallback,
  Routes_Privacy_ClassifyDomainError_RawMessage,
  Routes_Privacy_ClassifyDomainError_Returns,
  Routes_Privacy_ExportEvidenceSchema,
  Routes_Privacy_LiftHoldSchema,
  Routes_Privacy_PlaceHoldSchema,
  Routes_Privacy_RegisterPrivacyRoutes_ActorLabel,
  Routes_Privacy_RegisterPrivacyRoutes_App,
  Routes_Privacy_RegisterPrivacyRoutes_Archive,
  Routes_Privacy_RegisterPrivacyRoutes_Classified,
  Routes_Privacy_RegisterPrivacyRoutes_Context,
  Routes_Privacy_RegisterPrivacyRoutes_DeleteResult,
  Routes_Privacy_RegisterPrivacyRoutes_ExportParsed,
  Routes_Privacy_RegisterPrivacyRoutes_Hold,
  Routes_Privacy_RegisterPrivacyRoutes_HoldId,
  Routes_Privacy_RegisterPrivacyRoutes_Holds,
  Routes_Privacy_RegisterPrivacyRoutes_HoldScope,
  Routes_Privacy_RegisterPrivacyRoutes_LiftParsed,
  Routes_Privacy_RegisterPrivacyRoutes_Options,
  Routes_Privacy_RegisterPrivacyRoutes_PersonId,
  Routes_Privacy_RegisterPrivacyRoutes_PlaceParsed,
  Routes_Privacy_RegisterPrivacyRoutes_Preview,
  Routes_Privacy_RegisterPrivacyRoutes_PreviewParsed,
  Routes_Privacy_RegisterPrivacyRoutes_Records,
  Routes_Privacy_RegisterPrivacyRoutes_Returns,
  Routes_Privacy_RegisterPrivacyRoutes_Settings,
  Routes_Privacy_RegisterPrivacyRoutes_Staff,
  Routes_Privacy_RetentionPreviewSchema,
} from '../types/routes/privacy.d.ts';

/**
 * Routes - Privacy - Retention Preview Schema.
 *
 * Validates proposed retention day values before computing how many photos,
 * locations, refused punches, and view logs the next cleanup would delete.
 *
 * @since 1.0.0
 */
const retentionPreviewSchema: Routes_Privacy_RetentionPreviewSchema = z.object({
  location_retention_days: z.number().int().min(1).max(365).optional(),
  photo_retention_days: z.number().int().min(1).max(365).optional(),
  refused_log_retention_days: z.number().int().min(30).max(365).optional(),
  review_extra_days: z.number().int().min(0).max(90).optional(),
  view_log_retention_days: z.number().int().min(90).max(1460).optional(),
}).strict();

/**
 * Routes - Privacy - Place Hold Schema.
 *
 * Validates administrator requests to place an organization-wide or
 * per-person legal hold with a required written reason.
 *
 * @since 1.0.0
 */
const placeHoldSchema: Routes_Privacy_PlaceHoldSchema = z.object({
  personId: z.number().int().positive().nullable().optional(),
  reason: z.string().trim().min(1, 'Fill in this field.').max(500),
  scope: z.enum([
    'everyone',
    'person',
  ]),
}).strict();

/**
 * Routes - Privacy - Lift Hold Schema.
 *
 * Validates administrator requests to lift an active legal hold with a
 * required written reason.
 *
 * @since 1.0.0
 */
const liftHoldSchema: Routes_Privacy_LiftHoldSchema = z.object({
  reason: z.string().trim().min(1, 'Fill in this field.').max(500),
}).strict();

/**
 * Routes - Privacy - Export Evidence Schema.
 *
 * Validates administrator requests to export one person's photos and
 * locations for an access request, requiring a logged reason in the body.
 *
 * @since 1.0.0
 */
const exportEvidenceSchema: Routes_Privacy_ExportEvidenceSchema = z.object({
  reason: z.string().trim().min(1, 'Fill in this field.').max(500),
}).strict();

/**
 * Routes - Privacy - Register Privacy Routes.
 *
 * Mounts retention overview, delete-preview, legal hold placement and
 * lifting, and Admin one-person evidence deletion and ZIP export routes.
 *
 * @param {Routes_Privacy_RegisterPrivacyRoutes_App}     app     - App.
 * @param {Routes_Privacy_RegisterPrivacyRoutes_Options} options - Options.
 *
 * @returns {Routes_Privacy_RegisterPrivacyRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerPrivacyRoutes(app: Routes_Privacy_RegisterPrivacyRoutes_App, options: Routes_Privacy_RegisterPrivacyRoutes_Options): Routes_Privacy_RegisterPrivacyRoutes_Returns {
  app.get('/api/v1/privacy', (request, response) => {
    const records: Routes_Privacy_RegisterPrivacyRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Privacy_RegisterPrivacyRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Privacy_RegisterPrivacyRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const settings: Routes_Privacy_RegisterPrivacyRoutes_Settings = getAllSettings(records);
    const holdScope: Routes_Privacy_RegisterPrivacyRoutes_HoldScope = getActiveLegalHoldScope(records);
    const holds: Routes_Privacy_RegisterPrivacyRoutes_Holds = listLegalHolds(records, options['config']['heldDirectory']);

    response.json({
      activeHoldCount: holdScope['activeCount'],
      defaults: {
        location_retention_days: defaultAppSettings['location_retention_days'],
        photo_retention_days: defaultAppSettings['photo_retention_days'],
        records_retention_years: defaultAppSettings['records_retention_years'],
        refused_log_retention_days: defaultAppSettings['refused_log_retention_days'],
        require_location: defaultAppSettings['require_location'],
        require_photo: defaultAppSettings['require_photo'],
        review_extra_days: defaultAppSettings['review_extra_days'],
        view_log_retention_days: defaultAppSettings['view_log_retention_days'],
      },
      holdEveryone: holdScope['holdEveryone'],
      holds,
      settings: {
        location_retention_days: settings['location_retention_days'],
        photo_retention_days: settings['photo_retention_days'],
        records_retention_years: settings['records_retention_years'],
        refused_log_retention_days: settings['refused_log_retention_days'],
        require_location: settings['require_location'],
        require_photo: settings['require_photo'],
        review_extra_days: settings['review_extra_days'],
        view_log_retention_days: settings['view_log_retention_days'],
      },
    });

    return;
  });

  app.post('/api/v1/privacy/retention-preview', (request, response) => {
    const records: Routes_Privacy_RegisterPrivacyRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Privacy_RegisterPrivacyRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Privacy_RegisterPrivacyRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Privacy_RegisterPrivacyRoutes_PreviewParsed = retentionPreviewSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    const current: Routes_Privacy_RegisterPrivacyRoutes_Settings = getAllSettings(records);
    const preview: Routes_Privacy_RegisterPrivacyRoutes_Preview = previewRetentionDeletion(
      records,
      options['evidence'],
      {
        ...current,
        location_retention_days: parsed['data']['location_retention_days'] ?? current['location_retention_days'],
        photo_retention_days: parsed['data']['photo_retention_days'] ?? current['photo_retention_days'],
        refused_log_retention_days: parsed['data']['refused_log_retention_days'] ?? current['refused_log_retention_days'],
        review_extra_days: parsed['data']['review_extra_days'] ?? current['review_extra_days'],
        view_log_retention_days: parsed['data']['view_log_retention_days'] ?? current['view_log_retention_days'],
      },
      options['clock'],
    );

    response.json(preview);

    return;
  });

  app.post('/api/v1/privacy/legal-holds', (request, response) => {
    const records: Routes_Privacy_RegisterPrivacyRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Privacy_RegisterPrivacyRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Privacy_RegisterPrivacyRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Privacy_RegisterPrivacyRoutes_PlaceParsed = placeHoldSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_Privacy_RegisterPrivacyRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const hold: Routes_Privacy_RegisterPrivacyRoutes_Hold = placeLegalHold(records, options['evidence'], parsed['data'], {
        actorId: staff['person']['id'],
        actorLabel,
        clock: options['clock'],
        heldDirectory: options['config']['heldDirectory'],
      });
      const holds: Routes_Privacy_RegisterPrivacyRoutes_Holds = listLegalHolds(records, options['config']['heldDirectory']);

      response.status(201).json({
        hold,
        holds,
      });
    } catch (error) {
      const classified: Routes_Privacy_RegisterPrivacyRoutes_Classified = classifyDomainError(error, 'Could not place legal hold.');

      sendError(response, classified['status'], 'legal_hold_failed', classified['message']);
    }

    return;
  });

  app.post('/api/v1/privacy/legal-holds/:id/lift', (request, response) => {
    const records: Routes_Privacy_RegisterPrivacyRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Privacy_RegisterPrivacyRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Privacy_RegisterPrivacyRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const holdId: Routes_Privacy_RegisterPrivacyRoutes_HoldId = parsePositiveIntegerId(request.params['id']);

    if (holdId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid legal hold identifier.');

      return;
    }

    const parsed: Routes_Privacy_RegisterPrivacyRoutes_LiftParsed = liftHoldSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_Privacy_RegisterPrivacyRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const hold: Routes_Privacy_RegisterPrivacyRoutes_Hold = liftLegalHold(records, holdId, parsed['data']['reason'], {
        actorId: staff['person']['id'],
        actorLabel,
        clock: options['clock'],
        heldDirectory: options['config']['heldDirectory'],
      });
      const holds: Routes_Privacy_RegisterPrivacyRoutes_Holds = listLegalHolds(records, options['config']['heldDirectory']);

      response.json({
        hold,
        holds,
      });
    } catch (error) {
      const classified: Routes_Privacy_RegisterPrivacyRoutes_Classified = classifyDomainError(error, 'Could not lift legal hold.');

      sendError(response, classified['status'], 'legal_hold_lift_failed', classified['message']);
    }

    return;
  });

  app.post('/api/v1/people/:id/delete-evidence', (request, response) => {
    const records: Routes_Privacy_RegisterPrivacyRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Privacy_RegisterPrivacyRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Privacy_RegisterPrivacyRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const personId: Routes_Privacy_RegisterPrivacyRoutes_PersonId = parsePositiveIntegerId(request.params['id']);

    if (personId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid person identifier.');

      return;
    }

    try {
      const actorLabel: Routes_Privacy_RegisterPrivacyRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const result: Routes_Privacy_RegisterPrivacyRoutes_DeleteResult = deletePersonEvidenceNow(records, options['evidence'], personId, {
        actorId: staff['person']['id'],
        actorLabel,
        clock: options['clock'],
      });

      response.json(result);
    } catch (error) {
      const classified: Routes_Privacy_RegisterPrivacyRoutes_Classified = classifyDomainError(error, 'Could not delete photos and locations.');

      sendError(response, classified['status'], 'evidence_delete_failed', classified['message']);
    }

    return;
  });

  app.post('/api/v1/people/:id/export-evidence', (request, response) => {
    const records: Routes_Privacy_RegisterPrivacyRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Privacy_RegisterPrivacyRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Privacy_RegisterPrivacyRoutes_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const personId: Routes_Privacy_RegisterPrivacyRoutes_PersonId = parsePositiveIntegerId(request.params['id']);

    if (personId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid person identifier.');

      return;
    }

    const parsed: Routes_Privacy_RegisterPrivacyRoutes_ExportParsed = exportEvidenceSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const actorLabel: Routes_Privacy_RegisterPrivacyRoutes_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
      const archive: Routes_Privacy_RegisterPrivacyRoutes_Archive = exportPersonEvidenceArchive(records, options['evidence'], personId, parsed['data']['reason'], {
        actorId: staff['person']['id'],
        actorLabel,
        clock: options['clock'],
      });

      response.set({
        'Cache-Control': 'no-store',
        'Content-Disposition': `attachment; filename="${archive['fileName']}"`,
        'Content-Type': archive['contentType'],
        'Pragma': 'no-cache',
        'X-Clockatoo-Location-Count': String(archive['locationCount']),
        'X-Clockatoo-Photo-Count': String(archive['photoCount']),
        'X-Content-Type-Options': 'nosniff',
      });

      response.status(200).send(archive['buffer']);
    } catch (error) {
      const classified: Routes_Privacy_RegisterPrivacyRoutes_Classified = classifyDomainError(error, 'Could not export photos and locations.');

      sendError(response, classified['status'], 'evidence_export_failed', classified['message']);
    }

    return;
  });

  return;
}

/**
 * Routes - Privacy - Classify Domain Error.
 *
 * Maps known domain validation and conflict errors to safe HTTP 4xx responses
 * while hiding internal filesystem or SQLite errors behind a generic 500.
 *
 * @param {Routes_Privacy_ClassifyDomainError_Error}    error    - Error.
 * @param {Routes_Privacy_ClassifyDomainError_Fallback} fallback - Fallback.
 *
 * @returns {Routes_Privacy_ClassifyDomainError_Returns}
 *
 * @since 1.0.0
 */
function classifyDomainError(error: Routes_Privacy_ClassifyDomainError_Error, fallback: Routes_Privacy_ClassifyDomainError_Fallback): Routes_Privacy_ClassifyDomainError_Returns {
  const rawMessage: Routes_Privacy_ClassifyDomainError_RawMessage = (error instanceof Error) ? error['message'] : '';

  if (rawMessage === 'Person not found.' || rawMessage === 'Legal hold not found.') {
    return {
      message: rawMessage,
      status: 404,
    };
  }

  if (rawMessage === 'Cannot delete photos and locations while a legal hold covers this person.') {
    return {
      message: rawMessage,
      status: 409,
    };
  }

  if (
    rawMessage === 'This legal hold is already lifted.'
    || rawMessage === 'Choose a person for a person-scoped legal hold.'
    || rawMessage.startsWith('Enter a reason ') === true
  ) {
    return {
      message: rawMessage,
      status: 400,
    };
  }

  return {
    message: fallback,
    status: 500,
  };
}
