import { decode, encode } from 'jpeg-js';

import type {
  Lib_Image_PhotoLimits,
  Lib_Image_Runner_CheckHuffmanTables_Codes,
  Lib_Image_Runner_CheckHuffmanTables_End,
  Lib_Image_Runner_CheckHuffmanTables_Input,
  Lib_Image_Runner_CheckHuffmanTables_Position,
  Lib_Image_Runner_CheckHuffmanTables_Returns,
  Lib_Image_Runner_CheckHuffmanTables_Start,
  Lib_Image_Runner_CheckQuantizationTables_End,
  Lib_Image_Runner_CheckQuantizationTables_Input,
  Lib_Image_Runner_CheckQuantizationTables_Position,
  Lib_Image_Runner_CheckQuantizationTables_Precision,
  Lib_Image_Runner_CheckQuantizationTables_Returns,
  Lib_Image_Runner_CheckQuantizationTables_Start,
  Lib_Image_Runner_CountScanMarkers_Count,
  Lib_Image_Runner_CountScanMarkers_Input,
  Lib_Image_Runner_CountScanMarkers_Position,
  Lib_Image_Runner_CountScanMarkers_Returns,
  Lib_Image_Runner_CountScanMarkers_ScanMarker,
  Lib_Image_Runner_CountScanMarkers_Start,
  Lib_Image_Runner_DecodeJpegRgba_Decoded,
  Lib_Image_Runner_DecodeJpegRgba_Input,
  Lib_Image_Runner_DecodeJpegRgba_Returns,
  Lib_Image_Runner_Downscale_Blue,
  Lib_Image_Runner_Downscale_Bottom,
  Lib_Image_Runner_Downscale_Count,
  Lib_Image_Runner_Downscale_Green,
  Lib_Image_Runner_Downscale_Height,
  Lib_Image_Runner_Downscale_Left,
  Lib_Image_Runner_Downscale_Offset,
  Lib_Image_Runner_Downscale_Pixels,
  Lib_Image_Runner_Downscale_Red,
  Lib_Image_Runner_Downscale_Returns,
  Lib_Image_Runner_Downscale_Right,
  Lib_Image_Runner_Downscale_Source,
  Lib_Image_Runner_Downscale_SourceHeight,
  Lib_Image_Runner_Downscale_SourceOffset,
  Lib_Image_Runner_Downscale_SourceWidth,
  Lib_Image_Runner_Downscale_Top,
  Lib_Image_Runner_Downscale_Width,
  Lib_Image_Runner_EncodeRgba_Encoded,
  Lib_Image_Runner_EncodeRgba_Height,
  Lib_Image_Runner_EncodeRgba_Pixels,
  Lib_Image_Runner_EncodeRgba_Quality,
  Lib_Image_Runner_EncodeRgba_Returns,
  Lib_Image_Runner_EncodeRgba_Width,
  Lib_Image_Runner_InspectJpeg_Components,
  Lib_Image_Runner_InspectJpeg_End,
  Lib_Image_Runner_InspectJpeg_Ended,
  Lib_Image_Runner_InspectJpeg_Frame,
  Lib_Image_Runner_InspectJpeg_Horizontal,
  Lib_Image_Runner_InspectJpeg_Input,
  Lib_Image_Runner_InspectJpeg_Length,
  Lib_Image_Runner_InspectJpeg_Marker,
  Lib_Image_Runner_InspectJpeg_Next,
  Lib_Image_Runner_InspectJpeg_Offset,
  Lib_Image_Runner_InspectJpeg_Returns,
  Lib_Image_Runner_InspectJpeg_Sampling,
  Lib_Image_Runner_InspectJpeg_ScanOffset,
  Lib_Image_Runner_InspectJpeg_Scans,
  Lib_Image_Runner_InspectJpeg_Selectors,
  Lib_Image_Runner_InspectJpeg_StartOfImage,
  Lib_Image_Runner_InspectJpeg_Vertical,
  Lib_Image_Runner_ReencodeJpeg_Decoded,
  Lib_Image_Runner_ReencodeJpeg_Height,
  Lib_Image_Runner_ReencodeJpeg_Input,
  Lib_Image_Runner_ReencodeJpeg_Layout,
  Lib_Image_Runner_ReencodeJpeg_Pixels,
  Lib_Image_Runner_ReencodeJpeg_Returns,
  Lib_Image_Runner_ReencodeJpeg_Scale,
  Lib_Image_Runner_ReencodeJpeg_Width,
} from '../types/lib/image.d.ts';

