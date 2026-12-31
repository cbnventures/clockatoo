import { deflateSync } from 'node:zlib';

import {
  describe,
  expect,
  it,
} from 'vitest';

import { Runner as Image } from '../../lib/image.js';
import {
  defaultLogoAccentPalette,
  resolveLogoAccentPalette,
} from '../../lib/logo-accent.js';

import type {
  Tests_Lib_LogoAccent_Buffer,
  Tests_Lib_LogoAccent_Buffers,
  Tests_Lib_LogoAccent_Bytes,
  Tests_Lib_LogoAccent_Number,
  Tests_Lib_LogoAccent_Palette,
  Tests_Lib_LogoAccent_String,
} from '../../types/tests/lib/logo-accent.test.d.ts';

/**
 * Tests - Lib - Logo Accent - Build Solid Png.
 *
 * Builds a minimal valid 8-bit RGBA PNG of a solid color for deterministic
 * logo-color extraction tests.
 *
 * @param {Tests_Lib_LogoAccent_Number} width  - Width.
 * @param {Tests_Lib_LogoAccent_Number} height - Height.
 * @param {Tests_Lib_LogoAccent_Number} red    - Red.
 * @param {Tests_Lib_LogoAccent_Number} green  - Green.
 * @param {Tests_Lib_LogoAccent_Number} blue   - Blue.
 * @param {Tests_Lib_LogoAccent_Number} alpha  - Alpha.
 *
 * @returns {Tests_Lib_LogoAccent_Buffer}
 *
 * @since 1.0.0
 */
function buildSolidPng(
  width: Tests_Lib_LogoAccent_Number,
  height: Tests_Lib_LogoAccent_Number,
  red: Tests_Lib_LogoAccent_Number,
  green: Tests_Lib_LogoAccent_Number,
  blue: Tests_Lib_LogoAccent_Number,
  alpha: Tests_Lib_LogoAccent_Number,
): Tests_Lib_LogoAccent_Buffer {
  const rowSize: Tests_Lib_LogoAccent_Number = 1 + (width * 4);
  const raw: Tests_Lib_LogoAccent_Buffer = Buffer.alloc(rowSize * height);

  for (let y = 0; y < height; y += 1) {
    const rowStart: Tests_Lib_LogoAccent_Number = y * rowSize;

    Reflect.set(raw, rowStart, 0);

    for (let x = 0; x < width; x += 1) {
      const pixelOffset: Tests_Lib_LogoAccent_Number = rowStart + 1 + (x * 4);

      Reflect.set(raw, pixelOffset, red);
      Reflect.set(raw, pixelOffset + 1, green);
      Reflect.set(raw, pixelOffset + 2, blue);
      Reflect.set(raw, pixelOffset + 3, alpha);
    }
  }

  const ihdr: Tests_Lib_LogoAccent_Buffer = Buffer.alloc(13);

  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);

  Reflect.set(ihdr, 8, 8);
  Reflect.set(ihdr, 9, 6);
  Reflect.set(ihdr, 10, 0);
  Reflect.set(ihdr, 11, 0);
  Reflect.set(ihdr, 12, 0);

  const idat: Tests_Lib_LogoAccent_Buffer = deflateSync(raw);
  const chunks: Tests_Lib_LogoAccent_Buffers = [
    Buffer.from([
      137,
      80,
      78,
      71,
      13,
      10,
      26,
      10,
    ]),
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', idat),
    makePngChunk('IEND', Buffer.alloc(0)),
  ];

  return Buffer.concat(chunks);
}

/**
 * Tests - Lib - Logo Accent - Make Png Chunk.
 *
 * Wraps a PNG chunk type and payload with length and zeroed CRC bytes.
 *
 * @param {Tests_Lib_LogoAccent_String} type - Type.
 * @param {Tests_Lib_LogoAccent_Buffer} data - Data.
 *
 * @returns {Tests_Lib_LogoAccent_Buffer}
 *
 * @since 1.0.0
 */
function makePngChunk(type: Tests_Lib_LogoAccent_String, data: Tests_Lib_LogoAccent_Buffer): Tests_Lib_LogoAccent_Buffer {
  const lengthBuf: Tests_Lib_LogoAccent_Buffer = Buffer.alloc(4);

  lengthBuf.writeUInt32BE(data.length, 0);

  return Buffer.concat([
    lengthBuf,
    Buffer.from(type, 'ascii'),
    data,
    Buffer.alloc(4),
  ]);
}

/**
 * Tests - Lib - Logo Accent - Contrast Ratio On White.
 *
 * Computes WCAG 2.1 contrast ratio of a hex color against pure white paper.
 *
 * @param {Tests_Lib_LogoAccent_String} hex - Hex.
 *
 * @returns {Tests_Lib_LogoAccent_Number}
 *
 * @since 1.0.0
 */
function contrastRatioOnWhite(hex: Tests_Lib_LogoAccent_String): Tests_Lib_LogoAccent_Number {
  const r: Tests_Lib_LogoAccent_Number = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g: Tests_Lib_LogoAccent_Number = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b: Tests_Lib_LogoAccent_Number = Number.parseInt(hex.slice(5, 7), 16) / 255;
  const linR: Tests_Lib_LogoAccent_Number = (r <= 0.03928) ? (r / 12.92) : (((r + 0.055) / 1.055) ** 2.4);
  const linG: Tests_Lib_LogoAccent_Number = (g <= 0.03928) ? (g / 12.92) : (((g + 0.055) / 1.055) ** 2.4);
  const linB: Tests_Lib_LogoAccent_Number = (b <= 0.03928) ? (b / 12.92) : (((b + 0.055) / 1.055) ** 2.4);
  const luminance: Tests_Lib_LogoAccent_Number = (0.2126 * linR) + (0.7152 * linG) + (0.0722 * linB);

  return 1.05 / (luminance + 0.05);
}

