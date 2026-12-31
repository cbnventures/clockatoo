import { inflateSync } from 'node:zlib';

import { Runner as Image } from './image.js';

import type {
  Lib_LogoAccent_Bool,
  Lib_LogoAccent_BucketMaybe,
  Lib_LogoAccent_Buckets,
  Lib_LogoAccent_Buffer,
  Lib_LogoAccent_BufferMaybe,
  Lib_LogoAccent_BufferNullable,
  Lib_LogoAccent_Buffers,
  Lib_LogoAccent_Bytes,
  Lib_LogoAccent_HexColor,
  Lib_LogoAccent_Hsl,
  Lib_LogoAccent_Number,
  Lib_LogoAccent_Palette,
  Lib_LogoAccent_Rgb,
  Lib_LogoAccent_RgbaImage,
  Lib_LogoAccent_RgbaImageMaybe,
  Lib_LogoAccent_RgbMaybe,
  Lib_LogoAccent_String,
} from '../types/lib/logo-accent.d.ts';

/**
 * Lib - Logo Accent - Default Logo Accent Palette.
 *
 * Clockatoo's signature burnt-orange / terracotta-amber accent palette from
 * clockatoo.css, used when no company logo is uploaded or when a logo has no
 * chromatic brand color.
 *
 * @since 1.0.0
 */
export const defaultLogoAccentPalette: Lib_LogoAccent_Palette = {
  accent: '#b45309',
  accentBorder: '#e5c3a9',
  accentSoft: '#f8eee6',
  accentStrong: '#92400e',
  tableHeaderBorder: '#d6cab8',
  tableHeaderFill: '#f5efe6',
};

/**
 * Lib - Logo Accent - Resolve Logo Accent Palette.
 *
 * Extracts the dominant brand color from an uploaded PNG or JPEG logo, clamps
 * lightness for print contrast, and derives soft tints. Falls back to
 * Clockatoo's brand palette when no logo or no chromatic color is present.
 *
 * @param {Lib_LogoAccent_BufferMaybe} logo - Logo.
 *
 * @returns {Lib_LogoAccent_Palette}
 *
 * @since 1.0.0
 */
export function resolveLogoAccentPalette(logo: Lib_LogoAccent_BufferMaybe): Lib_LogoAccent_Palette {
  if (
    logo === undefined
    || logo === null
    || logo.length === 0
  ) {
    return defaultLogoAccentPalette;
  }

  const decoded: Lib_LogoAccent_RgbaImageMaybe = decodeLogoRgba(logo);

  if (decoded === null) {
    return defaultLogoAccentPalette;
  }

  const dominant: Lib_LogoAccent_RgbMaybe = extractDominantBrandRgb(decoded);

  if (dominant === null) {
    return defaultLogoAccentPalette;
  }

  const clamped: Lib_LogoAccent_Rgb = clampForPrintContrast(dominant);
  const strong: Lib_LogoAccent_Rgb = darkenRgb(clamped, 0.22);

  return {
    accent: rgbToHex(clamped),
    accentBorder: rgbToHex(blendWithWhite(clamped, 0.30)),
    accentSoft: rgbToHex(blendWithWhite(clamped, 0.10)),
    accentStrong: rgbToHex(strong),
    tableHeaderBorder: rgbToHex(blendWithWhite(clamped, 0.22)),
    tableHeaderFill: rgbToHex(blendWithWhite(clamped, 0.06)),
  };
}

/**
 * Lib - Logo Accent - Decode Logo Rgba.
 *
 * Decodes PNG (pure TypeScript + zlib) or JPEG (via lib/image) logo buffers
 * into RGBA pixel buffers, returning null for unsupported or unreadable files.
 *
 * @param {Lib_LogoAccent_Buffer} buffer - Buffer.
 *
 * @returns {Lib_LogoAccent_RgbaImageMaybe}
 *
 * @since 1.0.0
 */
function decodeLogoRgba(buffer: Lib_LogoAccent_Buffer): Lib_LogoAccent_RgbaImageMaybe {
  if (isPngBuffer(buffer) === true) {
    return decodePngRgba(buffer);
  }

  if (
    buffer.length >= 2
    && buffer[0] === 255
    && buffer[1] === 216
  ) {
    return Image.decodeJpegRgba(buffer);
  }

  return null;
}

