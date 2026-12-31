import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_ActorContext,
  Shared_AddressChangeBanner,
  Shared_CidrResult,
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_GeoPoint,
  Shared_MatchedOfficeNetwork,
  Shared_OfficeGeofenceMode,
  Shared_OfficeNetwork,
  Shared_OfficeNetworks,
  Shared_OfficeOverview,
  Shared_OfficeRecord,
  Shared_QrPosterInfo,
  Shared_SaveCurrentNetworkResult,
} from '../shared.d.ts';

/**
 * Lib - Office - Add Office Network.
 *
 * @since 1.0.0
 */
export type Lib_Office_AddOfficeNetwork_Database = Database;

export type Lib_Office_AddOfficeNetwork_Input_Cidr = string;

export type Lib_Office_AddOfficeNetwork_Input_Name = string;

export type Lib_Office_AddOfficeNetwork_Input = {
  cidr: Lib_Office_AddOfficeNetwork_Input_Cidr;
  name: Lib_Office_AddOfficeNetwork_Input_Name;
};

export type Lib_Office_AddOfficeNetwork_Context = Shared_ActorContext;

export type Lib_Office_AddOfficeNetwork_Returns = Shared_OfficeNetwork;

export type Lib_Office_AddOfficeNetwork_Name = string;

export type Lib_Office_AddOfficeNetwork_Normalized = Shared_CidrResult;

export type Lib_Office_AddOfficeNetwork_Clock = Shared_Clock;

export type Lib_Office_AddOfficeNetwork_Office = Shared_OfficeRecord;

export type Lib_Office_AddOfficeNetwork_NowIso = string;

export type Lib_Office_AddOfficeNetwork_ExistingRow = Shared_DatabaseRow | undefined;

export type Lib_Office_AddOfficeNetwork_Result = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

export type Lib_Office_AddOfficeNetwork_Row = Shared_DatabaseRow | undefined;

/**
 * Lib - Office - Archive Office Network.
 *
 * @since 1.0.0
 */
export type Lib_Office_ArchiveOfficeNetwork_Database = Database;

export type Lib_Office_ArchiveOfficeNetwork_NetworkId = number;

export type Lib_Office_ArchiveOfficeNetwork_Context = Shared_ActorContext;

export type Lib_Office_ArchiveOfficeNetwork_Returns = Shared_OfficeNetwork;

export type Lib_Office_ArchiveOfficeNetwork_Clock = Shared_Clock;

export type Lib_Office_ArchiveOfficeNetwork_NowIso = string;

export type Lib_Office_ArchiveOfficeNetwork_Row = Shared_DatabaseRow | undefined;

export type Lib_Office_ArchiveOfficeNetwork_Current = Shared_OfficeNetwork;

export type Lib_Office_ArchiveOfficeNetwork_UpdatedRow = Shared_DatabaseRow | undefined;

/**
 * Lib - Office - Build Qr Poster Info.
 *
 * @since 1.0.0
 */
export type Lib_Office_BuildQrPosterInfo_BaseUrl = string;

export type Lib_Office_BuildQrPosterInfo_Returns = Promise<Shared_QrPosterInfo>;

export type Lib_Office_BuildQrPosterInfo_Trimmed = string;

export type Lib_Office_BuildQrPosterInfo_UsesNumericAddress = boolean;

export type Lib_Office_BuildQrPosterInfo_QrSvg = string;

export type Lib_Office_BuildQrPosterInfo_Warning = string | null;

/**
 * Lib - Office - Candidate Bucket.
 *
 * @since 1.0.0
 */
export type Lib_Office_CandidateBucket_Address = string;

export type Lib_Office_CandidateBucket_Cidr = string;

export type Lib_Office_CandidateBucket_Devices = Set<number>;

export type Lib_Office_CandidateBucket_RefusedCount = number;

export type Lib_Office_CandidateBucket = {
  address: Lib_Office_CandidateBucket_Address;
  cidr: Lib_Office_CandidateBucket_Cidr;
  devices: Lib_Office_CandidateBucket_Devices;
  refusedCount: Lib_Office_CandidateBucket_RefusedCount;
};

/**
 * Lib - Office - Detect Address Change Banner.
 *
 * @since 1.0.0
 */
export type Lib_Office_DetectAddressChangeBanner_Records = Database;

export type Lib_Office_DetectAddressChangeBanner_Evidence = Database | undefined;

export type Lib_Office_DetectAddressChangeBanner_Clock = Shared_Clock;

export type Lib_Office_DetectAddressChangeBanner_Returns = Shared_AddressChangeBanner | null;

export type Lib_Office_DetectAddressChangeBanner_CutoffIso = string;

export type Lib_Office_DetectAddressChangeBanner_RefusedRows = Shared_DatabaseRows;

export type Lib_Office_DetectAddressChangeBanner_Buckets = Map<string, Lib_Office_CandidateBucket>;

export type Lib_Office_DetectAddressChangeBanner_EvidenceRow = Shared_DatabaseRow | undefined;

export type Lib_Office_DetectAddressChangeBanner_ClientIp = string;

export type Lib_Office_DetectAddressChangeBanner_Matched = Shared_MatchedOfficeNetwork | undefined;

export type Lib_Office_DetectAddressChangeBanner_Cidr = string | undefined;

export type Lib_Office_DetectAddressChangeBanner_Bucket = Lib_Office_CandidateBucket | undefined;

export type Lib_Office_DetectAddressChangeBanner_NextBucket = Lib_Office_CandidateBucket;

export type Lib_Office_DetectAddressChangeBanner_Best = Lib_Office_CandidateBucket | undefined;

/**
 * Lib - Office - Get Office Overview.
 *
 * @since 1.0.0
 */
export type Lib_Office_GetOfficeOverview_Database = Database;