/**
 * Lib - Image - Photo Limits.
 *
 * Upload and output rules for punch photos: one baseline JPEG with a single
 * scan, at most 2 MB and 1,600 pixels a side, stored again at most 800 pixels a
 * side at quality 80.
 *
 * @since 1.0.0
 */
export const photoLimits: Lib_Image_PhotoLimits = {
  maxInputBytes: 2 * 1024 * 1024,
  maxInputSide: 1600,
  maxMemoryInMegabytes: 64,
  maxScans: 1,
  outputMaxSide: 800,
  outputQuality: 80,
};

/**
 * Lib - Image.
 *
 * The only module that talks to the JPEG codec. A pure JavaScript codec
 * avoids native code, so the image runs on CPUs without AVX.
 *
 * @since 1.0.0
 */
export class Runner {
  /**
   * Lib - Image - Encode Rgba.
   *
   * Encodes raw RGBA pixels as a JPEG. The self-test uses it to make a photo
   * from the test card, and re-encoding uses it to write the stored copy.
   *
   * @param {Lib_Image_Runner_EncodeRgba_Pixels}  pixels  - Pixels.
   * @param {Lib_Image_Runner_EncodeRgba_Width}   width   - Width.
   * @param {Lib_Image_Runner_EncodeRgba_Height}  height  - Height.
   * @param {Lib_Image_Runner_EncodeRgba_Quality} quality - Quality.
   *
   * @returns {Lib_Image_Runner_EncodeRgba_Returns}
   *
   * @since 1.0.0
   */
  public static encodeRgba(pixels: Lib_Image_Runner_EncodeRgba_Pixels, width: Lib_Image_Runner_EncodeRgba_Width, height: Lib_Image_Runner_EncodeRgba_Height, quality: Lib_Image_Runner_EncodeRgba_Quality): Lib_Image_Runner_EncodeRgba_Returns {
    const encoded: Lib_Image_Runner_EncodeRgba_Encoded = encode({
      data: pixels,
      height,
      width,
    }, quality);

    return encoded.data;
  }

  /**
   * Lib - Image - Decode Jpeg Rgba.
   *
   * Decodes a JPEG buffer into raw RGBA pixels using a bounded memory cap,
   * returning null when the buffer is invalid or exceeds the cap.
   *
   * @param {Lib_Image_Runner_DecodeJpegRgba_Input} input - Input.
   *
   * @returns {Lib_Image_Runner_DecodeJpegRgba_Returns}
   *
   * @since 1.0.0
   */
  public static decodeJpegRgba(input: Lib_Image_Runner_DecodeJpegRgba_Input): Lib_Image_Runner_DecodeJpegRgba_Returns {
    try {
      const decoded: Lib_Image_Runner_DecodeJpegRgba_Decoded = decode(input, {
        maxMemoryUsageInMB: 32,
        useTArray: true,
      });

      return {
        data: decoded.data,
        height: decoded.height,
        width: decoded.width,
      };
    } catch {
      return null;
    }
  }

