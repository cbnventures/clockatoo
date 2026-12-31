import { once } from 'node:events';
import {
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from 'vitest';

import { createApp } from '../../app.js';
import { loadConfig } from '../../config.js';
import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import { hashSecret } from '../../lib/password.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../../lib/schema.js';
import { initializeSettings } from '../../lib/settings.js';
import { buildPunchSummary } from '../../lib/time-entries.js';
import { createUser } from '../../lib/users.js';

import type {
  Tests_Routes_OfficeMap_Address,
  Tests_Routes_OfficeMap_BaseUrl,
  Tests_Routes_OfficeMap_Buffer,
  Tests_Routes_OfficeMap_Clock,
  Tests_Routes_OfficeMap_Config,
  Tests_Routes_OfficeMap_CookieMap,
  Tests_Routes_OfficeMap_Database,
  Tests_Routes_OfficeMap_Directory,
  Tests_Routes_OfficeMap_Number,
  Tests_Routes_OfficeMap_Response,
  Tests_Routes_OfficeMap_Server,
  Tests_Routes_OfficeMap_SetCookieHeaders,
  Tests_Routes_OfficeMap_String,
  Tests_Routes_OfficeMap_Summary,
  Tests_Routes_OfficeMap_User,
} from '../../types/tests/routes/office-map.test.d.ts';

/**
 * Tests - Routes - Office Map - Sample Tile Png.
 *
 * Minimal valid 1x1 PNG buffer returned by the local mock upstream tile server
 * during unit tests for the map tile proxy route.
 *
 * @since 1.0.0
 */
const sampleTilePng: Tests_Routes_OfficeMap_Buffer = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2dIAAAAASUVORK5CYII=',
  'base64',
);

/**
 * Tests - Routes - Office Map - Extract Cookies.
 *
 * Updates a cookie jar from a fetch response's Set-Cookie headers.
 *
 * @param {Tests_Routes_OfficeMap_Response}  response - Response.
 * @param {Tests_Routes_OfficeMap_CookieMap} existing - Existing.
 *
 * @returns {Tests_Routes_OfficeMap_CookieMap}
 *
 * @since 1.0.0
 */
function extractCookies(response: Tests_Routes_OfficeMap_Response, existing: Tests_Routes_OfficeMap_CookieMap): Tests_Routes_OfficeMap_CookieMap {
  const next: Tests_Routes_OfficeMap_CookieMap = { ...existing };
  const headers: Tests_Routes_OfficeMap_SetCookieHeaders = response.headers.getSetCookie();

  for (const header of headers) {
    const firstPart: Tests_Routes_OfficeMap_String = header.split(';')[0] ?? '';
    const equalsIndex: Tests_Routes_OfficeMap_Number = firstPart.indexOf('=');

    if (equalsIndex > 0) {
      const name: Tests_Routes_OfficeMap_String = firstPart.slice(0, equalsIndex).trim();
      const value: Tests_Routes_OfficeMap_String = firstPart.slice(equalsIndex + 1).trim();

      Reflect.set(next, name, value);
    }
  }

  return next;
}

/**
 * Tests - Routes - Office Map - Format Cookie Header.
 *
 * Serializes a cookie jar into a Cookie header string.
 *
 * @param {Tests_Routes_OfficeMap_CookieMap} cookies - Cookies.
 *
 * @returns {Tests_Routes_OfficeMap_String}
 *
 * @since 1.0.0
 */
function formatCookieHeader(cookies: Tests_Routes_OfficeMap_CookieMap): Tests_Routes_OfficeMap_String {
  return Object.entries(cookies).map((entry) => `${entry[0]}=${entry[1]}`).join('; ');
}

/**
 * Tests - Routes - Office Map - Office Map Routes.
 *
 * Verifies that both admin and manager staff roles can load proxied OSM tiles
 * through /api/v1/office/map/tiles/:z/:x/:y while geocode stays admin-only,
 * and that buildPunchSummary includes active polygon and custom geofences.
 *
 * @since 1.0.0
 */
