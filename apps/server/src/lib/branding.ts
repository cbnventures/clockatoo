import {
  createHash,
  randomUUID,
} from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

import { systemClock } from './clock.js';
import { appendHistory } from './history.js';

import type {
  Lib_Branding_Bool,
  Lib_Branding_Buffer,
  Lib_Branding_Clock,
  Lib_Branding_Context,
  Lib_Branding_Database,
  Lib_Branding_Dimensions,
  Lib_Branding_Extension,
  Lib_Branding_Extensions,
  Lib_Branding_FilePayload,
  Lib_Branding_MaybeExtension,
  Lib_Branding_MaybeMimeType,
  Lib_Branding_Metadata,
  Lib_Branding_MimeType,
  Lib_Branding_NullableString,
  Lib_Branding_Number,
  Lib_Branding_Row,
  Lib_Branding_SavedLogo,
  Lib_Branding_String,
  Lib_Branding_ValidationResult,
  Lib_Branding_Void,
} from '../types/lib/branding.d.ts';

/**
 * Lib - Branding - Max Logo Bytes.
 *
 * Maximum allowed uploaded company logo file size in bytes (1 MB) before
 * rejecting the upload.
 *
 * @since 1.0.0
 */
const maxLogoBytes: Lib_Branding_Number = 1024 * 1024;

/**
 * Lib - Branding - Min Logo Dimension.
 *
 * Minimum allowed width and height in pixels for an uploaded company logo
 * image.
 *
 * @since 1.0.0
 */
const minLogoDimension: Lib_Branding_Number = 16;

/**
 * Lib - Branding - Max Logo Dimension.
 *
 * Maximum allowed width and height in pixels for an uploaded company logo
 * image.
 *
 * @since 1.0.0
 */
const maxLogoDimension: Lib_Branding_Number = 2048;

/**
 * Lib - Branding - All Extensions.
 *
 * Fixed set of allowed raster filename extensions cleaned up on logo replace
 * or removal.
 *
 * @since 1.0.0
 */
const allExtensions: Lib_Branding_Extensions = [
  'png',
  'jpg',
  'webp',
];

/**
 * Lib - Branding - Validate Company Logo Buffer.
 *
 * Inspects raw image magic bytes and binary header dimensions for PNG, JPEG,
 * and WebP without trusting client MIME types or filenames.
 *
 * @param {Lib_Branding_Buffer} buffer - Buffer.
 *
 * @returns {Lib_Branding_ValidationResult}
 *
 * @since 1.0.0
 */
export function validateCompanyLogoBuffer(buffer: Lib_Branding_Buffer): Lib_Branding_ValidationResult {
  if (Buffer.isBuffer(buffer) === false || buffer.length === 0) {
    return {
      error: 'Choose a PNG, JPEG, or WebP image file.',
      valid: false,
    };
  }

  if (buffer.length > maxLogoBytes) {
    return {
      error: 'Logo file must be 1 MB or smaller.',
      valid: false,
    };
  }

  let mimeType: Lib_Branding_MaybeMimeType = undefined;
  let extension: Lib_Branding_MaybeExtension = undefined;
  let dims: Lib_Branding_Dimensions = null;

  if (isPngSignature(buffer) === true) {
    mimeType = 'image/png';
    extension = 'png';
    dims = parsePngDimensions(buffer);
  } else if (isJpegSignature(buffer) === true) {
    mimeType = 'image/jpeg';
    extension = 'jpg';
    dims = parseJpegDimensions(buffer);
  } else if (isWebpSignature(buffer) === true) {
    mimeType = 'image/webp';
    extension = 'webp';
    dims = parseWebpDimensions(buffer);
  } else {
    return {
      error: 'Unsupported image format. Upload a PNG, JPEG, or WebP image.',
      valid: false,
    };
  }

  if (dims === null) {
    return {
      error: 'Could not read image dimensions. Upload a valid PNG, JPEG, or WebP file.',
      valid: false,
    };
  }

  if (
    dims['width'] < minLogoDimension
    || dims['height'] < minLogoDimension
    || dims['width'] > maxLogoDimension
    || dims['height'] > maxLogoDimension
  ) {
    return {
      error: 'Logo dimensions must be between 16x16 and 2048x2048 pixels.',
      valid: false,
    };
  }

  return {
    extension,
    height: dims['height'],
    mimeType,
    valid: true,
    width: dims['width'],
  };
}

/**
 * Lib - Branding - Get Company Logo Metadata.
 *
 * Reads the persisted company_logo_mime and company_logo_version settings from
 * records.sqlite, returning null when no logo is configured.
 *
 * @param {Lib_Branding_Database} records - Records.
 *
 * @returns {Lib_Branding_Metadata}
 *
 * @since 1.0.0
 */
