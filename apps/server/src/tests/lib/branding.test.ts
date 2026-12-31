import {
  mkdtemp,
  readdir,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  getCompanyLogoUrl,
  readCompanyLogoFile,
  removeCompanyLogo,
  saveCompanyLogo,
  validateCompanyLogoBuffer,
} from '../../lib/branding.js';
import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import { verifyHistoryChain } from '../../lib/history.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';
import { initializeSettings } from '../../lib/settings.js';
import { createUser } from '../../lib/users.js';

import type {
  Tests_Lib_Branding_Buffer,
  Tests_Lib_Branding_ChainResult,
  Tests_Lib_Branding_Clock,
  Tests_Lib_Branding_Directory,
  Tests_Lib_Branding_Number,
  Tests_Lib_Branding_Records,
  Tests_Lib_Branding_SavedLogo,
  Tests_Lib_Branding_StringArray,
  Tests_Lib_Branding_User,
  Tests_Lib_Branding_ValidationResult,
} from '../../types/tests/lib/branding.test.d.ts';

/**
 * Tests - Lib - Branding - Build Test Png.
 *
 * Builds a minimal syntactically valid PNG header buffer with the requested
 * pixel width and height in the IHDR chunk.
 *
 * @param {number} width  - Width.
 * @param {number} height - Height.
 *
 * @returns {Buffer}
 *
 * @since 1.0.0
 */
function buildTestPng(width: Tests_Lib_Branding_Number, height: Tests_Lib_Branding_Number): Tests_Lib_Branding_Buffer {
  const buf: Tests_Lib_Branding_Buffer = Buffer.alloc(33);

  Buffer.from('89504e470d0a1a0a', 'hex').copy(buf, 0);

  buf.writeUInt32BE(13, 8);

  buf.write('IHDR', 12, 'ascii');

  buf.writeUInt32BE(width, 16);

  buf.writeUInt32BE(height, 20);

  return buf;
}

/**
 * Tests - Lib - Branding - Build Test Jpeg.
 *
 * Builds a minimal syntactically valid JPEG buffer containing an SOI marker
 * and a SOF0 frame header with the requested pixel dimensions.
 *
 * @param {number} width  - Width.
 * @param {number} height - Height.
 *
 * @returns {Buffer}
 *
 * @since 1.0.0
 */
function buildTestJpeg(width: Tests_Lib_Branding_Number, height: Tests_Lib_Branding_Number): Tests_Lib_Branding_Buffer {
  const buf: Tests_Lib_Branding_Buffer = Buffer.alloc(20);

  buf.writeUInt8(255, 0);

  buf.writeUInt8(216, 1);

  buf.writeUInt8(255, 2);

  buf.writeUInt8(192, 3);

  buf.writeUInt16BE(11, 4);

  buf.writeUInt8(8, 6);

  buf.writeUInt16BE(height, 7);

  buf.writeUInt16BE(width, 9);

  buf.writeUInt8(3, 11);

  return buf;
}

/**
 * Tests - Lib - Branding - Build Test Webp Vp8x.
 *
 * Builds a minimal syntactically valid extended WebP (VP8X) header buffer
 * encoding the requested canvas width and height.
 *
 * @param {number} width  - Width.
 * @param {number} height - Height.
 *
 * @returns {Buffer}
 *
 * @since 1.0.0
 */
function buildTestWebpVp8x(width: Tests_Lib_Branding_Number, height: Tests_Lib_Branding_Number): Tests_Lib_Branding_Buffer {
  const buf: Tests_Lib_Branding_Buffer = Buffer.alloc(30);

  buf.write('RIFF', 0, 'ascii');

  buf.writeUInt32LE(22, 4);

  buf.write('WEBP', 8, 'ascii');

  buf.write('VP8X', 12, 'ascii');

  buf.writeUInt32LE(10, 16);

  const wMinus1: Tests_Lib_Branding_Number = width - 1;
  const hMinus1: Tests_Lib_Branding_Number = height - 1;

  buf.writeUIntLE(wMinus1, 24, 3);

  buf.writeUIntLE(hMinus1, 27, 3);

  return buf;
}

/**
 * Tests - Lib - Branding - Branding.
 *
 * Verifies magic-byte and dimension validation for PNG, JPEG, and WebP logos,
 * rejection of active/invalid formats, atomic disk persistence, prior-file
 * cleanup on replace/delete, and hash-chained history logging.
 *
 * @since 1.0.0
 */
