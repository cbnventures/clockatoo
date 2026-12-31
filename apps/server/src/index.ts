import { join } from 'node:path';

import { createApp } from './app.js';
import {
  checkWritableDirectories,
  loadConfig,
} from './config.js';
import { prepareFirstAdminSetupClaim } from './lib/auth.js';
import { Runner as Database } from './lib/database.js';
import {
  logError,
  logInfo,
  logWarn,
} from './lib/logger.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from './lib/schema.js';
import { initializeSettings } from './lib/settings.js';
import { startSystemScheduler } from './lib/system-jobs.js';

import type {
  Index_FormatStartupError_Code,
  Index_FormatStartupError_Error,
  Index_FormatStartupError_Port,
  Index_FormatStartupError_Returns,
  Index_Start_Config,
  Index_Start_DatabaseDirectory,
  Index_Start_Evidence,
  Index_Start_KeysDirectory,
  Index_Start_Records,
  Index_Start_Returns,
  Index_Start_SetupClaim,
} from './types/index.d.ts';

/**
 * Index - Format Startup Error.
 *
 * Converts configuration, directory, or socket listen failures into one plain
 * message for container logs without printing a raw stack trace.
 *
 * @param {Index_FormatStartupError_Error} error - Error.
 * @param {Index_FormatStartupError_Port}  port  - Port.
 *
 * @returns {Index_FormatStartupError_Returns}
 *
 * @since 1.0.0
 */
function formatStartupError(error: Index_FormatStartupError_Error, port: Index_FormatStartupError_Port): Index_FormatStartupError_Returns {
  const code: Index_FormatStartupError_Code = (typeof error === 'object' && error !== null) ? Reflect.get(error, 'code') : undefined;

  if (code === 'EADDRINUSE') {
    return `Port ${String(port)} is already in use. Stop the other service or map a different host port on a bridge network.`;
  }

  if (code === 'EACCES') {
    return `Permission denied while starting on port ${String(port)}.`;
  }

  return (error instanceof Error) ? error['message'] : String(error);
}

/**
 * Index - Start.
 *
 * Reads deploy settings, checks writable folders, opens and migrates both
 * SQLite files, seeds defaults, and starts listening on port 22606.
 *
 * @returns {Index_Start_Returns}
 *
 * @since 1.0.0
 */
function start(): Index_Start_Returns {
  let config: Index_Start_Config = undefined;

  try {
    config = loadConfig(process.env);
  } catch (error) {
    logError('server', formatStartupError(error, 22606));

    process.exitCode = 1;

    return;
  }

  if (config === undefined) {
    return;
  }

  for (const warning of config['warnings']) {
    logWarn('server', warning);
  }

  const brandingDirectory: Index_Start_DatabaseDirectory = join(config['configDirectory'], 'branding');
  const databaseDirectory: Index_Start_DatabaseDirectory = join(config['configDirectory'], 'database');
  const keysDirectory: Index_Start_KeysDirectory = join(config['configDirectory'], 'keys');
  let records: Index_Start_Records = undefined;
  let evidence: Index_Start_Evidence = undefined;

  try {
    checkWritableDirectories([
      config['configDirectory'],
      brandingDirectory,
      databaseDirectory,
      keysDirectory,
      config['ephemeralDirectory'],
      config['backupsDirectory'],
      config['heldDirectory'],
    ]);

    records = new Database(join(databaseDirectory, 'records.sqlite'));
    evidence = new Database(join(config['ephemeralDirectory'], 'evidence.sqlite'), { secureDelete: true });

    migrateRecordsDatabase(records);

    migrateEvidenceDatabase(evidence);

    initializeSettings(records, {
      developmentDefaults: config['nodeEnvironment'] === 'development',
      seedFile: config['seedFile'],
    });
  } catch (error) {
    if (records !== undefined) {
      records.close();
    }

    if (evidence !== undefined) {
      evidence.close();
    }

    logError('server', formatStartupError(error, config['port']));

    process.exitCode = 1;

    return;
  }

  createApp({
    config,
    evidence,
    records,
  }).listen(config['port'], config['bindAddress'], (error) => {
    if (error !== undefined) {
      if (records !== undefined) {
        records.close();
      }

      if (evidence !== undefined) {
        evidence.close();
      }

      logError('server', formatStartupError(error, config['port']));

      process.exitCode = 1;

      return;
    }

    logInfo('server', `API: http://localhost:${String(config['port'])}`);
    logInfo('server', `Health: http://localhost:${String(config['port'])}/health`);

    const setupClaim: Index_Start_SetupClaim = (records === undefined) ? undefined : prepareFirstAdminSetupClaim(records);

    if (setupClaim !== undefined) {
      logWarn('server', 'No administrator account exists yet. Open Clockatoo to create it with the setup code.');
      logWarn('server', `Setup code: ${setupClaim['code']}`);
      logWarn('server', `Setup code expires: ${setupClaim['expiresAt']} (restart the container for a new one)`);
    }

    if (records !== undefined) {
      startSystemScheduler(records, evidence, config);
    }

    return;
  });

  return;
}

start();
