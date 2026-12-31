import type { Server } from 'node:http';

import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_FakeClock,
  Shared_ServerSettings,
} from '../../shared.d.ts';

/**
 * Tests - Routes - Office - Office Routes.
 *
 * @since 1.0.0
 */
export type Tests_Routes_Office_OfficeRoutes_Directory = string;

export type Tests_Routes_Office_OfficeRoutes_Clock = Shared_FakeClock;

export type Tests_Routes_Office_OfficeRoutes_Records = Database | undefined;

export type Tests_Routes_Office_OfficeRoutes_Evidence = Database | undefined;

export type Tests_Routes_Office_OfficeRoutes_Config = Shared_ServerSettings;

export type Tests_Routes_Office_OfficeRoutes_Server = Server | undefined;

export type Tests_Routes_Office_OfficeRoutes_BaseUrl = string;

export type Tests_Routes_Office_OfficeRoutes_Address = ReturnType<Server['address']>;

export type Tests_Routes_Office_OfficeRoutes_SetupCode = string;

export type Tests_Routes_Office_OfficeRoutes_Response = Response;

export type Tests_Routes_Office_OfficeRoutes_CookieMap = Record<string, string>;

export type Tests_Routes_Office_OfficeRoutes_HeaderValue = string;

export type Tests_Routes_Office_OfficeRoutes_SetCookieHeaders = string[];

export type Tests_Routes_Office_OfficeRoutes_Index = number;

export type Tests_Routes_Office_OfficeRoutes_Json = Record<string, unknown>;

export type Tests_Routes_OfficeTest_PatchUrl = (value: string | null) => Promise<Response>;

export type Tests_Routes_OfficeTest_Value = string | null;

export type Tests_Routes_OfficeTest_SessionUrl = () => Promise<unknown>;
