import type {
  Shared_Clock,
  Shared_FakeClock,
} from '../shared.d.ts';

/**
 * Lib - Clock - Create Fake Clock.
 *
 * @since 1.0.0
 */
export type Lib_Clock_CreateFakeClock_Initial = Date | string;

export type Lib_Clock_CreateFakeClock_Returns = Shared_FakeClock;

export type Lib_Clock_CreateFakeClock_CurrentMilliseconds = number;

/**
 * Lib - Clock - System Clock.
 *
 * @since 1.0.0
 */
export type Lib_Clock_SystemClock = Shared_Clock;
