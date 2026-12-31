import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Locator } from '@playwright/test';
import type { Express } from 'express';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_Clock,
  Shared_PersonSummary,
  Shared_ServerSettings,
  Shared_UserSummary,
} from '../shared.d.ts';

export type E2e_TodayAddTimeModal_Directory = string;

export type E2e_TodayAddTimeModal_Clock = Shared_Clock;

export type E2e_TodayAddTimeModal_Database = Database;

export type E2e_TodayAddTimeModal_MaybeServer = Server | undefined;

export type E2e_TodayAddTimeModal_User = Shared_UserSummary;

export type E2e_TodayAddTimeModal_Person = Shared_PersonSummary;

export type E2e_TodayAddTimeModal_Config = Shared_ServerSettings;

export type E2e_TodayAddTimeModal_App = Express;

export type E2e_TodayAddTimeModal_Address = AddressInfo;

export type E2e_TodayAddTimeModal_String = string;

export type E2e_TodayAddTimeModal_Locator = Locator;
