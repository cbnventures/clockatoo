import {
  authenticateDevice,
  authenticateStaffSession,
} from './auth.js';
import { resolveClientAddress } from './client-ip.js';
import {
  cookieNames,
  getRequestBaseUrl,
  getRequestHost,
  getRequestScheme,
  isLocalhostHost,
  parseCookies,
  sendError,
} from './http.js';
import { getPublicBaseUrl } from './settings.js';

import type {
  Lib_RequestContext_BuildRequestContext_BaseUrl,
  Lib_RequestContext_BuildRequestContext_Cookies,
  Lib_RequestContext_BuildRequestContext_Device,
  Lib_RequestContext_BuildRequestContext_Host,
  Lib_RequestContext_BuildRequestContext_InsecureHttpBlocked,
  Lib_RequestContext_BuildRequestContext_IsEncrypted,
  Lib_RequestContext_BuildRequestContext_Options,
  Lib_RequestContext_BuildRequestContext_Request,
  Lib_RequestContext_BuildRequestContext_Resolved,
  Lib_RequestContext_BuildRequestContext_Returns,
  Lib_RequestContext_BuildRequestContext_Scheme,
  Lib_RequestContext_BuildRequestContext_Staff,
  Lib_RequestContext_FormatZodIssues_Error,
  Lib_RequestContext_FormatZodIssues_Field,
  Lib_RequestContext_FormatZodIssues_FirstPath,
  Lib_RequestContext_FormatZodIssues_Returns,
  Lib_RequestContext_MapDomainErrorStatus_Message,
  Lib_RequestContext_MapDomainErrorStatus_Returns,
  Lib_RequestContext_ParsePositiveIntegerId_Parsed,
  Lib_RequestContext_ParsePositiveIntegerId_Raw,
  Lib_RequestContext_ParsePositiveIntegerId_Returns,
  Lib_RequestContext_ParseSafeQuery_Entries,
  Lib_RequestContext_ParseSafeQuery_Flat,
  Lib_RequestContext_ParseSafeQuery_RawQuery,
  Lib_RequestContext_ParseSafeQuery_Returns,
  Lib_RequestContext_ParseSafeQuery_Schema,
  Lib_RequestContext_ParseSafeQuery_Value,
  Lib_RequestContext_RequireAnySession_Context,
  Lib_RequestContext_RequireAnySession_Response,
  Lib_RequestContext_RequireAnySession_Returns,
  Lib_RequestContext_RequireSecureStaffAuth_Context,
  Lib_RequestContext_RequireSecureStaffAuth_Response,
  Lib_RequestContext_RequireSecureStaffAuth_Returns,
  Lib_RequestContext_RequireStaffRole_AllowedRoles,
  Lib_RequestContext_RequireStaffRole_Context,
  Lib_RequestContext_RequireStaffRole_Response,
  Lib_RequestContext_RequireStaffRole_Returns,
  Lib_RequestContext_RequireStaffRole_Staff,
  Lib_RequestContext_SummarizeDeviceLabel_Browser,
  Lib_RequestContext_SummarizeDeviceLabel_Lower,
  Lib_RequestContext_SummarizeDeviceLabel_Platform,
  Lib_RequestContext_SummarizeDeviceLabel_Returns,
  Lib_RequestContext_SummarizeDeviceLabel_UserAgent,
} from '../types/lib/request-context.d.ts';

/**
 * Lib - Request Context - Build Request Context.
 *
 * Resolves the visitor's trusted client address, HTTPS state, base URL, and
 * authenticated staff or personal phone sessions for one incoming request.
 *
 * @param {Lib_RequestContext_BuildRequestContext_Request} request - Request.
 * @param {Lib_RequestContext_BuildRequestContext_Options} options - Options.
 *
 * @returns {Lib_RequestContext_BuildRequestContext_Returns}
 *
 * @since 1.0.0
 */
