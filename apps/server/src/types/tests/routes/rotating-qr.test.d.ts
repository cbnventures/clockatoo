import type { Server } from 'node:http';

import type { Express } from 'express';

import type { Runner as Database } from '../../../lib/database.js';
import type { Shared_FakeClock } from '../../shared.d.ts';

/**
 * Tests - Routes - Rotating Qr.
 *
 * @since 1.0.0
 */
export type Tests_Routes_RotatingQr_Directory = string;

export type Tests_Routes_RotatingQr_App = Express;

export type Tests_Routes_RotatingQr_Server = Server | undefined;

export type Tests_Routes_RotatingQr_ActiveServer = Server;

export type Tests_Routes_RotatingQr_Address = ReturnType<Server['address']>;

export type Tests_Routes_RotatingQr_Database = Database | undefined;

export type Tests_Routes_RotatingQr_Clock = Shared_FakeClock;

export type Tests_Routes_RotatingQr_CookieMap = Record<string, string>;

export type Tests_Routes_RotatingQr_CookieArray = string[];

export type Tests_Routes_RotatingQr_Headers = Record<string, string>;

export type Tests_Routes_RotatingQr_HeadersFn = () => Record<string, string>;

export type Tests_Routes_RotatingQr_Response = Response;

export type Tests_Routes_RotatingQr_Json = Record<string, unknown>;

export type Tests_Routes_RotatingQr_String = string;

export type Tests_Routes_RotatingQr_Number = number;
