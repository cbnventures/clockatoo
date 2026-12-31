import type {
  Express,
  NextFunction,
  Request,
  Response,
} from 'express';

import type { Runner as SharedAddressTracker } from '../lib/client-ip.js';
import type { Runner as Database } from '../lib/database.js';
import type { Runner as Web } from '../routes/web.js';
import type {
  Shared_AddressChangeBanner,
  Shared_AppSettings,
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_NoticeVersion,
  Shared_RequestContext,
  Shared_ResolvedClientAddress,
  Shared_ServerSettings,
  Shared_SetupChecklist,
} from './shared.d.ts';

/**
 * App - Create App.
 *
 * @since 1.0.0
 */
export type App_CreateApp_Dependencies_Clock = Shared_Clock | undefined;

export type App_CreateApp_Dependencies_Config = Shared_ServerSettings | undefined;

export type App_CreateApp_Dependencies_Evidence = Database | undefined;

export type App_CreateApp_Dependencies_Records = Database | undefined;

export type App_CreateApp_Dependencies_WebRoot = string | undefined;

export type App_CreateApp_Dependencies = {
  clock?: App_CreateApp_Dependencies_Clock;
  config?: App_CreateApp_Dependencies_Config;
  evidence?: App_CreateApp_Dependencies_Evidence;
  records?: App_CreateApp_Dependencies_Records;
  webRoot?: App_CreateApp_Dependencies_WebRoot;
};

export type App_CreateApp_Returns = Express;

export type App_CreateApp_App = Express;

export type App_CreateApp_Clock = Shared_Clock;

export type App_CreateApp_Config = Shared_ServerSettings;

export type App_CreateApp_AddressTracker = SharedAddressTracker;

export type App_CreateApp_Web = Web;

export type App_CreateApp_Resolved = Shared_ResolvedClientAddress;

export type App_CreateApp_Scheme = 'http' | 'https';

export type App_CreateApp_Cookies = Record<string, string>;

export type App_CreateApp_CsrfToken = string;

export type App_CreateApp_NeedsFirstAdmin = boolean;

export type App_CreateApp_AdminCountRow = Shared_DatabaseRow | undefined;

export type App_CreateApp_Settings = Shared_AppSettings | undefined;

export type App_CreateApp_SetupChecklist = Shared_SetupChecklist | undefined;

export type App_CreateApp_FriendlyTimeZone = string | null;

export type App_CreateApp_Method = string;

export type App_CreateApp_Records = Database | undefined;

export type App_CreateApp_Evidence = Database | undefined;

export type App_CreateApp_AddressChangeBanner = Shared_AddressChangeBanner | null;

export type App_CreateApp_ActivePersonId = number | undefined;

export type App_CreateApp_LatestNotice = Shared_NoticeVersion | null;

export type App_CreateApp_NoticeAcknowledged = boolean;

export type App_CreateApp_OpenReviewCount = number;

export type App_CreateApp_Notifications = {
  id: string;
  message: string;
  severity: 'error' | 'info' | 'warning';
  targetSection?: string;
  targetView: 'review' | 'settings';
  title: string;
}[];

export type App_CreateApp_RepublishedNotice = Shared_NoticeVersion | undefined;

export type App_CreateApp_RequestContext = Shared_RequestContext;

export type App_CreateApp_RouteOptions = {
  clock: Shared_Clock;
  config: Shared_ServerSettings;
  records: Database | undefined;
};

/**
 * App - Create Health.
 *
 * @since 1.0.0
 */
export type App_CreateHealth_Returns_Status = string;

export type App_CreateHealth_Returns = {
  status: App_CreateHealth_Returns_Status;
};

/**
 * App - Handle Error.
 *
 * @since 1.0.0
 */
export type App_HandleError_Error = unknown;

export type App_HandleError_Request = Request;

export type App_HandleError_Response = Response;

export type App_HandleError_Next = NextFunction;

export type App_HandleError_Returns = void;

export type App_HandleError_ErrorType = unknown;

export type App_HandleError_Status = unknown;

export type App_HandleError_ErrorMessage = string;

/**
 * App - Handle Not Found.
 *
 * @since 1.0.0
 */
export type App_HandleNotFound_Request = Request;

export type App_HandleNotFound_Response = Response;

export type App_HandleNotFound_Returns = void;

/**
 * App - Is Request Encrypted.
 *
 * @since 1.0.0
 */
export type App_IsRequestEncrypted_Request = Request;

export type App_IsRequestEncrypted_Returns = boolean;
