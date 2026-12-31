import type { Server } from 'node:http';

import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_FakeClock,
  Shared_ServerSettings,
} from '../../shared.d.ts';

/**
 * Tests - Routes - Auth People - Auth And People Routes.
 *
 * @since 1.0.0
 */
export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Directory = string;

export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Clock = Shared_FakeClock;

export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Records = Database | undefined;

export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Evidence = Database | undefined;

export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Config = Shared_ServerSettings;

export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Server = Server | undefined;

export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_BaseUrl = string;

export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Address = ReturnType<Server['address']>;

export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_SetupCode = string;

export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Response = Response;

export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Json = Record<string, unknown>;

export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_CookieMap = Record<string, string>;

export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_SetCookieHeaders = string[];

export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_HeaderValue = string;

export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Token = string;

export type Tests_Routes_AuthPeople_AuthAndPeopleRoutes_Id = number;
