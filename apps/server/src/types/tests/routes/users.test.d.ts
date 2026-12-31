import type { Server } from 'node:http';

import type { Express } from 'express';

import type { Runner as Database } from '../../../lib/database.js';
import type { Shared_FakeClock } from '../../shared.d.ts';

/**
 * Tests - Routes - Users.
 *
 * @since 1.0.0
 */
export type Tests_Routes_Users_Directory = string;

export type Tests_Routes_Users_App = Express;

export type Tests_Routes_Users_Server = Server | undefined;

export type Tests_Routes_Users_ActiveServer = Server;

export type Tests_Routes_Users_Address = ReturnType<Server['address']>;

export type Tests_Routes_Users_HeadersFn = () => Record<string, string>;

export type Tests_Routes_Users_Database = Database | undefined;

export type Tests_Routes_Users_Clock = Shared_FakeClock;

export type Tests_Routes_Users_CookieMap = Record<string, string>;

export type Tests_Routes_Users_String = string;

export type Tests_Routes_Users_Number = number;

export type Tests_Routes_Users_Response = Response;

export type Tests_Routes_Users_Json = Record<string, unknown>;

export type Tests_Routes_Users_MaybeJson = Record<string, unknown> | undefined;

export type Tests_Routes_Users_List = Record<string, unknown>[];

export type Tests_Routes_Users_Headers = Record<string, string>;

export type Tests_Routes_Users_CookieArray = string[];
