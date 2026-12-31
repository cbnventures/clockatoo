import { once } from 'node:events';
import {
  mkdtemp,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from 'vitest';

import { createApp } from '../app.js';
import { loadConfig } from '../config.js';
import { createFakeClock } from '../lib/clock.js';
import { Runner as Database } from '../lib/database.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../lib/schema.js';
import { initializeSettings } from '../lib/settings.js';

import type {
  Tests_App_CreateApp_Address,
  Tests_App_CreateApp_AnswersTheHealthCheckWithItsStatusOnly_Body,
  Tests_App_CreateApp_AnswersTheHealthCheckWithItsStatusOnly_Response,
  Tests_App_CreateApp_BaseUrl,
  Tests_App_CreateApp_BootstrapReturnsSessionStateAndIssuesCsrfCookie_Body,
  Tests_App_CreateApp_BootstrapReturnsSessionStateAndIssuesCsrfCookie_Response,
  Tests_App_CreateApp_BootstrapReturnsSessionStateAndIssuesCsrfCookie_SetCookie,
  Tests_App_CreateApp_Clock,
  Tests_App_CreateApp_Config,
  Tests_App_CreateApp_Directory,
  Tests_App_CreateApp_Evidence,
  Tests_App_CreateApp_HidesTheFrameworkHeader_Response,
  Tests_App_CreateApp_Records,
  Tests_App_CreateApp_RejectsMutatingApiRequestsWithoutSameOriginAndCsrf_NoCsrf,
  Tests_App_CreateApp_RejectsMutatingApiRequestsWithoutSameOriginAndCsrf_WrongOrigin,
  Tests_App_CreateApp_ReturnsJson404ForUnknownApiRoutes_Body,
  Tests_App_CreateApp_ReturnsJson404ForUnknownApiRoutes_Response,
  Tests_App_CreateApp_SendsStrictSecurityHeadersAndHstsOnlyOverTrustedHttps_DirectResponse,
  Tests_App_CreateApp_SendsStrictSecurityHeadersAndHstsOnlyOverTrustedHttps_HttpsResponse,
  Tests_App_CreateApp_Server,
  Tests_App_CreateApp_ServesBuiltHtmlWithNoStoreAndStrictCsp_Html,
  Tests_App_CreateApp_ServesBuiltHtmlWithNoStoreAndStrictCsp_Response,
} from '../types/tests/app.test.d.ts';

/**
 * Tests - App - Create App.
 *
 * Starts the real HTTP app on a loopback port and checks health probes,
 * security headers, HSTS, CSRF/same-origin enforcement, session bootstrap, and
 * web shell HTML delivery.
 *
 * @since 1.0.0
 */
describe('createApp', () => {
  let directory: Tests_App_CreateApp_Directory = '';
  let records: Tests_App_CreateApp_Records = undefined;
  let evidence: Tests_App_CreateApp_Evidence = undefined;
  let server: Tests_App_CreateApp_Server = undefined;
  let baseUrl: Tests_App_CreateApp_BaseUrl = '';

  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-app-test-'));

    await writeFile(join(directory, 'index.html'), '<!doctype html><html lang="en"><body><div id="root">Clockatoo Shell</div></body></html>');

    const clock: Tests_App_CreateApp_Clock = createFakeClock('2026-12-25T14:30:00.000Z');

    records = new Database(join(directory, 'records.sqlite'));
    evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const config: Tests_App_CreateApp_Config = loadConfig({
      BIND_ADDRESS: '127.0.0.1',
      TRUSTED_PROXIES: '127.0.0.1',
    });

    server = createApp({
      clock,
      config,
      evidence,
      records,
      webRoot: directory,
    }).listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: Tests_App_CreateApp_Address = server.address();

    if (address === null || typeof address === 'string') {
      throw new Error('The test server has no port.');
    }

    baseUrl = `http://127.0.0.1:${String(address['port'])}`;

    return;
  });

  afterAll(async () => {
    if (server !== undefined) {
      server.close();

      await once(server, 'close');
    }

    if (records !== undefined) {
      records.close();
    }

    if (evidence !== undefined) {
      evidence.close();
    }

    if (directory !== '') {
      await rm(directory, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  it('answers the health check with its status only', async () => {
    const response: Tests_App_CreateApp_AnswersTheHealthCheckWithItsStatusOnly_Response = await fetch(`${baseUrl}/health`);
    const body: Tests_App_CreateApp_AnswersTheHealthCheckWithItsStatusOnly_Body = await response.json();

    expect(response.status).toBe(200);

    expect(body).toEqual({ status: 'ok' });

    return;
  });

  it('hides the framework header', async () => {
    const response: Tests_App_CreateApp_HidesTheFrameworkHeader_Response = await fetch(`${baseUrl}/health`);

    expect(response.headers.get('x-powered-by')).toBe(null);

    return;
  });

  it('sends strict security headers and HSTS only over trusted HTTPS', async () => {
    const directResponse: Tests_App_CreateApp_SendsStrictSecurityHeadersAndHstsOnlyOverTrustedHttps_DirectResponse = await fetch(`${baseUrl}/api/v1/session`);

    expect(directResponse.headers.get('cache-control')).toBe('no-store');

    expect(directResponse.headers.get('pragma')).toBe('no-cache');

    expect(directResponse.headers.get('x-content-type-options')).toBe('nosniff');

    expect(directResponse.headers.get('referrer-policy')).toBe('no-referrer');

    expect(directResponse.headers.get('x-frame-options')).toBe('DENY');

    expect(directResponse.headers.get('permissions-policy')).toBe('camera=(self), geolocation=(self), microphone=()');

    expect(directResponse.headers.get('content-security-policy')).toContain('frame-ancestors \'none\'');

    expect(directResponse.headers.get('strict-transport-security')).toBe(null);

    const httpsResponse: Tests_App_CreateApp_SendsStrictSecurityHeadersAndHstsOnlyOverTrustedHttps_HttpsResponse = await fetch(`${baseUrl}/api/v1/session`, {
      headers: { 'x-forwarded-proto': 'https' },
    });

    expect(httpsResponse.headers.get('strict-transport-security')).toContain('max-age=');

    return;
  });

  it('bootstrap returns session state and issues CSRF cookie', async () => {
    const response: Tests_App_CreateApp_BootstrapReturnsSessionStateAndIssuesCsrfCookie_Response = await fetch(`${baseUrl}/api/v1/session`);
    const body: Tests_App_CreateApp_BootstrapReturnsSessionStateAndIssuesCsrfCookie_Body = await response.json();
    const setCookie: Tests_App_CreateApp_BootstrapReturnsSessionStateAndIssuesCsrfCookie_SetCookie = response.headers.get('set-cookie') ?? '';

    expect(response.status).toBe(200);

    expect(setCookie).toContain('clockatoo_csrf=');

    expect(body['needsFirstAdmin']).toBe(true);

    expect(body['serverTime']).toBe('2026-12-25T14:30:00.000Z');

    return;
  });

  it('rejects mutating API requests without same-origin and CSRF', async () => {
    const wrongOrigin: Tests_App_CreateApp_RejectsMutatingApiRequestsWithoutSameOriginAndCsrf_WrongOrigin = await fetch(`${baseUrl}/api/v1/unknown`, {
      headers: { origin: 'https://evil.example' },
      method: 'POST',
    });

    expect(wrongOrigin.status).toBe(403);

    const noCsrf: Tests_App_CreateApp_RejectsMutatingApiRequestsWithoutSameOriginAndCsrf_NoCsrf = await fetch(`${baseUrl}/api/v1/unknown`, {
      headers: { origin: baseUrl },
      method: 'POST',
    });

    expect(noCsrf.status).toBe(403);

    return;
  });

  it('returns JSON 404 for unknown API routes', async () => {
    const response: Tests_App_CreateApp_ReturnsJson404ForUnknownApiRoutes_Response = await fetch(`${baseUrl}/api/v1/does-not-exist`);
    const body: Tests_App_CreateApp_ReturnsJson404ForUnknownApiRoutes_Body = await response.json();

    expect(response.status).toBe(404);

    expect(body['error']['code']).toBe('not_found');

    return;
  });

  it('serves built HTML with no-store and strict CSP', async () => {
    const response: Tests_App_CreateApp_ServesBuiltHtmlWithNoStoreAndStrictCsp_Response = await fetch(`${baseUrl}/`, {
      headers: { accept: 'text/html' },
    });
    const html: Tests_App_CreateApp_ServesBuiltHtmlWithNoStoreAndStrictCsp_Html = await response.text();

    expect(response.status).toBe(200);

    expect(response.headers.get('cache-control')).toBe('no-store');

    expect(response.headers.get('content-security-policy')).toContain('default-src \'self\'');

    expect(html).toContain('Clockatoo Shell');

    return;
  });

  return;
});
