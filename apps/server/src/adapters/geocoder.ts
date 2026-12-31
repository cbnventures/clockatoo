import { readAppVersion } from '../lib/system-jobs.js';

import type {
  Adapters_Geocoder_Bool,
  Adapters_Geocoder_Cache,
  Adapters_Geocoder_Controller,
  Adapters_Geocoder_FetchOutcome,
  Adapters_Geocoder_FetchPromise,
  Adapters_Geocoder_MaybeEntry,
  Adapters_Geocoder_MaybeString,
  Adapters_Geocoder_Number,
  Adapters_Geocoder_RawRecord,
  Adapters_Geocoder_Response,
  Adapters_Geocoder_Results,
  Adapters_Geocoder_SearchPromise,
  Adapters_Geocoder_Signal,
  Adapters_Geocoder_String,
  Adapters_Geocoder_StringArray,
  Adapters_Geocoder_Timer,
  Adapters_Geocoder_Unknown,
  Adapters_Geocoder_Url,
  Adapters_Geocoder_Void,
} from '../types/adapters/geocoder.d.ts';

/**
 * Adapters - Geocoder - User Agent.
 *
 * Compliant User-Agent header sent to Nominatim-compatible geocoding services
 * without forwarding any client IP address.
 *
 * @since 1.0.0
 */
const geocoderUserAgent: Adapters_Geocoder_String = `Clockatoo/${readAppVersion()} (self-hosted time clock; +https://github.com/cbnventures/clockatoo)`;

/**
 * Adapters - Geocoder - Cache Ttl Ms.
 *
 * Duration in milliseconds to keep cached address lookup results in memory
 * before re-querying the upstream geocoder.
 *
 * @since 1.0.0
 */
const geocoderCacheTtlMs: Adapters_Geocoder_Number = 10 * 60 * 1000;

/**
 * Adapters - Geocoder - Cache Max Entries.
 *
 * Upper bound on in-memory geocoder cache entries to prevent unbounded memory
 * growth on long-running servers.
 *
 * @since 1.0.0
 */
const geocoderCacheMaxEntries: Adapters_Geocoder_Number = 200;

/**
 * Adapters - Geocoder - Timeout Ms.
 *
 * Request timeout in milliseconds shared across the initial upstream geocoding
 * request and any lightweight fallback retries.
 *
 * @since 1.0.0
 */
const geocoderTimeoutMs: Adapters_Geocoder_Number = 8000;

/**
 * Adapters - Geocoder - Suite Keywords.
 *
 * Case-insensitive secondary unit prefixes stripped during fallback geocoding
 * retries when an initial query returns zero results.
 *
 * @since 1.0.0
 */
const suiteKeywords: Adapters_Geocoder_StringArray = [
  'suite',
  'ste',
  'ste.',
  'apt',
  'apt.',
  'unit',
  'floor',
  'fl',
  'fl.',
];

/**
 * Adapters - Geocoder - Cache.
 *
 * Short-lived in-memory cache of normalized address lookup responses keyed by
 * configured base URL and lowercased query.
 *
 * @since 1.0.0
 */
const geocoderCache: Adapters_Geocoder_Cache = new Map();

/**
 * Adapters - Geocoder - Clear Geocoder Cache.
 *
 * Clears all cached geocoder responses from memory, primarily for isolated
 * unit tests.
 *
 * @returns {Adapters_Geocoder_Void}
 *
 * @since 1.0.0
 */
export function clearGeocoderCache(): Adapters_Geocoder_Void {
  geocoderCache.clear();

  return;
}

/**
 * Adapters - Geocoder - Search Address.
 *
 * Queries the configured Nominatim-compatible geocoder endpoint with %20 URL
 * encoding, lightweight Queens-hyphen and suite/unit fallback retries, a
 * compliant User-Agent, short in-memory cache, and zero client IP forwarding.
 *
 * @param {Adapters_Geocoder_String} baseUrl - Base url.
 * @param {Adapters_Geocoder_String} query   - Query.
 *
 * @returns {Adapters_Geocoder_SearchPromise}
 *
 * @since 1.0.0
 */
