import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  clearGeocoderCache,
  searchAddress,
} from '../../adapters/geocoder.js';

import type {
  Tests_Adapters_Geocoder_FetchFn,
  Tests_Adapters_Geocoder_Payload,
  Tests_Adapters_Geocoder_Response,
  Tests_Adapters_Geocoder_Result,
  Tests_Adapters_Geocoder_String,
  Tests_Adapters_Geocoder_StringArray,
} from '../../types/tests/adapters/geocoder.test.d.ts';

/**
 * Tests - Adapters - Geocoder - JSON Response.
 *
 * Creates a mock Fetch JSON response with application/json content-type for
 * isolated geocoder adapter tests.
 *
 * @param {Tests_Adapters_Geocoder_Payload} payload - Payload.
 *
 * @returns {Tests_Adapters_Geocoder_Response}
 *
 * @since 1.0.0
 */
function jsonResponse(payload: Tests_Adapters_Geocoder_Payload): Tests_Adapters_Geocoder_Response {
  return new Response(JSON.stringify(payload), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
    status: 200,
  });
}

/**
 * Tests - Adapters - Geocoder - Adapter.
 *
 * Verifies %20 query encoding (never +), Queens-style hyphenated house number
 * fallback retries, suite/unit stripping retries, and in-memory caching.
 *
 * @since 1.0.0
 */
