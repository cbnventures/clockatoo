import type { QRCode } from 'qrcode';

import type { Shared_QrSymbol } from '../shared.d.ts';

/**
 * Lib - Qr - Runner - Inspect.
 *
 * @since 1.0.0
 */
export type Lib_Qr_Runner_Inspect_Text = string;

export type Lib_Qr_Runner_Inspect_Returns = Shared_QrSymbol;

export type Lib_Qr_Runner_Inspect_Symbol = QRCode;

/**
 * Lib - Qr - Runner - To Data URL.
 *
 * @since 1.0.0
 */
export type Lib_Qr_Runner_ToDataUrl_Text = string;

export type Lib_Qr_Runner_ToDataUrl_Returns = Promise<string>;

/**
 * Lib - Qr - Runner - To Svg.
 *
 * @since 1.0.0
 */
export type Lib_Qr_Runner_ToSvg_Text = string;

export type Lib_Qr_Runner_ToSvg_Returns = Promise<string>;
