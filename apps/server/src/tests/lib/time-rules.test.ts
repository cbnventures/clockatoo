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
import { verifyHistoryChain } from '../../lib/history.js';
import { createPerson } from '../../lib/people.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';
import {
  getAllSettings,
  initializeSettings,
  updateSettings,
} from '../../lib/settings.js';
import { addManagerTimeEntry } from '../../lib/time-entries.js';
import {
  computePersonPeriodPayroll,
  getEffectiveRulesAt,
  listRuleVersions,
  roundTimestampNearestMinutes,
  scheduleRuleVersion,
} from '../../lib/time-rules.js';
import { getOrCreatePayPeriodForDate } from '../../lib/time-utils.js';
import { createUser } from '../../lib/users.js';

import type {
  Tests_Lib_TimeRules_TimeRulesEngine_Clock,
  Tests_Lib_TimeRules_TimeRulesEngine_Db,
  Tests_Lib_TimeRules_TimeRulesEngine_Directory,
  Tests_Lib_TimeRules_TimeRulesEngine_Number,
  Tests_Lib_TimeRules_TimeRulesEngine_PayrollResult,
  Tests_Lib_TimeRules_TimeRulesEngine_Person,
  Tests_Lib_TimeRules_TimeRulesEngine_Records,
  Tests_Lib_TimeRules_TimeRulesEngine_RuleSnapshot,
  Tests_Lib_TimeRules_TimeRulesEngine_RuleVersion,
  Tests_Lib_TimeRules_TimeRulesEngine_User,
} from '../../types/tests/lib/time-rules.test.d.ts';

/**
 * Tests - Lib - Time Rules - Time Rules Engine.
 *
 * Verifies dated rule_versions, workweek-start changes under 29 CFR 778.302,
 * DST 167h/169h workweeks, outer-punch rounding, breaks, and meal deductions.
 *
 * @since 1.0.0
 */
