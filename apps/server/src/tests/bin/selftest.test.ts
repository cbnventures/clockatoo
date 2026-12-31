import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import {
  describe,
  expect,
  it,
} from 'vitest';

import type {
  Tests_Bin_Selftest_ExecFileAsync,
  Tests_Bin_Selftest_SelftestCommand_PrintsTheFailureAndExitsWithCode1WhenACheckFails_Failure,
  Tests_Bin_Selftest_SelftestCommand_PrintsTheFailureAndExitsWithCode1WhenACheckFails_TemporaryRoot,
  Tests_Bin_Selftest_SelftestCommand_PrintsTheReportAndExitsWithCode0WhenEveryCheckPasses_Result,
  Tests_Bin_Selftest_ServerDirectory,
} from '../../types/tests/bin/selftest.test.d.ts';

/**
 * Tests - Bin - Selftest - Exec File Async.
 *
 * Runs a child process and resolves with its output. It rejects when the
 * process exits with any code other than 0.
 *
 * @since 1.0.0
 */
const execFileAsync: Tests_Bin_Selftest_ExecFileAsync = promisify(execFile);

/**
 * Tests - Bin - Selftest - Server Directory.
 *
 * The server workspace folder, so the command runs from the same place as
 * its package script.
 *
 * @since 1.0.0
 */
const serverDirectory: Tests_Bin_Selftest_ServerDirectory = fileURLToPath(new URL('../../..', import.meta.url));

/**
 * Tests - Bin - Selftest - Selftest Command.
 *
 * Starts the real command in its own Node.js process, the way the image runs
 * it, and checks the printed report and the exit code.
 *
 * @since 1.0.0
 */
describe('selftest command', () => {
  it('prints the report and exits with code 0 when every check passes', async () => {
    const result: Tests_Bin_Selftest_SelftestCommand_PrintsTheReportAndExitsWithCode0WhenEveryCheckPasses_Result = await execFileAsync(process.execPath, [
      '--import',
      'tsx',
      'src/bin/selftest.ts',
    ], {
      cwd: serverDirectory,
      env: {
        ...process.env,
        TSX_DISABLE_CACHE: '1',
      },
      timeout: 25000,
    });

    expect(result['stdout'].startsWith('Clockatoo self-test\n')).toBe(true);

    expect(result['stdout'].includes('Passed  Database')).toBe(true);

    expect(result['stdout'].endsWith('All 5 checks passed.\n')).toBe(true);

    return;
  });

  it('prints the failure and exits with code 1 when a check fails', async () => {
    const temporaryRoot: Tests_Bin_Selftest_SelftestCommand_PrintsTheFailureAndExitsWithCode1WhenACheckFails_TemporaryRoot = await mkdtemp(join(tmpdir(), 'clockatoo-selftest-test-'));

    // A temporary folder that does not exist makes the database check fail. Both tests turn the tsx cache off, so nothing is written to the shared temporary folder.
    try {
      const failure: Tests_Bin_Selftest_SelftestCommand_PrintsTheFailureAndExitsWithCode1WhenACheckFails_Failure = await execFileAsync(process.execPath, [
        '--import',
        'tsx',
        'src/bin/selftest.ts',
      ], {
        cwd: serverDirectory,
        env: {
          ...process.env,
          TMPDIR: join(temporaryRoot, 'missing'),
          TSX_DISABLE_CACHE: '1',
        },
        timeout: 25000,
      }).then(() => undefined, (error) => error);

      expect(failure).toMatchObject({
        code: 1,
        stdout: expect.stringContaining('Failed  Database'),
      });

      expect(failure).toMatchObject({ stdout: expect.stringContaining('\n1 of 5 checks failed.\n') });
    } finally {
      await rm(temporaryRoot, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  return;
});
