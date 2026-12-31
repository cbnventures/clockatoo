import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AppSettings,
  Shared_AuthenticatedDevice,
  Shared_Clock,
  Shared_ClockStatus,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_MatchedOfficeNetwork,
  Shared_NoticeVersion,
  Shared_OfficeRecord,
  Shared_PersonRole,
  Shared_PersonSummary,
  Shared_PunchLocationResult,
  Shared_PunchOutcome,
  Shared_PunchPhotoResult,
  Shared_PunchRecord,
  Shared_ReencodedPhoto,
  Shared_RuleSnapshot,
  Shared_SetupChecklist,
} from '../shared.d.ts';

/**
 * Lib - Punches - Capture Status.
 *
 * @since 1.0.0
 */
export type Lib_Punches_CaptureStatus = 'blocked' | 'captured' | 'exempt' | 'failed';

/**
 * Lib - Punches - Location Evaluation.
 *
 * @since 1.0.0
 */
export type Lib_Punches_LocationEvaluation_DistanceM = number | null;

export type Lib_Punches_LocationEvaluation_FlagKind = string | null;

export type Lib_Punches_LocationEvaluation_RefuseCode = 'location_blocked' | 'outside_area' | null;

export type Lib_Punches_LocationEvaluation_Result = Shared_PunchLocationResult;

export type Lib_Punches_LocationEvaluation = {
  distanceM: Lib_Punches_LocationEvaluation_DistanceM;
  flagKind: Lib_Punches_LocationEvaluation_FlagKind;
  refuseCode: Lib_Punches_LocationEvaluation_RefuseCode;
  result: Lib_Punches_LocationEvaluation_Result;
};

/**
 * Lib - Punches - Compute Minutes Today.
 *
 * @since 1.0.0
 */
export type Lib_Punches_ComputeMinutesToday_Records = Database;

export type Lib_Punches_ComputeMinutesToday_PersonId = number;

export type Lib_Punches_ComputeMinutesToday_WorkDate = string;

export type Lib_Punches_ComputeMinutesToday_Now = Date;

export type Lib_Punches_ComputeMinutesToday_Returns = number;

export type Lib_Punches_ComputeMinutesToday_Rows = Shared_DatabaseRows;

export type Lib_Punches_ComputeMinutesToday_TotalMs = number;

export type Lib_Punches_ComputeMinutesToday_StartMs = number;

export type Lib_Punches_ComputeMinutesToday_EndMs = number;

/**
 * Lib - Punches - Date Bounds.
 *
 * @since 1.0.0
 */
export type Lib_Punches_DateBounds_EndDate = string;

export type Lib_Punches_DateBounds_StartDate = string;

export type Lib_Punches_DateBounds = {
  endDate: Lib_Punches_DateBounds_EndDate;
  startDate: Lib_Punches_DateBounds_StartDate;
};

/**
 * Lib - Punches - Ensure Missing Clock Out Flag.
 *
 * @since 1.0.0
 */
export type Lib_Punches_EnsureMissingClockOutFlag_Records = Database;

export type Lib_Punches_EnsureMissingClockOutFlag_PersonId = number;

export type Lib_Punches_EnsureMissingClockOutFlag_TimeEntryId = number;

export type Lib_Punches_EnsureMissingClockOutFlag_NowIso = string;

export type Lib_Punches_EnsureMissingClockOutFlag_Returns = void;

export type Lib_Punches_EnsureMissingClockOutFlag_Existing = Shared_DatabaseRow | undefined;

/**
 * Lib - Punches - Evaluate Location.
 *
 * @since 1.0.0
 */
export type Lib_Punches_EvaluateLocation_Input = Lib_Punches_SubmitPunch_Input;

export type Lib_Punches_EvaluateLocation_Office = Shared_OfficeRecord;

export type Lib_Punches_EvaluateLocation_Settings = Shared_AppSettings;

