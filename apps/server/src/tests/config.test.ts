import {
  chmod,
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  afterEach,
  describe,
  expect,
  it,
} from 'vitest';

import {
  checkWritableDirectories,
  loadConfig,
} from '../config.js';

import type {
  Tests_Config_CheckWritableDirectories_Directory,
  Tests_Config_CheckWritableDirectories_ReadOnlyDirectory,
  Tests_Config_CheckWritableDirectories_TemporaryDirectories,
  Tests_Config_LoadConfig_AcceptsTheLoopbackAddress_Config,
  Tests_Config_LoadConfig_IgnoresAPortVariable_Config,
  Tests_Config_LoadConfig_ListensOnAllAddressesByDefault_Config,
  Tests_Config_LoadConfig_ListensOnAllAddressesByDefault_EmptyConfig,
  Tests_Config_LoadConfig_ParsesProxyAndDeploySettings_Config,
  Tests_Config_LoadConfig_WarnsWhenForwardedHeadersAreEnabledOnAllInterfaces_Config,
  Tests_Config_LoadConfig_WarnsWhenHeaderIsSetWithoutTrustedProxies_Config,
} from '../types/tests/config.test.d.ts';

/**
 * Tests - Config - Load Config.
 *
 * Checks the fixed port, deploy-time settings, startup warnings, and clear
 * error messages when a setting is invalid.
 *
 * @since 1.0.0
 */
describe('loadConfig', () => {
  it('listens on all addresses by default', () => {
    const config: Tests_Config_LoadConfig_ListensOnAllAddressesByDefault_Config = loadConfig({});
    const emptyConfig: Tests_Config_LoadConfig_ListensOnAllAddressesByDefault_EmptyConfig = loadConfig({ BIND_ADDRESS: '' });

    expect(config).toEqual({
      allowInsecureHttp: false,
      backupKeepDays: 14,
      backupsDirectory: '/data/backups',
      bindAddress: '0.0.0.0',
      clientIpHeader: 'x-forwarded-for',
      clientIpHeaderExplicit: false,
      configDirectory: '/config',
      ephemeralDirectory: '/data/ephemeral',
      geocoderUrl: 'https://nominatim.openstreetmap.org/search',
      heldDirectory: '/data/held',
      mapTilesUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      nodeEnvironment: 'production',
      port: 22606,
      publicBaseUrl: undefined,
      seedFile: undefined,
      trustedProxies: [],
      warnings: [],
    });

    expect(emptyConfig['bindAddress']).toBe('0.0.0.0');

    return;
  });

  it('accepts the loopback address', () => {
    const config: Tests_Config_LoadConfig_AcceptsTheLoopbackAddress_Config = loadConfig({ BIND_ADDRESS: '127.0.0.1' });

    expect(config['bindAddress']).toBe('127.0.0.1');

    return;
  });

  it('rejects any other bind address', () => {
    expect(() => loadConfig({ BIND_ADDRESS: 'localhost' })).toThrow('BIND_ADDRESS must be 0.0.0.0 or 127.0.0.1, not "localhost".');

    expect(() => loadConfig({ BIND_ADDRESS: '192.168.1.20' })).toThrow('BIND_ADDRESS must be 0.0.0.0 or 127.0.0.1, not "192.168.1.20".');

    return;
  });

  it('ignores a port variable', () => {
    const config: Tests_Config_LoadConfig_IgnoresAPortVariable_Config = loadConfig({ PORT: '3000' });

    expect(config['port']).toBe(22606);

    return;
  });

  it('parses proxy and deploy settings', () => {
    const config: Tests_Config_LoadConfig_ParsesProxyAndDeploySettings_Config = loadConfig({
      ALLOW_INSECURE_HTTP: 'true',
      BACKUP_KEEP_DAYS: '30',
      BIND_ADDRESS: '127.0.0.1',
      CLIENT_IP_HEADER: 'CF-Connecting-IP',
      PUBLIC_BASE_URL: 'https://clock.example.com/',
      SEED_FILE: '/config/seed.json',
      TRUSTED_PROXIES: '127.0.0.1, 10.0.0.5/24',
    });

    expect(config['allowInsecureHttp']).toBe(true);

    expect(config['backupKeepDays']).toBe(30);

    expect(config['clientIpHeader']).toBe('cf-connecting-ip');

    expect(config['clientIpHeaderExplicit']).toBe(true);

    expect(config['publicBaseUrl']).toBe('https://clock.example.com');

    expect(config['seedFile']).toBe('/config/seed.json');

    expect(config['trustedProxies']).toEqual([
      '127.0.0.1/32',
      '10.0.0.0/24',
    ]);

    expect(config['warnings']).toEqual([]);

    return;
  });

  it('rejects invalid deploy settings with readable messages', () => {
    expect(() => loadConfig({ TRUSTED_PROXIES: 'not-an-ip' })).toThrow('TRUSTED_PROXIES contains an invalid address or range: "not-an-ip".');

    expect(() => loadConfig({ TRUSTED_PROXIES: '0.0.0.0/0' })).toThrow('TRUSTED_PROXIES contains a range that is too broad: "0.0.0.0/0".');

    expect(() => loadConfig({ CLIENT_IP_HEADER: 'x-real-ip' })).toThrow('CLIENT_IP_HEADER must be x-forwarded-for or cf-connecting-ip, not "x-real-ip".');

    expect(() => loadConfig({ PUBLIC_BASE_URL: 'ftp://clock.example.com' })).toThrow('PUBLIC_BASE_URL must be an http:// or https:// address without a path, query, or fragment.');

    expect(() => loadConfig({ PUBLIC_BASE_URL: 'https://clock.example.com/clock' })).toThrow('PUBLIC_BASE_URL must be an http:// or https:// address without a path, query, or fragment.');

    expect(() => loadConfig({ ALLOW_INSECURE_HTTP: 'yes' })).toThrow('ALLOW_INSECURE_HTTP must be true or false, not "yes".');

    expect(() => loadConfig({ BACKUP_KEEP_DAYS: '0' })).toThrow('BACKUP_KEEP_DAYS must be a whole number from 1 to 365, not "0".');

    expect(() => loadConfig({ BACKUP_KEEP_DAYS: '999' })).toThrow('BACKUP_KEEP_DAYS must be a whole number from 1 to 365, not "999".');

    return;
  });

  it('warns when forwarded headers are enabled on all interfaces', () => {
    const config: Tests_Config_LoadConfig_WarnsWhenForwardedHeadersAreEnabledOnAllInterfaces_Config = loadConfig({
      BIND_ADDRESS: '0.0.0.0',
      CLIENT_IP_HEADER: 'cf-connecting-ip',
      TRUSTED_PROXIES: '10.0.0.2',
    });

    expect(config['warnings'].length).toBe(1);

    expect(config['warnings'][0]).toContain('0.0.0.0');

    expect(config['warnings'][0]).toContain('127.0.0.1');

    return;
  });

  it('warns when header is set without trusted proxies', () => {
    const config: Tests_Config_LoadConfig_WarnsWhenHeaderIsSetWithoutTrustedProxies_Config = loadConfig({
      BIND_ADDRESS: '127.0.0.1',
      CLIENT_IP_HEADER: 'cf-connecting-ip',
    });

    expect(config['warnings'].length).toBe(1);

    expect(config['warnings'][0]).toContain('TRUSTED_PROXIES');

    return;
  });

  return;
});

