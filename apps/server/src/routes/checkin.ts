import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';

import { fetchMapTile } from '../adapters/map-tiles.js';
import { getCompanyLogoUrl } from '../lib/branding.js';
import {
  authenticateCheckinToken,
  consumeCheckinSession,
  getOrCreateSharedOfficeDevice,
  verifyStaffPin,
} from '../lib/checkin.js';
import {
  resolveClientAddress,
  toRateLimitKey,
} from '../lib/client-ip.js';
import {
  buildCookie,
  cookieNames,
  parseCookies,
  sendError,
} from '../lib/http.js';
import { isOfficeMapTile } from '../lib/map-position.js';
import { acknowledgeNotice } from '../lib/notice.js';
import { getOrCreatePrimaryOffice, getPrimaryOffice } from '../lib/office.js';
import { generateToken } from '../lib/password.js';
import { getPersonById } from '../lib/people.js';
import {
  getClockStatusForPerson,
  logRefusedPunch,
  submitPunch,
} from '../lib/punches.js';
import {
  buildRequestContext,
  formatZodIssues,
  parseSafeQuery,
} from '../lib/request-context.js';
import { verifyRotatingQrToken } from '../lib/rotating-qr.js';
import {
  formatFriendlyTimeZone,
  getAllSettings,
  getSetupChecklist,
} from '../lib/settings.js';

import type {
  Routes_Checkin_AcknowledgeNoticeSchema,
  Routes_Checkin_ConfigQuerySchema,
  Routes_Checkin_FullPerson,
  Routes_Checkin_MapCoordinate,
  Routes_Checkin_MapTileLimiter,
  Routes_Checkin_Office,
  Routes_Checkin_Office2,
  Routes_Checkin_PunchSchema,
  Routes_Checkin_Records,
  Routes_Checkin_RegisterCheckinRoutes_Ack,
  Routes_Checkin_RegisterCheckinRoutes_AckParsed,
  Routes_Checkin_RegisterCheckinRoutes_App,
  Routes_Checkin_RegisterCheckinRoutes_Bool,
  Routes_Checkin_RegisterCheckinRoutes_Checklist,
  Routes_Checkin_RegisterCheckinRoutes_ConfigQueryParsed,
  Routes_Checkin_RegisterCheckinRoutes_Context,
  Routes_Checkin_RegisterCheckinRoutes_Cookies,
  Routes_Checkin_RegisterCheckinRoutes_CsrfToken,
  Routes_Checkin_RegisterCheckinRoutes_DeviceId,
  Routes_Checkin_RegisterCheckinRoutes_FailedPins,
  Routes_Checkin_RegisterCheckinRoutes_FriendlyTimeZone,
  Routes_Checkin_RegisterCheckinRoutes_HttpStatus,
  Routes_Checkin_RegisterCheckinRoutes_Limiter,
  Routes_Checkin_RegisterCheckinRoutes_Message,
  Routes_Checkin_RegisterCheckinRoutes_NowMs,
  Routes_Checkin_RegisterCheckinRoutes_OldestKey,
  Routes_Checkin_RegisterCheckinRoutes_Options,
  Routes_Checkin_RegisterCheckinRoutes_Outcome,
  Routes_Checkin_RegisterCheckinRoutes_PunchParsed,
  Routes_Checkin_RegisterCheckinRoutes_QrCheck,
  Routes_Checkin_RegisterCheckinRoutes_QrMode,
  Routes_Checkin_RegisterCheckinRoutes_QrParam,
  Routes_Checkin_RegisterCheckinRoutes_RateKey,
  Routes_Checkin_RegisterCheckinRoutes_Records,
  Routes_Checkin_RegisterCheckinRoutes_Resolved,
  Routes_Checkin_RegisterCheckinRoutes_Returns,
  Routes_Checkin_RegisterCheckinRoutes_Session,
  Routes_Checkin_RegisterCheckinRoutes_Settings,
  Routes_Checkin_RegisterCheckinRoutes_Status,
  Routes_Checkin_RegisterCheckinRoutes_Timestamps,
  Routes_Checkin_RegisterCheckinRoutes_Verified,
  Routes_Checkin_RegisterCheckinRoutes_VerifyParsed,
  Routes_Checkin_TemplateUrl,
  Routes_Checkin_Tile,
  Routes_Checkin_VerifyPinSchema,
  Routes_Checkin_Zoom,
} from '../types/routes/checkin.d.ts';