export type Lib_Office_GetOfficeOverview_Returns = Shared_OfficeOverview;

export type Lib_Office_GetOfficeOverview_Office = Shared_OfficeRecord;

export type Lib_Office_GetOfficeOverview_NetworkRows = Shared_DatabaseRows;

export type Lib_Office_GetOfficeOverview_Networks = Shared_OfficeNetworks;

/**
 * Lib - Office - Get Or Create Primary Office.
 *
 * @since 1.0.0
 */
export type Lib_Office_GetOrCreatePrimaryOffice_Database = Database;

export type Lib_Office_GetOrCreatePrimaryOffice_Returns = Shared_OfficeRecord;

export type Lib_Office_GetOrCreatePrimaryOffice_Row = Shared_DatabaseRow | undefined;

export type Lib_Office_GetOrCreatePrimaryOffice_Inserted = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

export type Lib_Office_GetOrCreatePrimaryOffice_CreatedRow = Shared_DatabaseRow | undefined;

/**
 * Lib - Office - Is Numeric IP URL.
 *
 * @since 1.0.0
 */
export type Lib_Office_IsNumericIpUrl_Url = string;

export type Lib_Office_IsNumericIpUrl_Returns = boolean;

export type Lib_Office_IsNumericIpUrl_Parsed = URL;

export type Lib_Office_IsNumericIpUrl_RawHostname = string;

export type Lib_Office_IsNumericIpUrl_Stripped = string;

/**
 * Lib - Office - Map Office Network Row.
 *
 * @since 1.0.0
 */
export type Lib_Office_MapOfficeNetworkRow_Row = Shared_DatabaseRow;

export type Lib_Office_MapOfficeNetworkRow_Returns = Shared_OfficeNetwork;

/**
 * Lib - Office - Map Office Row.
 *
 * @since 1.0.0
 */
export type Lib_Office_MapOfficeRow_Row = Shared_DatabaseRow;

export type Lib_Office_MapOfficeRow_Returns = Shared_OfficeRecord;

/**
 * Lib - Office - Save Current Address As Office Network.
 *
 * @since 1.0.0
 */
export type Lib_Office_SaveCurrentAddressAsOfficeNetwork_Database = Database;

export type Lib_Office_SaveCurrentAddressAsOfficeNetwork_ClientAddress = string | undefined;

export type Lib_Office_SaveCurrentAddressAsOfficeNetwork_Name = string | undefined;

export type Lib_Office_SaveCurrentAddressAsOfficeNetwork_Context = Shared_ActorContext;

export type Lib_Office_SaveCurrentAddressAsOfficeNetwork_Returns = Shared_SaveCurrentNetworkResult;

export type Lib_Office_SaveCurrentAddressAsOfficeNetwork_Cidr = string | undefined;

export type Lib_Office_SaveCurrentAddressAsOfficeNetwork_Label = string;

export type Lib_Office_SaveCurrentAddressAsOfficeNetwork_Network = Shared_OfficeNetwork;

/**
 * Lib - Office - Update Office Location.
 *
 * @since 1.0.0
 */
export type Lib_Office_UpdateOfficeLocation_Database = Database;

export type Lib_Office_UpdateOfficeLocation_Input_GeofenceMode = Shared_OfficeGeofenceMode | undefined;

export type Lib_Office_UpdateOfficeLocation_Input_GeofencePolygon = Shared_GeoPoint[] | null | undefined;

export type Lib_Office_UpdateOfficeLocation_Input_Latitude = number | null;

export type Lib_Office_UpdateOfficeLocation_Input_Longitude = number | null;

export type Lib_Office_UpdateOfficeLocation_Input_Name = string | undefined;

export type Lib_Office_UpdateOfficeLocation_Input_RadiusM = number;

export type Lib_Office_UpdateOfficeLocation_Input = {
  geofenceMode?: Lib_Office_UpdateOfficeLocation_Input_GeofenceMode;
  geofencePolygon?: Lib_Office_UpdateOfficeLocation_Input_GeofencePolygon;
  latitude: Lib_Office_UpdateOfficeLocation_Input_Latitude;
  longitude: Lib_Office_UpdateOfficeLocation_Input_Longitude;
  name?: Lib_Office_UpdateOfficeLocation_Input_Name;
  radiusM: Lib_Office_UpdateOfficeLocation_Input_RadiusM;
};

export type Lib_Office_UpdateOfficeLocation_GeofenceMode = Shared_OfficeGeofenceMode;

export type Lib_Office_UpdateOfficeLocation_PolygonJson = string | null;

export type Lib_Office_UpdateOfficeLocation_ValidatedPolygon = {
  error?: string;
  valid: boolean;
  vertices?: Shared_GeoPoint[];
};

export type Lib_Office_UpdateOfficeLocation_Centroid = Shared_GeoPoint;

export type Lib_Office_MapOfficeRow_Polygon = Shared_GeoPoint[] | null;

export type Lib_Office_MapOfficeRow_Parsed = unknown;

export type Lib_Office_UpdateOfficeLocation_Context = Shared_ActorContext;

export type Lib_Office_UpdateOfficeLocation_Returns = Shared_OfficeRecord;

export type Lib_Office_UpdateOfficeLocation_Clock = Shared_Clock;

export type Lib_Office_UpdateOfficeLocation_Current = Shared_OfficeRecord;

export type Lib_Office_UpdateOfficeLocation_NextName = string;

export type Lib_Office_UpdateOfficeLocation_NowIso = string;

export type Lib_Office_UpdateOfficeLocation_CorrelationId = string;

export type Lib_Office_UpdateOfficeLocation_UpdatedRow = Shared_DatabaseRow | undefined;

export type Lib_Office_Office = import('../shared.js').Shared_OfficeRecord | undefined;
