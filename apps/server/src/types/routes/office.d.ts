import type { Express } from 'express';
import type { RateLimitRequestHandler } from 'express-rate-limit';
import type {
  ZodSafeParseResult,
  ZodType,
} from 'zod';

import type { Runner as SharedAddressTracker } from '../../lib/client-ip.js';
import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AddressChangeBanner,
  Shared_AppSettings,
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_GeoPoint,
  Shared_MatchedOfficeNetwork,
  Shared_OfficeGeofenceMode,
  Shared_OfficeNetwork,
  Shared_OfficeOverview,
  Shared_OfficeRecord,
  Shared_QrPosterInfo,
  Shared_RequestContext,
  Shared_ResolvedClientAddress,
  Shared_SaveCurrentNetworkResult,
  Shared_ServerSettings,
  Shared_SetupChecklist,
  Shared_SharedAddressWarning,
} from '../shared.d.ts';

/**
 * Routes - Office - Add Network Input.
 *
 * @since 1.0.0
 */
export type Routes_Office_AddNetworkInput_Cidr = string;

export type Routes_Office_AddNetworkInput_Name = string;

export type Routes_Office_AddNetworkInput = {
  cidr: Routes_Office_AddNetworkInput_Cidr;
  name: Routes_Office_AddNetworkInput_Name;
};

export type Routes_Office_AddNetworkSchema = ZodType<Routes_Office_AddNetworkInput>;

/**
 * Routes - Office - Format Mode Label.
 *
 * @since 1.0.0
 */
export type Routes_Office_FormatModeLabel_Mode = 'direct' | 'trusted_proxy' | 'tunnel';

export type Routes_Office_FormatModeLabel_Returns = string;

/**
 * Routes - Office - Location Input.
 *
 * @since 1.0.0
 */
export type Routes_Office_LocationInput_GeofenceMode = Shared_OfficeGeofenceMode | undefined;

export type Routes_Office_LocationInput_GeofencePolygon = Shared_GeoPoint[] | null | undefined;

export type Routes_Office_LocationInput_Latitude = number | null;

export type Routes_Office_LocationInput_Longitude = number | null;

export type Routes_Office_LocationInput_Name = string | undefined;

export type Routes_Office_LocationInput_RadiusM = number;

export type Routes_Office_LocationInput = {
  geofenceMode?: Routes_Office_LocationInput_GeofenceMode;
  geofencePolygon?: Routes_Office_LocationInput_GeofencePolygon;
  latitude: Routes_Office_LocationInput_Latitude;
  longitude: Routes_Office_LocationInput_Longitude;
  name?: Routes_Office_LocationInput_Name;
  radiusM: Routes_Office_LocationInput_RadiusM;
};

export type Routes_Office_LocationSchema = ZodType<Routes_Office_LocationInput>;

export type Routes_Office_GeocodeQueryInput = {
  q: string;
};

export type Routes_Office_GeocodeQuerySchema = ZodType<Routes_Office_GeocodeQueryInput>;

export type Routes_Office_RegisterOfficeRoutes_Limiter = RateLimitRequestHandler;

export type Routes_Office_RegisterOfficeRoutes_Resolved = Shared_ResolvedClientAddress;

export type Routes_Office_RegisterOfficeRoutes_GeocodeParsed = ZodSafeParseResult<Routes_Office_GeocodeQueryInput>;

export type Routes_Office_RegisterOfficeRoutes_NullableString = string | null;

export type Routes_Office_RegisterOfficeRoutes_Number = number;

/**
 * Routes - Office - Save Current Input.
 *
 * @since 1.0.0
 */
export type Routes_Office_SaveCurrentInput_Name = string | undefined;

export type Routes_Office_SaveCurrentInput = {
  name?: Routes_Office_SaveCurrentInput_Name;
};

export type Routes_Office_SaveCurrentSchema = ZodType<Routes_Office_SaveCurrentInput>;

/**
 * Routes - Office - Settings Patch Schema.
 *
 * @since 1.0.0
 */
export type Routes_Office_SettingsPatch = {
  [Key in keyof Shared_AppSettings]?: Shared_AppSettings[Key] | undefined;
};

