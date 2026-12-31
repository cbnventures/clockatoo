import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type {
  APIResponse,
  Locator,
} from '@playwright/test';
import type { Express } from 'express';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_Clock,
  Shared_ServerSettings,
  Shared_UserSummary,
} from '../shared.d.ts';

export type E2e_V2LayoutAndGeofence_App = Express;

export type E2e_V2LayoutAndGeofence_Directory = string;

export type E2e_V2LayoutAndGeofence_Clock = Shared_Clock;

export type E2e_V2LayoutAndGeofence_Database = Database;

export type E2e_V2LayoutAndGeofence_Config = Shared_ServerSettings;

export type E2e_V2LayoutAndGeofence_Server = Server;

export type E2e_V2LayoutAndGeofence_MaybeServer = Server | undefined;

export type E2e_V2LayoutAndGeofence_Address = AddressInfo;

export type E2e_V2LayoutAndGeofence_String = string;

export type E2e_V2LayoutAndGeofence_User = Shared_UserSummary;

export type E2e_V2LayoutAndGeofence_Response = APIResponse;

export type E2e_V2LayoutAndGeofence_Json = Record<string, unknown>;

export type E2e_V2LayoutAndGeofence_Locator = Locator;

export type E2e_V2LayoutAndGeofence_StringArray = string[];
