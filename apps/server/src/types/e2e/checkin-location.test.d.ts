import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Page } from '@playwright/test';

import type { createFakeClock } from '../../lib/clock.js';
import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_ActorContext,
  Shared_DatabaseRow,
} from '../shared.d.ts';

/**
 * E2e - Checkin Location.
 *
 * @since 1.0.0
 */
export type E2e_CheckinLocation_ActorContext = Shared_ActorContext;

export type E2e_CheckinLocation_Address = AddressInfo | string | null;

export type E2e_CheckinLocation_BaseUrl = string;

export type E2e_CheckinLocation_Canvas = HTMLCanvasElement;

export type E2e_CheckinLocation_CanvasContext = CanvasRenderingContext2D | null;

export type E2e_CheckinLocation_Clock = ReturnType<typeof createFakeClock>;

export type E2e_CheckinLocation_Database = Database;

export type E2e_CheckinLocation_Directory = string;

export type E2e_CheckinLocation_FakeGeolocation = {
  getCurrentPosition: (
    success: E2e_CheckinLocation_GeoSuccess,
    error: E2e_CheckinLocation_GeoError,
  ) => void;
};

export type E2e_CheckinLocation_FakeStreamFn = () => MediaStream;

export type E2e_CheckinLocation_GeoError = (error: {
  code: number;
  message: string;
}) => void;

export type E2e_CheckinLocation_GeoMode = 'blocked' | 'captured' | 'failed';

export type E2e_CheckinLocation_GeoSuccess = (position: {
  coords: {
    accuracy: number;
    latitude: number;
    longitude: number;
  };
}) => void;

export type E2e_CheckinLocation_Number = number;

export type E2e_CheckinLocation_NumberAsync = Promise<number>;

export type E2e_CheckinLocation_Page = Page;

export type E2e_CheckinLocation_Person = {
  id: number;
};

export type E2e_CheckinLocation_PunchPayload = {
  latitude?: number;
  locationAccuracyM?: number;
  locationStatus?: string;
  longitude?: number;
  photoStatus?: string;
};

export type E2e_CheckinLocation_PunchPayloads = E2e_CheckinLocation_PunchPayload[];

export type E2e_CheckinLocation_PunchRow = Shared_DatabaseRow | undefined;

export type E2e_CheckinLocation_ReviewRow = Shared_DatabaseRow | undefined;

export type E2e_CheckinLocation_Server = Server | undefined;

export type E2e_CheckinLocation_String = string;

export type E2e_CheckinLocation_VoidAsync = Promise<void>;

export type E2e_CheckinLocationTest_TileImage = Buffer<ArrayBufferLike>;

export type E2e_CheckinLocationTest_TileAddress = string | import('node:net').AddressInfo | null;

export type E2e_CheckinLocationTest_MapBlobUrls = Set<string>;

export type E2e_CheckinLocationTest_CreateUrl = (obj: Blob | MediaSource) => string;

export type E2e_CheckinLocationTest_RevokeUrl = (url: string) => void;

export type E2e_CheckinLocationTest_Stream = MediaStream;

export type E2e_CheckinLocationTest_TileResponse = Promise<import('playwright-core').Response>;

export type E2e_CheckinLocationTest_FirstTile = import('playwright-core').Response;

export type E2e_CheckinLocationTest_TileRequestHeaders = {
  [key: string]: string;
};

export type E2e_CheckinLocationTest_Map = {
  x: number;
  y: number;
  width: number;
  height: number;
} | null;
