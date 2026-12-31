import {
  mkdtemp,
  readdir,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  formatReport,
  runSelftest,
  selftestChecks,
} from '../selftest.js';

import type {
  Tests_Selftest_FormatReport_CountsTheFailedChecks_Text,
  Tests_Selftest_FormatReport_ListsEveryCheckAndSaysWhenAllPassed_Text,
  Tests_Selftest_RunSelftest_LeavesNoTemporaryFilesBehind_Leftovers,
  Tests_Selftest_RunSelftest_LeavesNoTemporaryFilesBehind_OriginalTemporaryDirectory,
  Tests_Selftest_RunSelftest_LeavesNoTemporaryFilesBehind_TemporaryRoot,
  Tests_Selftest_RunSelftest_PassesEveryCheckOnThisMachine_Report,
  Tests_Selftest_RunSelftest_ReportsAFailingCheckWithoutStoppingTheOthers_Report,
} from '../types/tests/selftest.test.d.ts';

/**
 * Tests - Selftest - Run Selftest.
 *
 * Runs the real checks against the real libraries, and a made-up failing
 * check, to see the report the command prints from.
 *
 * @since 1.0.0
 */
describe('runSelftest', () => {
  it('passes every check on this machine', async () => {
    const report: Tests_Selftest_RunSelftest_PassesEveryCheckOnThisMachine_Report = await runSelftest(selftestChecks);

    expect(report['failedCount']).toBe(0);

    expect(report['results'].map((result) => result['name'])).toEqual([
      'Database',
      'Photo re-encoding',
      'PDF',
      'Spreadsheet',
      'QR code',
    ]);

    expect(report['results'].every((result) => result['passed'] === true && result['detail'] !== '')).toBe(true);

    return;
  });

  it('reports a failing check without stopping the others', async () => {
    const report: Tests_Selftest_RunSelftest_ReportsAFailingCheckWithoutStoppingTheOthers_Report = await runSelftest([
      {
        name: 'First',
        run: async () => 'Fine',
      },
      {
        name: 'Second',
        run: async () => Promise.reject(new Error('Broken library.')),
      },
      {
        name: 'Third',
        run: async () => 'Also fine',
      },
    ]);

    expect(report['failedCount']).toBe(1);

    expect(report['results'].map((result) => [
      result['name'],
      result['passed'],
      result['detail'],
    ])).toEqual([
      [
        'First',
        true,
        'Fine',
      ],
      [
        'Second',
        false,
        'Broken library.',
      ],
      [
        'Third',
        true,
        'Also fine',
      ],
    ]);

    return;
  });

  it('leaves no temporary files behind', async () => {
    const originalTemporaryDirectory: Tests_Selftest_RunSelftest_LeavesNoTemporaryFilesBehind_OriginalTemporaryDirectory = process.env['TMPDIR'];
    const temporaryRoot: Tests_Selftest_RunSelftest_LeavesNoTemporaryFilesBehind_TemporaryRoot = await mkdtemp(join(tmpdir(), 'clockatoo-selftest-test-'));

    // A private temporary folder keeps other runs on this machine from changing what this test sees.
    try {
      Reflect.set(process.env, 'TMPDIR', temporaryRoot);

      await runSelftest(selftestChecks);

      const leftovers: Tests_Selftest_RunSelftest_LeavesNoTemporaryFilesBehind_Leftovers = await readdir(temporaryRoot);

      expect(leftovers).toEqual([]);
    } finally {
      if (originalTemporaryDirectory === undefined) {
        Reflect.deleteProperty(process.env, 'TMPDIR');
      } else {
        Reflect.set(process.env, 'TMPDIR', originalTemporaryDirectory);
      }

      await rm(temporaryRoot, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  return;
});

/**
 * Tests - Selftest - Format Report.
 *
 * Checks the text the command prints, line by line, for a run where every
 * check passed and for a run with a failure.
 *
 * @since 1.0.0
 */
describe('formatReport', () => {
  it('lists every check and says when all passed', () => {
    const text: Tests_Selftest_FormatReport_ListsEveryCheckAndSaysWhenAllPassed_Text = formatReport({
      failedCount: 0,
      results: [
        {
          detail: 'SQLite 3.54.1',
          durationInMilliseconds: 14.2,
          name: 'Database',
          passed: true,
        },
        {
          detail: '1 page',
          durationInMilliseconds: 30.6,
          name: 'PDF',
          passed: true,
        },
      ],
    }, {
      architecture: 'x64',
      nodeVersion: 'v24.22.2',
      platform: 'linux',
    });

    expect(text).toBe([
      'Clockatoo self-test',
      'Node.js v24.22.2 on linux (x64)',
      '',
      'Passed  Database  SQLite 3.54.1 (14 ms)',
      'Passed  PDF       1 page (31 ms)',
      '',
      'All 2 checks passed.',
      '',
    ].join('\n'));

    return;
  });

  it('counts the failed checks', () => {
    const text: Tests_Selftest_FormatReport_CountsTheFailedChecks_Text = formatReport({
      failedCount: 1,
      results: [
        {
          detail: 'SQLite 3.54.1',
          durationInMilliseconds: 14,
          name: 'Database',
          passed: true,
        },
        {
          detail: 'The photo could not be read.',
          durationInMilliseconds: 3,
          name: 'Photo re-encoding',
          passed: false,
        },
      ],
    }, {
      architecture: 'arm64',
      nodeVersion: 'v22.23.5',
      platform: 'darwin',
    });

    expect(text.includes('Failed  Photo re-encoding  The photo could not be read. (3 ms)')).toBe(true);

    expect(text.endsWith('1 of 2 checks failed.\n')).toBe(true);

    return;
  });

  return;
});
