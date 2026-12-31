import type {
  Web_Lib_LocationMapLayout_Bool,
  Web_Lib_LocationMapLayout_GeofenceMode,
  Web_Lib_LocationMapLayout_GeoPoints,
  Web_Lib_LocationMapLayout_Location,
  Web_Lib_LocationMapLayout_MaybeOfficeCircle,
  Web_Lib_LocationMapLayout_Number,
  Web_Lib_LocationMapLayout_Result,
  Web_Lib_LocationMapLayout_ScreenPoint,
  Web_Lib_LocationMapLayout_ScreenPoints,
  Web_Lib_LocationMapLayout_TileSpecs,
  Web_Lib_LocationMapLayout_ToScreenFn,
  Web_Lib_LocationMapLayout_Void,
} from '@/types/web/lib/location-map-layout.d.ts';

/**
 * Location Map Layout - Tile Size Px.
 *
 * Standard Web Mercator raster tile width and height in CSS pixels used for
 * slippy-map tile alignment.
 *
 * @since 1.0.0
 */
const tileSizePx: Web_Lib_LocationMapLayout_Number = 256;

/**
 * Location Map Layout - Meters Per Degree Lat.
 *
 * Approximate meters per degree of latitude used when expanding bounding boxes
 * around punch accuracy rings and circle geofences.
 *
 * @since 1.0.0
 */
const metersPerDegreeLat: Web_Lib_LocationMapLayout_Number = 111320;

/**
 * Location Map Layout - Lat Lon To World Px.
 *
 * Projects a WGS-84 coordinate to Web Mercator world pixel coordinates at the
 * requested zoom level, including fractional zoom.
 *
 * @param {number} lat  - Lat.
 * @param {number} lon  - Lon.
 * @param {number} zoom - Zoom.
 *
 * @returns {Web_Lib_LocationMapLayout_ScreenPoint}
 *
 * @since 1.0.0
 */
function latLonToWorldPx(lat: Web_Lib_LocationMapLayout_Number, lon: Web_Lib_LocationMapLayout_Number, zoom: Web_Lib_LocationMapLayout_Number): Web_Lib_LocationMapLayout_ScreenPoint {
  const clampedLat: Web_Lib_LocationMapLayout_Number = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const scale: Web_Lib_LocationMapLayout_Number = tileSizePx * (2 ** zoom);
  const x: Web_Lib_LocationMapLayout_Number = ((lon + 180) / 360) * scale;
  const sinLat: Web_Lib_LocationMapLayout_Number = Math.sin((clampedLat * Math.PI) / 180);
  const y: Web_Lib_LocationMapLayout_Number = (0.5 - (Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI))) * scale;

  return {
    x,
    y,
  };
}

/**
 * Location Map Layout - Meters Per Pixel.
 *
 * Calculates ground resolution in meters per CSS pixel at a given latitude
 * and Web Mercator zoom level.
 *
 * @param {number} lat  - Lat.
 * @param {number} zoom - Zoom.
 *
 * @returns {number}
 *
 * @since 1.0.0
 */
function metersPerPixel(lat: Web_Lib_LocationMapLayout_Number, zoom: Web_Lib_LocationMapLayout_Number): Web_Lib_LocationMapLayout_Number {
  return (156543.03392 * Math.max(0.01, Math.cos((lat * Math.PI) / 180))) / (2 ** zoom);
}

/**
 * Location Map Layout - Expand Point By Meters.
 *
 * Appends north/south/east/west bounding points around a coordinate so the
 * auto-fit zoom includes its radius or accuracy halo.
 *
 * @param {Web_Lib_LocationMapLayout_GeoPoints} points  - Points.
 * @param {number}                              lat     - Lat.
 * @param {number}                              lon     - Lon.
 * @param {number}                              meters  - Meters.
 *
 * @returns {void}
 *
 * @since 1.0.0
 */
function expandPointByMeters(points: Web_Lib_LocationMapLayout_GeoPoints, lat: Web_Lib_LocationMapLayout_Number, lon: Web_Lib_LocationMapLayout_Number, meters: Web_Lib_LocationMapLayout_Number): Web_Lib_LocationMapLayout_Void {
  const deltaLat: Web_Lib_LocationMapLayout_Number = meters / metersPerDegreeLat;
  const metersPerDegLon: Web_Lib_LocationMapLayout_Number = Math.max(1, metersPerDegreeLat * Math.max(0.01, Math.cos((lat * Math.PI) / 180)));
  const deltaLon: Web_Lib_LocationMapLayout_Number = meters / metersPerDegLon;

  points.push(
    {
      latitude: Math.max(-85, Math.min(85, lat + deltaLat)),
      longitude: lon,
    },
    {
      latitude: Math.max(-85, Math.min(85, lat - deltaLat)),
      longitude: lon,
    },
    {
      latitude: lat,
      longitude: Math.max(-180, Math.min(180, lon + deltaLon)),
    },
    {
      latitude: lat,
      longitude: Math.max(-180, Math.min(180, lon - deltaLon)),
    },
  );

  return;
}

