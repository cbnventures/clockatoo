import type {
  Lib_TimeUtils_AddCalendarDays_DeltaDays,
  Lib_TimeUtils_AddCalendarDays_IsoDate,
  Lib_TimeUtils_AddCalendarDays_Parts,
  Lib_TimeUtils_AddCalendarDays_Returns,
  Lib_TimeUtils_AddCalendarDays_UtcMs,
  Lib_TimeUtils_ComputePayPeriodBounds_AnchorUtc,
  Lib_TimeUtils_ComputePayPeriodBounds_Day,
  Lib_TimeUtils_ComputePayPeriodBounds_DayDiff,
  Lib_TimeUtils_ComputePayPeriodBounds_EndUtc,
  Lib_TimeUtils_ComputePayPeriodBounds_LastDay,
  Lib_TimeUtils_ComputePayPeriodBounds_Month,
  Lib_TimeUtils_ComputePayPeriodBounds_Offset,
  Lib_TimeUtils_ComputePayPeriodBounds_Parts,
  Lib_TimeUtils_ComputePayPeriodBounds_Returns,
  Lib_TimeUtils_ComputePayPeriodBounds_Settings,
  Lib_TimeUtils_ComputePayPeriodBounds_SpanDays,
  Lib_TimeUtils_ComputePayPeriodBounds_StartUtc,
  Lib_TimeUtils_ComputePayPeriodBounds_WorkDate,
  Lib_TimeUtils_ComputePayPeriodBounds_WorkUtc,
  Lib_TimeUtils_ComputePayPeriodBounds_Year,
  Lib_TimeUtils_FormatLocalTime24_Instant,
  Lib_TimeUtils_FormatLocalTime24_Parts,
  Lib_TimeUtils_FormatLocalTime24_Returns,
  Lib_TimeUtils_FormatLocalTime24_TimeZone,
  Lib_TimeUtils_FormatLocalTime24_UtcIso,
  Lib_TimeUtils_GetLocalDateParts_Day,
  Lib_TimeUtils_GetLocalDateParts_Hour,
  Lib_TimeUtils_GetLocalDateParts_Instant,
  Lib_TimeUtils_GetLocalDateParts_Minute,
  Lib_TimeUtils_GetLocalDateParts_Month,
  Lib_TimeUtils_GetLocalDateParts_Parts,
  Lib_TimeUtils_GetLocalDateParts_Returns,
  Lib_TimeUtils_GetLocalDateParts_Second,
  Lib_TimeUtils_GetLocalDateParts_TimeZone,
  Lib_TimeUtils_GetLocalDateParts_Weekday,
  Lib_TimeUtils_GetLocalDateParts_WeekdayName,
  Lib_TimeUtils_GetLocalDateParts_Year,
  Lib_TimeUtils_GetOrCreatePayPeriodForDate_Bounds,
  Lib_TimeUtils_GetOrCreatePayPeriodForDate_EndDate,
  Lib_TimeUtils_GetOrCreatePayPeriodForDate_Existing,
  Lib_TimeUtils_GetOrCreatePayPeriodForDate_Inserted,
  Lib_TimeUtils_GetOrCreatePayPeriodForDate_OverlapRow,
  Lib_TimeUtils_GetOrCreatePayPeriodForDate_Records,
  Lib_TimeUtils_GetOrCreatePayPeriodForDate_Returns,
  Lib_TimeUtils_GetOrCreatePayPeriodForDate_Settings,
  Lib_TimeUtils_GetOrCreatePayPeriodForDate_StartDate,
  Lib_TimeUtils_GetOrCreatePayPeriodForDate_WorkDate,
  Lib_TimeUtils_GetTimeZoneAbbreviation_DateObj,
  Lib_TimeUtils_GetTimeZoneAbbreviation_Instant,
  Lib_TimeUtils_GetTimeZoneAbbreviation_Part,
  Lib_TimeUtils_GetTimeZoneAbbreviation_Parts,
  Lib_TimeUtils_GetTimeZoneAbbreviation_Returns,
  Lib_TimeUtils_GetTimeZoneAbbreviation_TimeZone,
  Lib_TimeUtils_GetWorkdayBoundsUtc_HourStr,
  Lib_TimeUtils_GetWorkdayBoundsUtc_NextDate,
  Lib_TimeUtils_GetWorkdayBoundsUtc_Returns,
  Lib_TimeUtils_GetWorkdayBoundsUtc_TimeZone,
  Lib_TimeUtils_GetWorkdayBoundsUtc_WorkdayDate,
  Lib_TimeUtils_GetWorkdayBoundsUtc_WorkweekStartHour,
  Lib_TimeUtils_GetWorkdayDateForInstant_BoundaryIso,
  Lib_TimeUtils_GetWorkdayDateForInstant_DateObj,
  Lib_TimeUtils_GetWorkdayDateForInstant_Instant,
  Lib_TimeUtils_GetWorkdayDateForInstant_LocalParts,
  Lib_TimeUtils_GetWorkdayDateForInstant_Returns,
  Lib_TimeUtils_GetWorkdayDateForInstant_TimeZone,
  Lib_TimeUtils_GetWorkdayDateForInstant_WorkweekStartHour,
  Lib_TimeUtils_GetWorkweekBoundsUtc_DurationHours,
  Lib_TimeUtils_GetWorkweekBoundsUtc_EndUtcIso,
  Lib_TimeUtils_GetWorkweekBoundsUtc_HourStr,
  Lib_TimeUtils_GetWorkweekBoundsUtc_NextWeekDate,
  Lib_TimeUtils_GetWorkweekBoundsUtc_Returns,
  Lib_TimeUtils_GetWorkweekBoundsUtc_StartUtcIso,
  Lib_TimeUtils_GetWorkweekBoundsUtc_TimeZone,
  Lib_TimeUtils_GetWorkweekBoundsUtc_WorkweekStartDate,
  Lib_TimeUtils_GetWorkweekBoundsUtc_WorkweekStartHour,
  Lib_TimeUtils_GetWorkweekStartDate_Delta,
  Lib_TimeUtils_GetWorkweekStartDate_Parts,
  Lib_TimeUtils_GetWorkweekStartDate_Returns,
  Lib_TimeUtils_GetWorkweekStartDate_UtcDate,
  Lib_TimeUtils_GetWorkweekStartDate_Weekday,
  Lib_TimeUtils_GetWorkweekStartDate_WorkDate,
  Lib_TimeUtils_GetWorkweekStartDate_WorkweekStartDay,
  Lib_TimeUtils_IsDstChangeDate_Bounds,
  Lib_TimeUtils_IsDstChangeDate_IsoDate,
  Lib_TimeUtils_IsDstChangeDate_Returns,
  Lib_TimeUtils_IsDstChangeDate_SpanMs,
  Lib_TimeUtils_IsDstChangeDate_TimeZone,
  Lib_TimeUtils_IsIsoDateString_Check,
  Lib_TimeUtils_IsIsoDateString_Day,
  Lib_TimeUtils_IsIsoDateString_Month,
  Lib_TimeUtils_IsIsoDateString_Parts,
  Lib_TimeUtils_IsIsoDateString_Returns,
  Lib_TimeUtils_IsIsoDateString_Value,
  Lib_TimeUtils_IsIsoDateString_Year,
  Lib_TimeUtils_LocalDateTimeToUtcIso_ActualWallUtcMs,
  Lib_TimeUtils_LocalDateTimeToUtcIso_CandidateMs,
  Lib_TimeUtils_LocalDateTimeToUtcIso_Day,
  Lib_TimeUtils_LocalDateTimeToUtcIso_DiffMs,
  Lib_TimeUtils_LocalDateTimeToUtcIso_EarlierCandidateMs,
  Lib_TimeUtils_LocalDateTimeToUtcIso_EarlierParts,
  Lib_TimeUtils_LocalDateTimeToUtcIso_HighMinute,
  Lib_TimeUtils_LocalDateTimeToUtcIso_IsoDate,
  Lib_TimeUtils_LocalDateTimeToUtcIso_LocalParts,
  Lib_TimeUtils_LocalDateTimeToUtcIso_LowMinute,
  Lib_TimeUtils_LocalDateTimeToUtcIso_MidMinute,
  Lib_TimeUtils_LocalDateTimeToUtcIso_MidParts,
  Lib_TimeUtils_LocalDateTimeToUtcIso_MidWallUtcMs,
  Lib_TimeUtils_LocalDateTimeToUtcIso_Minutes,
  Lib_TimeUtils_LocalDateTimeToUtcIso_Month,
  Lib_TimeUtils_LocalDateTimeToUtcIso_Parts,
  Lib_TimeUtils_LocalDateTimeToUtcIso_Returns,
  Lib_TimeUtils_LocalDateTimeToUtcIso_TargetHour,
  Lib_TimeUtils_LocalDateTimeToUtcIso_TargetMinute,
  Lib_TimeUtils_LocalDateTimeToUtcIso_TargetWallUtcMs,
  Lib_TimeUtils_LocalDateTimeToUtcIso_TimeInput,
  Lib_TimeUtils_LocalDateTimeToUtcIso_TimeZone,
  Lib_TimeUtils_LocalDateTimeToUtcIso_Year,
  Lib_TimeUtils_LocalDayBoundsUtc_EndDate,
  Lib_TimeUtils_LocalDayBoundsUtc_NextDate,
  Lib_TimeUtils_LocalDayBoundsUtc_Returns,
  Lib_TimeUtils_LocalDayBoundsUtc_StartDate,
  Lib_TimeUtils_LocalDayBoundsUtc_TimeZone,
  Lib_TimeUtils_ParseTimeOfDayMinutes_ClockPart,
  Lib_TimeUtils_ParseTimeOfDayMinutes_Hour,
  Lib_TimeUtils_ParseTimeOfDayMinutes_Minute,
  Lib_TimeUtils_ParseTimeOfDayMinutes_Parts,
  Lib_TimeUtils_ParseTimeOfDayMinutes_Period,
  Lib_TimeUtils_ParseTimeOfDayMinutes_RawHour,
  Lib_TimeUtils_ParseTimeOfDayMinutes_RawMinute,
  Lib_TimeUtils_ParseTimeOfDayMinutes_Returns,
  Lib_TimeUtils_ParseTimeOfDayMinutes_TimeInput,
  Lib_TimeUtils_ParseTimeOfDayMinutes_Trimmed,
  Lib_TimeUtils_ParseTimeOfDayMinutes_Upper,
  Lib_TimeUtils_ReadPartNumber_Fallback,
  Lib_TimeUtils_ReadPartNumber_Parsed,
  Lib_TimeUtils_ReadPartNumber_Part,
  Lib_TimeUtils_ReadPartNumber_Parts,
  Lib_TimeUtils_ReadPartNumber_Returns,
  Lib_TimeUtils_ReadPartNumber_Type,
  Lib_TimeUtils_WeekdayIndexMap,
} from '../types/lib/time-utils.d.ts';