export function getCompanyLogoMetadata(records: Lib_Branding_Database): Lib_Branding_Metadata {
  const mimeRow: Lib_Branding_Row = records.get(
    'SELECT json_extract(value_json, \'$\') AS val FROM settings WHERE key = \'company_logo_mime\';',
    [],
  );
  const versionRow: Lib_Branding_Row = records.get(
    'SELECT json_extract(value_json, \'$\') AS val FROM settings WHERE key = \'company_logo_version\';',
    [],
  );

  if (
    mimeRow === undefined
    || versionRow === undefined
    || typeof mimeRow['val'] !== 'string'
    || typeof versionRow['val'] !== 'string'
  ) {
    return null;
  }

  const mimeVal: Lib_Branding_String = mimeRow['val'];
  const versionVal: Lib_Branding_String = versionRow['val'];

  if (
    (
      mimeVal !== 'image/png'
      && mimeVal !== 'image/jpeg'
      && mimeVal !== 'image/webp'
    )
    || versionVal.length !== 16
    || Buffer.from(versionVal, 'hex').toString('hex') !== versionVal
  ) {
    return null;
  }

  return {
    mimeType: mimeVal,
    version: versionVal,
  };
}

/**
 * Lib - Branding - Get Company Logo URL.
 *
 * Builds the versioned same-origin URL for the uploaded company logo, or null
 * when no custom logo is currently saved.
 *
 * @param {Lib_Branding_Database} records - Records.
 *
 * @returns {Lib_Branding_NullableString}
 *
 * @since 1.0.0
 */
export function getCompanyLogoUrl(records: Lib_Branding_Database): Lib_Branding_NullableString {
  const meta: Lib_Branding_Metadata = getCompanyLogoMetadata(records);

  if (meta === null) {
    return null;
  }

  return `/api/v1/branding/logo?v=${meta['version']}`;
}

/**
 * Lib - Branding - Save Company Logo.
 *
 * Validates a raster logo buffer, writes it atomically to config/branding with
 * a fixed filename, removes any prior extension, updates settings, and appends
 * a company_logo_upload history entry.
 *
 * @param {Lib_Branding_Database} records         - Records.
 * @param {Lib_Branding_String}   configDirectory - Config directory.
 * @param {Lib_Branding_Buffer}   buffer          - Buffer.
 * @param {Lib_Branding_Context}  context         - Context.
 *
 * @returns {Lib_Branding_SavedLogo}
 *
 * @since 1.0.0
 */
export function saveCompanyLogo(records: Lib_Branding_Database, configDirectory: Lib_Branding_String, buffer: Lib_Branding_Buffer, context: Lib_Branding_Context): Lib_Branding_SavedLogo {
  const validated: Lib_Branding_ValidationResult = validateCompanyLogoBuffer(buffer);

  if (
    validated['valid'] === false
    || validated['mimeType'] === undefined
    || validated['extension'] === undefined
  ) {
    throw new Error(validated['error'] ?? 'Invalid company logo image.');
  }

  const version: Lib_Branding_String = createHash('sha256').update(buffer).digest('hex').slice(0, 16);
  const brandingDirectory: Lib_Branding_String = join(configDirectory, 'branding');
  const tempPath: Lib_Branding_String = join(brandingDirectory, `company-logo.tmp-${randomUUID()}`);
  const targetPath: Lib_Branding_String = join(brandingDirectory, `company-logo.${validated['extension']}`);

  mkdirSync(brandingDirectory, { recursive: true });

  writeFileSync(tempPath, buffer, { mode: 416 });

  renameSync(tempPath, targetPath);

  for (const ext of allExtensions) {
    if (ext !== validated['extension']) {
      const priorPath: Lib_Branding_String = join(brandingDirectory, `company-logo.${ext}`);

      if (existsSync(priorPath) === true) {
        rmSync(priorPath, { force: true });
      }
    }
  }

  const clock: Lib_Branding_Clock = context['clock'] ?? systemClock;
  const nowIso: Lib_Branding_String = clock.now().toISOString();
  const mimeType: Lib_Branding_MimeType = validated['mimeType'];

  records.transaction(() => {
    records.run(
      'INSERT INTO settings (key, value_json) VALUES (\'company_logo_mime\', ?) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json;',
      [JSON.stringify(mimeType)],
    );

    records.run(
      'INSERT INTO settings (key, value_json) VALUES (\'company_logo_version\', ?) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json;',
      [JSON.stringify(version)],
    );

    appendHistory(records, {
      action: 'company_logo_upload',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'user',
      entityId: 'company_logo',
      entityType: 'settings',
      newValue: mimeType,
      occurredAt: nowIso,
      summary: `Uploaded company logo (${mimeType}, ${String(validated['width'])}x${String(validated['height'])}).`,
    });

    return;
  });

  return {
    mimeType,
    url: `/api/v1/branding/logo?v=${version}`,
    version,
  };
}

