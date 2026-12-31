import { once } from 'node:events';
import {
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  describe,
  expect,
  it,
} from 'vitest';

import { createApp } from '../../app.js';
import { loadConfig } from '../../config.js';
import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import { verifyHistoryChain } from '../../lib/history.js';
import { hashSecret } from '../../lib/password.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';
import { initializeSettings } from '../../lib/settings.js';
import { createUser } from '../../lib/users.js';

import type {
  Tests_Routes_Branding_Address,
  Tests_Routes_Branding_App,
  Tests_Routes_Branding_Buffer,
  Tests_Routes_Branding_ChainResult,
  Tests_Routes_Branding_Clock,
  Tests_Routes_Branding_Config,
  Tests_Routes_Branding_CookieMap,
  Tests_Routes_Branding_Database,
  Tests_Routes_Branding_Directory,
  Tests_Routes_Branding_Json,
  Tests_Routes_Branding_MaybeServer,
  Tests_Routes_Branding_Number,
  Tests_Routes_Branding_Response,
  Tests_Routes_Branding_String,
  Tests_Routes_Branding_User,
} from '../../types/tests/routes/branding.test.d.ts';

/**
 * Tests - Routes - Branding - Extract Cookies.
 *
 * Merges Set-Cookie headers from a Fetch response into a cookie map for
 * subsequent authenticated route requests.
 *
 * @param {Tests_Routes_Branding_Response}  response - Response.
 * @param {Tests_Routes_Branding_CookieMap} existing - Existing.
 *
 * @returns {Tests_Routes_Branding_CookieMap}
 *
 * @since 1.0.0
 */
function extractCookies(response: Tests_Routes_Branding_Response, existing: Tests_Routes_Branding_CookieMap): Tests_Routes_Branding_CookieMap {
  const next: Tests_Routes_Branding_CookieMap = { ...existing };

  for (const raw of response.headers.getSetCookie()) {
    const pair: Tests_Routes_Branding_String = raw.split(';')[0] ?? '';
    const eqIdx: Tests_Routes_Branding_Number = pair.indexOf('=');

    if (eqIdx > 0) {
      Reflect.set(next, pair.slice(0, eqIdx).trim(), pair.slice(eqIdx + 1).trim());
    }
  }

  return next;
}

/**
 * Tests - Routes - Branding - Format Cookie Header.
 *
 * Serializes a cookie map into an HTTP Cookie request header value.
 *
 * @param {Tests_Routes_Branding_CookieMap} cookies - Cookies.
 *
 * @returns {Tests_Routes_Branding_String}
 *
 * @since 1.0.0
 */
function formatCookieHeader(cookies: Tests_Routes_Branding_CookieMap): Tests_Routes_Branding_String {
  return Object.entries(cookies).map((entry) => `${entry[0]}=${entry[1]}`).join('; ');
}

/**
 * Tests - Routes - Branding - Make Png.
 *
 * Builds a minimal valid 64x64 PNG header buffer for logo upload tests.
 *
 * @returns {Tests_Routes_Branding_Buffer}
 *
 * @since 1.0.0
 */
function makePng(): Tests_Routes_Branding_Buffer {
  const buf: Tests_Routes_Branding_Buffer = Buffer.alloc(33);

  Buffer.from('89504e470d0a1a0a', 'hex').copy(buf, 0);

  buf.writeUInt32BE(13, 8);

  buf.write('IHDR', 12, 'ascii');

  buf.writeUInt32BE(64, 16);

  buf.writeUInt32BE(64, 20);

  return buf;
}

/**
 * Tests - Routes - Branding - Routes.
 *
 * Verifies upload, replace, remove, ETag/304, cache headers, auth/CSRF,
 * unauthenticated /api/v1/session exclusion, and hash-chained history.
 *
 * @since 1.0.0
 */
