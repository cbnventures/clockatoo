import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { loadConfig } from '../config.js';
import {
  issueSetPasswordLink,
  prepareFirstAdminSetupClaim,
} from './auth.js';
import { systemClock } from './clock.js';
import { Runner as Database } from './database.js';
import { verifyHistoryChain } from './history.js';
import { migrateRecordsDatabase } from './schema.js';
import { getPublicBaseUrl } from './settings.js';

import type {
  Lib_CliCommands_ParseSignInNameArgument_Arguments,
  Lib_CliCommands_ParseSignInNameArgument_Current,
  Lib_CliCommands_ParseSignInNameArgument_Next,
  Lib_CliCommands_ParseSignInNameArgument_Returns,
  Lib_CliCommands_ParseSignInNameArgument_Trimmed,
  Lib_CliCommands_RunResetAdmin_AdminRows,
  Lib_CliCommands_RunResetAdmin_Arguments,
  Lib_CliCommands_RunResetAdmin_BaseUrl,
  Lib_CliCommands_RunResetAdmin_Clock,
  Lib_CliCommands_RunResetAdmin_Config,
  Lib_CliCommands_RunResetAdmin_DatabasePath,
  Lib_CliCommands_RunResetAdmin_Env,
  Lib_CliCommands_RunResetAdmin_Link,
  Lib_CliCommands_RunResetAdmin_Message,
  Lib_CliCommands_RunResetAdmin_Names,
  Lib_CliCommands_RunResetAdmin_Records,
  Lib_CliCommands_RunResetAdmin_RequestedName,
  Lib_CliCommands_RunResetAdmin_Returns,
  Lib_CliCommands_RunResetAdmin_SelectedAdmin,
  Lib_CliCommands_RunResetAdmin_SetupClaim,
  Lib_CliCommands_RunResetAdmin_SetupCode,
  Lib_CliCommands_RunResetAdmin_SetupExpiresAt,
  Lib_CliCommands_RunResetAdmin_Url,
  Lib_CliCommands_RunVerifyHistory_Config,
  Lib_CliCommands_RunVerifyHistory_DatabasePath,
  Lib_CliCommands_RunVerifyHistory_Env,
  Lib_CliCommands_RunVerifyHistory_Message,
  Lib_CliCommands_RunVerifyHistory_Records,
  Lib_CliCommands_RunVerifyHistory_Returns,
  Lib_CliCommands_RunVerifyHistory_Verification,
} from '../types/lib/cli-commands.d.ts';

/**
 * Lib - CLI Commands - Run Reset Admin.
 *
 * Prints a one-time 15-minute set-password link for an active administrator
 * or generates the first-admin setup code when no administrator exists yet.
 *
 * @param {Lib_CliCommands_RunResetAdmin_Env}       env         - Env.
 * @param {Lib_CliCommands_RunResetAdmin_Arguments} [args]      - Args.
 * @param {Lib_CliCommands_RunResetAdmin_Clock}     [clock]     - Clock.
 *
 * @returns {Lib_CliCommands_RunResetAdmin_Returns}
 *
 * @since 1.0.0
 */
export function runResetAdmin(env: Lib_CliCommands_RunResetAdmin_Env, args: Lib_CliCommands_RunResetAdmin_Arguments = [], clock: Lib_CliCommands_RunResetAdmin_Clock = systemClock): Lib_CliCommands_RunResetAdmin_Returns {
  let records: Lib_CliCommands_RunResetAdmin_Records = undefined;

  try {
    const config: Lib_CliCommands_RunResetAdmin_Config = loadConfig(env);
    const databasePath: Lib_CliCommands_RunResetAdmin_DatabasePath = join(config['configDirectory'], 'database', 'records.sqlite');

    if (existsSync(databasePath) === false) {
      return {
        exitCode: 1,
        output: `Database file not found at ${databasePath}. Start Clockatoo once before running reset-admin.\n`,
      };
    }

    records = new Database(databasePath);

    migrateRecordsDatabase(records, clock);

    const baseUrl: Lib_CliCommands_RunResetAdmin_BaseUrl = getPublicBaseUrl(records)
      ?? config['publicBaseUrl']
      ?? `http://localhost:${String(config['port'])}`;
    const adminRows: Lib_CliCommands_RunResetAdmin_AdminRows = records.all(
      'SELECT id, display_name, username AS sign_in_name FROM users WHERE role = \'admin\' AND status = \'active\' ORDER BY id ASC;',
      [],
    );

    if (adminRows.length === 0) {
      const setupClaim: Lib_CliCommands_RunResetAdmin_SetupClaim = prepareFirstAdminSetupClaim(records, clock);
      const setupCode: Lib_CliCommands_RunResetAdmin_SetupCode = (setupClaim === undefined) ? '' : setupClaim['code'];
      const setupExpiresAt: Lib_CliCommands_RunResetAdmin_SetupExpiresAt = (setupClaim === undefined) ? '' : setupClaim['expiresAt'];

      return {
        exitCode: 0,
        output: [
          'No active administrator exists yet.',
          `Setup code: ${setupCode}`,
          `Expires at ${setupExpiresAt} (works once, 30 minutes).`,
          `Open ${baseUrl} to finish creating the first administrator.`,
          '',
        ].join('\n'),
      };
    }

    const requestedName: Lib_CliCommands_RunResetAdmin_RequestedName = parseSignInNameArgument(args);
    let selectedAdmin: Lib_CliCommands_RunResetAdmin_SelectedAdmin = undefined;

    if (requestedName !== undefined) {
      selectedAdmin = adminRows.find((row) => String(row['sign_in_name'] ?? '').toLowerCase() === requestedName.toLowerCase());

      if (selectedAdmin === undefined) {
        return {
          exitCode: 1,
          output: `No active administrator has sign-in name "${requestedName}".\n`,
        };
      }
    } else if (adminRows.length === 1) {
      selectedAdmin = adminRows[0];
    } else {
      const names: Lib_CliCommands_RunResetAdmin_Names = adminRows.map((row) => String(row['sign_in_name'] ?? row['display_name'])).join(', ');

      return {
        exitCode: 1,
        output: `Multiple active administrators exist (${names}). Pass --sign-in-name <name> to choose one.\n`,
      };
    }

    if (selectedAdmin === undefined) {
      return {
        exitCode: 1,
        output: 'No active administrator found.\n',
      };
    }

    const link: Lib_CliCommands_RunResetAdmin_Link = issueSetPasswordLink(records, Number(selectedAdmin['id']), null, clock);
    const url: Lib_CliCommands_RunResetAdmin_Url = `${baseUrl}/#set-password=${link['token']}`;

    return {
      exitCode: 0,
      output: [
        `One-time password reset link for ${String(selectedAdmin['display_name'])} (${String(selectedAdmin['sign_in_name'] ?? '')}):`,
        url,
        `Expires at ${link['expiresAt']} (works once, 15 minutes).`,
        '',
      ].join('\n'),
    };
  } catch (error) {
    const message: Lib_CliCommands_RunResetAdmin_Message = (error instanceof Error) ? error['message'] : String(error);

    return {
      exitCode: 1,
      output: `${message}\n`,
    };
  } finally {
    if (records !== undefined) {
      records.close();
    }
  }
}

