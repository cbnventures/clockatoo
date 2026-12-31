import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { APIResponse, Locator } from '@playwright/test';
import type { Express } from 'express';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_Clock,
  Shared_ServerSettings,
  Shared_UserSummary,
} from '../shared.d.ts';
import type { Web_Shared_SessionPayload } from '../web/shared.d.ts';

export type E2e_SettingsResponsiveGrids_ApiResponse = APIResponse;

export type E2e_SettingsResponsiveGrids_SessionPayload = Web_Shared_SessionPayload;

export type E2e_SettingsResponsiveGrids_Directory = string;

export type E2e_SettingsResponsiveGrids_Clock = Shared_Clock;

export type E2e_SettingsResponsiveGrids_Database = Database;

export type E2e_SettingsResponsiveGrids_MaybeServer = Server | undefined;

export type E2e_SettingsResponsiveGrids_User = Shared_UserSummary;

export type E2e_SettingsResponsiveGrids_Config = Shared_ServerSettings;

export type E2e_SettingsResponsiveGrids_App = Express;

export type E2e_SettingsResponsiveGrids_Address = AddressInfo;

export type E2e_SettingsResponsiveGrids_String = string;

export type E2e_SettingsResponsiveGrids_Box = {
  x: number;
  y: number;
  width: number;
  height: number;
} | null;

export type E2e_SettingsResponsiveGrids_Bool = boolean;

export type E2e_SettingsResponsiveGrids_Locator = Locator;

export type E2e_SettingsResponsiveGrids_Rect = DOMRect;