/**
 * Routes - Checkin - Config Query Schema.
 *
 * Validates the optional rotating QR query token passed to /api/v1/checkin/config
 * before verifying the current 30-second slot and grace window.
 *
 * @since 1.0.0
 */
const configQuerySchema: Routes_Checkin_ConfigQuerySchema = z.object({
  qr: z.string().trim().max(120).optional(),
}).strict();

/**
 * Routes - Checkin - Verify Pin Schema.
 *
 * Validates a 4 to 8 digit staff PIN submitted on the standalone /checkin
 * page before issuing a short-lived check-in session token.
 *
 * @since 1.0.0
 */
const verifyPinSchema: Routes_Checkin_VerifyPinSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(120),
  pin: z.string().trim().min(1, 'Enter your PIN.').max(16),
  qrToken: z.string().trim().max(120).optional(),
});

/**
 * Routes - Checkin - Acknowledge Notice Schema.
 *
 * Validates the short-lived check-in token and published staff notice version
 * when a staff member taps "I've read this" during PIN check-in.
 *
 * @since 1.0.0
 */
const acknowledgeNoticeSchema: Routes_Checkin_AcknowledgeNoticeSchema = z.object({
  checkinToken: z.string().trim().min(1).max(200),
  version: z.string().uuid('Invalid notice version.'),
});

/**
 * Routes - Checkin - Punch Schema.
 *
 * Validates live PIN check-in punch submission without accepting client
 * timestamps or console session cookies.
 *
 * @since 1.0.0
 */
const checkinPunchSchema: Routes_Checkin_PunchSchema = z.object({
  checkinToken: z.string().trim().min(1).max(200),
  latitude: z.number().min(-90).max(90).optional(),
  locationAccuracyM: z.number().min(0).max(100000).optional(),
  locationStatus: z.enum([
    'captured',
    'blocked',
    'failed',
    'exempt',
  ]).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  missedMealBreak: z.boolean().optional(),
  photoBase64: z.string().max(3000000).optional(),
  photoStatus: z.enum([
    'captured',
    'blocked',
    'failed',
    'exempt',
  ]).optional(),
});