/**
 * Lib - Logo Accent - Is Png Buffer.
 *
 * Checks the eight-byte PNG file signature at the start of an uploaded logo
 * buffer before attempting chunk parsing.
 *
 * @param {Lib_LogoAccent_Buffer} buffer - Buffer.
 *
 * @returns {Lib_LogoAccent_Bool}
 *
 * @since 1.0.0
 */
function isPngBuffer(buffer: Lib_LogoAccent_Buffer): Lib_LogoAccent_Bool {
  return (
    buffer.length >= 24
    && buffer[0] === 137
    && buffer[1] === 80
    && buffer[2] === 78
    && buffer[3] === 71
    && buffer[4] === 13
    && buffer[5] === 10
    && buffer[6] === 26
    && buffer[7] === 10
  );
}

/**
 * Lib - Logo Accent - Decode Png Rgba.
 *
 * Decodes non-interlaced 8-bit RGB, RGBA, and indexed-palette PNG files into
 * RGBA pixels using Node's built-in zlib inflate with a strict output cap.
 *
 * @param {Lib_LogoAccent_Buffer} buffer - Buffer.
 *
 * @returns {Lib_LogoAccent_RgbaImageMaybe}
 *
 * @since 1.0.0
 */
function decodePngRgba(buffer: Lib_LogoAccent_Buffer): Lib_LogoAccent_RgbaImageMaybe {
  let width: Lib_LogoAccent_Number = 0;
  let height: Lib_LogoAccent_Number = 0;
  let bitDepth: Lib_LogoAccent_Number = 0;
  let colorType: Lib_LogoAccent_Number = -1;
  let interlace: Lib_LogoAccent_Number = 0;
  let paletteBuf: Lib_LogoAccent_BufferNullable = null;
  let trnsBuf: Lib_LogoAccent_BufferNullable = null;
  const idatChunks: Lib_LogoAccent_Buffers = [];
  let offset: Lib_LogoAccent_Number = 8;

  while (offset + 12 <= buffer.length) {
    const chunkLen: Lib_LogoAccent_Number = buffer.readUInt32BE(offset);
    const chunkType: Lib_LogoAccent_String = buffer.subarray(offset + 4, offset + 8).toString('ascii');
    const dataStart: Lib_LogoAccent_Number = offset + 8;
    const dataEnd: Lib_LogoAccent_Number = dataStart + chunkLen;

    if (dataEnd + 4 > buffer.length) {
      break;
    }

    if (chunkType === 'IHDR' && chunkLen === 13) {
      width = buffer.readUInt32BE(dataStart);
      height = buffer.readUInt32BE(dataStart + 4);
      bitDepth = buffer[dataStart + 8] ?? 0;
      colorType = buffer[dataStart + 9] ?? -1;
      interlace = buffer[dataStart + 12] ?? 0;
    } else if (chunkType === 'PLTE') {
      paletteBuf = buffer.subarray(dataStart, dataEnd);
    } else if (chunkType === 'tRNS') {
      trnsBuf = buffer.subarray(dataStart, dataEnd);
    } else if (chunkType === 'IDAT') {
      idatChunks.push(buffer.subarray(dataStart, dataEnd));
    } else if (chunkType === 'IEND') {
      break;
    }

    offset = dataEnd + 4;
  }

  if (
    width <= 0
    || height <= 0
    || width > 2048
    || height > 2048
    || bitDepth !== 8
    || interlace !== 0
    || idatChunks.length === 0
  ) {
    return null;
  }

  let bytesPerPixel: Lib_LogoAccent_Number = 0;

  if (colorType === 2) {
    bytesPerPixel = 3;
  } else if (colorType === 6) {
    bytesPerPixel = 4;
  } else if (colorType === 3 && paletteBuf !== null) {
    bytesPerPixel = 1;
  } else {
    return null;
  }

  const stride: Lib_LogoAccent_Number = width * bytesPerPixel;
  const expectedLength: Lib_LogoAccent_Number = height * (stride + 1);
  let inflated: Lib_LogoAccent_Buffer = Buffer.alloc(0);

  try {
    inflated = inflateSync(Buffer.concat(idatChunks), { maxOutputLength: 32 * 1024 * 1024 });
  } catch {
    return null;
  }

  if (inflated.length < expectedLength) {
    return null;
  }

  const rgba: Lib_LogoAccent_Bytes = new Uint8Array(width * height * 4);
  let prevRow: Lib_LogoAccent_Bytes = new Uint8Array(stride);

  for (let y = 0; y < height; y += 1) {
    const rowStart: Lib_LogoAccent_Number = y * (stride + 1);
    const filterType: Lib_LogoAccent_Number = inflated[rowStart] ?? 0;
    const curRow: Lib_LogoAccent_Bytes = new Uint8Array(stride);

    for (let x = 0; x < stride; x += 1) {
      const rawByte: Lib_LogoAccent_Number = inflated[rowStart + 1 + x] ?? 0;
      const left: Lib_LogoAccent_Number = (x >= bytesPerPixel) ? (curRow[x - bytesPerPixel] ?? 0) : 0;
      const up: Lib_LogoAccent_Number = prevRow[x] ?? 0;
      const upLeft: Lib_LogoAccent_Number = (x >= bytesPerPixel) ? (prevRow[x - bytesPerPixel] ?? 0) : 0;
      let recon: Lib_LogoAccent_Number = rawByte;

      if (filterType === 1) {
        recon = (rawByte + left) % 256;
      } else if (filterType === 2) {
        recon = (rawByte + up) % 256;
      } else if (filterType === 3) {
        recon = (rawByte + Math.floor((left + up) / 2)) % 256;
      } else if (filterType === 4) {
        recon = (rawByte + paethPredictor(left, up, upLeft)) % 256;
      }

      Reflect.set(curRow, x, recon);
    }

    for (let px = 0; px < width; px += 1) {
      const dst: Lib_LogoAccent_Number = ((y * width) + px) * 4;

      if (colorType === 6) {
        const src: Lib_LogoAccent_Number = px * 4;

        Reflect.set(rgba, dst, curRow[src] ?? 0);
        Reflect.set(rgba, dst + 1, curRow[src + 1] ?? 0);
        Reflect.set(rgba, dst + 2, curRow[src + 2] ?? 0);
        Reflect.set(rgba, dst + 3, curRow[src + 3] ?? 255);
      } else if (colorType === 2) {
        const src: Lib_LogoAccent_Number = px * 3;

        Reflect.set(rgba, dst, curRow[src] ?? 0);
        Reflect.set(rgba, dst + 1, curRow[src + 1] ?? 0);
        Reflect.set(rgba, dst + 2, curRow[src + 2] ?? 0);
        Reflect.set(rgba, dst + 3, 255);
      } else if (paletteBuf !== null) {
        const paletteIdx: Lib_LogoAccent_Number = curRow[px] ?? 0;
        const palOffset: Lib_LogoAccent_Number = paletteIdx * 3;
        const alphaVal: Lib_LogoAccent_Number = (trnsBuf !== null && paletteIdx < trnsBuf.length) ? (trnsBuf[paletteIdx] ?? 255) : 255;

        Reflect.set(rgba, dst, paletteBuf[palOffset] ?? 0);
        Reflect.set(rgba, dst + 1, paletteBuf[palOffset + 1] ?? 0);
        Reflect.set(rgba, dst + 2, paletteBuf[palOffset + 2] ?? 0);
        Reflect.set(rgba, dst + 3, alphaVal);
      }
    }

    prevRow = curRow;
  }

  return {
    data: rgba,
    height,
    width,
  };
}

