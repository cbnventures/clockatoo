import type { Express } from 'express';
import type { RateLimitRequestHandler } from 'express-rate-limit';
import type {
  z,
  ZodSafeParseResult,
} from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Lib_Checkin_AuthenticatedSession,
  Lib_Checkin_VerifiedSession,
} from '../lib/checkin.d.ts';
import type {
  Shared_AppSettings,
  Shared_Clock,
  Shared_ClockStatus,
  Shared_MatchedOfficeNetwork,
  Shared_NoticeAcknowledgment,
  Shared_PunchOutcome,
  Shared_RequestContext,
  Shared_ResolvedClientAddress,
  Shared_ServerSettings,
  Shared_SetupChecklist,
} from '../shared.d.ts';

/**
 * Routes - Checkin - Schemas.
 *
 * @since 1.0.0
 */
export type Routes_Checkin_ConfigQuerySchema = z.ZodObject<{
  qr: z.ZodOptional<z.ZodString>;
}>;

export type Routes_Checkin_VerifyPinSchema = z.ZodObject<{
  name: z.ZodString;
  pin: z.ZodString;
  qrToken: z.ZodOptional<z.ZodString>;
}>;

export type Routes_Checkin_AcknowledgeNoticeSchema = z.ZodObject<{
  checkinToken: z.ZodString;
  version: z.ZodString;
}>;

export type Routes_Checkin_PunchSchema = z.ZodObject<{
  checkinToken: z.ZodString;
  latitude: z.ZodOptional<z.ZodNumber>;
  locationAccuracyM: z.ZodOptional<z.ZodNumber>;
  locationStatus: z.ZodOptional<z.ZodEnum<{
    blocked: 'blocked';
    captured: 'captured';
    exempt: 'exempt';
    failed: 'failed';
  }>>;
  longitude: z.ZodOptional<z.ZodNumber>;
  missedMealBreak: z.ZodOptional<z.ZodBoolean>;
  photoBase64: z.ZodOptional<z.ZodString>;
  photoStatus: z.ZodOptional<z.ZodEnum<{
    blocked: 'blocked';
    captured: 'captured';
    exempt: 'exempt';
    failed: 'failed';
  }>>;
}>;

/**
 * Routes - Checkin - Register Checkin Routes.
 *
 * @since 1.0.0
 */
export type Routes_Checkin_RegisterCheckinRoutes_App = Express;

export type Routes_Checkin_RegisterCheckinRoutes_Options = {
  clock: Shared_Clock;
  config: Shared_ServerSettings;
  evidence: Database | undefined;
  records: Database | undefined;
};

export type Routes_Checkin_RegisterCheckinRoutes_Returns = void;

export type Routes_Checkin_RegisterCheckinRoutes_Limiter = RateLimitRequestHandler;

export type Routes_Checkin_RegisterCheckinRoutes_Resolved = Shared_ResolvedClientAddress;

export type Routes_Checkin_RegisterCheckinRoutes_ConfigQueryParsed = ZodSafeParseResult<z.infer<Routes_Checkin_ConfigQuerySchema>>;

export type Routes_Checkin_RegisterCheckinRoutes_QrMode = 'rotating' | 'static';

export type Routes_Checkin_RegisterCheckinRoutes_Bool = boolean;

export type Routes_Checkin_RegisterCheckinRoutes_QrParam = string | undefined;

export type Routes_Checkin_RegisterCheckinRoutes_QrCheck = {
  code?: 'qr_expired' | 'qr_required';
  ok: boolean;
};

export type Routes_Checkin_RegisterCheckinRoutes_Records = Database | undefined;

export type Routes_Checkin_RegisterCheckinRoutes_Context = Shared_RequestContext;

export type Routes_Checkin_RegisterCheckinRoutes_Cookies = Record<string, string>;

export type Routes_Checkin_RegisterCheckinRoutes_CsrfToken = string;

export type Routes_Checkin_RegisterCheckinRoutes_Settings = Shared_AppSettings | undefined;

export type Routes_Checkin_RegisterCheckinRoutes_Checklist = Shared_SetupChecklist | undefined;

export type Routes_Checkin_RegisterCheckinRoutes_MatchedNetwork = Shared_MatchedOfficeNetwork | undefined;

export type Routes_Checkin_RegisterCheckinRoutes_FriendlyTimeZone = string | null;

export type Routes_Checkin_RegisterCheckinRoutes_FailedPins = Map<string, number[]>;

export type Routes_Checkin_RegisterCheckinRoutes_RateKey = string;

export type Routes_Checkin_RegisterCheckinRoutes_NowMs = number;

export type Routes_Checkin_RegisterCheckinRoutes_Timestamps = number[];

export type Routes_Checkin_RegisterCheckinRoutes_OldestKey = string | undefined;

export type Routes_Checkin_RegisterCheckinRoutes_VerifyParsed = ZodSafeParseResult<z.infer<Routes_Checkin_VerifyPinSchema>>;

export type Routes_Checkin_RegisterCheckinRoutes_Verified = Lib_Checkin_VerifiedSession | undefined;

export type Routes_Checkin_RegisterCheckinRoutes_AckParsed = ZodSafeParseResult<z.infer<Routes_Checkin_AcknowledgeNoticeSchema>>;

export type Routes_Checkin_RegisterCheckinRoutes_Session = Lib_Checkin_AuthenticatedSession | undefined;

export type Routes_Checkin_RegisterCheckinRoutes_Ack = Shared_NoticeAcknowledgment;

export type Routes_Checkin_RegisterCheckinRoutes_Status = Shared_ClockStatus;

export type Routes_Checkin_RegisterCheckinRoutes_Message = string;

export type Routes_Checkin_RegisterCheckinRoutes_PunchParsed = ZodSafeParseResult<z.infer<Routes_Checkin_PunchSchema>>;

export type Routes_Checkin_RegisterCheckinRoutes_DeviceId = number;

export type Routes_Checkin_RegisterCheckinRoutes_Outcome = Shared_PunchOutcome;

export type Routes_Checkin_RegisterCheckinRoutes_HttpStatus = number;

export type Routes_Checkin_MapTileLimiter = import('express-rate-limit').RateLimitRequestHandler;

export type Routes_Checkin_Records = import('../../lib/database.js').Runner | undefined;

export type Routes_Checkin_Context = import('../shared.js').Shared_RequestContext;

export type Routes_Checkin_Office = import('../shared.js').Shared_OfficeRecord | undefined;

export type Routes_Checkin_Zoom = string | string[] | undefined;

export type Routes_Checkin_TemplateUrl = import('../shared.js').Shared_ServerSettings_MapTilesUrl | undefined;

export type Routes_Checkin_Tile = import('../adapters/map-tiles.js').Adapters_MapTiles_FetchResult;

export type Routes_Checkin_MapCoordinate = number | null;

export type Routes_Checkin_FullPerson = import('../shared.d.ts').Shared_PersonSummary | undefined;

export type Routes_Checkin_Office2 = import('../shared.js').Shared_OfficeRecord;
