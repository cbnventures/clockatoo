import { timingSafeEqual } from 'node:crypto';

import type {
  Lib_Http_BuildCookie_Name,
  Lib_Http_BuildCookie_Options,
  Lib_Http_BuildCookie_Parts,
  Lib_Http_BuildCookie_Returns,
  Lib_Http_BuildCookie_Value,
  Lib_Http_ClearCookie_Name,
  Lib_Http_ClearCookie_Returns,
  Lib_Http_ClearCookie_Secure,
  Lib_Http_ContentSecurityPolicy,
  Lib_Http_CookieNames,
  Lib_Http_GetRequestBaseUrl_Context,
  Lib_Http_GetRequestBaseUrl_Returns,
  Lib_Http_GetRequestHost_Context,
  Lib_Http_GetRequestHost_ForwardedHost,
  Lib_Http_GetRequestHost_RawHost,
  Lib_Http_GetRequestHost_Returns,
  Lib_Http_GetRequestHost_Trimmed,
  Lib_Http_GetRequestHostname_Context,
  Lib_Http_GetRequestHostname_Host,
  Lib_Http_GetRequestHostname_PortIndex,
  Lib_Http_GetRequestHostname_Returns,
  Lib_Http_GetRequestOrigin_Context,
  Lib_Http_GetRequestOrigin_Host,
  Lib_Http_GetRequestOrigin_Returns,
  Lib_Http_GetRequestScheme_Context,
  Lib_Http_GetRequestScheme_First,
  Lib_Http_GetRequestScheme_ForwardedProto,
  Lib_Http_GetRequestScheme_Returns,
  Lib_Http_GetWebauthnConfiguration_Context,
  Lib_Http_GetWebauthnConfiguration_Returns,
  Lib_Http_GetWebauthnConfiguration_RpName,
  Lib_Http_IsHostCharacterValid_Code,
  Lib_Http_IsHostCharacterValid_Returns,
  Lib_Http_IsLocalhostHost_Host,
  Lib_Http_IsLocalhostHost_Hostname,
  Lib_Http_IsLocalhostHost_Lower,
  Lib_Http_IsLocalhostHost_PortIndex,
  Lib_Http_IsLocalhostHost_Returns,
  Lib_Http_IsPasskeyAvailable_Context,
  Lib_Http_IsPasskeyAvailable_Hostname,
  Lib_Http_IsPasskeyAvailable_IsIp,
  Lib_Http_IsPasskeyAvailable_Returns,
  Lib_Http_IsPasskeyAvailable_Scheme,
  Lib_Http_IsValidCsrf_CookieHeader,
  Lib_Http_IsValidCsrf_Cookies,
  Lib_Http_IsValidCsrf_CookieToken,
  Lib_Http_IsValidCsrf_HeaderToken,
  Lib_Http_IsValidCsrf_Left,
  Lib_Http_IsValidCsrf_Returns,
  Lib_Http_IsValidCsrf_Right,
  Lib_Http_ParseCookies_CookieHeader,
  Lib_Http_ParseCookies_Key,
  Lib_Http_ParseCookies_Parts,
  Lib_Http_ParseCookies_RawValue,
  Lib_Http_ParseCookies_Result,
  Lib_Http_ParseCookies_Returns,
  Lib_Http_ParseCookies_SeparatorIndex,
  Lib_Http_ParseCookies_Trimmed,
  Lib_Http_PermissionsPolicy,
  Lib_Http_ReadHeaderText_Headers,
  Lib_Http_ReadHeaderText_Name,
  Lib_Http_ReadHeaderText_Raw,
  Lib_Http_ReadHeaderText_Returns,
  Lib_Http_ReadHeaderText_Value,
  Lib_Http_SendError_Code,
  Lib_Http_SendError_Issues,
  Lib_Http_SendError_Message,
  Lib_Http_SendError_Response,
  Lib_Http_SendError_Returns,
  Lib_Http_SendError_Status,
  Lib_Http_VerifySameOrigin_Context,
  Lib_Http_VerifySameOrigin_Expected,
  Lib_Http_VerifySameOrigin_Origin,
  Lib_Http_VerifySameOrigin_Returns,
} from '../types/lib/http.d.ts';

/**
 * Lib - HTTP - Content Security Policy.
 *
 * Strict same-origin policy with zero outside network sources. Blob and data
 * image URLs remain local to the browser for camera previews and QR posters.
 *
 * @since 1.0.0
 */
