import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Unzipped } from 'fflate';

import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_FakeClock,
  Shared_ServerSettings,
} from '../../shared.d.ts';

/**
 * Tests - Routes - M4 Exports.
 *
 * @since 1.0.0
 */
export type Tests_Routes_M4Exports_Response = Response;

export type Tests_Routes_M4Exports_CookieMap = Record<string, string>;

export type Tests_Routes_M4Exports_SetCookieHeaders = string[];

export type Tests_Routes_M4Exports_HeaderValue = string;

export type Tests_Routes_M4Exports_Index = number;

export type Tests_Routes_M4Exports_Directory = string;

export type Tests_Routes_M4Exports_Clock = Shared_FakeClock;

export type Tests_Routes_M4Exports_Records = Database | undefined;

export type Tests_Routes_M4Exports_Evidence = Database | undefined;

export type Tests_Routes_M4Exports_Server = Server | undefined;

export type Tests_Routes_M4Exports_BaseUrl = string;

export type Tests_Routes_M4Exports_SetupCode = string;

export type Tests_Routes_M4Exports_Config = Shared_ServerSettings;

export type Tests_Routes_M4Exports_Address = AddressInfo | string | null;

export type Tests_Routes_M4Exports_HeaderBuilder = (cookies: Tests_Routes_M4Exports_CookieMap, includeCsrf: boolean) => Record<string, string>;

export type Tests_Routes_M4Exports_Headers = Record<string, string>;

export type Tests_Routes_M4Exports_Json = Record<string, unknown>;

export type Tests_Routes_M4Exports_JsonList = Record<string, unknown>[];

export type Tests_Routes_M4Exports_Number = number;

export type Tests_Routes_M4Exports_String = string;

export type Tests_Routes_M4Exports_Buffer = Buffer;

export type Tests_Routes_M4Exports_Files = Unzipped;

export type Tests_Routes_M4Exports_Url = URL;

export type Tests_Routes_M4Exports_Token = string;

export type Tests_Routes_M4Exports_Rows = Record<string, unknown>[];
