import {
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';
import {
  defaultAppSettings,
  initializeSettings,
} from '../../lib/settings.js';
import {
  addCalendarDays,
  computePayPeriodBounds,
  formatLocalTime24,
  getOrCreatePayPeriodForDate,
  getTimeZoneAbbreviation,
  getWorkdayBoundsUtc,
  getWorkdayDateForInstant,
  getWorkweekBoundsUtc,
  getWorkweekStartDate,
  isDstChangeDate,
  isIsoDateString,
  localDateTimeToUtcIso,
  localDayBoundsUtc,
  parseTimeOfDayMinutes,
} from '../../lib/time-utils.js';

import type {
  Tests_Lib_TimeUtils_TimeUtilities_ComputesWorkweeksAndPayPeriodBoundsAcrossAllFourSchedules_BaseSettings,
  Tests_Lib_TimeUtils_TimeUtilities_ComputesWorkweeksAndPayPeriodBoundsAcrossAllFourSchedules_FirstId,
  Tests_Lib_TimeUtils_TimeUtilities_ComputesWorkweeksAndPayPeriodBoundsAcrossAllFourSchedules_SecondId,
  Tests_Lib_TimeUtils_TimeUtilities_ComputesWorkweeksAndPayPeriodBoundsAcrossAllFourSchedules_TransitionId,
  Tests_Lib_TimeUtils_TimeUtilities_ComputesWorkweeksAndPayPeriodBoundsAcrossAllFourSchedules_TransitionRow,
  Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_Bounds,
  Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_FallBack,
  Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_SpringGap,
  Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_Summer,
  Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_Winter,
  Tests_Lib_TimeUtils_TimeUtilities_Database,
  Tests_Lib_TimeUtils_TimeUtilities_DetectsDstChangeDatesZoneAbbreviationsAndNonMidnightWorkdays_DayBounds,
  Tests_Lib_TimeUtils_TimeUtilities_DetectsDstChangeDatesZoneAbbreviationsAndNonMidnightWorkdays_FallWeek,
  Tests_Lib_TimeUtils_TimeUtilities_DetectsDstChangeDatesZoneAbbreviationsAndNonMidnightWorkdays_SpringWeek,
  Tests_Lib_TimeUtils_TimeUtilities_Directory,
} from '../../types/tests/lib/time-utils.test.d.ts';

/**
 * Tests - Lib - Time Utils - Time Utilities.
 *
 * Verifies calendar date validation, 12-hour and 24-hour time parsing,
 * company-timezone wall-clock conversion across DST, and pay-period bounds.
 *
 * @since 1.0.0
 */
describe('timeUtilities', () => {
  let directory: Tests_Lib_TimeUtils_TimeUtilities_Directory = '';
  let database: Tests_Lib_TimeUtils_TimeUtilities_Database = undefined;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-time-utils-'));

    return;
  });

  afterEach(async () => {
    if (database !== undefined) {
      database.close();
      database = undefined;
    }

    await rm(directory, {
      force: true,
      recursive: true,
    });

    return;
  });

  it('validates real calendar dates and adds days across month boundaries', () => {
    expect(isIsoDateString('2026-12-25')).toBe(true);

    expect(isIsoDateString('2024-02-29')).toBe(true);

    expect(isIsoDateString('2026-02-29')).toBe(false);

    expect(isIsoDateString('2026-13-01')).toBe(false);

    expect(isIsoDateString('25-12-2026')).toBe(false);

    expect(addCalendarDays('2026-12-31', 1)).toBe('2027-01-01');

    expect(addCalendarDays('2026-03-01', -1)).toBe('2026-02-28');

    return;
  });

  it('parses both 24-hour and 12-hour AM/PM wall-clock times', () => {
    expect(parseTimeOfDayMinutes('08:30')).toBe(510);

    expect(parseTimeOfDayMinutes('8:05')).toBe(485);

    expect(parseTimeOfDayMinutes('17:45')).toBe(1065);

    expect(parseTimeOfDayMinutes('12:00 AM')).toBe(0);

    expect(parseTimeOfDayMinutes('12:30 PM')).toBe(750);

    expect(parseTimeOfDayMinutes('5:30 pm')).toBe(1050);

    expect(parseTimeOfDayMinutes('24:00')).toBe(undefined);

    expect(parseTimeOfDayMinutes('13:00 PM')).toBe(undefined);

    expect(parseTimeOfDayMinutes('not a time')).toBe(undefined);

    return;
  });

  it('converts company wall clock times across standard and DST boundaries', () => {
    const winter: Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_Winter = localDateTimeToUtcIso('2026-12-25', '08:00', 'America/Chicago');

    expect(winter).toBe('2026-12-25T14:00:00.000Z');

    expect(formatLocalTime24(winter, 'America/Chicago')).toBe('08:00');

    const summer: Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_Summer = localDateTimeToUtcIso('2026-07-15', '5:30 PM', 'America/Chicago');

    expect(summer).toBe('2026-07-15T22:30:00.000Z');

    // Spring-forward nonexistent 02:30 in America/Chicago on 2026-03-08 resolves to 03:00 CDT (08:00 UTC).
    const springGap: Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_SpringGap = localDateTimeToUtcIso('2026-03-08', '02:30', 'America/Chicago');

    expect(springGap).toBe('2026-03-08T08:00:00.000Z');

    // Fall-back repeated 01:30 in America/Chicago on 2026-11-01 resolves to the first occurrence (06:30 UTC, CDT).
    const fallBack: Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_FallBack = localDateTimeToUtcIso('2026-11-01', '01:30', 'America/Chicago');

    expect(fallBack).toBe('2026-11-01T06:30:00.000Z');

    const bounds: Tests_Lib_TimeUtils_TimeUtilities_ConvertsCompanyWallClockTimesAcrossStandardAndDstBoundaries_Bounds = localDayBoundsUtc('2026-12-25', '2026-12-25', 'America/Chicago');

    expect(bounds).toEqual({
      endUtcExclusiveIso: '2026-12-26T06:00:00.000Z',
      startUtcIso: '2026-12-25T06:00:00.000Z',
    });

    return;
  });

  it('computes workweeks and pay period bounds across all four schedules', () => {
    // 2026-12-25 is a Friday (day 5).
    expect(getWorkweekStartDate('2026-12-25', 0)).toBe('2026-12-20');

    expect(getWorkweekStartDate('2026-12-25', 1)).toBe('2026-12-21');

    expect(getWorkweekStartDate('2026-12-20', 0)).toBe('2026-12-20');

    const baseSettings: Tests_Lib_TimeUtils_TimeUtilities_ComputesWorkweeksAndPayPeriodBoundsAcrossAllFourSchedules_BaseSettings = {
      ...defaultAppSettings,
      pay_period_anchor_date: '2026-12-20',
      pay_period_type: 'biweekly',
    };

    expect(computePayPeriodBounds('2026-12-25', baseSettings)).toEqual({
      endDate: '2027-01-02',
      startDate: '2026-12-20',
    });

    expect(computePayPeriodBounds('2026-12-25', {
      ...baseSettings,
      pay_period_type: 'weekly',
    })).toEqual({
      endDate: '2026-12-26',
      startDate: '2026-12-20',
    });

    expect(computePayPeriodBounds('2026-12-10', {
      ...baseSettings,
      pay_period_type: 'semimonthly',
    })).toEqual({
      endDate: '2026-12-15',
      startDate: '2026-12-01',
    });

    expect(computePayPeriodBounds('2026-12-25', {
      ...baseSettings,
      pay_period_type: 'semimonthly',
    })).toEqual({
      endDate: '2026-12-31',
      startDate: '2026-12-16',
    });

    expect(computePayPeriodBounds('2026-02-14', {
      ...baseSettings,
      pay_period_type: 'monthly',
    })).toEqual({
      endDate: '2026-02-28',
      startDate: '2026-02-01',
    });

    database = new Database(join(directory, 'records.sqlite'));

    migrateRecordsDatabase(database, createFakeClock('2026-12-25T14:00:00.000Z'));

    initializeSettings(database);

    const firstId: Tests_Lib_TimeUtils_TimeUtilities_ComputesWorkweeksAndPayPeriodBoundsAcrossAllFourSchedules_FirstId = getOrCreatePayPeriodForDate(database, '2026-12-25', baseSettings);
    const secondId: Tests_Lib_TimeUtils_TimeUtilities_ComputesWorkweeksAndPayPeriodBoundsAcrossAllFourSchedules_SecondId = getOrCreatePayPeriodForDate(database, '2026-12-28', baseSettings);

    expect(firstId).toBeGreaterThan(0);

    expect(secondId).toBe(firstId);

    // Changing from biweekly (2026-12-20..2027-01-02) to semimonthly must clip the next period to 2027-01-03..2027-01-15 with no overlap.
    const transitionId: Tests_Lib_TimeUtils_TimeUtilities_ComputesWorkweeksAndPayPeriodBoundsAcrossAllFourSchedules_TransitionId = getOrCreatePayPeriodForDate(database, '2027-01-04', {
      ...baseSettings,
      pay_period_type: 'semimonthly',
    });
    const transitionRow: Tests_Lib_TimeUtils_TimeUtilities_ComputesWorkweeksAndPayPeriodBoundsAcrossAllFourSchedules_TransitionRow = database.get('SELECT start_date, end_date FROM pay_periods WHERE id = ?;', [transitionId]);

    expect(transitionRow).toEqual({
      end_date: '2027-01-15',
      start_date: '2027-01-03',
    });

    return;
  });

  it('detects dst change dates zone abbreviations and non midnight workdays', () => {
    expect(isDstChangeDate('2026-03-08', 'America/Chicago')).toBe(true);

    expect(isDstChangeDate('2026-11-01', 'America/Chicago')).toBe(true);

    expect(isDstChangeDate('2026-12-25', 'America/Chicago')).toBe(false);

    expect(getTimeZoneAbbreviation('2026-11-01T06:30:00.000Z', 'America/Chicago')).toBe('CDT');

    expect(getTimeZoneAbbreviation('2026-11-01T07:30:00.000Z', 'America/Chicago')).toBe('CST');

    const springWeek: Tests_Lib_TimeUtils_TimeUtilities_DetectsDstChangeDatesZoneAbbreviationsAndNonMidnightWorkdays_SpringWeek = getWorkweekBoundsUtc('2026-03-08', 0, 'America/Chicago');
    const fallWeek: Tests_Lib_TimeUtils_TimeUtilities_DetectsDstChangeDatesZoneAbbreviationsAndNonMidnightWorkdays_FallWeek = getWorkweekBoundsUtc('2026-11-01', 0, 'America/Chicago');

    expect(springWeek['durationHours']).toBe(167);

    expect(fallWeek['durationHours']).toBe(169);

    // Non-midnight workweek_start_hour = 6: 05:30 AM Tuesday belongs to Monday's workday; 06:00 AM belongs to Tuesday's.
    expect(getWorkdayDateForInstant('2026-12-22T11:30:00.000Z', 6, 'America/Chicago')).toBe('2026-12-21');

    expect(getWorkdayDateForInstant('2026-12-22T12:00:00.000Z', 6, 'America/Chicago')).toBe('2026-12-22');

    const dayBounds: Tests_Lib_TimeUtils_TimeUtilities_DetectsDstChangeDatesZoneAbbreviationsAndNonMidnightWorkdays_DayBounds = getWorkdayBoundsUtc('2026-12-22', 6, 'America/Chicago');

    expect(dayBounds).toEqual({
      endUtcIso: '2026-12-23T12:00:00.000Z',
      startUtcIso: '2026-12-22T12:00:00.000Z',
    });

    return;
  });

  return;
});
