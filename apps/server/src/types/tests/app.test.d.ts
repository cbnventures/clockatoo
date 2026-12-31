import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_FakeClock,
  Shared_ServerSettings,
} from '../shared.d.ts';

/**
 * Tests - App - Create App.
 *
 * @since 1.0.0
 */
export type Tests_App_CreateApp_Directory = string;

export type Tests_App_CreateApp_Records = Database | undefined;

export type Tests_App_CreateApp_Evidence = Database | undefined;

export type Tests_App_CreateApp_Server = Server | undefined;

export type Tests_App_CreateApp_BaseUrl = string;

export type Tests_App_CreateApp_Clock = Shared_FakeClock;

export type Tests_App_CreateApp_Config = Shared_ServerSettings;

export type Tests_App_CreateApp_Address = AddressInfo | string | null;

/**
 * Tests - App - Create App - Answers The Health Check With Its Status Only.
 *
 * @since 1.0.0
 */
export type Tests_App_CreateApp_AnswersTheHealthCheckWithItsStatusOnly_Response = Response;

export type Tests_App_CreateApp_AnswersTheHealthCheckWithItsStatusOnly_Body = Record<string, unknown>;

/**
 * Tests - App - Create App - Bootstrap Returns Session State And Issues Csrf Cookie.
 *
 * @since 1.0.0
 */
export type Tests_App_CreateApp_BootstrapReturnsSessionStateAndIssuesCsrfCookie_Response = Response;

export type Tests_App_CreateApp_BootstrapReturnsSessionStateAndIssuesCsrfCookie_Body = Record<string, unknown>;

export type Tests_App_CreateApp_BootstrapReturnsSessionStateAndIssuesCsrfCookie_SetCookie = string;

/**
 * Tests - App - Create App - Hides The Framework Header.
 *
 * @since 1.0.0
 */
export type Tests_App_CreateApp_HidesTheFrameworkHeader_Response = Response;

/**
 * Tests - App - Create App - Rejects Mutating Api Requests Without Same Origin And Csrf.
 *
 * @since 1.0.0
 */
export type Tests_App_CreateApp_RejectsMutatingApiRequestsWithoutSameOriginAndCsrf_WrongOrigin = Response;

export type Tests_App_CreateApp_RejectsMutatingApiRequestsWithoutSameOriginAndCsrf_NoCsrf = Response;

/**
 * Tests - App - Create App - Returns Json 404 For Unknown Api Routes.
 *
 * @since 1.0.0
 */
export type Tests_App_CreateApp_ReturnsJson404ForUnknownApiRoutes_Response = Response;

export type Tests_App_CreateApp_ReturnsJson404ForUnknownApiRoutes_Body_Error_Code = string;

export type Tests_App_CreateApp_ReturnsJson404ForUnknownApiRoutes_Body_Error = {
  code: Tests_App_CreateApp_ReturnsJson404ForUnknownApiRoutes_Body_Error_Code;
};

export type Tests_App_CreateApp_ReturnsJson404ForUnknownApiRoutes_Body = {
  error: Tests_App_CreateApp_ReturnsJson404ForUnknownApiRoutes_Body_Error;
};

/**
 * Tests - App - Create App - Sends Strict Security Headers And Hsts Only Over Trusted Https.
 *
 * @since 1.0.0
 */
export type Tests_App_CreateApp_SendsStrictSecurityHeadersAndHstsOnlyOverTrustedHttps_DirectResponse = Response;

export type Tests_App_CreateApp_SendsStrictSecurityHeadersAndHstsOnlyOverTrustedHttps_HttpsResponse = Response;

/**
 * Tests - App - Create App - Serves Built Html With No Store And Strict Csp.
 *
 * @since 1.0.0
 */
export type Tests_App_CreateApp_ServesBuiltHtmlWithNoStoreAndStrictCsp_Response = Response;

export type Tests_App_CreateApp_ServesBuiltHtmlWithNoStoreAndStrictCsp_Html = string;
