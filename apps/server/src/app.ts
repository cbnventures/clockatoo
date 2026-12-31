import express from 'express';

import { loadConfig } from './config.js';
import { getCompanyLogoUrl } from './lib/branding.js';
import {
  resolveClientAddress,
  Runner as SharedAddressTracker,
} from './lib/client-ip.js';
import { systemClock } from './lib/clock.js';
import {
  buildCookie,
  contentSecurityPolicy,
  cookieNames,
  getRequestScheme,
  isValidCsrf,
  parseCookies,
  permissionsPolicy,
  sendError,
  verifySameOrigin,
} from './lib/http.js';
import { logError } from './lib/logger.js';
import {
  getLatestNoticeVersion,
  hasPersonAcknowledgedNotice,
  republishNoticeIfPublished,
} from './lib/notice.js';
import {
  generateToken,
  hashToken,
} from './lib/password.js';
import { buildRequestContext } from './lib/request-context.js';
import { getOpenReviewCount } from './lib/review.js';
import {
  formatFriendlyTimeZone,
  getAllSettings,
  getSetupChecklist,
} from './lib/settings.js';
import { getSystemNotifications } from './lib/system-jobs.js';
import { registerAuthRoutes } from './routes/auth.js';
import { registerBrandingRoutes } from './routes/branding.js';
import { registerCheckinRoutes } from './routes/checkin.js';
import { registerDisplayRoutes } from './routes/display.js';
import { registerExportRoutes } from './routes/exports.js';
import { registerHistoryRoutes } from './routes/history.js';
import { registerMyTimeRoutes } from './routes/my-time.js';
import { registerNoticeRoutes } from './routes/notice.js';
import { registerOfficeMapRoutes } from './routes/office-map.js';
import { registerOfficeRoutes } from './routes/office.js';
import { registerPeopleRoutes } from './routes/people.js';
import { registerPeriodRoutes } from './routes/periods.js';
import { registerPrivacyRoutes } from './routes/privacy.js';
import { registerPunchRoutes } from './routes/punches.js';
import { registerReviewRoutes } from './routes/review.js';
import { registerRuleRoutes } from './routes/rules.js';
import { registerSecurityRoutes } from './routes/security.js';
import { registerSystemRoutes } from './routes/system.js';
import { registerTimeEntryRoutes } from './routes/time-entries.js';
import { registerTodayRoutes } from './routes/today.js';
import { registerUsersRoutes } from './routes/users.js';
import { Runner as Web } from './routes/web.js';

import type {
  App_CreateApp_ActivePersonId,
  App_CreateApp_AddressTracker,
  App_CreateApp_AdminCountRow,
  App_CreateApp_App,
  App_CreateApp_Clock,
  App_CreateApp_Config,
  App_CreateApp_Cookies,
  App_CreateApp_CsrfToken,
  App_CreateApp_Dependencies,
  App_CreateApp_Evidence,
  App_CreateApp_FriendlyTimeZone,
  App_CreateApp_LatestNotice,
  App_CreateApp_Method,
  App_CreateApp_NeedsFirstAdmin,
  App_CreateApp_NoticeAcknowledged,
  App_CreateApp_Notifications,
  App_CreateApp_OpenReviewCount,
  App_CreateApp_Records,
  App_CreateApp_RepublishedNotice,
  App_CreateApp_RequestContext,
  App_CreateApp_Resolved,
  App_CreateApp_Returns,
  App_CreateApp_RouteOptions,
  App_CreateApp_Scheme,
  App_CreateApp_Settings,
  App_CreateApp_SetupChecklist,
  App_CreateApp_Web,
  App_CreateHealth_Returns,
  App_HandleError_Error,
  App_HandleError_ErrorMessage,
  App_HandleError_ErrorType,
  App_HandleError_Next,
  App_HandleError_Request,
  App_HandleError_Response,
  App_HandleError_Returns,
  App_HandleError_Status,
  App_HandleNotFound_Request,
  App_HandleNotFound_Response,
  App_HandleNotFound_Returns,
  App_IsRequestEncrypted_Request,
  App_IsRequestEncrypted_Returns,
} from './types/app.d.ts';

/**
 * App - Create Health.
 *
 * Creates the stable response used by local checks and container health
 * probes. It carries the status only, never data.
 *
 * @returns {App_CreateHealth_Returns}
 *
 * @since 1.0.0
 */
