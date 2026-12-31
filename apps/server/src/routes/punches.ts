import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';

import {
  resolveClientAddress,
  toRateLimitKey,
} from '../lib/client-ip.js';
import {
  cookieNames,
  parseCookies,
  sendError,
} from '../lib/http.js';
import { hashToken } from '../lib/password.js';
import {
  getClockStatus,
  logRefusedPunch,
  servePunchPhoto,
  submitPunch,
} from '../lib/punches.js';
import {
  buildRequestContext,
  formatZodIssues,
  parsePositiveIntegerId,
} from '../lib/request-context.js';

import type {
  Routes_Punches_RegisterPunchRoutes_App,
  Routes_Punches_RegisterPunchRoutes_Context,
  Routes_Punches_RegisterPunchRoutes_Cookies,
  Routes_Punches_RegisterPunchRoutes_DeviceRow,
  Routes_Punches_RegisterPunchRoutes_HttpStatus,
  Routes_Punches_RegisterPunchRoutes_Limiter,
  Routes_Punches_RegisterPunchRoutes_Options,
  Routes_Punches_RegisterPunchRoutes_Outcome,
  Routes_Punches_RegisterPunchRoutes_Parsed,
  Routes_Punches_RegisterPunchRoutes_PhotoResult,
  Routes_Punches_RegisterPunchRoutes_PunchId,
  Routes_Punches_RegisterPunchRoutes_RawToken,
  Routes_Punches_RegisterPunchRoutes_Records,
  Routes_Punches_RegisterPunchRoutes_Resolved,
  Routes_Punches_RegisterPunchRoutes_Returns,
  Routes_Punches_RegisterPunchRoutes_Status,
  Routes_Punches_RegisterPunchRoutes_ViewerId,
  Routes_Punches_RegisterPunchRoutes_ViewerRole,
  Routes_Punches_SubmitPunchSchema,
} from '../types/routes/punches.d.ts';

/**
 * Routes - Punches - Submit Punch Schema.
 *
 * Validates live punch capture payloads without ever accepting a client clock
 * timestamp, keeping photo uploads bounded to base64-encoded JPEGs.
 *
 * @since 1.0.0
 */
