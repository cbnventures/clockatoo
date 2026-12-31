import { runVerifyHistory } from '../lib/cli-commands.js';

import type { Bin_VerifyHistory_Result } from '../types/bin/verify-history.d.ts';

/**
 * Bin - Verify History - Result.
 *
 * Verifies the append-only History SHA-256 hash chain and exits with 0 when
 * intact or 1 when tampering or corruption is detected.
 *
 * @since 1.0.0
 */
const result: Bin_VerifyHistory_Result = runVerifyHistory(process.env);

if (result['exitCode'] === 0) {
  process.stdout.write(result['output']);
} else {
  process.stderr.write(result['output']);

  process.exitCode = result['exitCode'];
}
