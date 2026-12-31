import type { RawImageData } from 'jpeg-js';

import type { Shared_JpegLayout, Shared_ReencodedPhoto } from '../shared.d.ts';

/**
 * Lib - Image - Photo Limits.
 *
 * @since 1.0.0
 */
export type Lib_Image_PhotoLimits_MaxInputBytes = number;

export type Lib_Image_PhotoLimits_MaxInputSide = number;

export type Lib_Image_PhotoLimits_MaxMemoryInMegabytes = number;

export type Lib_Image_PhotoLimits_MaxScans = number;

export type Lib_Image_PhotoLimits_OutputMaxSide = number;

export type Lib_Image_PhotoLimits_OutputQuality = number;

export type Lib_Image_PhotoLimits = {
  maxInputBytes: Lib_Image_PhotoLimits_MaxInputBytes;
  maxInputSide: Lib_Image_PhotoLimits_MaxInputSide;
  maxMemoryInMegabytes: Lib_Image_PhotoLimits_MaxMemoryInMegabytes;
  maxScans: Lib_Image_PhotoLimits_MaxScans;
  outputMaxSide: Lib_Image_PhotoLimits_OutputMaxSide;
  outputQuality: Lib_Image_PhotoLimits_OutputQuality;
};

/**
 * Lib - Image - Runner - Check Huffman Tables.
 *
 * @since 1.0.0
 */
export type Lib_Image_Runner_CheckHuffmanTables_Input = Buffer;

export type Lib_Image_Runner_CheckHuffmanTables_Start = number;

export type Lib_Image_Runner_CheckHuffmanTables_End = number;

export type Lib_Image_Runner_CheckHuffmanTables_Returns = void;

export type Lib_Image_Runner_CheckHuffmanTables_Position = number;

export type Lib_Image_Runner_CheckHuffmanTables_Codes = number;

/**
 * Lib - Image - Runner - Check Quantization Tables.
 *
 * @since 1.0.0
 */
export type Lib_Image_Runner_CheckQuantizationTables_Input = Buffer;

export type Lib_Image_Runner_CheckQuantizationTables_Start = number;

export type Lib_Image_Runner_CheckQuantizationTables_End = number;

export type Lib_Image_Runner_CheckQuantizationTables_Returns = void;

export type Lib_Image_Runner_CheckQuantizationTables_Position = number;

export type Lib_Image_Runner_CheckQuantizationTables_Precision = number;

/**
 * Lib - Image - Runner - Count Scan Markers.
 *
 * @since 1.0.0
 */
export type Lib_Image_Runner_CountScanMarkers_Input = Buffer;

export type Lib_Image_Runner_CountScanMarkers_Start = number;

export type Lib_Image_Runner_CountScanMarkers_Returns = number;

export type Lib_Image_Runner_CountScanMarkers_ScanMarker = Buffer;

export type Lib_Image_Runner_CountScanMarkers_Count = number;

export type Lib_Image_Runner_CountScanMarkers_Position = number;

/**
 * Lib - Image - Runner - Decode Jpeg Rgba.
 *
 * @since 1.0.0
 */
export type Lib_Image_Runner_DecodeJpegRgba_Input = Buffer;

export type Lib_Image_Runner_DecodeJpegRgba_Decoded = RawImageData<Uint8Array>;

export type Lib_Image_Runner_DecodeJpegRgba_Result_Data = Uint8Array;

export type Lib_Image_Runner_DecodeJpegRgba_Result_Height = number;

export type Lib_Image_Runner_DecodeJpegRgba_Result_Width = number;

export type Lib_Image_Runner_DecodeJpegRgba_Result = {
  data: Lib_Image_Runner_DecodeJpegRgba_Result_Data;
  height: Lib_Image_Runner_DecodeJpegRgba_Result_Height;
  width: Lib_Image_Runner_DecodeJpegRgba_Result_Width;
};

export type Lib_Image_Runner_DecodeJpegRgba_Returns = Lib_Image_Runner_DecodeJpegRgba_Result | null;

/**
 * Lib - Image - Runner - Downscale.
 *
 * @since 1.0.0
 */
export type Lib_Image_Runner_Downscale_Source = Uint8Array;

export type Lib_Image_Runner_Downscale_SourceWidth = number;

