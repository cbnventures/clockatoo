import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  isDebugLogging,
  logDebug,
  logError,
  logInfo,
  logWarn,
  setDebugLogging,
} from '../../lib/logger.js';

import type {
  Tests_Lib_Logger_Logger_Line,
  Tests_Lib_Logger_Logger_StderrLines,
  Tests_Lib_Logger_Logger_StderrSpy,
  Tests_Lib_Logger_Logger_StdoutLines,
  Tests_Lib_Logger_Logger_StdoutSpy,
  Tests_Lib_Logger_Logger_Timestamp,
} from '../../types/tests/lib/logger.test.d.ts';

/**
 * Tests - Lib - Logger - Logger.
 *
 * Verifies the shared container log line format, stream routing, newline
 * flattening, and runtime debug logging toggle.
 *
 * @since 1.0.0
 */
describe('logger', () => {
  let stdoutLines: Tests_Lib_Logger_Logger_StdoutLines = [];
  let stderrLines: Tests_Lib_Logger_Logger_StderrLines = [];
  let stdoutSpy: Tests_Lib_Logger_Logger_StdoutSpy = undefined;
  let stderrSpy: Tests_Lib_Logger_Logger_StderrSpy = undefined;

  beforeEach(() => {
    stdoutLines = [];
    stderrLines = [];
    setDebugLogging(false);

    stdoutSpy = vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      stdoutLines.push(String(chunk));

      return true;
    });
    stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation((chunk) => {
      stderrLines.push(String(chunk));

      return true;
    });

    return;
  });

  afterEach(() => {
    if (stdoutSpy !== undefined) {
      stdoutSpy.mockRestore();
    }

    if (stderrSpy !== undefined) {
      stderrSpy.mockRestore();
    }

    setDebugLogging(false);

    return;
  });

  it('writes timestamped INFO lines to stdout and WARN/ERROR lines to stderr', () => {
    logInfo('server', 'Ready on port 22606');
    logWarn('server', 'Setup code: ABCDE-FGHIJ-KLMNP');
    logError('http', 'Request failed: boom');

    expect(stdoutLines).toHaveLength(1);

    const infoLine: Tests_Lib_Logger_Logger_Line = stdoutLines[0] ?? '';
    const infoTimestamp: Tests_Lib_Logger_Logger_Timestamp = infoLine.slice(0, 20);

    expect(Number.isNaN(Date.parse(infoTimestamp))).toBe(false);

    expect(infoLine.slice(20)).toBe(' INFO server: Ready on port 22606\n');

    expect(stderrLines).toHaveLength(2);

    expect((stderrLines[0] ?? '').slice(20)).toBe(' WARN server: Setup code: ABCDE-FGHIJ-KLMNP\n');

    expect((stderrLines[1] ?? '').slice(20)).toBe(' ERROR http: Request failed: boom\n');

    return;
  });

  it('flattens carriage returns and line breaks into spaces on one line', () => {
    logInfo('scheduler', [
      'First line\r',
      'Second line',
      'Third line',
    ].join('\n'));

    expect(stdoutLines).toHaveLength(1);

    expect((stdoutLines[0] ?? '').slice(20)).toBe(' INFO scheduler: First line  Second line Third line\n');

    return;
  });

  it('writes DEBUG lines only while debug logging is turned on', () => {
    expect(isDebugLogging()).toBe(false);

    logDebug('http', 'Hidden debug line');

    expect(stdoutLines).toHaveLength(0);

    setDebugLogging(true);

    expect(isDebugLogging()).toBe(true);

    logDebug('http', 'Visible debug line');

    expect(stdoutLines).toHaveLength(1);

    expect((stdoutLines[0] ?? '').slice(20)).toBe(' DEBUG http: Visible debug line\n');

    return;
  });

  return;
});
