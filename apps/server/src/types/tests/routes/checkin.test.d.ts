import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Express } from 'express';

import type { Runner as Database } from '../../../lib/database.js';
import type { Shared_FakeClock } from '../../shared.d.ts';

/**
 * Tests - Routes - Checkin - Checkin Routes.
 *
 * @since 1.0.0
 */
export type Tests_Routes_Checkin_CheckinRoutes_App = Express;

export type Tests_Routes_Checkin_CheckinRoutes_Port = number;

export type Tests_Routes_Checkin_CheckinRoutes_Directory = string;

export type Tests_Routes_Checkin_CheckinRoutes_Records = Database | undefined;

export type Tests_Routes_Checkin_CheckinRoutes_Evidence = Database | undefined;

export type Tests_Routes_Checkin_CheckinRoutes_Server = Server | undefined;

export type Tests_Routes_Checkin_CheckinRoutes_ActiveServer = Server;

export type Tests_Routes_Checkin_CheckinRoutes_Address = AddressInfo | string | null;

export type Tests_Routes_Checkin_CheckinRoutes_BaseUrl = string;

export type Tests_Routes_Checkin_CheckinRoutes_Clock = Shared_FakeClock;

export type Tests_Routes_Checkin_CheckinRoutes_SetupCode = string;

export type Tests_Routes_Checkin_CheckinRoutes_Response = Response;

export type Tests_Routes_Checkin_CheckinRoutes_Responses = Response[];

export type Tests_Routes_Checkin_CheckinRoutes_CsrfToken = string;

export type Tests_Routes_Checkin_CheckinRoutes_CookieHeader = string;

export type Tests_Routes_Checkin_CheckinRoutes_CookieList = string[];

export type Tests_Routes_Checkin_CheckinRoutes_JsonBody = Record<string, unknown>;

export type Tests_Routes_Checkin_CheckinRoutes_String = string;

export type Tests_Routes_Checkin_CheckinRoutes_Number = number;

export type Tests_Routes_Checkin_CheckinRoutes_ActorContext = {
  actorId: number;
  actorLabel: string;
  clock: Shared_FakeClock;
};

export type Tests_Routes_CheckinTest_TileHeaders = {
  'X-Checkin-Token': string;
};
