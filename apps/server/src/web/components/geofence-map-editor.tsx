import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { apiRequest } from '../lib/api.js';
import { FieldError } from './form-controls.js';

import type {
  Web_Components_GeofenceMapEditor_Bool,
  Web_Components_GeofenceMapEditor_BoolState,
  Web_Components_GeofenceMapEditor_Drag,
  Web_Components_GeofenceMapEditor_DragMode,
  Web_Components_GeofenceMapEditor_DragRef,
  Web_Components_GeofenceMapEditor_FieldMap,
  Web_Components_GeofenceMapEditor_FieldMessage,
  Web_Components_GeofenceMapEditor_FrameRef,
  Web_Components_GeofenceMapEditor_FrameSizeState,
  Web_Components_GeofenceMapEditor_FromScreenFn,
  Web_Components_GeofenceMapEditor_GeocodeResponse,
  Web_Components_GeofenceMapEditor_GeocodeResult,
  Web_Components_GeofenceMapEditor_HandleMode,
  Web_Components_GeofenceMapEditor_MaybeDiv,
  Web_Components_GeofenceMapEditor_MaybeScreenPoint,
  Web_Components_GeofenceMapEditor_MaybeString,
  Web_Components_GeofenceMapEditor_Number,
  Web_Components_GeofenceMapEditor_PlacePoint,
  Web_Components_GeofenceMapEditor_PlacePointRef,
  Web_Components_GeofenceMapEditor_Point,
  Web_Components_GeofenceMapEditor_PointerHandler,
  Web_Components_GeofenceMapEditor_Points,
  Web_Components_GeofenceMapEditor_Presets,
  Web_Components_GeofenceMapEditor_Props,
  Web_Components_GeofenceMapEditor_Rect,
  Web_Components_GeofenceMapEditor_ResizeObserver,
  Web_Components_GeofenceMapEditor_ResolveHandle,
  Web_Components_GeofenceMapEditor_ResultsState,
  Web_Components_GeofenceMapEditor_Returns,
  Web_Components_GeofenceMapEditor_ScreenPoint,
  Web_Components_GeofenceMapEditor_ScreenPoints,
  Web_Components_GeofenceMapEditor_String,
  Web_Components_GeofenceMapEditor_StringState,
  Web_Components_GeofenceMapEditor_Tap,
  Web_Components_GeofenceMapEditor_TileSpecs,
  Web_Components_GeofenceMapEditor_ToScreenFn,
  Web_Components_GeofenceMapEditor_TouchPinch,
  Web_Components_GeofenceMapEditor_TouchPreview,
  Web_Components_GeofenceMapEditor_TouchPreviewState,
  Web_Components_GeofenceMapEditor_TouchRef,
  Web_Components_GeofenceMapEditor_TouchSingle,
  Web_Components_GeofenceMapEditor_TouchState,
  Web_Components_GeofenceMapEditor_ViewCenter,
  Web_Components_GeofenceMapEditor_ViewCenterState,
  Web_Components_GeofenceMapEditor_VoidAsync,
  Web_Components_GeofenceMapEditor_VoidSync,
  Web_Components_GeofenceMapEditor_ZoomAt,
} from '@/types/web/components/geofence-map-editor.d.ts';

/**
 * Geofence Map Editor - Tile Size Px.
 *
 * Standard Web Mercator raster tile width and height in CSS pixels used for
 * slippy-tile positioning.
 *
 * @since 1.0.0
 */
const tileSizePx: Web_Components_GeofenceMapEditor_Number = 256;

/**
 * Geofence Map Editor - Default Latitude.
 *
 * Fallback map center latitude when no office coordinates have been saved yet
 * by the administrator.
 *
 * @since 1.0.0
 */
const defaultLatitude: Web_Components_GeofenceMapEditor_Number = 39.8283;

/**
 * Geofence Map Editor - Default Longitude.
 *
 * Fallback map center longitude when no office coordinates have been saved yet
 * by the administrator.
 *
 * @since 1.0.0
 */
const defaultLongitude: Web_Components_GeofenceMapEditor_Number = -98.5795;

/**
 * Geofence Map Editor - Radius Presets.
 *
 * Quick-select radius presets in meters offered in Circle geofence mode for
 * one-click sizing.
 *
 * @since 1.0.0
 */
const radiusPresets: Web_Components_GeofenceMapEditor_Presets = [
  50,
  150,
  300,
  500,
  1000,
];

/**
 * Geofence Map Editor - Lat Lon To World Px.
 *
 * Projects a WGS-84 latitude and longitude to Web Mercator world pixel
 * coordinates at the specified zoom level, including fractional zoom.
 *
 * @param {number} lat  - Lat.
 * @param {number} lon  - Lon.
 * @param {number} zoom - Zoom.
 *
 * @returns {Web_Components_GeofenceMapEditor_ScreenPoint}
 *
 * @since 1.0.0
 */
function latLonToWorldPx(lat: Web_Components_GeofenceMapEditor_Number, lon: Web_Components_GeofenceMapEditor_Number, zoom: Web_Components_GeofenceMapEditor_Number): Web_Components_GeofenceMapEditor_ScreenPoint {
  const clampedLat: Web_Components_GeofenceMapEditor_Number = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const scale: Web_Components_GeofenceMapEditor_Number = tileSizePx * (2 ** zoom);
  const x: Web_Components_GeofenceMapEditor_Number = ((lon + 180) / 360) * scale;
  const sinLat: Web_Components_GeofenceMapEditor_Number = Math.sin((clampedLat * Math.PI) / 180);
  const y: Web_Components_GeofenceMapEditor_Number = (0.5 - (Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI))) * scale;

  return {
    x,
    y,
  };
}

