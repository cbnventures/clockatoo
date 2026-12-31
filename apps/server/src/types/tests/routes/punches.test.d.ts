import type { Server } from 'node:http';

import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_FakeClock,
  Shared_ServerSettings,
} from '../../shared.d.ts';

/**
 * Tests - Routes - Punches - Routes.
 *
 * @since 1.0.0
 */
export type Tests_Routes_Punches_Routes_Directory = string;

export type Tests_Routes_Punches_Routes_Clock = Shared_FakeClock;

export type Tests_Routes_Punches_Routes_Records = Database | undefined;

export type Tests_Routes_Punches_Routes_Evidence = Database | undefined;

export type Tests_Routes_Punches_Routes_Config = Shared_ServerSettings;

export type Tests_Routes_Punches_Routes_Server = Server | undefined;

export type Tests_Routes_Punches_Routes_BaseUrl = string;

export type Tests_Routes_Punches_Routes_Address = ReturnType<Server['address']>;

export type Tests_Routes_Punches_Routes_SetupCode = string;

export type Tests_Routes_Punches_Routes_Response = Response;

export type Tests_Routes_Punches_Routes_CookieMap = Record<string, string>;

export type Tests_Routes_Punches_Routes_HeaderValue = string;

export type Tests_Routes_Punches_Routes_SetCookieHeaders = string[];

export type Tests_Routes_Punches_Routes_Index = number;

export type Tests_Routes_Punches_Routes_Json = Record<string, unknown>;

export type Tests_Routes_Punches_Routes_Buffer = Buffer;

export type Tests_Routes_Punches_Routes_ArrayBuffer = ArrayBuffer;
