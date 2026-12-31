import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_CliCommandResult,
  Shared_FakeClock,
  Shared_StaffSignInResult,
  Shared_UserSummary,
} from '../../shared.d.ts';

/**
 * Tests - Lib - CLI Commands - CLI Commands.
 *
 * @since 1.0.0
 */
export type Tests_Lib_CliCommands_CliCommands_Directory = string;

export type Tests_Lib_CliCommands_CliCommands_DatabaseDirectory = string;

export type Tests_Lib_CliCommands_CliCommands_Env = NodeJS.ProcessEnv;

export type Tests_Lib_CliCommands_CliCommands_Clock = Shared_FakeClock;

export type Tests_Lib_CliCommands_CliCommands_Records = Database;

export type Tests_Lib_CliCommands_CliCommands_SetupCode = string | undefined;

export type Tests_Lib_CliCommands_CliCommands_Admin = Shared_StaffSignInResult;

export type Tests_Lib_CliCommands_CliCommands_SecondAdmin = Shared_UserSummary;

export type Tests_Lib_CliCommands_CliCommands_ResetResult = Shared_CliCommandResult;

export type Tests_Lib_CliCommands_CliCommands_VerifyResult = Shared_CliCommandResult;

export type Tests_Lib_CliCommands_CliCommands_AmbiguousResult = Shared_CliCommandResult;

export type Tests_Lib_CliCommands_CliCommands_TargetedResult = Shared_CliCommandResult;

export type Tests_Lib_CliCommands_CliCommands_BrokenResult = Shared_CliCommandResult;

export type Tests_Lib_CliCommands_CliCommands_ChildResult = {
  status: number | null;
  stderr: string;
  stdout: string;
};
