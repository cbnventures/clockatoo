import type { Shared_TestCardBar } from '../shared.d.ts';

/**
 * Lib - Test Card - Clamp Channel.
 *
 * @since 1.0.0
 */
export type Lib_TestCard_ClampChannel_Value = number;

export type Lib_TestCard_ClampChannel_Returns = number;

/**
 * Lib - Test Card - Create Test Card.
 *
 * @since 1.0.0
 */
export type Lib_TestCard_CreateTestCard_Width = number;

export type Lib_TestCard_CreateTestCard_Height = number;

export type Lib_TestCard_CreateTestCard_Returns = Uint8Array;

export type Lib_TestCard_CreateTestCard_Pixels = Uint8Array;

export type Lib_TestCard_CreateTestCard_BarWidth = number;

export type Lib_TestCard_CreateTestCard_BarsHeight = number;

export type Lib_TestCard_CreateTestCard_Seed = number;

export type Lib_TestCard_CreateTestCard_Offset = number;

export type Lib_TestCard_CreateTestCard_Noise = number;

export type Lib_TestCard_CreateTestCard_BarIndex = number;

export type Lib_TestCard_CreateTestCard_Bar = Shared_TestCardBar | undefined;

export type Lib_TestCard_CreateTestCard_Shade = number;

/**
 * Lib - Test Card - Next Seed.
 *
 * @since 1.0.0
 */
export type Lib_TestCard_NextSeed_Seed = number;

export type Lib_TestCard_NextSeed_Returns = number;

/**
 * Lib - Test Card - Test Card Bars.
 *
 * @since 1.0.0
 */
export type Lib_TestCard_TestCardBar = Shared_TestCardBar;

export type Lib_TestCard_TestCardBars = Lib_TestCard_TestCardBar[];