/**
 * Location Map Layout - Compute Location Map Layout.
 *
 * Computes Web Mercator auto-fit zoom, same-origin proxied OSM tile specs, and
 * pixel-aligned overlay geometry for the shared punch location preview card.
 *
 * @param {Web_Lib_LocationMapLayout_Location} location  - Location.
 * @param {number}                             width     - Width.
 * @param {number}                             height    - Height.
 * @param {number}                             [padding] - Padding.
 *
 * @returns {Web_Lib_LocationMapLayout_Result}
 *
 * @since 1.0.0
 */
export function computeLocationMapLayout(location: Web_Lib_LocationMapLayout_Location, width: Web_Lib_LocationMapLayout_Number, height: Web_Lib_LocationMapLayout_Number, padding: Web_Lib_LocationMapLayout_Number = 18): Web_Lib_LocationMapLayout_Result {
  if (
    location['hasCoordinates'] !== true
    || location['latitude'] === null
    || location['longitude'] === null
  ) {
    return null;
  }

  const punchLat: Web_Lib_LocationMapLayout_Number = location['latitude'];
  const punchLon: Web_Lib_LocationMapLayout_Number = location['longitude'];
  const accuracyM: Web_Lib_LocationMapLayout_Number = Math.max(0, location['accuracyM'] ?? 0);
  const rawPolygon: Web_Lib_LocationMapLayout_GeoPoints = location['geofencePolygon'] ?? [];
  const hasPolygon: Web_Lib_LocationMapLayout_Bool = location['geofenceMode'] === 'polygon' && rawPolygon.length >= 3;
  const geofenceMode: Web_Lib_LocationMapLayout_GeofenceMode = (hasPolygon === true) ? 'polygon' : 'circle';
  const hasOfficeCircle: Web_Lib_LocationMapLayout_Bool = (
    hasPolygon === false
    && location['officeLatitude'] !== null
    && location['officeLongitude'] !== null
  );
  const officeLat: Web_Lib_LocationMapLayout_Number = location['officeLatitude'] ?? punchLat;
  const officeLon: Web_Lib_LocationMapLayout_Number = location['officeLongitude'] ?? punchLon;
  const officeRadiusM: Web_Lib_LocationMapLayout_Number = Math.max(25, location['officeRadiusM'] ?? 150);
  const boundPoints: Web_Lib_LocationMapLayout_GeoPoints = [{
    latitude: punchLat,
    longitude: punchLon,
  }];

  expandPointByMeters(boundPoints, punchLat, punchLon, Math.max(accuracyM, 30));

  if (hasPolygon === true) {
    for (const vertex of rawPolygon) {
      boundPoints.push(vertex);
    }
  } else if (hasOfficeCircle === true) {
    boundPoints.push({
      latitude: officeLat,
      longitude: officeLon,
    });

    expandPointByMeters(boundPoints, officeLat, officeLon, officeRadiusM);
  }

  let minWorldX: Web_Lib_LocationMapLayout_Number = Infinity;
  let maxWorldX: Web_Lib_LocationMapLayout_Number = -Infinity;
  let minWorldY: Web_Lib_LocationMapLayout_Number = Infinity;
  let maxWorldY: Web_Lib_LocationMapLayout_Number = -Infinity;

  for (const pt of boundPoints) {
    const worldZero: Web_Lib_LocationMapLayout_ScreenPoint = latLonToWorldPx(pt['latitude'], pt['longitude'], 0);

    if (worldZero['x'] < minWorldX) {
      minWorldX = worldZero['x'];
    }

    if (worldZero['x'] > maxWorldX) {
      maxWorldX = worldZero['x'];
    }

    if (worldZero['y'] < minWorldY) {
      minWorldY = worldZero['y'];
    }

    if (worldZero['y'] > maxWorldY) {
      maxWorldY = worldZero['y'];
    }
  }

  const spanX: Web_Lib_LocationMapLayout_Number = Math.max(maxWorldX - minWorldX, 1e-7);
  const spanY: Web_Lib_LocationMapLayout_Number = Math.max(maxWorldY - minWorldY, 1e-7);
  const availWidth: Web_Lib_LocationMapLayout_Number = Math.max(32, width - (padding * 2));
  const availHeight: Web_Lib_LocationMapLayout_Number = Math.max(32, height - (padding * 2));
  const rawZoom: Web_Lib_LocationMapLayout_Number = Math.min(
    Math.log2(availWidth / spanX),
    Math.log2(availHeight / spanY),
  );
  const zoom: Web_Lib_LocationMapLayout_Number = Math.max(2, Math.min(17, rawZoom));
  const zoomFactor: Web_Lib_LocationMapLayout_Number = 2 ** zoom;
  const centerWorldX: Web_Lib_LocationMapLayout_Number = ((minWorldX + maxWorldX) / 2) * zoomFactor;
  const centerWorldY: Web_Lib_LocationMapLayout_Number = ((minWorldY + maxWorldY) / 2) * zoomFactor;
  const tileZoom: Web_Lib_LocationMapLayout_Number = Math.floor(zoom);
  const displayTileSize: Web_Lib_LocationMapLayout_Number = tileSizePx * (2 ** (zoom - tileZoom));
  const maxTileIndex: Web_Lib_LocationMapLayout_Number = 2 ** tileZoom;
  const startTileX: Web_Lib_LocationMapLayout_Number = Math.floor((centerWorldX - (width / 2)) / displayTileSize);
  const endTileX: Web_Lib_LocationMapLayout_Number = Math.floor((centerWorldX + (width / 2)) / displayTileSize);
  const startTileY: Web_Lib_LocationMapLayout_Number = Math.floor((centerWorldY - (height / 2)) / displayTileSize);
  const endTileY: Web_Lib_LocationMapLayout_Number = Math.floor((centerWorldY + (height / 2)) / displayTileSize);
  const tiles: Web_Lib_LocationMapLayout_TileSpecs = [];

  for (let tx: Web_Lib_LocationMapLayout_Number = startTileX; tx <= endTileX; tx += 1) {
    for (let ty: Web_Lib_LocationMapLayout_Number = startTileY; ty <= endTileY; ty += 1) {
      if (ty < 0 || ty >= maxTileIndex) {
        continue;
      }

      const wrappedX: Web_Lib_LocationMapLayout_Number = ((tx % maxTileIndex) + maxTileIndex) % maxTileIndex;

      tiles.push({
        key: `${String(tileZoom)}-${String(tx)}-${String(ty)}`,
        left: (tx * displayTileSize) - centerWorldX + (width / 2),
        top: (ty * displayTileSize) - centerWorldY + (height / 2),
        url: `/api/v1/office/map/tiles/${String(tileZoom)}/${String(wrappedX)}/${String(ty)}`,
      });
    }
  }

  /**
   * Location Map Layout - Compute Location Map Layout - To Screen.
   *
   * Projects one WGS-84 coordinate into SVG/frame pixel coordinates aligned
   * with the computed Web Mercator tile grid.
   *
   * @param {number} lat - Lat.
   * @param {number} lon - Lon.
   *
   * @returns {Web_Lib_LocationMapLayout_ScreenPoint}
   *
   * @since 1.0.0
   */
  const toScreen: Web_Lib_LocationMapLayout_ToScreenFn = (lat, lon) => {
    const world: Web_Lib_LocationMapLayout_ScreenPoint = latLonToWorldPx(lat, lon, zoom);

    return {
      x: world['x'] - centerWorldX + (width / 2),
      y: world['y'] - centerWorldY + (height / 2),
    };
  };

  const punch: Web_Lib_LocationMapLayout_ScreenPoint = toScreen(punchLat, punchLon);
  const punchMpp: Web_Lib_LocationMapLayout_Number = metersPerPixel(punchLat, zoom);
  const accuracyRadiusPx: Web_Lib_LocationMapLayout_Number = Math.max(
    4,
    Math.min(Math.max(width, height), accuracyM / punchMpp),
  );
  let office: Web_Lib_LocationMapLayout_MaybeOfficeCircle = null;

  if (hasOfficeCircle === true) {
    const officeCenter: Web_Lib_LocationMapLayout_ScreenPoint = toScreen(officeLat, officeLon);
    const officeMpp: Web_Lib_LocationMapLayout_Number = metersPerPixel(officeLat, zoom);

    office = {
      radiusPx: Math.max(6, officeRadiusM / officeMpp),
      x: officeCenter['x'],
      y: officeCenter['y'],
    };
  }

  const polygon: Web_Lib_LocationMapLayout_ScreenPoints = (hasPolygon === true) ? rawPolygon.map((pt) => toScreen(pt['latitude'], pt['longitude'])) : [];

  return {
    accuracyRadiusPx,
    displayTileSize,
    geofenceMode,
    height,
    office,
    polygon,
    punch,
    tiles,
    tileZoom,
    width,
    zoom,
  };
}
