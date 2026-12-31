import type { Runner as Database } from '../lib/database.js';
import type { Shared_ServerSettings } from './shared.d.ts';

/**
 * Index - Format Startup Error.
 *
 * @since 1.0.0
 */
export type Index_FormatStartupError_Error = unknown;

export type Index_FormatStartupError_Port = number;

export type Index_FormatStartupError_Returns = string;

export type Index_FormatStartupError_Code = unknown;

/**
 * Index - Start.
 *
 * @since 1.0.0
 */
export type Index_Start_Returns = void;

export type Index_Start_Config = Shared_ServerSettings | undefined;

export type Index_Start_DatabaseDirectory = string;

export type Index_Start_KeysDirectory = string;

export type Index_Start_Records = Database | undefined;

export type Index_Start_Evidence = Database | undefined;

export type Index_Start_SetupClaim = {
  code: string;
  expiresAt: string;
} | undefined;
