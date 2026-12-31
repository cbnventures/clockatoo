import type { Express } from 'express';
import type {
  ZodSafeParseResult,
  ZodType,
} from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Lib_Branding_Buffer,
  Lib_Branding_FilePayload,
  Lib_Branding_SavedLogo,
  Lib_Branding_ValidationResult,
} from '../lib/branding.d.ts';
import type {
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_RequestContext,
  Shared_ServerSettings,
} from '../shared.d.ts';

export type Routes_Branding_LogoQueryInput = {
  v?: string | undefined;
};

export type Routes_Branding_LogoQuerySchema = ZodType<Routes_Branding_LogoQueryInput>;

export type Routes_Branding_Register_App = Express;

export type Routes_Branding_Register_Options = {
  clock: Shared_Clock;
  config: Shared_ServerSettings;
  records: Database | undefined;
};

export type Routes_Branding_Register_Returns = void;

export type Routes_Branding_Register_Records = Database | undefined;

export type Routes_Branding_Register_Context = Shared_RequestContext;

export type Routes_Branding_Register_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_Branding_Register_ActorLabel = string;

export type Routes_Branding_Register_Buffer = Lib_Branding_Buffer;

export type Routes_Branding_Register_SavedLogo = Lib_Branding_SavedLogo;

export type Routes_Branding_Register_ValidationResult = Lib_Branding_ValidationResult;

export type Routes_Branding_Register_LogoFile = Lib_Branding_FilePayload;

export type Routes_Branding_Register_QueryParsed = ZodSafeParseResult<Routes_Branding_LogoQueryInput>;

export type Routes_Branding_Register_String = string;

export type Routes_Branding_Register_MaybeString = string | undefined;