/**
 * Lib - Logo Accent - Paeth Predictor.
 *
 * Implements the PNG Paeth filter predictor for scanline reconstruction using
 * the left, above, and upper-left neighboring bytes.
 *
 * @param {Lib_LogoAccent_Number} a - A.
 * @param {Lib_LogoAccent_Number} b - B.
 * @param {Lib_LogoAccent_Number} c - C.
 *
 * @returns {Lib_LogoAccent_Number}
 *
 * @since 1.0.0
 */
function paethPredictor(a: Lib_LogoAccent_Number, b: Lib_LogoAccent_Number, c: Lib_LogoAccent_Number): Lib_LogoAccent_Number {
  const p: Lib_LogoAccent_Number = a + b - c;
  const pa: Lib_LogoAccent_Number = Math.abs(p - a);
  const pb: Lib_LogoAccent_Number = Math.abs(p - b);
  const pc: Lib_LogoAccent_Number = Math.abs(p - c);

  if (pa <= pb && pa <= pc) {
    return a;
  }

  if (pb <= pc) {
    return b;
  }

  return c;
}

/**
 * Lib - Logo Accent - Extract Dominant Brand Rgb.
 *
 * Samples opaque chromatic pixels into 24 hue buckets weighted by saturation
 * and mid-lightness vibrancy, ignoring near-white, near-black, grayscale, and
 * transparent background pixels.
 *
 * @param {Lib_LogoAccent_RgbaImage} image - Image.
 *
 * @returns {Lib_LogoAccent_RgbMaybe}
 *
 * @since 1.0.0
 */
