import type { Server } from 'node:http';

import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_FakeClock,
  Shared_ServerSettings,
} from '../../shared.d.ts';

/**
 * Tests - Routes - Notice - Notice Routes.
 *
 * @since 1.0.0
 */
export type Tests_Routes_Notice_NoticeRoutes_Directory = string;

export type Tests_Routes_Notice_NoticeRoutes_Clock = Shared_FakeClock;

export type Tests_Routes_Notice_NoticeRoutes_Records = Database | undefined;

export type Tests_Routes_Notice_NoticeRoutes_Evidence = Database | undefined;

export type Tests_Routes_Notice_NoticeRoutes_Config = Shared_ServerSettings;

export type Tests_Routes_Notice_NoticeRoutes_Server = Server | undefined;

export type Tests_Routes_Notice_NoticeRoutes_BaseUrl = string;

export type Tests_Routes_Notice_NoticeRoutes_Address = ReturnType<Server['address']>;

export type Tests_Routes_Notice_NoticeRoutes_SetupCode = string;

export type Tests_Routes_Notice_NoticeRoutes_Response = Response;

export type Tests_Routes_Notice_NoticeRoutes_CookieMap = Record<string, string>;

export type Tests_Routes_Notice_NoticeRoutes_HeaderValue = string;

export type Tests_Routes_Notice_NoticeRoutes_SetCookieHeaders = string[];

export type Tests_Routes_Notice_NoticeRoutes_Index = number;

export type Tests_Routes_Notice_NoticeRoutes_Json = Record<string, unknown>;

export type Tests_Routes_Notice_NoticeRoutes_JsonList = Tests_Routes_Notice_NoticeRoutes_Json[];