/**
 * Geofence Map Editor - World Px To Lat Lon.
 *
 * Converts Web Mercator world pixel coordinates back into clamped WGS-84
 * latitude and longitude values.
 *
 * @param {number} x    - X.
 * @param {number} y    - Y.
 * @param {number} zoom - Zoom.
 *
 * @returns {Web_Components_GeofenceMapEditor_Point}
 *
 * @since 1.0.0
 */
function worldPxToLatLon(x: Web_Components_GeofenceMapEditor_Number, y: Web_Components_GeofenceMapEditor_Number, zoom: Web_Components_GeofenceMapEditor_Number): Web_Components_GeofenceMapEditor_Point {
  const scale: Web_Components_GeofenceMapEditor_Number = tileSizePx * (2 ** zoom);
  const lon: Web_Components_GeofenceMapEditor_Number = ((x / scale) * 360) - 180;
  const n: Web_Components_GeofenceMapEditor_Number = Math.PI - ((2 * Math.PI * y) / scale);
  const lat: Web_Components_GeofenceMapEditor_Number = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));

  return {
    latitude: Number(Math.max(-85, Math.min(85, lat)).toFixed(6)),
    longitude: Number(Math.max(-180, Math.min(180, lon)).toFixed(6)),
  };
}

/**
 * Geofence Map Editor - Meters Per Pixel.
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
function metersPerPixel(lat: Web_Components_GeofenceMapEditor_Number, zoom: Web_Components_GeofenceMapEditor_Number): Web_Components_GeofenceMapEditor_Number {
  return (156543.03392 * Math.cos((lat * Math.PI) / 180)) / (2 ** zoom);
}

/**
 * Geofence Map Editor - Compute Area Sq M.
 *
 * Estimates the surface area in square meters of a drawn polygon for the
 * editor summary readout.
 *
 * @param {Web_Components_GeofenceMapEditor_Point[]} points - Points.
 *
 * @returns {number}
 *
 * @since 1.0.0
 */
function computeAreaSqM(points: Web_Components_GeofenceMapEditor_Points): Web_Components_GeofenceMapEditor_Number {
  if (points.length < 3) {
    return 0;
  }

  let avgLat: Web_Components_GeofenceMapEditor_Number = 0;

  for (const pt of points) {
    avgLat += pt['latitude'];
  }

  avgLat /= points.length;

  const cosLat: Web_Components_GeofenceMapEditor_Number = Math.cos((avgLat * Math.PI) / 180);
  const degToM: Web_Components_GeofenceMapEditor_Number = (Math.PI / 180) * 6371000;
  let sum: Web_Components_GeofenceMapEditor_Number = 0;

  for (let i: Web_Components_GeofenceMapEditor_Number = 0; i < points.length; i += 1) {
    const a: Web_Components_GeofenceMapEditor_Point = points[i]!;
    const b: Web_Components_GeofenceMapEditor_Point = points[(i + 1) % points.length]!;
    const ax: Web_Components_GeofenceMapEditor_Number = a['longitude'] * degToM * cosLat;
    const ay: Web_Components_GeofenceMapEditor_Number = a['latitude'] * degToM;
    const bx: Web_Components_GeofenceMapEditor_Number = b['longitude'] * degToM * cosLat;
    const by: Web_Components_GeofenceMapEditor_Number = b['latitude'] * degToM;

    sum += (ax * by) - (bx * ay);
  }

  return Math.abs(sum) / 2;
}

/**
 * Geofence Map Editor - Geofence Map Editor.
 *
 * Renders an admin-only same-origin interactive map for configuring either a
 * Circle (pin + radius handle) or Custom polygon geofence, with proxied
 * address search and an automatic offline map grid.
 *
 * @param {Web_Components_GeofenceMapEditor_Props} props - Props.
 *
 * @returns {Web_Components_GeofenceMapEditor_Returns}
 *
 * @since 1.0.0
 */
