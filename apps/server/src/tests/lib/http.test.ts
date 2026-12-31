import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  buildCookie,
  clearCookie,
  getRequestBaseUrl,
  getRequestHostname,
  getRequestOrigin,
  getRequestScheme,
  getWebauthnConfiguration,
  isLocalhostHost,
  isPasskeyAvailable,
  isValidCsrf,
  parseCookies,
  verifySameOrigin,
} from '../../lib/http.js';

import type {
  Tests_Lib_Http_Cookies_BuildsAndClearsCookiesWithStrictSecurityFlags_Cookie,
  Tests_Lib_Http_Cookies_BuildsAndClearsCookiesWithStrictSecurityFlags_Parsed,
  Tests_Lib_Http_Csrf_ValidatesMatchingTokensAndRejectsMissingOrDifferentTokens_CookieHeader,
} from '../../types/tests/lib/http.test.d.ts';

/**
 * Tests - Lib - HTTP - Cookies.
 *
 * Checks cookie serialization, parsing, and clearing for session, device, and
 * CSRF cookies.
 *
 * @since 1.0.0
 */
describe('cookies', () => {
  it('builds and clears cookies with strict security flags', () => {
    const cookie: Tests_Lib_Http_Cookies_BuildsAndClearsCookiesWithStrictSecurityFlags_Cookie = buildCookie('clockatoo_device', 'abc-123', {
      httpOnly: true,
      maxAgeSeconds: 3600,
      secure: true,
    });

    expect(cookie).toBe('clockatoo_device=abc-123; Path=/; SameSite=Lax; Max-Age=3600; HttpOnly; Secure');

    expect(clearCookie('clockatoo_device', true)).toBe('clockatoo_device=; Path=/; SameSite=Lax; Max-Age=0; HttpOnly; Secure');

    const parsed: Tests_Lib_Http_Cookies_BuildsAndClearsCookiesWithStrictSecurityFlags_Parsed = parseCookies('a=1; clockatoo_device=abc-123; b=hello%20world');

    expect(parsed['clockatoo_device']).toBe('abc-123');

    expect(parsed['b']).toBe('hello world');

    return;
  });

  return;
});

/**
 * Tests - Lib - HTTP - Origin And Scheme.
 *
 * Verifies same-origin checks and scheme resolution across direct visits and
 * trusted proxies without trusting forwarded headers from untrusted peers.
 *
 * @since 1.0.0
 */
describe('originAndScheme', () => {
  it('detects scheme and origin from trusted proxies only', () => {
    expect(getRequestScheme({
      headers: { 'x-forwarded-proto': 'https' },
      isEncrypted: false,
      proxyTrusted: true,
    })).toBe('https');

    expect(getRequestScheme({
      headers: { 'x-forwarded-proto': 'https' },
      isEncrypted: false,
      proxyTrusted: false,
    })).toBe('http');

    expect(getRequestOrigin({
      headers: {
        'host': 'internal:22606',
        'x-forwarded-host': 'clock.example.com',
        'x-forwarded-proto': 'https',
      },
      isEncrypted: false,
      proxyTrusted: true,
    })).toBe('https://clock.example.com');

    expect(getRequestBaseUrl({
      headers: { host: 'localhost:22606' },
      isEncrypted: false,
      proxyTrusted: false,
      publicBaseUrl: 'https://clock.example.com',
    })).toBe('https://clock.example.com');

    expect(isLocalhostHost('localhost:22606')).toBe(true);

    expect(isLocalhostHost('127.0.0.1:22606')).toBe(true);

    expect(isLocalhostHost('[::1]:22606')).toBe(true);

    expect(isLocalhostHost('clock.example.com')).toBe(false);

    expect(getRequestHostname({
      headers: { host: 'clock.example.com:8443' },
      isEncrypted: true,
      proxyTrusted: false,
    })).toBe('clock.example.com');

    expect(getRequestHostname({
      headers: { host: '[::1]:22606' },
      isEncrypted: false,
      proxyTrusted: false,
    })).toBe('[::1]');

    expect(isPasskeyAvailable({
      headers: { host: 'localhost:22606' },
      isEncrypted: false,
      proxyTrusted: false,
    })).toBe(true);

    expect(isPasskeyAvailable({
      headers: { host: '127.0.0.1:22606' },
      isEncrypted: false,
      proxyTrusted: false,
    })).toBe(false);

    expect(isPasskeyAvailable({
      headers: { host: 'clock.example.com' },
      isEncrypted: false,
      proxyTrusted: false,
    })).toBe(false);

    expect(isPasskeyAvailable({
      headers: { host: 'clock.example.com' },
      isEncrypted: true,
      proxyTrusted: false,
    })).toBe(true);

    expect(isPasskeyAvailable({
      headers: { host: '192.168.1.50' },
      isEncrypted: true,
      proxyTrusted: false,
    })).toBe(false);

    expect(getWebauthnConfiguration({
      headers: { host: 'localhost:22606' },
      isEncrypted: false,
      proxyTrusted: false,
    }, 'Clockatoo')).toEqual({
      origin: 'http://localhost:22606',
      rpId: 'localhost',
      rpName: 'Clockatoo',
    });

    return;
  });

  it('enforces same-origin headers on state changes', () => {
    expect(verifySameOrigin({
      headers: {
        'host': 'clock.example.com',
        'origin': 'https://clock.example.com',
        'x-forwarded-proto': 'https',
      },
      isEncrypted: false,
      proxyTrusted: true,
    })).toBe(true);

    expect(verifySameOrigin({
      headers: {
        'host': 'clock.example.com',
        'origin': 'https://evil.example',
        'x-forwarded-proto': 'https',
      },
      isEncrypted: false,
      proxyTrusted: true,
    })).toBe(false);

    expect(verifySameOrigin({
      headers: {
        host: 'clock.example.com',
      },
      isEncrypted: false,
      proxyTrusted: false,
    })).toBe(false);

    return;
  });

  return;
});

/**
 * Tests - Lib - HTTP - Csrf.
 *
 * Confirms double-submit CSRF verification compares cookie and header tokens
 * in constant time and refuses blank or mismatched values.
 *
 * @since 1.0.0
 */
describe('csrf', () => {
  it('validates matching tokens and rejects missing or different tokens', () => {
    const cookieHeader: Tests_Lib_Http_Csrf_ValidatesMatchingTokensAndRejectsMissingOrDifferentTokens_CookieHeader = 'clockatoo_csrf=token-value-123456';

    expect(isValidCsrf(cookieHeader, 'token-value-123456')).toBe(true);

    expect(isValidCsrf(cookieHeader, 'different-token-12')).toBe(false);

    expect(isValidCsrf(cookieHeader, undefined)).toBe(false);

    expect(isValidCsrf(undefined, 'token-value-123456')).toBe(false);

    return;
  });

  return;
});
