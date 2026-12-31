import { readAppVersion } from '../lib/system-jobs.js';

import type {
  Adapters_MapTiles_AllowedTypes,
  Adapters_MapTiles_ArrayBuffer,
  Adapters_MapTiles_Buffer,
  Adapters_MapTiles_Cache,
  Adapters_MapTiles_Controller,
  Adapters_MapTiles_FetchPromise,
  Adapters_MapTiles_MaybeEntry,
  Adapters_MapTiles_MaybeString,
  Adapters_MapTiles_Number,
  Adapters_MapTiles_Response,
  Adapters_MapTiles_String,
  Adapters_MapTiles_Timer,
} from '../types/adapters/map-tiles.d.ts';

/**
 * Adapters - Map Tiles - Tile User Agent.
 *
 * Compliant User-Agent header sent to OpenStreetMap-compatible raster tile
 * servers without forwarding client IP addresses.
 *
 * @since 1.0.0
 */
const tileUserAgent: Adapters_MapTiles_String = `Clockatoo/${readAppVersion()} (self-hosted time clock; +https://github.com/cbnventures/clockatoo)`;

/**
 * Adapters - Map Tiles - Tile Cache Ttl Ms.
 *
 * Duration in milliseconds to keep cached raster map tiles in memory before
 * re-fetching from the upstream tile server.
 *
 * @since 1.0.0
 */
const tileCacheTtlMs: Adapters_MapTiles_Number = 15 * 60 * 1000;

/**
 * Adapters - Map Tiles - Tile Cache Max Entries.
 *
 * Upper bound on in-memory raster tile entries to cap server memory usage on
 * long-running instances.
 *
 * @since 1.0.0
 */
const tileCacheMaxEntries: Adapters_MapTiles_Number = 500;

/**
 * Adapters - Map Tiles - Tile Max Bytes.
 *
 * Maximum allowed raster tile payload size in bytes accepted from upstream
 * tile servers.
 *
 * @since 1.0.0
 */
const tileMaxBytes: Adapters_MapTiles_Number = 512 * 1024;

/**
 * Adapters - Map Tiles - Tile Timeout Ms.
 *
 * Request timeout in milliseconds for upstream tile fetches before aborting
 * with a gateway error.
 *
 * @since 1.0.0
 */
const tileTimeoutMs: Adapters_MapTiles_Number = 8000;

/**
 * Adapters - Map Tiles - Allowed Tile Content Types.
 *
 * Safe raster image MIME types accepted from upstream map tile servers before
 * proxying to admin browsers.
 *
 * @since 1.0.0
 */
const allowedTileContentTypes: Adapters_MapTiles_AllowedTypes = [
  'image/png',
  'image/jpeg',
  'image/webp',
];

/**
 * Adapters - Map Tiles - Tile Cache.
 *
 * Short-lived in-memory cache of fetched raster map tile buffers keyed by
 * template URL and z/x/y coordinates.
 *
 * @since 1.0.0
 */
const tileCache: Adapters_MapTiles_Cache = new Map();

/**
 * Adapters - Map Tiles - Fetch Map Tile.
 *
 * Fetches one raster map tile from the configured tile server URL template
 * with a compliant User-Agent, short in-memory cache, and zero client IP
 * forwarding so the browser stays strictly same-origin.
 *
 * @param {Adapters_MapTiles_String} templateUrl - Template url.
 * @param {Adapters_MapTiles_Number} z           - Z.
 * @param {Adapters_MapTiles_Number} x           - X.
 * @param {Adapters_MapTiles_Number} y           - Y.
 *
 * @returns {Adapters_MapTiles_FetchPromise}
 *
 * @since 1.0.0
 */
export async function fetchMapTile(templateUrl: Adapters_MapTiles_String, z: Adapters_MapTiles_Number, x: Adapters_MapTiles_Number, y: Adapters_MapTiles_Number): Adapters_MapTiles_FetchPromise {
  if (
    Number.isInteger(z) === false
    || Number.isInteger(x) === false
    || Number.isInteger(y) === false
    || z < 0
    || z > 19
  ) {
    return {
      error: 'Invalid tile coordinates.',
      ok: false,
      status: 400,
    };
  }

  const maxCoord: Adapters_MapTiles_Number = 2 ** z;

  if (
    x < 0
    || x >= maxCoord
    || y < 0
    || y >= maxCoord
  ) {
    return {
      error: 'Tile coordinates out of bounds.',
      ok: false,
      status: 400,
    };
  }

  const cacheKey: Adapters_MapTiles_String = `${templateUrl}|${String(z)}|${String(x)}|${String(y)}`;
  const nowMs: Adapters_MapTiles_Number = Date.now();
  const cached: Adapters_MapTiles_MaybeEntry = tileCache.get(cacheKey);

  if (cached !== undefined && cached['expiresAtMs'] > nowMs) {
    return {
      buffer: cached['buffer'],
      contentType: cached['contentType'],
      ok: true,
      status: 200,
    };
  }

  const url: Adapters_MapTiles_String = templateUrl
    .replaceAll('{z}', String(z))
    .replaceAll('{x}', String(x))
    .replaceAll('{y}', String(y));
  const controller: Adapters_MapTiles_Controller = new AbortController();
  const timeout: Adapters_MapTiles_Timer = setTimeout(() => {
    controller.abort();

    return;
  }, tileTimeoutMs);

  try {
    const response: Adapters_MapTiles_Response = await fetch(url, {
      headers: {
        'Accept': 'image/png,image/webp,image/jpeg,*/*;q=0.5',
        'User-Agent': tileUserAgent,
      },
      redirect: 'error',
      signal: controller['signal'],
    });

    if (response['ok'] === false) {
      return {
        error: 'Upstream map tile server returned an error.',
        ok: false,
        status: 502,
      };
    }

    const declaredLength: Adapters_MapTiles_Number = Number(response['headers'].get('content-length') ?? '0');

    if (Number.isFinite(declaredLength) === true && declaredLength > tileMaxBytes) {
      return {
        error: 'Upstream map tile size out of range.',
        ok: false,
        status: 502,
      };
    }

    const rawContentType: Adapters_MapTiles_String = (response['headers'].get('content-type') ?? '').split(';')[0]!.trim().toLowerCase();

    if (allowedTileContentTypes.includes(rawContentType) === false) {
      return {
        error: 'Upstream map tile server returned an unsupported content type.',
        ok: false,
        status: 502,
      };
    }

    const arrayBuffer: Adapters_MapTiles_ArrayBuffer = await response.arrayBuffer();

    if (arrayBuffer['byteLength'] === 0 || arrayBuffer['byteLength'] > tileMaxBytes) {
      return {
        error: 'Upstream map tile size out of range.',
        ok: false,
        status: 502,
      };
    }

    const buffer: Adapters_MapTiles_Buffer = Buffer.from(arrayBuffer);

    if (tileCache['size'] >= tileCacheMaxEntries) {
      const oldestKey: Adapters_MapTiles_MaybeString = tileCache.keys().next()['value'];

      if (oldestKey !== undefined) {
        tileCache.delete(oldestKey);
      }
    }

    tileCache.set(cacheKey, {
      buffer,
      contentType: rawContentType,
      expiresAtMs: nowMs + tileCacheTtlMs,
    });

    return {
      buffer,
      contentType: rawContentType,
      ok: true,
      status: 200,
    };
  } catch {
    return {
      error: 'Could not reach the map tile server.',
      ok: false,
      status: 502,
    };
  } finally {
    clearTimeout(timeout);
  }
}