/**
 * Lib - Time Utils - Weekday Index Map.
 *
 * Maps short English weekday abbreviations from Intl.DateTimeFormat into
 * zero-based day indices matching workweek_start_day (Sunday = 0).
 *
 * @since 1.0.0
 */
const weekdayIndexMap: Lib_TimeUtils_WeekdayIndexMap = {
  Fri: 5,
  Mon: 1,
  Sat: 6,
  Sun: 0,
  Thu: 4,
  Tue: 2,
  Wed: 3,
};

/**
 * Lib - Time Utils - Add Calendar Days.
 *
 * Adds or subtracts whole calendar days on a YYYY-MM-DD date string without
 * local-timezone drift.
 *
 * @param {Lib_TimeUtils_AddCalendarDays_IsoDate}   isoDate   - Iso date.
 * @param {Lib_TimeUtils_AddCalendarDays_DeltaDays} deltaDays - Delta days.
 *
 * @returns {Lib_TimeUtils_AddCalendarDays_Returns}
 *
 * @since 1.0.0
 */
export function addCalendarDays(isoDate: Lib_TimeUtils_AddCalendarDays_IsoDate, deltaDays: Lib_TimeUtils_AddCalendarDays_DeltaDays): Lib_TimeUtils_AddCalendarDays_Returns {
  const parts: Lib_TimeUtils_AddCalendarDays_Parts = isoDate.split('-');
  const utcMs: Lib_TimeUtils_AddCalendarDays_UtcMs = Date.UTC(
    Number(parts[0]),
    Number(parts[1]) - 1,
    Number(parts[2]) + deltaDays,
  );

  return new Date(utcMs).toISOString().slice(0, 10);
}