/**
 * Lib - CLI Commands - Run Verify History.
 *
 * Opens records.sqlite and checks the SHA-256 hash chain across every append-
 * only History row, returning exit code 0 when intact and 1 on any break.
 *
 * @param {Lib_CliCommands_RunVerifyHistory_Env} env - Env.
 *
 * @returns {Lib_CliCommands_RunVerifyHistory_Returns}
 *
 * @since 1.0.0
 */
export function runVerifyHistory(env: Lib_CliCommands_RunVerifyHistory_Env): Lib_CliCommands_RunVerifyHistory_Returns {
  let records: Lib_CliCommands_RunVerifyHistory_Records = undefined;

  try {
    const config: Lib_CliCommands_RunVerifyHistory_Config = loadConfig(env);
    const databasePath: Lib_CliCommands_RunVerifyHistory_DatabasePath = join(config['configDirectory'], 'database', 'records.sqlite');

    if (existsSync(databasePath) === false) {
      return {
        exitCode: 1,
        output: `Database file not found at ${databasePath}. Start Clockatoo once before running verify-history.\n`,
      };
    }

    records = new Database(databasePath);

    const verification: Lib_CliCommands_RunVerifyHistory_Verification = verifyHistoryChain(records);

    if (verification['valid'] === false) {
      return {
        exitCode: 1,
        output: `History verification failed at entry ${String(verification['brokenId'] ?? 'unknown')}: ${verification['reason'] ?? 'hash mismatch'}.\n`,
      };
    }

    return {
      exitCode: 0,
      output: `History verified: ${String(verification['checkedCount'])} entries checked, chain intact.\n`,
    };
  } catch (error) {
    const message: Lib_CliCommands_RunVerifyHistory_Message = (error instanceof Error) ? error['message'] : String(error);

    return {
      exitCode: 1,
      output: `${message}\n`,
    };
  } finally {
    if (records !== undefined) {
      records.close();
    }
  }
}

/**
 * Lib - CLI Commands - Parse Sign In Name Argument.
 *
 * Extracts the optional --sign-in-name value from CLI arguments passed to
 * reset-admin without using third-party flag parsers.
 *
 * @param {Lib_CliCommands_ParseSignInNameArgument_Arguments} args - Args.
 *
 * @returns {Lib_CliCommands_ParseSignInNameArgument_Returns}
 *
 * @since 1.0.0
 */
function parseSignInNameArgument(args: Lib_CliCommands_ParseSignInNameArgument_Arguments): Lib_CliCommands_ParseSignInNameArgument_Returns {
  for (let index = 0; index < args.length; index += 1) {
    const current: Lib_CliCommands_ParseSignInNameArgument_Current = args[index];

    if (current === '--sign-in-name') {
      const next: Lib_CliCommands_ParseSignInNameArgument_Next = args[index + 1];

      if (next !== undefined && next.trim() !== '') {
        return next.trim();
      }
    }

    if (current !== undefined && current.startsWith('--sign-in-name=') === true) {
      const trimmed: Lib_CliCommands_ParseSignInNameArgument_Trimmed = current.slice('--sign-in-name='.length).trim();

      if (trimmed !== '') {
        return trimmed;
      }
    }
  }

  return undefined;
}
