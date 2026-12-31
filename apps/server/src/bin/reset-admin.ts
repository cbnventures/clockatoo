import { runResetAdmin } from '../lib/cli-commands.js';

import type { Bin_ResetAdmin_Result } from '../types/bin/reset-admin.d.ts';

/**
 * Bin - Reset Admin - Result.
 *
 * Prints a one-time password reset link for an administrator and sets the
 * process exit code without emitting raw stack traces.
 *
 * @since 1.0.0
 */
const result: Bin_ResetAdmin_Result = runResetAdmin(process.env, process.argv.slice(2));

if (result['exitCode'] === 0) {
  process.stdout.write(result['output']);
} else {
  process.stderr.write(result['output']);

  process.exitCode = result['exitCode'];
}