export type Lib_Punches_EvaluateLocation_Person = Shared_PersonSummary;

export type Lib_Punches_EvaluateLocation_Returns = Lib_Punches_LocationEvaluation;

export type Lib_Punches_EvaluateLocation_DistanceM = number;

export type Lib_Punches_EvaluateLocation_AccuracyM = number;

/**
 * Lib - Punches - Get Clock Status.
 *
 * @since 1.0.0
 */
export type Lib_Punches_GetClockStatus_Records = Database;

export type Lib_Punches_GetClockStatus_Device = Shared_AuthenticatedDevice;

export type Lib_Punches_GetClockStatusForPerson_Person = Shared_PersonSummary;

export type Lib_Punches_GetClockStatus_ClientAddress = string | undefined;

export type Lib_Punches_GetClockStatus_Clock = Shared_Clock;

export type Lib_Punches_GetClockStatus_Returns = Shared_ClockStatus;

export type Lib_Punches_GetClockStatus_Settings = Shared_AppSettings;

export type Lib_Punches_GetClockStatus_Checklist = Shared_SetupChecklist;

export type Lib_Punches_GetClockStatus_MatchedNetwork = Shared_MatchedOfficeNetwork | undefined;

export type Lib_Punches_GetClockStatus_LatestNotice = Shared_NoticeVersion | null;

export type Lib_Punches_GetClockStatus_Acknowledged = boolean;

export type Lib_Punches_GetClockStatus_Now = Date;

export type Lib_Punches_GetClockStatus_Rules = Shared_RuleSnapshot;

export type Lib_Punches_GetClockStatus_TodayDate = string;

export type Lib_Punches_GetClockStatus_OpenRow = Shared_DatabaseRow | undefined;

export type Lib_Punches_GetClockStatus_NextKind = 'in' | 'out';

export type Lib_Punches_GetClockStatus_ClockedInSince = string | null;

export type Lib_Punches_GetClockStatus_YesterdayOpenShift = Shared_ClockStatus['yesterdayOpenShift'];

export type Lib_Punches_GetClockStatus_MinutesToday = number;

export type Lib_Punches_GetClockStatus_PendingNotice = Shared_ClockStatus['pendingNotice'];

/**
 * Lib - Punches - Get Local Date String.
 *
 * @since 1.0.0
 */
export type Lib_Punches_GetLocalDateString_Instant = Date;

export type Lib_Punches_GetLocalDateString_TimeZone = string;

export type Lib_Punches_GetLocalDateString_Returns = string;

export type Lib_Punches_GetLocalDateString_Parts = Intl.DateTimeFormatPart[];

export type Lib_Punches_GetLocalDateString_Year = string;

export type Lib_Punches_GetLocalDateString_Month = string;

export type Lib_Punches_GetLocalDateString_Day = string;

/**
 * Lib - Punches - Get Or Create Pay Period.
 *
 * @since 1.0.0
 */
export type Lib_Punches_GetOrCreatePayPeriod_Records = Database;

export type Lib_Punches_GetOrCreatePayPeriod_WorkDate = string;

export type Lib_Punches_GetOrCreatePayPeriod_Settings = Shared_AppSettings;

export type Lib_Punches_GetOrCreatePayPeriod_Returns = number;

export type Lib_Punches_GetOrCreatePayPeriod_Existing = Shared_DatabaseRow | undefined;

export type Lib_Punches_GetOrCreatePayPeriod_Bounds = Lib_Punches_DateBounds;

export type Lib_Punches_GetOrCreatePayPeriod_Inserted = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

/**
 * Lib - Punches - Compute Pay Period Bounds.
 *
 * @since 1.0.0
 */
export type Lib_Punches_ComputePayPeriodBounds_WorkDate = string;

export type Lib_Punches_ComputePayPeriodBounds_Settings = Shared_AppSettings;

export type Lib_Punches_ComputePayPeriodBounds_Returns = Lib_Punches_DateBounds;

