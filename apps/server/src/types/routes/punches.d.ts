import type { Express } from 'express';
import type { RateLimitRequestHandler } from 'express-rate-limit';
import type {
  ZodSafeParseResult,
  ZodType,
} from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_Clock,
  Shared_ClockStatus,
  Shared_DatabaseRow,
  Shared_PersonRole,
  Shared_PunchOutcome,
  Shared_RequestContext,
  Shared_ResolvedClientAddress,
  Shared_ServerSettings,
} from '../shared.d.ts';

/**
 * Routes - Punches - Submit Punch Input.
 *
 * @since 1.0.0
 */
export type Routes_Punches_SubmitPunchInput_Latitude = number | undefined;

export type Routes_Punches_SubmitPunchInput_LocationAccuracyM = number | undefined;

export type Routes_Punches_SubmitPunchInput_LocationStatus = 'blocked' | 'captured' | 'exempt' | 'failed' | undefined;

export type Routes_Punches_SubmitPunchInput_Longitude = number | undefined;

export type Routes_Punches_SubmitPunchInput_MissedMealBreak = boolean | undefined;

export type Routes_Punches_SubmitPunchInput_PhotoBase64 = string | undefined;

export type Routes_Punches_SubmitPunchInput_PhotoStatus = 'blocked' | 'captured' | 'exempt' | 'failed' | undefined;

export type Routes_Punches_SubmitPunchInput = {
  latitude?: Routes_Punches_SubmitPunchInput_Latitude;
  locationAccuracyM?: Routes_Punches_SubmitPunchInput_LocationAccuracyM;
  locationStatus?: Routes_Punches_SubmitPunchInput_LocationStatus;
  longitude?: Routes_Punches_SubmitPunchInput_Longitude;
  missedMealBreak?: Routes_Punches_SubmitPunchInput_MissedMealBreak;
  photoBase64?: Routes_Punches_SubmitPunchInput_PhotoBase64;
  photoStatus?: Routes_Punches_SubmitPunchInput_PhotoStatus;
};

export type Routes_Punches_SubmitPunchSchema = ZodType<Routes_Punches_SubmitPunchInput>;

/**
 * Routes - Punches - Register Punch Routes.
 *
 * @since 1.0.0
 */
export type Routes_Punches_RegisterPunchRoutes_App = Express;

export type Routes_Punches_RegisterPunchRoutes_Options_Clock = Shared_Clock;

export type Routes_Punches_RegisterPunchRoutes_Options_Config = Shared_ServerSettings;

export type Routes_Punches_RegisterPunchRoutes_Options_Evidence = Database | undefined;

export type Routes_Punches_RegisterPunchRoutes_Options_Records = Database | undefined;

export type Routes_Punches_RegisterPunchRoutes_Options = {
  clock: Routes_Punches_RegisterPunchRoutes_Options_Clock;
  config: Routes_Punches_RegisterPunchRoutes_Options_Config;
  evidence: Routes_Punches_RegisterPunchRoutes_Options_Evidence;
  records: Routes_Punches_RegisterPunchRoutes_Options_Records;
};

export type Routes_Punches_RegisterPunchRoutes_Returns = void;

export type Routes_Punches_RegisterPunchRoutes_Limiter = RateLimitRequestHandler;

export type Routes_Punches_RegisterPunchRoutes_Cookies = Record<string, string>;

export type Routes_Punches_RegisterPunchRoutes_RawToken = string | undefined;

export type Routes_Punches_RegisterPunchRoutes_DeviceRow = Shared_DatabaseRow | undefined;

export type Routes_Punches_RegisterPunchRoutes_Records = Database | undefined;

export type Routes_Punches_RegisterPunchRoutes_Context = Shared_RequestContext;

export type Routes_Punches_RegisterPunchRoutes_Resolved = Shared_ResolvedClientAddress;

export type Routes_Punches_RegisterPunchRoutes_Status = Shared_ClockStatus;

export type Routes_Punches_RegisterPunchRoutes_Parsed = ZodSafeParseResult<Routes_Punches_SubmitPunchInput>;

export type Routes_Punches_RegisterPunchRoutes_Outcome = Shared_PunchOutcome;

export type Routes_Punches_RegisterPunchRoutes_HttpStatus = number;

export type Routes_Punches_RegisterPunchRoutes_PunchId = number | undefined;

export type Routes_Punches_RegisterPunchRoutes_ViewerId = number | undefined;

export type Routes_Punches_RegisterPunchRoutes_ViewerRole = Shared_PersonRole | undefined;

export type Routes_Punches_RegisterPunchRoutes_PhotoResult = Buffer | 'forbidden' | 'not_found';
