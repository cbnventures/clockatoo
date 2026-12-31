import { randomUUID } from 'node:crypto';

import { systemClock } from './clock.js';
import {
  computePolygonCentroid,
  validatePolygon,
} from './geofence.js';
import { appendHistory } from './history.js';
import { normalizeIpAddress } from './network.js';
import { Runner as Qr } from './qr.js';

import type {
  Lib_Office_BuildQrPosterInfo_BaseUrl,
  Lib_Office_BuildQrPosterInfo_QrSvg,
  Lib_Office_BuildQrPosterInfo_Returns,
  Lib_Office_BuildQrPosterInfo_Trimmed,
  Lib_Office_BuildQrPosterInfo_UsesNumericAddress,
  Lib_Office_BuildQrPosterInfo_Warning,
  Lib_Office_GetOfficeOverview_Database,
  Lib_Office_GetOfficeOverview_Office,
  Lib_Office_GetOfficeOverview_Returns,
  Lib_Office_GetOrCreatePrimaryOffice_CreatedRow,
  Lib_Office_GetOrCreatePrimaryOffice_Database,
  Lib_Office_GetOrCreatePrimaryOffice_Inserted,
  Lib_Office_GetOrCreatePrimaryOffice_Returns,
  Lib_Office_GetOrCreatePrimaryOffice_Row,
  Lib_Office_IsNumericIpUrl_Parsed,
  Lib_Office_IsNumericIpUrl_RawHostname,
  Lib_Office_IsNumericIpUrl_Returns,
  Lib_Office_IsNumericIpUrl_Stripped,
  Lib_Office_IsNumericIpUrl_Url,
  Lib_Office_MapOfficeRow_Parsed,
  Lib_Office_MapOfficeRow_Polygon,
  Lib_Office_MapOfficeRow_Returns,
  Lib_Office_MapOfficeRow_Row,
  Lib_Office_Office,
  Lib_Office_UpdateOfficeLocation_Centroid,
  Lib_Office_UpdateOfficeLocation_Clock,
  Lib_Office_UpdateOfficeLocation_Context,
  Lib_Office_UpdateOfficeLocation_CorrelationId,
  Lib_Office_UpdateOfficeLocation_Current,
  Lib_Office_UpdateOfficeLocation_Database,
  Lib_Office_UpdateOfficeLocation_GeofenceMode,
  Lib_Office_UpdateOfficeLocation_Input,
  Lib_Office_UpdateOfficeLocation_Input_Latitude,
  Lib_Office_UpdateOfficeLocation_Input_Longitude,
  Lib_Office_UpdateOfficeLocation_NextName,
  Lib_Office_UpdateOfficeLocation_NowIso,
  Lib_Office_UpdateOfficeLocation_PolygonJson,
  Lib_Office_UpdateOfficeLocation_Returns,
  Lib_Office_UpdateOfficeLocation_UpdatedRow,
  Lib_Office_UpdateOfficeLocation_ValidatedPolygon,
} from '../types/lib/office.d.ts';

/**
 * Lib - Office - Build Qr Poster Info.
 *
 * Builds the printable check-in QR poster SVG for the current or configured
 * base URL and flags a warning when the URL carries a numeric IP address.
 *
 * @param {Lib_Office_BuildQrPosterInfo_BaseUrl} baseUrl - Base url.
 *
 * @returns {Lib_Office_BuildQrPosterInfo_Returns}
 *
 * @since 1.0.0
 */
export async function buildQrPosterInfo(baseUrl: Lib_Office_BuildQrPosterInfo_BaseUrl): Lib_Office_BuildQrPosterInfo_Returns {
  let trimmed: Lib_Office_BuildQrPosterInfo_Trimmed = baseUrl.trim();

  while (trimmed.endsWith('/') === true) {
    trimmed = trimmed.slice(0, -1);
  }

  if (trimmed === '') {
    throw new Error('Set a Public URL under Settings → System, or open the app by its web address, before printing a QR poster.');
  }

  const checkinUrl: Lib_Office_BuildQrPosterInfo_Trimmed = `${trimmed}/checkin`;
  const usesNumericAddress: Lib_Office_BuildQrPosterInfo_UsesNumericAddress = isNumericIpUrl(trimmed);
  const qrSvg: Lib_Office_BuildQrPosterInfo_QrSvg = await Qr.toSvg(checkinUrl);
  const warning: Lib_Office_BuildQrPosterInfo_Warning = (usesNumericAddress === true) ? 'This poster uses a numeric address. Set a Public URL under Settings → System so printed posters keep working if the server address changes.' : null;

  return {
    qrSvg,
    url: checkinUrl,
    usesNumericAddress,
    warning,
  };
}

/**
 * Lib - Office - Get Office Overview.
 *
 * Returns the primary office record from records.sqlite, creating the default
 * office row on first use if none exists yet.
 *
 * @param {Lib_Office_GetOfficeOverview_Database} database - Database.
 *
 * @returns {Lib_Office_GetOfficeOverview_Returns}
 *
 * @since 1.0.0
 */
