import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Page } from '@playwright/test';
import type { Express } from 'express';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_Clock,
  Shared_ServerSettings,
  Shared_UserSummary,
} from '../shared.d.ts';

export type E2e_CompanyLogo_App = Express;

export type E2e_CompanyLogo_Clock = Shared_Clock;

export type E2e_CompanyLogo_Config = Shared_ServerSettings;

export type E2e_CompanyLogo_Database = Database;

export type E2e_CompanyLogo_Directory = string;

export type E2e_CompanyLogo_MaybeServer = Server | undefined;

export type E2e_CompanyLogo_Address = AddressInfo;

export type E2e_CompanyLogo_String = string;

export type E2e_CompanyLogo_User = Shared_UserSummary;

export type E2e_CompanyLogo_Buffer = Buffer;

export type E2e_CompanyLogo_Page = Page;