function extractDominantBrandRgb(image: Lib_LogoAccent_RgbaImage): Lib_LogoAccent_RgbMaybe {
  const bucketCount: Lib_LogoAccent_Number = 24;
  const buckets: Lib_LogoAccent_Buckets = [];

  for (let idx = 0; idx < bucketCount; idx += 1) {
    buckets.push({
      b: 0,
      count: 0,
      g: 0,
      r: 0,
      weight: 0,
    });
  }

  const totalPixels: Lib_LogoAccent_Number = image['width'] * image['height'];
  const step: Lib_LogoAccent_Number = Math.max(1, Math.floor(Math.sqrt(totalPixels / 4096)));
  let opaqueCount: Lib_LogoAccent_Number = 0;
  let chromaticCount: Lib_LogoAccent_Number = 0;

  for (let y = 0; y < image['height']; y += step) {
    for (let x = 0; x < image['width']; x += step) {
      const offset: Lib_LogoAccent_Number = ((y * image['width']) + x) * 4;
      const alpha: Lib_LogoAccent_Number = image['data'][offset + 3] ?? 255;

      if (alpha < 128) {
        continue;
      }

      opaqueCount += 1;

      const r: Lib_LogoAccent_Number = image['data'][offset] ?? 0;
      const g: Lib_LogoAccent_Number = image['data'][offset + 1] ?? 0;
      const b: Lib_LogoAccent_Number = image['data'][offset + 2] ?? 0;
      const hsl: Lib_LogoAccent_Hsl = rgbToHsl({
        b,
        g,
        r,
      });

      if (
        hsl['s'] < 0.22
        || hsl['l'] < 0.10
        || hsl['l'] > 0.90
      ) {
        continue;
      }

      chromaticCount += 1;

      const bucketIdx: Lib_LogoAccent_Number = Math.floor(hsl['h'] / 15) % bucketCount;
      const bucket: Lib_LogoAccent_BucketMaybe = buckets[bucketIdx];

      if (bucket !== undefined) {
        const weight: Lib_LogoAccent_Number = (0.4 + hsl['s']) * (1 - Math.abs(hsl['l'] - 0.48));

        Reflect.set(bucket, 'r', bucket['r'] + (r * weight));
        Reflect.set(bucket, 'g', bucket['g'] + (g * weight));
        Reflect.set(bucket, 'b', bucket['b'] + (b * weight));
        Reflect.set(bucket, 'weight', bucket['weight'] + weight);
        Reflect.set(bucket, 'count', bucket['count'] + 1);
      }
    }
  }

  const minChromatic: Lib_LogoAccent_Number = Math.max(1, Math.floor(opaqueCount * 0.005));

  if (chromaticCount < minChromatic) {
    return null;
  }

  let best: Lib_LogoAccent_BucketMaybe = undefined;

  for (const bucket of buckets) {
    if (
      bucket['weight'] > 0
      && (
        best === undefined
        || bucket['weight'] > best['weight']
      )
    ) {
      best = bucket;
    }
  }

  if (best === undefined || best['weight'] <= 0) {
    return null;
  }

  return {
    b: Math.round(best['b'] / best['weight']),
    g: Math.round(best['g'] / best['weight']),
    r: Math.round(best['r'] / best['weight']),
  };
}

/**
 * Lib - Logo Accent - Clamp For Print Contrast.
 *
 * Darkens overly bright logo colors (or lifts near-black ones) in HSL space so
 * the final PDF accent retains its brand hue while achieving at least 4.8:1
 * WCAG contrast on white paper.
 *
 * @param {Lib_LogoAccent_Rgb} rgb - Rgb.
 *
 * @returns {Lib_LogoAccent_Rgb}
 *
 * @since 1.0.0
 */
