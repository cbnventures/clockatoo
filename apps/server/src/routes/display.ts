import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';

import { getCompanyLogoUrl } from '../lib/branding.js';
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
import { generateToken } from '../lib/password.js';
import { buildRequestContext, formatZodIssues } from '../lib/request-context.js';
import {
  getCurrentRotatingQr,
  verifyDisplayToken,
} from '../lib/rotating-qr.js';
import {
  formatFriendlyTimeZone,
  getAllSettings,
} from '../lib/settings.js';

import type {
  Routes_Display_AuthorizeSchema,
  Routes_Display_RegisterDisplayRoutes_App,
  Routes_Display_RegisterDisplayRoutes_AuthorizeParsed,
  Routes_Display_RegisterDisplayRoutes_Bool,
  Routes_Display_RegisterDisplayRoutes_Context,
  Routes_Display_RegisterDisplayRoutes_Cookies,
  Routes_Display_RegisterDisplayRoutes_CsrfToken,
  Routes_Display_RegisterDisplayRoutes_FriendlyTimeZone,
  Routes_Display_RegisterDisplayRoutes_Limiter,
  Routes_Display_RegisterDisplayRoutes_Options,
  Routes_Display_RegisterDisplayRoutes_QrPayload,
  Routes_Display_RegisterDisplayRoutes_Records,
  Routes_Display_RegisterDisplayRoutes_Resolved,
  Routes_Display_RegisterDisplayRoutes_Returns,
  Routes_Display_RegisterDisplayRoutes_Settings,
  Routes_Display_RegisterDisplayRoutes_String,
} from '../types/routes/display.d.ts';

/**
 * Routes - Display - Authorize Schema.
 *
 * Validates a one-time display link token submitted by /display/qr to exchange
 * for an HttpOnly display session cookie.
 *
 * @since 1.0.0
 */
const authorizeSchema: Routes_Display_AuthorizeSchema = z.object({
  token: z.string().trim().min(1, 'Display token is required.').max(200),
}).strict();

/**
 * Routes - Display - Register Display Routes.
 *
 * Mounts live rotating QR display endpoints (/api/v1/display/authorize and
 * /api/v1/display/qr) authorized by revocable display cookies or staff sessions.
 *
 * @param {Routes_Display_RegisterDisplayRoutes_App}     app     - App.
 * @param {Routes_Display_RegisterDisplayRoutes_Options} options - Options.
 *
 * @returns {Routes_Display_RegisterDisplayRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerDisplayRoutes(app: Routes_Display_RegisterDisplayRoutes_App, options: Routes_Display_RegisterDisplayRoutes_Options): Routes_Display_RegisterDisplayRoutes_Returns {
  const authorizeLimiter: Routes_Display_RegisterDisplayRoutes_Limiter = rateLimit({
    handler: (_request, response) => {
      sendError(response, 429, 'rate_limited', 'Too many display authorization attempts. Wait a few minutes and try again.');

      return;
    },
    keyGenerator: (request) => {
      const resolved: Routes_Display_RegisterDisplayRoutes_Resolved = resolveClientAddress(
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

  app.post('/api/v1/display/authorize', authorizeLimiter, (request, response) => {
    const records: Routes_Display_RegisterDisplayRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Display_RegisterDisplayRoutes_Context = buildRequestContext(request, options);
    const parsed: Routes_Display_RegisterDisplayRoutes_AuthorizeParsed = authorizeSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Display token is required.', formatZodIssues(parsed['error']));

      return;
    }

    const valid: Routes_Display_RegisterDisplayRoutes_Bool = verifyDisplayToken(records, parsed['data']['token']);

    if (valid === false) {
      sendError(response, 401, 'display_token_invalid', 'This display link is invalid or has been revoked. Ask an administrator for a new display link.');

      return;
    }

    response.append('Set-Cookie', buildCookie(cookieNames['display'], parsed['data']['token'], {
      httpOnly: true,
      maxAgeSeconds: 60 * 60 * 24 * 365,
      secure: context['scheme'] === 'https',
    }));

    response.json({ authorized: true });

    return;
  });

  app.get('/api/v1/display/qr', async (request, response) => {
    const records: Routes_Display_RegisterDisplayRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Display_RegisterDisplayRoutes_Context = buildRequestContext(request, options);
    const cookies: Routes_Display_RegisterDisplayRoutes_Cookies = parseCookies(request.get('Cookie'));
    const csrfToken: Routes_Display_RegisterDisplayRoutes_CsrfToken = cookies[cookieNames['csrf']] ?? generateToken(24);

    if (cookies[cookieNames['csrf']] === undefined) {
      response.append('Set-Cookie', buildCookie(cookieNames['csrf'], csrfToken, {
        httpOnly: false,
        maxAgeSeconds: 60 * 60 * 24 * 7,
        secure: context['scheme'] === 'https',
      }));
    }

    response.setHeader('Cache-Control', 'no-store');

    const hasValidDisplayCookie: Routes_Display_RegisterDisplayRoutes_Bool = verifyDisplayToken(records, cookies[cookieNames['display']]);
    const hasStaffSession: Routes_Display_RegisterDisplayRoutes_Bool = context['staff'] !== undefined;

    if (hasValidDisplayCookie === false && hasStaffSession === false) {
      sendError(response, 401, 'display_auth_required', 'This display screen is not authorized. Open the display link from Settings -> Office.');

      return;
    }

    const settings: Routes_Display_RegisterDisplayRoutes_Settings = getAllSettings(records);
    const friendlyTimeZone: Routes_Display_RegisterDisplayRoutes_FriendlyTimeZone = (settings['time_zone'] === null) ? null : formatFriendlyTimeZone(settings['time_zone'], options['clock'].now());
    const companyName: Routes_Display_RegisterDisplayRoutes_String = settings['company_name'] ?? 'Clockatoo';

    if (settings['office_qr_mode'] !== 'rotating') {
      response.json({
        companyLogoUrl: getCompanyLogoUrl(records),
        companyName,
        friendlyTimeZone,
        mode: 'static',
        serverTime: options['clock'].now().toISOString(),
        timeZone: settings['time_zone'],
      });

      return;
    }

    const qr: Routes_Display_RegisterDisplayRoutes_QrPayload = await getCurrentRotatingQr(records, context['baseUrl'], options['clock']);

    response.json({
      companyLogoUrl: getCompanyLogoUrl(records),
      companyName,
      friendlyTimeZone,
      mode: 'rotating',
      nextRotationAt: qr['nextRotationAt'],
      qrSvg: qr['qrSvg'],
      serverTime: qr['serverTime'],
      timeZone: settings['time_zone'],
      url: qr['url'],
    });

    return;
  });

  return;
}
