import type {
  Lib_Qr_Runner_Inspect_Returns,
  Lib_Qr_Runner_ToSvg_Returns,
} from '../../lib/qr.d.ts';

/**
 * Tests - Lib - Qr - Runner - Draws A QR Code As SVG.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Qr_Runner_DrawsAQrCodeAsSvg_Svg = Awaited<Lib_Qr_Runner_ToSvg_Returns>;

/**
 * Tests - Lib - Qr - Runner - Grows The Code For Longer Text.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Qr_Runner_GrowsTheCodeForLongerText_Short = Lib_Qr_Runner_Inspect_Returns;

export type Tests_Lib_Qr_Runner_GrowsTheCodeForLongerText_Long = Lib_Qr_Runner_Inspect_Returns;
