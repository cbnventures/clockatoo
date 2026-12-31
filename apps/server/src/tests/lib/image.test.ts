import {
  describe,
  expect,
  it,
} from 'vitest';

import { Runner as Image } from '../../lib/image.js';
import { createTestCard } from '../../lib/test-card.js';

import type {
  Tests_Lib_Image_Runner_AcceptsScanMarkerBytesInsideASegmentBeforeTheScan_Crafted,
  Tests_Lib_Image_Runner_AcceptsScanMarkerBytesInsideASegmentBeforeTheScan_Photo,
  Tests_Lib_Image_Runner_AcceptsScanMarkerBytesInsideASegmentBeforeTheScan_Upload,
  Tests_Lib_Image_Runner_CountsScansThatFollowPaddingInsideScanData_Scan,
  Tests_Lib_Image_Runner_CountsScansThatFollowPaddingInsideScanData_Synthetic,
  Tests_Lib_Image_Runner_EncodesRawPixelsAsAJpeg_Jpeg,
  Tests_Lib_Image_Runner_KeepsASmallPhotoAtItsOwnSize_Photo,
  Tests_Lib_Image_Runner_KeepsASmallPhotoAtItsOwnSize_Upload,
  Tests_Lib_Image_Runner_ReadsAFrameAndAScanWith4ComponentsEach_Synthetic,
  Tests_Lib_Image_Runner_ReadsTheFrameSizeAndCountsScansWithoutDecoding_ScanOffset,
  Tests_Lib_Image_Runner_ReadsTheFrameSizeAndCountsScansWithoutDecoding_Upload,
  Tests_Lib_Image_Runner_RefusesABrokenJpeg_Broken,
  Tests_Lib_Image_Runner_RefusesABrokenJpeg_Undecodable,
  Tests_Lib_Image_Runner_RefusesABrokenJpeg_Upload,
  Tests_Lib_Image_Runner_RefusesAFileThatHidesAnotherFrameFromTheChecks_Comment,
  Tests_Lib_Image_Runner_RefusesAFileThatHidesAnotherFrameFromTheChecks_Crafted,
  Tests_Lib_Image_Runner_RefusesAFileThatHidesAnotherFrameFromTheChecks_Hidden,
  Tests_Lib_Image_Runner_RefusesAFileThatHidesAnotherFrameFromTheChecks_Real,
  Tests_Lib_Image_Runner_RefusesAJpegWhoseStructureIsBroken_BrokenFiles,
  Tests_Lib_Image_Runner_RefusesAJpegWhoseStructureIsBroken_Frame,
  Tests_Lib_Image_Runner_RefusesAJpegWhoseStructureIsBroken_Scan,
  Tests_Lib_Image_Runner_RefusesAJpegWithTooManyScans_ManyScans,
  Tests_Lib_Image_Runner_RefusesAJpegWithTooManyScans_Scan,
  Tests_Lib_Image_Runner_RefusesAJpegWithTooManyScans_ScanStart,
  Tests_Lib_Image_Runner_RefusesAJpegWithTooManyScans_Upload,
  Tests_Lib_Image_Runner_RefusesAProgressiveJpeg_Progressive,
  Tests_Lib_Image_Runner_RefusesAProgressiveJpeg_Upload,
  Tests_Lib_Image_Runner_RefusesAScanHiddenAfterTheEndMarker_Crafted,
  Tests_Lib_Image_Runner_RefusesAScanHiddenAfterTheEndMarker_Scan,
  Tests_Lib_Image_Runner_RefusesAScanHiddenAfterTheEndMarker_ScanStart,
  Tests_Lib_Image_Runner_RefusesAScanHiddenAfterTheEndMarker_Upload,
  Tests_Lib_Image_Runner_RefusesFilesThatAreNotJpeg_Png,
  Tests_Lib_Image_Runner_RefusesPhotosOverTheSizeLimits_Oversized,
  Tests_Lib_Image_Runner_RefusesPhotosOverTheSizeLimits_TooLarge,
  Tests_Lib_Image_Runner_RefusesPhotosOverTheSizeLimits_TooTall,
  Tests_Lib_Image_Runner_RefusesPhotosOverTheSizeLimits_TooWide,
  Tests_Lib_Image_Runner_RefusesScanMarkerBytesHiddenInTheScanHeader_Synthetic,
  Tests_Lib_Image_Runner_RemovesHiddenDataSuchAsExif_ExifPayload,
  Tests_Lib_Image_Runner_RemovesHiddenDataSuchAsExif_ExifSegment,
  Tests_Lib_Image_Runner_RemovesHiddenDataSuchAsExif_Photo,
  Tests_Lib_Image_Runner_RemovesHiddenDataSuchAsExif_Plain,
  Tests_Lib_Image_Runner_RemovesHiddenDataSuchAsExif_Upload,
  Tests_Lib_Image_Runner_ShrinksALargePhotoTo800PixelsOnItsLongestSide_Again,
  Tests_Lib_Image_Runner_ShrinksALargePhotoTo800PixelsOnItsLongestSide_Photo,
  Tests_Lib_Image_Runner_ShrinksALargePhotoTo800PixelsOnItsLongestSide_Upload,
  Tests_Lib_Image_Runner_SkipsPaddingStuffedBytesAndRestartMarkers_Synthetic,
} from '../../types/tests/lib/image.test.d.ts';