export function buildRequestContext(request: Lib_RequestContext_BuildRequestContext_Request, options: Lib_RequestContext_BuildRequestContext_Options): Lib_RequestContext_BuildRequestContext_Returns {
  const resolved: Lib_RequestContext_BuildRequestContext_Resolved = resolveClientAddress(
    request.socket.remoteAddress,
    request.headers,
    options['config']['trustedProxies'],
    options['config']['clientIpHeader'],
  );
  const isEncrypted: Lib_RequestContext_BuildRequestContext_IsEncrypted = Reflect.get(request.socket, 'encrypted') === true;
  const scheme: Lib_RequestContext_BuildRequestContext_Scheme = getRequestScheme({
    headers: request.headers,
    isEncrypted,
    proxyTrusted: resolved['proxyTrusted'],
  });
  const host: Lib_RequestContext_BuildRequestContext_Host = getRequestHost({
    headers: request.headers,
    isEncrypted,
    proxyTrusted: resolved['proxyTrusted'],
  });
  const baseUrl: Lib_RequestContext_BuildRequestContext_BaseUrl = getRequestBaseUrl({
    headers: request.headers,
    isEncrypted,
    proxyTrusted: resolved['proxyTrusted'],
    publicBaseUrl: getPublicBaseUrl(options['records']) ?? options['config']['publicBaseUrl'],
  });
  const cookies: Lib_RequestContext_BuildRequestContext_Cookies = parseCookies(request.get('Cookie'));
  let staff: Lib_RequestContext_BuildRequestContext_Staff = undefined;
  let device: Lib_RequestContext_BuildRequestContext_Device = undefined;

  if (options['records'] !== undefined) {
    staff = authenticateStaffSession(options['records'], cookies[cookieNames['staff']], options['clock']);
    device = authenticateDevice(options['records'], cookies[cookieNames['device']], options['clock']);
  }

  const insecureHttpBlocked: Lib_RequestContext_BuildRequestContext_InsecureHttpBlocked = (
    scheme !== 'https'
    && isLocalhostHost(host) === false
    && options['config']['allowInsecureHttp'] === false
  );

  return {
    baseUrl,
    device,
    host,
    insecureHttpBlocked,
    resolved,
    scheme,
    staff,
  };
}

/**
 * Lib - Request Context - Format Zod Issues.
 *
 * Converts Zod validation issues into plain field-keyed messages for inline
 * form error display beneath each invalid input.
 *
 * @param {Lib_RequestContext_FormatZodIssues_Error} error - Error.
 *
 * @returns {Lib_RequestContext_FormatZodIssues_Returns}
 *
 * @since 1.0.0
 */
export function formatZodIssues(error: Lib_RequestContext_FormatZodIssues_Error): Lib_RequestContext_FormatZodIssues_Returns {
  return error['issues'].map((issue) => {
    const firstPath: Lib_RequestContext_FormatZodIssues_FirstPath = issue['path'][0];
    const field: Lib_RequestContext_FormatZodIssues_Field = (firstPath === undefined) ? 'form' : String(firstPath);

    return {
      field,
      message: issue['message'],
    };
  });
}

/**
 * Lib - Request Context - Map Domain Error Status.
 *
 * Maps domain authorization, not-found, pay-period lock, and validation error
 * messages onto consistent HTTP 403, 404, 409, or 400 status codes.
 *
 * @param {Lib_RequestContext_MapDomainErrorStatus_Message} message - Message.
 *
 * @returns {Lib_RequestContext_MapDomainErrorStatus_Returns}
 *
 * @since 1.0.0
 */
export function mapDomainErrorStatus(message: Lib_RequestContext_MapDomainErrorStatus_Message): Lib_RequestContext_MapDomainErrorStatus_Returns {
  if (
    message.includes('Managers cannot edit') === true
    || message.includes('Managers cannot approve') === true
    || message.includes('Only an administrator') === true
    || message.includes('Your role cannot') === true
  ) {
    return 403;
  }

  if (message.includes('not found') === true) {
    return 404;
  }

  if (
    message.includes('locked') === true
    || message.includes('already scheduled') === true
    || message.includes('Lock this pay period') === true
    || message.includes('Approve this person') === true
  ) {
    return 409;
  }

  return 400;
}