export function getOfficeOverview(database: Lib_Office_GetOfficeOverview_Database): Lib_Office_GetOfficeOverview_Returns {
  const office: Lib_Office_GetOfficeOverview_Office = getOrCreatePrimaryOffice(database);

  return {
    office,
  };
}

/**
 * Lib - Office - Get Or Create Primary Office.
 *
 * Loads the primary active office row from records.sqlite, creating the default
 * "Office" entry with a 150 m radius on first use.
 *
 * @param {Lib_Office_GetOrCreatePrimaryOffice_Database} database - Database.
 *
 * @returns {Lib_Office_GetOrCreatePrimaryOffice_Returns}
 *
 * @since 1.0.0
 */
export function getOrCreatePrimaryOffice(database: Lib_Office_GetOrCreatePrimaryOffice_Database): Lib_Office_GetOrCreatePrimaryOffice_Returns {
  const office: Lib_Office_Office = getPrimaryOffice(database);

  if (office !== undefined) {
    return office;
  }

  const inserted: Lib_Office_GetOrCreatePrimaryOffice_Inserted = database.run(
    'INSERT INTO offices (name, radius_m) VALUES (?, ?);',
    [
      'Office',
      150,
    ],
  );
  const createdRow: Lib_Office_GetOrCreatePrimaryOffice_CreatedRow = database.get(
    'SELECT id, name, latitude, longitude, radius_m, geofence_mode, geofence_polygon_json, status FROM offices WHERE id = ?;',
    [Number(inserted['lastInsertRowid'])],
  );

  if (createdRow === undefined) {
    throw new Error('Could not create primary office.');
  }

  return mapOfficeRow(createdRow);
}

/**
 * Lib - Office - Get Primary Office.
 *
 * Reads the active office without
 * creating a row when none exists.
 *
 * @returns {Lib_Office_Office}
 *
 * @since 1.0.0
 */
export function getPrimaryOffice(database: Lib_Office_GetOrCreatePrimaryOffice_Database): Lib_Office_Office {
  const row: Lib_Office_GetOrCreatePrimaryOffice_Row = database.get(
    'SELECT id, name, latitude, longitude, radius_m, geofence_mode, geofence_polygon_json, status FROM offices WHERE status = \'active\' ORDER BY id ASC LIMIT 1;',
    [],
  );

  return (row === undefined) ? undefined : mapOfficeRow(row);
}

/**
 * Lib - Office - Update Office Location.
 *
 * Validates and saves the office's name, map coordinates, and check-in radius
 * (25 to 2,000 m), recording every changed field in History.
 *
 * @param {Lib_Office_UpdateOfficeLocation_Database} database - Database.
 * @param {Lib_Office_UpdateOfficeLocation_Input}    input    - Input.
 * @param {Lib_Office_UpdateOfficeLocation_Context}  context  - Context.
 *
 * @returns {Lib_Office_UpdateOfficeLocation_Returns}
 *
 * @since 1.0.0
 */