  /**
   * Lib - Image - Inspect Jpeg.
   *
   * Walks the JPEG segments without decoding pixels and reports the frame size,
   * whether it is baseline, where the first scan starts, and how many scans
   * follow. Anything the decoder could read differently counts as unreadable.
   *
   * @param {Lib_Image_Runner_InspectJpeg_Input} input - Input.
   *
   * @returns {Lib_Image_Runner_InspectJpeg_Returns}
   *
   * @since 1.0.0
   */
  public static inspectJpeg(input: Lib_Image_Runner_InspectJpeg_Input): Lib_Image_Runner_InspectJpeg_Returns {
    // Every JPEG file starts with the start-of-image marker (bytes 255, 216).
    const startOfImage: Lib_Image_Runner_InspectJpeg_StartOfImage = Buffer.from([
      255,
      216,
    ]);

    if (input.subarray(0, 2).equals(startOfImage) === false) {
      throw new Error('The photo is not a JPEG file.');
    }

    let frame: Lib_Image_Runner_InspectJpeg_Frame = undefined;
    let scans: Lib_Image_Runner_InspectJpeg_Scans = 0;
    let scanOffset: Lib_Image_Runner_InspectJpeg_ScanOffset = 0;
    let ended: Lib_Image_Runner_InspectJpeg_Ended = false;
    let offset: Lib_Image_Runner_InspectJpeg_Offset = 2;

    while (offset + 1 < input.length) {
      const marker: Lib_Image_Runner_InspectJpeg_Marker = input.readUInt8(offset + 1);

      if (input.readUInt8(offset) !== 255) {
        throw new Error('The photo could not be read.');
      }

      // Extra 255 bytes may pad the space before a marker.
      if (marker === 255) {
        offset += 1;

        continue;
      }

      // Marker 217 ends the image. Nothing may follow it, because the decoder can be steered past it into bytes this walk never checked.
      if (marker === 217) {
        if (offset + 2 !== input.length) {
          throw new Error('The photo could not be read.');
        }

        ended = true;

        break;
      }

      // After a scan, only another scan or the end marker may follow. The decoder can stop reading a scan before this walk does and take the bytes after it for markers, so a segment here could be read two ways.
      if (scans > 0 && marker !== 218) {
        throw new Error('The photo could not be read.');
      }

      if (offset + 4 > input.length) {
        throw new Error('The photo could not be read.');
      }

      const length: Lib_Image_Runner_InspectJpeg_Length = input.readUInt16BE(offset + 2);
      const end: Lib_Image_Runner_InspectJpeg_End = offset + 2 + length;

      if (length < 2 || end > input.length) {
        throw new Error('The photo could not be read.');
      }

      // The decoder sizes frame, scan, restart, and table segments by their contents, not by their declared length, so the two must match. Frame headers use markers 192 to 207, except 196 (Huffman tables), 200 (reserved), and 204 (arithmetic coding).
      if (
        marker >= 192
        && marker <= 207
        && marker !== 196
        && marker !== 200
        && marker !== 204
      ) {
        if (frame !== undefined || length < 11) {
          throw new Error('The photo could not be read.');
        }

        // The decoder outputs at most 4 components, and the JPEG standard samples each one 1 to 4 times in each direction.
        const components: Lib_Image_Runner_InspectJpeg_Components = input.readUInt8(offset + 9);

        if (components > 4 || length !== 8 + (3 * components)) {
          throw new Error('The photo could not be read.');
        }

        for (let index = 0; index < components; index += 1) {
          const sampling: Lib_Image_Runner_InspectJpeg_Sampling = input.readUInt8(offset + 11 + (3 * index));
          const horizontal: Lib_Image_Runner_InspectJpeg_Horizontal = Math.floor(sampling / 16);
          const vertical: Lib_Image_Runner_InspectJpeg_Vertical = sampling % 16;

          if (
            horizontal < 1
            || horizontal > 4
            || vertical < 1
            || vertical > 4
          ) {
            throw new Error('The photo could not be read.');
          }
        }

        frame = {
          baseline: marker === 192,
          height: input.readUInt16BE(offset + 5),
          width: input.readUInt16BE(offset + 7),
        };
      } else if (marker === 218) {
        if (length < 8) {
          throw new Error('The photo could not be read.');
        }

        // The JPEG standard puts 1 to 4 components in a scan.
        const selectors: Lib_Image_Runner_InspectJpeg_Selectors = input.readUInt8(offset + 4);

        if (selectors > 4 || length !== 6 + (2 * selectors)) {
          throw new Error('The photo could not be read.');
        }

        if (scans === 0) {
          scanOffset = offset;
        }
      } else if (marker === 221) {
        if (length !== 4) {
          throw new Error('The photo could not be read.');
        }
      } else if (marker === 219) {
        Runner.checkQuantizationTables(input, offset + 4, end);
      } else if (marker === 196) {
        Runner.checkHuffmanTables(input, offset + 4, end);
      } else if (
        (
          marker < 224
          || marker > 239
        )
        && marker !== 254
      ) {
        // Only application segments (224 to 239) and comments (254) remain allowed, and the decoder skips both by their declared length.
        throw new Error('The photo could not be read.');
      }

      offset = end;

      // Marker 218 starts a scan. Its data runs until the next marker; padding (255, 255), stuffed bytes (255, 0), and restart markers (208 to 215) belong to the data.
      if (marker === 218) {
        scans += 1;

        while (offset + 1 < input.length) {
          const next: Lib_Image_Runner_InspectJpeg_Next = input.readUInt8(offset + 1);

          if (input.readUInt8(offset) !== 255 || next === 255) {
            offset += 1;

            continue;
          }

          if (
            next === 0
            || (
              next >= 208
              && next <= 215
            )
          ) {
            offset += 2;

            continue;
          }

          break;
        }
      }
    }

    if (
      frame === undefined
      || frame['width'] === 0
      || frame['height'] === 0
      || scans === 0
      || ended === false
    ) {
      throw new Error('The photo could not be read.');
    }

    return {
      baseline: frame['baseline'],
      height: frame['height'],
      scanOffset,
      scans,
      width: frame['width'],
    };
  }

