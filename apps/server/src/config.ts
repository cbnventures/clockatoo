import {
  accessSync,
  constants,
  mkdirSync,
} from 'node:fs';

import { normalizeCidr } from './lib/network.js';
import { normalizePublicUrl } from './lib/public-url.js';

import type {
  Config_AllowedBindAddresses,
  Config_AllowedClientIpHeaders,
  Config_CheckWritableDirectories_Directories,
  Config_CheckWritableDirectories_Returns,
  Config_CheckWritableDirectories_Unwritable,
  Config_LoadConfig_BindAddress,
  Config_LoadConfig_ClientIpHeader,
  Config_LoadConfig_ClientIpHeaderExplicit,
  Config_LoadConfig_ClientIpHeaderRaw,
  Config_LoadConfig_Environment,
  Config_LoadConfig_NodeEnvironment,
  Config_LoadConfig_Returns,
  Config_LoadConfig_TrustedProxies,
  Config_LoadConfig_Warnings,
  Config_ReadAllowInsecureHttp_Lower,
  Config_ReadAllowInsecureHttp_Returns,
  Config_ReadAllowInsecureHttp_Value,
  Config_ReadBackupKeepDays_Parsed,
  Config_ReadBackupKeepDays_Returns,
  Config_ReadBackupKeepDays_Trimmed,
  Config_ReadBackupKeepDays_Value,
  Config_ReadBindAddress_BindAddress,
  Config_ReadBindAddress_Returns,
  Config_ReadBindAddress_Value,
  Config_ReadClientIpHeader_Header,
  Config_ReadClientIpHeader_Lower,
  Config_ReadClientIpHeader_Returns,
  Config_ReadClientIpHeader_Value,
  Config_ReadDirectory_Fallback,
  Config_ReadDirectory_Returns,
  Config_ReadDirectory_Trimmed,
  Config_ReadDirectory_Value,
  Config_ReadMapUrl_Returns,
  Config_ReadOptionalPath_Returns,
  Config_ReadOptionalPath_Trimmed,
  Config_ReadOptionalPath_Value,
  Config_ReadPublicBaseUrl_Parsed,
  Config_ReadPublicBaseUrl_Returns,
  Config_ReadPublicBaseUrl_Value,
  Config_ReadTrustedProxies_Candidate,
  Config_ReadTrustedProxies_Normalized,
  Config_ReadTrustedProxies_RawEntries,
  Config_ReadTrustedProxies_Result,
  Config_ReadTrustedProxies_Returns,
  Config_ReadTrustedProxies_Trimmed,
  Config_ReadTrustedProxies_Value,
  Config_ServerPort,
} from './types/config.d.ts';

/**
 * Config - Allowed Bind Addresses.
 *
 * The built-in health check calls 127.0.0.1, so the server binds either to
 * every address or to the loopback address behind a reverse proxy.
 *
 * @since 1.0.0
 */
export const allowedBindAddresses: Config_AllowedBindAddresses = [
  '0.0.0.0',
  '127.0.0.1',
];

/**
 * Config - Allowed Client IP Headers.
 *
 * Lists the only forwarded address headers Clockatoo accepts from a trusted
 * proxy or tunnel connector: standard X-Forwarded-For or CF-Connecting-IP.
 *
 * @since 1.0.0
 */
export const allowedClientIpHeaders: Config_AllowedClientIpHeaders = [
  'x-forwarded-for',
  'cf-connecting-ip',
];

/**
 * Config - Server Port.
 *
 * Nova apps listen on fixed port numbers, so there is no setting for it. A
 * bridge network changes only the host side of the port mapping.
 *
 * @since 1.0.0
 */
export const serverPort: Config_ServerPort = 22606;

/**
 * Config - Check Writable Directories.
 *
 * Confirms at startup that each mounted data directory exists and can be
 * written by the running user, naming every unwritable directory in one error.
 *
 * @param {Config_CheckWritableDirectories_Directories} directories - Directories.
 *
 * @returns {Config_CheckWritableDirectories_Returns}
 *
 * @since 1.0.0
 */
export function checkWritableDirectories(directories: Config_CheckWritableDirectories_Directories): Config_CheckWritableDirectories_Returns {
  const unwritable: Config_CheckWritableDirectories_Unwritable = [];

  for (const directory of directories) {
    try {
      mkdirSync(directory, { recursive: true });

      accessSync(directory, constants.R_OK);

      accessSync(directory, constants.W_OK);
    } catch {
      unwritable.push(directory);
    }
  }

  if (unwritable.length > 0) {
    throw new Error(`Clockatoo cannot write to these folders: ${unwritable.join(', ')}. Check mounted folder permissions and PUID/PGID.`);
  }

  return;
}

