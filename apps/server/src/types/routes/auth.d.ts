import type { Express } from 'express';
import type { RateLimitRequestHandler } from 'express-rate-limit';
import type {
  z,
  ZodSafeParseResult,
  ZodType,
} from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type { Lib_Auth_CreateStaffSession_Returns } from '../lib/auth.d.ts';
import type {
  Lib_Http_GetWebauthnConfiguration_Returns,
  Lib_Http_RequestOriginContext,
} from '../lib/http.d.ts';
import type {
  Lib_Passkeys_CreatePasskeyAuthenticationOptions_Returns,
  Lib_Passkeys_StoredPasskey,
  Lib_Passkeys_VerifyPasskeyAuthentication_Returns,
} from '../lib/passkeys.d.ts';
import type { Lib_Security_WebauthnCeremony } from '../lib/security.d.ts';
import type {
  Shared_AppSettings,
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_PhoneSignInResult,
  Shared_RequestContext,
  Shared_ResolvedClientAddress,
  Shared_ServerSettings,
  Shared_StaffSignInResult,
  Shared_UserSummary,
} from '../shared.d.ts';

/**
 * Routes - Auth - First Admin Input.
 *
 * @since 1.0.0
 */
export type Routes_Auth_FirstAdminInput_DisplayName = string | undefined;

export type Routes_Auth_FirstAdminInput_FirstName = string | undefined;

export type Routes_Auth_FirstAdminInput_LastName = string | undefined;

export type Routes_Auth_FirstAdminInput_Password = string;

export type Routes_Auth_FirstAdminInput_SetupCode = string;

export type Routes_Auth_FirstAdminInput_SignInName = string;

export type Routes_Auth_FirstAdminInput = {
  displayName?: Routes_Auth_FirstAdminInput_DisplayName;
  firstName?: Routes_Auth_FirstAdminInput_FirstName;
  lastName?: Routes_Auth_FirstAdminInput_LastName;
  password: Routes_Auth_FirstAdminInput_Password;
  setupCode: Routes_Auth_FirstAdminInput_SetupCode;
  signInName: Routes_Auth_FirstAdminInput_SignInName;
};

export type Routes_Auth_FirstAdminSchema = ZodType<Routes_Auth_FirstAdminInput>;

/**
 * Routes - Auth - Pair Own Device Input.
 *
 * @since 1.0.0
 */
export type Routes_Auth_PairOwnDeviceInput_Label = string | undefined;

export type Routes_Auth_PairOwnDeviceInput = {
  label?: Routes_Auth_PairOwnDeviceInput_Label;
};

export type Routes_Auth_PairOwnDeviceSchema = ZodType<Routes_Auth_PairOwnDeviceInput>;

/**
 * Routes - Auth - Phone Sign In Input.
 *
 * @since 1.0.0
 */
export type Routes_Auth_PhoneSignInInput_Label = string | undefined;

export type Routes_Auth_PhoneSignInInput_Token = string;

export type Routes_Auth_PhoneSignInInput = {
  label?: Routes_Auth_PhoneSignInInput_Label;
  token: Routes_Auth_PhoneSignInInput_Token;
};

export type Routes_Auth_PhoneSignInSchema = ZodType<Routes_Auth_PhoneSignInInput>;

/**
 * Routes - Auth - Set Password Input.
 *
 * @since 1.0.0
 */
export type Routes_Auth_SetPasswordInput_Password = string;

export type Routes_Auth_SetPasswordInput_SignInName = string | undefined;

export type Routes_Auth_SetPasswordInput_Token = string;

export type Routes_Auth_SetPasswordInput = {
  password: Routes_Auth_SetPasswordInput_Password;
  signInName?: Routes_Auth_SetPasswordInput_SignInName;
  token: Routes_Auth_SetPasswordInput_Token;
};

export type Routes_Auth_SetPasswordSchema = ZodType<Routes_Auth_SetPasswordInput>;

/**
 * Routes - Auth - Sign In Input.
 *
 * @since 1.0.0
 */
export type Routes_Auth_SignInInput_Password = string;

export type Routes_Auth_SignInInput_SignInName = string;

export type Routes_Auth_SignInInput = {
  password: Routes_Auth_SignInInput_Password;
  signInName: Routes_Auth_SignInInput_SignInName;
};

export type Routes_Auth_SignInSchema = ZodType<Routes_Auth_SignInInput>;

/**
 * Routes - Auth - Register Auth Routes.
 *
 * @since 1.0.0
 */
export type Routes_Auth_RegisterAuthRoutes_App = Express;

export type Routes_Auth_RegisterAuthRoutes_Options_Clock = Shared_Clock;

export type Routes_Auth_RegisterAuthRoutes_Options_Config = Shared_ServerSettings;

export type Routes_Auth_RegisterAuthRoutes_Options_Records = Database | undefined;

