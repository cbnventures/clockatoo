import type {
  Lib_Image_Runner_EncodeRgba_Returns,
  Lib_Image_Runner_ReencodeJpeg_Returns,
} from '../../lib/image.d.ts';

/**
 * Tests - Lib - Image - Runner - Accepts Scan Marker Bytes Inside A Segment Before The Scan.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_AcceptsScanMarkerBytesInsideASegmentBeforeTheScan_Upload = Lib_Image_Runner_EncodeRgba_Returns;

export type Tests_Lib_Image_Runner_AcceptsScanMarkerBytesInsideASegmentBeforeTheScan_Crafted = Buffer;

export type Tests_Lib_Image_Runner_AcceptsScanMarkerBytesInsideASegmentBeforeTheScan_Photo = Lib_Image_Runner_ReencodeJpeg_Returns;

/**
 * Tests - Lib - Image - Runner - Counts Scans That Follow Padding Inside Scan Data.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_CountsScansThatFollowPaddingInsideScanData_Scan = string;

export type Tests_Lib_Image_Runner_CountsScansThatFollowPaddingInsideScanData_Synthetic = Buffer;

/**
 * Tests - Lib - Image - Runner - Encodes Raw Pixels As A JPEG.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_EncodesRawPixelsAsAJpeg_Jpeg = Lib_Image_Runner_EncodeRgba_Returns;

/**
 * Tests - Lib - Image - Runner - Keeps A Small Photo At Its Own Size.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_KeepsASmallPhotoAtItsOwnSize_Upload = Lib_Image_Runner_EncodeRgba_Returns;

export type Tests_Lib_Image_Runner_KeepsASmallPhotoAtItsOwnSize_Photo = Lib_Image_Runner_ReencodeJpeg_Returns;

/**
 * Tests - Lib - Image - Runner - Reads A Frame And A Scan With 4 Components Each.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_ReadsAFrameAndAScanWith4ComponentsEach_Synthetic = Buffer;

/**
 * Tests - Lib - Image - Runner - Reads The Frame Size And Counts Scans Without Decoding.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_ReadsTheFrameSizeAndCountsScansWithoutDecoding_Upload = Lib_Image_Runner_EncodeRgba_Returns;

export type Tests_Lib_Image_Runner_ReadsTheFrameSizeAndCountsScansWithoutDecoding_ScanOffset = number;

/**
 * Tests - Lib - Image - Runner - Refuses A Broken JPEG.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_RefusesABrokenJpeg_Upload = Lib_Image_Runner_EncodeRgba_Returns;

export type Tests_Lib_Image_Runner_RefusesABrokenJpeg_Broken = Buffer;

export type Tests_Lib_Image_Runner_RefusesABrokenJpeg_Undecodable = Buffer;

/**
 * Tests - Lib - Image - Runner - Refuses A File That Hides Another Frame From The Checks.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_RefusesAFileThatHidesAnotherFrameFromTheChecks_Real = Lib_Image_Runner_EncodeRgba_Returns;

export type Tests_Lib_Image_Runner_RefusesAFileThatHidesAnotherFrameFromTheChecks_Hidden = Buffer;

export type Tests_Lib_Image_Runner_RefusesAFileThatHidesAnotherFrameFromTheChecks_Comment = Buffer;

export type Tests_Lib_Image_Runner_RefusesAFileThatHidesAnotherFrameFromTheChecks_Crafted = Buffer;

/**
 * Tests - Lib - Image - Runner - Refuses A JPEG Whose Structure Is Broken.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_RefusesAJpegWhoseStructureIsBroken_Frame = string;

export type Tests_Lib_Image_Runner_RefusesAJpegWhoseStructureIsBroken_Scan = string;

export type Tests_Lib_Image_Runner_RefusesAJpegWhoseStructureIsBroken_BrokenFile = string;

export type Tests_Lib_Image_Runner_RefusesAJpegWhoseStructureIsBroken_BrokenFiles = Tests_Lib_Image_Runner_RefusesAJpegWhoseStructureIsBroken_BrokenFile[];

/**
 * Tests - Lib - Image - Runner - Refuses A JPEG With Too Many Scans.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_RefusesAJpegWithTooManyScans_Upload = Lib_Image_Runner_EncodeRgba_Returns;

export type Tests_Lib_Image_Runner_RefusesAJpegWithTooManyScans_ScanStart = number;

export type Tests_Lib_Image_Runner_RefusesAJpegWithTooManyScans_Scan = Buffer;

export type Tests_Lib_Image_Runner_RefusesAJpegWithTooManyScans_ManyScans = Buffer;

/**
 * Tests - Lib - Image - Runner - Refuses A Progressive JPEG.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_RefusesAProgressiveJpeg_Upload = Lib_Image_Runner_EncodeRgba_Returns;

export type Tests_Lib_Image_Runner_RefusesAProgressiveJpeg_Progressive = Buffer;

/**
 * Tests - Lib - Image - Runner - Refuses A Scan Hidden After The End Marker.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_RefusesAScanHiddenAfterTheEndMarker_Upload = Lib_Image_Runner_EncodeRgba_Returns;

export type Tests_Lib_Image_Runner_RefusesAScanHiddenAfterTheEndMarker_ScanStart = number;

export type Tests_Lib_Image_Runner_RefusesAScanHiddenAfterTheEndMarker_Scan = Buffer;

export type Tests_Lib_Image_Runner_RefusesAScanHiddenAfterTheEndMarker_Crafted = Buffer;

/**
 * Tests - Lib - Image - Runner - Refuses Files That Are Not JPEG.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_RefusesFilesThatAreNotJpeg_Png = Buffer;

/**
 * Tests - Lib - Image - Runner - Refuses Photos Over The Size Limits.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_RefusesPhotosOverTheSizeLimits_Oversized = Buffer;

export type Tests_Lib_Image_Runner_RefusesPhotosOverTheSizeLimits_TooWide = Lib_Image_Runner_EncodeRgba_Returns;

export type Tests_Lib_Image_Runner_RefusesPhotosOverTheSizeLimits_TooTall = Lib_Image_Runner_EncodeRgba_Returns;

export type Tests_Lib_Image_Runner_RefusesPhotosOverTheSizeLimits_TooLarge = Lib_Image_Runner_EncodeRgba_Returns;

/**
 * Tests - Lib - Image - Runner - Refuses Scan Marker Bytes Hidden In The Scan Header.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_RefusesScanMarkerBytesHiddenInTheScanHeader_Synthetic = Buffer;

/**
 * Tests - Lib - Image - Runner - Removes Hidden Data Such As EXIF.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_RemovesHiddenDataSuchAsExif_Plain = Lib_Image_Runner_EncodeRgba_Returns;

export type Tests_Lib_Image_Runner_RemovesHiddenDataSuchAsExif_ExifPayload = Buffer;

export type Tests_Lib_Image_Runner_RemovesHiddenDataSuchAsExif_ExifSegment = Buffer;

export type Tests_Lib_Image_Runner_RemovesHiddenDataSuchAsExif_Upload = Buffer;

export type Tests_Lib_Image_Runner_RemovesHiddenDataSuchAsExif_Photo = Lib_Image_Runner_ReencodeJpeg_Returns;

/**
 * Tests - Lib - Image - Runner - Shrinks A Large Photo To 800 Pixels On Its Longest Side.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_ShrinksALargePhotoTo800PixelsOnItsLongestSide_Upload = Lib_Image_Runner_EncodeRgba_Returns;

export type Tests_Lib_Image_Runner_ShrinksALargePhotoTo800PixelsOnItsLongestSide_Photo = Lib_Image_Runner_ReencodeJpeg_Returns;

export type Tests_Lib_Image_Runner_ShrinksALargePhotoTo800PixelsOnItsLongestSide_Again = Lib_Image_Runner_ReencodeJpeg_Returns;

/**
 * Tests - Lib - Image - Runner - Skips Padding Stuffed Bytes And Restart Markers.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Image_Runner_SkipsPaddingStuffedBytesAndRestartMarkers_Synthetic = Buffer;
