import type {
  Lib_TestCard_ClampChannel_Returns,
  Lib_TestCard_ClampChannel_Value,
  Lib_TestCard_CreateTestCard_Bar,
  Lib_TestCard_CreateTestCard_BarIndex,
  Lib_TestCard_CreateTestCard_BarsHeight,
  Lib_TestCard_CreateTestCard_BarWidth,
  Lib_TestCard_CreateTestCard_Height,
  Lib_TestCard_CreateTestCard_Noise,
  Lib_TestCard_CreateTestCard_Offset,
  Lib_TestCard_CreateTestCard_Pixels,
  Lib_TestCard_CreateTestCard_Returns,
  Lib_TestCard_CreateTestCard_Seed,
  Lib_TestCard_CreateTestCard_Shade,
  Lib_TestCard_CreateTestCard_Width,
  Lib_TestCard_NextSeed_Returns,
  Lib_TestCard_NextSeed_Seed,
  Lib_TestCard_TestCardBars,
} from '../types/lib/test-card.d.ts';

/**
 * Lib - Test Card - Test Card Bars.
 *
 * The classic color bars at 75% brightness, left to right. Bars, a gray ramp,
 * and fine grain give the encoder edges, flat areas, and texture to work on.
 *
 * @since 1.0.0
 */
export const testCardBars: Lib_TestCard_TestCardBars = [
  {
    red: 191,
    green: 191,
    blue: 191,
  },
  {
    red: 191,
    green: 191,
    blue: 0,
  },
  {
    red: 0,
    green: 191,
    blue: 191,
  },
  {
    red: 0,
    green: 191,
    blue: 0,
  },
  {
    red: 191,
    green: 0,
    blue: 191,
  },
  {
    red: 191,
    green: 0,
    blue: 0,
  },
  {
    red: 0,
    green: 0,
    blue: 191,
  },
  {
    red: 16,
    green: 16,
    blue: 16,
  },
];

/**
 * Lib - Test Card - Create Test Card.
 *
 * Draws a repeatable RGBA picture that stands in for a phone photo: color
 * bars on top, a gray ramp below, and fine grain everywhere.
 *
 * @param {Lib_TestCard_CreateTestCard_Width}  width  - Width.
 * @param {Lib_TestCard_CreateTestCard_Height} height - Height.
 *
 * @returns {Lib_TestCard_CreateTestCard_Returns}
 *
 * @since 1.0.0
 */
export function createTestCard(width: Lib_TestCard_CreateTestCard_Width, height: Lib_TestCard_CreateTestCard_Height): Lib_TestCard_CreateTestCard_Returns {
  const pixels: Lib_TestCard_CreateTestCard_Pixels = new Uint8Array(width * height * 4);
  const barWidth: Lib_TestCard_CreateTestCard_BarWidth = Math.max(1, Math.ceil(width / testCardBars.length));
  const barsHeight: Lib_TestCard_CreateTestCard_BarsHeight = Math.round((height * 2) / 3);
  let seed: Lib_TestCard_CreateTestCard_Seed = 1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset: Lib_TestCard_CreateTestCard_Offset = ((y * width) + x) * 4;

      seed = nextSeed(seed);

      const noise: Lib_TestCard_CreateTestCard_Noise = (seed % 25) - 12;

      // Color bars fill the top two thirds.
      if (y < barsHeight) {
        const barIndex: Lib_TestCard_CreateTestCard_BarIndex = Math.min(Math.floor(x / barWidth), testCardBars.length - 1);
        const bar: Lib_TestCard_CreateTestCard_Bar = testCardBars[barIndex];

        if (bar !== undefined) {
          Reflect.set(pixels, offset, clampChannel(bar['red'] + noise));
          Reflect.set(pixels, offset + 1, clampChannel(bar['green'] + noise));
          Reflect.set(pixels, offset + 2, clampChannel(bar['blue'] + noise));
        }
      } else {
        const shade: Lib_TestCard_CreateTestCard_Shade = Math.round((x / Math.max(1, width - 1)) * 255);

        Reflect.set(pixels, offset, clampChannel(shade + noise));
        Reflect.set(pixels, offset + 1, clampChannel(shade + noise));
        Reflect.set(pixels, offset + 2, clampChannel(shade + noise));
      }

      Reflect.set(pixels, offset + 3, 255);
    }
  }

  return pixels;
}

/**
 * Lib - Test Card - Clamp Channel.
 *
 * Keeps one color channel inside 0 to 255. A plain typed array would wrap
 * values around instead of clamping them.
 *
 * @param {Lib_TestCard_ClampChannel_Value} value - Value.
 *
 * @returns {Lib_TestCard_ClampChannel_Returns}
 *
 * @since 1.0.0
 */
function clampChannel(value: Lib_TestCard_ClampChannel_Value): Lib_TestCard_ClampChannel_Returns {
  return Math.min(255, Math.max(0, value));
}

/**
 * Lib - Test Card - Next Seed.
 *
 * Advances the Park-Miller generator so the grain looks random but repeats
 * exactly. Every product stays far below the largest safe integer.
 *
 * @param {Lib_TestCard_NextSeed_Seed} seed - Seed.
 *
 * @returns {Lib_TestCard_NextSeed_Returns}
 *
 * @since 1.0.0
 */
function nextSeed(seed: Lib_TestCard_NextSeed_Seed): Lib_TestCard_NextSeed_Returns {
  return (seed * 16807) % 2147483647;
}