/**
 * Lib - Time Utils - Compute Pay Period Bounds.
 *
 * Computes inclusive start and end YYYY-MM-DD dates for the pay period covering
 * one company workday under the configured schedule type.
 *
 * @param {Lib_TimeUtils_ComputePayPeriodBounds_WorkDate} workDate - Work date.
 * @param {Lib_TimeUtils_ComputePayPeriodBounds_Settings} settings - Settings.
 *
 * @returns {Lib_TimeUtils_ComputePayPeriodBounds_Returns}
 *
 * @since 1.0.0
 */
export function computePayPeriodBounds(workDate: Lib_TimeUtils_ComputePayPeriodBounds_WorkDate, settings: Lib_TimeUtils_ComputePayPeriodBounds_Settings): Lib_TimeUtils_ComputePayPeriodBounds_Returns {
  const parts: Lib_TimeUtils_ComputePayPeriodBounds_Parts = workDate.split('-');
  const year: Lib_TimeUtils_ComputePayPeriodBounds_Year = Number(parts[0]);
  const month: Lib_TimeUtils_ComputePayPeriodBounds_Month = Number(parts[1]);
  const day: Lib_TimeUtils_ComputePayPeriodBounds_Day = Number(parts[2]);

  if (settings['pay_period_type'] === 'monthly') {
    const lastDay: Lib_TimeUtils_ComputePayPeriodBounds_LastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();

    return {
      endDate: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`,
      startDate: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-01`,
    };
  }

  if (settings['pay_period_type'] === 'semimonthly') {
    if (day <= 15) {
      return {
        endDate: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-15`,
        startDate: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-01`,
      };
    }

    const lastDay: Lib_TimeUtils_ComputePayPeriodBounds_LastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();

    return {
      endDate: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`,
      startDate: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-16`,
    };
  }

  const spanDays: Lib_TimeUtils_ComputePayPeriodBounds_SpanDays = (settings['pay_period_type'] === 'weekly') ? 7 : 14;
  const workUtc: Lib_TimeUtils_ComputePayPeriodBounds_WorkUtc = Date.UTC(year, month - 1, day);
  const anchorParts: Lib_TimeUtils_ComputePayPeriodBounds_Parts = (settings['pay_period_anchor_date'] ?? workDate).split('-');
  const anchorUtc: Lib_TimeUtils_ComputePayPeriodBounds_AnchorUtc = Date.UTC(Number(anchorParts[0]), Number(anchorParts[1]) - 1, Number(anchorParts[2]));
  const dayDiff: Lib_TimeUtils_ComputePayPeriodBounds_DayDiff = Math.floor((workUtc - anchorUtc) / 86400000);
  const offset: Lib_TimeUtils_ComputePayPeriodBounds_Offset = ((dayDiff % spanDays) + spanDays) % spanDays;
  const startUtc: Lib_TimeUtils_ComputePayPeriodBounds_StartUtc = workUtc - (offset * 86400000);
  const endUtc: Lib_TimeUtils_ComputePayPeriodBounds_EndUtc = startUtc + ((spanDays - 1) * 86400000);

  return {
    endDate: new Date(endUtc).toISOString().slice(0, 10),
    startDate: new Date(startUtc).toISOString().slice(0, 10),
  };
}

/**
 * Lib - Time Utils - Format Local Time24.
 *
 * Formats a UTC ISO instant as 24-hour HH:MM in the company's configured time
 * zone for prefilling manager edit forms.
 *
 * @param {Lib_TimeUtils_FormatLocalTime24_UtcIso}   utcIso   - Utc iso.
 * @param {Lib_TimeUtils_FormatLocalTime24_TimeZone} timeZone - Time zone.
 *
 * @returns {Lib_TimeUtils_FormatLocalTime24_Returns}
 *
 * @since 1.0.0
 */
export function formatLocalTime24(utcIso: Lib_TimeUtils_FormatLocalTime24_UtcIso, timeZone: Lib_TimeUtils_FormatLocalTime24_TimeZone): Lib_TimeUtils_FormatLocalTime24_Returns {
  const instant: Lib_TimeUtils_FormatLocalTime24_Instant = new Date(utcIso);
  const parts: Lib_TimeUtils_FormatLocalTime24_Parts = getLocalDateParts(instant, timeZone);

  return `${String(parts['hour']).padStart(2, '0')}:${String(parts['minute']).padStart(2, '0')}`;
}