/**
 * Lib - Branding - Remove Company Logo.
 *
 * Deletes any stored company logo files from config/branding, clears the logo
 * settings metadata, and appends a company_logo_remove history entry.
 *
 * @param {Lib_Branding_Database} records         - Records.
 * @param {Lib_Branding_String}   configDirectory - Config directory.
 * @param {Lib_Branding_Context}  context         - Context.
 *
 * @returns {void}
 *
 * @since 1.0.0
 */
export function removeCompanyLogo(records: Lib_Branding_Database, configDirectory: Lib_Branding_String, context: Lib_Branding_Context): Lib_Branding_Void {
  const brandingDirectory: Lib_Branding_String = join(configDirectory, 'branding');

  for (const ext of allExtensions) {
    const filePath: Lib_Branding_String = join(brandingDirectory, `company-logo.${ext}`);

    if (existsSync(filePath) === true) {
      rmSync(filePath, { force: true });
    }
  }

  const clock: Lib_Branding_Clock = context['clock'] ?? systemClock;
  const nowIso: Lib_Branding_String = clock.now().toISOString();

  records.transaction(() => {
    records.run(
      'INSERT INTO settings (key, value_json) VALUES (\'company_logo_mime\', \'null\') ON CONFLICT(key) DO UPDATE SET value_json = \'null\';',
      [],
    );

    records.run(
      'INSERT INTO settings (key, value_json) VALUES (\'company_logo_version\', \'null\') ON CONFLICT(key) DO UPDATE SET value_json = \'null\';',
      [],
    );

    appendHistory(records, {
      action: 'company_logo_remove',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'user',
      entityId: 'company_logo',
      entityType: 'settings',
      newValue: 'null',
      occurredAt: nowIso,
      summary: 'Removed company logo and restored default Clockatoo mark.',
    });

    return;
  });

  return;
}

/**
 * Lib - Branding - Read Company Logo File.
 *
 * Loads the persisted company logo bytes and validated MIME type from
 * config/branding, returning null if unset or missing on disk.
 *
 * @param {Lib_Branding_Database} records         - Records.
 * @param {Lib_Branding_String}   configDirectory - Config directory.
 *
 * @returns {Lib_Branding_FilePayload}
 *
 * @since 1.0.0
 */
export function readCompanyLogoFile(records: Lib_Branding_Database, configDirectory: Lib_Branding_String): Lib_Branding_FilePayload {
  const meta: Lib_Branding_Metadata = getCompanyLogoMetadata(records);

  if (meta === null) {
    return null;
  }

  const ext: Lib_Branding_Extension = extensionForMimeType(meta['mimeType']);
  const filePath: Lib_Branding_String = join(configDirectory, 'branding', `company-logo.${ext}`);

  if (existsSync(filePath) === false) {
    return null;
  }

  const buffer: Lib_Branding_Buffer = readFileSync(filePath);

  return {
    buffer,
    mimeType: meta['mimeType'],
    version: meta['version'],
  };
}

/**
 * Lib - Branding - Extension For Mime Type.
 *
 * Maps a validated raster image MIME type to its fixed on-disk filename
 * extension used inside the branding storage directory.
 *
 * @param {Lib_Branding_MimeType} mimeType - Mime type.
 *
 * @returns {Lib_Branding_Extension}
 *
 * @since 1.0.0
 */
function extensionForMimeType(mimeType: Lib_Branding_MimeType): Lib_Branding_Extension {
  if (mimeType === 'image/jpeg') {
    return 'jpg';
  }

  if (mimeType === 'image/webp') {
    return 'webp';
  }

  return 'png';
}

/**
 * Lib - Branding - Is Png Signature.
 *
 * Checks for the standard 8-byte PNG file signature at the beginning of the
 * uploaded image buffer.
 *
 * @param {Lib_Branding_Buffer} buffer - Buffer.
 *
 * @returns {Lib_Branding_Bool}
 *
 * @since 1.0.0
 */
function isPngSignature(buffer: Lib_Branding_Buffer): Lib_Branding_Bool {
  return (
    buffer.length >= 24
    && buffer.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) === true
  );
}

/**
 * Lib - Branding - Parse Png Dimensions.
 *
 * Extracts pixel width and height from the mandatory leading PNG IHDR chunk
 * located immediately after the 8-byte signature.
 *
 * @param {Lib_Branding_Buffer} buffer - Buffer.
 *
 * @returns {Lib_Branding_Dimensions}
 *
 * @since 1.0.0
 */
function parsePngDimensions(buffer: Lib_Branding_Buffer): Lib_Branding_Dimensions {
  if (buffer.length < 24 || buffer.toString('ascii', 12, 16) !== 'IHDR') {
    return null;
  }

  return {
    height: buffer.readUInt32BE(20),
    width: buffer.readUInt32BE(16),
  };
}

