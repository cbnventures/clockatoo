import type {
  Lib_Geofence_Bool,
  Lib_Geofence_DistanceResult,
  Lib_Geofence_MaybePoint,
  Lib_Geofence_Number,
  Lib_Geofence_PlanarPoint,
  Lib_Geofence_PlanarPoints,
  Lib_Geofence_Point,
  Lib_Geofence_Points,
  Lib_Geofence_ValidationResult,
} from '../types/lib/geofence.d.ts';

/**
 * Lib - Geofence - Earth Radius Meters.
 *
 * Mean spherical Earth radius in meters used for local tangent-plane distance
 * projections.
 *
 * @since 1.0.0
 */
const earthRadiusMeters: Lib_Geofence_Number = 6371000;

/**
 * Lib - Geofence - Degrees To Radians.
 *
 * Conversion factor from WGS-84 decimal degrees to radians for local tangent
 * plane projections.
 *
 * @since 1.0.0
 */
const degreesToRadians: Lib_Geofence_Number = Math.PI / 180;

/**
 * Lib - Geofence - Minimum Polygon Vertices.
 *
 * Minimum number of distinct corners required to form a closed polygon
 * geofence.
 *
 * @since 1.0.0
 */
const minimumPolygonVertices: Lib_Geofence_Number = 3;

/**
 * Lib - Geofence - Maximum Polygon Vertices.
 *
 * Upper bound on polygon corners to keep storage and punch evaluation
 * predictable and bounded.
 *
 * @since 1.0.0
 */
const maximumPolygonVertices: Lib_Geofence_Number = 50;

/**
 * Lib - Geofence - Minimum Polygon Area Sq M.
 *
 * Minimum surface area in square meters required to reject degenerate or
 * collinear shapes.
 *
 * @since 1.0.0
 */
const minimumPolygonAreaSqM: Lib_Geofence_Number = 10;

/**
 * Lib - Geofence - Validate Polygon.
 *
 * Validates that a geofence polygon has 3 to 50 finite WGS-84 vertices, covers
 * a non-zero area, and does not self-intersect.
 *
 * @param {Lib_Geofence_Points} rawVertices - Raw vertices.
 *
 * @returns {Lib_Geofence_ValidationResult}
 *
 * @since 1.0.0
 */
export function validatePolygon(rawVertices: Lib_Geofence_Points): Lib_Geofence_ValidationResult {
  if (Array.isArray(rawVertices) === false) {
    return {
      error: 'Draw a polygon with at least 3 corners.',
      valid: false,
    };
  }

  const vertices: Lib_Geofence_Points = [];

  for (const point of rawVertices) {
    if (
      typeof point['latitude'] !== 'number'
      || typeof point['longitude'] !== 'number'
      || Number.isFinite(point['latitude']) === false
      || Number.isFinite(point['longitude']) === false
      || point['latitude'] < -90
      || point['latitude'] > 90
      || point['longitude'] < -180
      || point['longitude'] > 180
    ) {
      return {
        error: 'Every polygon corner must have valid WGS-84 coordinates.',
        valid: false,
      };
    }

    const previous: Lib_Geofence_MaybePoint = vertices[vertices.length - 1];

    if (
      previous !== undefined
      && Math.abs(previous['latitude'] - point['latitude']) < 1e-9
      && Math.abs(previous['longitude'] - point['longitude']) < 1e-9
    ) {
      continue;
    }

    vertices.push({
      latitude: Number(point['latitude'].toFixed(7)),
      longitude: Number(point['longitude'].toFixed(7)),
    });
  }

  if (vertices.length >= 2) {
    const first: Lib_Geofence_Point = vertices[0]!;
    const last: Lib_Geofence_Point = vertices[vertices.length - 1]!;

    if (
      Math.abs(first['latitude'] - last['latitude']) < 1e-9
      && Math.abs(first['longitude'] - last['longitude']) < 1e-9
    ) {
      vertices.pop();
    }
  }

  if (vertices.length < minimumPolygonVertices) {
    return {
      error: 'A polygon geofence needs at least 3 corners.',
      valid: false,
    };
  }

  if (vertices.length > maximumPolygonVertices) {
    return {
      error: 'A polygon geofence can have at most 50 corners.',
      valid: false,
    };
  }

  const planar: Lib_Geofence_PlanarPoints = projectPolygonToMeters(vertices);

  if (hasSelfIntersection(planar) === true) {
    return {
      error: 'Polygon edges cannot cross each other. Adjust the corners so the shape does not self-intersect.',
      valid: false,
    };
  }

  const area: Lib_Geofence_Number = computePlanarAreaSqM(planar);

  if (area < minimumPolygonAreaSqM) {
    return {
      error: 'Draw a larger polygon area (at least 10 m²).',
      valid: false,
    };
  }

  return {
    valid: true,
    vertices,
  };
}