export type Lib_Punches_ComputePayPeriodBounds_Parts = string[];

export type Lib_Punches_ComputePayPeriodBounds_Year = number;

export type Lib_Punches_ComputePayPeriodBounds_Month = number;

export type Lib_Punches_ComputePayPeriodBounds_Day = number;

export type Lib_Punches_ComputePayPeriodBounds_LastDay = number;

export type Lib_Punches_ComputePayPeriodBounds_SpanDays = number;

export type Lib_Punches_ComputePayPeriodBounds_WorkUtc = number;

export type Lib_Punches_ComputePayPeriodBounds_AnchorUtc = number;

export type Lib_Punches_ComputePayPeriodBounds_DayDiff = number;

export type Lib_Punches_ComputePayPeriodBounds_Offset = number;

export type Lib_Punches_ComputePayPeriodBounds_StartUtc = number;

export type Lib_Punches_ComputePayPeriodBounds_EndUtc = number;

/**
 * Lib - Punches - Haversine Distance Meters.
 *
 * @since 1.0.0
 */
export type Lib_Punches_HaversineDistanceMeters_Lat1 = number;

export type Lib_Punches_HaversineDistanceMeters_Lon1 = number;

export type Lib_Punches_HaversineDistanceMeters_Lat2 = number;

export type Lib_Punches_HaversineDistanceMeters_Lon2 = number;

export type Lib_Punches_HaversineDistanceMeters_Returns = number;

export type Lib_Punches_HaversineDistanceMeters_EarthRadiusM = number;

export type Lib_Punches_HaversineDistanceMeters_ToRad = number;

export type Lib_Punches_HaversineDistanceMeters_DLat = number;

export type Lib_Punches_HaversineDistanceMeters_DLon = number;

export type Lib_Punches_HaversineDistanceMeters_SinLat = number;

export type Lib_Punches_HaversineDistanceMeters_SinLon = number;

export type Lib_Punches_HaversineDistanceMeters_A = number;

export type Lib_Punches_HaversineDistanceMeters_C = number;

/**
 * Lib - Punches - Log Refused Punch.
 *
 * @since 1.0.0
 */
export type Lib_Punches_LogRefusedPunch_Records = Database;

export type Lib_Punches_LogRefusedPunch_Evidence = Database | undefined;

export type Lib_Punches_LogRefusedPunch_Input_AttemptedAt = string;

export type Lib_Punches_LogRefusedPunch_Input_ClientAddress = string | undefined;

export type Lib_Punches_LogRefusedPunch_Input_DeviceId = number | undefined;

export type Lib_Punches_LogRefusedPunch_Input_PersonId = number | undefined;

export type Lib_Punches_LogRefusedPunch_Input_Reason = 'camera_blocked' | 'device_revoked' | 'location_blocked' | 'off_network' | 'pin_locked' | 'rate_limited' | 'signed_out';

export type Lib_Punches_LogRefusedPunch_Input = {
  attemptedAt: Lib_Punches_LogRefusedPunch_Input_AttemptedAt;
  clientAddress?: Lib_Punches_LogRefusedPunch_Input_ClientAddress;
  deviceId?: Lib_Punches_LogRefusedPunch_Input_DeviceId;
  personId?: Lib_Punches_LogRefusedPunch_Input_PersonId;
  reason: Lib_Punches_LogRefusedPunch_Input_Reason;
};

export type Lib_Punches_LogRefusedPunch_Returns = void;

export type Lib_Punches_LogRefusedPunch_Settings = Shared_AppSettings;

export type Lib_Punches_LogRefusedPunch_Inserted = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

/**
 * Lib - Punches - Map Punch Row.
 *
 * @since 1.0.0
 */
export type Lib_Punches_MapPunchRow_Row = Shared_DatabaseRow;

export type Lib_Punches_MapPunchRow_Returns = Shared_PunchRecord;