/**
 * Config - Load Config.
 *
 * Turns the deploy-time environment into the settings the server starts
 * with. An invalid value stops startup with a readable message.
 *
 * @param {Config_LoadConfig_Environment} environment - Environment.
 *
 * @returns {Config_LoadConfig_Returns}
 *
 * @since 1.0.0
 */
export function loadConfig(environment: Config_LoadConfig_Environment): Config_LoadConfig_Returns {
  const bindAddress: Config_LoadConfig_BindAddress = readBindAddress(environment['BIND_ADDRESS']);
  const trustedProxies: Config_LoadConfig_TrustedProxies = readTrustedProxies(environment['TRUSTED_PROXIES']);
  const clientIpHeaderRaw: Config_LoadConfig_ClientIpHeaderRaw = environment['CLIENT_IP_HEADER'];
  const clientIpHeaderExplicit: Config_LoadConfig_ClientIpHeaderExplicit = clientIpHeaderRaw !== undefined && clientIpHeaderRaw.trim() !== '';
  const clientIpHeader: Config_LoadConfig_ClientIpHeader = readClientIpHeader(clientIpHeaderRaw);
  const warnings: Config_LoadConfig_Warnings = [];

  if (clientIpHeaderExplicit === true && trustedProxies.length === 0) {
    warnings.push('CLIENT_IP_HEADER is set, but TRUSTED_PROXIES is empty, so forwarded addresses are ignored.');
  }

  if (
    bindAddress === '0.0.0.0'
    && (
      clientIpHeaderExplicit === true
      || trustedProxies.length > 0
    )
  ) {
    warnings.push('Forwarded address headers are configured while BIND_ADDRESS is 0.0.0.0. Set BIND_ADDRESS=127.0.0.1 when a reverse proxy on the same host is the only way in, or keep the container on a private bridge network.');
  }

  const nodeEnvironment: Config_LoadConfig_NodeEnvironment = readDirectory(environment['NODE_ENV'], 'production');

  return {
    allowInsecureHttp: readAllowInsecureHttp(environment['ALLOW_INSECURE_HTTP']),
    backupKeepDays: readBackupKeepDays(environment['BACKUP_KEEP_DAYS']),
    backupsDirectory: readDirectory(environment['CLOCKATOO_BACKUPS_DIRECTORY'], '/data/backups'),
    bindAddress,
    clientIpHeader,
    clientIpHeaderExplicit,
    configDirectory: readDirectory(environment['CLOCKATOO_CONFIG_DIRECTORY'], '/config'),
    ephemeralDirectory: readDirectory(environment['CLOCKATOO_EPHEMERAL_DIRECTORY'], '/data/ephemeral'),
    geocoderUrl: readGeocoderUrl(environment['CLOCKATOO_GEOCODER_URL']),
    heldDirectory: readDirectory(environment['CLOCKATOO_HELD_DIRECTORY'], '/data/held'),
    mapTilesUrl: readMapTilesUrl(environment['CLOCKATOO_MAP_TILES_URL']),
    nodeEnvironment,
    port: serverPort,
    publicBaseUrl: readPublicBaseUrl(environment['PUBLIC_BASE_URL']),
    seedFile: readOptionalPath(environment['SEED_FILE']),
    trustedProxies,
    warnings,
  };
}

/**
 * Config - Read Allow Insecure HTTP.
 *
 * Parses the ALLOW_INSECURE_HTTP boolean flag used only for first setup over
 * plain HTTP on a trusted network; defaults to false.
 *
 * @param {Config_ReadAllowInsecureHttp_Value} value - Value.
 *
 * @returns {Config_ReadAllowInsecureHttp_Returns}
 *
 * @since 1.0.0
 */
function readAllowInsecureHttp(value: Config_ReadAllowInsecureHttp_Value): Config_ReadAllowInsecureHttp_Returns {
  if (value === undefined || value.trim() === '') {
    return false;
  }

  const lower: Config_ReadAllowInsecureHttp_Lower = value.trim().toLowerCase();

  if (lower === 'true') {
    return true;
  }

  if (lower === 'false') {
    return false;
  }

  throw new Error(`ALLOW_INSECURE_HTTP must be true or false, not "${value}".`);
}

