import type { Express } from 'express';
import type { RateLimitRequestHandler } from 'express-rate-limit';
import type {
  z,
  ZodSafeParseResult,
} from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Lib_Http_GetWebauthnConfiguration_Returns,
  Lib_Http_RequestOriginContext,
} from '../lib/http.d.ts';
import type {
  Lib_Passkeys_CreatePasskeyRegistrationOptions_Returns,
  Lib_Passkeys_VerifiedRegistration,
} from '../lib/passkeys.d.ts';
import type {
  Lib_Security_PasskeySummary,
  Lib_Security_WebauthnCeremony,
} from '../lib/security.d.ts';
import type {
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_RequestContext,
  Shared_ResolvedClientAddress,
  Shared_ServerSettings,
} from '../shared.d.ts';

/**
 * Routes - Security - Schemas.
 *
 * @since 1.0.0
 */
export type Routes_Security_PasswordChangeSchema = z.ZodObject<{
  currentPassword: z.ZodString;
  newPassword: z.ZodString;
}>;

export type Routes_Security_UsernameChangeSchema = z.ZodObject<{
  password: z.ZodString;
  username: z.ZodString;
}>;

export type Routes_Security_PasswordConfirmationSchema = z.ZodObject<{
  password: z.ZodString;
}>;

export type Routes_Security_TotpEnableSchema = z.ZodObject<{
  code: z.ZodString;
}>;

export type Routes_Security_PasskeyRegisterStartSchema = z.ZodObject<{
  name: z.ZodString;
  password: z.ZodString;
}>;

export type Routes_Security_PasskeyRegisterVerifySchema = z.ZodObject<{
  ceremonyId: z.ZodString;
  credential: z.ZodObject<{
    authenticatorAttachment: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    clientExtensionResults: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    id: z.ZodString;
    rawId: z.ZodString;
    response: z.ZodObject<{
      attestationObject: z.ZodString;
      clientDataJSON: z.ZodString;
      transports: z.ZodOptional<z.ZodArray<z.ZodString>>;
    }>;
    type: z.ZodLiteral<'public-key'>;
  }>;
}>;

export type Routes_Security_PasskeyIdSchema = z.ZodString;

/**
 * Routes - Security - Register Security Routes.
 *
 * @since 1.0.0
 */
export type Routes_Security_RegisterSecurityRoutes_App = Express;

export type Routes_Security_RegisterSecurityRoutes_Options = {
  clock: Shared_Clock;
  config: Shared_ServerSettings;
  records: Database | undefined;
};

export type Routes_Security_RegisterSecurityRoutes_Returns = void;

export type Routes_Security_RegisterSecurityRoutes_Limiter = RateLimitRequestHandler;

export type Routes_Security_RegisterSecurityRoutes_Resolved = Shared_ResolvedClientAddress;

export type Routes_Security_RegisterSecurityRoutes_Records = Database | undefined;

export type Routes_Security_RegisterSecurityRoutes_Context = Shared_RequestContext;

export type Routes_Security_RegisterSecurityRoutes_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_Security_RegisterSecurityRoutes_OriginContext = Lib_Http_RequestOriginContext;

export type Routes_Security_RegisterSecurityRoutes_Message = string;

export type Routes_Security_RegisterSecurityRoutes_ValidPassword = boolean;

export type Routes_Security_RegisterSecurityRoutes_Secret = string;

export type Routes_Security_RegisterSecurityRoutes_Uri = string;

export type Routes_Security_RegisterSecurityRoutes_QrCode = string;

export type Routes_Security_RegisterSecurityRoutes_ExpiresAt = string;

export type Routes_Security_RegisterSecurityRoutes_MatchedStep = number | undefined;

export type Routes_Security_RegisterSecurityRoutes_RecoveryCodes = string[] | undefined;

export type Routes_Security_RegisterSecurityRoutes_Result = 'conflict' | 'created' | 'disabled' | 'not-found' | 'removed';

export type Routes_Security_RegisterSecurityRoutes_Configuration = Lib_Http_GetWebauthnConfiguration_Returns;

export type Routes_Security_RegisterSecurityRoutes_PasskeyOptions = Awaited<Lib_Passkeys_CreatePasskeyRegistrationOptions_Returns>;

export type Routes_Security_RegisterSecurityRoutes_CeremonyId = string;

export type Routes_Security_RegisterSecurityRoutes_Ceremony = Lib_Security_WebauthnCeremony | undefined;

export type Routes_Security_RegisterSecurityRoutes_Credential = Lib_Passkeys_VerifiedRegistration | undefined;

export type Routes_Security_RegisterSecurityRoutes_Passkey = Lib_Security_PasskeySummary | undefined;

export type Routes_Security_RegisterSecurityRoutes_PasskeyId = string | undefined;

export type Routes_Security_RegisterSecurityRoutes_PendingSecret = string | undefined;

export type Routes_Security_RegisterSecurityRoutes_PasswordChangeParsed = ZodSafeParseResult<z.infer<Routes_Security_PasswordChangeSchema>>;

export type Routes_Security_RegisterSecurityRoutes_UsernameChangeParsed = ZodSafeParseResult<z.infer<Routes_Security_UsernameChangeSchema>>;

export type Routes_Security_RegisterSecurityRoutes_PasswordConfirmParsed = ZodSafeParseResult<z.infer<Routes_Security_PasswordConfirmationSchema>>;

export type Routes_Security_RegisterSecurityRoutes_TotpEnableParsed = ZodSafeParseResult<z.infer<Routes_Security_TotpEnableSchema>>;

export type Routes_Security_RegisterSecurityRoutes_PasskeyStartParsed = ZodSafeParseResult<z.infer<Routes_Security_PasskeyRegisterStartSchema>>;

export type Routes_Security_RegisterSecurityRoutes_PasskeyVerifyParsed = ZodSafeParseResult<z.infer<Routes_Security_PasskeyRegisterVerifySchema>>;
