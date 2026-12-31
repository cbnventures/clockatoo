import { z } from 'zod';

import {
  readCompanyLogoFile,
  removeCompanyLogo,
  saveCompanyLogo,
  validateCompanyLogoBuffer,
} from '../lib/branding.js';
import { sendError } from '../lib/http.js';
import {
  buildRequestContext,
  parseSafeQuery,
  requireStaffRole,
} from '../lib/request-context.js';

import type {
  Routes_Branding_LogoQuerySchema,
  Routes_Branding_Register_ActorLabel,
  Routes_Branding_Register_App,
  Routes_Branding_Register_Buffer,
  Routes_Branding_Register_Context,
  Routes_Branding_Register_LogoFile,
  Routes_Branding_Register_MaybeString,
  Routes_Branding_Register_Options,
  Routes_Branding_Register_QueryParsed,
  Routes_Branding_Register_Records,
  Routes_Branding_Register_Returns,
  Routes_Branding_Register_SavedLogo,
  Routes_Branding_Register_Staff,
  Routes_Branding_Register_String,
  Routes_Branding_Register_ValidationResult,
} from '../types/routes/branding.d.ts';

/**
 * Routes - Branding - Logo Query Schema.
 *
 * Validates the optional version cache-buster query parameter on
 * GET /api/v1/branding/logo.
 *
 * @since 1.0.0
 */
const logoQuerySchema: Routes_Branding_LogoQuerySchema = z.object({
  v: z.string().trim().max(32).optional(),
}).strict();

/**
 * Routes - Branding - Register Branding Routes.
 *
 * Mounts admin-only company logo upload/removal endpoints and the public
 * versioned logo asset endpoint with strict content-type and CSP headers.
 *
 * @param {Routes_Branding_Register_App}     app     - App.
 * @param {Routes_Branding_Register_Options} options - Options.
 *
 * @returns {Routes_Branding_Register_Returns}
 *
 * @since 1.0.0
 */
export function registerBrandingRoutes(app: Routes_Branding_Register_App, options: Routes_Branding_Register_Options): Routes_Branding_Register_Returns {
  app.put('/api/v1/settings/logo', (request, response) => {
    const records: Routes_Branding_Register_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Branding_Register_Context = buildRequestContext(request, options);
    const staff: Routes_Branding_Register_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    if (Buffer.isBuffer(request.body) === false) {
      sendError(response, 400, 'invalid_logo', 'Upload a PNG, JPEG, or WebP image file.');

      return;
    }

    const buffer: Routes_Branding_Register_Buffer = request.body;
    const validated: Routes_Branding_Register_ValidationResult = validateCompanyLogoBuffer(buffer);

    if (validated['valid'] === false) {
      sendError(response, 400, 'invalid_logo', validated['error'] ?? 'Upload a PNG, JPEG, or WebP image file.');

      return;
    }

    const actorLabel: Routes_Branding_Register_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;
    const saved: Routes_Branding_Register_SavedLogo = saveCompanyLogo(records, options['config']['configDirectory'], buffer, {
      actorId: staff['person']['id'],
      actorLabel,
      clock: options['clock'],
    });

    response.json({
      companyLogoUrl: saved['url'],
      mimeType: saved['mimeType'],
      version: saved['version'],
    });

    return;
  });

  app.delete('/api/v1/settings/logo', (request, response) => {
    const records: Routes_Branding_Register_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Branding_Register_Context = buildRequestContext(request, options);
    const staff: Routes_Branding_Register_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const actorLabel: Routes_Branding_Register_ActorLabel = `${staff['person']['displayName']} (${staff['person']['role']})`;

    removeCompanyLogo(records, options['config']['configDirectory'], {
      actorId: staff['person']['id'],
      actorLabel,
      clock: options['clock'],
    });

    response.json({ companyLogoUrl: null });

    return;
  });

  app.get('/api/v1/branding/logo', (request, response) => {
    const records: Routes_Branding_Register_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const logoFile: Routes_Branding_Register_LogoFile = readCompanyLogoFile(records, options['config']['configDirectory']);

    if (logoFile === null) {
      sendError(response, 404, 'logo_not_found', 'No company logo is configured.');

      return;
    }

    const queryParsed: Routes_Branding_Register_QueryParsed = parseSafeQuery(request.query, logoQuerySchema);
    const requestedVersion: Routes_Branding_Register_MaybeString = (queryParsed['success'] === true) ? queryParsed['data']['v'] : undefined;
    const etag: Routes_Branding_Register_String = `"${logoFile['version']}"`;
    const ifNoneMatch: Routes_Branding_Register_MaybeString = request.get('If-None-Match');

    response.setHeader('Content-Disposition', 'inline');

    response.setHeader('Content-Security-Policy', 'default-src \'none\'');

    response.setHeader('ETag', etag);

    response.setHeader('X-Content-Type-Options', 'nosniff');

    if (requestedVersion === logoFile['version']) {
      response.removeHeader('Pragma');

      response.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else {
      response.setHeader('Cache-Control', 'no-cache');
    }

    if (ifNoneMatch !== undefined && ifNoneMatch.trim() === etag) {
      response.status(304).end();

      return;
    }

    response.setHeader('Content-Type', logoFile['mimeType']);

    response.status(200).send(logoFile['buffer']);

    return;
  });

  return;
}