  /**
   * Lib - Image - Reencode Jpeg.
   *
   * Decodes an uploaded JPEG and writes a fresh, smaller copy. Only pixels
   * survive, so EXIF tags such as a location never reach storage.
   *
   * @param {Lib_Image_Runner_ReencodeJpeg_Input} input - Input.
   *
   * @returns {Lib_Image_Runner_ReencodeJpeg_Returns}
   *
   * @since 1.0.0
   */
  public static reencodeJpeg(input: Lib_Image_Runner_ReencodeJpeg_Input): Lib_Image_Runner_ReencodeJpeg_Returns {
    if (input.length > photoLimits['maxInputBytes']) {
      throw new Error('The photo is larger than 2 MB.');
    }

    const layout: Lib_Image_Runner_ReencodeJpeg_Layout = Runner.inspectJpeg(input);

    if (
      layout['width'] > photoLimits['maxInputSide']
      || layout['height'] > photoLimits['maxInputSide']
    ) {
      throw new Error('The photo is wider or taller than 1,600 pixels.');
    }

    // A browser canvas writes baseline JPEGs with one scan. Progressive frames and piles of scans can stall the decoder for minutes on a small file.
    if (layout['baseline'] === false) {
      throw new Error('The photo is not a baseline JPEG.');
    }

    // Every scan the decoder runs starts with the bytes 255, 218. Up to the first scan the decoder reads segments exactly like the walk, so only pairs from there on could start a scan the walk missed. A pair inside an earlier segment, such as a color profile, is harmless.
    if (
      layout['scans'] > photoLimits['maxScans']
      || Runner.countScanMarkers(input, layout['scanOffset']) > photoLimits['maxScans']
    ) {
      throw new Error('The photo has too many scans.');
    }

    let decoded: Lib_Image_Runner_ReencodeJpeg_Decoded = undefined;

    try {
      decoded = decode(input, {
        formatAsRGBA: true,
        maxMemoryUsageInMB: photoLimits['maxMemoryInMegabytes'],
        maxResolutionInMP: (photoLimits['maxInputSide'] * photoLimits['maxInputSide']) / 1000000,
        tolerantDecoding: false,
        useTArray: true,
      });
    } catch (error) {
      throw new Error('The photo could not be read.', { cause: error });
    }

    const scale: Lib_Image_Runner_ReencodeJpeg_Scale = Math.min(1, photoLimits['outputMaxSide'] / Math.max(decoded.width, decoded.height));
    const width: Lib_Image_Runner_ReencodeJpeg_Width = Math.max(1, Math.round(decoded.width * scale));
    const height: Lib_Image_Runner_ReencodeJpeg_Height = Math.max(1, Math.round(decoded.height * scale));
    const pixels: Lib_Image_Runner_ReencodeJpeg_Pixels = (scale < 1) ? Runner.downscale(decoded.data, decoded.width, decoded.height, width, height) : decoded.data;

    return {
      jpeg: Runner.encodeRgba(pixels, width, height, photoLimits['outputQuality']),
      width,
      height,
    };
  }

