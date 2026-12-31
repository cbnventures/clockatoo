import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  apiRequest,
  clearFieldError,
  formatDurationMinutes,
  formatTimeInZone,
  issuesToFieldMap,
  readCsrfToken,
  svgToDataUrl,
} from '@/web/lib/api.ts';

/**
 * API - Web API.
 *
 * Verifies pure web API helpers, CSRF cookie extraction, and JSON request
 * error handling without requiring a browser runtime.
 *
 * @since 1.0.0
 */
describe('webApi', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    return;
  });

  it('clears field errors, maps issues, and formats durations, times, and SVG data URLs', () => {
    expect(clearFieldError({ a: 'err' }, 'b')).toEqual({ a: 'err' });

    expect(clearFieldError({
      a: 'err',
      b: 'other',
    }, 'a')).toEqual({ b: 'other' });

    expect(formatDurationMinutes(135)).toBe('2h 15m');

    expect(formatDurationMinutes(-10)).toBe('0h 00m');

    expect(formatTimeInZone('2026-12-29T14:30:00.000Z', 'America/Chicago')).toContain('8:30');

    expect(formatTimeInZone('2026-12-29T14:30:00.000Z', null)).toContain(':');

    expect(formatTimeInZone('2026-12-29T14:30:00.000Z', 'Invalid/Zone')).toContain(':');

    expect(issuesToFieldMap(undefined)).toEqual({});

    expect(issuesToFieldMap([
      {
        field: 'pin',
        message: 'Required',
      },
      {
        field: 'pin',
        message: 'Ignored duplicate',
      },
    ])).toEqual({ pin: 'Required' });

    expect(svgToDataUrl('<svg></svg>')).toBe('data:image/svg+xml;charset=utf-8,%3Csvg%3E%3C%2Fsvg%3E');

    return;
  });

  it('reads CSRF token cookies and handles apiRequest success, HTTP error, and network failure', async () => {
    vi.stubGlobal('document', { cookie: 'other=1; clockatoo_csrf=token%20123' });

    expect(readCsrfToken()).toBe('token 123');

    vi.stubGlobal('document', { cookie: 'other=1' });

    expect(readCsrfToken()).toBe('');

    vi.stubGlobal('document', { cookie: 'clockatoo_csrf=abc' });

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), {
      headers: { 'content-type': 'application/json' },
      status: 200,
    })));

    expect(await apiRequest('/api/v1/test', {
      body: { a: 1 },
      method: 'POST',
    })).toEqual({
      data: { ok: true },
      ok: true,
      status: 200,
    });

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({
      error: {
        code: 'bad_request',
        message: 'Nope',
      },
    }), { status: 400 })));

    expect(await apiRequest('/api/v1/test')).toEqual({
      error: {
        code: 'bad_request',
        message: 'Nope',
      },
      ok: false,
      status: 400,
    });

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('not-json', { status: 500 })));

    expect(await apiRequest('/api/v1/test')).toMatchObject({
      error: { code: 'request_failed' },
      ok: false,
      status: 500,
    });

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));

    expect(await apiRequest('/api/v1/test')).toMatchObject({
      error: { code: 'network_error' },
      ok: false,
      status: 0,
    });

    return;
  });

  return;
});
