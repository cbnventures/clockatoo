import type { Express } from 'express';
import type { RateLimitRequestHandler } from 'express-rate-limit';
import type {
  ZodSafeParseResult,
  ZodType,
} from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type { Lib_RotatingQr_Payload } from '../lib/rotating-qr.d.ts';
import type {
  Shared_AppSettings,
  Shared_Clock,
  Shared_RequestContext,
  Shared_ResolvedClientAddress,
  Shared_ServerSettings,
} from '../shared.d.ts';

/**
 * Routes - Display.
 *
 * @since 1.0.0
 */
export type Routes_Display_AuthorizeInput = {
  token: string;
};

export type Routes_Display_AuthorizeSchema = ZodType<Routes_Display_AuthorizeInput>;

export type Routes_Display_RegisterDisplayRoutes_App = Express;

export type Routes_Display_RegisterDisplayRoutes_Options = {
  clock: Shared_Clock;
  config: Shared_ServerSettings;
  records: Database | undefined;
};

export type Routes_Display_RegisterDisplayRoutes_Returns = void;

export type Routes_Display_RegisterDisplayRoutes_Records = Database | undefined;

export type Routes_Display_RegisterDisplayRoutes_Context = Shared_RequestContext;

export type Routes_Display_RegisterDisplayRoutes_Cookies = Record<string, string>;

export type Routes_Display_RegisterDisplayRoutes_CsrfToken = string;

export type Routes_Display_RegisterDisplayRoutes_AuthorizeParsed = ZodSafeParseResult<Routes_Display_AuthorizeInput>;

export type Routes_Display_RegisterDisplayRoutes_Settings = Shared_AppSettings;

export type Routes_Display_RegisterDisplayRoutes_FriendlyTimeZone = string | null;

export type Routes_Display_RegisterDisplayRoutes_Bool = boolean;

export type Routes_Display_RegisterDisplayRoutes_String = string;

export type Routes_Display_RegisterDisplayRoutes_Limiter = RateLimitRequestHandler;

export type Routes_Display_RegisterDisplayRoutes_Resolved = Shared_ResolvedClientAddress;

export type Routes_Display_RegisterDisplayRoutes_QrPayload = Lib_RotatingQr_Payload;
