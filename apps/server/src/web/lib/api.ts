import type {
  Web_Lib_Api_ApiDownloadFile_Anchor,
  Web_Lib_Api_ApiDownloadFile_Blob,
  Web_Lib_Api_ApiDownloadFile_Body,
  Web_Lib_Api_ApiDownloadFile_CsrfToken,
  Web_Lib_Api_ApiDownloadFile_ErrorObject,
  Web_Lib_Api_ApiDownloadFile_FallbackFileName,
  Web_Lib_Api_ApiDownloadFile_FileName,
  Web_Lib_Api_ApiDownloadFile_Headers,
  Web_Lib_Api_ApiDownloadFile_HeaderValue,
  Web_Lib_Api_ApiDownloadFile_Index,
  Web_Lib_Api_ApiDownloadFile_Number,
  Web_Lib_Api_ApiDownloadFile_NumberMaybe,
  Web_Lib_Api_ApiDownloadFile_ObjectUrl,
  Web_Lib_Api_ApiDownloadFile_Path,
  Web_Lib_Api_ApiDownloadFile_RawPayload,
  Web_Lib_Api_ApiDownloadFile_Response,
  Web_Lib_Api_ApiDownloadFile_Returns,
  Web_Lib_Api_ApiRequest_CsrfToken,
  Web_Lib_Api_ApiRequest_ErrorObject,
  Web_Lib_Api_ApiRequest_Headers,
  Web_Lib_Api_ApiRequest_Method,
  Web_Lib_Api_ApiRequest_Options,
  Web_Lib_Api_ApiRequest_Path,
  Web_Lib_Api_ApiRequest_RawPayload,
  Web_Lib_Api_ApiRequest_RequestInit,
  Web_Lib_Api_ApiRequest_Response,
  Web_Lib_Api_ApiRequest_Returns,
  Web_Lib_Api_ClearFieldError_Key,
  Web_Lib_Api_ClearFieldError_Map,
  Web_Lib_Api_ClearFieldError_Next,
  Web_Lib_Api_ClearFieldError_Returns,
  Web_Lib_Api_FormatDurationMinutes_Hours,
  Web_Lib_Api_FormatDurationMinutes_Minutes,
  Web_Lib_Api_FormatDurationMinutes_Remaining,
  Web_Lib_Api_FormatDurationMinutes_Returns,
  Web_Lib_Api_FormatTimeInZone_Date,
  Web_Lib_Api_FormatTimeInZone_IsoOrMs,
  Web_Lib_Api_FormatTimeInZone_Returns,
  Web_Lib_Api_FormatTimeInZone_TimeZone,
  Web_Lib_Api_IssuesToFieldMap_Issues,
  Web_Lib_Api_IssuesToFieldMap_Map,
  Web_Lib_Api_IssuesToFieldMap_Returns,
  Web_Lib_Api_ReadCsrfToken_Parts,
  Web_Lib_Api_ReadCsrfToken_Returns,
  Web_Lib_Api_ReadCsrfToken_Trimmed,
  Web_Lib_Api_SvgToDataUrl_Returns,
  Web_Lib_Api_SvgToDataUrl_Svg,
} from '@/types/web/lib/api.d.ts';

/**
 * API - Download File.
 *
 * Posts a CSRF-protected export request, parses server error envelopes inline
 * on failure, or triggers a real browser file download with delayed URL cleanup
 * so Safari and WebKit always finish reading the blob.
 *
 * @param {Web_Lib_Api_ApiDownloadFile_Path}             path             - Path.
 * @param {Web_Lib_Api_ApiDownloadFile_Body}             body             - Body.
 * @param {Web_Lib_Api_ApiDownloadFile_FallbackFileName} fallbackFileName - Fallback file name.
 *
 * @returns {Web_Lib_Api_ApiDownloadFile_Returns}
 *
 * @since 1.0.0
 */