function clampForPrintContrast(rgb: Lib_LogoAccent_Rgb): Lib_LogoAccent_Rgb {
  const maxLuminance: Lib_LogoAccent_Number = 0.165;
  const minLuminance: Lib_LogoAccent_Number = 0.025;
  const initialLum: Lib_LogoAccent_Number = relativeLuminance(rgb);

  if (initialLum >= minLuminance && initialLum <= maxLuminance) {
    return rgb;
  }

  const hsl: Lib_LogoAccent_Hsl = rgbToHsl(rgb);

  if (initialLum < minLuminance) {
    return hslToRgb({
      h: hsl['h'],
      l: 0.24,
      s: Math.max(hsl['s'], 0.45),
    });
  }

  let low: Lib_LogoAccent_Number = 0.12;
  let high: Lib_LogoAccent_Number = hsl['l'];
  const sat: Lib_LogoAccent_Number = Math.min(1, Math.max(hsl['s'], 0.55));
  let bestRgb: Lib_LogoAccent_Rgb = hslToRgb({
    h: hsl['h'],
    l: low,
    s: sat,
  });

  for (let step = 0; step < 12; step += 1) {
    const mid: Lib_LogoAccent_Number = (low + high) / 2;
    const candidate: Lib_LogoAccent_Rgb = hslToRgb({
      h: hsl['h'],
      l: mid,
      s: sat,
    });

    if (relativeLuminance(candidate) <= maxLuminance) {
      bestRgb = candidate;
      low = mid;
    } else {
      high = mid;
    }
  }

  return bestRgb;
}

/**
 * Lib - Logo Accent - Relative Luminance.
 *
 * Computes WCAG 2.1 relative luminance for an sRGB color so contrast ratios
 * against white paper can be enforced accurately.
 *
 * @param {Lib_LogoAccent_Rgb} rgb - Rgb.
 *
 * @returns {Lib_LogoAccent_Number}
 *
 * @since 1.0.0
 */
function relativeLuminance(rgb: Lib_LogoAccent_Rgb): Lib_LogoAccent_Number {
  const r: Lib_LogoAccent_Number = srgbChannelToLinear(rgb['r'] / 255);
  const g: Lib_LogoAccent_Number = srgbChannelToLinear(rgb['g'] / 255);
  const b: Lib_LogoAccent_Number = srgbChannelToLinear(rgb['b'] / 255);

  return (0.2126 * r) + (0.7152 * g) + (0.0722 * b);
}

/**
 * Lib - Logo Accent - Srgb Channel To Linear.
 *
 * Linearizes a normalized sRGB channel value in [0, 1] for WCAG luminance
 * calculations.
 *
 * @param {Lib_LogoAccent_Number} value - Value.
 *
 * @returns {Lib_LogoAccent_Number}
 *
 * @since 1.0.0
 */
function srgbChannelToLinear(value: Lib_LogoAccent_Number): Lib_LogoAccent_Number {
  if (value <= 0.03928) {
    return value / 12.92;
  }

  return ((value + 0.055) / 1.055) ** 2.4;
}

/**
 * Lib - Logo Accent - Rgb To Hsl.
 *
 * Converts 8-bit RGB channels to HSL with hue in [0, 360) and saturation and
 * lightness in [0, 1].
 *
 * @param {Lib_LogoAccent_Rgb} rgb - Rgb.
 *
 * @returns {Lib_LogoAccent_Hsl}
 *
 * @since 1.0.0
 */
function rgbToHsl(rgb: Lib_LogoAccent_Rgb): Lib_LogoAccent_Hsl {
  const r: Lib_LogoAccent_Number = rgb['r'] / 255;
  const g: Lib_LogoAccent_Number = rgb['g'] / 255;
  const b: Lib_LogoAccent_Number = rgb['b'] / 255;
  const max: Lib_LogoAccent_Number = Math.max(r, g, b);
  const min: Lib_LogoAccent_Number = Math.min(r, g, b);
  const delta: Lib_LogoAccent_Number = max - min;
  const l: Lib_LogoAccent_Number = (max + min) / 2;

  if (delta === 0) {
    return {
      h: 0,
      l,
      s: 0,
    };
  }

  const s: Lib_LogoAccent_Number = (l > 0.5) ? (delta / (2 - max - min)) : (delta / (max + min));
  let h: Lib_LogoAccent_Number = 0;

  if (max === r) {
    h = (((g - b) / delta) + ((g < b) ? 6 : 0)) * 60;
  } else if (max === g) {
    h = (((b - r) / delta) + 2) * 60;
  } else {
    h = (((r - g) / delta) + 4) * 60;
  }

  return {
    h: (h + 360) % 360,
    l,
    s,
  };
}