/**
 * Lib - Time Utils - Get Local Date Parts.
 *
 * Extracts numeric date, wall-clock hour and minute, weekday, and YYYY-MM-DD
 * components for a UTC instant in the company's time zone.
 *
 * @param {Lib_TimeUtils_GetLocalDateParts_Instant}  instant  - Instant.
 * @param {Lib_TimeUtils_GetLocalDateParts_TimeZone} timeZone - Time zone.
 *
 * @returns {Lib_TimeUtils_GetLocalDateParts_Returns}
 *
 * @since 1.0.0
 */
export function getLocalDateParts(instant: Lib_TimeUtils_GetLocalDateParts_Instant, timeZone: Lib_TimeUtils_GetLocalDateParts_TimeZone): Lib_TimeUtils_GetLocalDateParts_Returns {
  const parts: Lib_TimeUtils_GetLocalDateParts_Parts = new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    month: '2-digit',
    second: '2-digit',
    timeZone,
    weekday: 'short',
    year: 'numeric',
  }).formatToParts(instant);
  const year: Lib_TimeUtils_GetLocalDateParts_Year = readPartNumber(parts, 'year', 1970);
  const month: Lib_TimeUtils_GetLocalDateParts_Month = readPartNumber(parts, 'month', 1);
  const day: Lib_TimeUtils_GetLocalDateParts_Day = readPartNumber(parts, 'day', 1);
  const hour: Lib_TimeUtils_GetLocalDateParts_Hour = readPartNumber(parts, 'hour', 0) % 24;
  const minute: Lib_TimeUtils_GetLocalDateParts_Minute = readPartNumber(parts, 'minute', 0);
  const second: Lib_TimeUtils_GetLocalDateParts_Second = readPartNumber(parts, 'second', 0);
  const weekdayName: Lib_TimeUtils_GetLocalDateParts_WeekdayName = (parts.find((part) => part['type'] === 'weekday') ?? { value: 'Sun' })['value'];
  const weekday: Lib_TimeUtils_GetLocalDateParts_Weekday = Reflect.get(weekdayIndexMap, weekdayName) ?? 0;

  return {
    day,
    hour,
    isoDate: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    minute,
    month,
    second,
    weekday,
    year,
  };
}

/**
 * Lib - Time Utils - Get Or Create Pay Period For Date.
 *
 * Looks up the pay_periods row covering a company work date or inserts a new
 * open pay period matching the current schedule settings.
 *
 * @param {Lib_TimeUtils_GetOrCreatePayPeriodForDate_Records}  records  - Records.
 * @param {Lib_TimeUtils_GetOrCreatePayPeriodForDate_WorkDate} workDate - Work date.
 * @param {Lib_TimeUtils_GetOrCreatePayPeriodForDate_Settings} settings - Settings.
 *
 * @returns {Lib_TimeUtils_GetOrCreatePayPeriodForDate_Returns}
 *
 * @since 1.0.0
 */
export function getOrCreatePayPeriodForDate(records: Lib_TimeUtils_GetOrCreatePayPeriodForDate_Records, workDate: Lib_TimeUtils_GetOrCreatePayPeriodForDate_WorkDate, settings: Lib_TimeUtils_GetOrCreatePayPeriodForDate_Settings): Lib_TimeUtils_GetOrCreatePayPeriodForDate_Returns {
  const existing: Lib_TimeUtils_GetOrCreatePayPeriodForDate_Existing = records.get(
    'SELECT id FROM pay_periods WHERE start_date <= ? AND end_date >= ? ORDER BY start_date DESC LIMIT 1;',
    [
      workDate,
      workDate,
    ],
  );

  if (existing !== undefined) {
    return Number(existing['id']);
  }

  const bounds: Lib_TimeUtils_GetOrCreatePayPeriodForDate_Bounds = computePayPeriodBounds(workDate, settings);
  let startDate: Lib_TimeUtils_GetOrCreatePayPeriodForDate_StartDate = bounds['startDate'];
  let endDate: Lib_TimeUtils_GetOrCreatePayPeriodForDate_EndDate = bounds['endDate'];
  const priorOverlap: Lib_TimeUtils_GetOrCreatePayPeriodForDate_OverlapRow = records.get(
    'SELECT end_date FROM pay_periods WHERE end_date >= ? AND end_date < ? ORDER BY end_date DESC LIMIT 1;',
    [
      startDate,
      workDate,
    ],
  );

  if (priorOverlap !== undefined && typeof priorOverlap['end_date'] === 'string') {
    startDate = addCalendarDays(priorOverlap['end_date'], 1);
  }

  const nextOverlap: Lib_TimeUtils_GetOrCreatePayPeriodForDate_OverlapRow = records.get(
    'SELECT start_date FROM pay_periods WHERE start_date > ? AND start_date <= ? ORDER BY start_date ASC LIMIT 1;',
    [
      workDate,
      endDate,
    ],
  );

  if (nextOverlap !== undefined && typeof nextOverlap['start_date'] === 'string') {
    endDate = addCalendarDays(nextOverlap['start_date'], -1);
  }

  const inserted: Lib_TimeUtils_GetOrCreatePayPeriodForDate_Inserted = records.run(
    'INSERT INTO pay_periods (start_date, end_date, state, revision) VALUES (?, ?, \'open\', 0);',
    [
      startDate,
      endDate,
    ],
  );

  return Number(inserted['lastInsertRowid']);
}