export type Routes_Auth_RegisterAuthRoutes_Options = {
  clock: Routes_Auth_RegisterAuthRoutes_Options_Clock;
  config: Routes_Auth_RegisterAuthRoutes_Options_Config;
  records: Routes_Auth_RegisterAuthRoutes_Options_Records;
};

export type Routes_Auth_RegisterAuthRoutes_Returns = void;

export type Routes_Auth_RegisterAuthRoutes_Limiter = RateLimitRequestHandler;

export type Routes_Auth_RegisterAuthRoutes_Resolved = Shared_ResolvedClientAddress;

export type Routes_Auth_RegisterAuthRoutes_Context = Shared_RequestContext;

export type Routes_Auth_RegisterAuthRoutes_FirstAdminParsed = ZodSafeParseResult<Routes_Auth_FirstAdminInput>;

export type Routes_Auth_RegisterAuthRoutes_SignInParsed = ZodSafeParseResult<Routes_Auth_SignInInput>;

export type Routes_Auth_RegisterAuthRoutes_SetPasswordParsed = ZodSafeParseResult<Routes_Auth_SetPasswordInput>;

export type Routes_Auth_RegisterAuthRoutes_PhoneSignInParsed = ZodSafeParseResult<Routes_Auth_PhoneSignInInput>;

export type Routes_Auth_RegisterAuthRoutes_PairOwnDeviceParsed = ZodSafeParseResult<Routes_Auth_PairOwnDeviceInput>;

export type Routes_Auth_RegisterAuthRoutes_StaffResult = Shared_StaffSignInResult;

export type Routes_Auth_RegisterAuthRoutes_PhoneResult = Shared_PhoneSignInResult;

export type Routes_Auth_RegisterAuthRoutes_Settings = Shared_AppSettings;

export type Routes_Auth_RegisterAuthRoutes_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_Auth_RegisterAuthRoutes_Message = string;

export type Routes_Auth_RegisterAuthRoutes_Label = string;

export type Routes_Auth_RegisterAuthRoutes_Records = Database | undefined;

export type Routes_Auth_RegisterAuthRoutes_FailedSignIns = Map<string, number[]>;

export type Routes_Auth_RegisterAuthRoutes_AccountKey = string;

export type Routes_Auth_RegisterAuthRoutes_NowMs = number;

export type Routes_Auth_RegisterAuthRoutes_Timestamps = number[];

export type Routes_Auth_RegisterAuthRoutes_OldestKey = string | undefined;

export type Routes_Auth_SecondFactorSchema = z.ZodObject<{
  challengeId: z.ZodString;
  code: z.ZodString;
}>;

export type Routes_Auth_PasskeyLoginVerifySchema = z.ZodObject<{
  ceremonyId: z.ZodString;
  credential: z.ZodObject<{
    authenticatorAttachment: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    clientExtensionResults: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    id: z.ZodString;
    rawId: z.ZodString;
    response: z.ZodObject<{
      authenticatorData: z.ZodString;
      clientDataJSON: z.ZodString;
      signature: z.ZodString;
      userHandle: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }>;
    type: z.ZodLiteral<'public-key'>;
  }>;
}>;

export type Routes_Auth_RegisterAuthRoutes_ChallengeId = string;

export type Routes_Auth_RegisterAuthRoutes_PersonId = number | undefined;

export type Routes_Auth_RegisterAuthRoutes_Person = Shared_UserSummary | undefined;

export type Routes_Auth_RegisterAuthRoutes_Session = Lib_Auth_CreateStaffSession_Returns;

export type Routes_Auth_RegisterAuthRoutes_OriginContext = Lib_Http_RequestOriginContext;

export type Routes_Auth_RegisterAuthRoutes_Configuration = Lib_Http_GetWebauthnConfiguration_Returns;

export type Routes_Auth_RegisterAuthRoutes_PasskeyOptions = Awaited<Lib_Passkeys_CreatePasskeyAuthenticationOptions_Returns>;

export type Routes_Auth_RegisterAuthRoutes_CeremonyId = string;

export type Routes_Auth_RegisterAuthRoutes_Ceremony = Lib_Security_WebauthnCeremony | undefined;

export type Routes_Auth_RegisterAuthRoutes_Passkey = Lib_Passkeys_StoredPasskey | undefined;

export type Routes_Auth_RegisterAuthRoutes_Verification = Awaited<Lib_Passkeys_VerifyPasskeyAuthentication_Returns>;

export type Routes_Auth_RegisterAuthRoutes_SecondFactorParsed = ZodSafeParseResult<z.infer<Routes_Auth_SecondFactorSchema>>;

export type Routes_Auth_RegisterAuthRoutes_PasskeyLoginParsed = ZodSafeParseResult<z.infer<Routes_Auth_PasskeyLoginVerifySchema>>;