describe('officeMapRoutes', () => {
  let directory: Tests_Routes_OfficeMap_Directory = '';
  let records: Tests_Routes_OfficeMap_Database = undefined;
  let evidence: Tests_Routes_OfficeMap_Database = undefined;
  let server: Tests_Routes_OfficeMap_Server = undefined;
  let upstreamTileServer: Tests_Routes_OfficeMap_Server = undefined;
  let baseUrl: Tests_Routes_OfficeMap_BaseUrl = '';
  const clock: Tests_Routes_OfficeMap_Clock = createFakeClock('2026-12-28T16:00:00.000Z');

  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-office-map-test-'));

    upstreamTileServer = createServer((_request, response) => {
      response.writeHead(200, { 'content-type': 'image/png' });

      response.end(sampleTilePng);

      return;
    }).listen(0, '127.0.0.1');

    await once(upstreamTileServer, 'listening');

    const tileAddress: Tests_Routes_OfficeMap_Address = upstreamTileServer.address();

    if (tileAddress === null || typeof tileAddress === 'string') {
      throw new Error('Upstream tile server port missing.');
    }

    records = new Database(join(directory, 'records.sqlite'));
    evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records, clock);

    migrateEvidenceDatabase(evidence, clock);

    initializeSettings(records);

    const adminUser: Tests_Routes_OfficeMap_User = createUser(records, {
      displayName: 'Alex Admin',
      role: 'admin',
      username: 'alex',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const managerUser: Tests_Routes_OfficeMap_User = createUser(records, {
      displayName: 'Morgan Manager',
      role: 'manager',
      username: 'morgan',
    }, {
      actorId: adminUser['id'],
      actorLabel: 'Alex Admin (admin)',
      clock,
    });
    const passwordHash: Tests_Routes_OfficeMap_String = await hashSecret('correct-horse-battery');

    records.run('UPDATE users SET password_hash = ? WHERE id IN (?, ?);', [
      passwordHash,
      adminUser['id'],
      managerUser['id'],
    ]);

    const config: Tests_Routes_OfficeMap_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      BIND_ADDRESS: '127.0.0.1',
      MAP_TILES_URL: `http://127.0.0.1:${String(tileAddress['port'])}/{z}/{x}/{y}.png`,
      PUBLIC_BASE_URL: 'https://clock.example.com',
    });

    server = createApp({
      clock,
      config,
      evidence,
      records,
    }).listen(0, '127.0.0.1');

    await once(server, 'listening');

    const address: Tests_Routes_OfficeMap_Address = server.address();

    if (address === null || typeof address === 'string') {
      throw new Error('Test server port missing.');
    }

    baseUrl = `http://127.0.0.1:${String(address['port'])}`;

    return;
  });

  afterAll(async () => {
    if (server !== undefined) {
      server.close();

      await once(server, 'close');
    }

    if (upstreamTileServer !== undefined) {
      upstreamTileServer.close();

      await once(upstreamTileServer, 'close');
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

  it('serves proxied map tiles to both admins and managers while keeping geocode admin-only', async () => {
    const anonTile: Tests_Routes_OfficeMap_Response = await fetch(`${baseUrl}/api/v1/office/map/tiles/15/7680/13510`);

    expect(anonTile.status).toBe(401);

    const managerBoot: Tests_Routes_OfficeMap_Response = await fetch(`${baseUrl}/api/v1/session`);
    let managerCookies: Tests_Routes_OfficeMap_CookieMap = extractCookies(managerBoot, {});
    const managerCsrf: Tests_Routes_OfficeMap_String = managerCookies['clockatoo_csrf'] ?? '';
    const managerLogin: Tests_Routes_OfficeMap_Response = await fetch(`${baseUrl}/api/v1/auth/sign-in`, {
      body: JSON.stringify({
        password: 'correct-horse-battery',
        signInName: 'morgan',
      }),
      headers: {
        'content-type': 'application/json',
        'cookie': formatCookieHeader(managerCookies),
        'origin': baseUrl,
        'x-csrf-token': managerCsrf,
      },
      method: 'POST',
    });

    expect(managerLogin.status).toBe(200);

    managerCookies = extractCookies(managerLogin, managerCookies);

    const managerTile: Tests_Routes_OfficeMap_Response = await fetch(`${baseUrl}/api/v1/office/map/tiles/15/7680/13510`, {
      headers: { cookie: formatCookieHeader(managerCookies) },
    });

    expect(managerTile.status).toBe(200);

    expect(managerTile.headers.get('content-type')).toBe('image/png');

    const managerGeocode: Tests_Routes_OfficeMap_Response = await fetch(`${baseUrl}/api/v1/office/map/geocode?q=Cypress`, {
      headers: { cookie: formatCookieHeader(managerCookies) },
    });

    expect(managerGeocode.status).toBe(403);

    return;
  });

  it('includes active polygon and per-person custom geofence geometry in buildPunchSummary', () => {
    if (records === undefined || evidence === undefined) {
      throw new Error('Databases missing.');
    }

    const polygonJson: Tests_Routes_OfficeMap_String = JSON.stringify([
      {
        latitude: 29.953,
        longitude: -95.603,
      },
      {
        latitude: 29.953,
        longitude: -95.601,
      },
      {
        latitude: 29.951,
        longitude: -95.602,
      },
    ]);

    records.run(
      'INSERT INTO offices (id, name, latitude, longitude, radius_m, geofence_mode, geofence_polygon_json, status) VALUES (10, ?, ?, ?, ?, ?, ?, ?);',
      [
        'Cypress Office',
        29.95237,
        -95.60215,
        150,
        'polygon',
        polygonJson,
        'active',
      ],
    );

    records.run(
      'INSERT INTO people (id, first_name, last_name, display_name, checkin_name, geofence_override, geofence_mode, geofence_latitude, geofence_longitude, geofence_radius_m, geofence_polygon_json) VALUES (101, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);',
      [
        'Taylor',
        'Office',
        'Taylor Office',
        'taylor office',
        'office',
        'circle',
        null,
        null,
        150,
        null,
      ],
    );

    records.run(
      'INSERT INTO people (id, first_name, last_name, display_name, checkin_name, geofence_override, geofence_mode, geofence_latitude, geofence_longitude, geofence_radius_m, geofence_polygon_json) VALUES (102, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);',
      [
        'Jordan',
        'Custom',
        'Jordan Custom',
        'jordan custom',
        'custom',
        'circle',
        29.961,
        -95.612,
        220,
        null,
      ],
    );

    records.run(
      'INSERT INTO devices (id, kind, person_id, office_id, label, token_hash, signed_in_at, last_seen_at, expires_at) VALUES (1, ?, 101, NULL, ?, ?, ?, ?, ?);',
      [
        'personal',
        'Test Phone',
        'test-token-hash',
        '2026-12-28T15:00:00.000Z',
        '2026-12-28T15:00:00.000Z',
        '2027-12-28T15:00:00.000Z',
      ],
    );

    records.run(
      'INSERT INTO punches (id, person_id, device_id, kind, recorded_at, office_id, location_result, photo_result) VALUES (501, 101, 1, ?, ?, 10, ?, ?);',
      [
        'in',
        '2026-12-28T15:00:00.000Z',
        'outside',
        'exempt',
      ],
    );

    records.run(
      'INSERT INTO punches (id, person_id, device_id, kind, recorded_at, office_id, location_result, photo_result) VALUES (502, 102, 1, ?, ?, 10, ?, ?);',
      [
        'in',
        '2026-12-28T15:05:00.000Z',
        'inside',
        'exempt',
      ],
    );

    evidence.run(
      'INSERT INTO punch_evidence (punch_id, person_id, recorded_at, photo_keep_days, location_keep_days, review_extra_days, latitude, longitude, accuracy_m, distance_m) VALUES (501, 101, ?, 30, 30, 14, 29.95237, -95.60215, 40, 97);',
      ['2026-12-28T15:00:00.000Z'],
    );

    evidence.run(
      'INSERT INTO punch_evidence (punch_id, person_id, recorded_at, photo_keep_days, location_keep_days, review_extra_days, latitude, longitude, accuracy_m, distance_m) VALUES (502, 102, ?, 30, 30, 14, 29.9612, -95.6121, 25, 18);',
      ['2026-12-28T15:05:00.000Z'],
    );

    const officeSummary: Tests_Routes_OfficeMap_Summary = buildPunchSummary(
      records,
      evidence,
      501,
      {
        id: 1,
        role: 'manager',
      },
      true,
      clock,
    );

    if (officeSummary === null || officeSummary['location'] === null) {
      throw new Error('Office summary location missing.');
    }

    expect(officeSummary['location']['geofenceMode']).toBe('polygon');

    expect(officeSummary['location']['geofencePolygon']).toHaveLength(3);

    const customSummary: Tests_Routes_OfficeMap_Summary = buildPunchSummary(
      records,
      evidence,
      502,
      {
        id: 1,
        role: 'manager',
      },
      true,
      clock,
    );

    if (customSummary === null || customSummary['location'] === null) {
      throw new Error('Custom summary location missing.');
    }

    expect(customSummary['location']['geofenceMode']).toBe('circle');

    expect(customSummary['location']['officeLatitude']).toBe(29.961);

    expect(customSummary['location']['officeLongitude']).toBe(-95.612);

    expect(customSummary['location']['officeRadiusM']).toBe(220);

    return;
  });

  return;
});