const submitPunchSchema: Routes_Punches_SubmitPunchSchema = z.object({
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
 * Routes - Punches - Register Punch Routes.
 *
 * Mounts Clock status, rate-limited live punch submission (with its own 3 MB
 * JSON body limit for photos), and authenticated no-store punch photo serving.
 *
 * @param {Routes_Punches_RegisterPunchRoutes_App}     app     - App.
 * @param {Routes_Punches_RegisterPunchRoutes_Options} options - Options.
 *
 * @returns {Routes_Punches_RegisterPunchRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerPunchRoutes(app: Routes_Punches_RegisterPunchRoutes_App, options: Routes_Punches_RegisterPunchRoutes_Options): Routes_Punches_RegisterPunchRoutes_Returns {
  const punchLimiter: Routes_Punches_RegisterPunchRoutes_Limiter = rateLimit({
    handler: (request, response) => {
      const records: Routes_Punches_RegisterPunchRoutes_Records = options['records'];

      if (records !== undefined) {
        const resolved: Routes_Punches_RegisterPunchRoutes_Resolved = resolveClientAddress(
          request.socket.remoteAddress,
          request.headers,
          options['config']['trustedProxies'],
          options['config']['clientIpHeader'],
        );
        const cookies: Routes_Punches_RegisterPunchRoutes_Cookies = parseCookies(request.headers['cookie']);
        const rawToken: Routes_Punches_RegisterPunchRoutes_RawToken = cookies[cookieNames['device']];
        const deviceRow: Routes_Punches_RegisterPunchRoutes_DeviceRow = (rawToken !== undefined && rawToken !== '') ? records.get('SELECT id, person_id FROM devices WHERE token_hash = ? AND revoked_at IS NULL;', [hashToken(rawToken)]) : undefined;

        logRefusedPunch(records, options['evidence'], {
          attemptedAt: options['clock'].now().toISOString(),
          clientAddress: resolved['address'],
          deviceId: (deviceRow === undefined) ? undefined : Number(deviceRow['id']),
          personId: (deviceRow === undefined) ? undefined : Number(deviceRow['person_id']),
          reason: 'rate_limited',
        });
      }

      sendError(response, 429, 'rate_limited', 'Too many clock-in attempts. Wait a few minutes and try again.');

      return;
    },
    keyGenerator: (request) => {
      const cookies: Routes_Punches_RegisterPunchRoutes_Cookies = parseCookies(request.headers['cookie']);
      const rawToken: Routes_Punches_RegisterPunchRoutes_RawToken = cookies[cookieNames['device']];

      if (rawToken !== undefined && rawToken !== '') {
        return `device-token:${hashToken(rawToken)}`;
      }

      const resolved: Routes_Punches_RegisterPunchRoutes_Resolved = resolveClientAddress(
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

  app.get('/api/v1/clock/status', (request, response) => {
    const records: Routes_Punches_RegisterPunchRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Punches_RegisterPunchRoutes_Context = buildRequestContext(request, options);

    if (context['device'] === undefined) {
      sendError(response, 401, 'phone_sign_in_required', 'This phone is not signed in. Ask your manager to add this phone.');

      return;
    }

    const status: Routes_Punches_RegisterPunchRoutes_Status = getClockStatus(
      records,
      context['device'],
      context['resolved']['address'],
      options['clock'],
    );

    response.json(status);

    return;
  });

  app.post('/api/v1/punches', punchLimiter, async (request, response) => {
    const records: Routes_Punches_RegisterPunchRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Punches_RegisterPunchRoutes_Context = buildRequestContext(request, options);

    if (context['device'] === undefined) {
      logRefusedPunch(records, options['evidence'], {
        attemptedAt: options['clock'].now().toISOString(),
        clientAddress: context['resolved']['address'],
        reason: 'signed_out',
      });

      sendError(response, 401, 'signed_out', 'This phone is not signed in. Ask your manager to add this phone.');

      return;
    }

    const parsed: Routes_Punches_RegisterPunchRoutes_Parsed = submitPunchSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check your punch details and try again.', formatZodIssues(parsed['error']));

      return;
    }

    const outcome: Routes_Punches_RegisterPunchRoutes_Outcome = await submitPunch(records, options['evidence'], {
      clientAddress: context['resolved']['address'],
      deviceId: context['device']['deviceId'],
      latitude: parsed['data']['latitude'],
      locationAccuracyM: parsed['data']['locationAccuracyM'],
      locationStatus: parsed['data']['locationStatus'],
      longitude: parsed['data']['longitude'],
      missedMealBreak: parsed['data']['missedMealBreak'],
      personId: context['device']['person']['id'],
      photoBase64: parsed['data']['photoBase64'],
      photoStatus: parsed['data']['photoStatus'],
    }, options['clock']);

    if (outcome['outcome'] === 'refused') {
      let httpStatus: Routes_Punches_RegisterPunchRoutes_HttpStatus = 400;

      if (outcome['code'] === 'period_locked') {
        httpStatus = 409;
      } else if (
        outcome['code'] === 'outside_area'
        || outcome['code'] === 'camera_blocked'
        || outcome['code'] === 'location_blocked'
      ) {
        httpStatus = 403;
      }

      sendError(response, httpStatus, outcome['code'], outcome['message']);

      return;
    }

    if (outcome['outcome'] === 'duplicate') {
      response.status(200).json(outcome);

      return;
    }

    response.status(201).json(outcome);

    return;
  });

  app.get('/api/v1/punches/:id/photo', (request, response) => {
    const records: Routes_Punches_RegisterPunchRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Punches_RegisterPunchRoutes_Context = buildRequestContext(request, options);
    const punchId: Routes_Punches_RegisterPunchRoutes_PunchId = parsePositiveIntegerId(request.params['id']);

    if (punchId === undefined) {
      sendError(response, 400, 'invalid_id', 'Invalid punch identifier.');

      return;
    }

    let viewerId: Routes_Punches_RegisterPunchRoutes_ViewerId = undefined;
    let viewerRole: Routes_Punches_RegisterPunchRoutes_ViewerRole = undefined;

    if (context['staff'] !== undefined) {
      viewerId = context['staff']['person']['id'];
      viewerRole = context['staff']['person']['role'];
    } else if (context['device'] !== undefined) {
      viewerId = context['device']['person']['id'];
      viewerRole = 'employee';
    }

    if (viewerId === undefined || viewerRole === undefined) {
      sendError(response, 401, 'sign_in_required', 'Sign in to view punch photos.');

      return;
    }

    const result: Routes_Punches_RegisterPunchRoutes_PhotoResult = servePunchPhoto(records, options['evidence'], {
      punchId,
      viewerId,
      viewerRole,
    }, options['clock']);

    if (result === 'not_found') {
      sendError(response, 404, 'photo_not_found', 'Punch photo is not available.');

      return;
    }

    if (result === 'forbidden') {
      sendError(response, 403, 'forbidden', 'You cannot view another person\'s punch photo.');

      return;
    }

    response.set({
      'Cache-Control': 'no-store',
      'Content-Type': 'image/jpeg',
      'Pragma': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });

    response.send(result);

    return;
  });

  return;
}
