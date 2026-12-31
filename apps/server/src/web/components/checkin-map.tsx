import { useEffect, useState } from 'react';

import { evaluatePolygonDistance } from '../../lib/geofence.js';
import { mapTilePosition } from '../../lib/map-position.js';

import type {
  Web_Components_CheckinMap_AccuracyM,
  Web_Components_CheckinMap_Area,
  Web_Components_CheckinMap_Blob,
  Web_Components_CheckinMap_Bool,
  Web_Components_CheckinMap_BrokenMapKey,
  Web_Components_CheckinMap_BrokenMapKeyState,
  Web_Components_CheckinMap_Center,
  Web_Components_CheckinMap_Clear,
  Web_Components_CheckinMap_Columns,
  Web_Components_CheckinMap_Controller,
  Web_Components_CheckinMap_Latitude,
  Web_Components_CheckinMap_Loaded,
  Web_Components_CheckinMap_LoadedState,
  Web_Components_CheckinMap_Number,
  Web_Components_CheckinMap_Office,
  Web_Components_CheckinMap_OfficeGeofence,
  Web_Components_CheckinMap_Offset,
  Web_Components_CheckinMap_Point,
  Web_Components_CheckinMap_Polygon,
  Web_Components_CheckinMap_Props,
  Web_Components_CheckinMap_Reading,
  Web_Components_CheckinMap_Response,
  Web_Components_CheckinMap_Result2,
  Web_Components_CheckinMap_Returns,
  Web_Components_CheckinMap_SetBrokenMapKey,
  Web_Components_CheckinMap_SetLoaded,
  Web_Components_CheckinMap_String,
  Web_Components_CheckinMap_Summary,
  Web_Components_CheckinMap_Tiles,
  Web_Components_CheckinMap_Urls,
  Web_Components_CheckinMap_Vertices,
  Web_Components_CheckinMap_Zoom,
} from '../../types/web/components/checkin-map.d.ts';
import type { Web_Views_CheckinView_LocationReading } from '../../types/web/views/checkin-view.d.ts';

/**
 * Checkin Map - Meters Per Degree.
 *
 * Converts the local map offsets from
 * degrees to approximate meters.
 *
 * @since 1.0.0
 */
const metersPerDegree = Math.PI * 6371000 / 180;

/**
 * Checkin Map - Summarize Checkin Location.
 *
 * Classifies the GPS reading against
 * the office boundary and its accuracy.
 *
 * @returns {Web_Components_CheckinMap_Summary}
 *
 * @since 1.0.0
 */
export function summarizeCheckinLocation(office: Web_Components_CheckinMap_OfficeGeofence, reading: Web_Views_CheckinView_LocationReading, unclearAccuracyM: Web_Components_CheckinMap_Number): Web_Components_CheckinMap_Summary {
  const accuracyM: Web_Components_CheckinMap_AccuracyM = reading['accuracyM'];
  const latitude: Web_Components_CheckinMap_AccuracyM = reading['latitude'];
  const longitude: Web_Components_CheckinMap_AccuracyM = reading['longitude'];

  if (latitude === undefined
    || longitude === undefined
    || accuracyM === undefined
    || office['latitude'] === null
    || office['longitude'] === null) {
    return undefined;
  }

  let distanceM: Web_Components_CheckinMap_AccuracyM = undefined;
  let signedEdgeDistance: Web_Components_CheckinMap_AccuracyM = undefined;

  if (office['geofenceMode'] === 'polygon'
    && office['geofencePolygon'] !== null
    && office['geofencePolygon'].length >= 3) {
    const polygon: Web_Components_CheckinMap_Polygon = evaluatePolygonDistance(latitude, longitude, office['geofencePolygon']);

    distanceM = (polygon['inside'] === true) ? 0 : polygon['edgeDistanceM'];
    signedEdgeDistance = polygon['edgeDistanceM'] * ((polygon['inside'] === true) ? -1 : 1);
  } else {
    const radians: Web_Components_CheckinMap_Number = Math.PI / 180;
    const latDelta: Web_Components_CheckinMap_Number = Math.sin((latitude - office['latitude']) * radians / 2);
    const lonDelta: Web_Components_CheckinMap_Number = Math.sin((longitude - office['longitude']) * radians / 2);
    const chord: Web_Components_CheckinMap_Number = (latDelta ** 2) + (Math.cos(latitude * radians) * Math.cos(office['latitude'] * radians) * (lonDelta ** 2));

    distanceM = Math.round(127420000 * Math.asin(Math.sqrt(Math.min(1, chord)))) / 10;
    signedEdgeDistance = distanceM - office['radiusM'];
  }

  let result: Web_Components_CheckinMap_Result2 = 'unclear';

  if (accuracyM <= unclearAccuracyM) {
    if (signedEdgeDistance > accuracyM) {
      result = 'outside';
    } else if (signedEdgeDistance <= -accuracyM) {
      result = 'inside';
    }
  }

  return {
    distanceM,
    result,
  };
}