/**
 * Lib - Geofence - Compute Polygon Centroid.
 *
 * Computes the area-weighted centroid of a polygon in WGS-84 coordinates so
 * offices.latitude and offices.longitude stay populated for compatibility.
 *
 * @param {Lib_Geofence_Points} vertices - Vertices.
 *
 * @returns {Lib_Geofence_Point}
 *
 * @since 1.0.0
 */
export function computePolygonCentroid(vertices: Lib_Geofence_Points): Lib_Geofence_Point {
  let doubleArea: Lib_Geofence_Number = 0;
  let cx: Lib_Geofence_Number = 0;
  let cy: Lib_Geofence_Number = 0;
  const count: Lib_Geofence_Number = vertices.length;

  for (let i: Lib_Geofence_Number = 0; i < count; i += 1) {
    const a: Lib_Geofence_Point = vertices[i]!;
    const b: Lib_Geofence_Point = vertices[(i + 1) % count]!;
    const cross: Lib_Geofence_Number = (a['longitude'] * b['latitude']) - (b['longitude'] * a['latitude']);

    doubleArea += cross;
    cx += (a['longitude'] + b['longitude']) * cross;
    cy += (a['latitude'] + b['latitude']) * cross;
  }

  if (Math.abs(doubleArea) < 1e-12) {
    let sumLat: Lib_Geofence_Number = 0;
    let sumLon: Lib_Geofence_Number = 0;

    for (const point of vertices) {
      sumLat += point['latitude'];
      sumLon += point['longitude'];
    }

    return {
      latitude: Number((sumLat / count).toFixed(7)),
      longitude: Number((sumLon / count).toFixed(7)),
    };
  }

  return {
    latitude: Number((cy / (3 * doubleArea)).toFixed(7)),
    longitude: Number((cx / (3 * doubleArea)).toFixed(7)),
  };
}

/**
 * Lib - Geofence - Compute Polygon Area Sq M.
 *
 * Computes the approximate surface area of a WGS-84 polygon in square meters
 * using a local equirectangular tangent-plane projection.
 *
 * @param {Lib_Geofence_Points} vertices - Vertices.
 *
 * @returns {Lib_Geofence_Number}
 *
 * @since 1.0.0
 */
export function computePolygonAreaSqM(vertices: Lib_Geofence_Points): Lib_Geofence_Number {
  if (vertices.length < minimumPolygonVertices) {
    return 0;
  }

  const planar: Lib_Geofence_PlanarPoints = projectPolygonToMeters(vertices);

  return computePlanarAreaSqM(planar);
}

/**
 * Lib - Geofence - Evaluate Polygon Distance.
 *
 * Runs ray-casting point-in-polygon classification and computes the minimum
 * Euclidean distance in meters from the coordinate to the polygon boundary.
 *
 * @param {Lib_Geofence_Number} latitude  - Latitude.
 * @param {Lib_Geofence_Number} longitude - Longitude.
 * @param {Lib_Geofence_Points} vertices  - Vertices.
 *
 * @returns {Lib_Geofence_DistanceResult}
 *
 * @since 1.0.0
 */
export function evaluatePolygonDistance(latitude: Lib_Geofence_Number, longitude: Lib_Geofence_Number, vertices: Lib_Geofence_Points): Lib_Geofence_DistanceResult {
  const cosLat: Lib_Geofence_Number = Math.cos(latitude * degreesToRadians);
  const planar: Lib_Geofence_PlanarPoints = vertices.map((vertex) => ({
    x: (vertex['longitude'] - longitude) * degreesToRadians * earthRadiusMeters * cosLat,
    y: (vertex['latitude'] - latitude) * degreesToRadians * earthRadiusMeters,
  }));
  const count: Lib_Geofence_Number = planar.length;
  let inside: Lib_Geofence_Bool = false;
  let minEdgeDist: Lib_Geofence_Number = Number.POSITIVE_INFINITY;

  for (let i: Lib_Geofence_Number = 0, j: Lib_Geofence_Number = count - 1; i < count; j = i, i += 1) {
    const a: Lib_Geofence_PlanarPoint = planar[i]!;
    const b: Lib_Geofence_PlanarPoint = planar[j]!;
    const intersects: Lib_Geofence_Bool = (
      ((a['y'] > 0) !== (b['y'] > 0))
      && ((((b['x'] - a['x']) * (0 - a['y'])) / (b['y'] - a['y'])) + a['x'] > 0)
    );

    if (intersects === true) {
      inside = inside === false;
    }

    const edgeDist: Lib_Geofence_Number = pointToSegmentDistance(0, 0, a['x'], a['y'], b['x'], b['y']);

    if (edgeDist < minEdgeDist) {
      minEdgeDist = edgeDist;
    }
  }

  return {
    edgeDistanceM: (Number.isFinite(minEdgeDist) === true) ? minEdgeDist : 0,
    inside,
  };
}