/**
 * Lib - Request Context - Parse Positive Integer ID.
 *
 * Parses a route parameter into a safe positive integer ID and rejects zero,
 * negative numbers, decimals, or trailing non-digit characters.
 *
 * @param {Lib_RequestContext_ParsePositiveIntegerId_Raw} raw - Raw.
 *
 * @returns {Lib_RequestContext_ParsePositiveIntegerId_Returns}
 *
 * @since 1.0.0
 */
export function parsePositiveIntegerId(raw: Lib_RequestContext_ParsePositiveIntegerId_Raw): Lib_RequestContext_ParsePositiveIntegerId_Returns {
  if (raw === undefined || raw.trim() === '') {
    return undefined;
  }

  for (let index = 0; index < raw.length; index += 1) {
    if (raw.charCodeAt(index) < 48 || raw.charCodeAt(index) > 57) {
      return undefined;
    }
  }

  const parsed: Lib_RequestContext_ParsePositiveIntegerId_Parsed = Number(raw);

  return (Number.isSafeInteger(parsed) === true && parsed > 0) ? parsed : undefined;
}

/**
 * Lib - Request Context - Parse Safe Query.
 *
 * Flattens single-valued string query parameters and validates them through a
 * strict Zod schema so non-allowlisted or personal query keys are rejected.
 *
 * @param {Lib_RequestContext_ParseSafeQuery_RawQuery}       rawQuery - Raw query.
 * @param {Lib_RequestContext_ParseSafeQuery_Schema<Output>} schema   - Schema.
 *
 * @returns {Lib_RequestContext_ParseSafeQuery_Returns<Output>}
 *
 * @since 1.0.0
 */
export function parseSafeQuery<Output>(rawQuery: Lib_RequestContext_ParseSafeQuery_RawQuery, schema: Lib_RequestContext_ParseSafeQuery_Schema<Output>): Lib_RequestContext_ParseSafeQuery_Returns<Output> {
  const flat: Lib_RequestContext_ParseSafeQuery_Flat = {};

  if (typeof rawQuery === 'object' && rawQuery !== null) {
    const entries: Lib_RequestContext_ParseSafeQuery_Entries = Object.entries(rawQuery);

    for (const entry of entries) {
      const value: Lib_RequestContext_ParseSafeQuery_Value = entry[1];

      if (typeof value === 'string' && value.trim() !== '') {
        Reflect.set(flat, entry[0], value.trim());
      } else if (typeof value !== 'undefined' && value !== '') {
        Reflect.set(flat, entry[0], String(value));
      }
    }
  }

  return schema.safeParse(flat);
}

/**
 * Lib - Request Context - Require Any Session.
 *
 * Resolves the signed-in person from either a password staff session or a
 * paired personal phone device for self-service My time endpoints.
 *
 * @param {Lib_RequestContext_RequireAnySession_Context}  context  - Context.
 * @param {Lib_RequestContext_RequireAnySession_Response} response - Response.
 *
 * @returns {Lib_RequestContext_RequireAnySession_Returns}
 *
 * @since 1.0.0
 */
export function requireAnySession(context: Lib_RequestContext_RequireAnySession_Context, response: Lib_RequestContext_RequireAnySession_Response): Lib_RequestContext_RequireAnySession_Returns {
  if (context['device'] !== undefined) {
    return {
      person: context['device']['person'],
      source: 'device',
    };
  }

  sendError(response, 401, 'sign_in_required', 'Sign in to continue.');

  return undefined;
}

/**
 * Lib - Request Context - Require Secure Staff Auth.
 *
 * Rejects staff password sign-in or setup over plain HTTP from non-localhost
 * origins unless ALLOW_INSECURE_HTTP is explicitly enabled for first setup.
 *
 * @param {Lib_RequestContext_RequireSecureStaffAuth_Context}  context  - Context.
 * @param {Lib_RequestContext_RequireSecureStaffAuth_Response} response - Response.
 *
 * @returns {Lib_RequestContext_RequireSecureStaffAuth_Returns}
 *
 * @since 1.0.0
 */