/**
 * Checkin Map - Use Office Tiles.
 *
 * Loads office-centered raster tiles
 * and releases their URLs on cleanup.
 *
 * @returns {Web_Components_CheckinMap_Tiles}
 *
 * @since 1.0.0
 */
function useOfficeTiles(office: Web_Components_CheckinMap_OfficeGeofence, token: Web_Components_CheckinMap_String, mapKey: Web_Components_CheckinMap_String, disabled: Web_Components_CheckinMap_Bool): Web_Components_CheckinMap_Tiles {
  const loadedState: Web_Components_CheckinMap_LoadedState = useState<{
    tiles: Web_Components_CheckinMap_Tiles
    mapKey: Web_Components_CheckinMap_String
  }>();
  const loaded: Web_Components_CheckinMap_Loaded = loadedState[0];
  const setLoaded: Web_Components_CheckinMap_SetLoaded = loadedState[1];
  const latitude: Web_Components_CheckinMap_Latitude = office['latitude'];
  const longitude: Web_Components_CheckinMap_Latitude = office['longitude'];
  const mapTilesEnabled: Web_Components_CheckinMap_Bool = office['mapTilesEnabled'];

  useEffect(() => {
    if (disabled === true
      || mapTilesEnabled === false
      || latitude === null
      || longitude === null
      || Math.abs(latitude) >= 85) {
      return;
    }

    const zoom: Web_Components_CheckinMap_Zoom = 15;
    const width: Web_Components_CheckinMap_Number = 2 ** zoom;
    const center: Web_Components_CheckinMap_Center = mapTilePosition(latitude, longitude, zoom);
    const controller: Web_Components_CheckinMap_Controller = new AbortController();
    const urls: Web_Components_CheckinMap_Urls = [];
    const columns: Web_Components_CheckinMap_Columns = [
      Math.floor(center['x'] - 0.5),
      Math.floor(center['x'] + 0.5),
    ];
    const rows: Web_Components_CheckinMap_Columns = [
      Math.floor(center['y'] - 0.5),
      Math.floor(center['y'] + 0.5),
    ];
    /**
     * Checkin Map - Use Office Tiles - Clear.
     *
     * Cancels tile requests and releases
     * their allocated object URLs.
     *
     * @returns {void}
     *
     * @since 1.0.0
     */
    const clear: Web_Components_CheckinMap_Clear = () => {
      controller.abort();

      urls.splice(0).forEach((url) => URL.revokeObjectURL(url));

      return;
    };

    Promise.all(columns.flatMap((x) => rows.map(async (y) => {
      const response: Web_Components_CheckinMap_Response = await fetch(`/api/v1/checkin/map/tiles/${zoom}/${(x + width) % width}/${y}`, {
        cache: 'no-store',
        credentials: 'omit',
        headers: { 'X-Checkin-Token': token },
        signal: controller.signal,
      });

      if (response.ok === false) {
        throw new Error('Office tile unavailable.');
      }

      const blob: Web_Components_CheckinMap_Blob = await response.blob();

      if (controller.signal.aborted === true) {
        throw new Error('Office tile request ended.');
      }

      const url: Web_Components_CheckinMap_String = URL.createObjectURL(blob);

      urls.push(url);

      return {
        x,
        y,
        url,
      };
    }))).then((images) => {
      if (controller.signal.aborted === false) {
        setLoaded({
          tiles: images,
          mapKey,
        });
      }

      return;
    }).catch(clear);

    return clear;
  }, [
    disabled,
    latitude,
    longitude,
    mapKey,
    mapTilesEnabled,
    token,
  ]);

  if (
    loaded === undefined
    || loaded['mapKey'] !== mapKey
    || mapTilesEnabled === false
    || disabled === true
  ) {
    return [];
  }

  return loaded['tiles'];
}

/**
 * Checkin Map - Checkin Map.
 *
 * Renders the office geofence and captured
 * location with an offline overlay.
 *
 * @returns {Web_Components_CheckinMap_Returns}
 *
 * @since 1.0.0
 */