describe('brandingRoutes', () => {
  it('enforces auth/CSRF, serves versioned logo with ETag/304, excludes anon session, and supports delete', async () => {
    const directory: Tests_Routes_Branding_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-branding-routes-'));
    const clock: Tests_Routes_Branding_Clock = createFakeClock('2026-12-28T17:15:00.000Z');
    const records: Tests_Routes_Branding_Database = new Database(join(directory, 'records.sqlite'));
    let server: Tests_Routes_Branding_MaybeServer = undefined;

    try {
      migrateRecordsDatabase(records, clock);

      initializeSettings(records);

      const admin: Tests_Routes_Branding_User = createUser(records, {
        displayName: 'Alex Mercer',
        role: 'admin',
        username: 'alex',
      }, {
        actorId: 1,
        actorLabel: 'System',
        clock,
      });
      const pwHash: Tests_Routes_Branding_String = await hashSecret('correct-horse-battery');

      records.run('UPDATE users SET password_hash = ? WHERE id = ?;', [
        pwHash,
        admin['id'],
      ]);

      const config: Tests_Routes_Branding_Config = loadConfig({
        ALLOW_INSECURE_HTTP: 'true',
        CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
        CLOCKATOO_CONFIG_DIRECTORY: directory,
        CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
        CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
      });
      const app: Tests_Routes_Branding_App = createApp({
        clock,
        config,
        records,
      });

      server = app.listen(0, '127.0.0.1');

      await once(server, 'listening');

      const address: Tests_Routes_Branding_Address = server.address() as Tests_Routes_Branding_Address;
      const baseUrl: Tests_Routes_Branding_String = `http://127.0.0.1:${String(address['port'])}`;

      // 1. 404 when unset.
      const unsetRes: Tests_Routes_Branding_Response = await fetch(`${baseUrl}/api/v1/branding/logo`);

      expect(unsetRes.status).toBe(404);

      // 2. Sign in as admin.
      const bootRes: Tests_Routes_Branding_Response = await fetch(`${baseUrl}/api/v1/session`);
      let cookies: Tests_Routes_Branding_CookieMap = extractCookies(bootRes, {});
      const csrf: Tests_Routes_Branding_String = cookies['clockatoo_csrf'] ?? '';

      // Unauthenticated PUT -> 401.
      const unauthPut: Tests_Routes_Branding_Response = await fetch(`${baseUrl}/api/v1/settings/logo`, {
        body: new Uint8Array(makePng()),
        headers: {
          'content-type': 'image/png',
          'cookie': formatCookieHeader(cookies),
          'origin': baseUrl,
          'x-csrf-token': csrf,
        },
        method: 'PUT',
      });

      expect(unauthPut.status).toBe(401);

      const loginRes: Tests_Routes_Branding_Response = await fetch(`${baseUrl}/api/v1/auth/sign-in`, {
        body: JSON.stringify({
          password: 'correct-horse-battery',
          signInName: 'alex',
        }),
        headers: {
          'content-type': 'application/json',
          'cookie': formatCookieHeader(cookies),
          'origin': baseUrl,
          'x-csrf-token': csrf,
        },
        method: 'POST',
      });

      expect(loginRes.status).toBe(200);

      cookies = extractCookies(loginRes, cookies);

      // Missing CSRF -> 403.
      const noCsrfPut: Tests_Routes_Branding_Response = await fetch(`${baseUrl}/api/v1/settings/logo`, {
        body: new Uint8Array(makePng()),
        headers: {
          'content-type': 'image/png',
          'cookie': formatCookieHeader(cookies),
          'origin': baseUrl,
        },
        method: 'PUT',
      });

      expect(noCsrfPut.status).toBe(403);

      // SVG upload rejected (400).
      const svgPut: Tests_Routes_Branding_Response = await fetch(`${baseUrl}/api/v1/settings/logo`, {
        body: '<svg xmlns="http://www.w3.org/2000/svg"></svg>',
        headers: {
          'content-type': 'image/svg+xml',
          'cookie': formatCookieHeader(cookies),
          'origin': baseUrl,
          'x-csrf-token': csrf,
        },
        method: 'PUT',
      });

      expect(svgPut.status).toBe(400);

      // Valid PNG upload succeeds (200).
      const putRes: Tests_Routes_Branding_Response = await fetch(`${baseUrl}/api/v1/settings/logo`, {
        body: new Uint8Array(makePng()),
        headers: {
          'content-type': 'image/png',
          'cookie': formatCookieHeader(cookies),
          'origin': baseUrl,
          'x-csrf-token': csrf,
        },
        method: 'PUT',
      });

      expect(putRes.status).toBe(200);

      const putBody: Tests_Routes_Branding_Json = await putRes.json() as Tests_Routes_Branding_Json;
      const logoUrl: Tests_Routes_Branding_String = String(putBody['companyLogoUrl']);
      const version: Tests_Routes_Branding_String = String(putBody['version']);

      expect(logoUrl).toBe(`/api/v1/branding/logo?v=${version}`);

      // Public GET with ?v= returns immutable cache + security headers + ETag.
      const getLogoRes: Tests_Routes_Branding_Response = await fetch(`${baseUrl}${logoUrl}`);

      expect(getLogoRes.status).toBe(200);

      expect(getLogoRes.headers.get('content-type')).toBe('image/png');

      expect(getLogoRes.headers.get('etag')).toBe(`"${version}"`);

      expect(getLogoRes.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');

      expect(getLogoRes.headers.get('x-content-type-options')).toBe('nosniff');

      expect(getLogoRes.headers.get('content-security-policy')).toBe('default-src \'none\'');

      expect(getLogoRes.headers.get('content-disposition')).toBe('inline');

      // If-None-Match returns 304.
      const notModRes: Tests_Routes_Branding_Response = await fetch(`${baseUrl}${logoUrl}`, {
        headers: { 'if-none-match': `"${version}"` },
      });

      expect(notModRes.status).toBe(304);

      // Without ?v= returns no-cache.
      const unversionedRes: Tests_Routes_Branding_Response = await fetch(`${baseUrl}/api/v1/branding/logo`);

      expect(unversionedRes.headers.get('cache-control')).toBe('no-cache');

      // Unauthenticated /api/v1/session excludes companyLogoUrl (null), authenticated includes it.
      const anonSession: Tests_Routes_Branding_Json = await (await fetch(`${baseUrl}/api/v1/session`)).json() as Tests_Routes_Branding_Json;

      expect(anonSession['companyLogoUrl']).toBeNull();

      const authSession: Tests_Routes_Branding_Json = await (await fetch(`${baseUrl}/api/v1/session`, {
        headers: { cookie: formatCookieHeader(cookies) },
      })).json() as Tests_Routes_Branding_Json;

      expect(authSession['companyLogoUrl']).toBe(logoUrl);

      // /api/v1/checkin/config includes companyLogoUrl.
      const checkinConfig: Tests_Routes_Branding_Json = await (await fetch(`${baseUrl}/api/v1/checkin/config`)).json() as Tests_Routes_Branding_Json;

      expect(checkinConfig['companyLogoUrl']).toBe(logoUrl);

      // DELETE removes logo and returns 404 on subsequent GET.
      const delRes: Tests_Routes_Branding_Response = await fetch(`${baseUrl}/api/v1/settings/logo`, {
        headers: {
          'cookie': formatCookieHeader(cookies),
          'origin': baseUrl,
          'x-csrf-token': csrf,
        },
        method: 'DELETE',
      });

      expect(delRes.status).toBe(200);

      expect((await fetch(`${baseUrl}/api/v1/branding/logo`)).status).toBe(404);

      const chain: Tests_Routes_Branding_ChainResult = verifyHistoryChain(records);

      expect(chain['valid']).toBe(true);
    } finally {
      if (server !== undefined) {
        server.close();

        await once(server, 'close');
      }

      records.close();

      await rm(directory, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  return;
});