export async function searchAddress(baseUrl: Adapters_Geocoder_String, query: Adapters_Geocoder_String): Adapters_Geocoder_SearchPromise {
  const trimmed: Adapters_Geocoder_String = query.trim();

  if (trimmed.length < 2 || trimmed.length > 200) {
    return {
      error: 'Enter at least 2 characters to search for an address.',
      ok: false,
      results: [],
      status: 400,
    };
  }

  const cacheKey: Adapters_Geocoder_String = `${baseUrl}|${trimmed.toLowerCase()}`;
  const nowMs: Adapters_Geocoder_Number = Date.now();
  const cached: Adapters_Geocoder_MaybeEntry = geocoderCache.get(cacheKey);

  if (cached !== undefined && cached['expiresAtMs'] > nowMs) {
    return {
      ok: true,
      results: cached['results'],
      status: 200,
    };
  }

  const initialUrl: Adapters_Geocoder_MaybeString = buildGeocoderRequestUrl(baseUrl, trimmed);

  if (initialUrl === undefined) {
    return {
      error: 'Invalid geocoder URL configuration.',
      ok: false,
      results: [],
      status: 500,
    };
  }

  const controller: Adapters_Geocoder_Controller = new AbortController();
  const timeout: Adapters_Geocoder_Timer = setTimeout(() => {
    controller.abort();

    return;
  }, geocoderTimeoutMs);

  try {
    let best: Adapters_Geocoder_FetchOutcome = await fetchGeocoderUrl(initialUrl, controller['signal']);
    let retryFailed: Adapters_Geocoder_Bool = false;

    if (best['ok'] === false) {
      return {
        error: best['error'] ?? 'Could not reach the address lookup service.',
        ok: false,
        results: [],
        status: best['status'],
      };
    }

    const dehyphenated: Adapters_Geocoder_MaybeString = stripLeadingQueensHyphen(trimmed);

    // Retry 1: Queens-style hyphenated house number (e.g. "45-23 243rd street" -> "4523 243rd street")
    // when initial query returns 0 results or no house-level match.
    if (best['results'].length === 0 || best['hasHouseMatch'] === false) {
      if (dehyphenated !== undefined) {
        const retryUrl: Adapters_Geocoder_MaybeString = buildGeocoderRequestUrl(baseUrl, dehyphenated);

        if (retryUrl !== undefined) {
          const retryOutcome: Adapters_Geocoder_FetchOutcome = await fetchGeocoderUrl(retryUrl, controller['signal']);

          if (retryOutcome['ok'] === false) {
            retryFailed = true;
          } else if (
            retryOutcome['hasHouseMatch'] === true
            || (
              best['results'].length === 0
              && retryOutcome['results'].length > 0
            )
          ) {
            best = retryOutcome;
          }
        }
      }
    }

    // Retry 2: Strip suite/unit/floor tokens (Suite, Ste, Apt, Unit, Floor, Fl, #...) when query still returns 0 results.
    if (best['results'].length === 0) {
      const baseForSuiteStrip: Adapters_Geocoder_String = dehyphenated ?? trimmed;
      const withoutSuite: Adapters_Geocoder_MaybeString = stripSuiteOrUnit(baseForSuiteStrip);

      if (withoutSuite !== undefined) {
        const retryUrl: Adapters_Geocoder_MaybeString = buildGeocoderRequestUrl(baseUrl, withoutSuite);

        if (retryUrl !== undefined) {
          const retryOutcome: Adapters_Geocoder_FetchOutcome = await fetchGeocoderUrl(retryUrl, controller['signal']);

          if (retryOutcome['ok'] === false) {
            retryFailed = true;
          } else if (retryOutcome['results'].length > 0) {
            best = retryOutcome;
          }
        }
      }
    }

    if (retryFailed === false) {
      if (geocoderCache['size'] >= geocoderCacheMaxEntries) {
        const oldestKey: Adapters_Geocoder_MaybeString = geocoderCache.keys().next()['value'];

        if (oldestKey !== undefined) {
          geocoderCache.delete(oldestKey);
        }
      }

      geocoderCache.set(cacheKey, {
        expiresAtMs: nowMs + geocoderCacheTtlMs,
        results: best['results'],
      });
    }

    return {
      ok: true,
      results: best['results'],
      status: 200,
    };
  } catch {
    return {
      error: 'Address lookup timed out or is unavailable.',
      ok: false,
      results: [],
      status: 502,
    };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Adapters - Geocoder - Build Geocoder Request URL.
 *
 * Builds the upstream geocoder URL using encodeURIComponent for q so spaces
 * always serialize as %20 instead of + (which causes Nominatim to drop house
 * numbers).
 *
 * @param {Adapters_Geocoder_String} baseUrl - Base url.
 * @param {Adapters_Geocoder_String} query   - Query.
 *
 * @returns {Adapters_Geocoder_MaybeString}
 *
 * @since 1.0.0
 */
function buildGeocoderRequestUrl(baseUrl: Adapters_Geocoder_String, query: Adapters_Geocoder_String): Adapters_Geocoder_MaybeString {
  try {
    const parsed: Adapters_Geocoder_Url = new URL(baseUrl);

    if (parsed['protocol'] !== 'http:' && parsed['protocol'] !== 'https:') {
      return undefined;
    }

    const pairs: Adapters_Geocoder_StringArray = [];

    for (const entry of parsed['searchParams'].entries()) {
      if (
        entry[0] !== 'format'
        && entry[0] !== 'limit'
        && entry[0] !== 'q'
      ) {
        pairs.push(`${encodeURIComponent(entry[0])}=${encodeURIComponent(entry[1])}`);
      }
    }

    pairs.push('format=jsonv2');

    pairs.push('limit=5');

    pairs.push(`q=${encodeURIComponent(query)}`);

    return `${parsed['origin']}${parsed['pathname']}?${pairs.join('&')}`;
  } catch {
    return undefined;
  }
}

/**
 * Adapters - Geocoder - Fetch Geocoder URL.
 *
 * Executes one Nominatim-compatible JSON lookup, enforces content-type and
 * payload size limits, and tracks whether any result is house-level.
 *
 * @param {Adapters_Geocoder_String} targetUrl - Target url.
 * @param {Adapters_Geocoder_Signal} signal    - Signal.
 *
 * @returns {Adapters_Geocoder_FetchPromise}
 *
 * @since 1.0.0
 */
async function fetchGeocoderUrl(targetUrl: Adapters_Geocoder_String, signal: Adapters_Geocoder_Signal): Adapters_Geocoder_FetchPromise {
  const response: Adapters_Geocoder_Response = await fetch(targetUrl, {
    headers: {
      'Accept': 'application/json',
      'User-Agent': geocoderUserAgent,
    },
    redirect: 'error',
    signal,
  });

  if (response['ok'] === false) {
    return {
      error: 'Could not reach the address lookup service.',
      hasHouseMatch: false,
      ok: false,
      results: [],
      status: 502,
    };
  }

  const contentType: Adapters_Geocoder_String = (response['headers'].get('content-type') ?? '').toLowerCase();

  if (contentType.includes('application/json') === false) {
    return {
      error: 'Address lookup service returned an unexpected response.',
      hasHouseMatch: false,
      ok: false,
      results: [],
      status: 502,
    };
  }

  const declaredLength: Adapters_Geocoder_Number = Number(response['headers'].get('content-length') ?? '0');

  if (Number.isFinite(declaredLength) === true && declaredLength > 262144) {
    return {
      error: 'Address lookup response was too large.',
      hasHouseMatch: false,
      ok: false,
      results: [],
      status: 502,
    };
  }

  const rawText: Adapters_Geocoder_String = await response.text();

  if (rawText.length > 262144) {
    return {
      error: 'Address lookup response was too large.',
      hasHouseMatch: false,
      ok: false,
      results: [],
      status: 502,
    };
  }

  const payload: Adapters_Geocoder_Unknown = JSON.parse(rawText);
  const results: Adapters_Geocoder_Results = [];
  let hasHouseMatch: Adapters_Geocoder_Bool = false;

  if (Array.isArray(payload) === true) {
    for (const item of payload) {
      if (typeof item !== 'object' || item === null) {
        continue;
      }

      const record: Adapters_Geocoder_RawRecord = item as Adapters_Geocoder_RawRecord;
      const displayName: Adapters_Geocoder_String = (typeof record['display_name'] === 'string') ? record['display_name'].trim() : '';
      const latitude: Adapters_Geocoder_Number = Number(record['lat']);
      const longitude: Adapters_Geocoder_Number = Number(record['lon']);

      if (
        displayName !== ''
        && Number.isFinite(latitude) === true
        && Number.isFinite(longitude) === true
        && latitude >= -90
        && latitude <= 90
        && longitude >= -180
        && longitude <= 180
      ) {
        if (isHouseLevelRecord(record, displayName) === true) {
          hasHouseMatch = true;
        }

        results.push({
          displayName,
          latitude,
          longitude,
        });
      }
    }
  }

  return {
    hasHouseMatch,
    ok: true,
    results,
    status: 200,
  };
}

/**
 * Adapters - Geocoder - Is House Level Record.
 *
 * Checks Nominatim addresstype/class/type metadata or a leading house number
 * in display_name to distinguish exact house matches from road-only hits.
 *
 * @param {Adapters_Geocoder_RawRecord} record      - Record.
 * @param {Adapters_Geocoder_String}    displayName - Display name.
 *
 * @returns {Adapters_Geocoder_Bool}
 *
 * @since 1.0.0
 */
function isHouseLevelRecord(record: Adapters_Geocoder_RawRecord, displayName: Adapters_Geocoder_String): Adapters_Geocoder_Bool {
  const addressType: Adapters_Geocoder_String = (typeof record['addresstype'] === 'string') ? record['addresstype'].toLowerCase() : '';
  const placeClass: Adapters_Geocoder_String = (typeof record['class'] === 'string') ? record['class'].toLowerCase() : '';
  const placeType: Adapters_Geocoder_String = (typeof record['type'] === 'string') ? record['type'].toLowerCase() : '';

  if (
    addressType === 'house'
    || addressType === 'building'
    || placeClass === 'building'
    || placeType === 'house'
    || placeType === 'building'
  ) {
    return true;
  }

  if (addressType === 'road' || placeClass === 'highway') {
    return false;
  }

  const firstChar: Adapters_Geocoder_Number = displayName.charCodeAt(0);

  return firstChar >= 48 && firstChar <= 57;
}

/**
 * Adapters - Geocoder - Is All Digits.
 *
 * Returns true when a non-empty string consists exclusively of ASCII decimal
 * digits 0 through 9.
 *
 * @param {Adapters_Geocoder_String} value - Value.
 *
 * @returns {Adapters_Geocoder_Bool}
 *
 * @since 1.0.0
 */
function isAllDigits(value: Adapters_Geocoder_String): Adapters_Geocoder_Bool {
  if (value.length === 0) {
    return false;
  }

  for (let idx: Adapters_Geocoder_Number = 0; idx < value.length; idx += 1) {
    const code: Adapters_Geocoder_Number = value.charCodeAt(idx);

    if (code < 48 || code > 57) {
      return false;
    }
  }

  return true;
}

/**
 * Adapters - Geocoder - Strip Leading Queens Hyphen.
 *
 * Removes the hyphen from a leading Queens-style hyphenated house number
 * (e.g. "45-23 243rd street" -> "4523 243rd street"), or returns undefined.
 *
 * @param {Adapters_Geocoder_String} query - Query.
 *
 * @returns {Adapters_Geocoder_MaybeString}
 *
 * @since 1.0.0
 */
function stripLeadingQueensHyphen(query: Adapters_Geocoder_String): Adapters_Geocoder_MaybeString {
  const spaceIdx: Adapters_Geocoder_Number = query.indexOf(' ');

  if (spaceIdx <= 0) {
    return undefined;
  }

  const firstToken: Adapters_Geocoder_String = query.slice(0, spaceIdx);
  const rest: Adapters_Geocoder_String = query.slice(spaceIdx + 1).trim();

  if (rest.length === 0) {
    return undefined;
  }

  const hyphenIdx: Adapters_Geocoder_Number = firstToken.indexOf('-');

  if (hyphenIdx <= 0 || firstToken.indexOf('-', hyphenIdx + 1) !== -1) {
    return undefined;
  }

  const left: Adapters_Geocoder_String = firstToken.slice(0, hyphenIdx);
  const right: Adapters_Geocoder_String = firstToken.slice(hyphenIdx + 1);

  if (isAllDigits(left) === false || isAllDigits(right) === false) {
    return undefined;
  }

  return `${left}${right} ${rest}`;
}

/**
 * Adapters - Geocoder - Strip Suite Or Unit.
 *
 * Removes secondary unit designators (Suite, Ste, Apt, Unit, #...) from an
 * address query for fallback lookup when the full query returns zero results.
 *
 * @param {Adapters_Geocoder_String} query - Query.
 *
 * @returns {Adapters_Geocoder_MaybeString}
 *
 * @since 1.0.0
 */
function stripSuiteOrUnit(query: Adapters_Geocoder_String): Adapters_Geocoder_MaybeString {
  const segments: Adapters_Geocoder_StringArray = query.split(',');
  const cleanedSegments: Adapters_Geocoder_StringArray = [];

  for (const rawSegment of segments) {
    const words: Adapters_Geocoder_StringArray = rawSegment.trim().split(' ').filter((word) => word.length > 0);
    const keptWords: Adapters_Geocoder_StringArray = [];
    let idx: Adapters_Geocoder_Number = 0;

    while (idx < words.length) {
      const word: Adapters_Geocoder_String = words[idx] ?? '';
      const lower: Adapters_Geocoder_String = word.toLowerCase();

      if (suiteKeywords.includes(lower) === true) {
        // Skip the keyword and its following unit identifier token (if present).
        idx += (idx + 1 < words.length) ? 2 : 1;

        continue;
      }

      if (word.startsWith('#') === true) {
        idx += (word.length === 1 && idx + 1 < words.length) ? 2 : 1;

        continue;
      }

      keptWords.push(word);

      idx += 1;
    }

    if (keptWords.length > 0) {
      cleanedSegments.push(keptWords.join(' '));
    }
  }

  const candidate: Adapters_Geocoder_String = cleanedSegments.join(', ').trim();

  if (candidate.length < 2 || candidate === query.trim()) {
    return undefined;
  }

  return candidate;
}
