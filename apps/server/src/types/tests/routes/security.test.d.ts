import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Express } from 'express';

import type { Runner as Database } from '../../../lib/database.js';
import type { Shared_FakeClock } from '../../shared.d.ts';

/**
 * Tests - Routes - Security - Security Routes.
 *
 * @since 1.0.0
 */
export type Tests_Routes_Security_SecurityRoutes_App = Express;

export type Tests_Routes_Security_SecurityRoutes_Port = number;

export type Tests_Routes_Security_SecurityRoutes_Text = string;

export type Tests_Routes_Security_SecurityRoutes_CookieList = string[];

export type Tests_Routes_Security_SecurityRoutes_RecoveryCodes = string[];

export type Tests_Routes_Security_SecurityRoutes_Directory = string;

export type Tests_Routes_Security_SecurityRoutes_Records = Database | undefined;

export type Tests_Routes_Security_SecurityRoutes_Server = Server | undefined;

export type Tests_Routes_Security_SecurityRoutes_ActiveServer = Server;

export type Tests_Routes_Security_SecurityRoutes_Address = AddressInfo | string | null;

export type Tests_Routes_Security_SecurityRoutes_BaseUrl = string;

export type Tests_Routes_Security_SecurityRoutes_Clock = Shared_FakeClock;

export type Tests_Routes_Security_SecurityRoutes_SetupCode = string;

export type Tests_Routes_Security_SecurityRoutes_Response = Response;

export type Tests_Routes_Security_SecurityRoutes_CsrfToken = string;

export type Tests_Routes_Security_SecurityRoutes_CookieHeader = string;

export type Tests_Routes_Security_SecurityRoutes_JsonBody = Record<string, unknown>;