  /**
   * Lib - Image - Check Huffman Tables.
   *
   * Steps through the Huffman tables in one segment the way the decoder reads
   * them: a class byte, 16 code counts, then one value per code. They must end
   * exactly where the segment ends.
   *
   * @param {Lib_Image_Runner_CheckHuffmanTables_Input} input - Input.
   * @param {Lib_Image_Runner_CheckHuffmanTables_Start} start - Start.
   * @param {Lib_Image_Runner_CheckHuffmanTables_End}   end   - End.
   *
   * @private
   *
   * @returns {Lib_Image_Runner_CheckHuffmanTables_Returns}
   *
   * @since 1.0.0
   */
  private static checkHuffmanTables(input: Lib_Image_Runner_CheckHuffmanTables_Input, start: Lib_Image_Runner_CheckHuffmanTables_Start, end: Lib_Image_Runner_CheckHuffmanTables_End): Lib_Image_Runner_CheckHuffmanTables_Returns {
    let position: Lib_Image_Runner_CheckHuffmanTables_Position = start;

    while (position < end) {
      if (position + 17 > end) {
        throw new Error('The photo could not be read.');
      }

      let codes: Lib_Image_Runner_CheckHuffmanTables_Codes = 0;

      for (let index = 1; index <= 16; index += 1) {
        codes += input.readUInt8(position + index);
      }

      position += 17 + codes;
    }

    if (position !== end) {
      throw new Error('The photo could not be read.');
    }

    return;
  }

  /**
   * Lib - Image - Check Quantization Tables.
   *
   * Steps through the quantization tables in one segment the way the decoder
   * reads them: 64 values of 1 or 2 bytes each. They must end exactly where the
   * segment ends.
   *
   * @param {Lib_Image_Runner_CheckQuantizationTables_Input} input - Input.
   * @param {Lib_Image_Runner_CheckQuantizationTables_Start} start - Start.
   * @param {Lib_Image_Runner_CheckQuantizationTables_End}   end   - End.
   *
   * @private
   *
   * @returns {Lib_Image_Runner_CheckQuantizationTables_Returns}
   *
   * @since 1.0.0
   */
  private static checkQuantizationTables(input: Lib_Image_Runner_CheckQuantizationTables_Input, start: Lib_Image_Runner_CheckQuantizationTables_Start, end: Lib_Image_Runner_CheckQuantizationTables_End): Lib_Image_Runner_CheckQuantizationTables_Returns {
    let position: Lib_Image_Runner_CheckQuantizationTables_Position = start;

    while (position < end) {
      // The high half of the first byte is the precision: 0 for 1-byte values, 1 for 2-byte values.
      const precision: Lib_Image_Runner_CheckQuantizationTables_Precision = Math.floor(input.readUInt8(position) / 16);

      if (precision > 1) {
        throw new Error('The photo could not be read.');
      }

      position += (precision === 0) ? 65 : 129;
    }

    if (position !== end) {
      throw new Error('The photo could not be read.');
    }

    return;
  }