export type Lib_Image_Runner_Downscale_SourceHeight = number;

export type Lib_Image_Runner_Downscale_Width = number;

export type Lib_Image_Runner_Downscale_Height = number;

export type Lib_Image_Runner_Downscale_Returns = Uint8Array;

export type Lib_Image_Runner_Downscale_Pixels = Uint8Array;

export type Lib_Image_Runner_Downscale_Top = number;

export type Lib_Image_Runner_Downscale_Bottom = number;

export type Lib_Image_Runner_Downscale_Left = number;

export type Lib_Image_Runner_Downscale_Right = number;

export type Lib_Image_Runner_Downscale_Red = number;

export type Lib_Image_Runner_Downscale_Green = number;

export type Lib_Image_Runner_Downscale_Blue = number;

export type Lib_Image_Runner_Downscale_SourceOffset = number;

export type Lib_Image_Runner_Downscale_Count = number;

export type Lib_Image_Runner_Downscale_Offset = number;

/**
 * Lib - Image - Runner - Encode Rgba.
 *
 * @since 1.0.0
 */
export type Lib_Image_Runner_EncodeRgba_Pixels = Uint8Array;

export type Lib_Image_Runner_EncodeRgba_Width = number;

export type Lib_Image_Runner_EncodeRgba_Height = number;

export type Lib_Image_Runner_EncodeRgba_Quality = number;

export type Lib_Image_Runner_EncodeRgba_Returns = Buffer;

export type Lib_Image_Runner_EncodeRgba_Encoded = RawImageData<Buffer>;

/**
 * Lib - Image - Runner - Inspect Jpeg.
 *
 * @since 1.0.0
 */
export type Lib_Image_Runner_InspectJpeg_Input = Buffer;

export type Lib_Image_Runner_InspectJpeg_Returns = Shared_JpegLayout;

export type Lib_Image_Runner_InspectJpeg_StartOfImage = Buffer;

export type Lib_Image_Runner_InspectJpeg_Frame_Baseline = boolean;

export type Lib_Image_Runner_InspectJpeg_Frame_Height = number;

export type Lib_Image_Runner_InspectJpeg_Frame_Width = number;

export type Lib_Image_Runner_InspectJpeg_Frame = {
  baseline: Lib_Image_Runner_InspectJpeg_Frame_Baseline;
  height: Lib_Image_Runner_InspectJpeg_Frame_Height;
  width: Lib_Image_Runner_InspectJpeg_Frame_Width;
} | undefined;

export type Lib_Image_Runner_InspectJpeg_Scans = number;

export type Lib_Image_Runner_InspectJpeg_ScanOffset = number;

export type Lib_Image_Runner_InspectJpeg_Ended = boolean;

export type Lib_Image_Runner_InspectJpeg_Offset = number;

export type Lib_Image_Runner_InspectJpeg_Marker = number;

export type Lib_Image_Runner_InspectJpeg_Length = number;

export type Lib_Image_Runner_InspectJpeg_End = number;

export type Lib_Image_Runner_InspectJpeg_Components = number;

export type Lib_Image_Runner_InspectJpeg_Sampling = number;

export type Lib_Image_Runner_InspectJpeg_Horizontal = number;

export type Lib_Image_Runner_InspectJpeg_Vertical = number;

export type Lib_Image_Runner_InspectJpeg_Selectors = number;

export type Lib_Image_Runner_InspectJpeg_Next = number;

/**
 * Lib - Image - Runner - Reencode Jpeg.
 *
 * @since 1.0.0
 */
export type Lib_Image_Runner_ReencodeJpeg_Input = Buffer;

export type Lib_Image_Runner_ReencodeJpeg_Returns = Shared_ReencodedPhoto;

export type Lib_Image_Runner_ReencodeJpeg_Layout = Shared_JpegLayout;

export type Lib_Image_Runner_ReencodeJpeg_Decoded = RawImageData<Uint8Array> | undefined;

export type Lib_Image_Runner_ReencodeJpeg_Scale = number;

export type Lib_Image_Runner_ReencodeJpeg_Width = number;

export type Lib_Image_Runner_ReencodeJpeg_Height = number;

export type Lib_Image_Runner_ReencodeJpeg_Pixels = Uint8Array;
