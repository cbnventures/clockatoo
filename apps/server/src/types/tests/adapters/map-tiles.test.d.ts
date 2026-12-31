import type { Mock } from 'vitest';

import type { Adapters_MapTiles_FetchResult } from '../../adapters/map-tiles.d.ts';

/**
 * Tests - Adapters - Map Tiles.
 *
 * @since 1.0.0
 */
export type Tests_Adapters_MapTiles_FetchMock = Mock;

export type Tests_Adapters_MapTiles_FetchResult = Adapters_MapTiles_FetchResult;

export type Tests_Adapters_MapTiles_CallArgs = unknown[] | undefined;

export type Tests_Adapters_MapTiles_CallInit = {
  headers?: Record<string, string>;
};