export type Lib_Punches_MapPunchRow_LocationResult = Shared_PunchLocationResult;

export type Lib_Punches_MapPunchRow_PhotoResult = Shared_PunchPhotoResult;

/**
 * Lib - Punches - Maximum Photo Bytes.
 *
 * @since 1.0.0
 */
export type Lib_Punches_MaximumPhotoBytes = number;

/**
 * Lib - Punches - Serve Punch Photo.
 *
 * @since 1.0.0
 */
export type Lib_Punches_ServePunchPhoto_Records = Database;

export type Lib_Punches_ServePunchPhoto_Evidence = Database | undefined;

export type Lib_Punches_ServePunchPhoto_Input_PunchId = number;

export type Lib_Punches_ServePunchPhoto_Input_ViewerId = number;

export type Lib_Punches_ServePunchPhoto_Input_ViewerRole = Shared_PersonRole;

export type Lib_Punches_ServePunchPhoto_Input = {
  punchId: Lib_Punches_ServePunchPhoto_Input_PunchId;
  viewerId: Lib_Punches_ServePunchPhoto_Input_ViewerId;
  viewerRole: Lib_Punches_ServePunchPhoto_Input_ViewerRole;
};

export type Lib_Punches_ServePunchPhoto_Clock = Shared_Clock;

export type Lib_Punches_ServePunchPhoto_Returns = Buffer | 'forbidden' | 'not_found';

export type Lib_Punches_ServePunchPhoto_PunchRow = Shared_DatabaseRow | undefined;

export type Lib_Punches_ServePunchPhoto_PunchPersonId = number;

export type Lib_Punches_ServePunchPhoto_IsManagerOrAdmin = boolean;

export type Lib_Punches_ServePunchPhoto_EvidenceRow = Shared_DatabaseRow | undefined;

export type Lib_Punches_ServePunchPhoto_RawPhoto = unknown;

export type Lib_Punches_ServePunchPhoto_Settings = Shared_AppSettings;

export type Lib_Punches_ServePunchPhoto_Now = Date;

export type Lib_Punches_ServePunchPhoto_ViewDate = string;

/**
 * Lib - Punches - Submit Punch.
 *
 * @since 1.0.0
 */
export type Lib_Punches_SubmitPunch_Records = Database;

export type Lib_Punches_SubmitPunch_Evidence = Database | undefined;

export type Lib_Punches_SubmitPunch_Input_ClientAddress = string | undefined;

export type Lib_Punches_SubmitPunch_Input_DeviceId = number;

export type Lib_Punches_SubmitPunch_Input_Latitude = number | undefined;

export type Lib_Punches_SubmitPunch_Input_LocationAccuracyM = number | undefined;

export type Lib_Punches_SubmitPunch_Input_LocationStatus = Lib_Punches_CaptureStatus | undefined;

export type Lib_Punches_SubmitPunch_Input_Longitude = number | undefined;

export type Lib_Punches_SubmitPunch_Input_MissedMealBreak = boolean | undefined;

export type Lib_Punches_SubmitPunch_Input_PersonId = number;

export type Lib_Punches_SubmitPunch_Input_PhotoBase64 = string | undefined;

export type Lib_Punches_SubmitPunch_Input_PhotoStatus = Lib_Punches_CaptureStatus | undefined;

export type Lib_Punches_SubmitPunch_Input = {
  clientAddress: Lib_Punches_SubmitPunch_Input_ClientAddress;
  deviceId: Lib_Punches_SubmitPunch_Input_DeviceId;
  latitude?: Lib_Punches_SubmitPunch_Input_Latitude;
  locationAccuracyM?: Lib_Punches_SubmitPunch_Input_LocationAccuracyM;
  locationStatus?: Lib_Punches_SubmitPunch_Input_LocationStatus;
  longitude?: Lib_Punches_SubmitPunch_Input_Longitude;
  missedMealBreak?: Lib_Punches_SubmitPunch_Input_MissedMealBreak;
  personId: Lib_Punches_SubmitPunch_Input_PersonId;
  photoBase64?: Lib_Punches_SubmitPunch_Input_PhotoBase64;
  photoStatus?: Lib_Punches_SubmitPunch_Input_PhotoStatus;
};