/**
 * Lib - Logo Accent - Hsl To Rgb.
 *
 * Converts HSL values back to 8-bit RGB channels after contrast-clamping the
 * extracted logo hue.
 *
 * @param {Lib_LogoAccent_Hsl} hsl - Hsl.
 *
 * @returns {Lib_LogoAccent_Rgb}
 *
 * @since 1.0.0
 */
function hslToRgb(hsl: Lib_LogoAccent_Hsl): Lib_LogoAccent_Rgb {
  const c: Lib_LogoAccent_Number = (1 - Math.abs((2 * hsl['l']) - 1)) * hsl['s'];
  const x: Lib_LogoAccent_Number = c * (1 - Math.abs(((hsl['h'] / 60) % 2) - 1));
  const m: Lib_LogoAccent_Number = hsl['l'] - (c / 2);
  let rPrime: Lib_LogoAccent_Number = 0;
  let gPrime: Lib_LogoAccent_Number = 0;
  let bPrime: Lib_LogoAccent_Number = 0;

  if (hsl['h'] < 60) {
    rPrime = c;
    gPrime = x;
  } else if (hsl['h'] < 120) {
    rPrime = x;
    gPrime = c;
  } else if (hsl['h'] < 180) {
    gPrime = c;
    bPrime = x;
  } else if (hsl['h'] < 240) {
    gPrime = x;
    bPrime = c;
  } else if (hsl['h'] < 300) {
    rPrime = x;
    bPrime = c;
  } else {
    rPrime = c;
    bPrime = x;
  }

  return {
    b: Math.round((bPrime + m) * 255),
    g: Math.round((gPrime + m) * 255),
    r: Math.round((rPrime + m) * 255),
  };
}

/**
 * Lib - Logo Accent - Darken Rgb.
 *
 * Scales RGB channels toward black by the given fraction so strong text
 * accents stay legible inside tinted pills and KPI cards.
 *
 * @param {Lib_LogoAccent_Rgb}    rgb    - Rgb.
 * @param {Lib_LogoAccent_Number} factor - Factor.
 *
 * @returns {Lib_LogoAccent_Rgb}
 *
 * @since 1.0.0
 */
function darkenRgb(rgb: Lib_LogoAccent_Rgb, factor: Lib_LogoAccent_Number): Lib_LogoAccent_Rgb {
  const keep: Lib_LogoAccent_Number = 1 - factor;

  return {
    b: Math.round(rgb['b'] * keep),
    g: Math.round(rgb['g'] * keep),
    r: Math.round(rgb['r'] * keep),
  };
}

/**
 * Lib - Logo Accent - Blend With White.
 *
 * Blends an accent color with pure white paper at the given opacity ratio to
 * create soft card and table-header tints.
 *
 * @param {Lib_LogoAccent_Rgb}    rgb   - Rgb.
 * @param {Lib_LogoAccent_Number} alpha - Alpha.
 *
 * @returns {Lib_LogoAccent_Rgb}
 *
 * @since 1.0.0
 */
function blendWithWhite(rgb: Lib_LogoAccent_Rgb, alpha: Lib_LogoAccent_Number): Lib_LogoAccent_Rgb {
  const inv: Lib_LogoAccent_Number = 1 - alpha;

  return {
    b: Math.round((255 * inv) + (rgb['b'] * alpha)),
    g: Math.round((255 * inv) + (rgb['g'] * alpha)),
    r: Math.round((255 * inv) + (rgb['r'] * alpha)),
  };
}

/**
 * Lib - Logo Accent - Rgb To Hex.
 *
 * Formats 8-bit RGB channels as a lowercase six-digit hex color string for
 * PDFKit fill and stroke calls.
 *
 * @param {Lib_LogoAccent_Rgb} rgb - Rgb.
 *
 * @returns {Lib_LogoAccent_HexColor}
 *
 * @since 1.0.0
 */
function rgbToHex(rgb: Lib_LogoAccent_Rgb): Lib_LogoAccent_HexColor {
  const rHex: Lib_LogoAccent_String = Math.min(255, Math.max(0, rgb['r'])).toString(16).padStart(2, '0');
  const gHex: Lib_LogoAccent_String = Math.min(255, Math.max(0, rgb['g'])).toString(16).padStart(2, '0');
  const bHex: Lib_LogoAccent_String = Math.min(255, Math.max(0, rgb['b'])).toString(16).padStart(2, '0');

  return `#${rHex}${gHex}${bHex}`;
}
