import type { Response } from 'express';

/**
 * Lib - HTTP - Build Cookie.
 *
 * @since 1.0.0
 */
export type Lib_Http_BuildCookie_Name = string;

export type Lib_Http_BuildCookie_Value = string;

export type Lib_Http_BuildCookie_Options_HttpOnly = boolean | undefined;

export type Lib_Http_BuildCookie_Options_MaxAgeSeconds = number;

export type Lib_Http_BuildCookie_Options_Secure = boolean;

export type Lib_Http_BuildCookie_Options = {
  httpOnly?: Lib_Http_BuildCookie_Options_HttpOnly;
  maxAgeSeconds: Lib_Http_BuildCookie_Options_MaxAgeSeconds;
  secure: Lib_Http_BuildCookie_Options_Secure;
};

export type Lib_Http_BuildCookie_Returns = string;

export type Lib_Http_BuildCookie_Parts = string[];

/**
 * Lib - HTTP - Clear Cookie.
 *
 * @since 1.0.0
 */
export type Lib_Http_ClearCookie_Name = string;

export type Lib_Http_ClearCookie_Secure = boolean;

export type Lib_Http_ClearCookie_Returns = string;

/**
 * Lib - HTTP - Content Security Policy.
 *
 * @since 1.0.0
 */
export type Lib_Http_ContentSecurityPolicy = string;

/**
 * Lib - HTTP - Cookie Names.
 *
 * @since 1.0.0
 */
export type Lib_Http_CookieNames_Csrf = string;

export type Lib_Http_CookieNames_Device = string;

export type Lib_Http_CookieNames_Display = string;

export type Lib_Http_CookieNames_Staff = string;

export type Lib_Http_CookieNames = {
  csrf: Lib_Http_CookieNames_Csrf;
  device: Lib_Http_CookieNames_Device;
  display: Lib_Http_CookieNames_Display;
  staff: Lib_Http_CookieNames_Staff;
};

/**
 * Lib - HTTP - Get Request Base URL.
 *
 * @since 1.0.0
 */
export type Lib_Http_GetRequestBaseUrl_Context = Lib_Http_RequestOriginContext & {
  publicBaseUrl?: string | undefined;
};

export type Lib_Http_GetRequestBaseUrl_Returns = string;

/**
 * Lib - HTTP - Get Request Host.
 *
 * @since 1.0.0
 */
export type Lib_Http_GetRequestHost_Context = Lib_Http_RequestOriginContext;

export type Lib_Http_GetRequestHost_Returns = string;

export type Lib_Http_GetRequestHost_ForwardedHost = string | undefined;

export type Lib_Http_GetRequestHost_RawHost = string;

export type Lib_Http_GetRequestHost_Trimmed = string;

/**
 * Lib - HTTP - Get Request Origin.
 *
 * @since 1.0.0
 */
export type Lib_Http_GetRequestOrigin_Context = Lib_Http_RequestOriginContext;

export type Lib_Http_GetRequestOrigin_Returns = string;

export type Lib_Http_GetRequestOrigin_Host = string;

/**
 * Lib - HTTP - Get Request Scheme.
 *
 * @since 1.0.0
 */
export type Lib_Http_GetRequestScheme_Context = Lib_Http_RequestOriginContext;

export type Lib_Http_GetRequestScheme_Returns = 'http' | 'https';

export type Lib_Http_GetRequestScheme_ForwardedProto = string | undefined;

export type Lib_Http_GetRequestScheme_First = string;

/**
 * Lib - HTTP - Is Host Character Valid.
 *
 * @since 1.0.0
 */
export type Lib_Http_IsHostCharacterValid_Code = number;

export type Lib_Http_IsHostCharacterValid_Returns = boolean;

/**
 * Lib - HTTP - Is Localhost Host.
 *
 * @since 1.0.0
 */
export type Lib_Http_IsLocalhostHost_Host = string;

export type Lib_Http_IsLocalhostHost_Returns = boolean;

export type Lib_Http_IsLocalhostHost_Lower = string;

export type Lib_Http_IsLocalhostHost_Hostname = string;

export type Lib_Http_IsLocalhostHost_PortIndex = number;

/**
 * Lib - HTTP - Is Valid Csrf.
 *
 * @since 1.0.0
 */
export type Lib_Http_IsValidCsrf_CookieHeader = string | undefined;

export type Lib_Http_IsValidCsrf_HeaderToken = string | undefined;

export type Lib_Http_IsValidCsrf_Returns = boolean;

export type Lib_Http_IsValidCsrf_Cookies = Record<string, string>;

