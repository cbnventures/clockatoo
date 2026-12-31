import type {
  Selftest_FormatReport_Returns,
  Selftest_RunSelftest_Returns,
} from '../selftest.d.ts';

/**
 * Tests - Selftest - Format Report - Counts The Failed Checks.
 *
 * @since 1.0.0
 */
export type Tests_Selftest_FormatReport_CountsTheFailedChecks_Text = Selftest_FormatReport_Returns;

/**
 * Tests - Selftest - Format Report - Lists Every Check And Says When All Passed.
 *
 * @since 1.0.0
 */
export type Tests_Selftest_FormatReport_ListsEveryCheckAndSaysWhenAllPassed_Text = Selftest_FormatReport_Returns;

/**
 * Tests - Selftest - Run Selftest - Leaves No Temporary Files Behind.
 *
 * @since 1.0.0
 */
export type Tests_Selftest_RunSelftest_LeavesNoTemporaryFilesBehind_OriginalTemporaryDirectory = string | undefined;

export type Tests_Selftest_RunSelftest_LeavesNoTemporaryFilesBehind_TemporaryRoot = string;

export type Tests_Selftest_RunSelftest_LeavesNoTemporaryFilesBehind_Leftover = string;

export type Tests_Selftest_RunSelftest_LeavesNoTemporaryFilesBehind_Leftovers = Tests_Selftest_RunSelftest_LeavesNoTemporaryFilesBehind_Leftover[];

/**
 * Tests - Selftest - Run Selftest - Passes Every Check On This Machine.
 *
 * @since 1.0.0
 */
export type Tests_Selftest_RunSelftest_PassesEveryCheckOnThisMachine_Report = Awaited<Selftest_RunSelftest_Returns>;

/**
 * Tests - Selftest - Run Selftest - Reports A Failing Check Without Stopping The Others.
 *
 * @since 1.0.0
 */
export type Tests_Selftest_RunSelftest_ReportsAFailingCheckWithoutStoppingTheOthers_Report = Awaited<Selftest_RunSelftest_Returns>;
