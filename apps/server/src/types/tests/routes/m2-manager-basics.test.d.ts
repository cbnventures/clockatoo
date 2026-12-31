import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_FakeClock,
  Shared_ServerSettings,
} from '../../shared.d.ts';

/**
 * Tests - Routes - M2 Manager Basics.
 *
 * @since 1.0.0
 */
export type Tests_Routes_M2ManagerBasics_Address = AddressInfo | string | null;

export type Tests_Routes_M2ManagerBasics_BaseUrl = string;

export type Tests_Routes_M2ManagerBasics_Clock = Shared_FakeClock;

export type Tests_Routes_M2ManagerBasics_Config = Shared_ServerSettings;

export type Tests_Routes_M2ManagerBasics_CookieMap = Record<string, string>;

export type Tests_Routes_M2ManagerBasics_Directory = string;

export type Tests_Routes_M2ManagerBasics_Evidence = Database | undefined;

export type Tests_Routes_M2ManagerBasics_HeaderValue = string;

export type Tests_Routes_M2ManagerBasics_Index = number;

export type Tests_Routes_M2ManagerBasics_Json = Record<string, unknown>;

export type Tests_Routes_M2ManagerBasics_JsonList = Record<string, unknown>[];

export type Tests_Routes_M2ManagerBasics_Records = Database | undefined;

export type Tests_Routes_M2ManagerBasics_Response = Response;

export type Tests_Routes_M2ManagerBasics_Server = Server | undefined;

export type Tests_Routes_M2ManagerBasics_SetCookieHeaders = string[];

export type Tests_Routes_M2ManagerBasics_SetupCode = string;

export type Tests_Routes_M2ManagerBasics_Url = string;

export type Tests_Routes_M2ManagerBasics_Token = string;

export type Tests_Routes_M2ManagerBasics_Number = number;

export type Tests_Routes_M2ManagerBasics_Headers = Record<string, string>;