export const contentSecurityPolicy: Lib_Http_ContentSecurityPolicy = [
  'default-src \'self\'',
  'base-uri \'none\'',
  'connect-src \'self\'',
  'font-src \'self\'',
  'form-action \'self\'',
  'frame-ancestors \'none\'',
  'img-src \'self\' data: blob:',
  'media-src \'self\' blob:',
  'object-src \'none\'',
  'script-src \'self\'',
  'style-src \'self\'',
].join('; ');

/**
 * Lib - HTTP - Cookie Names.
 *
 * Fixed cookie identifiers for staff sessions, phone devices, and double-submit
 * CSRF tokens. Clockatoo sets only these sign-in and protection cookies.
 *
 * @since 1.0.0
 */
export const cookieNames: Lib_Http_CookieNames = {
  csrf: 'clockatoo_csrf',
  device: 'clockatoo_device',
  display: 'clockatoo_display',
  staff: 'clockatoo_staff',
};

/**
 * Lib - HTTP - Permissions Policy.
 *
 * Allows camera and geolocation only from this origin for live punch capture,
 * while explicitly blocking microphone access everywhere in the app.
 *
 * @since 1.0.0
 */
export const permissionsPolicy: Lib_Http_PermissionsPolicy = 'camera=(self), geolocation=(self), microphone=()';

/**
 * Lib - HTTP - Build Cookie.
 *
 * Formats one Set-Cookie header with Path=/, SameSite=Lax, Max-Age, optional
 * HttpOnly, and Secure when served over HTTPS.
 *
 * @param {Lib_Http_BuildCookie_Name}    name    - Name.
 * @param {Lib_Http_BuildCookie_Value}   value   - Value.
 * @param {Lib_Http_BuildCookie_Options} options - Options.
 *
 * @returns {Lib_Http_BuildCookie_Returns}
 *
 * @since 1.0.0
 */