/**
 * Lib - Geofence - Project Polygon To Meters.
 *
 * Projects WGS-84 polygon vertices onto a local tangent plane in meters
 * centered at the average latitude and longitude.
 *
 * @param {Lib_Geofence_Points} vertices - Vertices.
 *
 * @returns {Lib_Geofence_PlanarPoints}
 *
 * @since 1.0.0
 */
function projectPolygonToMeters(vertices: Lib_Geofence_Points): Lib_Geofence_PlanarPoints {
  let sumLat: Lib_Geofence_Number = 0;
  let sumLon: Lib_Geofence_Number = 0;

  for (const point of vertices) {
    sumLat += point['latitude'];
    sumLon += point['longitude'];
  }

  const refLat: Lib_Geofence_Number = sumLat / vertices.length;
  const refLon: Lib_Geofence_Number = sumLon / vertices.length;
  const cosLat: Lib_Geofence_Number = Math.cos(refLat * degreesToRadians);

  return vertices.map((point) => ({
    x: (point['longitude'] - refLon) * degreesToRadians * earthRadiusMeters * cosLat,
    y: (point['latitude'] - refLat) * degreesToRadians * earthRadiusMeters,
  }));
}

/**
 * Lib - Geofence - Compute Planar Area Sq M.
 *
 * Computes the absolute polygon area via the shoelace formula on planar meter
 * coordinates.
 *
 * @param {Lib_Geofence_PlanarPoints} planar - Planar.
 *
 * @returns {Lib_Geofence_Number}
 *
 * @since 1.0.0
 */
function computePlanarAreaSqM(planar: Lib_Geofence_PlanarPoints): Lib_Geofence_Number {
  let sum: Lib_Geofence_Number = 0;
  const count: Lib_Geofence_Number = planar.length;

  for (let i: Lib_Geofence_Number = 0; i < count; i += 1) {
    const a: Lib_Geofence_PlanarPoint = planar[i]!;
    const b: Lib_Geofence_PlanarPoint = planar[(i + 1) % count]!;

    sum += (a['x'] * b['y']) - (b['x'] * a['y']);
  }

  return Math.abs(sum) / 2;
}

/**
 * Lib - Geofence - Point To Segment Distance.
 *
 * Computes the shortest Euclidean distance from point (px, py) to the closed
 * segment (ax, ay)-(bx, by).
 *
 * @param {Lib_Geofence_Number} px - Px.
 * @param {Lib_Geofence_Number} py - Py.
 * @param {Lib_Geofence_Number} ax - Ax.
 * @param {Lib_Geofence_Number} ay - Ay.
 * @param {Lib_Geofence_Number} bx - Bx.
 * @param {Lib_Geofence_Number} by - By.
 *
 * @returns {Lib_Geofence_Number}
 *
 * @since 1.0.0
 */
function pointToSegmentDistance(px: Lib_Geofence_Number, py: Lib_Geofence_Number, ax: Lib_Geofence_Number, ay: Lib_Geofence_Number, bx: Lib_Geofence_Number, by: Lib_Geofence_Number): Lib_Geofence_Number {
  const dx: Lib_Geofence_Number = bx - ax;
  const dy: Lib_Geofence_Number = by - ay;
  const lenSq: Lib_Geofence_Number = (dx * dx) + (dy * dy);

  if (lenSq <= 1e-12) {
    return Math.hypot(px - ax, py - ay);
  }

  const rawT: Lib_Geofence_Number = (((px - ax) * dx) + ((py - ay) * dy)) / lenSq;
  const t: Lib_Geofence_Number = Math.max(0, Math.min(1, rawT));
  const closestX: Lib_Geofence_Number = ax + (t * dx);
  const closestY: Lib_Geofence_Number = ay + (t * dy);

  return Math.hypot(px - closestX, py - closestY);
}