describe('branding', () => {
  it('validates PNG, JPEG, and WebP magic bytes and dimensions while rejecting SVG, GIF, HTML, oversized, and out-of-bounds files', () => {
    const pngRes: Tests_Lib_Branding_ValidationResult = validateCompanyLogoBuffer(buildTestPng(64, 64));

    expect(pngRes).toMatchObject({
      extension: 'png',
      height: 64,
      mimeType: 'image/png',
      valid: true,
      width: 64,
    });

    const jpgRes: Tests_Lib_Branding_ValidationResult = validateCompanyLogoBuffer(buildTestJpeg(120, 80));

    expect(jpgRes).toMatchObject({
      extension: 'jpg',
      height: 80,
      mimeType: 'image/jpeg',
      valid: true,
      width: 120,
    });

    const webpRes: Tests_Lib_Branding_ValidationResult = validateCompanyLogoBuffer(buildTestWebpVp8x(256, 128));

    expect(webpRes).toMatchObject({
      extension: 'webp',
      height: 128,
      mimeType: 'image/webp',
      valid: true,
      width: 256,
    });

    // Reject SVG, HTML, GIF, ICO, too small, too large, and oversized (>1 MB).
    expect(validateCompanyLogoBuffer(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'))['valid']).toBe(false);

    expect(validateCompanyLogoBuffer(Buffer.from('<!doctype html><html></html>'))['valid']).toBe(false);

    expect(validateCompanyLogoBuffer(Buffer.from('GIF89a\x20\x00\x20\x00'))['valid']).toBe(false);

    expect(validateCompanyLogoBuffer(buildTestPng(15, 64))['valid']).toBe(false);

    expect(validateCompanyLogoBuffer(buildTestPng(2049, 64))['valid']).toBe(false);

    expect(validateCompanyLogoBuffer(Buffer.alloc((1024 * 1024) + 1))['valid']).toBe(false);

    return;
  });

  it('persists logo atomically, cleans up prior extension on replace/remove, and records hash-chained history', async () => {
    const directory: Tests_Lib_Branding_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-branding-test-'));

    try {
      const clock: Tests_Lib_Branding_Clock = createFakeClock('2026-12-28T17:00:00.000Z');
      const records: Tests_Lib_Branding_Records = new Database(join(directory, 'records.sqlite'));

      migrateRecordsDatabase(records, clock);

      initializeSettings(records);

      const admin: Tests_Lib_Branding_User = createUser(records, {
        displayName: 'Alex Mercer',
        role: 'admin',
        username: 'alex',
      }, {
        actorId: 1,
        actorLabel: 'System',
        clock,
      });

      expect(getCompanyLogoUrl(records)).toBeNull();

      // Upload PNG logo.
      const savedPng: Tests_Lib_Branding_SavedLogo = saveCompanyLogo(records, directory, buildTestPng(96, 96), {
        actorId: admin['id'],
        actorLabel: 'Alex Mercer (admin)',
        clock,
      });

      expect(savedPng['mimeType']).toBe('image/png');

      expect(savedPng['version']).toHaveLength(16);

      expect(savedPng['url']).toBe(`/api/v1/branding/logo?v=${savedPng['version']}`);

      expect(getCompanyLogoUrl(records)).toBe(savedPng['url']);

      const filesAfterPng: Tests_Lib_Branding_StringArray = await readdir(join(directory, 'branding'));

      expect(filesAfterPng).toEqual(['company-logo.png']);

      expect(readCompanyLogoFile(records, directory)).not.toBeNull();

      // Replace with WebP logo -> cleans up prior .png file.
      const savedWebp: Tests_Lib_Branding_SavedLogo = saveCompanyLogo(records, directory, buildTestWebpVp8x(128, 128), {
        actorId: admin['id'],
        actorLabel: 'Alex Mercer (admin)',
        clock,
      });

      expect(savedWebp['mimeType']).toBe('image/webp');

      expect(savedWebp['version']).not.toBe(savedPng['version']);

      const filesAfterWebp: Tests_Lib_Branding_StringArray = await readdir(join(directory, 'branding'));

      expect(filesAfterWebp).toEqual(['company-logo.webp']);

      // Remove logo -> deletes file and clears settings.
      removeCompanyLogo(records, directory, {
        actorId: admin['id'],
        actorLabel: 'Alex Mercer (admin)',
        clock,
      });

      expect(getCompanyLogoUrl(records)).toBeNull();

      expect(readCompanyLogoFile(records, directory)).toBeNull();

      const filesAfterRemove: Tests_Lib_Branding_StringArray = await readdir(join(directory, 'branding'));

      expect(filesAfterRemove).toEqual([]);

      const chain: Tests_Lib_Branding_ChainResult = verifyHistoryChain(records);

      expect(chain['valid']).toBe(true);

      records.close();
    } finally {
      await rm(directory, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  return;
});
