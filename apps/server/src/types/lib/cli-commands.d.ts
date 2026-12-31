import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AccessLinkIssued,
  Shared_CliCommandResult,
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_HistoryVerification,
  Shared_ServerSettings,
} from '../shared.d.ts';

/**
 * Lib - CLI Commands - Parse Sign In Name Argument.
 *
 * @since 1.0.0
 */
export type Lib_CliCommands_ParseSignInNameArgument_Arguments = string[];

export type Lib_CliCommands_ParseSignInNameArgument_Returns = string | undefined;

export type Lib_CliCommands_ParseSignInNameArgument_Current = string | undefined;

export type Lib_CliCommands_ParseSignInNameArgument_Next = string | undefined;

export type Lib_CliCommands_ParseSignInNameArgument_Trimmed = string;

/**
 * Lib - CLI Commands - Run Reset Admin.
 *
 * @since 1.0.0
 */
export type Lib_CliCommands_RunResetAdmin_Env = NodeJS.ProcessEnv;

export type Lib_CliCommands_RunResetAdmin_Arguments = string[];

export type Lib_CliCommands_RunResetAdmin_Clock = Shared_Clock;

export type Lib_CliCommands_RunResetAdmin_Returns = Shared_CliCommandResult;

export type Lib_CliCommands_RunResetAdmin_Config = Shared_ServerSettings;

export type Lib_CliCommands_RunResetAdmin_DatabasePath = string;

export type Lib_CliCommands_RunResetAdmin_Records = Database | undefined;

export type Lib_CliCommands_RunResetAdmin_BaseUrl = string;

export type Lib_CliCommands_RunResetAdmin_AdminRows = Shared_DatabaseRows;

export type Lib_CliCommands_RunResetAdmin_SetupClaim = {
  code: string;
  expiresAt: string;
} | undefined;

export type Lib_CliCommands_RunResetAdmin_SetupCode = string;

export type Lib_CliCommands_RunResetAdmin_SetupExpiresAt = string;

export type Lib_CliCommands_RunResetAdmin_RequestedName = string | undefined;

export type Lib_CliCommands_RunResetAdmin_SelectedAdmin = Shared_DatabaseRow | undefined;

export type Lib_CliCommands_RunResetAdmin_Names = string;

export type Lib_CliCommands_RunResetAdmin_Link = Shared_AccessLinkIssued;

export type Lib_CliCommands_RunResetAdmin_Url = string;

export type Lib_CliCommands_RunResetAdmin_Message = string;

/**
 * Lib - CLI Commands - Run Verify History.
 *
 * @since 1.0.0
 */
export type Lib_CliCommands_RunVerifyHistory_Env = NodeJS.ProcessEnv;

export type Lib_CliCommands_RunVerifyHistory_Returns = Shared_CliCommandResult;

export type Lib_CliCommands_RunVerifyHistory_Config = Shared_ServerSettings;

export type Lib_CliCommands_RunVerifyHistory_DatabasePath = string;

export type Lib_CliCommands_RunVerifyHistory_Records = Database | undefined;

export type Lib_CliCommands_RunVerifyHistory_Verification = Shared_HistoryVerification;

export type Lib_CliCommands_RunVerifyHistory_Message = string;
