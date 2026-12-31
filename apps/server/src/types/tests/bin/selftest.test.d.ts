import type { ExecFileOptions } from 'node:child_process';

/**
 * Tests - Bin - Selftest - Exec File Async.
 *
 * @since 1.0.0
 */
export type Tests_Bin_Selftest_ExecFileAsync_File = string;

export type Tests_Bin_Selftest_ExecFileAsync_Argument = string;

export type Tests_Bin_Selftest_ExecFileAsync_Arguments = Tests_Bin_Selftest_ExecFileAsync_Argument[];

export type Tests_Bin_Selftest_ExecFileAsync_Options = ExecFileOptions;

export type Tests_Bin_Selftest_ExecFileAsync_Output_Stdout = string;

export type Tests_Bin_Selftest_ExecFileAsync_Output_Stderr = string;

export type Tests_Bin_Selftest_ExecFileAsync_Output = {
  stdout: Tests_Bin_Selftest_ExecFileAsync_Output_Stdout;
  stderr: Tests_Bin_Selftest_ExecFileAsync_Output_Stderr;
};

export type Tests_Bin_Selftest_ExecFileAsync = (file: Tests_Bin_Selftest_ExecFileAsync_File, args: Tests_Bin_Selftest_ExecFileAsync_Arguments, options: Tests_Bin_Selftest_ExecFileAsync_Options) => Promise<Tests_Bin_Selftest_ExecFileAsync_Output>;

/**
 * Tests - Bin - Selftest - Selftest Command - Prints The Failure And Exits With Code 1 When A Check Fails.
 *
 * @since 1.0.0
 */
export type Tests_Bin_Selftest_SelftestCommand_PrintsTheFailureAndExitsWithCode1WhenACheckFails_TemporaryRoot = string;

export type Tests_Bin_Selftest_SelftestCommand_PrintsTheFailureAndExitsWithCode1WhenACheckFails_Failure = unknown;

/**
 * Tests - Bin - Selftest - Selftest Command - Prints The Report And Exits With Code 0 When Every Check Passes.
 *
 * @since 1.0.0
 */
export type Tests_Bin_Selftest_SelftestCommand_PrintsTheReportAndExitsWithCode0WhenEveryCheckPasses_Result = Tests_Bin_Selftest_ExecFileAsync_Output;

/**
 * Tests - Bin - Selftest - Server Directory.
 *
 * @since 1.0.0
 */
export type Tests_Bin_Selftest_ServerDirectory = string;
