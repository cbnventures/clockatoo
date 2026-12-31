import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';

import { searchAddress } from '../adapters/geocoder.js';
import { fetchMapTile } from '../adapters/map-tiles.js';
import {
  resolveClientAddress,
  toRateLimitKey,
} from '../lib/client-ip.js';
import { sendError } from '../lib/http.js';
import {
  buildRequestContext,
  formatZodIssues,
  parseSafeQuery,
  requireStaffRole,
} from '../lib/request-context.js';

import type { Adapters_Geocoder_SearchResult } from '../types/adapters/geocoder.d.ts';
import type { Adapters_MapTiles_FetchResult } from '../types/adapters/map-tiles.d.ts';
import type {
  Routes_OfficeMap_GeocodeSchema,
  Routes_OfficeMap_Register_App,
  Routes_OfficeMap_Register_Context,
  Routes_OfficeMap_Register_GeocodeParsed,
  Routes_OfficeMap_Register_Limiter,
  Routes_OfficeMap_Register_NullableString,
  Routes_OfficeMap_Register_Number,
  Routes_OfficeMap_Register_Options,
  Routes_OfficeMap_Register_Resolved,
  Routes_OfficeMap_Register_Returns,
  Routes_OfficeMap_Register_Staff,
} from '../types/routes/office-map.d.ts';

/**
 * Routes - Office Map - Geocode Query Schema.
 *
 * Validates the address query string passed to the admin-only
 * /api/v1/office/map/geocode proxy endpoint.
 *
 * @since 1.0.0
 */
const geocodeQuerySchema: Routes_OfficeMap_GeocodeSchema = z.object({
  q: z.string().trim().min(2, 'Enter at least 2 characters.').max(200),
}).strict();

/**
 * Routes - Office Map - Register Office Map Routes.
 *
 * Mounts admin-only, rate-limited same-origin proxy endpoints for raster map
 * tiles and address geocoding so the browser keeps strict default-src 'self'.
 *
 * @param {Routes_OfficeMap_Register_App}     app     - App.
 * @param {Routes_OfficeMap_Register_Options} options - Options.
 *
 * @returns {Routes_OfficeMap_Register_Returns}
 *
 * @since 1.0.0
 */
export function registerOfficeMapRoutes(app: Routes_OfficeMap_Register_App, options: Routes_OfficeMap_Register_Options): Routes_OfficeMap_Register_Returns {
  const mapTileLimiter: Routes_OfficeMap_Register_Limiter = rateLimit({
    handler: (_request, response) => {
      sendError(response, 429, 'rate_limited', 'Too many map tile requests. Wait a moment and try again.');

      return;
    },
    keyGenerator: (request) => {
      const resolved: Routes_OfficeMap_Register_Resolved = resolveClientAddress(
        request.socket.remoteAddress,
        request.headers,
        options['config']['trustedProxies'],
        options['config']['clientIpHeader'],
      );

      return toRateLimitKey(resolved['address']);
    },
    legacyHeaders: false,
    limit: 600,
    standardHeaders: false,
    validate: false,
    windowMs: 15 * 60 * 1000,
  });
  const geocodeLimiter: Routes_OfficeMap_Register_Limiter = rateLimit({
    handler: (_request, response) => {
      sendError(response, 429, 'rate_limited', 'Too many address searches. Wait a moment and try again.');

      return;
    },
    keyGenerator: (request) => {
      const resolved: Routes_OfficeMap_Register_Resolved = resolveClientAddress(
        request.socket.remoteAddress,
        request.headers,
        options['config']['trustedProxies'],
        options['config']['clientIpHeader'],
      );

      return toRateLimitKey(resolved['address']);
    },
    legacyHeaders: false,
    limit: 60,
    standardHeaders: false,
    validate: false,
    windowMs: 15 * 60 * 1000,
  });

  app.get('/api/v1/office/map/tiles/:z/:x/:y', mapTileLimiter, async (request, response) => {
    const context: Routes_OfficeMap_Register_Context = buildRequestContext(request, options);
    const staff: Routes_OfficeMap_Register_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const templateUrl: Routes_OfficeMap_Register_NullableString = options['config']['mapTilesUrl'] ?? null;

    if (templateUrl === null) {
      sendError(response, 503, 'map_tiles_disabled', 'Map tiles are disabled on this server.');

      return;
    }

    const tileZ: Routes_OfficeMap_Register_Number = Number(request.params['z']);
    const tileX: Routes_OfficeMap_Register_Number = Number(request.params['x']);
    const tileY: Routes_OfficeMap_Register_Number = Number(request.params['y']);
    const result: Adapters_MapTiles_FetchResult = await fetchMapTile(templateUrl, tileZ, tileX, tileY);

    if (
      result['ok'] === false
      || result['buffer'] === undefined
      || result['contentType'] === undefined
    ) {
      sendError(response, result['status'], 'map_tile_unavailable', result['error'] ?? 'Could not load map tile.');

      return;
    }

    response.setHeader('Cache-Control', 'private, max-age=3600');

    response.setHeader('Content-Type', result['contentType']);

    response.setHeader('X-Content-Type-Options', 'nosniff');

    response.status(200).send(result['buffer']);

    return;
  });

  app.get('/api/v1/office/map/geocode', geocodeLimiter, async (request, response) => {
    const context: Routes_OfficeMap_Register_Context = buildRequestContext(request, options);
    const staff: Routes_OfficeMap_Register_Staff = requireStaffRole(context, response, ['admin']);

    if (staff === undefined) {
      return;
    }

    const geocoderUrl: Routes_OfficeMap_Register_NullableString = options['config']['geocoderUrl'] ?? null;

    if (geocoderUrl === null) {
      sendError(response, 503, 'geocoder_disabled', 'Address search is disabled on this server.');

      return;
    }

    const parsed: Routes_OfficeMap_Register_GeocodeParsed = parseSafeQuery(request.query, geocodeQuerySchema);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Enter an address to search.', formatZodIssues(parsed['error']));

      return;
    }

    const result: Adapters_Geocoder_SearchResult = await searchAddress(geocoderUrl, parsed['data']['q']);

    if (result['ok'] === false) {
      sendError(response, result['status'], 'geocode_failed', result['error'] ?? 'Could not search for that address.');

      return;
    }

    response.json({ results: result['results'] });

    return;
  });

  return;
}
