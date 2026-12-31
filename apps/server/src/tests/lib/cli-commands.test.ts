import { spawnSync } from 'node:child_process';
import {
  mkdir,
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import {
  join,
  resolve,
} from 'node:path';

import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  createFirstAdmin,
  normalizeSetupCode,
  prepareFirstAdminSetupCode,
} from '../../lib/auth.js';
import {
  runResetAdmin,
  runVerifyHistory,
} from '../../lib/cli-commands.js';
import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';
import { initializeSettings } from '../../lib/settings.js';
import { createUser } from '../../lib/users.js';

import type {
  Tests_Lib_CliCommands_CliCommands_Admin,
  Tests_Lib_CliCommands_CliCommands_AmbiguousResult,
  Tests_Lib_CliCommands_CliCommands_BrokenResult,
  Tests_Lib_CliCommands_CliCommands_ChildResult,
  Tests_Lib_CliCommands_CliCommands_Clock,
  Tests_Lib_CliCommands_CliCommands_DatabaseDirectory,
  Tests_Lib_CliCommands_CliCommands_Directory,
  Tests_Lib_CliCommands_CliCommands_Env,
  Tests_Lib_CliCommands_CliCommands_Records,
  Tests_Lib_CliCommands_CliCommands_ResetResult,
  Tests_Lib_CliCommands_CliCommands_SecondAdmin,
  Tests_Lib_CliCommands_CliCommands_SetupCode,
  Tests_Lib_CliCommands_CliCommands_TargetedResult,
  Tests_Lib_CliCommands_CliCommands_VerifyResult,
} from '../../types/tests/lib/cli-commands.test.d.ts';

/**
 * Tests - Lib - CLI Commands - CLI Commands.
 *
 * Covers the reset-admin and verify-history administrative commands in both
 * direct library calls and child-process execution with clean exit codes.
 *
 * @since 1.0.0
 */
