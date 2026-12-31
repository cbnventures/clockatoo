import {
  formatReport,
  runSelftest,
  selftestChecks,
} from '../selftest.js';

import type { Bin_Selftest_Report } from '../types/bin/selftest.d.ts';

/**
 * Bin - Selftest - Report.
 *
 * Runs every check once. The command prints the report and exits with
 * code 1 when any check failed, so scripts and image builds can stop on it.
 *
 * @since 1.0.0
 */
const report: Bin_Selftest_Report = await runSelftest(selftestChecks);

process.stdout.write(formatReport(report, {
  architecture: process.arch,
  nodeVersion: process.version,
  platform: process.platform,
}));

if (report['failedCount'] > 0) {
  process.exitCode = 1;
}
