import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Locator } from '@playwright/test';
import type { Express } from 'express';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_Clock,
  Shared_ServerSettings,
  Shared_UserSummary,
} from '../shared.d.ts';

export type E2e_ButtonNoUnderline_Directory = string;

export type E2e_ButtonNoUnderline_Clock = Shared_Clock;

export type E2e_ButtonNoUnderline_Database = Database;

export type E2e_ButtonNoUnderline_MaybeServer = Server | undefined;

export type E2e_ButtonNoUnderline_User = Shared_UserSummary;

export type E2e_ButtonNoUnderline_Config = Shared_ServerSettings;

export type E2e_ButtonNoUnderline_App = Express;

export type E2e_ButtonNoUnderline_Address = AddressInfo;

export type E2e_ButtonNoUnderline_String = string;

export type E2e_ButtonNoUnderline_Locator = Locator;
