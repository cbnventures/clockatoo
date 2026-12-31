import {
  describe,
  expect,
  it,
} from 'vitest';

import { Runner as Qr } from '../../lib/qr.js';

import type {
  Tests_Lib_Qr_Runner_DrawsAQrCodeAsSvg_Svg,
  Tests_Lib_Qr_Runner_GrowsTheCodeForLongerText_Long,
  Tests_Lib_Qr_Runner_GrowsTheCodeForLongerText_Short,
} from '../../types/tests/lib/qr.test.d.ts';

/**
 * Tests - Lib - Qr - Runner.
 *
 * Draws real QR codes for sample addresses and checks the SVG output and the
 * symbol size the QR code standard sets for each version.
 *
 * @since 1.0.0
 */
describe('Runner', () => {
  it('draws a QR code as SVG', async () => {
    const svg: Tests_Lib_Qr_Runner_DrawsAQrCodeAsSvg_Svg = await Qr.toSvg('https://clock.example.com/clock');

    expect(svg.startsWith('<svg')).toBe(true);

    expect(svg.includes('<path')).toBe(true);

    expect(svg.trimEnd().endsWith('</svg>')).toBe(true);

    return;
  });

  it('grows the code for longer text', () => {
    const short: Tests_Lib_Qr_Runner_GrowsTheCodeForLongerText_Short = Qr.inspect('https://clock.example.com/clock');
    const long: Tests_Lib_Qr_Runner_GrowsTheCodeForLongerText_Long = Qr.inspect(`https://clock.example.com/clock#${'a'.repeat(200)}`);

    expect(short['size']).toBe(17 + (4 * short['version']));

    expect(long['size']).toBe(17 + (4 * long['version']));

    expect(long['version']).toBeGreaterThan(short['version']);

    return;
  });

  return;
});