export function requireSecureStaffAuth(context: Lib_RequestContext_RequireSecureStaffAuth_Context, response: Lib_RequestContext_RequireSecureStaffAuth_Response): Lib_RequestContext_RequireSecureStaffAuth_Returns {
  if (context['insecureHttpBlocked'] === true) {
    sendError(
      response,
      403,
      'insecure_http',
      'Sign-in needs a secure web address (HTTPS), localhost, or ALLOW_INSECURE_HTTP=true during first setup.',
    );

    return false;
  }

  return true;
}

/**
 * Lib - Request Context - Require Staff Role.
 *
 * Verifies on the server that the current request carries an active staff
 * session with one of the allowed roles, returning 401 or 403 otherwise.
 *
 * @param {Lib_RequestContext_RequireStaffRole_Context}      context      - Context.
 * @param {Lib_RequestContext_RequireStaffRole_Response}     response     - Response.
 * @param {Lib_RequestContext_RequireStaffRole_AllowedRoles} allowedRoles - Allowed roles.
 *
 * @returns {Lib_RequestContext_RequireStaffRole_Returns}
 *
 * @since 1.0.0
 */
export function requireStaffRole(context: Lib_RequestContext_RequireStaffRole_Context, response: Lib_RequestContext_RequireStaffRole_Response, allowedRoles: Lib_RequestContext_RequireStaffRole_AllowedRoles): Lib_RequestContext_RequireStaffRole_Returns {
  const staff: Lib_RequestContext_RequireStaffRole_Staff = context['staff'];

  if (staff === undefined) {
    sendError(response, 401, 'sign_in_required', 'Sign in to continue.');

    return undefined;
  }

  if (allowedRoles.includes(staff['person']['role']) === false) {
    sendError(response, 403, 'forbidden', 'Your role cannot perform this action.');

    return undefined;
  }

  return staff;
}

/**
 * Lib - Request Context - Summarize Device Label.
 *
 * Produces a short, readable phone or browser description from User-Agent when
 * the client does not supply a custom label.
 *
 * @param {Lib_RequestContext_SummarizeDeviceLabel_UserAgent} userAgent - User agent.
 *
 * @returns {Lib_RequestContext_SummarizeDeviceLabel_Returns}
 *
 * @since 1.0.0
 */
export function summarizeDeviceLabel(userAgent: Lib_RequestContext_SummarizeDeviceLabel_UserAgent): Lib_RequestContext_SummarizeDeviceLabel_Returns {
  if (userAgent === undefined || userAgent.trim() === '') {
    return 'Web browser';
  }

  const lower: Lib_RequestContext_SummarizeDeviceLabel_Lower = userAgent.toLowerCase();
  let platform: Lib_RequestContext_SummarizeDeviceLabel_Platform = 'Browser';

  if (lower.includes('iphone') === true) {
    platform = 'iPhone';
  } else if (lower.includes('ipad') === true) {
    platform = 'iPad';
  } else if (lower.includes('android') === true) {
    platform = 'Android phone';
  } else if (lower.includes('mac os') === true || lower.includes('macintosh') === true) {
    platform = 'Mac';
  } else if (lower.includes('windows') === true) {
    platform = 'Windows PC';
  } else if (lower.includes('linux') === true) {
    platform = 'Linux';
  }

  let browser: Lib_RequestContext_SummarizeDeviceLabel_Browser = 'Web browser';

  if (lower.includes('firefox') === true) {
    browser = 'Firefox';
  } else if (lower.includes('edg/') === true) {
    browser = 'Edge';
  } else if (lower.includes('chrome') === true || lower.includes('crios') === true) {
    browser = 'Chrome';
  } else if (lower.includes('safari') === true) {
    browser = 'Safari';
  }

  return `${platform}, ${browser}`;
}