/**
 * Tests - Lib - Image - Runner.
 *
 * Re-encodes synthetic test-card photos with the real JPEG codec and checks
 * the size limits, the output size, and that hidden data does not survive.
 *
 * @since 1.0.0
 */
describe('Runner', () => {
  it('encodes raw pixels as a JPEG', () => {
    const jpeg: Tests_Lib_Image_Runner_EncodesRawPixelsAsAJpeg_Jpeg = Image.encodeRgba(createTestCard(16, 12), 16, 12, 90);

    expect([
      jpeg[0],
      jpeg[1],
    ]).toEqual([
      255,
      216,
    ]);

    expect([
      jpeg[jpeg.length - 2],
      jpeg[jpeg.length - 1],
    ]).toEqual([
      255,
      217,
    ]);

    return;
  });

  it('shrinks a large photo to 800 pixels on its longest side', () => {
    const upload: Tests_Lib_Image_Runner_ShrinksALargePhotoTo800PixelsOnItsLongestSide_Upload = Image.encodeRgba(createTestCard(1600, 1200), 1600, 1200, 90);
    const photo: Tests_Lib_Image_Runner_ShrinksALargePhotoTo800PixelsOnItsLongestSide_Photo = Image.reencodeJpeg(upload);
    const again: Tests_Lib_Image_Runner_ShrinksALargePhotoTo800PixelsOnItsLongestSide_Again = Image.reencodeJpeg(photo['jpeg']);

    expect(photo['width']).toBe(800);

    expect(photo['height']).toBe(600);

    expect(photo['jpeg'].length).toBeLessThan(upload.length);

    expect(again['width']).toBe(800);

    expect(again['height']).toBe(600);

    return;
  });

  it('keeps a small photo at its own size', () => {
    const upload: Tests_Lib_Image_Runner_KeepsASmallPhotoAtItsOwnSize_Upload = Image.encodeRgba(createTestCard(640, 480), 640, 480, 90);
    const photo: Tests_Lib_Image_Runner_KeepsASmallPhotoAtItsOwnSize_Photo = Image.reencodeJpeg(upload);

    expect(photo['width']).toBe(640);

    expect(photo['height']).toBe(480);

    return;
  });

  it('removes hidden data such as EXIF', () => {
    const plain: Tests_Lib_Image_Runner_RemovesHiddenDataSuchAsExif_Plain = Image.encodeRgba(createTestCard(64, 48), 64, 48, 90);
    const exifPayload: Tests_Lib_Image_Runner_RemovesHiddenDataSuchAsExif_ExifPayload = Buffer.concat([
      Buffer.from('Exif', 'latin1'),
      Buffer.from([
        0,
        0,
      ]),
      Buffer.from('GPS 0.0 0.0', 'latin1'),
    ]);
    const exifSegment: Tests_Lib_Image_Runner_RemovesHiddenDataSuchAsExif_ExifSegment = Buffer.concat([
      Buffer.from([
        255,
        225,
        0,
        exifPayload.length + 2,
      ]),
      exifPayload,
    ]);
    const upload: Tests_Lib_Image_Runner_RemovesHiddenDataSuchAsExif_Upload = Buffer.concat([
      plain.subarray(0, 2),
      exifSegment,
      plain.subarray(2),
    ]);
    const photo: Tests_Lib_Image_Runner_RemovesHiddenDataSuchAsExif_Photo = Image.reencodeJpeg(upload);

    expect(upload.includes('Exif')).toBe(true);

    expect(photo['jpeg'].includes('Exif')).toBe(false);

    expect(photo['jpeg'].includes('GPS 0.0 0.0')).toBe(false);

    return;
  });

  it('refuses files that are not JPEG', () => {
    const png: Tests_Lib_Image_Runner_RefusesFilesThatAreNotJpeg_Png = Buffer.from([
      137,
      80,
      78,
      71,
      13,
      10,
      26,
      10,
    ]);

    expect(() => Image.reencodeJpeg(png)).toThrow('The photo is not a JPEG file.');

    return;
  });

  it('refuses photos over the size limits', () => {
    const oversized: Tests_Lib_Image_Runner_RefusesPhotosOverTheSizeLimits_Oversized = Buffer.alloc((2 * 1024 * 1024) + 1);
    const tooWide: Tests_Lib_Image_Runner_RefusesPhotosOverTheSizeLimits_TooWide = Image.encodeRgba(createTestCard(1700, 100), 1700, 100, 90);
    const tooTall: Tests_Lib_Image_Runner_RefusesPhotosOverTheSizeLimits_TooTall = Image.encodeRgba(createTestCard(100, 1700), 100, 1700, 90);
    const tooLarge: Tests_Lib_Image_Runner_RefusesPhotosOverTheSizeLimits_TooLarge = Image.encodeRgba(createTestCard(2000, 1500), 2000, 1500, 50);

    oversized.set([
      255,
      216,
    ]);

    expect(() => Image.reencodeJpeg(oversized)).toThrow('The photo is larger than 2 MB.');

    expect(() => Image.reencodeJpeg(tooWide)).toThrow('The photo is wider or taller than 1,600 pixels.');

    expect(() => Image.reencodeJpeg(tooTall)).toThrow('The photo is wider or taller than 1,600 pixels.');

    expect(() => Image.reencodeJpeg(tooLarge)).toThrow('The photo is wider or taller than 1,600 pixels.');

    return;
  });

  it('refuses a progressive JPEG', () => {
    const upload: Tests_Lib_Image_Runner_RefusesAProgressiveJpeg_Upload = Image.encodeRgba(createTestCard(64, 48), 64, 48, 90);
    const progressive: Tests_Lib_Image_Runner_RefusesAProgressiveJpeg_Progressive = Buffer.from(upload);

    // Turn the baseline frame header (marker 192) into a progressive one (marker 194).
    progressive.set([194], upload.indexOf(Buffer.from([
      255,
      192,
    ])) + 1);

    expect(() => Image.reencodeJpeg(progressive)).toThrow('The photo is not a baseline JPEG.');

    return;
  });

  it('refuses a JPEG with too many scans', () => {
    const upload: Tests_Lib_Image_Runner_RefusesAJpegWithTooManyScans_Upload = Image.encodeRgba(createTestCard(64, 48), 64, 48, 90);
    const scanStart: Tests_Lib_Image_Runner_RefusesAJpegWithTooManyScans_ScanStart = upload.indexOf(Buffer.from([
      255,
      218,
    ]));
    const scan: Tests_Lib_Image_Runner_RefusesAJpegWithTooManyScans_Scan = upload.subarray(scanStart, upload.length - 2);
    const manyScans: Tests_Lib_Image_Runner_RefusesAJpegWithTooManyScans_ManyScans = Buffer.concat([
      upload.subarray(0, scanStart),
      scan,
      scan,
      upload.subarray(upload.length - 2),
    ]);

    expect(() => Image.reencodeJpeg(manyScans)).toThrow('The photo has too many scans.');

    return;
  });

  it('reads the frame size and counts scans without decoding', () => {
    const upload: Tests_Lib_Image_Runner_ReadsTheFrameSizeAndCountsScansWithoutDecoding_Upload = Image.encodeRgba(createTestCard(40, 30), 40, 30, 90);
    const scanOffset: Tests_Lib_Image_Runner_ReadsTheFrameSizeAndCountsScansWithoutDecoding_ScanOffset = upload.indexOf(Buffer.from([
      255,
      218,
    ]));

    expect(Image.inspectJpeg(upload)).toEqual({
      baseline: true,
      height: 30,
      scanOffset,
      scans: 1,
      width: 40,
    });

    return;
  });

  it('skips padding, stuffed bytes, and restart markers', () => {
    const synthetic: Tests_Lib_Image_Runner_SkipsPaddingStuffedBytesAndRestartMarkers_Synthetic = Buffer.from([
      'ffd8',
      'ff',
      'fffe0005414243',
      'ffdd00040000',
      `ffdb008310${'0001'.repeat(64)}`,
      `ffc400140001${'00'.repeat(15)}05`,
      'ffc0000b080008001001011100',
      'ffda0008010100003f00',
      '01ff0002ffd003ffffd004ff',
      'ffda0008010100003f00',
      '05',
      'ffd9',
    ].join(''), 'hex');

    expect(Image.inspectJpeg(synthetic)).toEqual({
      baseline: true,
      height: 8,
      scanOffset: 184,
      scans: 2,
      width: 16,
    });

    return;
  });

  it('counts scans that follow padding inside scan data', () => {
    const scan: Tests_Lib_Image_Runner_CountsScansThatFollowPaddingInsideScanData_Scan = 'ffda0008010100003f00';
    const synthetic: Tests_Lib_Image_Runner_CountsScansThatFollowPaddingInsideScanData_Synthetic = Buffer.from([
      'ffd8',
      'ffc0000b080008001001011100',
      scan,
      '01ffff00',
      scan,
      scan,
      scan,
      scan,
      scan,
      'ffd9',
    ].join(''), 'hex');

    expect(Image.inspectJpeg(synthetic)['scans']).toBe(6);

    return;
  });

  it('reads a frame and a scan with 4 components each', () => {
    const synthetic: Tests_Lib_Image_Runner_ReadsAFrameAndAScanWith4ComponentsEach_Synthetic = Buffer.from([
      'ffd8',
      'ffc00014080008001004014400024400034400044400',
      'ffda000e040100020003000400003f00',
      '00',
      'ffd9',
    ].join(''), 'hex');

    expect(Image.inspectJpeg(synthetic)).toEqual({
      baseline: true,
      height: 8,
      scanOffset: 24,
      scans: 1,
      width: 16,
    });

    return;
  });

  it('refuses data that does not start like a JPEG', () => {
    expect(() => Image.inspectJpeg(Buffer.alloc(0))).toThrow('The photo is not a JPEG file.');

    expect(() => Image.inspectJpeg(Buffer.from('89504e47', 'hex'))).toThrow('The photo is not a JPEG file.');

    return;
  });

  it('refuses a JPEG whose structure is broken', () => {
    const frame: Tests_Lib_Image_Runner_RefusesAJpegWhoseStructureIsBroken_Frame = 'ffc0000b080008001001011100';
    const scan: Tests_Lib_Image_Runner_RefusesAJpegWhoseStructureIsBroken_Scan = 'ffda0008010100003f0000';
    const brokenFiles: Tests_Lib_Image_Runner_RefusesAJpegWhoseStructureIsBroken_BrokenFiles = [
      'ffd8ffd9',
      'ffd80011ffd9',
      'ffd8ffc0',
      'ffd8ffe00001ffd9',
      'ffd8ffc0000b0800',
      `ffd8${frame}${frame}${scan}ffd9`,
      `ffd8ffc0000b080000001001011100${scan}ffd9`,
      `ffd8ffc0000b080008000001011100${scan}ffd9`,
      `ffd8ffc00008080008001001${scan}ffd9`,
      `ffd8ffc0000b080008001003011100${scan}ffd9`,
      `ffd8${frame}ffda000a010100003f00000000ffd9`,
      `ffd8ffdd000600000000${frame}${scan}ffd9`,
      `ffd8ffdb004400${'01'.repeat(65)}${frame}${scan}ffd9`,
      `ffd8ffdb004320${'01'.repeat(64)}${frame}${scan}ffd9`,
      `ffd8ffc400140002${'00'.repeat(15)}05${frame}${scan}ffd9`,
      `ffd8ffc40006000100000000${frame}${scan}ffd9`,
      `ffd8${frame}ffe0ff00ffd9`,
      `ffd8${frame}ff000004ffff${scan}ffd9`,
      `ffd8${frame}ff010004ffff${scan}ffd9`,
      `ffd8${frame}ffd00004ffff${scan}ffd9`,
      `ffd8${frame}ffd80004ffff${scan}ffd9`,
      `ffd8${frame}ffdc00040008${scan}ffd9`,
      `ffd8${frame}ffd9`,
      `ffd8${frame}${scan}`,
      `ffd8${frame}${scan}ffd900`,
      `ffd8${frame}${scan}fffe0004abcdffd9`,
      `ffd8ffc00017080008001005011100021100031100041100051100${scan}ffd9`,
      `ffd8ffc0000b080008001001010100${scan}ffd9`,
      `ffd8ffc0000b080008001001011000${scan}ffd9`,
      `ffd8ffc0000b080008001001015100${scan}ffd9`,
      `ffd8ffc0000b080008001001011500${scan}ffd9`,
      `ffd8${frame}ffda001005${'0100'.repeat(5)}003f0000ffd9`,
      `ffd8${frame}ffda000600003f0000ffd9`,
    ];

    for (const brokenFile of brokenFiles) {
      expect(() => Image.inspectJpeg(Buffer.from(brokenFile, 'hex'))).toThrow('The photo could not be read.');
    }

    return;
  });

  it('refuses a file that hides another frame from the checks', () => {
    const real: Tests_Lib_Image_Runner_RefusesAFileThatHidesAnotherFrameFromTheChecks_Real = Image.encodeRgba(createTestCard(1700, 8), 1700, 8, 50);
    const hidden: Tests_Lib_Image_Runner_RefusesAFileThatHidesAnotherFrameFromTheChecks_Hidden = real.subarray(2, real.length - 2);
    const comment: Tests_Lib_Image_Runner_RefusesAFileThatHidesAnotherFrameFromTheChecks_Comment = Buffer.from('fffe0000', 'hex');

    comment.writeUInt16BE(hidden.length + 2, 2);

    // The restart segment declares 8 bytes, but the decoder reads 4 and takes the rest as an APP0 header that swallows the decoy frame. The checks would see only the decoy.
    const crafted: Tests_Lib_Image_Runner_RefusesAFileThatHidesAnotherFrameFromTheChecks_Crafted = Buffer.concat([
      Buffer.from('ffd8ffdd00080000ffe00019ffc00011080030004003012200021101031101', 'hex'),
      comment,
      hidden,
      Buffer.from('ffd9', 'hex'),
    ]);

    expect(() => Image.reencodeJpeg(crafted)).toThrow('The photo could not be read.');

    return;
  });

  it('accepts scan marker bytes inside a segment before the scan', () => {
    const upload: Tests_Lib_Image_Runner_AcceptsScanMarkerBytesInsideASegmentBeforeTheScan_Upload = Image.encodeRgba(createTestCard(64, 48), 64, 48, 90);

    // Segments before the scan, such as a color profile, can hold any bytes. The decoder reads them exactly like the walk, so a 255, 218 pair there never starts a scan.
    const crafted: Tests_Lib_Image_Runner_AcceptsScanMarkerBytesInsideASegmentBeforeTheScan_Crafted = Buffer.concat([
      upload.subarray(0, 2),
      Buffer.from('fffe0004ffda', 'hex'),
      upload.subarray(2),
    ]);
    const photo: Tests_Lib_Image_Runner_AcceptsScanMarkerBytesInsideASegmentBeforeTheScan_Photo = Image.reencodeJpeg(crafted);

    expect(photo['width']).toBe(64);

    expect(photo['height']).toBe(48);

    return;
  });

  it('refuses scan marker bytes hidden in the scan header', () => {
    // Component 255 with table byte 218 puts a second 255, 218 pair inside the scan header, where the walk does not look for markers.
    const synthetic: Tests_Lib_Image_Runner_RefusesScanMarkerBytesHiddenInTheScanHeader_Synthetic = Buffer.from([
      'ffd8',
      'ffc0000b080008001001ff1100',
      'ffda000801ffda003f00',
      '00',
      'ffd9',
    ].join(''), 'hex');

    expect(() => Image.reencodeJpeg(synthetic)).toThrow('The photo has too many scans.');

    return;
  });

  it('refuses a scan hidden after the end marker', () => {
    const upload: Tests_Lib_Image_Runner_RefusesAScanHiddenAfterTheEndMarker_Upload = Image.encodeRgba(createTestCard(64, 48), 64, 48, 90);
    const scanStart: Tests_Lib_Image_Runner_RefusesAScanHiddenAfterTheEndMarker_ScanStart = upload.indexOf(Buffer.from([
      255,
      218,
    ]));
    const scan: Tests_Lib_Image_Runner_RefusesAScanHiddenAfterTheEndMarker_Scan = upload.subarray(scanStart, upload.length - 2);

    // A restart marker after the last block sends the decoder back to reading markers. It then takes 0, 224 for a broken APP0 header whose length jumps over the end marker to the scan behind it.
    const crafted: Tests_Lib_Image_Runner_RefusesAScanHiddenAfterTheEndMarker_Crafted = Buffer.concat([
      upload.subarray(0, upload.length - 2),
      Buffer.from('ffd000e00004ffd9', 'hex'),
      scan,
      upload.subarray(upload.length - 2),
    ]);

    expect(() => Image.reencodeJpeg(crafted)).toThrow('The photo could not be read.');

    return;
  });

  it('refuses a broken JPEG', () => {
    const upload: Tests_Lib_Image_Runner_RefusesABrokenJpeg_Upload = Image.encodeRgba(createTestCard(320, 240), 320, 240, 90);
    const broken: Tests_Lib_Image_Runner_RefusesABrokenJpeg_Broken = upload.subarray(0, Math.floor(upload.length / 3));

    // Well formed on the outside, but without the tables the decoder needs, so only the decoder can refuse it.
    const undecodable: Tests_Lib_Image_Runner_RefusesABrokenJpeg_Undecodable = Buffer.from('ffd8ffc0000b080008001001011100ffda0008010100003f0000ffd9', 'hex');

    expect(() => Image.reencodeJpeg(broken)).toThrow('The photo could not be read.');

    expect(() => Image.reencodeJpeg(undecodable)).toThrow('The photo could not be read.');

    return;
  });

  return;
});