export function buildCookie(name: Lib_Http_BuildCookie_Name, value: Lib_Http_BuildCookie_Value, options: Lib_Http_BuildCookie_Options): Lib_Http_BuildCookie_Returns {
  const parts: Lib_Http_BuildCookie_Parts = [
    `${name}=${value}`,
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${String(options['maxAgeSeconds'])}`,
  ];

  if (options['httpOnly'] === true) {
    parts.push('HttpOnly');
  }

  if (options['secure'] === true) {
    parts.push('Secure');
  }

  return parts.join('; ');
}

/**
 * Lib - HTTP - Clear Cookie.
 *
 * Formats an expired HttpOnly Set-Cookie header to sign out a staff session or
 * phone device cleanly on the browser.
 *
 * @param {Lib_Http_ClearCookie_Name}   name   - Name.
 * @param {Lib_Http_ClearCookie_Secure} secure - Secure.
 *
 * @returns {Lib_Http_ClearCookie_Returns}
 *
 * @since 1.0.0
 */
export function clearCookie(name: Lib_Http_ClearCookie_Name, secure: Lib_Http_ClearCookie_Secure): Lib_Http_ClearCookie_Returns {
  return buildCookie(name, '', {
    httpOnly: true,
    maxAgeSeconds: 0,
    secure,
  });
}

/**
 * Lib - HTTP - Get Request Base URL.
 *
 * Returns PUBLIC_BASE_URL when configured, otherwise derives the origin from
 * the incoming request so links survive server address changes.
 *
 * @param {Lib_Http_GetRequestBaseUrl_Context} context - Context.
 *
 * @returns {Lib_Http_GetRequestBaseUrl_Returns}
 *
 * @since 1.0.0
 */
export function getRequestBaseUrl(context: Lib_Http_GetRequestBaseUrl_Context): Lib_Http_GetRequestBaseUrl_Returns {
  if (context['publicBaseUrl'] !== undefined && context['publicBaseUrl'] !== '') {
    return context['publicBaseUrl'];
  }

  return getRequestOrigin(context);
}

/**
 * Lib - HTTP - Get Request Host.
 *
 * Reads the lowercase Host header, preferring X-Forwarded-Host only when the
 * connection came from a configured trusted proxy.
 *
 * @param {Lib_Http_GetRequestHost_Context} context - Context.
 *
 * @returns {Lib_Http_GetRequestHost_Returns}
 *
 * @since 1.0.0
 */
export function getRequestHost(context: Lib_Http_GetRequestHost_Context): Lib_Http_GetRequestHost_Returns {
  const forwardedHost: Lib_Http_GetRequestHost_ForwardedHost = (context['proxyTrusted'] === true) ? readHeaderText(context['headers'], 'x-forwarded-host') : undefined;
  const rawHost: Lib_Http_GetRequestHost_RawHost = (forwardedHost !== undefined) ? (forwardedHost.split(',')[0] ?? '') : (readHeaderText(context['headers'], 'host') ?? '');
  const trimmed: Lib_Http_GetRequestHost_Trimmed = rawHost.trim().toLowerCase();

  if (trimmed === '' || trimmed.length > 255) {
    return '';
  }

  for (let index = 0; index < trimmed.length; index += 1) {
    if (isHostCharacterValid(trimmed.charCodeAt(index)) === false) {
      return '';
    }
  }

  return trimmed;
}

/**
 * Lib - HTTP - Get Request Hostname.
 *
 * Strips any port number from the validated request host so WebAuthn relying
 * party checks and passkey availability operate on the bare hostname.
 *
 * @param {Lib_Http_GetRequestHostname_Context} context - Context.
 *
 * @returns {Lib_Http_GetRequestHostname_Returns}
 *
 * @since 1.0.0
 */
export function getRequestHostname(context: Lib_Http_GetRequestHostname_Context): Lib_Http_GetRequestHostname_Returns {
  const host: Lib_Http_GetRequestHostname_Host = getRequestHost(context);

  if (host === '') {
    return '';
  }

  if (host.startsWith('[') === true) {
    const closing: Lib_Http_GetRequestHostname_PortIndex = host.indexOf(']');

    return (closing === -1) ? host : host.slice(0, closing + 1);
  }

  const portIndex: Lib_Http_GetRequestHostname_PortIndex = host.indexOf(':');

  return (portIndex === -1) ? host : host.slice(0, portIndex);
}

/**
 * Lib - HTTP - Get Webauthn Configuration.
 *
 * Builds the origin, relying party ID, and display name for WebAuthn passkey
 * registration and sign-in from the incoming request context.
 *
 * @param {Lib_Http_GetWebauthnConfiguration_Context} context - Context.
 * @param {Lib_Http_GetWebauthnConfiguration_RpName}  rpName  - Rp name.
 *
 * @returns {Lib_Http_GetWebauthnConfiguration_Returns}
 *
 * @since 1.0.0
 */
export function getWebauthnConfiguration(context: Lib_Http_GetWebauthnConfiguration_Context, rpName: Lib_Http_GetWebauthnConfiguration_RpName = 'Clockatoo'): Lib_Http_GetWebauthnConfiguration_Returns {
  return {
    origin: getRequestOrigin(context),
    rpId: getRequestHostname(context),
    rpName,
  };
}

/**
 * Lib - HTTP - Is Passkey Available.
 *
 * Gates WebAuthn passkeys to HTTPS origins or localhost hostnames, refusing
 * bare IP addresses because browsers do not permit them as relying party IDs.
 *
 * @param {Lib_Http_IsPasskeyAvailable_Context} context - Context.
 *
 * @returns {Lib_Http_IsPasskeyAvailable_Returns}
 *
 * @since 1.0.0
 */
export function isPasskeyAvailable(context: Lib_Http_IsPasskeyAvailable_Context): Lib_Http_IsPasskeyAvailable_Returns {
  const hostname: Lib_Http_IsPasskeyAvailable_Hostname = getRequestHostname(context);

  if (hostname === '') {
    return false;
  }

  const isIp: Lib_Http_IsPasskeyAvailable_IsIp = (
    Array.from(hostname).every((character) => (
      (
        character >= '0'
        && character <= '9'
      )
      || character === '.'
    )) === true
    || hostname.includes(':') === true
    || hostname.startsWith('[') === true
  );

  if (isIp === true) {
    return false;
  }

  const scheme: Lib_Http_IsPasskeyAvailable_Scheme = getRequestScheme(context);

  return (
    scheme === 'https'
    || hostname === 'localhost'
    || hostname.endsWith('.localhost') === true
  );
}

/**
 * Lib - HTTP - Get Request Origin.
 *
 * Combines the trusted scheme and validated host into the expected Origin
 * header value for same-origin protection and link generation.
 *
 * @param {Lib_Http_GetRequestOrigin_Context} context - Context.
 *
 * @returns {Lib_Http_GetRequestOrigin_Returns}
 *
 * @since 1.0.0
 */
export function getRequestOrigin(context: Lib_Http_GetRequestOrigin_Context): Lib_Http_GetRequestOrigin_Returns {
  const host: Lib_Http_GetRequestOrigin_Host = getRequestHost(context);

  if (host === '') {
    return '';
  }

  return `${getRequestScheme(context)}://${host}`;
}

/**
 * Lib - HTTP - Get Request Scheme.
 *
 * Resolves whether the visitor arrived over https, believing X-Forwarded-Proto
 * only when the connecting peer is in TRUSTED_PROXIES.
 *
 * @param {Lib_Http_GetRequestScheme_Context} context - Context.
 *
 * @returns {Lib_Http_GetRequestScheme_Returns}
 *
 * @since 1.0.0
 */
export function getRequestScheme(context: Lib_Http_GetRequestScheme_Context): Lib_Http_GetRequestScheme_Returns {
  if (context['isEncrypted'] === true) {
    return 'https';
  }

  if (context['proxyTrusted'] === true) {
    const forwardedProto: Lib_Http_GetRequestScheme_ForwardedProto = readHeaderText(context['headers'], 'x-forwarded-proto');

    if (forwardedProto !== undefined) {
      const first: Lib_Http_GetRequestScheme_First = (forwardedProto.split(',')[0] ?? '').trim().toLowerCase();

      if (first === 'https') {
        return 'https';
      }
    }
  }

  return 'http';
}

/**
 * Lib - HTTP - Is Localhost Host.
 *
 * Checks whether a Host header targets localhost, 127.0.0.1, or [::1], where
 * browsers grant secure-context privileges over plain HTTP for local testing.
 *
 * @param {Lib_Http_IsLocalhostHost_Host} host - Host.
 *
 * @returns {Lib_Http_IsLocalhostHost_Returns}
 *
 * @since 1.0.0
 */
export function isLocalhostHost(host: Lib_Http_IsLocalhostHost_Host): Lib_Http_IsLocalhostHost_Returns {
  const lower: Lib_Http_IsLocalhostHost_Lower = host.trim().toLowerCase();

  if (lower.startsWith('[') === true) {
    const hostname: Lib_Http_IsLocalhostHost_Hostname = lower.slice(0, lower.indexOf(']') + 1);

    return hostname === '[::1]';
  }

  const portIndex: Lib_Http_IsLocalhostHost_PortIndex = lower.indexOf(':');
  const hostname: Lib_Http_IsLocalhostHost_Hostname = (portIndex === -1) ? lower : lower.slice(0, portIndex);

  return (
    hostname === 'localhost'
    || hostname === '127.0.0.1'
    || hostname.endsWith('.localhost') === true
  );
}

/**
 * Lib - HTTP - Is Valid Csrf.
 *
 * Compares the double-submit CSRF cookie and X-CSRF-Token header in constant
 * time so cross-site requests cannot submit state-changing actions.
 *
 * @param {Lib_Http_IsValidCsrf_CookieHeader} cookieHeader - Cookie header.
 * @param {Lib_Http_IsValidCsrf_HeaderToken}  headerToken  - Header token.
 *
 * @returns {Lib_Http_IsValidCsrf_Returns}
 *
 * @since 1.0.0
 */
export function isValidCsrf(cookieHeader: Lib_Http_IsValidCsrf_CookieHeader, headerToken: Lib_Http_IsValidCsrf_HeaderToken): Lib_Http_IsValidCsrf_Returns {
  if (headerToken === undefined || headerToken.length < 16) {
    return false;
  }

  const cookies: Lib_Http_IsValidCsrf_Cookies = parseCookies(cookieHeader);
  const cookieToken: Lib_Http_IsValidCsrf_CookieToken = cookies[cookieNames['csrf']];

  if (cookieToken === undefined || cookieToken.length !== headerToken.length) {
    return false;
  }

  const left: Lib_Http_IsValidCsrf_Left = Buffer.from(cookieToken, 'utf8');
  const right: Lib_Http_IsValidCsrf_Right = Buffer.from(headerToken, 'utf8');

  return left.length === right.length && timingSafeEqual(left, right) === true;
}

/**
 * Lib - HTTP - Parse Cookies.
 *
 * Parses an incoming Cookie header into a plain key-value map while ignoring
 * malformed pairs or invalid URI sequences.
 *
 * @param {Lib_Http_ParseCookies_CookieHeader} cookieHeader - Cookie header.
 *
 * @returns {Lib_Http_ParseCookies_Returns}
 *
 * @since 1.0.0
 */
export function parseCookies(cookieHeader: Lib_Http_ParseCookies_CookieHeader): Lib_Http_ParseCookies_Returns {
  const result: Lib_Http_ParseCookies_Result = {};

  if (cookieHeader === undefined || cookieHeader.trim() === '') {
    return result;
  }

  const parts: Lib_Http_ParseCookies_Parts = cookieHeader.split(';');

  for (const part of parts) {
    const trimmed: Lib_Http_ParseCookies_Trimmed = part.trim();
    const separatorIndex: Lib_Http_ParseCookies_SeparatorIndex = trimmed.indexOf('=');

    if (separatorIndex <= 0) {
      continue;
    }

    const key: Lib_Http_ParseCookies_Key = trimmed.slice(0, separatorIndex).trim();
    const rawValue: Lib_Http_ParseCookies_RawValue = trimmed.slice(separatorIndex + 1).trim();

    try {
      Reflect.set(result, key, decodeURIComponent(rawValue));
    } catch {
      // Ignore malformed percent-encoding rather than throwing on a bad cookie.
    }
  }

  return result;
}

/**
 * Lib - HTTP - Send Error.
 *
 * Writes the uniform JSON error envelope with optional per-field validation
 * issues for inline form error rendering.
 *
 * @param {Lib_Http_SendError_Response} response - Response.
 * @param {Lib_Http_SendError_Status}   status   - Status.
 * @param {Lib_Http_SendError_Code}     code     - Code.
 * @param {Lib_Http_SendError_Message}  message  - Message.
 * @param {Lib_Http_SendError_Issues}   [issues] - Issues.
 *
 * @returns {Lib_Http_SendError_Returns}
 *
 * @since 1.0.0
 */
export function sendError(response: Lib_Http_SendError_Response, status: Lib_Http_SendError_Status, code: Lib_Http_SendError_Code, message: Lib_Http_SendError_Message, issues?: Lib_Http_SendError_Issues): Lib_Http_SendError_Returns {
  response.status(status).json({
    error: {
      code,
      message,
      ...((issues === undefined) ? {} : { issues }),
    },
  });

  return;
}

/**
 * Lib - HTTP - Verify Same Origin.
 *
 * Checks that a state-changing request carries an Origin header matching the
 * request's own scheme and host, surviving server address changes cleanly.
 *
 * @param {Lib_Http_VerifySameOrigin_Context} context - Context.
 *
 * @returns {Lib_Http_VerifySameOrigin_Returns}
 *
 * @since 1.0.0
 */
export function verifySameOrigin(context: Lib_Http_VerifySameOrigin_Context): Lib_Http_VerifySameOrigin_Returns {
  const origin: Lib_Http_VerifySameOrigin_Origin = readHeaderText(context['headers'], 'origin');
  const expected: Lib_Http_VerifySameOrigin_Expected = getRequestOrigin(context);

  if (origin === undefined || expected === '') {
    return false;
  }

  return origin.trim().toLowerCase() === expected.toLowerCase();
}

/**
 * Lib - HTTP - Is Host Character Valid.
 *
 * Restricts Host headers to hostname letters, digits, dots, hyphens, colons,
 * and IPv6 brackets so injected paths or delimiters cannot pass.
 *
 * @param {Lib_Http_IsHostCharacterValid_Code} code - Code.
 *
 * @returns {Lib_Http_IsHostCharacterValid_Returns}
 *
 * @since 1.0.0
 */
function isHostCharacterValid(code: Lib_Http_IsHostCharacterValid_Code): Lib_Http_IsHostCharacterValid_Returns {
  return (
    (
      code >= 48
      && code <= 57
    )
    || (
      code >= 97
      && code <= 122
    )
    || code === 45
    || code === 46
    || code === 58
    || code === 91
    || code === 93
  );
}

/**
 * Lib - HTTP - Read Header Text.
 *
 * Reads one header value from Node's incoming header map, joining array values
 * with commas and normalizing blank strings to undefined.
 *
 * @param {Lib_Http_ReadHeaderText_Headers} headers - Headers.
 * @param {Lib_Http_ReadHeaderText_Name}    name    - Name.
 *
 * @returns {Lib_Http_ReadHeaderText_Returns}
 *
 * @since 1.0.0
 */
function readHeaderText(headers: Lib_Http_ReadHeaderText_Headers, name: Lib_Http_ReadHeaderText_Name): Lib_Http_ReadHeaderText_Returns {
  const raw: Lib_Http_ReadHeaderText_Raw = headers[name];

  if (raw === undefined) {
    return undefined;
  }

  const value: Lib_Http_ReadHeaderText_Value = (Array.isArray(raw) === true) ? raw.join(', ') : raw;

  return (value.trim() === '') ? undefined : value.trim();
}