describe('cliCommands', () => {
  it('issues one-time admin password reset links and verifies the history chain', async () => {
    const directory: Tests_Lib_CliCommands_CliCommands_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-cli-test-'));

    try {
      const databaseDirectory: Tests_Lib_CliCommands_CliCommands_DatabaseDirectory = join(directory, 'config', 'database');

      await mkdir(databaseDirectory, { recursive: true });

      const clock: Tests_Lib_CliCommands_CliCommands_Clock = createFakeClock('2026-12-25T15:00:00.000Z');
      const records: Tests_Lib_CliCommands_CliCommands_Records = new Database(join(databaseDirectory, 'records.sqlite'));

      migrateRecordsDatabase(records, clock);

      initializeSettings(records);

      const setupCode: Tests_Lib_CliCommands_CliCommands_SetupCode = prepareFirstAdminSetupCode(records, clock);

      // Before any admin exists, reset-admin prints a fleet-format setup code and expiry.
      const beforeAdminReset: Tests_Lib_CliCommands_CliCommands_ResetResult = runResetAdmin({
        CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
        CLOCKATOO_CONFIG_DIRECTORY: join(directory, 'config'),
        CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
        CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
        PUBLIC_BASE_URL: 'https://clock.example.com',
      }, [], clock);

      expect(beforeAdminReset['exitCode']).toBe(0);

      expect(beforeAdminReset['output']).toContain('Setup code: ');

      expect(normalizeSetupCode((beforeAdminReset['output'].split('Setup code: ')[1] ?? '').split('\n')[0] ?? '')).toBeDefined();

      expect(beforeAdminReset['output']).toContain('Expires at 2026-12-25T15:30:00.000Z');

      const refreshedSetupCode: Tests_Lib_CliCommands_CliCommands_SetupCode = prepareFirstAdminSetupCode(records, clock);

      expect(setupCode).toBeDefined();

      const admin: Tests_Lib_CliCommands_CliCommands_Admin = await createFirstAdmin(records, {
        firstName: 'Ada',
        lastName: 'Lovelace',
        password: 'correct-horse-battery',
        setupCode: refreshedSetupCode ?? '',
        signInName: 'ada',
      }, clock);

      records.close();

      const env: Tests_Lib_CliCommands_CliCommands_Env = {
        CLOCKATOO_BACKUPS_DIRECTORY: join(directory, 'backups'),
        CLOCKATOO_CONFIG_DIRECTORY: join(directory, 'config'),
        CLOCKATOO_EPHEMERAL_DIRECTORY: join(directory, 'ephemeral'),
        CLOCKATOO_HELD_DIRECTORY: join(directory, 'held'),
        PUBLIC_BASE_URL: 'https://clock.example.com',
      };

      const resetResult: Tests_Lib_CliCommands_CliCommands_ResetResult = runResetAdmin(env, [], clock);

      expect(resetResult['exitCode']).toBe(0);

      expect(resetResult['output']).toContain('https://clock.example.com/#set-password=');

      const verifyResult: Tests_Lib_CliCommands_CliCommands_VerifyResult = runVerifyHistory(env);

      expect(verifyResult['exitCode']).toBe(0);

      expect(verifyResult['output']).toContain('chain intact');

      // Add a second active admin to confirm disambiguation when multiple admins exist.
      const recordsSecond: Tests_Lib_CliCommands_CliCommands_Records = new Database(join(databaseDirectory, 'records.sqlite'));
      const secondAdmin: Tests_Lib_CliCommands_CliCommands_SecondAdmin = createUser(recordsSecond, {
        displayName: 'Grace Hopper',
        role: 'admin',
        username: 'grace',
      }, {
        actorId: admin['person']['id'],
        actorLabel: 'Ada Lovelace (Admin)',
        clock,
      });

      expect(secondAdmin['role']).toBe('admin');

      recordsSecond.close();

      const ambiguousResult: Tests_Lib_CliCommands_CliCommands_AmbiguousResult = runResetAdmin(env, [], clock);

      expect(ambiguousResult['exitCode']).toBe(1);

      expect(ambiguousResult['output']).toContain('--sign-in-name');

      const targetedResult: Tests_Lib_CliCommands_CliCommands_TargetedResult = runResetAdmin(env, [
        '--sign-in-name',
        'grace',
      ], clock);

      expect(targetedResult['exitCode']).toBe(0);

      expect(targetedResult['output']).toContain('https://clock.example.com/#set-password=');

      // Run bin/verify-history.ts as a child process to confirm exit 0.
      const childResult: Tests_Lib_CliCommands_CliCommands_ChildResult = spawnSync(
        process.execPath,
        [
          '--import',
          'tsx',
          resolve(process.cwd(), 'src/bin/verify-history.ts'),
        ],
        {
          encoding: 'utf8',
          env: {
            ...process.env,
            ...env,
          },
        },
      );

      expect(childResult['status']).toBe(0);

      expect(childResult['stdout']).toContain('chain intact');

      // Tamper directly by dropping triggers to prove verify-history detects breakage.
      const tampered: Tests_Lib_CliCommands_CliCommands_Records = new Database(join(databaseDirectory, 'records.sqlite'));

      tampered.exec('DROP TRIGGER history_no_update;');

      tampered.run('UPDATE history SET summary = ? WHERE id = 1;', ['Tampered summary']);

      tampered.close();

      const brokenResult: Tests_Lib_CliCommands_CliCommands_BrokenResult = runVerifyHistory(env);

      expect(brokenResult['exitCode']).toBe(1);

      expect(brokenResult['output']).toContain('failed');

      // Equals-form --sign-in-name, unknown admin, and missing database path errors.
      const equalsResult: Tests_Lib_CliCommands_CliCommands_TargetedResult = runResetAdmin(env, ['--sign-in-name=grace'], clock);

      expect(equalsResult['exitCode']).toBe(0);

      const unknownAdmin: Tests_Lib_CliCommands_CliCommands_BrokenResult = runResetAdmin(env, ['--sign-in-name=nobody'], clock);

      expect(unknownAdmin['exitCode']).toBe(1);

      const missingEnv: Tests_Lib_CliCommands_CliCommands_Env = {
        CLOCKATOO_CONFIG_DIRECTORY: join(directory, 'missing-config'),
      };

      expect(runResetAdmin(missingEnv, [], clock)['exitCode']).toBe(1);

      expect(runVerifyHistory(missingEnv)['exitCode']).toBe(1);
    } finally {
      await rm(directory, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  return;
});
