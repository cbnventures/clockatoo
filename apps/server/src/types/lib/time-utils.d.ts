import type { Runner as Database } from '../../lib/database.js';
import type { Shared_AppSettings } from '../shared.d.ts';

/**
 * Lib - Time Utils - Add Calendar Days.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_AddCalendarDays_IsoDate = string;

export type Lib_TimeUtils_AddCalendarDays_DeltaDays = number;

export type Lib_TimeUtils_AddCalendarDays_Returns = string;

export type Lib_TimeUtils_AddCalendarDays_Parts = string[];

export type Lib_TimeUtils_AddCalendarDays_UtcMs = number;

/**
 * Lib - Time Utils - Compute Pay Period Bounds.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_ComputePayPeriodBounds_WorkDate = string;

export type Lib_TimeUtils_ComputePayPeriodBounds_Settings = Shared_AppSettings;

export type Lib_TimeUtils_ComputePayPeriodBounds_Returns_EndDate = string;

export type Lib_TimeUtils_ComputePayPeriodBounds_Returns_StartDate = string;

export type Lib_TimeUtils_ComputePayPeriodBounds_Returns = {
  endDate: Lib_TimeUtils_ComputePayPeriodBounds_Returns_EndDate;
  startDate: Lib_TimeUtils_ComputePayPeriodBounds_Returns_StartDate;
};

export type Lib_TimeUtils_ComputePayPeriodBounds_Parts = string[];

export type Lib_TimeUtils_ComputePayPeriodBounds_Year = number;

export type Lib_TimeUtils_ComputePayPeriodBounds_Month = number;

export type Lib_TimeUtils_ComputePayPeriodBounds_Day = number;

export type Lib_TimeUtils_ComputePayPeriodBounds_LastDay = number;

export type Lib_TimeUtils_ComputePayPeriodBounds_SpanDays = number;

export type Lib_TimeUtils_ComputePayPeriodBounds_WorkUtc = number;

export type Lib_TimeUtils_ComputePayPeriodBounds_AnchorUtc = number;

export type Lib_TimeUtils_ComputePayPeriodBounds_DayDiff = number;

export type Lib_TimeUtils_ComputePayPeriodBounds_Offset = number;

export type Lib_TimeUtils_ComputePayPeriodBounds_StartUtc = number;

export type Lib_TimeUtils_ComputePayPeriodBounds_EndUtc = number;

/**
 * Lib - Time Utils - Format Local Time 24.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_FormatLocalTime24_UtcIso = string;

export type Lib_TimeUtils_FormatLocalTime24_TimeZone = string;

export type Lib_TimeUtils_FormatLocalTime24_Returns = string;

export type Lib_TimeUtils_FormatLocalTime24_Instant = Date;

export type Lib_TimeUtils_FormatLocalTime24_Parts = Lib_TimeUtils_GetLocalDateParts_Returns;

/**
 * Lib - Time Utils - Get Local Date Parts.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_GetLocalDateParts_Instant = Date;

export type Lib_TimeUtils_GetLocalDateParts_TimeZone = string;

export type Lib_TimeUtils_GetLocalDateParts_Returns_Day = number;

export type Lib_TimeUtils_GetLocalDateParts_Returns_Hour = number;

export type Lib_TimeUtils_GetLocalDateParts_Returns_IsoDate = string;

export type Lib_TimeUtils_GetLocalDateParts_Returns_Minute = number;

export type Lib_TimeUtils_GetLocalDateParts_Returns_Month = number;

export type Lib_TimeUtils_GetLocalDateParts_Returns_Second = number;

export type Lib_TimeUtils_GetLocalDateParts_Returns_Weekday = number;

export type Lib_TimeUtils_GetLocalDateParts_Returns_Year = number;

export type Lib_TimeUtils_GetLocalDateParts_Returns = {
  day: Lib_TimeUtils_GetLocalDateParts_Returns_Day;
  hour: Lib_TimeUtils_GetLocalDateParts_Returns_Hour;
  isoDate: Lib_TimeUtils_GetLocalDateParts_Returns_IsoDate;
  minute: Lib_TimeUtils_GetLocalDateParts_Returns_Minute;
  month: Lib_TimeUtils_GetLocalDateParts_Returns_Month;
  second: Lib_TimeUtils_GetLocalDateParts_Returns_Second;
  weekday: Lib_TimeUtils_GetLocalDateParts_Returns_Weekday;
  year: Lib_TimeUtils_GetLocalDateParts_Returns_Year;
};

export type Lib_TimeUtils_GetLocalDateParts_Parts = Intl.DateTimeFormatPart[];

export type Lib_TimeUtils_GetLocalDateParts_Year = number;

export type Lib_TimeUtils_GetLocalDateParts_Month = number;

export type Lib_TimeUtils_GetLocalDateParts_Day = number;

export type Lib_TimeUtils_GetLocalDateParts_Hour = number;

export type Lib_TimeUtils_GetLocalDateParts_Minute = number;

export type Lib_TimeUtils_GetLocalDateParts_Second = number;

export type Lib_TimeUtils_GetLocalDateParts_WeekdayName = string;

export type Lib_TimeUtils_GetLocalDateParts_Weekday = number;

/**
 * Lib - Time Utils - Get Or Create Pay Period For Date.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_GetOrCreatePayPeriodForDate_Records = Database;

export type Lib_TimeUtils_GetOrCreatePayPeriodForDate_WorkDate = string;

export type Lib_TimeUtils_GetOrCreatePayPeriodForDate_Settings = Shared_AppSettings;

export type Lib_TimeUtils_GetOrCreatePayPeriodForDate_Returns = number;

export type Lib_TimeUtils_GetOrCreatePayPeriodForDate_Existing = Record<string, unknown> | undefined;

export type Lib_TimeUtils_GetOrCreatePayPeriodForDate_Bounds = Lib_TimeUtils_ComputePayPeriodBounds_Returns;

export type Lib_TimeUtils_GetOrCreatePayPeriodForDate_OverlapRow = Record<string, unknown> | undefined;

export type Lib_TimeUtils_GetOrCreatePayPeriodForDate_StartDate = string;

export type Lib_TimeUtils_GetOrCreatePayPeriodForDate_EndDate = string;

export type Lib_TimeUtils_GetOrCreatePayPeriodForDate_Inserted = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

/**
 * Lib - Time Utils - Get Time Zone Abbreviation.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_GetTimeZoneAbbreviation_Instant = Date | string;

export type Lib_TimeUtils_GetTimeZoneAbbreviation_TimeZone = string;

export type Lib_TimeUtils_GetTimeZoneAbbreviation_Returns = string;

export type Lib_TimeUtils_GetTimeZoneAbbreviation_DateObj = Date;

export type Lib_TimeUtils_GetTimeZoneAbbreviation_Parts = Intl.DateTimeFormatPart[];

export type Lib_TimeUtils_GetTimeZoneAbbreviation_Part = Intl.DateTimeFormatPart | undefined;

/**
 * Lib - Time Utils - Get Workday Bounds Utc.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_GetWorkdayBoundsUtc_WorkdayDate = string;

export type Lib_TimeUtils_GetWorkdayBoundsUtc_WorkweekStartHour = number;

export type Lib_TimeUtils_GetWorkdayBoundsUtc_TimeZone = string;

export type Lib_TimeUtils_GetWorkdayBoundsUtc_Returns_EndUtcIso = string;

export type Lib_TimeUtils_GetWorkdayBoundsUtc_Returns_StartUtcIso = string;

export type Lib_TimeUtils_GetWorkdayBoundsUtc_Returns = {
  endUtcIso: Lib_TimeUtils_GetWorkdayBoundsUtc_Returns_EndUtcIso;
  startUtcIso: Lib_TimeUtils_GetWorkdayBoundsUtc_Returns_StartUtcIso;
};

export type Lib_TimeUtils_GetWorkdayBoundsUtc_HourStr = string;

export type Lib_TimeUtils_GetWorkdayBoundsUtc_NextDate = string;

/**
 * Lib - Time Utils - Get Workday Date For Instant.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_GetWorkdayDateForInstant_Instant = Date | string;

export type Lib_TimeUtils_GetWorkdayDateForInstant_WorkweekStartHour = number;

export type Lib_TimeUtils_GetWorkdayDateForInstant_TimeZone = string;

export type Lib_TimeUtils_GetWorkdayDateForInstant_Returns = string;

export type Lib_TimeUtils_GetWorkdayDateForInstant_DateObj = Date;

export type Lib_TimeUtils_GetWorkdayDateForInstant_LocalParts = Lib_TimeUtils_GetLocalDateParts_Returns;

export type Lib_TimeUtils_GetWorkdayDateForInstant_BoundaryIso = string;

/**
 * Lib - Time Utils - Get Workweek Bounds Utc.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_GetWorkweekBoundsUtc_WorkweekStartDate = string;

export type Lib_TimeUtils_GetWorkweekBoundsUtc_WorkweekStartHour = number;

export type Lib_TimeUtils_GetWorkweekBoundsUtc_TimeZone = string;

export type Lib_TimeUtils_GetWorkweekBoundsUtc_Returns_DurationHours = number;

export type Lib_TimeUtils_GetWorkweekBoundsUtc_Returns_EndUtcIso = string;

export type Lib_TimeUtils_GetWorkweekBoundsUtc_Returns_StartUtcIso = string;

export type Lib_TimeUtils_GetWorkweekBoundsUtc_Returns_WeekEndDate = string;

export type Lib_TimeUtils_GetWorkweekBoundsUtc_Returns = {
  durationHours: Lib_TimeUtils_GetWorkweekBoundsUtc_Returns_DurationHours;
  endUtcIso: Lib_TimeUtils_GetWorkweekBoundsUtc_Returns_EndUtcIso;
  startUtcIso: Lib_TimeUtils_GetWorkweekBoundsUtc_Returns_StartUtcIso;
  weekEndDate: Lib_TimeUtils_GetWorkweekBoundsUtc_Returns_WeekEndDate;
};

export type Lib_TimeUtils_GetWorkweekBoundsUtc_HourStr = string;

export type Lib_TimeUtils_GetWorkweekBoundsUtc_NextWeekDate = string;

export type Lib_TimeUtils_GetWorkweekBoundsUtc_StartUtcIso = string;

export type Lib_TimeUtils_GetWorkweekBoundsUtc_EndUtcIso = string;

export type Lib_TimeUtils_GetWorkweekBoundsUtc_DurationHours = number;

/**
 * Lib - Time Utils - Is Dst Change Date.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_IsDstChangeDate_IsoDate = string;

export type Lib_TimeUtils_IsDstChangeDate_TimeZone = string;

export type Lib_TimeUtils_IsDstChangeDate_Returns = boolean;

export type Lib_TimeUtils_IsDstChangeDate_Bounds = Lib_TimeUtils_LocalDayBoundsUtc_Returns;

export type Lib_TimeUtils_IsDstChangeDate_SpanMs = number;

/**
 * Lib - Time Utils - Get Workweek Start Date.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_GetWorkweekStartDate_WorkDate = string;

export type Lib_TimeUtils_GetWorkweekStartDate_WorkweekStartDay = number;

export type Lib_TimeUtils_GetWorkweekStartDate_Returns = string;

export type Lib_TimeUtils_GetWorkweekStartDate_Parts = string[];

export type Lib_TimeUtils_GetWorkweekStartDate_UtcDate = Date;

export type Lib_TimeUtils_GetWorkweekStartDate_Weekday = number;

export type Lib_TimeUtils_GetWorkweekStartDate_Delta = number;

/**
 * Lib - Time Utils - Is Iso Date String.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_IsIsoDateString_Value = string;

export type Lib_TimeUtils_IsIsoDateString_Returns = boolean;

export type Lib_TimeUtils_IsIsoDateString_Parts = string[];

export type Lib_TimeUtils_IsIsoDateString_Year = number;

export type Lib_TimeUtils_IsIsoDateString_Month = number;

export type Lib_TimeUtils_IsIsoDateString_Day = number;

export type Lib_TimeUtils_IsIsoDateString_Check = Date;

/**
 * Lib - Time Utils - Local Date Time To Utc Iso.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_LocalDateTimeToUtcIso_IsoDate = string;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_TimeInput = string;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_TimeZone = string;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_Returns = string;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_Minutes = number | undefined;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_Parts = string[];

export type Lib_TimeUtils_LocalDateTimeToUtcIso_Year = number;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_Month = number;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_Day = number;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_TargetHour = number;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_TargetMinute = number;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_TargetWallUtcMs = number;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_CandidateMs = number;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_LocalParts = Lib_TimeUtils_GetLocalDateParts_Returns;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_ActualWallUtcMs = number;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_DiffMs = number;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_EarlierCandidateMs = number;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_EarlierParts = Lib_TimeUtils_GetLocalDateParts_Returns;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_LowMinute = number;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_HighMinute = number;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_MidMinute = number;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_MidParts = Lib_TimeUtils_GetLocalDateParts_Returns;

export type Lib_TimeUtils_LocalDateTimeToUtcIso_MidWallUtcMs = number;

/**
 * Lib - Time Utils - Local Day Bounds Utc.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_LocalDayBoundsUtc_StartDate = string;

export type Lib_TimeUtils_LocalDayBoundsUtc_EndDate = string;

export type Lib_TimeUtils_LocalDayBoundsUtc_TimeZone = string;

export type Lib_TimeUtils_LocalDayBoundsUtc_Returns_EndUtcExclusiveIso = string;

export type Lib_TimeUtils_LocalDayBoundsUtc_Returns_StartUtcIso = string;

export type Lib_TimeUtils_LocalDayBoundsUtc_Returns = {
  endUtcExclusiveIso: Lib_TimeUtils_LocalDayBoundsUtc_Returns_EndUtcExclusiveIso;
  startUtcIso: Lib_TimeUtils_LocalDayBoundsUtc_Returns_StartUtcIso;
};

export type Lib_TimeUtils_LocalDayBoundsUtc_NextDate = string;

/**
 * Lib - Time Utils - Parse Time Of Day Minutes.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_ParseTimeOfDayMinutes_TimeInput = string;

export type Lib_TimeUtils_ParseTimeOfDayMinutes_Returns = number | undefined;

export type Lib_TimeUtils_ParseTimeOfDayMinutes_Trimmed = string;

export type Lib_TimeUtils_ParseTimeOfDayMinutes_Upper = string;

export type Lib_TimeUtils_ParseTimeOfDayMinutes_Period = 'AM' | 'PM' | null;

export type Lib_TimeUtils_ParseTimeOfDayMinutes_ClockPart = string;

export type Lib_TimeUtils_ParseTimeOfDayMinutes_Parts = string[];

export type Lib_TimeUtils_ParseTimeOfDayMinutes_RawHour = string;

export type Lib_TimeUtils_ParseTimeOfDayMinutes_RawMinute = string;

export type Lib_TimeUtils_ParseTimeOfDayMinutes_Hour = number;

export type Lib_TimeUtils_ParseTimeOfDayMinutes_Minute = number;

/**
 * Lib - Time Utils - Read Part Number.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_ReadPartNumber_Parts = Intl.DateTimeFormatPart[];

export type Lib_TimeUtils_ReadPartNumber_Type = Intl.DateTimeFormatPartTypes;

export type Lib_TimeUtils_ReadPartNumber_Fallback = number;

export type Lib_TimeUtils_ReadPartNumber_Returns = number;

export type Lib_TimeUtils_ReadPartNumber_Part = Intl.DateTimeFormatPart | undefined;

export type Lib_TimeUtils_ReadPartNumber_Parsed = number;

/**
 * Lib - Time Utils - Weekday Index Map.
 *
 * @since 1.0.0
 */
export type Lib_TimeUtils_WeekdayIndexMap = Record<string, number>;