export async function apiDownloadFile(path: Web_Lib_Api_ApiDownloadFile_Path, body: Web_Lib_Api_ApiDownloadFile_Body, fallbackFileName: Web_Lib_Api_ApiDownloadFile_FallbackFileName): Web_Lib_Api_ApiDownloadFile_Returns {
  const headers: Web_Lib_Api_ApiDownloadFile_Headers = {
    'Content-Type': 'application/json',
  };
  const csrfToken: Web_Lib_Api_ApiDownloadFile_CsrfToken = readCsrfToken();

  if (csrfToken !== '') {
    Reflect.set(headers, 'X-CSRF-Token', csrfToken);
  }

  try {
    const response: Web_Lib_Api_ApiDownloadFile_Response = await fetch(path, {
      body: JSON.stringify(body),
      credentials: 'same-origin',
      headers,
      method: 'POST',
    });

    if (response.ok === false) {
      const payload: Web_Lib_Api_ApiDownloadFile_RawPayload = await response.json().catch(() => ({}));
      const errorObject: Web_Lib_Api_ApiDownloadFile_ErrorObject = payload['error'] as Web_Lib_Api_ApiDownloadFile_ErrorObject;

      return {
        error: errorObject ?? {
          code: 'download_failed',
          message: 'Could not build that export file. Try again.',
        },
        ok: false,
        status: response.status,
      };
    }

    const disposition: Web_Lib_Api_ApiDownloadFile_HeaderValue = response.headers.get('Content-Disposition');
    let fileName: Web_Lib_Api_ApiDownloadFile_FileName = fallbackFileName;

    if (disposition !== null) {
      const marker: Web_Lib_Api_ApiDownloadFile_FileName = 'filename="';
      const startIndex: Web_Lib_Api_ApiDownloadFile_Index = disposition.indexOf(marker);

      if (startIndex !== -1) {
        const valueStart: Web_Lib_Api_ApiDownloadFile_Index = startIndex + marker.length;
        const endIndex: Web_Lib_Api_ApiDownloadFile_Index = disposition.indexOf('"', valueStart);

        if (endIndex > valueStart) {
          fileName = disposition.slice(valueStart, endIndex);
        }
      }
    }

    const blob: Web_Lib_Api_ApiDownloadFile_Blob = await response.blob();
    const objectUrl: Web_Lib_Api_ApiDownloadFile_ObjectUrl = URL.createObjectURL(blob);
    const anchor: Web_Lib_Api_ApiDownloadFile_Anchor = document.createElement('a');

    anchor.href = objectUrl;
    anchor.download = fileName;
    anchor.style.display = 'none';

    document.body.appendChild(anchor);

    anchor.click();

    anchor.remove();

    setTimeout(() => {
      URL.revokeObjectURL(objectUrl);

      return;
    }, 1000);

    const rawExportId: Web_Lib_Api_ApiDownloadFile_HeaderValue = response.headers.get('X-Clockatoo-Export-Id');
    const rawRevision: Web_Lib_Api_ApiDownloadFile_HeaderValue = response.headers.get('X-Clockatoo-Export-Revision');
    const parsedExportId: Web_Lib_Api_ApiDownloadFile_Number = (rawExportId !== null) ? Number(rawExportId) : Number.NaN;
    const parsedRevision: Web_Lib_Api_ApiDownloadFile_Number = (rawRevision !== null) ? Number(rawRevision) : Number.NaN;
    const exportId: Web_Lib_Api_ApiDownloadFile_NumberMaybe = (Number.isInteger(parsedExportId) === true) ? parsedExportId : null;
    const revision: Web_Lib_Api_ApiDownloadFile_NumberMaybe = (Number.isInteger(parsedRevision) === true) ? parsedRevision : null;

    return {
      data: {
        exportId,
        fileName,
        fileSha256: response.headers.get('X-Clockatoo-Export-Sha256'),
        isDraft: response.headers.get('X-Clockatoo-Export-Draft') === 'true',
        revision,
      },
      ok: true,
      status: response.status,
    };
  } catch {
    return {
      error: {
        code: 'network_error',
        message: 'Could not reach the time clock server. Check your connection and try again.',
      },
      ok: false,
      status: 0,
    };
  }
}

