import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type {
  APIResponse,
  Locator,
  Page,
} from '@playwright/test';

import type { createApp } from '../../app.js';
import type { createFakeClock } from '../../lib/clock.js';
import type { Runner as Database } from '../../lib/database.js';

/**
 * E2e - Staff Notice.
 *
 * @since 1.0.0
 */
export type E2e_StaffNotice_Application = ReturnType<typeof createApp> | undefined;

export type E2e_StaffNotice_Clock = ReturnType<typeof createFakeClock>;

export type E2e_StaffNotice_Database = Database;

export type E2e_StaffNotice_Databases = Database[];

export type E2e_StaffNotice_Address = AddressInfo | string | null;

export type E2e_StaffNotice_Instance = {
  application: ReturnType<typeof createApp>;
  setupCode: string;
};

export type E2e_StaffNotice_Page = Page;

export type E2e_StaffNotice_Json = Record<string, unknown>;

export type E2e_StaffNotice_Locator = Locator;

export type E2e_StaffNotice_BaseUrl = string;

export type E2e_StaffNotice_Directory = string;

export type E2e_StaffNotice_Path = string;

export type E2e_StaffNotice_Response = APIResponse;

export type E2e_StaffNotice_Server = Server;

export type E2e_StaffNotice_SetupCode = string;

export type E2e_StaffNotice_VoidAsync = Promise<void>;
