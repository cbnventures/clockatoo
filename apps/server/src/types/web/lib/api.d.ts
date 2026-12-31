import type {
  Web_Shared_ApiError,
  Web_Shared_ApiResult,
  Web_Shared_DownloadMeta,
  Web_Shared_ErrorIssues,
  Web_Shared_FieldErrorMap,
} from '../shared.d.ts';

/**
 * API - Download File.
 *
 * @since 1.0.0
 */
export type Web_Lib_Api_ApiDownloadFile_Path = string;

export type Web_Lib_Api_ApiDownloadFile_Body = unknown;

export type Web_Lib_Api_ApiDownloadFile_FallbackFileName = string;

export type Web_Lib_Api_ApiDownloadFile_Returns = Promise<Web_Shared_ApiResult<Web_Shared_DownloadMeta>>;

export type Web_Lib_Api_ApiDownloadFile_Headers = Record<string, string>;

export type Web_Lib_Api_ApiDownloadFile_CsrfToken = string;

export type Web_Lib_Api_ApiDownloadFile_Response = Response;

export type Web_Lib_Api_ApiDownloadFile_RawPayload = Record<string, unknown>;

export type Web_Lib_Api_ApiDownloadFile_ErrorObject = Web_Shared_ApiError | undefined;

export type Web_Lib_Api_ApiDownloadFile_HeaderValue = string | null;

export type Web_Lib_Api_ApiDownloadFile_Index = number;

export type Web_Lib_Api_ApiDownloadFile_FileName = string;

export type Web_Lib_Api_ApiDownloadFile_Blob = Blob;

export type Web_Lib_Api_ApiDownloadFile_ObjectUrl = string;

export type Web_Lib_Api_ApiDownloadFile_Anchor = HTMLAnchorElement;

export type Web_Lib_Api_ApiDownloadFile_NumberMaybe = number | null;

export type Web_Lib_Api_ApiDownloadFile_Number = number;

/**
 * API.
 *
 * @since 1.0.0
 */
export type Web_Lib_Api_ApiRequest_Path = string;

export type Web_Lib_Api_ApiRequest_Options_Body = unknown;

export type Web_Lib_Api_ApiRequest_Options_Method = 'DELETE' | 'GET' | 'PATCH' | 'POST';

export type Web_Lib_Api_ApiRequest_Options = {
  body?: Web_Lib_Api_ApiRequest_Options_Body;
  method?: Web_Lib_Api_ApiRequest_Options_Method;
};

export type Web_Lib_Api_ApiRequest_Returns<Data> = Promise<Web_Shared_ApiResult<Data>>;

export type Web_Lib_Api_ApiRequest_Method = string;

export type Web_Lib_Api_ApiRequest_Headers = Record<string, string>;

export type Web_Lib_Api_ApiRequest_RequestInit = RequestInit;

export type Web_Lib_Api_ApiRequest_CsrfToken = string;

export type Web_Lib_Api_ApiRequest_Response = Response;

export type Web_Lib_Api_ApiRequest_RawPayload = Record<string, unknown>;

export type Web_Lib_Api_ApiRequest_ErrorObject = Web_Shared_ApiError | undefined;

/**
 * API - Clear Field Error.
 *
 * @since 1.0.0
 */
export type Web_Lib_Api_ClearFieldError_Map = Web_Shared_FieldErrorMap;

export type Web_Lib_Api_ClearFieldError_Key = string;

export type Web_Lib_Api_ClearFieldError_Next = Web_Shared_FieldErrorMap;

export type Web_Lib_Api_ClearFieldError_Returns = Web_Shared_FieldErrorMap;

/**
 * API.
 *
 * @since 1.0.0
 */
export type Web_Lib_Api_FormatTimeInZone_IsoOrMs = number | string;

export type Web_Lib_Api_FormatTimeInZone_TimeZone = string | null;

export type Web_Lib_Api_FormatTimeInZone_Returns = string;

export type Web_Lib_Api_FormatTimeInZone_Date = Date;

/**
 * API.
 *
 * @since 1.0.0
 */
export type Web_Lib_Api_FormatDurationMinutes_Minutes = number;

export type Web_Lib_Api_FormatDurationMinutes_Returns = string;

export type Web_Lib_Api_FormatDurationMinutes_Hours = number;

export type Web_Lib_Api_FormatDurationMinutes_Remaining = number;

/**
 * API.
 *
 * @since 1.0.0
 */
export type Web_Lib_Api_IssuesToFieldMap_Issues = Web_Shared_ErrorIssues | undefined;

export type Web_Lib_Api_IssuesToFieldMap_Returns = Web_Shared_FieldErrorMap;

export type Web_Lib_Api_IssuesToFieldMap_Map = Web_Shared_FieldErrorMap;

/**
 * API.
 *
 * @since 1.0.0
 */
export type Web_Lib_Api_ReadCsrfToken_Returns = string;

export type Web_Lib_Api_ReadCsrfToken_Parts = string[];

export type Web_Lib_Api_ReadCsrfToken_Trimmed = string;

/**
 * API.
 *
 * @since 1.0.0
 */
export type Web_Lib_Api_SvgToDataUrl_Svg = string;

export type Web_Lib_Api_SvgToDataUrl_Returns = string;