/**
 * Lib - Geofence - Segments Intersect.
 *
 * Tests whether two closed planar segments (a, b) and (c, d) intersect or
 * touch at any point.
 *
 * @param {Lib_Geofence_PlanarPoint} a - A.
 * @param {Lib_Geofence_PlanarPoint} b - B.
 * @param {Lib_Geofence_PlanarPoint} c - C.
 * @param {Lib_Geofence_PlanarPoint} d - D.
 *
 * @returns {Lib_Geofence_Bool}
 *
 * @since 1.0.0
 */
function segmentsIntersect(a: Lib_Geofence_PlanarPoint, b: Lib_Geofence_PlanarPoint, c: Lib_Geofence_PlanarPoint, d: Lib_Geofence_PlanarPoint): Lib_Geofence_Bool {
  const o1: Lib_Geofence_Number = orientation(a, b, c);
  const o2: Lib_Geofence_Number = orientation(a, b, d);
  const o3: Lib_Geofence_Number = orientation(c, d, a);
  const o4: Lib_Geofence_Number = orientation(c, d, b);

  if (o1 !== o2 && o3 !== o4) {
    return true;
  }

  if (o1 === 0 && onSegment(a, c, b) === true) {
    return true;
  }

  if (o2 === 0 && onSegment(a, d, b) === true) {
    return true;
  }

  if (o3 === 0 && onSegment(c, a, d) === true) {
    return true;
  }

  if (o4 === 0 && onSegment(c, b, d) === true) {
    return true;
  }

  return false;
}

/**
 * Lib - Geofence - Orientation.
 *
 * Computes the orientation sign (-1, 0, or 1) of an ordered triplet of planar
 * points.
 *
 * @param {Lib_Geofence_PlanarPoint} p - P.
 * @param {Lib_Geofence_PlanarPoint} q - Q.
 * @param {Lib_Geofence_PlanarPoint} r - R.
 *
 * @returns {Lib_Geofence_Number}
 *
 * @since 1.0.0
 */
function orientation(p: Lib_Geofence_PlanarPoint, q: Lib_Geofence_PlanarPoint, r: Lib_Geofence_PlanarPoint): Lib_Geofence_Number {
  const value: Lib_Geofence_Number = ((q['y'] - p['y']) * (r['x'] - q['x'])) - ((q['x'] - p['x']) * (r['y'] - q['y']));

  if (Math.abs(value) < 1e-9) {
    return 0;
  }

  return (value > 0) ? 1 : -1;
}

/**
 * Lib - Geofence - On Segment.
 *
 * Reports whether collinear point q lies within the bounding box of segment
 * (p, r).
 *
 * @param {Lib_Geofence_PlanarPoint} p - P.
 * @param {Lib_Geofence_PlanarPoint} q - Q.
 * @param {Lib_Geofence_PlanarPoint} r - R.
 *
 * @returns {Lib_Geofence_Bool}
 *
 * @since 1.0.0
 */
function onSegment(p: Lib_Geofence_PlanarPoint, q: Lib_Geofence_PlanarPoint, r: Lib_Geofence_PlanarPoint): Lib_Geofence_Bool {
  return (
    q['x'] <= Math.max(p['x'], r['x']) + 1e-9
    && q['x'] >= Math.min(p['x'], r['x']) - 1e-9
    && q['y'] <= Math.max(p['y'], r['y']) + 1e-9
    && q['y'] >= Math.min(p['y'], r['y']) - 1e-9
  );
}

/**
 * Lib - Geofence - Has Self Intersection.
 *
 * Checks every non-adjacent edge pair of a closed planar polygon to detect
 * crossing or touching edges.
 *
 * @param {Lib_Geofence_PlanarPoints} planar - Planar.
 *
 * @returns {Lib_Geofence_Bool}
 *
 * @since 1.0.0
 */
function hasSelfIntersection(planar: Lib_Geofence_PlanarPoints): Lib_Geofence_Bool {
  const count: Lib_Geofence_Number = planar.length;

  for (let i: Lib_Geofence_Number = 0; i < count; i += 1) {
    const a: Lib_Geofence_PlanarPoint = planar[i]!;
    const b: Lib_Geofence_PlanarPoint = planar[(i + 1) % count]!;

    for (let j: Lib_Geofence_Number = i + 2; j < count; j += 1) {
      if (i === 0 && j === count - 1) {
        continue;
      }

      const c: Lib_Geofence_PlanarPoint = planar[j]!;
      const d: Lib_Geofence_PlanarPoint = planar[(j + 1) % count]!;

      if (segmentsIntersect(a, b, c, d) === true) {
        return true;
      }
    }
  }

  return false;
}