export type Routes_Office_SettingsPatchSchema = ZodType<Routes_Office_SettingsPatch>;

/**
 * Routes - Office - Register Office Routes.
 *
 * @since 1.0.0
 */
export type Routes_Office_RegisterOfficeRoutes_App = Express;

export type Routes_Office_RegisterOfficeRoutes_Options_AddressTracker = SharedAddressTracker;

export type Routes_Office_RegisterOfficeRoutes_Options_Clock = Shared_Clock;

export type Routes_Office_RegisterOfficeRoutes_Options_Config = Shared_ServerSettings;

export type Routes_Office_RegisterOfficeRoutes_Options_Evidence = Database | undefined;

export type Routes_Office_RegisterOfficeRoutes_Options_OnNoticeSettingsChanged = ((settings: Shared_AppSettings, actorId: number, actorLabel: string) => string | undefined) | undefined;

export type Routes_Office_RegisterOfficeRoutes_Options_Records = Database | undefined;

export type Routes_Office_RegisterOfficeRoutes_Options = {
  addressTracker: Routes_Office_RegisterOfficeRoutes_Options_AddressTracker;
  clock: Routes_Office_RegisterOfficeRoutes_Options_Clock;
  config: Routes_Office_RegisterOfficeRoutes_Options_Config;
  evidence: Routes_Office_RegisterOfficeRoutes_Options_Evidence;
  onNoticeSettingsChanged?: Routes_Office_RegisterOfficeRoutes_Options_OnNoticeSettingsChanged;
  records: Routes_Office_RegisterOfficeRoutes_Options_Records;
};

export type Routes_Office_RegisterOfficeRoutes_Returns = void;

export type Routes_Office_RegisterOfficeRoutes_Records = Database | undefined;

export type Routes_Office_RegisterOfficeRoutes_Context = Shared_RequestContext;

export type Routes_Office_RegisterOfficeRoutes_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_Office_RegisterOfficeRoutes_Overview = Shared_OfficeOverview;

export type Routes_Office_RegisterOfficeRoutes_Settings = Shared_AppSettings;

export type Routes_Office_RegisterOfficeRoutes_FriendlyTimeZone = string | null;

export type Routes_Office_RegisterOfficeRoutes_Banner = Shared_AddressChangeBanner | null;

export type Routes_Office_RegisterOfficeRoutes_LocationParsed = ZodSafeParseResult<Routes_Office_LocationInput>;

export type Routes_Office_RegisterOfficeRoutes_AddNetworkParsed = ZodSafeParseResult<Routes_Office_AddNetworkInput>;

export type Routes_Office_RegisterOfficeRoutes_SaveCurrentParsed = ZodSafeParseResult<Routes_Office_SaveCurrentInput>;

export type Routes_Office_RegisterOfficeRoutes_SettingsParsed = ZodSafeParseResult<Routes_Office_SettingsPatch>;

export type Routes_Office_RegisterOfficeRoutes_ActorLabel = string;

export type Routes_Office_RegisterOfficeRoutes_Office = Shared_OfficeRecord;

export type Routes_Office_RegisterOfficeRoutes_SetupChecklist = Shared_SetupChecklist;

export type Routes_Office_RegisterOfficeRoutes_Network = Shared_OfficeNetwork;

export type Routes_Office_RegisterOfficeRoutes_NetworkId = number | undefined;

export type Routes_Office_RegisterOfficeRoutes_SavedCurrent = Shared_SaveCurrentNetworkResult;

export type Routes_Office_RegisterOfficeRoutes_MatchedNetwork = Shared_MatchedOfficeNetwork | undefined;

export type Routes_Office_RegisterOfficeRoutes_SharedWarning = Shared_SharedAddressWarning | undefined;

export type Routes_Office_RegisterOfficeRoutes_SuggestedCidr = string | undefined;

export type Routes_Office_RegisterOfficeRoutes_Poster = Shared_QrPosterInfo;

export type Routes_Office_RegisterOfficeRoutes_RepublishedVersion = string | undefined;

export type Routes_Office_RegisterOfficeRoutes_Message = string;

export type Routes_Office_RegisterOfficeRoutes_HasTimeRuleKeys = boolean;