export type Lib_Http_IsValidCsrf_CookieToken = string | undefined;

export type Lib_Http_IsValidCsrf_Left = Buffer;

export type Lib_Http_IsValidCsrf_Right = Buffer;

/**
 * Lib - HTTP - Parse Cookies.
 *
 * @since 1.0.0
 */
export type Lib_Http_ParseCookies_CookieHeader = string | undefined;

export type Lib_Http_ParseCookies_Returns = Record<string, string>;

export type Lib_Http_ParseCookies_Result = Record<string, string>;

export type Lib_Http_ParseCookies_Parts = string[];

export type Lib_Http_ParseCookies_Trimmed = string;

export type Lib_Http_ParseCookies_SeparatorIndex = number;

export type Lib_Http_ParseCookies_Key = string;

export type Lib_Http_ParseCookies_RawValue = string;

/**
 * Lib - HTTP - Permissions Policy.
 *
 * @since 1.0.0
 */
export type Lib_Http_PermissionsPolicy = string;

/**
 * Lib - HTTP - Read Header Text.
 *
 * @since 1.0.0
 */
export type Lib_Http_ReadHeaderText_Headers = Record<string, string | string[] | undefined>;

export type Lib_Http_ReadHeaderText_Name = string;

export type Lib_Http_ReadHeaderText_Returns = string | undefined;

export type Lib_Http_ReadHeaderText_Raw = string | string[] | undefined;

export type Lib_Http_ReadHeaderText_Value = string;

/**
 * Lib - HTTP - Request Origin Context.
 *
 * @since 1.0.0
 */
export type Lib_Http_RequestOriginContext_Headers = Record<string, string | string[] | undefined>;

export type Lib_Http_RequestOriginContext_IsEncrypted = boolean;

export type Lib_Http_RequestOriginContext_ProxyTrusted = boolean;

export type Lib_Http_RequestOriginContext = {
  headers: Lib_Http_RequestOriginContext_Headers;
  isEncrypted: Lib_Http_RequestOriginContext_IsEncrypted;
  proxyTrusted: Lib_Http_RequestOriginContext_ProxyTrusted;
};

/**
 * Lib - HTTP - Send Error.
 *
 * @since 1.0.0
 */
export type Lib_Http_SendError_Response = Response;

export type Lib_Http_SendError_Status = number;

export type Lib_Http_SendError_Code = string;

export type Lib_Http_SendError_Message = string;

export type Lib_Http_SendError_Issue_Field = string;

export type Lib_Http_SendError_Issue_Message = string;

export type Lib_Http_SendError_Issue = {
  field: Lib_Http_SendError_Issue_Field;
  message: Lib_Http_SendError_Issue_Message;
};

export type Lib_Http_SendError_Issues = Lib_Http_SendError_Issue[];

export type Lib_Http_SendError_Returns = void;

/**
 * Lib - HTTP - Verify Same Origin.
 *
 * @since 1.0.0
 */
export type Lib_Http_VerifySameOrigin_Context = Lib_Http_RequestOriginContext;

export type Lib_Http_VerifySameOrigin_Returns = boolean;

export type Lib_Http_VerifySameOrigin_Origin = string | undefined;

export type Lib_Http_VerifySameOrigin_Expected = string;

/**
 * Lib - HTTP - Get Request Hostname.
 *
 * @since 1.0.0
 */
export type Lib_Http_GetRequestHostname_Context = Lib_Http_RequestOriginContext;

export type Lib_Http_GetRequestHostname_Host = string;

export type Lib_Http_GetRequestHostname_PortIndex = number;

export type Lib_Http_GetRequestHostname_Returns = string;

/**
 * Lib - HTTP - Get Webauthn Configuration.
 *
 * @since 1.0.0
 */
export type Lib_Http_GetWebauthnConfiguration_Context = Lib_Http_RequestOriginContext;

export type Lib_Http_GetWebauthnConfiguration_RpName = string;

export type Lib_Http_GetWebauthnConfiguration_Returns = {
  origin: string;
  rpId: string;
  rpName: string;
};

/**
 * Lib - HTTP - Is Passkey Available.
 *
 * @since 1.0.0
 */
export type Lib_Http_IsPasskeyAvailable_Context = Lib_Http_RequestOriginContext;

export type Lib_Http_IsPasskeyAvailable_Hostname = string;

export type Lib_Http_IsPasskeyAvailable_IsIp = boolean;

export type Lib_Http_IsPasskeyAvailable_Scheme = 'http' | 'https';

export type Lib_Http_IsPasskeyAvailable_Returns = boolean;