/**
 * Lib - Branding - Is Jpeg Signature.
 *
 * Checks for the 2-byte JPEG Start of Image marker at the beginning of the
 * uploaded image buffer.
 *
 * @param {Lib_Branding_Buffer} buffer - Buffer.
 *
 * @returns {Lib_Branding_Bool}
 *
 * @since 1.0.0
 */
function isJpegSignature(buffer: Lib_Branding_Buffer): Lib_Branding_Bool {
  return (
    buffer.length >= 4
    && buffer[0] === 255
    && buffer[1] === 216
  );
}

/**
 * Lib - Branding - Parse Jpeg Dimensions.
 *
 * Walks JPEG marker segments to locate a SOF0/SOF1/SOF2/SOF3 frame header and
 * extract pixel width and height.
 *
 * @param {Lib_Branding_Buffer} buffer - Buffer.
 *
 * @returns {Lib_Branding_Dimensions}
 *
 * @since 1.0.0
 */
function parseJpegDimensions(buffer: Lib_Branding_Buffer): Lib_Branding_Dimensions {
  let offset: Lib_Branding_Number = 2;

  while (offset + 4 <= buffer.length) {
    if (buffer[offset] !== 255) {
      return null;
    }

    while (offset < buffer.length && buffer[offset] === 255) {
      offset += 1;
    }

    if (offset >= buffer.length) {
      return null;
    }

    const marker: Lib_Branding_Number = buffer[offset]!;

    offset += 1;

    if (marker === 217 || marker === 218) {
      return null;
    }

    if (
      marker === 1
      || (
        marker >= 208
        && marker <= 216
      )
    ) {
      continue;
    }

    if (offset + 2 > buffer.length) {
      return null;
    }

    const segmentLength: Lib_Branding_Number = buffer.readUInt16BE(offset);

    if (segmentLength < 2 || offset + segmentLength > buffer.length) {
      return null;
    }

    if (
      marker === 192
      || marker === 193
      || marker === 194
      || marker === 195
    ) {
      if (segmentLength < 7) {
        return null;
      }

      return {
        height: buffer.readUInt16BE(offset + 3),
        width: buffer.readUInt16BE(offset + 5),
      };
    }

    offset += segmentLength;
  }

  return null;
}

/**
 * Lib - Branding - Is Webp Signature.
 *
 * Checks for the RIFF and WEBP container header bytes at the start of the
 * uploaded image buffer.
 *
 * @param {Lib_Branding_Buffer} buffer - Buffer.
 *
 * @returns {Lib_Branding_Bool}
 *
 * @since 1.0.0
 */
function isWebpSignature(buffer: Lib_Branding_Buffer): Lib_Branding_Bool {
  return (
    buffer.length >= 16
    && buffer.toString('ascii', 0, 4) === 'RIFF'
    && buffer.toString('ascii', 8, 12) === 'WEBP'
  );
}

/**
 * Lib - Branding - Parse Webp Dimensions.
 *
 * Parses pixel width and height from VP8, VP8L, or VP8X WebP chunks inside a
 * validated RIFF WEBP container.
 *
 * @param {Lib_Branding_Buffer} buffer - Buffer.
 *
 * @returns {Lib_Branding_Dimensions}
 *
 * @since 1.0.0
 */
function parseWebpDimensions(buffer: Lib_Branding_Buffer): Lib_Branding_Dimensions {
  const chunkType: Lib_Branding_String = buffer.toString('ascii', 12, 16);

  if (chunkType === 'VP8X') {
    if (buffer.length < 30) {
      return null;
    }

    const width: Lib_Branding_Number = 1 + buffer.readUIntLE(24, 3);
    const height: Lib_Branding_Number = 1 + buffer.readUIntLE(27, 3);

    return {
      height,
      width,
    };
  }

  if (chunkType === 'VP8L') {
    if (buffer.length < 25 || buffer[20] !== 47) {
      return null;
    }

    const bits: Lib_Branding_Number = buffer.readUInt32LE(21);
    const width: Lib_Branding_Number = (bits % 16384) + 1;
    const height: Lib_Branding_Number = (Math.floor(bits / 16384) % 16384) + 1;

    return {
      height,
      width,
    };
  }

  if (chunkType === 'VP8 ') {
    if (
      buffer.length < 30
      || buffer[23] !== 157
      || buffer[24] !== 1
      || buffer[25] !== 42
    ) {
      return null;
    }

    const width: Lib_Branding_Number = buffer.readUInt16LE(26) % 16384;
    const height: Lib_Branding_Number = buffer.readUInt16LE(28) % 16384;

    return {
      height,
      width,
    };
  }

  return null;
}
