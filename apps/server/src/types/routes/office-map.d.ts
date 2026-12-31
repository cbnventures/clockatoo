import type { Express } from 'express';
import type { RateLimitRequestHandler } from 'express-rate-limit';
import type {
  ZodSafeParseResult,
  ZodType,
} from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_RequestContext,
  Shared_ResolvedClientAddress,
  Shared_ServerSettings,
} from '../shared.d.ts';

export type Routes_OfficeMap_GeocodeInput = {
  q: string;
};

export type Routes_OfficeMap_GeocodeSchema = ZodType<Routes_OfficeMap_GeocodeInput>;

export type Routes_OfficeMap_Register_App = Express;

export type Routes_OfficeMap_Register_Options = {
  clock: Shared_Clock;
  config: Shared_ServerSettings;
  records: Database | undefined;
};

export type Routes_OfficeMap_Register_Returns = void;

export type Routes_OfficeMap_Register_Limiter = RateLimitRequestHandler;

export type Routes_OfficeMap_Register_Resolved = Shared_ResolvedClientAddress;

export type Routes_OfficeMap_Register_Context = Shared_RequestContext;

export type Routes_OfficeMap_Register_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_OfficeMap_Register_NullableString = string | null;

export type Routes_OfficeMap_Register_Number = number;

export type Routes_OfficeMap_Register_GeocodeParsed = ZodSafeParseResult<Routes_OfficeMap_GeocodeInput>;