/**
 * Routes - Checkin - Register Checkin Routes.
 *
 * Mounts the standalone external staff PIN check-in endpoints (/api/v1/checkin/*)
 * that never require or grant admin console login.
 *
 * @param {Routes_Checkin_RegisterCheckinRoutes_App}     app     - App.
 * @param {Routes_Checkin_RegisterCheckinRoutes_Options} options - Options.
 *
 * @returns {Routes_Checkin_RegisterCheckinRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerCheckinRoutes(app: Routes_Checkin_RegisterCheckinRoutes_App, options: Routes_Checkin_RegisterCheckinRoutes_Options): Routes_Checkin_RegisterCheckinRoutes_Returns {
  const failedPins: Routes_Checkin_RegisterCheckinRoutes_FailedPins = new Map();
  const checkinLimiter: Routes_Checkin_RegisterCheckinRoutes_Limiter = rateLimit({
    handler: (_request, response) => {
      sendError(response, 429, 'rate_limited', 'Too many check-in attempts. Wait a few minutes and try again.');

      return;
    },
    keyGenerator: (request) => {
      const resolved: Routes_Checkin_RegisterCheckinRoutes_Resolved = resolveClientAddress(
        request.socket.remoteAddress,
        request.headers,
        options['config']['trustedProxies'],
        options['config']['clientIpHeader'],
      );

      return toRateLimitKey(resolved['address']);
    },
    legacyHeaders: false,
    limit: 30,
    standardHeaders: false,
    validate: false,
    windowMs: 15 * 60 * 1000,
  });
  const mapTileLimiter: Routes_Checkin_MapTileLimiter = rateLimit({
    handler: (_request, response) => {
      sendError(response, 429, 'rate_limited', 'Too many map requests. Try again in a few minutes.');

      return;
    },
    keyGenerator: (request) => toRateLimitKey(resolveClientAddress(
      request.socket.remoteAddress,
      request.headers,
      options['config']['trustedProxies'],
      options['config']['clientIpHeader'],
    )['address']),
    legacyHeaders: false,
    limit: 600,
    standardHeaders: false,
    validate: false,
    windowMs: 15 * 60 * 1000,
  });

  app.get('/api/v1/checkin/map/tiles/:z/:x/:y', mapTileLimiter, async (request, response) => {
    response.setHeader('Cache-Control', 'no-store');

    const records: Routes_Checkin_Records = options['records'];
    const token: Routes_Checkin_RegisterCheckinRoutes_QrParam = request.get('X-Checkin-Token');

    const session: Routes_Checkin_RegisterCheckinRoutes_Session = (
      records === undefined
      || token === undefined
      || token.length > 200
    ) ? undefined : authenticateCheckinToken(records, token, options['clock']);

    if (records === undefined || session === undefined) {
      sendError(response, 401, 'checkin_expired', 'Enter your name and PIN to view the office map.');

      return;
    }

    const office: Routes_Checkin_Office = getPrimaryOffice(records);
    const useCustomCenter: Routes_Checkin_RegisterCheckinRoutes_Bool = (
      session['person']['geofenceOverride'] === 'custom'
      && session['person']['geofenceLatitude'] !== null
      && session['person']['geofenceLongitude'] !== null
    );
    let mapLatitude: Routes_Checkin_MapCoordinate = (office === undefined) ? null : office['latitude'];
    let mapLongitude: Routes_Checkin_MapCoordinate = (office === undefined) ? null : office['longitude'];

    if (useCustomCenter === true) {
      mapLatitude = session['person']['geofenceLatitude'];
      mapLongitude = session['person']['geofenceLongitude'];
    }
    const zoom: Routes_Checkin_Zoom = request.params['z'];
    const x: Routes_Checkin_Zoom = request.params['x'];
    const y: Routes_Checkin_Zoom = request.params['y'];
    const tileZ: Routes_Checkin_RegisterCheckinRoutes_NowMs = Number(zoom);
    const tileX: Routes_Checkin_RegisterCheckinRoutes_NowMs = Number(x);
    const tileY: Routes_Checkin_RegisterCheckinRoutes_NowMs = Number(y);

    const validCoordinates: Routes_Checkin_RegisterCheckinRoutes_Bool = [
      zoom,
      x,
      y,
    ].every((value) => (
      typeof value === 'string'
      && value.length > 0
      && value.length <= 6
      && Array.from(value).every((digit) => digit >= '0' && digit <= '9')
    ));

    if (
      mapLatitude === null
      || mapLongitude === null
      || validCoordinates === false
      || isOfficeMapTile(mapLatitude, mapLongitude, tileZ, tileX, tileY) === false
    ) {
      sendError(response, 400, 'invalid_map_tile', 'That tile is outside the office map.');

      return;
    }

    const templateUrl: Routes_Checkin_TemplateUrl = options['config']['mapTilesUrl'];

    if (typeof templateUrl !== 'string') {
      sendError(response, 503, 'map_tiles_disabled', 'Map tiles are disabled on this server.');

      return;
    }

    const tile: Routes_Checkin_Tile = await fetchMapTile(templateUrl, tileZ, tileX, tileY);

    if (tile['ok'] === false
      || tile['buffer'] === undefined
      || tile['contentType'] === undefined) {
      sendError(response, tile['status'], 'map_tile_unavailable', 'Could not load the office map.');

      return;
    }

    response.setHeader('X-Content-Type-Options', 'nosniff');

    response.type(tile['contentType']).send(tile['buffer']);

    return;
  });

  app.get('/api/v1/checkin/config', (request, response) => {
    const records: Routes_Checkin_RegisterCheckinRoutes_Records = options['records'];
    const context: Routes_Checkin_RegisterCheckinRoutes_Context = buildRequestContext(request, options);
    const cookies: Routes_Checkin_RegisterCheckinRoutes_Cookies = parseCookies(request.get('Cookie'));
    const csrfToken: Routes_Checkin_RegisterCheckinRoutes_CsrfToken = cookies[cookieNames['csrf']] ?? generateToken(24);

    if (cookies[cookieNames['csrf']] === undefined) {
      response.append('Set-Cookie', buildCookie(cookieNames['csrf'], csrfToken, {
        httpOnly: false,
        maxAgeSeconds: 60 * 60 * 24 * 7,
        secure: context['scheme'] === 'https',
      }));
    }

    const settings: Routes_Checkin_RegisterCheckinRoutes_Settings = (records === undefined) ? undefined : getAllSettings(records);
    const checklist: Routes_Checkin_RegisterCheckinRoutes_Checklist = (records === undefined) ? undefined : getSetupChecklist(records);
    const friendlyTimeZone: Routes_Checkin_RegisterCheckinRoutes_FriendlyTimeZone = (settings !== undefined && settings['time_zone'] !== null) ? formatFriendlyTimeZone(settings['time_zone'], options['clock'].now()) : null;
    const queryParsed: Routes_Checkin_RegisterCheckinRoutes_ConfigQueryParsed = parseSafeQuery(request.query, configQuerySchema);
    const qrParam: Routes_Checkin_RegisterCheckinRoutes_QrParam = (queryParsed['success'] === true) ? queryParsed['data']['qr'] : undefined;
    const qrMode: Routes_Checkin_RegisterCheckinRoutes_QrMode = (settings !== undefined && settings['office_qr_mode'] === 'rotating') ? 'rotating' : 'static';
    const qrValid: Routes_Checkin_RegisterCheckinRoutes_Bool = (qrMode !== 'rotating') ? true : (records !== undefined && verifyRotatingQrToken(records, qrParam, options['clock'])['ok'] === true);

    response.json({
      companyLogoUrl: (records === undefined) ? null : getCompanyLogoUrl(records),
      companyName: (settings === undefined) ? null : settings['company_name'],
      friendlyTimeZone,
      qrMode,
      qrValid,
      ready: (checklist === undefined) ? false : checklist['ready'],
      serverTime: options['clock'].now().toISOString(),
      timeZone: (settings === undefined) ? null : settings['time_zone'],
    });

    return;
  });

  app.post('/api/v1/checkin/verify-pin', checkinLimiter, async (request, response) => {
    const records: Routes_Checkin_RegisterCheckinRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Checkin_RegisterCheckinRoutes_Context = buildRequestContext(request, options);
    const checklist: Routes_Checkin_RegisterCheckinRoutes_Checklist = getSetupChecklist(records);

    if (checklist['ready'] === false) {
      sendError(response, 409, 'setup_incomplete', 'Time clock setup is not finished yet.');

      return;
    }

    const parsed: Routes_Checkin_RegisterCheckinRoutes_VerifyParsed = verifyPinSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Enter your name and PIN.', formatZodIssues(parsed['error']));

      return;
    }

    const settings: Routes_Checkin_RegisterCheckinRoutes_Settings = getAllSettings(records);

    if (settings['office_qr_mode'] === 'rotating') {
      const qrCheck: Routes_Checkin_RegisterCheckinRoutes_QrCheck = verifyRotatingQrToken(records, parsed['data']['qrToken'], options['clock']);

      if (qrCheck['ok'] === false) {
        sendError(response, 403, qrCheck['code'] ?? 'qr_expired', 'Scan the live check-in screen at the office entrance to continue.');

        return;
      }
    }

    const rateKey: Routes_Checkin_RegisterCheckinRoutes_RateKey = toRateLimitKey(context['resolved']['address']);
    const nowMs: Routes_Checkin_RegisterCheckinRoutes_NowMs = options['clock'].now().getTime();
    const windowStart: Routes_Checkin_RegisterCheckinRoutes_NowMs = nowMs - (15 * 60 * 1000);
    const recentFailures: Routes_Checkin_RegisterCheckinRoutes_Timestamps = (failedPins.get(rateKey) ?? []).filter((timestamp) => timestamp > windowStart);

    if (recentFailures.length >= 10) {
      failedPins.set(rateKey, recentFailures);

      logRefusedPunch(records, options['evidence'], {
        attemptedAt: options['clock'].now().toISOString(),
        clientAddress: context['resolved']['address'],
        reason: 'pin_locked',
      });

      sendError(response, 429, 'pin_locked', 'Too many incorrect check-in attempts. Wait a few minutes and try again.');

      return;
    }

    const verified: Routes_Checkin_RegisterCheckinRoutes_Verified = await verifyStaffPin(records, {
      clientAddress: context['resolved']['address'],
      name: parsed['data']['name'],
      pin: parsed['data']['pin'],
    }, options['clock']);

    if (verified === undefined) {
      const currentFailures: Routes_Checkin_RegisterCheckinRoutes_Timestamps = (failedPins.get(rateKey) ?? []).filter((timestamp) => timestamp > windowStart);

      currentFailures.push(nowMs);

      if (failedPins.size >= 1000 && failedPins.has(rateKey) === false) {
        const oldestKey: Routes_Checkin_RegisterCheckinRoutes_OldestKey = failedPins.keys().next()['value'];

        if (oldestKey !== undefined) {
          failedPins.delete(oldestKey);
        }
      }

      failedPins.set(rateKey, currentFailures);

      sendError(response, 401, 'invalid_pin', 'Name or PIN did not match. Try again.');

      return;
    }

    failedPins.delete(rateKey);

    const office: Routes_Checkin_Office2 = getOrCreatePrimaryOffice(records);
    const fullPerson: Routes_Checkin_FullPerson = getPersonById(records, verified['person']['id']);
    const useCustomGeofence: Routes_Checkin_RegisterCheckinRoutes_Bool = fullPerson !== undefined && fullPerson['geofenceOverride'] === 'custom';

    response.json({
      ...verified,
      officeGeofence: (useCustomGeofence === true && fullPerson !== undefined) ? {
        geofenceMode: fullPerson['geofenceMode'],
        geofencePolygon: fullPerson['geofencePolygon'],
        latitude: fullPerson['geofenceLatitude'],
        longitude: fullPerson['geofenceLongitude'],
        mapTilesEnabled: typeof options['config']['mapTilesUrl'] === 'string',
        officeName: 'Assigned location',
        radiusM: fullPerson['geofenceRadiusM'],
      } : {
        geofenceMode: office['geofenceMode'],
        geofencePolygon: office['geofencePolygon'],
        latitude: office['latitude'],
        longitude: office['longitude'],
        mapTilesEnabled: typeof options['config']['mapTilesUrl'] === 'string',
        officeName: office['name'],
        radiusM: office['radiusM'],
      },
      locationPolicy: {
        blockedCaptureAction: settings['blocked_capture_action'],
        failedCaptureAction: settings['failed_capture_action'],
        outsideAreaAction: settings['outside_area_action'],
        unclearAccuracyM: settings['location_unclear_accuracy_m'],
      },
    });

    return;
  });

  app.post('/api/v1/checkin/notice/acknowledge', checkinLimiter, (request, response) => {
    const records: Routes_Checkin_RegisterCheckinRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Checkin_RegisterCheckinRoutes_Context = buildRequestContext(request, options);
    const parsed: Routes_Checkin_RegisterCheckinRoutes_AckParsed = acknowledgeNoticeSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    const session: Routes_Checkin_RegisterCheckinRoutes_Session = authenticateCheckinToken(records, parsed['data']['checkinToken'], options['clock']);

    if (session === undefined) {
      sendError(response, 401, 'checkin_expired', 'Your check-in session expired. Enter your name and PIN again.');

      return;
    }

    try {
      const ack: Routes_Checkin_RegisterCheckinRoutes_Ack = acknowledgeNotice(records, {
        personId: session['person']['id'],
        version: parsed['data']['version'],
      }, options['clock']);
      const status: Routes_Checkin_RegisterCheckinRoutes_Status = getClockStatusForPerson(records, session['person'], context['resolved']['address'], options['clock']);

      response.json({
        acknowledged: true,
        acknowledgedAt: ack['acknowledgedAt'],
        status,
        version: ack['version'],
      });
    } catch (error) {
      const message: Routes_Checkin_RegisterCheckinRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not save your acknowledgment.';

      sendError(response, 400, 'notice_acknowledge_failed', message);
    }

    return;
  });

  app.post('/api/v1/checkin/punch', checkinLimiter, async (request, response) => {
    const records: Routes_Checkin_RegisterCheckinRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Checkin_RegisterCheckinRoutes_Context = buildRequestContext(request, options);
    const parsed: Routes_Checkin_RegisterCheckinRoutes_PunchParsed = checkinPunchSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check your punch details and try again.', formatZodIssues(parsed['error']));

      return;
    }

    const session: Routes_Checkin_RegisterCheckinRoutes_Session = authenticateCheckinToken(records, parsed['data']['checkinToken'], options['clock']);

    if (session === undefined) {
      logRefusedPunch(records, options['evidence'], {
        attemptedAt: options['clock'].now().toISOString(),
        clientAddress: context['resolved']['address'],
        reason: 'signed_out',
      });

      sendError(response, 401, 'checkin_expired', 'Your check-in session expired. Enter your name and PIN again.');

      return;
    }

    const office: Routes_Checkin_Office2 = getOrCreatePrimaryOffice(records);
    const deviceId: Routes_Checkin_RegisterCheckinRoutes_DeviceId = getOrCreateSharedOfficeDevice(records, office['id'], options['clock']);
    const outcome: Routes_Checkin_RegisterCheckinRoutes_Outcome = await submitPunch(records, options['evidence'], {
      clientAddress: context['resolved']['address'],
      deviceId,
      latitude: parsed['data']['latitude'],
      locationAccuracyM: parsed['data']['locationAccuracyM'],
      locationStatus: parsed['data']['locationStatus'],
      longitude: parsed['data']['longitude'],
      missedMealBreak: parsed['data']['missedMealBreak'],
      personId: session['person']['id'],
      photoBase64: parsed['data']['photoBase64'],
      photoStatus: parsed['data']['photoStatus'],
    }, options['clock']);

    if (outcome['outcome'] === 'refused') {
      let httpStatus: Routes_Checkin_RegisterCheckinRoutes_HttpStatus = 400;

      if (outcome['code'] === 'period_locked') {
        httpStatus = 409;
      } else if (
        outcome['code'] === 'off_network'
        || outcome['code'] === 'outside_area'
        || outcome['code'] === 'camera_blocked'
        || outcome['code'] === 'location_blocked'
      ) {
        httpStatus = 403;
      }

      sendError(response, httpStatus, outcome['code'], outcome['message']);

      return;
    }

    consumeCheckinSession(records, session['sessionId'], options['clock']);

    if (outcome['outcome'] === 'duplicate') {
      response.status(200).json(outcome);

      return;
    }

    response.status(201).json(outcome);

    return;
  });

  return;
}
