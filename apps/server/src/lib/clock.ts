import type {
  Lib_Clock_CreateFakeClock_CurrentMilliseconds,
  Lib_Clock_CreateFakeClock_Initial,
  Lib_Clock_CreateFakeClock_Returns,
  Lib_Clock_SystemClock,
} from '../types/lib/clock.d.ts';

/**
 * Lib - Clock - System Clock.
 *
 * Default server time adapter. Every punch timestamp and session expiry reads
 * server time through this boundary so tests can control time cleanly.
 *
 * @since 1.0.0
 */
export const systemClock: Lib_Clock_SystemClock = {
  now: () => new Date(),
};

/**
 * Lib - Clock - Create Fake Clock.
 *
 * Builds an adjustable clock for unit and integration tests so expiry windows,
 * double-tap guards, and shift rules stay deterministic.
 *
 * @param {Lib_Clock_CreateFakeClock_Initial} initial - Initial.
 *
 * @returns {Lib_Clock_CreateFakeClock_Returns}
 *
 * @since 1.0.0
 */
export function createFakeClock(initial: Lib_Clock_CreateFakeClock_Initial): Lib_Clock_CreateFakeClock_Returns {
  let currentMilliseconds: Lib_Clock_CreateFakeClock_CurrentMilliseconds = (typeof initial === 'string') ? Date.parse(initial) : initial.getTime();

  return {
    advanceMilliseconds: (milliseconds) => {
      currentMilliseconds += milliseconds;

      return;
    },
    now: () => new Date(currentMilliseconds),
    set: (instant) => {
      currentMilliseconds = (typeof instant === 'string') ? Date.parse(instant) : instant.getTime();

      return;
    },
  };
}