/**
 * Lib - Time Utils - Get Time Zone Abbreviation.
 *
 * Formats the short zone abbreviation (such as CST or CDT) for a UTC instant
 * in the company's time zone so DST change-night entries stay unambiguous.
 *
 * @param {Lib_TimeUtils_GetTimeZoneAbbreviation_Instant}  instant  - Instant.
 * @param {Lib_TimeUtils_GetTimeZoneAbbreviation_TimeZone} timeZone - Time zone.
 *
 * @returns {Lib_TimeUtils_GetTimeZoneAbbreviation_Returns}
 *
 * @since 1.0.0
 */
export function getTimeZoneAbbreviation(instant: Lib_TimeUtils_GetTimeZoneAbbreviation_Instant, timeZone: Lib_TimeUtils_GetTimeZoneAbbreviation_TimeZone): Lib_TimeUtils_GetTimeZoneAbbreviation_Returns {
  const dateObj: Lib_TimeUtils_GetTimeZoneAbbreviation_DateObj = (instant instanceof Date) ? instant : new Date(instant);
  const parts: Lib_TimeUtils_GetTimeZoneAbbreviation_Parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'short',
  }).formatToParts(dateObj);
  const part: Lib_TimeUtils_GetTimeZoneAbbreviation_Part = parts.find((item) => item['type'] === 'timeZoneName');

  return (part !== undefined) ? part['value'] : timeZone;
}

/**
 * Lib - Time Utils - Get Workday Bounds Utc.
 *
 * Computes inclusive start and exclusive end UTC ISO timestamps for one
 * company workday beginning at workweekStartHour on the local wall clock.
 *
 * @param {Lib_TimeUtils_GetWorkdayBoundsUtc_WorkdayDate}       workdayDate       - Workday date.
 * @param {Lib_TimeUtils_GetWorkdayBoundsUtc_WorkweekStartHour} workweekStartHour - Workweek start hour.
 * @param {Lib_TimeUtils_GetWorkdayBoundsUtc_TimeZone}          timeZone          - Time zone.
 *
 * @returns {Lib_TimeUtils_GetWorkdayBoundsUtc_Returns}
 *
 * @since 1.0.0
 */
export function getWorkdayBoundsUtc(workdayDate: Lib_TimeUtils_GetWorkdayBoundsUtc_WorkdayDate, workweekStartHour: Lib_TimeUtils_GetWorkdayBoundsUtc_WorkweekStartHour, timeZone: Lib_TimeUtils_GetWorkdayBoundsUtc_TimeZone): Lib_TimeUtils_GetWorkdayBoundsUtc_Returns {
  const hourStr: Lib_TimeUtils_GetWorkdayBoundsUtc_HourStr = `${String(workweekStartHour).padStart(2, '0')}:00`;
  const nextDate: Lib_TimeUtils_GetWorkdayBoundsUtc_NextDate = addCalendarDays(workdayDate, 1);

  return {
    endUtcIso: localDateTimeToUtcIso(nextDate, hourStr, timeZone),
    startUtcIso: localDateTimeToUtcIso(workdayDate, hourStr, timeZone),
  };
}

/**
 * Lib - Time Utils - Get Workday Date For Instant.
 *
 * Resolves the company workday YYYY-MM-DD date containing a UTC instant while
 * honoring a configured workweek_start_hour boundary on the local wall clock.
 *
 * @param {Lib_TimeUtils_GetWorkdayDateForInstant_Instant}           instant           - Instant.
 * @param {Lib_TimeUtils_GetWorkdayDateForInstant_WorkweekStartHour} workweekStartHour - Workweek start hour.
 * @param {Lib_TimeUtils_GetWorkdayDateForInstant_TimeZone}          timeZone          - Time zone.
 *
 * @returns {Lib_TimeUtils_GetWorkdayDateForInstant_Returns}
 *
 * @since 1.0.0
 */
export function getWorkdayDateForInstant(instant: Lib_TimeUtils_GetWorkdayDateForInstant_Instant, workweekStartHour: Lib_TimeUtils_GetWorkdayDateForInstant_WorkweekStartHour, timeZone: Lib_TimeUtils_GetWorkdayDateForInstant_TimeZone): Lib_TimeUtils_GetWorkdayDateForInstant_Returns {
  const dateObj: Lib_TimeUtils_GetWorkdayDateForInstant_DateObj = (instant instanceof Date) ? instant : new Date(instant);
  const localParts: Lib_TimeUtils_GetWorkdayDateForInstant_LocalParts = getLocalDateParts(dateObj, timeZone);

  if (workweekStartHour === 0) {
    return localParts['isoDate'];
  }

  const boundaryIso: Lib_TimeUtils_GetWorkdayDateForInstant_BoundaryIso = localDateTimeToUtcIso(
    localParts['isoDate'],
    `${String(workweekStartHour).padStart(2, '0')}:00`,
    timeZone,
  );

  if (dateObj.getTime() < Date.parse(boundaryIso)) {
    return addCalendarDays(localParts['isoDate'], -1);
  }

  return localParts['isoDate'];
}

/**
 * Lib - Time Utils - Get Workweek Bounds Utc.
 *
 * Computes the local-clock UTC start and exclusive end instants for a 7-day
 * workweek along with its actual elapsed hours (167, 168, or 169 on DST).
 *
 * @param {Lib_TimeUtils_GetWorkweekBoundsUtc_WorkweekStartDate} workweekStartDate - Workweek start date.
 * @param {Lib_TimeUtils_GetWorkweekBoundsUtc_WorkweekStartHour} workweekStartHour - Workweek start hour.
 * @param {Lib_TimeUtils_GetWorkweekBoundsUtc_TimeZone}          timeZone          - Time zone.
 *
 * @returns {Lib_TimeUtils_GetWorkweekBoundsUtc_Returns}
 *
 * @since 1.0.0
 */
