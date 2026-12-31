import type { Runner as Database } from '../../../lib/database.js';
import type { Shared_AppSettings } from '../../shared.d.ts';

/**
 * Tests - Lib - Time Utils - Time Utilities.
 *
 * @since 1.0.0
 */
export type Tests_Lib_TimeUtils_TimeUtilities_Directory = string;

export type Tests_Lib_TimeUtils_TimeUtilities_Database = Database | undefined;

/**
 * Tests - Lib - Time Utils - Time Utilities - Converts Company Wall Clock Times Across Standard And Dst Boundaries.
 *
 * @since 1.0.0
 */
export type Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_Winter = string;

export type Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_Summer = string;

export type Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_SpringGap = string;

export type Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_FallBack = string;

export type Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_Bounds_EndUtcExclusiveIso = string;

export type Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_Bounds_StartUtcIso = string;

export type Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_Bounds = {
  endUtcExclusiveIso: Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_Bounds_EndUtcExclusiveIso;
  startUtcIso: Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_Bounds_StartUtcIso;
};

/**
 * Tests - Lib - Time Utils - Time Utilities - Computes Workweeks And Pay Period Bounds Across All Four Schedules.
 *
 * @since 1.0.0
 */
export type Tests_Lib_TimeUtils_TimeUtilities_ComputesWorkweeksAndPayPeriodBoundsAcrossAllFourSchedules_BaseSettings = Shared_AppSettings;

export type Tests_Lib_TimeUtils_TimeUtilities_ComputesWorkweeksAndPayPeriodBoundsAcrossAllFourSchedules_FirstId = number;

export type Tests_Lib_TimeUtils_TimeUtilities_ComputesWorkweeksAndPayPeriodBoundsAcrossAllFourSchedules_SecondId = number;

export type Tests_Lib_TimeUtils_TimeUtilities_ComputesWorkweeksAndPayPeriodBoundsAcrossAllFourSchedules_TransitionId = number;

export type Tests_Lib_TimeUtils_TimeUtilities_ComputesWorkweeksAndPayPeriodBoundsAcrossAllFourSchedules_TransitionRow = Record<string, unknown> | undefined;

/**
 * Tests - Lib - Time Utils - Time Utilities - Detects Dst Change Dates Zone Abbreviations And Non Midnight Workdays.
 *
 * @since 1.0.0
 */
export type Tests_Lib_TimeUtils_TimeUtilities_DetectsDstChangeDatesZoneAbbreviationsAndNonMidnightWorkdays_SpringWeek = {
  durationHours: number;
  endUtcIso: string;
  startUtcIso: string;
  weekEndDate: string;
};

export type Tests_Lib_TimeUtils_TimeUtilities_DetectsDstChangeDatesZoneAbbreviationsAndNonMidnightWorkdays_FallWeek = {
  durationHours: number;
  endUtcIso: string;
  startUtcIso: string;
  weekEndDate: string;
};

export type Tests_Lib_TimeUtils_TimeUtilities_DetectsDstChangeDatesZoneAbbreviationsAndNonMidnightWorkdays_DayBounds = {
  endUtcIso: string;
  startUtcIso: string;
};
