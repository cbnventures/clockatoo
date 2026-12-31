import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Locator } from '@playwright/test';

import type { createApp } from '../../app.js';
import type { loadConfig } from '../../config.js';
import type { Runner as Database } from '../../lib/database.js';
import type { Shared_Clock } from '../shared.d.ts';

/**
 * E2e - Punch Location Map.
 *
 * @since 1.0.0
 */
export type E2e_PunchLocationMap_Address = AddressInfo | string | null;

export type E2e_PunchLocationMap_App = ReturnType<typeof createApp>;

export type E2e_PunchLocationMap_Bool = boolean;

export type E2e_PunchLocationMap_Buffer = Buffer;

export type E2e_PunchLocationMap_Clock = Shared_Clock;

export type E2e_PunchLocationMap_Config = ReturnType<typeof loadConfig>;

export type E2e_PunchLocationMap_Database = Database;

export type E2e_PunchLocationMap_Directory = string;

export type E2e_PunchLocationMap_Locator = Locator;

export type E2e_PunchLocationMap_MaybeServer = Server | undefined;

export type E2e_PunchLocationMap_Number = number;

export type E2e_PunchLocationMap_String = string;

export type E2e_PunchLocationMap_StringArray = string[];

export type E2e_PunchLocationMap_User = {
  id: number;
};