export function getWorkweekBoundsUtc(workweekStartDate: Lib_TimeUtils_GetWorkweekBoundsUtc_WorkweekStartDate, workweekStartHour: Lib_TimeUtils_GetWorkweekBoundsUtc_WorkweekStartHour, timeZone: Lib_TimeUtils_GetWorkweekBoundsUtc_TimeZone): Lib_TimeUtils_GetWorkweekBoundsUtc_Returns {
  const hourStr: Lib_TimeUtils_GetWorkweekBoundsUtc_HourStr = `${String(workweekStartHour).padStart(2, '0')}:00`;
  const nextWeekDate: Lib_TimeUtils_GetWorkweekBoundsUtc_NextWeekDate = addCalendarDays(workweekStartDate, 7);
  const startUtcIso: Lib_TimeUtils_GetWorkweekBoundsUtc_StartUtcIso = localDateTimeToUtcIso(workweekStartDate, hourStr, timeZone);
  const endUtcIso: Lib_TimeUtils_GetWorkweekBoundsUtc_EndUtcIso = localDateTimeToUtcIso(nextWeekDate, hourStr, timeZone);
  const durationHours: Lib_TimeUtils_GetWorkweekBoundsUtc_DurationHours = Math.round((Date.parse(endUtcIso) - Date.parse(startUtcIso)) / 3600000);

  return {
    durationHours,
    endUtcIso,
    startUtcIso,
    weekEndDate: addCalendarDays(workweekStartDate, 6),
  };
}

/**
 * Lib - Time Utils - Is Dst Change Date.
 *
 * Detects whether a company calendar date spans a daylight-saving shift by
 * checking whether midnight-to-midnight elapsed UTC time differs from 24 hours.
 *
 * @param {Lib_TimeUtils_IsDstChangeDate_IsoDate}  isoDate  - Iso date.
 * @param {Lib_TimeUtils_IsDstChangeDate_TimeZone} timeZone - Time zone.
 *
 * @returns {Lib_TimeUtils_IsDstChangeDate_Returns}
 *
 * @since 1.0.0
 */
export function isDstChangeDate(isoDate: Lib_TimeUtils_IsDstChangeDate_IsoDate, timeZone: Lib_TimeUtils_IsDstChangeDate_TimeZone): Lib_TimeUtils_IsDstChangeDate_Returns {
  const bounds: Lib_TimeUtils_IsDstChangeDate_Bounds = localDayBoundsUtc(isoDate, isoDate, timeZone);
  const spanMs: Lib_TimeUtils_IsDstChangeDate_SpanMs = Date.parse(bounds['endUtcExclusiveIso']) - Date.parse(bounds['startUtcIso']);

  return spanMs !== 86400000;
}

/**
 * Lib - Time Utils - Get Workweek Start Date.
 *
 * Finds the YYYY-MM-DD date of the configured workweek start day on or before
 * the given company workday.
 *
 * @param {Lib_TimeUtils_GetWorkweekStartDate_WorkDate}         workDate         - Work date.
 * @param {Lib_TimeUtils_GetWorkweekStartDate_WorkweekStartDay} workweekStartDay - Workweek start day.
 *
 * @returns {Lib_TimeUtils_GetWorkweekStartDate_Returns}
 *
 * @since 1.0.0
 */
export function getWorkweekStartDate(workDate: Lib_TimeUtils_GetWorkweekStartDate_WorkDate, workweekStartDay: Lib_TimeUtils_GetWorkweekStartDate_WorkweekStartDay): Lib_TimeUtils_GetWorkweekStartDate_Returns {
  const parts: Lib_TimeUtils_GetWorkweekStartDate_Parts = workDate.split('-');
  const utcDate: Lib_TimeUtils_GetWorkweekStartDate_UtcDate = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
  const weekday: Lib_TimeUtils_GetWorkweekStartDate_Weekday = utcDate.getUTCDay();
  const delta: Lib_TimeUtils_GetWorkweekStartDate_Delta = (((weekday - workweekStartDay) % 7) + 7) % 7;

  return addCalendarDays(workDate, -delta);
}

/**
 * Lib - Time Utils - Is Iso Date String.
 *
 * Checks that a string is a real YYYY-MM-DD calendar date so invalid dates
 * like February 30 are rejected before querying or saving.
 *
 * @param {Lib_TimeUtils_IsIsoDateString_Value} value - Value.
 *
 * @returns {Lib_TimeUtils_IsIsoDateString_Returns}
 *
 * @since 1.0.0
 */
export function isIsoDateString(value: Lib_TimeUtils_IsIsoDateString_Value): Lib_TimeUtils_IsIsoDateString_Returns {
  if (
    value.length !== 10
    || value[4] !== '-'
    || value[7] !== '-'
  ) {
    return false;
  }

  const parts: Lib_TimeUtils_IsIsoDateString_Parts = value.split('-');

  if (parts.length !== 3) {
    return false;
  }

  const year: Lib_TimeUtils_IsIsoDateString_Year = Number(parts[0]);
  const month: Lib_TimeUtils_IsIsoDateString_Month = Number(parts[1]);
  const day: Lib_TimeUtils_IsIsoDateString_Day = Number(parts[2]);

  if (
    Number.isInteger(year) === false
    || Number.isInteger(month) === false
    || Number.isInteger(day) === false
    || month < 1
    || month > 12
    || day < 1
    || day > 31
  ) {
    return false;
  }

  const check: Lib_TimeUtils_IsIsoDateString_Check = new Date(Date.UTC(year, month - 1, day));

  return (
    check.getUTCFullYear() === year
    && check.getUTCMonth() === month - 1
    && check.getUTCDate() === day
  );
}