/**
 * Config - Read Backup Keep Days.
 *
 * Validates how many days of nightly database copies to keep, requiring a
 * whole integer from 1 to 365 and defaulting to 14 days.
 *
 * @param {Config_ReadBackupKeepDays_Value} value - Value.
 *
 * @returns {Config_ReadBackupKeepDays_Returns}
 *
 * @since 1.0.0
 */
function readBackupKeepDays(value: Config_ReadBackupKeepDays_Value): Config_ReadBackupKeepDays_Returns {
  if (value === undefined || value.trim() === '') {
    return 14;
  }

  const trimmed: Config_ReadBackupKeepDays_Trimmed = value.trim();
  const parsed: Config_ReadBackupKeepDays_Parsed = Number(trimmed);

  if (
    Number.isInteger(parsed) === false
    || String(parsed) !== trimmed
    || parsed < 1
    || parsed > 365
  ) {
    throw new Error(`BACKUP_KEEP_DAYS must be a whole number from 1 to 365, not "${value}".`);
  }

  return parsed;
}

/**
 * Config - Read Bind Address.
 *
 * Accepts only the two addresses the health check can reach. An unset or
 * empty value means every address, the default for host networking.
 *
 * @param {Config_ReadBindAddress_Value} value - Value.
 *
 * @returns {Config_ReadBindAddress_Returns}
 *
 * @since 1.0.0
 */
function readBindAddress(value: Config_ReadBindAddress_Value): Config_ReadBindAddress_Returns {
  if (value === undefined || value === '') {
    return '0.0.0.0';
  }

  const bindAddress: Config_ReadBindAddress_BindAddress = allowedBindAddresses.find((allowedBindAddress) => allowedBindAddress === value);

  if (bindAddress === undefined) {
    throw new Error(`BIND_ADDRESS must be 0.0.0.0 or 127.0.0.1, not "${value}".`);
  }

  return bindAddress;
}

/**
 * Config - Read Client IP Header.
 *
 * Parses CLIENT_IP_HEADER case-insensitively and limits it to x-forwarded-for
 * or cf-connecting-ip so unknown headers never alter office checks.
 *
 * @param {Config_ReadClientIpHeader_Value} value - Value.
 *
 * @returns {Config_ReadClientIpHeader_Returns}
 *
 * @since 1.0.0
 */
function readClientIpHeader(value: Config_ReadClientIpHeader_Value): Config_ReadClientIpHeader_Returns {
  if (value === undefined || value.trim() === '') {
    return 'x-forwarded-for';
  }

  const lower: Config_ReadClientIpHeader_Lower = value.trim().toLowerCase();
  const header: Config_ReadClientIpHeader_Header = allowedClientIpHeaders.find((allowedHeader) => allowedHeader === lower);

  if (header === undefined) {
    throw new Error(`CLIENT_IP_HEADER must be x-forwarded-for or cf-connecting-ip, not "${value}".`);
  }

  return header;
}

/**
 * Config - Read Directory.
 *
 * Returns a trimmed environment path or its default container mount path when
 * unset or blank.
 *
 * @param {Config_ReadDirectory_Value}    value    - Value.
 * @param {Config_ReadDirectory_Fallback} fallback - Fallback.
 *
 * @returns {Config_ReadDirectory_Returns}
 *
 * @since 1.0.0
 */
function readDirectory(value: Config_ReadDirectory_Value, fallback: Config_ReadDirectory_Fallback): Config_ReadDirectory_Returns {
  if (value === undefined) {
    return fallback;
  }

  const trimmed: Config_ReadDirectory_Trimmed = value.trim();

  return (trimmed === '') ? fallback : trimmed;
}

/**
 * Config - Read Optional Path.
 *
 * Reads an optional file path such as SEED_FILE, treating empty or whitespace
 * values as unset.
 *
 * @param {Config_ReadOptionalPath_Value} value - Value.
 *
 * @returns {Config_ReadOptionalPath_Returns}
 *
 * @since 1.0.0
 */
function readOptionalPath(value: Config_ReadOptionalPath_Value): Config_ReadOptionalPath_Returns {
  if (value === undefined) {
    return undefined;
  }

  const trimmed: Config_ReadOptionalPath_Trimmed = value.trim();

  return (trimmed === '') ? undefined : trimmed;
}