export function CheckinMap(props: Web_Components_CheckinMap_Props): Web_Components_CheckinMap_Returns {
  const office: Web_Components_CheckinMap_Office = props['office'];
  const reading: Web_Components_CheckinMap_Reading = props['reading'];
  const summary: Web_Components_CheckinMap_Summary = props['summary'];
  const token: Web_Components_CheckinMap_String = props['token'];
  const mapKey: Web_Components_CheckinMap_String = `${token}:${office['latitude']}:${office['longitude']}`;
  const brokenMapKeyState: Web_Components_CheckinMap_BrokenMapKeyState = useState<string>();
  const brokenMapKey: Web_Components_CheckinMap_BrokenMapKey = brokenMapKeyState[0];
  const setBrokenMapKey: Web_Components_CheckinMap_SetBrokenMapKey = brokenMapKeyState[1];
  const tiles: Web_Components_CheckinMap_Tiles = useOfficeTiles(office, token, mapKey, brokenMapKey === mapKey || summary === undefined);

  if (office['latitude'] === null
    || office['longitude'] === null
    || reading['latitude'] === undefined
    || reading['longitude'] === undefined
    || summary === undefined) {
    return <p>Office map unavailable.</p>;
  }

  const center: Web_Components_CheckinMap_Point = {
    latitude: office['latitude'],
    longitude: office['longitude'],
  };
  const vertices: Web_Components_CheckinMap_Vertices = office['geofencePolygon'] ?? [];
  const polygon: Web_Components_CheckinMap_Vertices = (office['geofenceMode'] === 'polygon' && vertices.length >= 3) ? vertices : [];
  const metersPerLongitude: Web_Components_CheckinMap_Number = metersPerDegree * Math.max(0.001, Math.cos(center['latitude'] * Math.PI / 180));
  /**
   * Checkin Map - Checkin Map - Offset.
   *
   * Projects one geographic point
   * to offsets from the office center.
   *
   * @returns {Web_Components_CheckinMap_Center}
   *
   * @since 1.0.0
   */
  const offset: Web_Components_CheckinMap_Offset = (point: Web_Components_CheckinMap_Point) => ({
    x: (((point['longitude'] - center['longitude'] + 540) % 360) - 180) * metersPerLongitude,
    y: (center['latitude'] - point['latitude']) * metersPerDegree,
  });
  const pin: Web_Components_CheckinMap_Center = offset({
    latitude: reading['latitude'],
    longitude: reading['longitude'],
  });
  const area: Web_Components_CheckinMap_Area = polygon.map(offset);
  const accuracy: Web_Components_CheckinMap_Number = reading['accuracyM'] ?? 0;
  const extent: Web_Components_CheckinMap_Number = Math.max((area.length === 0) ? office['radiusM'] : 0, Math.abs(pin['x']) + accuracy, Math.abs(pin['y']) + accuracy, 50,
    ...area.map((point) => Math.max(Math.abs(point['x']), Math.abs(point['y'])))) * 1.1;
  const centerTile: Web_Components_CheckinMap_Center = mapTilePosition(center['latitude'], center['longitude'], 15);
  const metersPerTile: Web_Components_CheckinMap_Number = metersPerLongitude * 360 / (2 ** 15);
  const raster: Web_Components_CheckinMap_Bool = tiles.length > 0 && extent < metersPerTile / 3.2;
  const viewWidth: Web_Components_CheckinMap_Number = extent * 3.2;
  const scale: Web_Components_CheckinMap_Number = viewWidth / 240;
  const status: Web_Components_CheckinMap_String = {
    inside: 'Inside office area',
    outside: 'Outside office area',
    unclear: 'Location unclear',
  }[summary['result']];

  return (
    <div className="checkin-map">
      <svg aria-label="Location diagram showing the office geofence, your pin, and GPS accuracy" role="img" viewBox={`${-viewWidth / 2} ${-extent} ${viewWidth} ${extent * 2}`}>
        {raster && tiles.map((tile) => (
          <image
            key={`${tile['x']},${tile['y']}`}
            href={tile['url']}
            x={(tile['x'] - centerTile['x']) * metersPerTile}
            y={(tile['y'] - centerTile['y']) * metersPerTile}
            width={metersPerTile}
            height={metersPerTile}
            ref={(element) => {
              if (element !== null) {
                Reflect.set(element, 'onerror', () => setBrokenMapKey(mapKey));
              }

              return;
            }}
          />
        ))}
        {raster === false && <path className="location-axis" d={`M ${-viewWidth / 2} 0 H ${viewWidth / 2} M 0 ${-extent} V ${extent}`} vectorEffect="non-scaling-stroke" />}
        {(area.length > 0) ? (
          <polygon className="location-office-ring" points={area.map((point) => `${point['x']},${point['y']}`).join(' ')} vectorEffect="non-scaling-stroke" />
        ) : (
          <circle className="location-office-ring" cx="0" cy="0" r={office['radiusM']} vectorEffect="non-scaling-stroke" />
        )}
        <circle className="location-accuracy-ring" cx={pin['x']} cy={pin['y']} r={Math.max(accuracy, 6 * scale)} vectorEffect="non-scaling-stroke" />
        <circle className={`location-dot-${summary['result']}`} cx={pin['x']} cy={pin['y']} r={4 * scale} vectorEffect="non-scaling-stroke" />
      </svg>
      <p>
        <strong>{status}</strong>
        {' '}
        ·
        {' '}
        {Math.round(summary['distanceM'])}
        {' '}
        m from
        {' '}
        {office['officeName']}
        {' '}
        · GPS accuracy ±
        {Math.round(accuracy)}
        {' '}
        m
      </p>
      {raster && <small>© OpenStreetMap contributors</small>}
    </div>
  );
}