  /**
   * Lib - Image - Count Scan Markers.
   *
   * Counts every 255, 218 byte pair from the start offset to the end of the
   * file. Scan data can never contain the pair, so this is the most scans any
   * decoder can run from that point on.
   *
   * @param {Lib_Image_Runner_CountScanMarkers_Input} input - Input.
   * @param {Lib_Image_Runner_CountScanMarkers_Start} start - Start.
   *
   * @private
   *
   * @returns {Lib_Image_Runner_CountScanMarkers_Returns}
   *
   * @since 1.0.0
   */
  private static countScanMarkers(input: Lib_Image_Runner_CountScanMarkers_Input, start: Lib_Image_Runner_CountScanMarkers_Start): Lib_Image_Runner_CountScanMarkers_Returns {
    const scanMarker: Lib_Image_Runner_CountScanMarkers_ScanMarker = Buffer.from([
      255,
      218,
    ]);
    let count: Lib_Image_Runner_CountScanMarkers_Count = 0;
    let position: Lib_Image_Runner_CountScanMarkers_Position = input.indexOf(scanMarker, start);

    while (position !== -1) {
      count += 1;

      position = input.indexOf(scanMarker, position + 2);
    }

    return count;
  }

  /**
   * Lib - Image - Downscale.
   *
   * Shrinks RGBA pixels by averaging each block of source pixels into one,
   * which keeps fine grain from turning into jagged noise.
   *
   * @param {Lib_Image_Runner_Downscale_Source}       source       - Source.
   * @param {Lib_Image_Runner_Downscale_SourceWidth}  sourceWidth  - Source width.
   * @param {Lib_Image_Runner_Downscale_SourceHeight} sourceHeight - Source height.
   * @param {Lib_Image_Runner_Downscale_Width}        width        - Width.
   * @param {Lib_Image_Runner_Downscale_Height}       height       - Height.
   *
   * @private
   *
   * @returns {Lib_Image_Runner_Downscale_Returns}
   *
   * @since 1.0.0
   */
  private static downscale(source: Lib_Image_Runner_Downscale_Source, sourceWidth: Lib_Image_Runner_Downscale_SourceWidth, sourceHeight: Lib_Image_Runner_Downscale_SourceHeight, width: Lib_Image_Runner_Downscale_Width, height: Lib_Image_Runner_Downscale_Height): Lib_Image_Runner_Downscale_Returns {
    const pixels: Lib_Image_Runner_Downscale_Pixels = new Uint8Array(width * height * 4);

    for (let y = 0; y < height; y += 1) {
      const top: Lib_Image_Runner_Downscale_Top = Math.floor((y * sourceHeight) / height);
      const bottom: Lib_Image_Runner_Downscale_Bottom = Math.max(top + 1, Math.floor(((y + 1) * sourceHeight) / height));

      for (let x = 0; x < width; x += 1) {
        const left: Lib_Image_Runner_Downscale_Left = Math.floor((x * sourceWidth) / width);
        const right: Lib_Image_Runner_Downscale_Right = Math.max(left + 1, Math.floor(((x + 1) * sourceWidth) / width));
        let red: Lib_Image_Runner_Downscale_Red = 0;
        let green: Lib_Image_Runner_Downscale_Green = 0;
        let blue: Lib_Image_Runner_Downscale_Blue = 0;

        for (let sourceY = top; sourceY < bottom; sourceY += 1) {
          for (let sourceX = left; sourceX < right; sourceX += 1) {
            const sourceOffset: Lib_Image_Runner_Downscale_SourceOffset = ((sourceY * sourceWidth) + sourceX) * 4;

            red += source[sourceOffset] ?? 0;
            green += source[sourceOffset + 1] ?? 0;
            blue += source[sourceOffset + 2] ?? 0;
          }
        }

        const count: Lib_Image_Runner_Downscale_Count = (bottom - top) * (right - left);
        const offset: Lib_Image_Runner_Downscale_Offset = ((y * width) + x) * 4;

        Reflect.set(pixels, offset, Math.round(red / count));
        Reflect.set(pixels, offset + 1, Math.round(green / count));
        Reflect.set(pixels, offset + 2, Math.round(blue / count));
        Reflect.set(pixels, offset + 3, 255);
      }
    }

    return pixels;
  }
}