/**
 * API - Request.
 *
 * Sends a same-origin JSON API request with the double-submit CSRF header on
 * state-changing verbs and normalizes both success and error responses.
 *
 * @param {Web_Lib_Api_ApiRequest_Path}    path      - Path.
 * @param {Web_Lib_Api_ApiRequest_Options} [options] - Options.
 *
 * @returns {Web_Lib_Api_ApiRequest_Returns<Data>}
 *
 * @since 1.0.0
 */
export async function apiRequest<Data>(path: Web_Lib_Api_ApiRequest_Path, options?: Web_Lib_Api_ApiRequest_Options): Web_Lib_Api_ApiRequest_Returns<Data> {
  const method: Web_Lib_Api_ApiRequest_Method = (options !== undefined && options['method'] !== undefined) ? options['method'] : 'GET';
  const headers: Web_Lib_Api_ApiRequest_Headers = {};

  if (method !== 'GET') {
    const csrfToken: Web_Lib_Api_ApiRequest_CsrfToken = readCsrfToken();

    if (csrfToken !== '') {
      Reflect.set(headers, 'X-CSRF-Token', csrfToken);
    }
  }

  if (options !== undefined && options['body'] !== undefined) {
    Reflect.set(headers, 'Content-Type', 'application/json');
  }

  try {
    const requestInit: Web_Lib_Api_ApiRequest_RequestInit = {
      credentials: 'same-origin',
      headers,
      method,
    };

    if (options !== undefined && options['body'] !== undefined) {
      Reflect.set(requestInit, 'body', JSON.stringify(options['body']));
    }

    const response: Web_Lib_Api_ApiRequest_Response = await fetch(path, requestInit);
    const payload: Web_Lib_Api_ApiRequest_RawPayload = await response.json().catch(() => ({}));

    if (response.ok === false) {
      const errorObject: Web_Lib_Api_ApiRequest_ErrorObject = payload['error'] as Web_Lib_Api_ApiRequest_ErrorObject;

      return {
        error: errorObject ?? {
          code: 'request_failed',
          message: 'The server returned an unexpected response. Try again.',
        },
        ok: false,
        status: response.status,
      };
    }

    return {
      data: payload as Data,
      ok: true,
      status: response.status,
    };
  } catch {
    return {
      error: {
        code: 'network_error',
        message: 'Could not reach the time clock server. Check your connection and try again.',
      },
      ok: false,
      status: 0,
    };
  }
}

/**
 * API - Clear Field Error.
 *
 * Returns a copy of a field error map with one key deleted so invalid styling
 * and aria-invalid clear cleanly as soon as the user edits that input.
 *
 * @param {Web_Lib_Api_ClearFieldError_Map} map - Map.
 * @param {Web_Lib_Api_ClearFieldError_Key} key - Key.
 *
 * @returns {Web_Lib_Api_ClearFieldError_Returns}
 *
 * @since 1.0.0
 */
export function clearFieldError(map: Web_Lib_Api_ClearFieldError_Map, key: Web_Lib_Api_ClearFieldError_Key): Web_Lib_Api_ClearFieldError_Returns {
  if (Reflect.get(map, key) === undefined) {
    return map;
  }

  const next: Web_Lib_Api_ClearFieldError_Next = { ...map };

  Reflect.deleteProperty(next, key);

  return next;
}

/**
 * API - Format Duration Minutes.
 *
 * Renders whole worked minutes into a compact readable summary such as
 * "2h 15m" or "0h 00m" for the Clock Done confirmation card.
 *
 * @param {Web_Lib_Api_FormatDurationMinutes_Minutes} minutes - Minutes.
 *
 * @returns {Web_Lib_Api_FormatDurationMinutes_Returns}
 *
 * @since 1.0.0
 */
