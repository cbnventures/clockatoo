import {
  describe,
  expect,
  it,
} from 'vitest';

import { createTestCard } from '../../lib/test-card.js';

import type {
  Tests_Lib_TestCard_CreateTestCard_DrawsTheSamePictureEveryTime_First,
  Tests_Lib_TestCard_CreateTestCard_DrawsTheSamePictureEveryTime_Second,
  Tests_Lib_TestCard_CreateTestCard_FillsEveryPixelOpaque_Alphas,
  Tests_Lib_TestCard_CreateTestCard_FillsEveryPixelOpaque_Pixels,
  Tests_Lib_TestCard_CreateTestCard_UsesManyColors_Colors,
  Tests_Lib_TestCard_CreateTestCard_UsesManyColors_Pixels,
} from '../../types/tests/lib/test-card.test.d.ts';

/**
 * Tests - Lib - Test Card - Create Test Card.
 *
 * Checks the synthetic picture the self-test encodes. It stands in for a
 * phone photo, so fixtures never need a real person's face.
 *
 * @since 1.0.0
 */
describe('createTestCard', () => {
  it('fills every pixel opaque', () => {
    const pixels: Tests_Lib_TestCard_CreateTestCard_FillsEveryPixelOpaque_Pixels = createTestCard(32, 24);
    const alphas: Tests_Lib_TestCard_CreateTestCard_FillsEveryPixelOpaque_Alphas = pixels.filter((_value, index) => index % 4 === 3);

    expect(pixels.length).toBe(32 * 24 * 4);

    expect(alphas.every((alpha) => alpha === 255)).toBe(true);

    return;
  });

  it('draws the same picture every time', () => {
    const first: Tests_Lib_TestCard_CreateTestCard_DrawsTheSamePictureEveryTime_First = createTestCard(64, 48);
    const second: Tests_Lib_TestCard_CreateTestCard_DrawsTheSamePictureEveryTime_Second = createTestCard(64, 48);

    expect(Buffer.from(first).equals(Buffer.from(second))).toBe(true);

    return;
  });

  it('uses many colors', () => {
    const pixels: Tests_Lib_TestCard_CreateTestCard_UsesManyColors_Pixels = createTestCard(64, 48);
    const colors: Tests_Lib_TestCard_CreateTestCard_UsesManyColors_Colors = new Set();

    for (let index = 0; index < pixels.length; index += 4) {
      colors.add(`${pixels[index]}-${pixels[index + 1]}-${pixels[index + 2]}`);
    }

    expect(colors.size).toBeGreaterThan(100);

    return;
  });

  return;
});