/**
 * Config - Read Public Base URL.
 *
 * Validates PUBLIC_BASE_URL as an http:// or https:// origin with no path,
 * query string, fragment, or embedded credentials, stripping a trailing slash.
 *
 * @param {Config_ReadPublicBaseUrl_Value} value - Value.
 *
 * @returns {Config_ReadPublicBaseUrl_Returns}
 *
 * @since 1.0.0
 */
function readPublicBaseUrl(value: Config_ReadPublicBaseUrl_Value): Config_ReadPublicBaseUrl_Returns {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }

  const origin: Config_ReadMapUrl_Returns = normalizePublicUrl(value);

  if (origin === null) {
    throw new Error('PUBLIC_BASE_URL must be an http:// or https:// address without a path, query, or fragment.');
  }

  return origin;
}

/**
 * Config - Read Trusted Proxies.
 *
 * Parses a comma-separated list of IP addresses or CIDR ranges whose forwarded
 * headers are believed, failing startup on malformed or overly broad ranges.
 *
 * @param {Config_ReadTrustedProxies_Value} value - Value.
 *
 * @returns {Config_ReadTrustedProxies_Returns}
 *
 * @since 1.0.0
 */
function readTrustedProxies(value: Config_ReadTrustedProxies_Value): Config_ReadTrustedProxies_Returns {
  if (value === undefined || value.trim() === '') {
    return [];
  }

  const trimmed: Config_ReadTrustedProxies_Trimmed = value.trim();
  const rawEntries: Config_ReadTrustedProxies_RawEntries = trimmed.split(',');
  const normalized: Config_ReadTrustedProxies_Normalized = [];

  for (const rawEntry of rawEntries) {
    const candidate: Config_ReadTrustedProxies_Candidate = rawEntry.trim();

    if (candidate === '') {
      continue;
    }

    const result: Config_ReadTrustedProxies_Result = normalizeCidr(candidate);

    if (result['valid'] === false) {
      if (result['reason'] === 'too_broad') {
        throw new Error(`TRUSTED_PROXIES contains a range that is too broad: "${candidate}".`);
      }

      throw new Error(`TRUSTED_PROXIES contains an invalid address or range: "${candidate}".`);
    }

    normalized.push(result['cidr']);
  }

  return normalized;
}

/**
 * Config - Read Map Tiles URL.
 *
 * Parses CLOCKATOO_MAP_TILES_URL, defaulting to OpenStreetMap raster tiles and
 * returning null when explicitly set to an empty string for air-gapped hosts.
 *
 * @param {Config_ReadOptionalPath_Value} value - Value.
 *
 * @returns {Config_ReadMapUrl_Returns}
 *
 * @since 1.0.0
 */
function readMapTilesUrl(value: Config_ReadOptionalPath_Value): Config_ReadMapUrl_Returns {
  if (value === undefined) {
    return 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  }

  const trimmed: Config_ReadOptionalPath_Trimmed = value.trim();

  if (trimmed === '') {
    return null;
  }

  if (
    trimmed.includes('{z}') === false
    || trimmed.includes('{x}') === false
    || trimmed.includes('{y}') === false
  ) {
    throw new Error('CLOCKATOO_MAP_TILES_URL must include {z}, {x}, and {y} placeholders.');
  }

  try {
    const parsed: Config_ReadPublicBaseUrl_Parsed = new URL(
      trimmed.replaceAll('{z}', '0').replaceAll('{x}', '0').replaceAll('{y}', '0'),
    );

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('invalid');
    }

    return trimmed;
  } catch {
    throw new Error('CLOCKATOO_MAP_TILES_URL must be an http:// or https:// URL template.');
  }
}

/**
 * Config - Read Geocoder URL.
 *
 * Parses CLOCKATOO_GEOCODER_URL, defaulting to Nominatim search and returning
 * null when explicitly set to an empty string for air-gapped hosts.
 *
 * @param {Config_ReadOptionalPath_Value} value - Value.
 *
 * @returns {Config_ReadMapUrl_Returns}
 *
 * @since 1.0.0
 */
function readGeocoderUrl(value: Config_ReadOptionalPath_Value): Config_ReadMapUrl_Returns {
  if (value === undefined) {
    return 'https://nominatim.openstreetmap.org/search';
  }

  const trimmed: Config_ReadOptionalPath_Trimmed = value.trim();

  if (trimmed === '') {
    return null;
  }

  try {
    const parsed: Config_ReadPublicBaseUrl_Parsed = new URL(trimmed);

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('invalid');
    }

    return trimmed;
  } catch {
    throw new Error('CLOCKATOO_GEOCODER_URL must be an http:// or https:// URL.');
  }
}
