import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Express } from 'express';

import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_Clock,
  Shared_ServerSettings,
} from '../../shared.d.ts';

/**
 * Tests - Routes - M5 M6 Privacy System.
 *
 * @since 1.0.0
 */
export type Tests_Routes_M5M6PrivacySystem_Response = Response;

export type Tests_Routes_M5M6PrivacySystem_CookieMap = Record<string, string>;

export type Tests_Routes_M5M6PrivacySystem_SetCookieHeaders = string[];

export type Tests_Routes_M5M6PrivacySystem_HeaderValue = string;

export type Tests_Routes_M5M6PrivacySystem_Index = number;

export type Tests_Routes_M5M6PrivacySystem_Headers = Record<string, string>;

export type Tests_Routes_M5M6PrivacySystem_Directory = string;

export type Tests_Routes_M5M6PrivacySystem_Clock = Shared_Clock;

export type Tests_Routes_M5M6PrivacySystem_Config = Shared_ServerSettings;

export type Tests_Routes_M5M6PrivacySystem_Records = Database | undefined;

export type Tests_Routes_M5M6PrivacySystem_Evidence = Database | undefined;

export type Tests_Routes_M5M6PrivacySystem_App = Express;

export type Tests_Routes_M5M6PrivacySystem_Server = Server | undefined;

export type Tests_Routes_M5M6PrivacySystem_Address = AddressInfo | string | null;

export type Tests_Routes_M5M6PrivacySystem_BaseUrl = string;

export type Tests_Routes_M5M6PrivacySystem_SetupCode = string | undefined;

export type Tests_Routes_M5M6PrivacySystem_Json = Record<string, unknown>;

export type Tests_Routes_M5M6PrivacySystem_JsonList = unknown[];

export type Tests_Routes_M5M6PrivacySystem_Number = number;

export type Tests_Routes_M5M6PrivacySystem_String = string;

export type Tests_Routes_M5M6PrivacySystem_Buffer = ArrayBuffer;

export type Tests_Routes_M5M6PrivacySystem_Files = Record<string, Uint8Array>;
