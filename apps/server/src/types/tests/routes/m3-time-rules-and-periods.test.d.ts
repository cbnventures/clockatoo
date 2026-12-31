import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_FakeClock,
  Shared_ServerSettings,
} from '../../shared.d.ts';

/**
 * Tests - Routes - M3 Time Rules And Periods.
 *
 * @since 1.0.0
 */
export type Tests_Routes_M3TimeRulesAndPeriods_Response = Response;

export type Tests_Routes_M3TimeRulesAndPeriods_CookieMap = Record<string, string>;

export type Tests_Routes_M3TimeRulesAndPeriods_SetCookieHeaders = string[];

export type Tests_Routes_M3TimeRulesAndPeriods_HeaderValue = string;

export type Tests_Routes_M3TimeRulesAndPeriods_Index = number;

export type Tests_Routes_M3TimeRulesAndPeriods_Directory = string;

export type Tests_Routes_M3TimeRulesAndPeriods_Clock = Shared_FakeClock;

export type Tests_Routes_M3TimeRulesAndPeriods_Records = Database | undefined;

export type Tests_Routes_M3TimeRulesAndPeriods_Evidence = Database | undefined;

export type Tests_Routes_M3TimeRulesAndPeriods_Server = Server | undefined;

export type Tests_Routes_M3TimeRulesAndPeriods_BaseUrl = string;

export type Tests_Routes_M3TimeRulesAndPeriods_SetupCode = string;

export type Tests_Routes_M3TimeRulesAndPeriods_Config = Shared_ServerSettings;

export type Tests_Routes_M3TimeRulesAndPeriods_Address = AddressInfo | string | null;

export type Tests_Routes_M3TimeRulesAndPeriods_Headers = Record<string, string>;

export type Tests_Routes_M3TimeRulesAndPeriods_Json = Record<string, unknown>;

export type Tests_Routes_M3TimeRulesAndPeriods_JsonList = Record<string, unknown>[];

export type Tests_Routes_M3TimeRulesAndPeriods_Number = number;

export type Tests_Routes_M3TimeRulesAndPeriods_Token = string;

export type Tests_Routes_M3TimeRulesAndPeriods_Url = string;

export type Tests_Routes_M3TimeRulesAndPeriods_RowMaybe = Record<string, unknown> | undefined;

export type Tests_Routes_M3TimeRulesAndPeriods_HeaderBuilder = (extra?: Tests_Routes_M3TimeRulesAndPeriods_Headers) => Tests_Routes_M3TimeRulesAndPeriods_Headers;