export function createHealth(): App_CreateHealth_Returns {
  return { status: 'ok' };
}

/**
 * App - Create App.
 *
 * Wires the HTTP application, strict security headers, CSRF and same-origin
 * protection, session bootstrap, health endpoint, and built React shell.
 *
 * @param {App_CreateApp_Dependencies} [dependencies] - Dependencies.
 *
 * @returns {App_CreateApp_Returns}
 *
 * @since 1.0.0
 */
export function createApp(dependencies?: App_CreateApp_Dependencies): App_CreateApp_Returns {
  const app: App_CreateApp_App = express();
  const clock: App_CreateApp_Clock = (dependencies !== undefined && dependencies['clock'] !== undefined) ? dependencies['clock'] : systemClock;
  const config: App_CreateApp_Config = (dependencies !== undefined && dependencies['config'] !== undefined) ? dependencies['config'] : loadConfig({});
  const addressTracker: App_CreateApp_AddressTracker = new SharedAddressTracker();
  const records: App_CreateApp_Records = (dependencies === undefined) ? undefined : dependencies['records'];
  const evidence: App_CreateApp_Evidence = (dependencies === undefined) ? undefined : dependencies['evidence'];
  const routeOptions: App_CreateApp_RouteOptions = {
    clock,
    config,
    records,
  };
  const web: App_CreateApp_Web = new Web((dependencies === undefined) ? undefined : dependencies['webRoot']);

  app.disable('x-powered-by');

  app.use((request, response, next) => {
    const resolved: App_CreateApp_Resolved = resolveClientAddress(
      request.socket.remoteAddress,
      request.headers,
      config['trustedProxies'],
      config['clientIpHeader'],
    );
    const scheme: App_CreateApp_Scheme = getRequestScheme({
      headers: request.headers,
      isEncrypted: isRequestEncrypted(request),
      proxyTrusted: resolved['proxyTrusted'],
    });

    addressTracker.record(resolved['address'], hashToken(request.get('User-Agent') ?? 'unknown'));

    response.set({
      'Cache-Control': 'no-store',
      'Content-Security-Policy': contentSecurityPolicy,
      'Permissions-Policy': permissionsPolicy,
      'Pragma': 'no-cache',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
    });

    if (scheme === 'https') {
      response.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    next();

    return;
  });

  app.use('/api/v1/punches', express.json({ limit: '3mb' }));

  app.use('/api/v1/checkin/punch', express.json({ limit: '3mb' }));

  app.use('/api/v1/settings/logo', express.raw({
    limit: '1mb',
    type: () => true,
  }));

  app.use(express.json({ limit: '128kb' }));

  web.register(app);

  app.get('/health', (_request, response) => {
    response.json(createHealth());

    return;
  });

  app.use('/api/v1', (request, response, next) => {
    const method: App_CreateApp_Method = request.method.toUpperCase();

    if (
      method === 'GET'
      || method === 'HEAD'
      || method === 'OPTIONS'
    ) {
      next();

      return;
    }

    const resolved: App_CreateApp_Resolved = resolveClientAddress(
      request.socket.remoteAddress,
      request.headers,
      config['trustedProxies'],
      config['clientIpHeader'],
    );

    if (verifySameOrigin({
      headers: request.headers,
      isEncrypted: isRequestEncrypted(request),
      proxyTrusted: resolved['proxyTrusted'],
    }) === false) {
      sendError(response, 403, 'same_origin_required', 'Cross-site requests are not allowed.');

      return;
    }

    if (isValidCsrf(request.get('Cookie'), request.get('X-CSRF-Token')) === false) {
      sendError(response, 403, 'invalid_csrf', 'Your page token expired. Reload the page and try again.');

      return;
    }

    next();

    return;
  });

  app.get('/api/v1/session', (request, response) => {
    const context: App_CreateApp_RequestContext = buildRequestContext(request, routeOptions);
    const cookies: App_CreateApp_Cookies = parseCookies(request.get('Cookie'));
    const csrfToken: App_CreateApp_CsrfToken = cookies[cookieNames['csrf']] ?? generateToken(24);

    if (cookies[cookieNames['csrf']] === undefined) {
      response.append('Set-Cookie', buildCookie(cookieNames['csrf'], csrfToken, {
        httpOnly: false,
        maxAgeSeconds: 60 * 60 * 24 * 7,
        secure: context['scheme'] === 'https',
      }));
    }

    let needsFirstAdmin: App_CreateApp_NeedsFirstAdmin = true;
    let settings: App_CreateApp_Settings = undefined;
    let setupChecklist: App_CreateApp_SetupChecklist = undefined;

    if (records !== undefined) {
      const adminCountRow: App_CreateApp_AdminCountRow = records.get('SELECT COUNT(*) AS count FROM users WHERE role = \'admin\' AND status = \'active\';', []);

      needsFirstAdmin = adminCountRow === undefined || Number(adminCountRow['count']) === 0;
      settings = getAllSettings(records);
      setupChecklist = getSetupChecklist(records);
    }

    const friendlyTimeZone: App_CreateApp_FriendlyTimeZone = (settings !== undefined && settings['time_zone'] !== null) ? formatFriendlyTimeZone(settings['time_zone'], clock.now()) : null;
    const activePersonId: App_CreateApp_ActivePersonId = (context['device'] !== undefined) ? context['device']['person']['id'] : undefined;

    const latestNotice: App_CreateApp_LatestNotice = (
      records !== undefined
      && (
        activePersonId !== undefined
        || context['staff'] !== undefined
      )
    ) ? getLatestNoticeVersion(records) : null;
    const noticeAcknowledged: App_CreateApp_NoticeAcknowledged = (
      records !== undefined
      && activePersonId !== undefined
      && latestNotice !== null
    ) ? hasPersonAcknowledgedNotice(records, activePersonId, latestNotice['version']) : false;
    const openReviewCount: App_CreateApp_OpenReviewCount = (
      records !== undefined
      && context['staff'] !== undefined
      && (
        context['staff']['person']['role'] === 'admin'
        || context['staff']['person']['role'] === 'manager'
      )
    ) ? getOpenReviewCount(records, clock) : 0;
    const notifications: App_CreateApp_Notifications = (
      records !== undefined
      && context['staff'] !== undefined
    ) ? getSystemNotifications(records, evidence, config, clock, context['staff']['person']['role']) : [];

    response.json({
      activeNotice: (latestNotice === null) ? null : {
        acknowledged: noticeAcknowledged,
        bodyMarkdown: latestNotice['bodyMarkdown'],
        publishedAt: latestNotice['publishedAt'],
        version: latestNotice['version'],
      },
      baseUrl: context['baseUrl'],
      companyLogoUrl: (records !== undefined && context['staff'] !== undefined) ? getCompanyLogoUrl(records) : null,
      companyName: (settings === undefined) ? null : settings['company_name'],
      device: (context['device'] === undefined) ? null : {
        deviceId: context['device']['deviceId'],
        expiresAt: context['device']['expiresAt'],
        label: context['device']['label'],
        person: context['device']['person'],
      },
      friendlyTimeZone,
      insecureHttpBlocked: context['insecureHttpBlocked'],
      needsFirstAdmin,
      noticeAckRequired: (settings === undefined) ? true : settings['notice_ack_required'],
      notifications,
      openReviewCount,
      person: (context['staff'] === undefined) ? null : context['staff']['person'],
      serverTime: clock.now().toISOString(),
      setupChecklist: setupChecklist ?? {
        companyAndTimeZone: false,
        officeLocation: false,
        payPeriod: false,
        ready: false,
        staffNotice: false,
      },
      staff: (context['staff'] === undefined) ? null : context['staff']['person'],
      timeZone: (settings === undefined) ? null : settings['time_zone'],
    });

    return;
  });

  registerAuthRoutes(app, routeOptions);

  registerBrandingRoutes(app, routeOptions);

  registerCheckinRoutes(app, {
    clock,
    config,
    evidence,
    records,
  });

  registerDisplayRoutes(app, {
    clock,
    config,
    records,
  });

  registerSecurityRoutes(app, routeOptions);

  registerNoticeRoutes(app, {
    clock,
    config,
    evidence,
    records,
  });

  registerOfficeRoutes(app, {
    addressTracker,
    clock,
    config,
    evidence,
    onNoticeSettingsChanged: (_settings, actorId, actorLabel) => {
      if (records === undefined) {
        return undefined;
      }

      const republished: App_CreateApp_RepublishedNotice = republishNoticeIfPublished(records, evidence, {
        actorId,
        actorLabel,
        clock,
      });

      return (republished === undefined) ? undefined : republished['version'];
    },
    records,
  });

  registerOfficeMapRoutes(app, routeOptions);

  registerPeopleRoutes(app, routeOptions);

  registerUsersRoutes(app, routeOptions);

  registerPeriodRoutes(app, routeOptions);

  registerExportRoutes(app, routeOptions);

  registerRuleRoutes(app, routeOptions);

  registerPunchRoutes(app, {
    clock,
    config,
    evidence,
    records,
  });

  registerTodayRoutes(app, {
    clock,
    config,
    evidence,
    records,
  });

  registerTimeEntryRoutes(app, {
    clock,
    config,
    evidence,
    records,
  });

  registerReviewRoutes(app, {
    clock,
    config,
    evidence,
    records,
  });

  registerHistoryRoutes(app, routeOptions);

  registerPrivacyRoutes(app, {
    clock,
    config,
    evidence,
    records,
  });

  registerSystemRoutes(app, {
    clock,
    config,
    evidence,
    records,
  });

  registerMyTimeRoutes(app, {
    clock,
    config,
    evidence,
    records,
  });

  web.registerFallback(app);

  app.use(handleNotFound);

  app.use(handleError);

  return app;
}

/**
 * App - Handle Error.
 *
 * Turns malformed JSON bodies and unexpected errors into the uniform JSON
 * error envelope without exposing internal details or stack traces.
 *
 * @param {App_HandleError_Error}    error    - Error.
 * @param {App_HandleError_Request}  _request - Request.
 * @param {App_HandleError_Response} response - Response.
 * @param {App_HandleError_Next}     next     - Next.
 *
 * @returns {App_HandleError_Returns}
 *
 * @since 1.0.0
 */
function handleError(error: App_HandleError_Error, _request: App_HandleError_Request, response: App_HandleError_Response, next: App_HandleError_Next): App_HandleError_Returns {
  if (response.headersSent === true) {
    next(error);

    return;
  }

  const errorType: App_HandleError_ErrorType = (typeof error === 'object' && error !== null) ? Reflect.get(error, 'type') : undefined;
  const status: App_HandleError_Status = (typeof error === 'object' && error !== null) ? Reflect.get(error, 'status') : undefined;

  if (errorType === 'entity.parse.failed') {
    sendError(response, 400, 'invalid_json', 'The request body is not valid JSON.');

    return;
  }

  if (errorType === 'entity.too.large') {
    sendError(response, 413, 'payload_too_large', 'The request body is too large.');

    return;
  }

  if (errorType === 'charset.unsupported' || errorType === 'encoding.unsupported') {
    sendError(response, 415, 'unsupported_encoding', 'Send the request body as UTF-8 JSON.');

    return;
  }

  if (status === 404 || status === 405) {
    sendError(response, 404, 'not_found', 'No route matches this request.');

    return;
  }

  const errorMessage: App_HandleError_ErrorMessage = (error instanceof Error) ? error['message'] : String(error);

  logError('http', `Request failed: ${errorMessage}`);

  sendError(response, 500, 'internal_error', 'Something went wrong. Try again.');

  return;
}

/**
 * App - Handle Not Found.
 *
 * Returns a JSON 404 envelope for every unmatched API or non-HTML path so
 * clients never receive Express's default HTML error page.
 *
 * @param {App_HandleNotFound_Request}  _request - Request.
 * @param {App_HandleNotFound_Response} response - Response.
 *
 * @returns {App_HandleNotFound_Returns}
 *
 * @since 1.0.0
 */
function handleNotFound(_request: App_HandleNotFound_Request, response: App_HandleNotFound_Response): App_HandleNotFound_Returns {
  sendError(response, 404, 'not_found', 'No route matches this request.');

  return;
}

/**
 * App - Is Request Encrypted.
 *
 * Checks whether the underlying socket is a direct TLS connection without
 * relying on forwarded headers.
 *
 * @param {App_IsRequestEncrypted_Request} request - Request.
 *
 * @returns {App_IsRequestEncrypted_Returns}
 *
 * @since 1.0.0
 */
function isRequestEncrypted(request: App_IsRequestEncrypted_Request): App_IsRequestEncrypted_Returns {
  return Reflect.get(request.socket, 'encrypted') === true;
}
