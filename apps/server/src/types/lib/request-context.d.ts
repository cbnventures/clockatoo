import type {
  Request,
  Response,
} from 'express';
import type {
  ZodError,
  ZodSafeParseResult,
  ZodType,
} from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AuthenticatedDevice,
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_PersonRole,
  Shared_PersonSummary,
  Shared_RequestContext,
  Shared_ResolvedClientAddress,
  Shared_ServerSettings,
  Shared_ValidationIssues,
} from '../shared.d.ts';

/**
 * Lib - Request Context - Build Request Context.
 *
 * @since 1.0.0
 */
export type Lib_RequestContext_BuildRequestContext_Request = Request;

export type Lib_RequestContext_BuildRequestContext_Options_Clock = Shared_Clock;

export type Lib_RequestContext_BuildRequestContext_Options_Config = Shared_ServerSettings;

export type Lib_RequestContext_BuildRequestContext_Options_Records = Database | undefined;

export type Lib_RequestContext_BuildRequestContext_Options = {
  clock: Lib_RequestContext_BuildRequestContext_Options_Clock;
  config: Lib_RequestContext_BuildRequestContext_Options_Config;
  records: Lib_RequestContext_BuildRequestContext_Options_Records;
};

export type Lib_RequestContext_BuildRequestContext_Returns = Shared_RequestContext;

export type Lib_RequestContext_BuildRequestContext_Resolved = Shared_ResolvedClientAddress;

export type Lib_RequestContext_BuildRequestContext_IsEncrypted = boolean;

export type Lib_RequestContext_BuildRequestContext_Scheme = 'http' | 'https';

export type Lib_RequestContext_BuildRequestContext_Host = string;

export type Lib_RequestContext_BuildRequestContext_BaseUrl = string;

export type Lib_RequestContext_BuildRequestContext_Cookies = Record<string, string>;

export type Lib_RequestContext_BuildRequestContext_Staff = Shared_AuthenticatedStaff | undefined;

export type Lib_RequestContext_BuildRequestContext_Device = Shared_AuthenticatedDevice | undefined;

export type Lib_RequestContext_BuildRequestContext_InsecureHttpBlocked = boolean;

/**
 * Lib - Request Context - Format Zod Issues.
 *
 * @since 1.0.0
 */
export type Lib_RequestContext_FormatZodIssues_Error = ZodError;

export type Lib_RequestContext_FormatZodIssues_Returns = Shared_ValidationIssues;

/**
 * Lib - Request Context - Map Domain Error Status.
 *
 * @since 1.0.0
 */
export type Lib_RequestContext_MapDomainErrorStatus_Message = string;

export type Lib_RequestContext_MapDomainErrorStatus_Returns = 400 | 403 | 404 | 409;

export type Lib_RequestContext_FormatZodIssues_FirstPath = PropertyKey | undefined;

export type Lib_RequestContext_FormatZodIssues_Field = string;

/**
 * Lib - Request Context - Parse Positive Integer ID.
 *
 * @since 1.0.0
 */
export type Lib_RequestContext_ParsePositiveIntegerId_Raw = string | undefined;

export type Lib_RequestContext_ParsePositiveIntegerId_Returns = number | undefined;

export type Lib_RequestContext_ParsePositiveIntegerId_Parsed = number;

/**
 * Lib - Request Context - Parse Safe Query.
 *
 * @since 1.0.0
 */
export type Lib_RequestContext_ParseSafeQuery_RawQuery = unknown;

export type Lib_RequestContext_ParseSafeQuery_Schema<Output> = ZodType<Output>;

export type Lib_RequestContext_ParseSafeQuery_Returns<Output> = ZodSafeParseResult<Output>;

export type Lib_RequestContext_ParseSafeQuery_Flat = Record<string, string>;

export type Lib_RequestContext_ParseSafeQuery_Entries = [string, unknown][];

export type Lib_RequestContext_ParseSafeQuery_Value = unknown;

/**
 * Lib - Request Context - Require Any Session.
 *
 * @since 1.0.0
 */
export type Lib_RequestContext_RequireAnySession_Context = Shared_RequestContext;

export type Lib_RequestContext_RequireAnySession_Response = Response;

export type Lib_RequestContext_RequireAnySession_Returns_Person = Shared_PersonSummary;

export type Lib_RequestContext_RequireAnySession_Returns_Source = 'device' | 'staff';

export type Lib_RequestContext_RequireAnySession_Returns = {
  person: Lib_RequestContext_RequireAnySession_Returns_Person;
  source: Lib_RequestContext_RequireAnySession_Returns_Source;
} | undefined;

/**
 * Lib - Request Context - Require Secure Staff Auth.
 *
 * @since 1.0.0
 */
export type Lib_RequestContext_RequireSecureStaffAuth_Context = Shared_RequestContext;

export type Lib_RequestContext_RequireSecureStaffAuth_Response = Response;

export type Lib_RequestContext_RequireSecureStaffAuth_Returns = boolean;

/**
 * Lib - Request Context - Require Staff Role.
 *
 * @since 1.0.0
 */
export type Lib_RequestContext_RequireStaffRole_Context = Shared_RequestContext;

export type Lib_RequestContext_RequireStaffRole_Response = Response;

export type Lib_RequestContext_RequireStaffRole_AllowedRoles = Shared_PersonRole[];

export type Lib_RequestContext_RequireStaffRole_Returns = Shared_AuthenticatedStaff | undefined;

export type Lib_RequestContext_RequireStaffRole_Staff = Shared_AuthenticatedStaff | undefined;

/**
 * Lib - Request Context - Summarize Device Label.
 *
 * @since 1.0.0
 */
export type Lib_RequestContext_SummarizeDeviceLabel_UserAgent = string | undefined;

export type Lib_RequestContext_SummarizeDeviceLabel_Returns = string;

export type Lib_RequestContext_SummarizeDeviceLabel_Lower = string;

export type Lib_RequestContext_SummarizeDeviceLabel_Platform = string;

export type Lib_RequestContext_SummarizeDeviceLabel_Browser = string;
