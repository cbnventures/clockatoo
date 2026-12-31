import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { loadConfig } from '../../../config.js';
import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_Clock,
  Shared_PunchSummary,
} from '../../shared.d.ts';

/**
 * Tests - Routes - Office Map.
 *
 * @since 1.0.0
 */
export type Tests_Routes_OfficeMap_Address = AddressInfo | string | null;

export type Tests_Routes_OfficeMap_BaseUrl = string;

export type Tests_Routes_OfficeMap_Buffer = Buffer;

export type Tests_Routes_OfficeMap_Clock = Shared_Clock;

export type Tests_Routes_OfficeMap_Config = ReturnType<typeof loadConfig>;

export type Tests_Routes_OfficeMap_CookieMap = Record<string, string>;

export type Tests_Routes_OfficeMap_Database = Database | undefined;

export type Tests_Routes_OfficeMap_Directory = string;

export type Tests_Routes_OfficeMap_Number = number;

export type Tests_Routes_OfficeMap_Response = Response;

export type Tests_Routes_OfficeMap_Server = Server | undefined;

export type Tests_Routes_OfficeMap_SetCookieHeaders = string[];

export type Tests_Routes_OfficeMap_String = string;

export type Tests_Routes_OfficeMap_Summary = Shared_PunchSummary | null;

export type Tests_Routes_OfficeMap_User = {
  id: number;
};