/**
 * Lib - Time Utils - Local Date Time To Utc Iso.
 *
 * Converts a company-timezone wall date and time (24-hour or AM/PM) into a
 * UTC ISO instant, picking the first valid instant at or after DST transitions.
 *
 * @param {Lib_TimeUtils_LocalDateTimeToUtcIso_IsoDate}   isoDate   - Iso date.
 * @param {Lib_TimeUtils_LocalDateTimeToUtcIso_TimeInput} timeInput - Time input.
 * @param {Lib_TimeUtils_LocalDateTimeToUtcIso_TimeZone}  timeZone  - Time zone.
 *
 * @returns {Lib_TimeUtils_LocalDateTimeToUtcIso_Returns}
 *
 * @since 1.0.0
 */
export function localDateTimeToUtcIso(isoDate: Lib_TimeUtils_LocalDateTimeToUtcIso_IsoDate, timeInput: Lib_TimeUtils_LocalDateTimeToUtcIso_TimeInput, timeZone: Lib_TimeUtils_LocalDateTimeToUtcIso_TimeZone): Lib_TimeUtils_LocalDateTimeToUtcIso_Returns {
  if (isIsoDateString(isoDate) === false) {
    throw new Error('Use YYYY-MM-DD date format.');
  }

  const minutes: Lib_TimeUtils_LocalDateTimeToUtcIso_Minutes = parseTimeOfDayMinutes(timeInput);

  if (minutes === undefined) {
    throw new Error('Enter a valid time, such as 08:30 or 8:30 AM.');
  }

  const parts: Lib_TimeUtils_LocalDateTimeToUtcIso_Parts = isoDate.split('-');
  const year: Lib_TimeUtils_LocalDateTimeToUtcIso_Year = Number(parts[0]);
  const month: Lib_TimeUtils_LocalDateTimeToUtcIso_Month = Number(parts[1]);
  const day: Lib_TimeUtils_LocalDateTimeToUtcIso_Day = Number(parts[2]);
  const targetHour: Lib_TimeUtils_LocalDateTimeToUtcIso_TargetHour = Math.floor(minutes / 60);
  const targetMinute: Lib_TimeUtils_LocalDateTimeToUtcIso_TargetMinute = minutes % 60;
  const targetWallUtcMs: Lib_TimeUtils_LocalDateTimeToUtcIso_TargetWallUtcMs = Date.UTC(year, month - 1, day, targetHour, targetMinute, 0, 0);
  let candidateMs: Lib_TimeUtils_LocalDateTimeToUtcIso_CandidateMs = targetWallUtcMs;

  for (let pass = 0; pass < 3; pass += 1) {
    const localParts: Lib_TimeUtils_LocalDateTimeToUtcIso_LocalParts = getLocalDateParts(new Date(candidateMs), timeZone);
    const actualWallUtcMs: Lib_TimeUtils_LocalDateTimeToUtcIso_ActualWallUtcMs = Date.UTC(
      localParts['year'],
      localParts['month'] - 1,
      localParts['day'],
      localParts['hour'],
      localParts['minute'],
      localParts['second'],
      0,
    );
    const diffMs: Lib_TimeUtils_LocalDateTimeToUtcIso_DiffMs = targetWallUtcMs - actualWallUtcMs;

    if (diffMs === 0) {
      break;
    }

    candidateMs += diffMs;
  }

  const resolvedParts: Lib_TimeUtils_LocalDateTimeToUtcIso_LocalParts = getLocalDateParts(new Date(candidateMs), timeZone);

  // Exact match: on fall-back repeated hours, check 60 min and 30 min earlier to pick the first instant.
  if (
    resolvedParts['isoDate'] === isoDate
    && resolvedParts['hour'] === targetHour
    && resolvedParts['minute'] === targetMinute
  ) {
    for (const shiftMinutes of [
      60,
      30,
    ]) {
      const earlierCandidateMs: Lib_TimeUtils_LocalDateTimeToUtcIso_EarlierCandidateMs = candidateMs - (shiftMinutes * 60000);
      const earlierParts: Lib_TimeUtils_LocalDateTimeToUtcIso_EarlierParts = getLocalDateParts(new Date(earlierCandidateMs), timeZone);

      if (
        earlierParts['isoDate'] === isoDate
        && earlierParts['hour'] === targetHour
        && earlierParts['minute'] === targetMinute
      ) {
        return new Date(earlierCandidateMs).toISOString();
      }
    }

    return new Date(candidateMs).toISOString();
  }

  // Spring-forward nonexistent wall time: binary-search the first UTC minute at or after targetWallUtcMs.
  let lowMinute: Lib_TimeUtils_LocalDateTimeToUtcIso_LowMinute = Math.floor((candidateMs - (3 * 3600000)) / 60000);
  let highMinute: Lib_TimeUtils_LocalDateTimeToUtcIso_HighMinute = Math.floor((candidateMs + (3 * 3600000)) / 60000);

  while (lowMinute < highMinute) {
    const midMinute: Lib_TimeUtils_LocalDateTimeToUtcIso_MidMinute = Math.floor((lowMinute + highMinute) / 2);
    const midParts: Lib_TimeUtils_LocalDateTimeToUtcIso_MidParts = getLocalDateParts(new Date(midMinute * 60000), timeZone);
    const midWallUtcMs: Lib_TimeUtils_LocalDateTimeToUtcIso_MidWallUtcMs = Date.UTC(
      midParts['year'],
      midParts['month'] - 1,
      midParts['day'],
      midParts['hour'],
      midParts['minute'],
      0,
      0,
    );

    if (midWallUtcMs >= targetWallUtcMs) {
      highMinute = midMinute;
    } else {
      lowMinute = midMinute + 1;
    }
  }

  return new Date(lowMinute * 60000).toISOString();
}

