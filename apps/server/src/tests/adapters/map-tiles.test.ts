import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { fetchMapTile } from '../../adapters/map-tiles.js';
import { readAppVersion } from '../../lib/system-jobs.js';

import type {
  Tests_Adapters_MapTiles_CallArgs,
  Tests_Adapters_MapTiles_CallInit,
  Tests_Adapters_MapTiles_FetchMock,
  Tests_Adapters_MapTiles_FetchResult,
} from '../../types/tests/adapters/map-tiles.test.d.ts';

/**
 * Tests - Adapters - Map Tiles - Map Tiles Adapter.
 *
 * Verifies coordinate bounds validation, upstream error handling, content-type
 * and size guards, caching, and dynamic User-Agent version reporting.
 *
 * @since 1.0.0
 */
describe('mapTilesAdapter', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    return;
  });

  it('rejects invalid and out-of-bounds tile coordinates', async () => {
    expect(await fetchMapTile('https://tiles.example/{z}/{x}/{y}.png', -1, 0, 0)).toMatchObject({
      ok: false,
      status: 400,
    });

    expect(await fetchMapTile('https://tiles.example/{z}/{x}/{y}.png', 20, 0, 0)).toMatchObject({
      ok: false,
      status: 400,
    });

    expect(await fetchMapTile('https://tiles.example/{z}/{x}/{y}.png', 1, 2, 0)).toMatchObject({
      ok: false,
      status: 400,
    });

    expect(await fetchMapTile('https://tiles.example/{z}/{x}/{y}.png', 1, 0, -1)).toMatchObject({
      ok: false,
      status: 400,
    });

    return;
  });

  it('handles upstream status, content-length, content-type, empty body, and network errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('bad', { status: 503 })));

    expect(await fetchMapTile('https://tiles.example/err/{z}/{x}/{y}.png', 2, 1, 1)).toMatchObject({
      ok: false,
      status: 502,
    });

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(new Uint8Array([1]), {
      headers: {
        'content-length': String(600 * 1024),
        'content-type': 'image/png',
      },
      status: 200,
    })));

    expect(await fetchMapTile('https://tiles.example/big/{z}/{x}/{y}.png', 2, 1, 1)).toMatchObject({
      ok: false,
      status: 502,
    });

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html></html>', {
      headers: { 'content-type': 'text/html' },
      status: 200,
    })));

    expect(await fetchMapTile('https://tiles.example/html/{z}/{x}/{y}.png', 2, 1, 1)).toMatchObject({
      ok: false,
      status: 502,
    });

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(new Uint8Array(0), {
      headers: { 'content-type': 'image/png' },
      status: 200,
    })));

    expect(await fetchMapTile('https://tiles.example/empty/{z}/{x}/{y}.png', 2, 1, 1)).toMatchObject({
      ok: false,
      status: 502,
    });

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));

    expect(await fetchMapTile('https://tiles.example/down/{z}/{x}/{y}.png', 2, 1, 1)).toMatchObject({
      ok: false,
      status: 502,
    });

    return;
  });

  it('fetches a valid tile with the dynamic app version User-Agent and serves subsequent requests from cache', async () => {
    const fetchMock: Tests_Adapters_MapTiles_FetchMock = vi.fn().mockResolvedValue(new Response(new Uint8Array([
      137,
      80,
      78,
      71,
    ]), {
      headers: { 'content-type': 'image/png; charset=binary' },
      status: 200,
    }));

    vi.stubGlobal('fetch', fetchMock);

    const first: Tests_Adapters_MapTiles_FetchResult = await fetchMapTile('https://tiles.example/ok/{z}/{x}/{y}.png', 3, 2, 1);

    expect(first['ok']).toBe(true);

    expect(first['contentType']).toBe('image/png');

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const firstCall: Tests_Adapters_MapTiles_CallArgs = fetchMock['mock']['calls'][0];
    const callInit: Tests_Adapters_MapTiles_CallInit = (firstCall !== undefined) ? (firstCall[1] as Tests_Adapters_MapTiles_CallInit) : {};

    expect((callInit['headers'] !== undefined) ? callInit['headers']['User-Agent'] : '').toContain(`Clockatoo/${readAppVersion()}`);

    const second: Tests_Adapters_MapTiles_FetchResult = await fetchMapTile('https://tiles.example/ok/{z}/{x}/{y}.png', 3, 2, 1);

    expect(second['ok']).toBe(true);

    expect(fetchMock).toHaveBeenCalledTimes(1);

    return;
  });

  return;
});