export type Lib_Punches_SubmitPunch_Clock = Shared_Clock;

export type Lib_Punches_SubmitPunch_Returns = Promise<Shared_PunchOutcome>;

export type Lib_Punches_SubmitPunch_Now = Date;

export type Lib_Punches_SubmitPunch_RecordedAt = string;

export type Lib_Punches_SubmitPunch_Settings = Shared_AppSettings;

export type Lib_Punches_SubmitPunch_Person = Shared_PersonSummary | undefined;

export type Lib_Punches_SubmitPunch_DeviceRow = Shared_DatabaseRow | undefined;

export type Lib_Punches_SubmitPunch_Checklist = Shared_SetupChecklist;

export type Lib_Punches_SubmitPunch_MatchedNetwork = Shared_MatchedOfficeNetwork | undefined;

export type Lib_Punches_SubmitPunch_Rules = Shared_RuleSnapshot;

export type Lib_Punches_SubmitPunch_TodayDate = string;

export type Lib_Punches_SubmitPunch_LastPunchRow = Shared_DatabaseRow | undefined;

export type Lib_Punches_SubmitPunch_LastPunchMs = number;

export type Lib_Punches_SubmitPunch_ElapsedMs = number;

export type Lib_Punches_SubmitPunch_LastPunch = Shared_PunchRecord;

export type Lib_Punches_SubmitPunch_LatestNotice = Shared_NoticeVersion | null;

export type Lib_Punches_SubmitPunch_PendingNotice = boolean;

export type Lib_Punches_SubmitPunch_PhotoResult = Shared_PunchPhotoResult;

export type Lib_Punches_SubmitPunch_LocationResult = Shared_PunchLocationResult;

export type Lib_Punches_SubmitPunch_Flags = string[];

export type Lib_Punches_SubmitPunch_Reencoded = Shared_ReencodedPhoto | undefined;

export type Lib_Punches_SubmitPunch_PhotoSha256 = string | null;

export type Lib_Punches_SubmitPunch_RawPhotoBuffer = Buffer;

export type Lib_Punches_SubmitPunch_Office = Shared_OfficeRecord;

export type Lib_Punches_SubmitPunch_LocationEval = Lib_Punches_LocationEvaluation;

export type Lib_Punches_SubmitPunch_DistanceM = number | null;

export type Lib_Punches_SubmitPunch_CommitResult = {
  locked: false;
  punch: Shared_PunchRecord;
  timeEntryId: number;
} | {
  locked: true;
};

export type Lib_Punches_SubmitPunch_OpenRow = Shared_DatabaseRow | undefined;

export type Lib_Punches_SubmitPunch_PeriodRow = Shared_DatabaseRow | undefined;

export type Lib_Punches_SubmitPunch_Kind = 'in' | 'out';

export type Lib_Punches_SubmitPunch_PunchInsert = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

export type Lib_Punches_SubmitPunch_PunchId = number;

export type Lib_Punches_SubmitPunch_TimeEntryId = number;

export type Lib_Punches_SubmitPunch_PayPeriodId = number;

export type Lib_Punches_SubmitPunch_EntryInsert = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

export type Lib_Punches_SubmitPunch_ShiftMinutes = number;

export type Lib_Punches_SubmitPunch_PunchRow = Shared_DatabaseRow | undefined;

export type Lib_Punches_SubmitPunch_PhotoSaved = boolean;

export type Lib_Punches_SubmitPunch_MinutesToday = number;

export type Lib_Punches_SubmitPunch_UnclearNote = string | null;

export type Lib_Punches_SubmitPunch_ReasonText = string;