/**
 * Tests - Lib - Logo Accent - Resolve Logo Accent Palette.
 *
 * Verifies smart logo-matched PDF accent extraction, print contrast clamping,
 * soft light tint derivation, and Clockatoo burnt-orange fallback behavior.
 *
 * @since 1.0.0
 */
describe('resolveLogoAccentPalette', () => {
  it('falls back to Clockatoo burnt-orange palette when no logo is provided', () => {
    const missing: Tests_Lib_LogoAccent_Palette = resolveLogoAccentPalette(undefined);
    const nullLogo: Tests_Lib_LogoAccent_Palette = resolveLogoAccentPalette(null);

    expect(missing).toEqual(defaultLogoAccentPalette);

    expect(nullLogo).toEqual(defaultLogoAccentPalette);

    return;
  });

  it('falls back to Clockatoo burnt-orange palette for monochrome or transparent PNG logos', () => {
    const grayLogo: Tests_Lib_LogoAccent_Buffer = buildSolidPng(16, 16, 120, 120, 120, 255);
    const blackLogo: Tests_Lib_LogoAccent_Buffer = buildSolidPng(16, 16, 12, 12, 12, 255);
    const transparentLogo: Tests_Lib_LogoAccent_Buffer = buildSolidPng(16, 16, 20, 160, 80, 0);

    expect(resolveLogoAccentPalette(grayLogo)).toEqual(defaultLogoAccentPalette);

    expect(resolveLogoAccentPalette(blackLogo)).toEqual(defaultLogoAccentPalette);

    expect(resolveLogoAccentPalette(transparentLogo)).toEqual(defaultLogoAccentPalette);

    return;
  });

  it('extracts a matched green accent and soft tint from a saturated emerald PNG logo', () => {
    const greenLogo: Tests_Lib_LogoAccent_Buffer = buildSolidPng(24, 24, 16, 138, 72, 255);
    const palette: Tests_Lib_LogoAccent_Palette = resolveLogoAccentPalette(greenLogo);
    const redChannel: Tests_Lib_LogoAccent_Number = Number.parseInt(palette['accent'].slice(1, 3), 16);
    const greenChannel: Tests_Lib_LogoAccent_Number = Number.parseInt(palette['accent'].slice(3, 5), 16);
    const blueChannel: Tests_Lib_LogoAccent_Number = Number.parseInt(palette['accent'].slice(5, 7), 16);
    const softGreen: Tests_Lib_LogoAccent_Number = Number.parseInt(palette['accentSoft'].slice(3, 5), 16);
    const softRed: Tests_Lib_LogoAccent_Number = Number.parseInt(palette['accentSoft'].slice(1, 3), 16);

    expect(palette['accent']).not.toBe(defaultLogoAccentPalette['accent']);

    expect(greenChannel).toBeGreaterThan(redChannel);

    expect(greenChannel).toBeGreaterThan(blueChannel);

    expect(softGreen).toBeGreaterThan(softRed);

    expect(contrastRatioOnWhite(palette['accent'])).toBeGreaterThanOrEqual(4.5);

    return;
  });

  it('clamps overly bright saturated logo colors so print contrast on white paper stays crisp', () => {
    const brightYellowLogo: Tests_Lib_LogoAccent_Buffer = buildSolidPng(24, 24, 252, 234, 43, 255);
    const palette: Tests_Lib_LogoAccent_Palette = resolveLogoAccentPalette(brightYellowLogo);
    const contrast: Tests_Lib_LogoAccent_Number = contrastRatioOnWhite(palette['accent']);

    expect(palette['accent']).not.toBe(defaultLogoAccentPalette['accent']);

    expect(contrast).toBeGreaterThanOrEqual(4.5);

    expect(contrastRatioOnWhite(palette['accentStrong'])).toBeGreaterThan(contrast);

    return;
  });

  it('extracts a matched accent from a saturated JPEG company logo', () => {
    const pixels: Tests_Lib_LogoAccent_Bytes = new Uint8Array(16 * 16 * 4);

    for (let index = 0; index < pixels.length; index += 4) {
      Reflect.set(pixels, index, 185);
      Reflect.set(pixels, index + 1, 28);
      Reflect.set(pixels, index + 2, 68);
      Reflect.set(pixels, index + 3, 255);
    }

    const jpegLogo: Tests_Lib_LogoAccent_Buffer = Image.encodeRgba(pixels, 16, 16, 95);
    const palette: Tests_Lib_LogoAccent_Palette = resolveLogoAccentPalette(jpegLogo);
    const redChannel: Tests_Lib_LogoAccent_Number = Number.parseInt(palette['accent'].slice(1, 3), 16);
    const greenChannel: Tests_Lib_LogoAccent_Number = Number.parseInt(palette['accent'].slice(3, 5), 16);

    expect(palette['accent']).not.toBe(defaultLogoAccentPalette['accent']);

    expect(redChannel).toBeGreaterThan(greenChannel);

    expect(contrastRatioOnWhite(palette['accent'])).toBeGreaterThanOrEqual(4.5);

    return;
  });

  return;
});
