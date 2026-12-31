import { create, toDataURL, toString } from 'qrcode';

import type {
  Lib_Qr_Runner_Inspect_Returns,
  Lib_Qr_Runner_Inspect_Symbol,
  Lib_Qr_Runner_Inspect_Text,
  Lib_Qr_Runner_ToDataUrl_Returns,
  Lib_Qr_Runner_ToDataUrl_Text,
  Lib_Qr_Runner_ToSvg_Returns,
  Lib_Qr_Runner_ToSvg_Text,
} from '../types/lib/qr.d.ts';

/**
 * Lib - Qr.
 *
 * The only module that talks to the QR code library. Medium error
 * correction keeps a printed poster readable after small scuffs.
 *
 * @since 1.0.0
 */
export class Runner {
  /**
   * Lib - Qr - Inspect.
   *
   * Builds the QR symbol for the text and reports its version and size in
   * modules, without drawing it. The self-test checks these against the standard.
   *
   * @param {Lib_Qr_Runner_Inspect_Text} text - Text.
   *
   * @returns {Lib_Qr_Runner_Inspect_Returns}
   *
   * @since 1.0.0
   */
  public static inspect(text: Lib_Qr_Runner_Inspect_Text): Lib_Qr_Runner_Inspect_Returns {
    const symbol: Lib_Qr_Runner_Inspect_Symbol = create(text, { errorCorrectionLevel: 'M' });

    return {
      size: symbol.modules.size,
      version: symbol.version,
    };
  }

  /**
   * Lib - Qr - To Data URL.
   *
   * Draws the QR code for the text as a PNG data URL, ready for authenticator
   * app setup dialogs under strict CSP.
   *
   * @param {Lib_Qr_Runner_ToDataUrl_Text} text - Text.
   *
   * @returns {Lib_Qr_Runner_ToDataUrl_Returns}
   *
   * @since 1.0.0
   */
  public static async toDataUrl(text: Lib_Qr_Runner_ToDataUrl_Text): Lib_Qr_Runner_ToDataUrl_Returns {
    return toDataURL(text, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 240,
    });
  }

  /**
   * Lib - Qr - To Svg.
   *
   * Draws the QR code for the text as an SVG document, ready for a printable
   * poster or a sign-in screen.
   *
   * @param {Lib_Qr_Runner_ToSvg_Text} text - Text.
   *
   * @returns {Lib_Qr_Runner_ToSvg_Returns}
   *
   * @since 1.0.0
   */
  public static async toSvg(text: Lib_Qr_Runner_ToSvg_Text): Lib_Qr_Runner_ToSvg_Returns {
    return toString(text, {
      errorCorrectionLevel: 'M',
      margin: 2,
      type: 'svg',
    });
  }
}