describe('geocoderAdapter', () => {
  const originalFetch: Tests_Adapters_Geocoder_FetchFn = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;

    clearGeocoderCache();

    vi.restoreAllMocks();

    return;
  });

  it('encodes spaces in q as %20 and never as +', async () => {
    const requestedUrls: Tests_Adapters_Geocoder_StringArray = [];

    globalThis.fetch = (async (input) => {
      requestedUrls.push(String(input));

      return jsonResponse([{
        addresstype: 'house',
        display_name: '4523 243rd Street, Queens, NY',
        lat: '40.7681',
        lon: '-73.7392',
      }]);
    }) as Tests_Adapters_Geocoder_FetchFn;

    const result: Tests_Adapters_Geocoder_Result = await searchAddress('https://nominatim.example/search', '4523 243rd street');

    expect(result['ok']).toBe(true);

    expect(result['results']).toHaveLength(1);

    expect(requestedUrls).toHaveLength(1);

    const reqUrl: Tests_Adapters_Geocoder_String = requestedUrls[0] ?? '';

    expect(reqUrl).toContain('q=4523%20243rd%20street');

    expect(reqUrl).not.toContain('+');

    // Second identical lookup uses cache without another upstream fetch.
    const cached: Tests_Adapters_Geocoder_Result = await searchAddress('https://nominatim.example/search', '4523 243rd street');

    expect(cached['ok']).toBe(true);

    expect(requestedUrls).toHaveLength(1);

    return;
  });

  it('retries Queens-style hyphenated house numbers without the hyphen when initial query returns no house-level match', async () => {
    const requestedUrls: Tests_Adapters_Geocoder_StringArray = [];

    globalThis.fetch = (async (input) => {
      const url: Tests_Adapters_Geocoder_String = String(input);

      requestedUrls.push(url);

      if (url.includes('45-23') === true) {
        return jsonResponse([{
          addresstype: 'road',
          class: 'highway',
          display_name: '243rd Street, Queens, NY',
          lat: '40.7680',
          lon: '-73.7390',
          type: 'residential',
        }]);
      }

      return jsonResponse([{
        addresstype: 'house',
        class: 'building',
        display_name: '4523 243rd Street, Queens, NY',
        lat: '40.7685',
        lon: '-73.7395',
        type: 'house',
      }]);
    }) as Tests_Adapters_Geocoder_FetchFn;

    const result: Tests_Adapters_Geocoder_Result = await searchAddress('https://nominatim.example/search', '45-23 243rd street');

    expect(result['ok']).toBe(true);

    expect(requestedUrls).toHaveLength(2);

    expect(requestedUrls[0]).toContain('q=45-23%20243rd%20street');

    expect(requestedUrls[1]).toContain('q=4523%20243rd%20street');

    expect(result['results'][0]).toMatchObject({
      displayName: '4523 243rd Street, Queens, NY',
    });

    return;
  });

  it('strips suite/unit tokens and retries when initial query returns 0 results', async () => {
    const requestedUrls: Tests_Adapters_Geocoder_StringArray = [];

    globalThis.fetch = (async (input) => {
      const url: Tests_Adapters_Geocoder_String = String(input);

      requestedUrls.push(url);

      if (
        url.includes('Suite') === true
        || url.includes('Ste') === true
        || url.includes('Apt') === true
        || url.includes('Unit') === true
        || url.includes('Floor') === true
        || url.includes('%23') === true
      ) {
        return jsonResponse([]);
      }

      return jsonResponse([{
        addresstype: 'house',
        display_name: '123 Main St, Austin, TX',
        lat: '30.2672',
        lon: '-97.7431',
      }]);
    }) as Tests_Adapters_Geocoder_FetchFn;

    const suiteRes: Tests_Adapters_Geocoder_Result = await searchAddress('https://nominatim.example/search', '123 Main St Suite 400, Austin, TX');

    expect(suiteRes['ok']).toBe(true);

    expect(suiteRes['results']).toHaveLength(1);

    expect(requestedUrls[1]).toContain('q=123%20Main%20St%2C%20Austin%2C%20TX');

    expect(requestedUrls[1]).not.toContain('+');

    const steRes: Tests_Adapters_Geocoder_Result = await searchAddress('https://nominatim.example/search', '123 Main St Ste 200, Austin, TX');

    expect(steRes['ok']).toBe(true);

    expect(steRes['results']).toHaveLength(1);

    const hashRes: Tests_Adapters_Geocoder_Result = await searchAddress('https://nominatim.example/search', '123 Main St #204, Austin, TX');

    expect(hashRes['ok']).toBe(true);

    expect(hashRes['results']).toHaveLength(1);

    const aptRes: Tests_Adapters_Geocoder_Result = await searchAddress('https://nominatim.example/search', '123 Main St, Apt 5B, Austin, TX');

    expect(aptRes['ok']).toBe(true);

    expect(aptRes['results']).toHaveLength(1);

    const unitRes: Tests_Adapters_Geocoder_Result = await searchAddress('https://nominatim.example/search', '123 Main St Unit 3, Austin, TX');

    expect(unitRes['ok']).toBe(true);

    expect(unitRes['results']).toHaveLength(1);

    const floorRes: Tests_Adapters_Geocoder_Result = await searchAddress('https://nominatim.example/search', '123 Main St, Floor 2, Austin, TX');

    expect(floorRes['ok']).toBe(true);

    expect(floorRes['results']).toHaveLength(1);

    return;
  });

  it('does not cache empty results when a fallback retry fails transiently', async () => {
    const requestedUrls: Tests_Adapters_Geocoder_StringArray = [];

    globalThis.fetch = (async (input) => {
      const url: Tests_Adapters_Geocoder_String = String(input);

      requestedUrls.push(url);

      if (url.includes('Suite') === true) {
        return jsonResponse([]);
      }

      if (requestedUrls.length === 2) {
        return new Response('rate limited', { status: 429 });
      }

      return jsonResponse([{
        addresstype: 'house',
        display_name: '123 Main St, Austin, TX',
        lat: '30.2672',
        lon: '-97.7431',
      }]);
    }) as Tests_Adapters_Geocoder_FetchFn;

    const first: Tests_Adapters_Geocoder_Result = await searchAddress('https://nominatim.example/search', '123 Main St Suite 400, Austin, TX');

    expect(first['ok']).toBe(true);

    expect(first['results']).toHaveLength(0);

    const second: Tests_Adapters_Geocoder_Result = await searchAddress('https://nominatim.example/search', '123 Main St Suite 400, Austin, TX');

    expect(second['ok']).toBe(true);

    expect(second['results']).toHaveLength(1);

    expect(requestedUrls).toHaveLength(4);

    return;
  });

  return;
});
