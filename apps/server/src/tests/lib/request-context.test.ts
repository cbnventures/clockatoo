import {
  describe,
  expect,
  it,
} from 'vitest';
import { z } from 'zod';

import {
  parsePositiveIntegerId,
  parseSafeQuery,
  summarizeDeviceLabel,
} from '../../lib/request-context.js';

import type {
  Tests_Lib_RequestContext_RequestContextHelpers_ParsesOnlyStrictAllowlistedQueryParametersAndRejectsUnknownKeys_Blocked,
  Tests_Lib_RequestContext_RequestContextHelpers_ParsesOnlyStrictAllowlistedQueryParametersAndRejectsUnknownKeys_Ok,
  Tests_Lib_RequestContext_RequestContextHelpers_ParsesOnlyStrictAllowlistedQueryParametersAndRejectsUnknownKeys_Schema,
} from '../../types/tests/lib/request-context.test.d.ts';

/**
 * Tests - Lib - Request Context - Request Context Helpers.
 *
 * Verifies user-agent summarization into short readable device labels and
 * strict positive-integer path parameter parsing.
 *
 * @since 1.0.0
 */
describe('requestContextHelpers', () => {
  it('summarizes common mobile and desktop user agents cleanly', () => {
    expect(summarizeDeviceLabel('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1')).toBe('iPhone, Safari');

    expect(summarizeDeviceLabel('Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36')).toBe('Android phone, Chrome');

    expect(summarizeDeviceLabel('Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 CriOS/131.0 Safari/604.1')).toBe('iPad, Chrome');

    expect(summarizeDeviceLabel('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7; rv:133.0) Gecko/20100101 Firefox/133.0')).toBe('Mac, Firefox');

    expect(summarizeDeviceLabel('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0')).toBe('Windows PC, Edge');

    expect(summarizeDeviceLabel('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36')).toBe('Linux, Chrome');

    expect(summarizeDeviceLabel('CustomAgent/1.0')).toBe('Browser, Web browser');

    expect(summarizeDeviceLabel(undefined)).toBe('Web browser');

    expect(summarizeDeviceLabel('')).toBe('Web browser');

    return;
  });

  it('parses only strict positive base-10 integer IDs', () => {
    expect(parsePositiveIntegerId('42')).toBe(42);

    expect(parsePositiveIntegerId('0')).toBe(undefined);

    expect(parsePositiveIntegerId('-5')).toBe(undefined);

    expect(parsePositiveIntegerId('12abc')).toBe(undefined);

    expect(parsePositiveIntegerId(undefined)).toBe(undefined);

    return;
  });

  it('parses only strict allowlisted query parameters and rejects unknown keys', () => {
    const schema: Tests_Lib_RequestContext_RequestContextHelpers_ParsesOnlyStrictAllowlistedQueryParametersAndRejectsUnknownKeys_Schema = z.object({
      page: z.string().optional(),
      personId: z.string().optional(),
    }).strict();
    const ok: Tests_Lib_RequestContext_RequestContextHelpers_ParsesOnlyStrictAllowlistedQueryParametersAndRejectsUnknownKeys_Ok = parseSafeQuery({
      page: '2',
      personId: '7',
    }, schema);

    expect(ok['success']).toBe(true);

    const blocked: Tests_Lib_RequestContext_RequestContextHelpers_ParsesOnlyStrictAllowlistedQueryParametersAndRejectsUnknownKeys_Blocked = parseSafeQuery({
      firstName: 'Jane',
      page: '2',
    }, schema);

    expect(blocked['success']).toBe(false);

    return;
  });

  return;
});