describe('timeRulesEngine', () => {
  let directory: Tests_Lib_TimeRules_TimeRulesEngine_Directory = '';
  let clock: Tests_Lib_TimeRules_TimeRulesEngine_Clock = createFakeClock('2026-12-01T14:00:00.000Z');
  let records: Tests_Lib_TimeRules_TimeRulesEngine_Records = undefined;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-time-rules-test-'));
    clock = createFakeClock('2026-12-01T14:00:00.000Z');
    records = new Database(join(directory, 'records.sqlite'));

    migrateRecordsDatabase(records, clock);

    initializeSettings(records);

    return;
  });

  afterEach(async () => {
    if (records !== undefined) {
      records.close();
      records = undefined;
    }

    await rm(directory, {
      force: true,
      recursive: true,
    });

    return;
  });

  it('applies nearest rounding only to first clock-in and last clock-out, handles paid short breaks and meal deductions in exact order', () => {
    if (records === undefined) {
      throw new Error('Fixture missing.');
    }

    const db: Tests_Lib_TimeRules_TimeRulesEngine_Db = records;
    const admin: Tests_Lib_TimeRules_TimeRulesEngine_User = createUser(db, {
      displayName: 'Ada Lovelace',
      role: 'admin',
      username: 'ada',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const jane: Tests_Lib_TimeRules_TimeRulesEngine_Person = createPerson(db, {
      checkinName: 'Jane Doe',
      firstName: 'Jane',
      lastName: 'Doe',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    updateSettings(db, {
      company_name: 'Acme Workshop',
      pay_period_anchor_date: '2026-12-06',
      pay_period_type: 'weekly',
      time_zone: 'America/Chicago',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    // Rounding nearest 15 min: 08:07 -> 08:00, 08:08 -> 08:15.
    expect(roundTimestampNearestMinutes(Date.parse('2026-12-07T14:07:00.000Z'), 15, 'America/Chicago')).toBe(Date.parse('2026-12-07T14:00:00.000Z'));

    expect(roundTimestampNearestMinutes(Date.parse('2026-12-07T14:08:00.000Z'), 15, 'America/Chicago')).toBe(Date.parse('2026-12-07T14:15:00.000Z'));

    // Schedule rounding (15 min) + automatic meal deduction (30 min over 6 h) effective next Sunday 2026-12-06.
    const version: Tests_Lib_TimeRules_TimeRulesEngine_RuleVersion = scheduleRuleVersion(db, {
      effectiveDate: '2026-12-06',
      patch: {
        meal_deduction_enabled: true,
        meal_deduction_minutes: 30,
        meal_deduction_threshold_hours: 6,
        paid_short_break_minutes: 20,
        rounding_minutes: 15,
        short_meal_break_upper_minutes: 30,
        weekly_overtime_hours: 40,
      },
      reason: 'Enable 15-min rounding and 30-min meal deduction',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    expect(version['effectiveDate']).toBe('2026-12-06');

    expect(listRuleVersions(db, 'America/Chicago').length).toBe(2);

    // Past week (2026-12-01) still uses original baseline rules (rounding off, meal deduction off).
    const pastRules: Tests_Lib_TimeRules_TimeRulesEngine_RuleSnapshot = getEffectiveRulesAt(db, '2026-12-01T15:00:00.000Z', getAllSettings(db));

    expect(pastRules['rounding_minutes']).toBe(0);

    expect(pastRules['meal_deduction_enabled']).toBe(false);

    // Day 1 (Mon 2026-12-07): 2 shifts separated by a 15-min paid short break (<= 20 min).
    // Outer punches: 08:07 -> rounds to 08:00 (+7 min), 17:08 -> rounds to 17:15 (+7 min).
    // Interior break punches 12:07 and 12:22 MUST NOT be rounded! Gap = 15 min -> PAID.
    // Raw shifts: 240 + 286 = 526 min; rounded outer span gives +14 min; paid short break +15 min = 555 min.
    // No unpaid gap > 20 min exists on Day 1, and Shift 1 (4h07m) <= 6h, Shift 2 (4h53m) <= 6h -> no single shift > 6h!
    addManagerTimeEntry(db, {
      endTime: '12:07',
      personId: jane['id'],
      reasonCode: 'employee_request',
      startTime: '08:07',
      type: 'worked',
      workDate: '2026-12-07',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    addManagerTimeEntry(db, {
      endTime: '17:08',
      personId: jane['id'],
      reasonCode: 'employee_request',
      startTime: '12:22',
      type: 'worked',
      workDate: '2026-12-07',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    // Day 2 (Tue 2026-12-08): Single 8h shift (08:00-16:00 = 480 min) -> > 6h, no unpaid gap -> deduct 30 min -> 450 min.
    addManagerTimeEntry(db, {
      endTime: '16:00',
      personId: jane['id'],
      reasonCode: 'employee_request',
      startTime: '08:00',
      type: 'worked',
      workDate: '2026-12-08',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    // Day 3 (Wed 2026-12-09): Single 8h shift with missedMealBreak=true -> deduction cancelled -> 480 min.
    addManagerTimeEntry(db, {
      endTime: '16:00',
      missedMealBreak: true,
      personId: jane['id'],
      reasonCode: 'employee_request',
      startTime: '08:00',
      type: 'worked',
      workDate: '2026-12-09',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    // Day 4 (Thu 2026-12-10): 7h shift + 30-min unpaid lunch + 2h shift -> unpaid gap > 20 min suppresses meal deduction (S2) -> 420 + 120 = 540 min.
    addManagerTimeEntry(db, {
      endTime: '15:00',
      personId: jane['id'],
      reasonCode: 'employee_request',
      startTime: '08:00',
      type: 'worked',
      workDate: '2026-12-10',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    addManagerTimeEntry(db, {
      endTime: '17:30',
      personId: jane['id'],
      reasonCode: 'employee_request',
      startTime: '15:30',
      type: 'worked',
      workDate: '2026-12-10',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    const periodId: Tests_Lib_TimeRules_TimeRulesEngine_Number = getOrCreatePayPeriodForDate(db, '2026-12-07', getAllSettings(db));
    const payroll: Tests_Lib_TimeRules_TimeRulesEngine_PayrollResult = computePersonPeriodPayroll(db, {
      endDate: '2026-12-12',
      now: new Date('2026-12-13T15:00:00.000Z'),
      overtimeEligible: true,
      payPeriodId: periodId,
      personId: jane['id'],
      startDate: '2026-12-06',
    });

    // Total worked = 555 (Day 1) + 450 (Day 2) + 480 (Day 3) + 540 (Day 4) = 2025 min; roundingDiff = +14 min.
    expect(payroll['totals']['workedMinutes']).toBe(2025);

    expect(payroll['totals']['regularMinutes']).toBe(2025);

    expect(payroll['totals']['weeklyOvertimeMinutes']).toBe(0);

    expect(payroll['totals']['roundingDiffMinutes']).toBe(14);

    expect(verifyHistoryChain(db)['valid']).toBe(true);

    return;
  });

  it('computes 29 CFR 778.302 transition week both ways and selects the larger overtime', () => {
    if (records === undefined) {
      throw new Error('Fixture missing.');
    }

    const db: Tests_Lib_TimeRules_TimeRulesEngine_Db = records;
    const admin: Tests_Lib_TimeRules_TimeRulesEngine_User = createUser(db, {
      displayName: 'Ada Lovelace',
      role: 'admin',
      username: 'ada',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const jane: Tests_Lib_TimeRules_TimeRulesEngine_Person = createPerson(db, {
      checkinName: 'Jane Doe',
      firstName: 'Jane',
      lastName: 'Doe',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    updateSettings(db, {
      company_name: 'Acme Workshop',
      pay_period_anchor_date: '2026-12-27',
      pay_period_type: 'biweekly',
      time_zone: 'America/Chicago',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    // Backdated or missing-reason workweek change must fail.
    expect(() => scheduleRuleVersion(db, {
      effectiveDate: '2026-12-30',
      patch: { workweek_start_day: 3 },
      reason: '   ',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    })).toThrow('reason');

    expect(() => scheduleRuleVersion(db, {
      effectiveDate: '2026-11-25',
      patch: { workweek_start_day: 3 },
      reason: 'Cannot backdate',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    })).toThrow('future');

    // Move workweek start from Sunday 00:00 to Wednesday 00:00 starting Wed 2026-12-30.
    scheduleRuleVersion(db, {
      effectiveDate: '2026-12-30',
      patch: {
        workweek_start_day: 3,
        workweek_start_hour: 0,
      },
      reason: 'Align workweek with production schedule',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    // Must not allow inserting a follow-up rule version before the latest scheduled future rule change.
    expect(() => scheduleRuleVersion(db, {
      effectiveDate: '2026-12-23',
      patch: { weekly_overtime_hours: 38 },
      reason: null,
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    })).toThrow('after the latest scheduled rule change');

    // A (old-only Mon-Tue Dec 28-29): 20h; B (overlap Wed-Fri Dec 30-Jan 1): 30h; C (new-only Mon-Tue Jan 4-5): 16h.
    // Method 1 (overlap in old week): Old=50h (10 OT), New=16h (0 OT) -> 10h OT!
    // Method 2 (overlap in new week): Old=20h (0 OT), New=46h (6 OT) -> 6h OT!
    // Winner: Method 1 (old_week) -> 10h OT (600 min), 56h Regular (3360 min).
    for (const shift of [
      {
        date: '2026-12-28',
        end: '18:00',
        start: '08:00',
      },
      {
        date: '2026-12-29',
        end: '18:00',
        start: '08:00',
      },
      {
        date: '2026-12-30',
        end: '18:00',
        start: '08:00',
      },
      {
        date: '2026-12-31',
        end: '18:00',
        start: '08:00',
      },
      {
        date: '2027-01-01',
        end: '18:00',
        start: '08:00',
      },
      {
        date: '2027-01-04',
        end: '16:00',
        start: '08:00',
      },
      {
        date: '2027-01-05',
        end: '16:00',
        start: '08:00',
      },
    ]) {
      addManagerTimeEntry(db, {
        endTime: shift['end'],
        personId: jane['id'],
        reasonCode: 'employee_request',
        startTime: shift['start'],
        type: 'worked',
        workDate: shift['date'],
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        actorRole: 'admin',
        clock,
      });
    }

    // Add a non-worked holiday entry on an overlap date (2027-01-01): must be counted once, never double-counted.
    addManagerTimeEntry(db, {
      minutes: 480,
      personId: jane['id'],
      reasonCode: 'paid_time_off',
      type: 'holiday',
      workDate: '2027-01-01',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    const periodId: Tests_Lib_TimeRules_TimeRulesEngine_Number = getOrCreatePayPeriodForDate(db, '2026-12-28', getAllSettings(db));
    const payroll: Tests_Lib_TimeRules_TimeRulesEngine_PayrollResult = computePersonPeriodPayroll(db, {
      endDate: '2027-01-09',
      now: new Date('2027-01-10T15:00:00.000Z'),
      overtimeEligible: true,
      payPeriodId: periodId,
      personId: jane['id'],
      startDate: '2026-12-27',
    });

    expect(payroll['hasWorkweekChanged']).toBe(true);

    expect(payroll['totals']['workedMinutes']).toBe(3960);

    expect(payroll['totals']['weeklyOvertimeMinutes']).toBe(600);

    expect(payroll['totals']['regularMinutes']).toBe(3360);

    expect(payroll['totals']['holidayMinutes']).toBe(480);

    expect(payroll['totals']['totalMinutes']).toBe(4440);

    expect(payroll['weeks'].some((week) => (
      week['workweekChanged'] === true
      && week['transitionComparison'] !== null
      && week['transitionComparison']['selectedMethod'] === 'old_week'
    ))).toBe(true);

    return;
  });

  it('handles DST spring-forward 7h and fall-back 9h shifts, split semimonthly workweeks, and exempt employees', () => {
    if (records === undefined) {
      throw new Error('Fixture missing.');
    }

    const db: Tests_Lib_TimeRules_TimeRulesEngine_Db = records;
    const admin: Tests_Lib_TimeRules_TimeRulesEngine_User = createUser(db, {
      displayName: 'Ada Lovelace',
      role: 'admin',
      username: 'ada',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const jane: Tests_Lib_TimeRules_TimeRulesEngine_Person = createPerson(db, {
      checkinName: 'Jane Doe',
      firstName: 'Jane',
      lastName: 'Doe',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    updateSettings(db, {
      company_name: 'Acme Workshop',
      pay_period_type: 'semimonthly',
      time_zone: 'America/Chicago',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    // Back Office 3.2 split workweek example: Sun 2026-12-13..Sat 2026-12-19 split by semimonthly period ending Tue 2026-12-15.
    // Mon-Fri 9h each = 45h -> P1 (Dec 1-15): 18h Reg, 0 OT (Week still open); P2 (Dec 16-31): 22h Reg, 5h OT.
    for (const date of [
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
    ]) {
      addManagerTimeEntry(db, {
        endTime: '17:00',
        personId: jane['id'],
        reasonCode: 'employee_request',
        startTime: '08:00',
        type: 'worked',
        workDate: date,
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        actorRole: 'admin',
        clock,
      });
    }

    const p1Id: Tests_Lib_TimeRules_TimeRulesEngine_Number = getOrCreatePayPeriodForDate(db, '2026-12-14', getAllSettings(db));
    const p2Id: Tests_Lib_TimeRules_TimeRulesEngine_Number = getOrCreatePayPeriodForDate(db, '2026-12-16', getAllSettings(db));
    const p1: Tests_Lib_TimeRules_TimeRulesEngine_PayrollResult = computePersonPeriodPayroll(db, {
      endDate: '2026-12-15',
      now: new Date('2026-12-16T15:00:00.000Z'),
      overtimeEligible: true,
      payPeriodId: p1Id,
      personId: jane['id'],
      startDate: '2026-12-01',
    });
    const p2: Tests_Lib_TimeRules_TimeRulesEngine_PayrollResult = computePersonPeriodPayroll(db, {
      endDate: '2026-12-31',
      now: new Date('2027-01-02T15:00:00.000Z'),
      overtimeEligible: true,
      payPeriodId: p2Id,
      personId: jane['id'],
      startDate: '2026-12-16',
    });

    expect(p1['hasWeekStillOpen']).toBe(true);

    expect(p1['totals']['regularMinutes']).toBe(1080);

    expect(p1['totals']['weeklyOvertimeMinutes']).toBe(0);

    expect(p2['totals']['regularMinutes']).toBe(1320);

    expect(p2['totals']['weeklyOvertimeMinutes']).toBe(300);

    // Daily allocations must match the exact 40h split: Wed 540/0, Thu 540/0, Fri 240/300.
    expect(p2['dailyAllocations'].map((item) => ({
      overtimeMinutes: item['overtimeMinutes'],
      regularMinutes: item['regularMinutes'],
      weekStartDate: item['weekStartDate'],
      workdayDate: item['workdayDate'],
    }))).toEqual([
      {
        overtimeMinutes: 0,
        regularMinutes: 540,
        weekStartDate: '2026-12-13',
        workdayDate: '2026-12-16',
      },
      {
        overtimeMinutes: 0,
        regularMinutes: 540,
        weekStartDate: '2026-12-13',
        workdayDate: '2026-12-17',
      },
      {
        overtimeMinutes: 300,
        regularMinutes: 240,
        weekStartDate: '2026-12-13',
        workdayDate: '2026-12-18',
      },
    ]);

    // Exempt person gets zero overtime even over 40h.
    const p2Exempt: Tests_Lib_TimeRules_TimeRulesEngine_PayrollResult = computePersonPeriodPayroll(db, {
      endDate: '2026-12-31',
      now: new Date('2027-01-02T15:00:00.000Z'),
      overtimeEligible: false,
      payPeriodId: p2Id,
      personId: jane['id'],
      startDate: '2026-12-16',
    });

    expect(p2Exempt['totals']['regularMinutes']).toBe(1620);

    expect(p2Exempt['totals']['weeklyOvertimeMinutes']).toBe(0);

    // DST spring-forward overnight shift: Sat 2026-03-07 22:00 CST (04:00Z) to Sun 2026-03-08 06:00 CDT (11:00Z) = 7h actual!
    addManagerTimeEntry(db, {
      endAt: '2026-03-08T11:00:00.000Z',
      personId: jane['id'],
      reasonCode: 'employee_request',
      startAt: '2026-03-08T04:00:00.000Z',
      type: 'worked',
      workDate: '2026-03-07',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    // DST fall-back overnight shift: Sat 2026-10-31 22:00 CDT (03:00Z) to Sun 2026-11-01 06:00 CST (12:00Z) = 9h actual!
    addManagerTimeEntry(db, {
      endAt: '2026-11-01T12:00:00.000Z',
      personId: jane['id'],
      reasonCode: 'employee_request',
      startAt: '2026-11-01T03:00:00.000Z',
      type: 'worked',
      workDate: '2026-10-31',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    const springPeriodId: Tests_Lib_TimeRules_TimeRulesEngine_Number = getOrCreatePayPeriodForDate(db, '2026-03-07', getAllSettings(db));
    const springPayroll: Tests_Lib_TimeRules_TimeRulesEngine_PayrollResult = computePersonPeriodPayroll(db, {
      endDate: '2026-03-15',
      now: new Date('2026-03-16T15:00:00.000Z'),
      overtimeEligible: true,
      payPeriodId: springPeriodId,
      personId: jane['id'],
      startDate: '2026-03-01',
    });

    expect(springPayroll['totals']['workedMinutes']).toBe(420);

    expect(springPayroll['hasDstChangeNight']).toBe(true);

    expect(springPayroll['weeks'].some((week) => week['dstWeekHours'] === 167)).toBe(true);

    const fallPeriodId: Tests_Lib_TimeRules_TimeRulesEngine_Number = getOrCreatePayPeriodForDate(db, '2026-11-01', getAllSettings(db));
    const fallPayroll: Tests_Lib_TimeRules_TimeRulesEngine_PayrollResult = computePersonPeriodPayroll(db, {
      endDate: '2026-11-15',
      now: new Date('2026-11-16T15:00:00.000Z'),
      overtimeEligible: true,
      payPeriodId: fallPeriodId,
      personId: jane['id'],
      startDate: '2026-11-01',
    });

    // 7h of the 9h shift occurred on Sun 2026-11-01 (05:00Z..12:00Z) inside the Nov 1-15 period; 2h occurred on Oct 31!
    expect(fallPayroll['totals']['workedMinutes']).toBe(420);

    expect(fallPayroll['hasDstChangeNight']).toBe(true);

    expect(fallPayroll['weeks'].some((week) => week['dstWeekHours'] === 169)).toBe(true);

    return;
  });

  return;
});
