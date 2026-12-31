import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  createFakeClock,
  systemClock,
} from '../../lib/clock.js';

import type {
  Tests_Lib_Clock_CreateFakeClock_ReturnsTheFixedInstantAndAdvancesOnDemand_Clock,
  Tests_Lib_Clock_SystemClock_ReturnsTheCurrentServerInstant_Now,
} from '../../types/tests/lib/clock.test.d.ts';

/**
 * Tests - Lib - Clock - System Clock.
 *
 * Confirms the default clock adapter returns a live server Date instant.
 *
 * @since 1.0.0
 */
describe('systemClock', () => {
  it('returns the current server instant', () => {
    const now: Tests_Lib_Clock_SystemClock_ReturnsTheCurrentServerInstant_Now = systemClock.now();

    expect(now).toBeInstanceOf(Date);

    expect(Number.isNaN(now.getTime())).toBe(false);

    return;
  });

  return;
});

/**
 * Tests - Lib - Clock - Create Fake Clock.
 *
 * Checks the injectable test clock so time-sensitive flows never depend on
 * real wall-clock delays.
 *
 * @since 1.0.0
 */
describe('createFakeClock', () => {
  it('returns the fixed instant and advances on demand', () => {
    const clock: Tests_Lib_Clock_CreateFakeClock_ReturnsTheFixedInstantAndAdvancesOnDemand_Clock = createFakeClock('2026-12-25T14:00:00.000Z');

    expect(clock.now().toISOString()).toBe('2026-12-25T14:00:00.000Z');

    clock.advanceMilliseconds(65000);

    expect(clock.now().toISOString()).toBe('2026-12-25T14:01:05.000Z');

    clock.set('2026-12-26T08:00:00.000Z');

    expect(clock.now().toISOString()).toBe('2026-12-26T08:00:00.000Z');

    return;
  });

  return;
});
