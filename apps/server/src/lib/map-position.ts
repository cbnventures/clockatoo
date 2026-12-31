import type {
  Lib_MapPosition_Bool,
  Lib_MapPosition_Northwest,
  Lib_MapPosition_Number,
} from '../types/lib/map-position.d.ts';
/**
 * Lib - Map Position - Mercator Latitude Limit.
 *
 * Latitude beyond which raster tiles
 * do not represent the globe.
 *
 * @since 1.0.0
 */
const mercatorLatitudeLimit = 85.0511287798;
/**
 * Lib - Map Position - Meters Per Degree.
 *
 * Converts the angular tile bounds
 * to a local distance in meters.
 *
 * @since 1.0.0
 */
const metersPerDegree = Math.PI * 6371000 / 180;

/**
 * Lib - Map Position - Map Tile Position.
 *
 * Converts coordinates to fractional
 * tile positions at the requested zoom.
 *
 * @returns {Lib_MapPosition_Northwest}
 *
 * @since 1.0.0
 */
export function mapTilePosition(latitude: Lib_MapPosition_Number, longitude: Lib_MapPosition_Number, zoom: Lib_MapPosition_Number): Lib_MapPosition_Northwest {
  const width: Lib_MapPosition_Number = 2 ** zoom;
  const radians: Lib_MapPosition_Number = Math.max(-mercatorLatitudeLimit, Math.min(mercatorLatitudeLimit, latitude)) * Math.PI / 180;

  return {
    x: (longitude + 180) / 360 * width,
    y: (1 - (Math.asinh(Math.tan(radians)) / Math.PI)) / 2 * width,
  };
}

/**
 * Lib - Map Position - Is Office Map Tile.
 *
 * Checks whether a raster tile intersects
 * the permitted office map area.
 *
 * @returns {Lib_MapPosition_Bool}
 *
 * @since 1.0.0
 */
export function isOfficeMapTile(latitude: Lib_MapPosition_Number, longitude: Lib_MapPosition_Number, zoom: Lib_MapPosition_Number, x: Lib_MapPosition_Number, y: Lib_MapPosition_Number): Lib_MapPosition_Bool {
  const width: Lib_MapPosition_Number = 2 ** zoom;

  if (Number.isInteger(zoom) === false
    || zoom < 13
    || zoom > 18
    || Number.isInteger(x) === false
    || Number.isInteger(y) === false
    || x < 0
    || x >= width
    || y < 0
    || y >= width
    || Number.isFinite(latitude) === false
    || Math.abs(latitude) > mercatorLatitudeLimit
    || Number.isFinite(longitude) === false
    || Math.abs(longitude) > 180) {
    return false;
  }

  const latitudeDelta: Lib_MapPosition_Number = 5000 / metersPerDegree;
  const longitudeDelta: Lib_MapPosition_Number = 5000 / (metersPerDegree * Math.cos((Math.abs(latitude) + latitudeDelta) * Math.PI / 180));
  const northwest: Lib_MapPosition_Northwest = mapTilePosition(latitude + latitudeDelta, longitude - longitudeDelta, zoom);
  const southeast: Lib_MapPosition_Northwest = mapTilePosition(latitude - latitudeDelta, longitude + longitudeDelta, zoom);

  return y >= Math.floor(northwest['y'])
    && y <= Math.floor(southeast['y'])
    && [
      x - width,
      x,
      x + width,
    ].some((column) => column >= Math.floor(northwest['x'])
      && column <= Math.floor(southeast['x']));
}