/**
 * Tests - Config - Check Writable Directories.
 *
 * Ensures startup checks every data folder and names any folder that cannot be
 * written instead of failing later with an opaque file system error.
 *
 * @since 1.0.0
 */
describe('checkWritableDirectories', () => {
  const temporaryDirectories: Tests_Config_CheckWritableDirectories_TemporaryDirectories = [];

  afterEach(async () => {
    for (const temporaryDirectory of temporaryDirectories) {
      await chmod(temporaryDirectory, parseInt('700', 8)).catch(() => undefined);

      await rm(temporaryDirectory, {
        force: true,
        recursive: true,
      });
    }

    temporaryDirectories.length = 0;

    return;
  });

  it('accepts writable directories and names any directory that is not writable', async () => {
    const directory: Tests_Config_CheckWritableDirectories_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-dir-ok-'));
    const readOnlyDirectory: Tests_Config_CheckWritableDirectories_ReadOnlyDirectory = await mkdtemp(join(tmpdir(), 'clockatoo-dir-ro-'));

    temporaryDirectories.push(directory, readOnlyDirectory);

    await chmod(readOnlyDirectory, parseInt('500', 8));

    expect(() => checkWritableDirectories([directory])).not.toThrow();

    expect(() => checkWritableDirectories([
      directory,
      readOnlyDirectory,
    ])).toThrow(readOnlyDirectory);

    return;
  });

  return;
});