export function updateOfficeLocation(database: Lib_Office_UpdateOfficeLocation_Database, input: Lib_Office_UpdateOfficeLocation_Input, context: Lib_Office_UpdateOfficeLocation_Context): Lib_Office_UpdateOfficeLocation_Returns {
  const geofenceMode: Lib_Office_UpdateOfficeLocation_GeofenceMode = (input['geofenceMode'] === 'polygon') ? 'polygon' : 'circle';

  if (
    Number.isInteger(input['radiusM']) === false
    || input['radiusM'] < 25
    || input['radiusM'] > 2000
  ) {
    throw new Error('Radius must be a whole number from 25 to 2000 meters.');
  }

  let nextLatitude: Lib_Office_UpdateOfficeLocation_Input_Latitude = input['latitude'];
  let nextLongitude: Lib_Office_UpdateOfficeLocation_Input_Longitude = input['longitude'];
  let nextPolygonJson: Lib_Office_UpdateOfficeLocation_PolygonJson = null;

  if (geofenceMode === 'polygon') {
    const validated: Lib_Office_UpdateOfficeLocation_ValidatedPolygon = validatePolygon(input['geofencePolygon'] ?? []);

    if (validated['valid'] === false || validated['vertices'] === undefined) {
      throw new Error(validated['error'] ?? 'Enter a valid polygon geofence.');
    }

    const centroid: Lib_Office_UpdateOfficeLocation_Centroid = computePolygonCentroid(validated['vertices']);

    nextLatitude = centroid['latitude'];
    nextLongitude = centroid['longitude'];
    nextPolygonJson = JSON.stringify(validated['vertices']);
  } else {
    if (
      (
        nextLatitude === null
        && nextLongitude !== null
      )
      || (
        nextLatitude !== null
        && nextLongitude === null
      )
    ) {
      throw new Error('Enter both latitude and longitude, or leave both blank.');
    }

    if (
      nextLatitude !== null
      && (
        Number.isFinite(nextLatitude) === false
        || nextLatitude < -90
        || nextLatitude > 90
      )
    ) {
      throw new Error('Latitude must be between -90 and 90.');
    }

    if (
      nextLongitude !== null
      && (
        Number.isFinite(nextLongitude) === false
        || nextLongitude < -180
        || nextLongitude > 180
      )
    ) {
      throw new Error('Longitude must be between -180 and 180.');
    }
  }

  const clock: Lib_Office_UpdateOfficeLocation_Clock = context['clock'] ?? systemClock;

  return database.transaction(() => {
    const current: Lib_Office_UpdateOfficeLocation_Current = getOrCreatePrimaryOffice(database);
    const nextName: Lib_Office_UpdateOfficeLocation_NextName = (input['name'] !== undefined && input['name'].trim() !== '') ? input['name'].trim() : current['name'];
    const nowIso: Lib_Office_UpdateOfficeLocation_NowIso = clock.now().toISOString();
    const correlationId: Lib_Office_UpdateOfficeLocation_CorrelationId = randomUUID();

    database.run(
      'UPDATE offices SET name = ?, latitude = ?, longitude = ?, radius_m = ?, geofence_mode = ?, geofence_polygon_json = ? WHERE id = ?;',
      [
        nextName,
        nextLatitude,
        nextLongitude,
        input['radiusM'],
        geofenceMode,
        nextPolygonJson,
        current['id'],
      ],
    );

    appendHistory(database, {
      action: 'edit',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'user',
      correlationId,
      entityId: String(current['id']),
      entityType: 'office',
      newValue: JSON.stringify({
        geofenceMode,
        geofencePolygon: (nextPolygonJson === null) ? null : JSON.parse(nextPolygonJson),
        latitude: nextLatitude,
        longitude: nextLongitude,
        name: nextName,
        radiusM: input['radiusM'],
      }),
      occurredAt: nowIso,
      oldValue: JSON.stringify({
        geofenceMode: current['geofenceMode'],
        geofencePolygon: current['geofencePolygon'],
        latitude: current['latitude'],
        longitude: current['longitude'],
        name: current['name'],
        radiusM: current['radiusM'],
      }),
      summary: (geofenceMode === 'polygon') ? `Updated office polygon geofence for ${nextName}.` : `Updated office location for ${nextName} (radius ${String(input['radiusM'])} m).`,
    });

    const updatedRow: Lib_Office_UpdateOfficeLocation_UpdatedRow = database.get(
      'SELECT id, name, latitude, longitude, radius_m, geofence_mode, geofence_polygon_json, status FROM offices WHERE id = ?;',
      [current['id']],
    );

    if (updatedRow === undefined) {
      throw new Error('Could not read updated office.');
    }

    return mapOfficeRow(updatedRow);
  });
}

/**
 * Lib - Office - Is Numeric IP URL.
 *
 * Checks whether a URL's hostname is a raw IPv4 or IPv6 address rather than a
 * domain name so printed QR posters can warn before going on the wall.
 *
 * @param {Lib_Office_IsNumericIpUrl_Url} url - Url.
 *
 * @returns {Lib_Office_IsNumericIpUrl_Returns}
 *
 * @since 1.0.0
 */
function isNumericIpUrl(url: Lib_Office_IsNumericIpUrl_Url): Lib_Office_IsNumericIpUrl_Returns {
  try {
    const parsed: Lib_Office_IsNumericIpUrl_Parsed = new URL(url);
    const rawHostname: Lib_Office_IsNumericIpUrl_RawHostname = parsed['hostname'];
    const stripped: Lib_Office_IsNumericIpUrl_Stripped = (rawHostname.startsWith('[') === true && rawHostname.endsWith(']') === true) ? rawHostname.slice(1, -1) : rawHostname;

    return normalizeIpAddress(stripped) !== undefined;
  } catch {
    return false;
  }
}

/**
 * Lib - Office - Map Office Row.
 *
 * Maps a raw offices table row into a typed Shared_OfficeRecord structure with
 * nullable coordinates.
 *
 * @param {Lib_Office_MapOfficeRow_Row} row - Row.
 *
 * @returns {Lib_Office_MapOfficeRow_Returns}
 *
 * @since 1.0.0
 */
function mapOfficeRow(row: Lib_Office_MapOfficeRow_Row): Lib_Office_MapOfficeRow_Returns {
  let geofencePolygon: Lib_Office_MapOfficeRow_Polygon = null;

  if (typeof row['geofence_polygon_json'] === 'string' && row['geofence_polygon_json'].trim() !== '') {
    try {
      const parsed: Lib_Office_MapOfficeRow_Parsed = JSON.parse(row['geofence_polygon_json']);

      if (Array.isArray(parsed) === true) {
        geofencePolygon = parsed as Lib_Office_MapOfficeRow_Polygon;
      }
    } catch {
      geofencePolygon = null;
    }
  }

  return {
    geofenceMode: (row['geofence_mode'] === 'polygon') ? 'polygon' : 'circle',
    geofencePolygon,
    id: Number(row['id']),
    latitude: (typeof row['latitude'] === 'number') ? row['latitude'] : null,
    longitude: (typeof row['longitude'] === 'number') ? row['longitude'] : null,
    name: String(row['name']),
    radiusM: Number(row['radius_m']),
    status: (row['status'] === 'archived') ? 'archived' : 'active',
  };
}