export function formatDurationMinutes(minutes: Web_Lib_Api_FormatDurationMinutes_Minutes): Web_Lib_Api_FormatDurationMinutes_Returns {
  const hours: Web_Lib_Api_FormatDurationMinutes_Hours = Math.floor(Math.max(0, minutes) / 60);
  const remaining: Web_Lib_Api_FormatDurationMinutes_Remaining = Math.max(0, minutes) % 60;

  return `${String(hours)}h ${String(remaining).padStart(2, '0')}m`;
}

/**
 * API - Format Time In Zone.
 *
 * Formats a server UTC timestamp or millisecond value in the company's time
 * zone so all punch confirmations match company time.
 *
 * @param {Web_Lib_Api_FormatTimeInZone_IsoOrMs}  isoOrMs  - Iso or ms.
 * @param {Web_Lib_Api_FormatTimeInZone_TimeZone} timeZone - Time zone.
 *
 * @returns {Web_Lib_Api_FormatTimeInZone_Returns}
 *
 * @since 1.0.0
 */
export function formatTimeInZone(isoOrMs: Web_Lib_Api_FormatTimeInZone_IsoOrMs, timeZone: Web_Lib_Api_FormatTimeInZone_TimeZone): Web_Lib_Api_FormatTimeInZone_Returns {
  const date: Web_Lib_Api_FormatTimeInZone_Date = new Date(isoOrMs);

  try {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: timeZone ?? undefined,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  }
}

/**
 * API - Issues To Field Map.
 *
 * Maps API validation issues into a lookup dictionary keyed by field name so
 * each form control shows its own inline error message.
 *
 * @param {Web_Lib_Api_IssuesToFieldMap_Issues} issues - Issues.
 *
 * @returns {Web_Lib_Api_IssuesToFieldMap_Returns}
 *
 * @since 1.0.0
 */
export function issuesToFieldMap(issues: Web_Lib_Api_IssuesToFieldMap_Issues): Web_Lib_Api_IssuesToFieldMap_Returns {
  const map: Web_Lib_Api_IssuesToFieldMap_Map = {};

  if (issues === undefined) {
    return map;
  }

  for (const issue of issues) {
    if (Reflect.get(map, issue['field']) === undefined) {
      Reflect.set(map, issue['field'], issue['message']);
    }
  }

  return map;
}

/**
 * API - Read Csrf Token.
 *
 * Reads the readable clockatoo_csrf cookie from document.cookie for inclusion
 * in the X-CSRF-Token header on mutating API calls.
 *
 * @returns {Web_Lib_Api_ReadCsrfToken_Returns}
 *
 * @since 1.0.0
 */
export function readCsrfToken(): Web_Lib_Api_ReadCsrfToken_Returns {
  const parts: Web_Lib_Api_ReadCsrfToken_Parts = document.cookie.split(';');

  for (const part of parts) {
    const trimmed: Web_Lib_Api_ReadCsrfToken_Trimmed = part.trim();

    if (trimmed.startsWith('clockatoo_csrf=') === true) {
      return decodeURIComponent(trimmed.slice('clockatoo_csrf='.length));
    }
  }

  return '';
}

/**
 * API - Svg To Data URL.
 *
 * Encodes an SVG string from the server into a safe img data URL so QR codes
 * render under strict CSP without raw HTML injection.
 *
 * @param {Web_Lib_Api_SvgToDataUrl_Svg} svg - Svg.
 *
 * @returns {Web_Lib_Api_SvgToDataUrl_Returns}
 *
 * @since 1.0.0
 */
export function svgToDataUrl(svg: Web_Lib_Api_SvgToDataUrl_Svg): Web_Lib_Api_SvgToDataUrl_Returns {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