export function GeofenceMapEditor(props: Web_Components_GeofenceMapEditor_Props): Web_Components_GeofenceMapEditor_Returns {
  const parsedLat: Web_Components_GeofenceMapEditor_Number = Number(props['latitude']);
  const parsedLon: Web_Components_GeofenceMapEditor_Number = Number(props['longitude']);
  const hasCoords: Web_Components_GeofenceMapEditor_Bool = (
    props['latitude'].trim() !== ''
    && props['longitude'].trim() !== ''
    && Number.isFinite(parsedLat) === true
    && Number.isFinite(parsedLon) === true
  );
  const parsedRadius: Web_Components_GeofenceMapEditor_Number = Math.max(25, Math.min(2000, Math.round(Number(props['radiusM']) || 150)));
  const viewState: Web_Components_GeofenceMapEditor_ViewCenterState = useState(() => ({
    latitude: (hasCoords === true) ? parsedLat : defaultLatitude,
    longitude: (hasCoords === true) ? parsedLon : defaultLongitude,
    zoom: (hasCoords === true) ? 16 : 4,
  }));
  const searchQueryState: Web_Components_GeofenceMapEditor_StringState = useState('');
  const searchBusyState: Web_Components_GeofenceMapEditor_BoolState = useState(false);
  const searchErrorState: Web_Components_GeofenceMapEditor_StringState = useState('');
  const searchResultsState: Web_Components_GeofenceMapEditor_ResultsState = useState<Web_Components_GeofenceMapEditor_GeocodeResponse['results']>([]);
  const tilesOfflineState: Web_Components_GeofenceMapEditor_BoolState = useState(props['tilesEnabled'] === false);
  const errorId: Web_Components_GeofenceMapEditor_String = useId();
  const dragRef: Web_Components_GeofenceMapEditor_DragRef = useRef<Web_Components_GeofenceMapEditor_DragMode>(null);
  const placePointRef: Web_Components_GeofenceMapEditor_PlacePointRef = useRef<Web_Components_GeofenceMapEditor_PlacePoint | null>(null);
  const touchPreviewState: Web_Components_GeofenceMapEditor_TouchPreviewState = useState<Web_Components_GeofenceMapEditor_TouchPreview>(null);
  const touchRef: Web_Components_GeofenceMapEditor_TouchRef = useRef<Web_Components_GeofenceMapEditor_TouchState>({
    pinch: null,
    pointers: new Map(),
    single: null,
    tap: null,
  });
  const frameRef: Web_Components_GeofenceMapEditor_FrameRef = useRef<HTMLDivElement | null>(null);
  const frameSizeState: Web_Components_GeofenceMapEditor_FrameSizeState = useState(() => ({
    height: 352,
    width: 640,
  }));

  useEffect(() => {
    const touch: Web_Components_GeofenceMapEditor_TouchState = touchRef['current'];

    return () => {
      if (touch['tap'] !== null) {
        window.clearTimeout(touch['tap']['timer']);

        Reflect.set(touch, 'tap', null);
      }

      return;
    };
  }, [
    props['disabled'],
    props['geofenceMode'],
  ]);

  useEffect(() => {
    if (props['tilesEnabled'] === false) {
      tilesOfflineState[1](true);
    }

    return;
  }, [props['tilesEnabled']]);

  useEffect(() => {
    const element: Web_Components_GeofenceMapEditor_MaybeDiv = frameRef['current'];

    if (element === null) {
      return;
    }

    /**
     * Geofence Map Editor - Geofence Map Editor - Update Size.
     *
     * Measures the map container bounding box so Web Mercator tile and SVG
     * coordinates stay aligned after viewport resizes.
     *
     * @returns {void}
     *
     * @since 1.0.0
     */
    const updateSize: Web_Components_GeofenceMapEditor_VoidSync = () => {
      const rect: Web_Components_GeofenceMapEditor_Rect = element.getBoundingClientRect();

      if (rect['width'] > 0 && rect['height'] > 0) {
        frameSizeState[1]({
          height: rect['height'],
          width: rect['width'],
        });
      }

      return;
    };

    updateSize();

    const observer: Web_Components_GeofenceMapEditor_ResizeObserver = new ResizeObserver(updateSize);

    observer.observe(element);

    return () => {
      observer.disconnect();

      return;
    };
  }, []);

  /**
   * Geofence Map Editor - Geofence Map Editor - Handle Search.
   *
   * Queries the admin-only same-origin geocoder proxy and displays matching
   * addresses for one-click map centering.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSearch: Web_Components_GeofenceMapEditor_VoidAsync = async () => {
    const query: Web_Components_GeofenceMapEditor_String = searchQueryState[0].trim();

    if (query.length < 2) {
      searchErrorState[1]('Enter at least 2 characters to search.');

      return;
    }

    searchBusyState[1](true);

    searchErrorState[1]('');

    const result: Web_Components_GeofenceMapEditor_GeocodeResult = await apiRequest<Web_Components_GeofenceMapEditor_GeocodeResponse>(`/api/v1/office/map/geocode?q=${encodeURIComponent(query)}`);

    searchBusyState[1](false);

    if (result['ok'] === false || result['data'] === undefined) {
      searchErrorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Address search is unavailable.');

      searchResultsState[1]([]);

      return;
    }

    searchResultsState[1](result['data']['results']);

    if (result['data']['results'].length === 0) {
      searchErrorState[1]('No matching addresses found.');
    }

    return;
  };

  const view: Web_Components_GeofenceMapEditor_ViewCenter = viewState[0];
  const width: Web_Components_GeofenceMapEditor_Number = frameSizeState[0]['width'];
  const height: Web_Components_GeofenceMapEditor_Number = frameSizeState[0]['height'];
  const centerWorld: Web_Components_GeofenceMapEditor_ScreenPoint = latLonToWorldPx(view['latitude'], view['longitude'], view['zoom']);
  const tileZoom: Web_Components_GeofenceMapEditor_Number = Math.floor(view['zoom']);
  const displayTileSize: Web_Components_GeofenceMapEditor_Number = tileSizePx * (2 ** (view['zoom'] - tileZoom));
  const maxTileIndex: Web_Components_GeofenceMapEditor_Number = 2 ** tileZoom;
  const tiles: Web_Components_GeofenceMapEditor_TileSpecs = [];

  if (props['tilesEnabled'] === true && tilesOfflineState[0] === false) {
    const startTileX: Web_Components_GeofenceMapEditor_Number = Math.floor((centerWorld['x'] - (width / 2)) / displayTileSize);
    const endTileX: Web_Components_GeofenceMapEditor_Number = Math.floor((centerWorld['x'] + (width / 2)) / displayTileSize);
    const startTileY: Web_Components_GeofenceMapEditor_Number = Math.floor((centerWorld['y'] - (height / 2)) / displayTileSize);
    const endTileY: Web_Components_GeofenceMapEditor_Number = Math.floor((centerWorld['y'] + (height / 2)) / displayTileSize);

    for (let tx: Web_Components_GeofenceMapEditor_Number = startTileX; tx <= endTileX; tx += 1) {
      for (let ty: Web_Components_GeofenceMapEditor_Number = startTileY; ty <= endTileY; ty += 1) {
        if (ty < 0 || ty >= maxTileIndex) {
          continue;
        }

        const wrappedX: Web_Components_GeofenceMapEditor_Number = ((tx % maxTileIndex) + maxTileIndex) % maxTileIndex;

        tiles.push({
          key: `${String(tileZoom)}-${String(tx)}-${String(ty)}`,
          left: (tx * displayTileSize) - centerWorld['x'] + (width / 2),
          top: (ty * displayTileSize) - centerWorld['y'] + (height / 2),
          url: `/api/v1/office/map/tiles/${String(tileZoom)}/${String(wrappedX)}/${String(ty)}`,
        });
      }
    }
  }

  /**
   * Geofence Map Editor - Geofence Map Editor - To Screen.
   *
   * Projects a geographic point into pixel coordinates relative to the visible
   * map container.
   *
   * @param {number} lat - Lat.
   * @param {number} lon - Lon.
   *
   * @returns {Web_Components_GeofenceMapEditor_ScreenPoint}
   *
   * @since 1.0.0
   */
  const toScreen: Web_Components_GeofenceMapEditor_ToScreenFn = (lat, lon) => {
    const world: Web_Components_GeofenceMapEditor_ScreenPoint = latLonToWorldPx(lat, lon, view['zoom']);

    return {
      x: world['x'] - centerWorld['x'] + (width / 2),
      y: world['y'] - centerWorld['y'] + (height / 2),
    };
  };

  /**
   * Geofence Map Editor - Geofence Map Editor - From Screen.
   *
   * Converts a pointer pixel position inside the map container back into
   * WGS-84 latitude and longitude.
   *
   * @param {number} sx - Sx.
   * @param {number} sy - Sy.
   *
   * @returns {Web_Components_GeofenceMapEditor_Point}
   *
   * @since 1.0.0
   */
  const fromScreen: Web_Components_GeofenceMapEditor_FromScreenFn = (sx, sy) => worldPxToLatLon(
    centerWorld['x'] + (sx - (width / 2)),
    centerWorld['y'] + (sy - (height / 2)),
    view['zoom'],
  );

  /**
   * Geofence Map Editor - Geofence Map Editor - Place Point.
   *
   * Places the initial circle pin or adds a polygon corner. Touch callers
   * wait until the tap can be distinguished from a zoom gesture.
   *
   * @param {Web_Components_GeofenceMapEditor_Point} point - Point.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const placePoint: Web_Components_GeofenceMapEditor_PlacePoint = (point) => {
    if (props['disabled'] === true) {
      return;
    }

    if (props['geofenceMode'] === 'polygon' && props['geofencePolygon'].length < 50) {
      props.onGeofencePolygonChange([
        ...props['geofencePolygon'],
        point,
      ]);
    }

    if (props['geofenceMode'] === 'circle' && hasCoords === false) {
      props.onLatitudeChange(String(point['latitude']));

      props.onLongitudeChange(String(point['longitude']));
    }

    return;
  };

  useLayoutEffect(() => {
    Reflect.set(placePointRef, 'current', placePoint);

    return;
  });

  /**
   * Geofence Map Editor - Geofence Map Editor - Zoom At.
   *
   * Keeps a geographic anchor under the current gesture midpoint while the
   * scale changes or the user's two fingers move together across the map.
   *
   * @param {Web_Components_GeofenceMapEditor_Point}  anchor - Anchor.
   * @param {Web_Components_GeofenceMapEditor_Number} x      - X.
   * @param {Web_Components_GeofenceMapEditor_Number} y      - Y.
   * @param {Web_Components_GeofenceMapEditor_Number} zoom   - Zoom.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const zoomAt: Web_Components_GeofenceMapEditor_ZoomAt = (anchor, x, y, zoom) => {
    const nextZoom: Web_Components_GeofenceMapEditor_Number = Math.max(3, Math.min(19, zoom));
    const world: Web_Components_GeofenceMapEditor_ScreenPoint = latLonToWorldPx(anchor['latitude'], anchor['longitude'], nextZoom);

    viewState[1]({
      ...worldPxToLatLon(world['x'] - x + (width / 2), world['y'] - y + (height / 2), nextZoom),
      zoom: nextZoom,
    });

    return;
  };

  /**
   * Geofence Map Editor - Geofence Map Editor - Resolve Handle.
   *
   * Identifies the editing handle before capture redirects the pointer
   * events to the map surface for the rest of the gesture.
   *
   * @param {EventTarget} target - Target.
   *
   * @returns {Web_Components_GeofenceMapEditor_HandleMode}
   *
   * @since 1.0.0
   */
  const resolveHandle: Web_Components_GeofenceMapEditor_ResolveHandle = (target) => {
    const handle: Web_Components_GeofenceMapEditor_MaybeString = (target instanceof Element) ? target.getAttribute('data-map-handle') : null;

    if (handle === 'pin' || handle === 'radius') {
      return { kind: handle };
    }

    return (handle === null) ? null : {
      index: Number(handle),
      kind: 'vertex',
    };
  };

  /**
   * Geofence Map Editor - Geofence Map Editor - Handle Pointer Down.
   *
   * Begins a drag or records a touch before deciding whether it belongs to
   * a single edit, a double tap, or a pinch.
   *
   * @param {PointerEvent<HTMLDivElement>} event - Event.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const handlePointerDown: Web_Components_GeofenceMapEditor_PointerHandler = (event) => {
    if (event['button'] !== 0) {
      return;
    }

    const rect: Web_Components_GeofenceMapEditor_Rect = event['currentTarget'].getBoundingClientRect();
    const start: Web_Components_GeofenceMapEditor_ScreenPoint = {
      x: event['clientX'] - rect['left'],
      y: event['clientY'] - rect['top'],
    };
    const handle: Web_Components_GeofenceMapEditor_HandleMode = resolveHandle(event['target']);
    const drag: Web_Components_GeofenceMapEditor_DragMode = handle ?? {
      kind: 'pan',
      originLat: view['latitude'],
      originLon: view['longitude'],
      startX: event['clientX'],
      startY: event['clientY'],
    };

    if (event['pointerType'] !== 'touch') {
      if (
        handle === null
        && event['shiftKey'] === false
        && props['disabled'] !== true
        && (
          props['geofenceMode'] === 'polygon'
          || hasCoords === false
        )
      ) {
        placePoint(fromScreen(start['x'], start['y']));
      } else {
        Reflect.set(dragRef, 'current', drag);
      }

      return;
    }

    if (event['isTrusted'] === true) {
      event['currentTarget'].setPointerCapture(event['pointerId']);
    }

    const touch: Web_Components_GeofenceMapEditor_TouchState = touchRef['current'];

    touch['pointers'].set(event['pointerId'], start);

    if (touch['pointers'].size === 1) {
      const tap: Web_Components_GeofenceMapEditor_Tap = touch['tap'];

      if (tap !== null) {
        window.clearTimeout(tap['timer']);

        if (Math.hypot(start['x'] - tap['point']['x'], start['y'] - tap['point']['y']) > 24) {
          tap.commit();
        }
      }

      Reflect.set(touch, 'single', {
        drag,
        moved: false,
        start,
      });
    }

    if (touch['pointers'].size === 2) {
      const points: Web_Components_GeofenceMapEditor_ScreenPoints = Array.from(touch['pointers'].values());
      const first: Web_Components_GeofenceMapEditor_ScreenPoint = points[0]!;
      const second: Web_Components_GeofenceMapEditor_ScreenPoint = points[1]!;

      Reflect.set(touch, 'single', null);

      touchPreviewState[1](null);

      Reflect.set(touch, 'pinch', {
        anchor: fromScreen((first['x'] + second['x']) / 2, (first['y'] + second['y']) / 2),
        distance: Math.max(1, Math.hypot(first['x'] - second['x'], first['y'] - second['y'])),
        zoom: view['zoom'],
      });

      if (touch['tap'] !== null) {
        window.clearTimeout(touch['tap']['timer']);

        Reflect.set(touch, 'tap', null);
      }
    } else if (touch['pointers'].size > 2) {
      Reflect.set(touch, 'pinch', null);
    }

    return;
  };

  /**
   * Geofence Map Editor - Geofence Map Editor - Move Drag.
   *
   * Updates map pan center, dragged circle pin, radius resize handle, or
   * dragged polygon corner while a pointer drag is active.
   *
   * @param {PointerEvent<HTMLDivElement>}                           event      - Event.
   * @param {NonNullable<Web_Components_GeofenceMapEditor_DragMode>} activeDrag - Active drag.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const moveDrag: Web_Components_GeofenceMapEditor_Drag = (event, activeDrag) => {
    const rect: Web_Components_GeofenceMapEditor_Rect = event['currentTarget'].getBoundingClientRect();
    const sx: Web_Components_GeofenceMapEditor_Number = event['clientX'] - rect['left'];
    const sy: Web_Components_GeofenceMapEditor_Number = event['clientY'] - rect['top'];

    if (activeDrag['kind'] === 'pan') {
      const originWorld: Web_Components_GeofenceMapEditor_ScreenPoint = latLonToWorldPx(activeDrag['originLat'], activeDrag['originLon'], view['zoom']);
      const dx: Web_Components_GeofenceMapEditor_Number = event['clientX'] - activeDrag['startX'];
      const dy: Web_Components_GeofenceMapEditor_Number = event['clientY'] - activeDrag['startY'];
      const nextCenter: Web_Components_GeofenceMapEditor_Point = worldPxToLatLon(originWorld['x'] - dx, originWorld['y'] - dy, view['zoom']);

      viewState[1]({
        ...view,
        latitude: nextCenter['latitude'],
        longitude: nextCenter['longitude'],
      });

      return;
    }

    if (props['disabled'] === true) {
      return;
    }

    if (activeDrag['kind'] === 'pin') {
      const pt: Web_Components_GeofenceMapEditor_Point = fromScreen(sx, sy);

      props.onLatitudeChange(String(pt['latitude']));

      props.onLongitudeChange(String(pt['longitude']));

      return;
    }

    if (activeDrag['kind'] === 'radius' && hasCoords === true) {
      const centerPt: Web_Components_GeofenceMapEditor_ScreenPoint = toScreen(parsedLat, parsedLon);
      const pxDist: Web_Components_GeofenceMapEditor_Number = Math.hypot(sx - centerPt['x'], sy - centerPt['y']);
      const nextMeters: Web_Components_GeofenceMapEditor_Number = Math.max(25, Math.min(2000, Math.round(pxDist * metersPerPixel(parsedLat, view['zoom']))));

      props.onRadiusChange(String(nextMeters));

      return;
    }

    if (activeDrag['kind'] === 'vertex') {
      const pt: Web_Components_GeofenceMapEditor_Point = fromScreen(sx, sy);
      const nextPoints: Web_Components_GeofenceMapEditor_Points = props['geofencePolygon'].map((existing, idx) => ((idx === activeDrag['index']) ? pt : existing));

      props.onGeofencePolygonChange(nextPoints);
    }

    return;
  };

  /**
   * Geofence Map Editor - Geofence Map Editor - Handle Pointer Move.
   *
   * Scales continuously using the current finger separation. One-finger
   * panning starts after a small movement so taps do not shift the map.
   *
   * @param {PointerEvent<HTMLDivElement>} event - Event.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const handlePointerMove: Web_Components_GeofenceMapEditor_PointerHandler = (event) => {
    if (event['pointerType'] !== 'touch') {
      if (dragRef['current'] !== null) {
        moveDrag(event, dragRef['current']);
      }

      return;
    }

    const touch: Web_Components_GeofenceMapEditor_TouchState = touchRef['current'];

    if (touch['pointers'].has(event['pointerId']) === false) {
      return;
    }

    const rect: Web_Components_GeofenceMapEditor_Rect = event['currentTarget'].getBoundingClientRect();
    const point: Web_Components_GeofenceMapEditor_ScreenPoint = {
      x: event['clientX'] - rect['left'],
      y: event['clientY'] - rect['top'],
    };

    touch['pointers'].set(event['pointerId'], point);

    const pinch: Web_Components_GeofenceMapEditor_TouchPinch = touch['pinch'];

    if (pinch !== null) {
      const points: Web_Components_GeofenceMapEditor_ScreenPoints = Array.from(touch['pointers'].values());
      const first: Web_Components_GeofenceMapEditor_ScreenPoint = points[0]!;
      const second: Web_Components_GeofenceMapEditor_ScreenPoint = points[1]!;
      const distance: Web_Components_GeofenceMapEditor_Number = Math.max(1, Math.hypot(first['x'] - second['x'], first['y'] - second['y']));

      zoomAt(pinch['anchor'], (first['x'] + second['x']) / 2, (first['y'] + second['y']) / 2, pinch['zoom'] + Math.log2(distance / pinch['distance']));

      return;
    }

    const single: Web_Components_GeofenceMapEditor_TouchSingle = touch['single'];

    if (
      single !== null
      && (
        single['moved'] === true
        || Math.hypot(point['x'] - single['start']['x'], point['y'] - single['start']['y']) > 8
      )
    ) {
      Reflect.set(single, 'moved', true);

      if (touch['tap'] !== null) {
        window.clearTimeout(touch['tap']['timer']);

        Reflect.set(touch, 'tap', null);
      }

      if (single['drag']['kind'] === 'pan') {
        moveDrag(event, single['drag']);
      } else if (props['disabled'] !== true) {
        touchPreviewState[1]({
          drag: single['drag'],
          point,
        });
      }
    }

    return;
  };

  /**
   * Geofence Map Editor - Geofence Map Editor - Handle Pointer Up.
   *
   * Discards cancelled and multi-touch edits, commits a completed handle
   * drag, or briefly waits for a second tap before placing a map point.
   *
   * @param {PointerEvent<HTMLDivElement>} event - Event.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const handlePointerUp: Web_Components_GeofenceMapEditor_PointerHandler = (event) => {
    if (event['pointerType'] !== 'touch') {
      Reflect.set(dragRef, 'current', null);

      return;
    }

    const touch: Web_Components_GeofenceMapEditor_TouchState = touchRef['current'];

    if (event['type'] === 'pointerleave' || touch['pointers'].delete(event['pointerId']) === false) {
      return;
    }

    const single: Web_Components_GeofenceMapEditor_TouchSingle = touch['single'];

    Reflect.set(touch, 'single', null);

    touchPreviewState[1](null);

    if (touch['pointers'].size < 2) {
      Reflect.set(touch, 'pinch', null);
    }

    if (event['type'] !== 'pointerup' && touch['tap'] !== null) {
      window.clearTimeout(touch['tap']['timer']);

      Reflect.set(touch, 'tap', null);
    }

    if (single === null || event['type'] !== 'pointerup') {
      return;
    }

    if (single['moved'] === true) {
      if (single['drag']['kind'] !== 'pan') {
        moveDrag(event, single['drag']);
      }

      return;
    }

    const x: Web_Components_GeofenceMapEditor_Number = single['start']['x'];
    const y: Web_Components_GeofenceMapEditor_Number = single['start']['y'];
    const tap: Web_Components_GeofenceMapEditor_Tap = touch['tap'];

    if (tap !== null && Math.hypot(x - tap['point']['x'], y - tap['point']['y']) <= 24) {
      window.clearTimeout(tap['timer']);

      Reflect.set(touch, 'tap', null);

      zoomAt(fromScreen(x, y), x, y, view['zoom'] + 1);

      return;
    }

    const point: Web_Components_GeofenceMapEditor_Point = fromScreen(x, y);

    /**
     * Geofence Map Editor - Geofence Map Editor - Commit.
     *
     * Applies a surface tap once its double-tap window has elapsed. A tap
     * on an existing edit handle leaves the shape untouched.
     *
     * @returns {void}
     *
     * @since 1.0.0
     */
    const commit: Web_Components_GeofenceMapEditor_VoidSync = () => {
      Reflect.set(touch, 'tap', null);

      if (single['drag']['kind'] === 'pan' && placePointRef['current'] !== null) {
        placePointRef.current(point);
      }

      return;
    };

    Reflect.set(touch, 'tap', {
      commit,
      point: single['start'],
      timer: window.setTimeout(commit, 300),
    });

    return;
  };

  const preview: Web_Components_GeofenceMapEditor_TouchPreview = touchPreviewState[0];
  const pinOrigin: Web_Components_GeofenceMapEditor_MaybeScreenPoint = (hasCoords === true) ? toScreen(parsedLat, parsedLon) : null;
  const pinScreen: Web_Components_GeofenceMapEditor_MaybeScreenPoint = (preview !== null && preview['drag']['kind'] === 'pin') ? preview['point'] : pinOrigin;
  const circleScale: Web_Components_GeofenceMapEditor_Number = metersPerPixel(parsedLat, view['zoom']);
  const radiusPx: Web_Components_GeofenceMapEditor_Number = (
    preview !== null
    && preview['drag']['kind'] === 'radius'
    && pinScreen !== null
  ) ? Math.max(25 / circleScale, Math.min(2000 / circleScale, Math.hypot(preview['point']['x'] - pinScreen['x'], preview['point']['y'] - pinScreen['y']))) : (parsedRadius / circleScale);
  const polygonScreenPoints: Web_Components_GeofenceMapEditor_ScreenPoints = props['geofencePolygon'].map((pt, index) => (
    (
      preview !== null
      && preview['drag']['kind'] === 'vertex'
      && preview['drag']['index'] === index
    ) ? preview['point'] : toScreen(pt['latitude'], pt['longitude'])
  ));
  const polygonAreaSqM: Web_Components_GeofenceMapEditor_Number = computeAreaSqM(props['geofencePolygon']);
  const areaLabel: Web_Components_GeofenceMapEditor_String = (polygonAreaSqM >= 10000) ? `${(polygonAreaSqM / 10000).toFixed(2)} ha` : `${String(Math.round(polygonAreaSqM))} m²`;
  const polygonSuffix: Web_Components_GeofenceMapEditor_String = (props['geofencePolygon'].length >= 3) ? ` · ${areaLabel}` : ' (need 3+)';
  const fieldErrors: Web_Components_GeofenceMapEditor_FieldMap = props['fieldErrors'] ?? {};
  const coordinateError: Web_Components_GeofenceMapEditor_FieldMessage = fieldErrors['latitude'] ?? fieldErrors['longitude'];
  const mapError: Web_Components_GeofenceMapEditor_FieldMessage = (props['geofenceMode'] === 'polygon') ? fieldErrors['geofencePolygon'] : coordinateError;
  const radiusError: Web_Components_GeofenceMapEditor_FieldMessage = fieldErrors['radiusM'];

  return (
    <div className="geofence-editor">
      <div className="geofence-mode-row">
        <div aria-label="Geofence shape" className="segmented" role="group">
          <button
            aria-pressed={props['geofenceMode'] === 'circle'}
            disabled={props['disabled']}
            onClick={() => {
              props.onGeofenceModeChange('circle');

              return;
            }}
            type="button"
          >
            Circle
          </button>
          <button
            aria-pressed={props['geofenceMode'] === 'polygon'}
            disabled={props['disabled']}
            onClick={() => {
              props.onGeofenceModeChange('polygon');

              return;
            }}
            type="button"
          >
            Custom polygon
          </button>
        </div>

        <span className="field-hint">
          {(props['geofenceMode'] === 'circle')
            ? `Circle · ${String(parsedRadius)} m radius`
            : `${String(props['geofencePolygon'].length)} corners${polygonSuffix}`}
        </span>
      </div>

      {
        props['geocoderEnabled'] === true
        && props['disabled'] !== true
        && (
          <div className="form-stack">
            <div className="geofence-search-bar">
              <input
                aria-label="Search office address"
                className="setting-input"
                onChange={(event) => {
                  searchQueryState[1](event['target']['value']);

                  return;
                }}
                onKeyDown={(event) => {
                  if (event['key'] === 'Enter') {
                    event.preventDefault();

                    handleSearch().catch(() => undefined);
                  }

                  return;
                }}
                placeholder="Search an address to center the map"
                type="text"
                value={searchQueryState[0]}
              />
              <button
                className="button button-secondary"
                disabled={searchBusyState[0]}
                onClick={() => {
                  handleSearch().catch(() => undefined);

                  return;
                }}
                type="button"
              >
                {(searchBusyState[0] === true) ? 'Searching…' : 'Search'}
              </button>
            </div>

            {(searchErrorState[0] !== '') && (
              <p className="field-hint">{searchErrorState[0]}</p>
            )}

            {(searchResultsState[0].length > 0) && (
              <ul className="geofence-search-results">
                {searchResultsState[0].map((item) => (
                  <li key={`${String(item['latitude'])}-${String(item['longitude'])}`}>
                    <button
                      onClick={() => {
                        viewState[1]({
                          latitude: item['latitude'],
                          longitude: item['longitude'],
                          zoom: 17,
                        });

                        if (props['geofenceMode'] === 'circle') {
                          props.onLatitudeChange(String(Number(item['latitude'].toFixed(6))));

                          props.onLongitudeChange(String(Number(item['longitude'].toFixed(6))));
                        }

                        searchResultsState[1]([]);

                        return;
                      }}
                      type="button"
                    >
                      {item['displayName']}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )
      }

      <div
        aria-describedby={(Boolean(mapError) === true) ? `${errorId}-map` : undefined}
        aria-label="Interactive office geofence map"
        className="geofence-map-frame"
        role="group"
      >
        <div
          className="geofence-map-surface"
          onLostPointerCapture={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerDown={handlePointerDown}
          onPointerLeave={handlePointerUp}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          ref={frameRef}
        >
          <div className="geofence-map-tiles">
            {tiles.map((tile) => (
              <img
                alt=""
                className="geofence-map-tile"
                draggable={false}
                key={tile['key']}
                onError={() => {
                  tilesOfflineState[1](true);

                  return;
                }}
                src={tile['url']}
                style={{
                  height: `${String(displayTileSize)}px`,
                  left: `${String(tile['left'])}px`,
                  top: `${String(tile['top'])}px`,
                  width: `${String(displayTileSize)}px`,
                }}
              />
            ))}
          </div>

          <svg className="geofence-map-svg" viewBox={`0 0 ${String(width)} ${String(height)}`}>
            {
              props['geofenceMode'] === 'circle'
              && pinScreen !== null
              && (
                <>
                  <circle
                    cx={pinScreen['x']}
                    cy={pinScreen['y']}
                    fill="rgba(180, 83, 9, 0.16)"
                    r={Math.max(8, radiusPx)}
                    stroke="#b45309"
                    strokeWidth={2}
                  />
                  <circle
                    cx={pinScreen['x']}
                    cy={pinScreen['y']}
                    fill="#b45309"
                    data-map-handle="pin"
                    r={7}
                    stroke="#ffffff"
                    strokeWidth={2}
                    style={{ cursor: 'grab' }}
                  />
                  <circle
                    cx={pinScreen['x'] + Math.max(8, radiusPx)}
                    cy={pinScreen['y']}
                    fill="#ffffff"
                    data-map-handle="radius"
                    r={6}
                    stroke="#b45309"
                    strokeWidth={2}
                    style={{ cursor: 'ew-resize' }}
                  />
                </>
              )
            }

            {
              props['geofenceMode'] === 'polygon'
              && polygonScreenPoints.length > 0
              && (
                <>
                  {(polygonScreenPoints.length >= 3) ? (
                    <polygon
                      fill="rgba(180, 83, 9, 0.18)"
                      points={polygonScreenPoints.map((pt) => `${String(pt['x'])},${String(pt['y'])}`).join(' ')}
                      stroke="#b45309"
                      strokeWidth={2}
                    />
                  ) : (
                    <polyline
                      fill="none"
                      points={polygonScreenPoints.map((pt) => `${String(pt['x'])},${String(pt['y'])}`).join(' ')}
                      stroke="#b45309"
                      strokeDasharray="4 4"
                      strokeWidth={2}
                    />
                  )}
                  {polygonScreenPoints.map((pt, index) => (
                    <circle
                      cx={pt['x']}
                      cy={pt['y']}
                      fill="#b45309"
                      key={index}
                      data-map-handle={index}
                      r={6}
                      stroke="#ffffff"
                      strokeWidth={2}
                      style={{ cursor: 'grab' }}
                    />
                  ))}
                </>
              )
            }
          </svg>
        </div>

        <div className="geofence-map-controls">
          <button
            aria-label="Zoom in"
            onClick={(event) => {
              event.stopPropagation();

              viewState[1]((prev) => ({
                ...prev,
                zoom: Math.min(19, prev['zoom'] + 1),
              }));

              return;
            }}
            type="button"
          >
            +
          </button>
          <button
            aria-label="Zoom out"
            onClick={(event) => {
              event.stopPropagation();

              viewState[1]((prev) => ({
                ...prev,
                zoom: Math.max(3, prev['zoom'] - 1),
              }));

              return;
            }}
            type="button"
          >
            −
          </button>
        </div>

        <span className="geofence-map-attribution">
          {(tilesOfflineState[0] === true) ? 'Offline grid mode' : '© OpenStreetMap contributors'}
        </span>
      </div>

      <FieldError id={`${errorId}-map`} message={mapError} />

      {
        (props['geofenceMode'] === 'circle') && (
          <div className="geofence-toolbar">
            <div className="geofence-presets">
              <input
                aria-describedby={(Boolean(radiusError) === true) ? `${errorId}-radius` : undefined}
                aria-invalid={(Boolean(radiusError) === true) ? 'true' : undefined}
                aria-label="Office radius slider"
                aria-valuetext={`${String(parsedRadius)} meters`}
                disabled={props['disabled']}
                max={2000}
                min={25}
                onChange={(event) => {
                  props.onRadiusChange(event['target']['value']);

                  return;
                }}
                step={5}
                type="range"
                value={parsedRadius}
              />
              {radiusPresets.map((preset) => (
                <button
                  className={(parsedRadius === preset) ? 'button button-small button-primary' : 'button button-small button-secondary'}
                  disabled={props['disabled']}
                  key={preset}
                  onClick={() => {
                    props.onRadiusChange(String(preset));

                    return;
                  }}
                  type="button"
                >
                  {`${String(preset)} m`}
                </button>
              ))}
            </div>
            <FieldError id={`${errorId}-radius`} message={radiusError} />
          </div>
        )
      }

      {
        (props['geofenceMode'] === 'polygon') && (
          <div className="geofence-toolbar">
            <span className="field-hint">
              {(props['geofencePolygon'].length >= 3)
                ? 'Shape closed. Click map to add corners or drag any corner to adjust.'
                : 'Click on the map to place at least 3 corners around your office.'}
            </span>
            <div className="button-row">
              <button
                className="button button-small button-secondary"
                disabled={props['disabled'] === true || props['geofencePolygon'].length === 0}
                onClick={() => {
                  props.onGeofencePolygonChange(props['geofencePolygon'].slice(0, -1));

                  return;
                }}
                type="button"
              >
                Undo
              </button>
              <button
                className="button button-small button-secondary"
                disabled={props['disabled'] === true || props['geofencePolygon'].length === 0}
                onClick={() => {
                  props.onGeofencePolygonChange([]);

                  return;
                }}
                type="button"
              >
                Clear
              </button>
            </div>
          </div>
        )
      }
    </div>
  );
}