/**
 * Lib - Time Utils - Local Day Bounds Utc.
 *
 * Computes inclusive start and exclusive end UTC ISO instants covering an
 * inclusive company date range for History and Review filters.
 *
 * @param {Lib_TimeUtils_LocalDayBoundsUtc_StartDate} startDate - Start date.
 * @param {Lib_TimeUtils_LocalDayBoundsUtc_EndDate}   endDate   - End date.
 * @param {Lib_TimeUtils_LocalDayBoundsUtc_TimeZone}  timeZone  - Time zone.
 *
 * @returns {Lib_TimeUtils_LocalDayBoundsUtc_Returns}
 *
 * @since 1.0.0
 */
export function localDayBoundsUtc(startDate: Lib_TimeUtils_LocalDayBoundsUtc_StartDate, endDate: Lib_TimeUtils_LocalDayBoundsUtc_EndDate, timeZone: Lib_TimeUtils_LocalDayBoundsUtc_TimeZone): Lib_TimeUtils_LocalDayBoundsUtc_Returns {
  const nextDate: Lib_TimeUtils_LocalDayBoundsUtc_NextDate = addCalendarDays(endDate, 1);

  return {
    endUtcExclusiveIso: localDateTimeToUtcIso(nextDate, '00:00', timeZone),
    startUtcIso: localDateTimeToUtcIso(startDate, '00:00', timeZone),
  };
}

/**
 * Lib - Time Utils - Parse Time Of Day Minutes.
 *
 * Parses 24-hour (08:30) or 12-hour (8:30 AM, 5:30 PM) wall-clock inputs into
 * minutes past midnight (0 to 1439), returning undefined for invalid strings.
 *
 * @param {Lib_TimeUtils_ParseTimeOfDayMinutes_TimeInput} timeInput - Time input.
 *
 * @returns {Lib_TimeUtils_ParseTimeOfDayMinutes_Returns}
 *
 * @since 1.0.0
 */
export function parseTimeOfDayMinutes(timeInput: Lib_TimeUtils_ParseTimeOfDayMinutes_TimeInput): Lib_TimeUtils_ParseTimeOfDayMinutes_Returns {
  const trimmed: Lib_TimeUtils_ParseTimeOfDayMinutes_Trimmed = timeInput.trim();

  if (trimmed === '') {
    return undefined;
  }

  const upper: Lib_TimeUtils_ParseTimeOfDayMinutes_Upper = trimmed.toUpperCase();
  let period: Lib_TimeUtils_ParseTimeOfDayMinutes_Period = null;
  let clockPart: Lib_TimeUtils_ParseTimeOfDayMinutes_ClockPart = upper;

  if (upper.endsWith('AM') === true) {
    period = 'AM';
    clockPart = upper.slice(0, -2).trim();
  } else if (upper.endsWith('PM') === true) {
    period = 'PM';
    clockPart = upper.slice(0, -2).trim();
  }

  const parts: Lib_TimeUtils_ParseTimeOfDayMinutes_Parts = clockPart.split(':');

  if (parts.length !== 2) {
    return undefined;
  }

  const rawHour: Lib_TimeUtils_ParseTimeOfDayMinutes_RawHour = (parts[0] ?? '').trim();
  const rawMinute: Lib_TimeUtils_ParseTimeOfDayMinutes_RawMinute = (parts[1] ?? '').trim();

  if (
    rawHour.length < 1
    || rawHour.length > 2
    || rawMinute.length !== 2
  ) {
    return undefined;
  }

  for (const ch of `${rawHour}${rawMinute}`) {
    if (ch < '0' || ch > '9') {
      return undefined;
    }
  }

  let hour: Lib_TimeUtils_ParseTimeOfDayMinutes_Hour = Number(rawHour);
  const minute: Lib_TimeUtils_ParseTimeOfDayMinutes_Minute = Number(rawMinute);

  if (minute < 0 || minute > 59) {
    return undefined;
  }

  if (period !== null) {
    if (hour < 1 || hour > 12) {
      return undefined;
    }

    if (period === 'AM' && hour === 12) {
      hour = 0;
    } else if (period === 'PM' && hour < 12) {
      hour += 12;
    }
  } else if (hour < 0 || hour > 23) {
    return undefined;
  }

  return (hour * 60) + minute;
}

/**
 * Lib - Time Utils - Read Part Number.
 *
 * Reads a numeric DateTimeFormat part value with a safe fallback so callers
 * avoid repeated part lookups.
 *
 * @param {Lib_TimeUtils_ReadPartNumber_Parts}    parts    - Parts.
 * @param {Lib_TimeUtils_ReadPartNumber_Type}     type     - Type.
 * @param {Lib_TimeUtils_ReadPartNumber_Fallback} fallback - Fallback.
 *
 * @returns {Lib_TimeUtils_ReadPartNumber_Returns}
 *
 * @since 1.0.0
 */
function readPartNumber(parts: Lib_TimeUtils_ReadPartNumber_Parts, type: Lib_TimeUtils_ReadPartNumber_Type, fallback: Lib_TimeUtils_ReadPartNumber_Fallback): Lib_TimeUtils_ReadPartNumber_Returns {
  const part: Lib_TimeUtils_ReadPartNumber_Part = parts.find((item) => item['type'] === type);

  if (part === undefined) {
    return fallback;
  }

  const parsed: Lib_TimeUtils_ReadPartNumber_Parsed = Number(part['value']);

  return (Number.isNaN(parsed) === true) ? fallback : parsed;
}
