import {
  describe,
  expect,
  it,
} from 'vitest';

import { Runner as Image } from '../../lib/image.js';
import { reencodePhotoInWorker } from '../../lib/photo-processor.js';
import { createTestCard } from '../../lib/test-card.js';

import type {
  Tests_Lib_PhotoProcessor_ReencodePhotoInWorker_DecodesAndReencodesAValidJpegInAWorkerThread_Photo,
  Tests_Lib_PhotoProcessor_ReencodePhotoInWorker_DecodesAndReencodesAValidJpegInAWorkerThread_Upload,
  Tests_Lib_PhotoProcessor_ReencodePhotoInWorker_PropagatesPlainErrorsForRefusedPhotos_Png,
  Tests_Lib_PhotoProcessor_ReencodePhotoInWorker_StopsTheWorkerWhenDecodingExceedsTheTimeLimit_Upload,
} from '../../types/tests/lib/photo-processor.test.d.ts';

/**
 * Tests - Lib - Photo Processor - Reencode Photo In Worker.
 *
 * Exercises photo re-encoding in a real worker thread so slow or malformed
 * uploads never block the HTTP server and are terminated past the time limit.
 *
 * @since 1.0.0
 */
describe('reencodePhotoInWorker', () => {
  it('decodes and reencodes a valid JPEG in a worker thread', async () => {
    const upload: Tests_Lib_PhotoProcessor_ReencodePhotoInWorker_DecodesAndReencodesAValidJpegInAWorkerThread_Upload = Image.encodeRgba(createTestCard(1200, 900), 1200, 900, 90);
    const photo: Tests_Lib_PhotoProcessor_ReencodePhotoInWorker_DecodesAndReencodesAValidJpegInAWorkerThread_Photo = await reencodePhotoInWorker(upload, { timeoutInMilliseconds: 10000 });

    expect(photo['width']).toBe(800);

    expect(photo['height']).toBe(600);

    expect(Buffer.isBuffer(photo['jpeg'])).toBe(true);

    return;
  });

  it('propagates plain errors for refused photos', async () => {
    const png: Tests_Lib_PhotoProcessor_ReencodePhotoInWorker_PropagatesPlainErrorsForRefusedPhotos_Png = Buffer.from([
      137,
      80,
      78,
      71,
      13,
      10,
      26,
      10,
    ]);

    await expect(reencodePhotoInWorker(png, { timeoutInMilliseconds: 5000 })).rejects.toThrow('The photo is not a JPEG file.');

    return;
  });

  it('stops the worker when decoding exceeds the time limit', async () => {
    const upload: Tests_Lib_PhotoProcessor_ReencodePhotoInWorker_StopsTheWorkerWhenDecodingExceedsTheTimeLimit_Upload = Image.encodeRgba(createTestCard(1600, 1200), 1600, 1200, 90);

    await expect(reencodePhotoInWorker(upload, { timeoutInMilliseconds: 1 })).rejects.toThrow('The photo took too long to process.');

    return;
  });

  return;
});
